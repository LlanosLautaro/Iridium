// El conector de Iridium (T-118): lo que responde (`core/mcp-iridium.ts`), el servidor con su llave
// (`infra/mcp-iridium.ts`), lo que lee de la biblioteca real y cómo entra en las conversaciones de Claude y de Codex.
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { ahoraDeHerramienta } from '../src/compartido/en-vivo'
import { leerBibliotecaParaIa } from '../src/main/app/biblioteca'
import { contextoMcp, tipoDeProyecto } from '../src/main/app/mcp-iridium'
import {
  buscarEntradas,
  type ContextoMcp,
  HERRAMIENTAS,
  responderCuerpo,
  responderMensaje,
  valePara,
} from '../src/main/core/mcp-iridium'
import { type ServidorMcp, servirMcp } from '../src/main/infra/mcp-iridium'
import { conectorDeCodex, configDeSesion } from '../src/main/motor/codex'
import { capacidadesDe, conectoresDeSesion } from '../src/main/motor/sdk'

const BIBLIOTECA = join(process.cwd(), 'recursos', 'plugins', 'iridium', 'skills', 'biblioteca')

const SIN_ANOTAR = { numerar: async () => 'Q-1', frenteDeCopia: async () => null }

function ctx(o: Partial<ContextoMcp> = {}): ContextoMcp {
  return {
    version: '9.9.9',
    biblioteca: () => leerBibliotecaParaIa(BIBLIOTECA),
    tipo: async () => 'app',
    revisar: async () => 'El control de Iridium no encontró nada mal escrito.',
    anotar: async () => ({ ok: true, texto: 'Anotado' }),
    pedir: async () => ({ ok: true, texto: 'Pedido' }),
    enlaces: async (h) => ({ ok: true, texto: h }),
    ...o,
  }
}

const llamar = async (name: string, args: Record<string, unknown> = {}, c = ctx()) =>
  (await responderMensaje(
    { jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name, arguments: args } },
    c,
  )) as {
    result: { content: { text: string }[]; isError?: boolean }
  }

describe('la biblioteca para la IA', () => {
  it('lee las entradas reales, con lo que dice de cada una el índice y su texto', async () => {
    const entradas = (await leerBibliotecaParaIa(BIBLIOTECA)) ?? []
    const rutas = entradas.map((e) => e.ruta)
    expect(rutas).toContain('recetas/pruebas-sin-ventanas.md')
    expect(rutas).toContain('diseno/repaso-de-maquetas.md')
    for (const e of entradas) {
      expect(e.resumen, e.ruta).toBeTruthy()
      expect(e.texto.startsWith('# ')).toBe(true)
    }
    expect(entradas.find((e) => e.ruta === 'recetas/pruebas-sin-ventanas.md')?.resumen).toMatch(
      /ninguna ventana/,
    )
  })

  it('sin la biblioteca, null', async () => {
    expect(await leerBibliotecaParaIa(join(tmpdir(), 'no-existe-la-biblioteca'))).toBeNull()
  })

  it('busca por palabras, sin tildes y con la raíz; la que no tiene todas queda afuera', async () => {
    const entradas = (await leerBibliotecaParaIa(BIBLIOTECA)) ?? []
    expect(buscarEntradas(entradas, 'pruebas ventana')[0]?.ruta).toBe('recetas/pruebas-sin-ventanas.md')
    expect(buscarEntradas(entradas, 'MAQUETA')[0]?.ruta).toBe('diseno/repaso-de-maquetas.md')
    // La de esta PC va primero: es la que vale para toda app de escritorio (T-193).
    expect(buscarEntradas(entradas, 'actualizacion')[0]?.ruta).toBe('recetas/actualizacion-en-esta-pc.md')
    expect(buscarEntradas(entradas, 'actualizacion publicadas')[0]?.ruta).toBe(
      'recetas/actualizacion-sola.md',
    )
    expect(buscarEntradas(entradas, 'zzzz inexistente')).toEqual([])
    expect(buscarEntradas(entradas, '')).toHaveLength(entradas.length)
  })

  it('dice si vale para el tipo del proyecto por su Para:', () => {
    expect(valePara('todos · escritorio', 'juego')).toBe(true)
    expect(valePara('app, herramienta · escritorio', 'herramienta')).toBe(true)
    expect(valePara('app, herramienta · escritorio', 'juego')).toBe(false)
    expect(valePara(null, 'juego')).toBe(true)
  })

  it('el tipo sale de la ficha; sin campo o sin ficha, app', async () => {
    const carpeta = await mkdtemp(join(tmpdir(), 'iridium-t118-'))
    try {
      expect(await tipoDeProyecto(carpeta)).toBe('app')
      await writeFile(
        join(carpeta, '.proyecto.json'),
        JSON.stringify({ version: 1, estado: 'idea', tipo: 'juego' }),
      )
      expect(await tipoDeProyecto(carpeta)).toBe('juego')
      await writeFile(join(carpeta, '.proyecto.json'), '{roto')
      expect(await tipoDeProyecto(carpeta)).toBe('app')
    } finally {
      await rm(carpeta, { recursive: true, force: true })
    }
  })
})

describe('lo que responde el conector', () => {
  it('se presenta con sus herramientas, todas de solo lectura', async () => {
    const r = (await responderMensaje(
      { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } },
      ctx(),
    )) as { result: { protocolVersion: string; serverInfo: { name: string; version: string } } }
    expect(r.result.protocolVersion).toBe('2025-06-18')
    expect(r.result.serverInfo).toMatchObject({ name: 'iridium', version: '9.9.9' })
    const otra = (await responderMensaje(
      { jsonrpc: '2.0', id: 2, method: 'initialize', params: { protocolVersion: '1999-01-01' } },
      ctx(),
    )) as { result: { protocolVersion: string } }
    expect(otra.result.protocolVersion).toBe('2025-11-25')
    const lista = (await responderMensaje({ jsonrpc: '2.0', id: 3, method: 'tools/list' }, ctx())) as {
      result: { tools: { name: string; annotations: { readOnlyHint: boolean } }[] }
    }
    expect(lista.result.tools.map((t) => t.name)).toEqual([
      'biblioteca_buscar',
      'biblioteca_leer',
      'revisar_formatos',
      'anotar_pregunta',
      'anotar_trabajo',
      'anotar_decision',
      'pedir_a_iridium',
      'enlaces_buscar',
      'enlace_ficha',
      'enlace_marcar',
    ])
    // Solo las de anotar, la del pedido a Iridium (D-374) y las dos que cambian un enlace (EN-I2) escriben.
    expect(lista.result.tools.filter((t) => !t.annotations.readOnlyHint).map((t) => t.name)).toEqual([
      'anotar_pregunta',
      'anotar_trabajo',
      'anotar_decision',
      'pedir_a_iridium',
      'enlace_ficha',
      'enlace_marcar',
    ])
    expect(HERRAMIENTAS).toHaveLength(10)
  })

  it('las notificaciones no llevan respuesta; un método desconocido, su error', async () => {
    expect(await responderMensaje({ jsonrpc: '2.0', method: 'notifications/initialized' }, ctx())).toBeNull()
    expect(
      await responderCuerpo(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }), ctx()),
    ).toBeNull()
    const r = (await responderMensaje({ jsonrpc: '2.0', id: 4, method: 'sampling/x' }, ctx())) as {
      error: { code: number }
    }
    expect(r.error.code).toBe(-32601)
    const parseo = (await responderCuerpo('{no es json', ctx())) as { error: { code: number } }
    expect(parseo.error.code).toBe(-32700)
  })

  it('biblioteca_buscar dice qué entradas hay y cuáles no valen para el tipo', async () => {
    const r = await llamar('biblioteca_buscar', { texto: 'actualizar' }, ctx({ tipo: async () => 'juego' }))
    const t = r.result.content[0]?.text ?? ''
    expect(t).toMatch(/tipo juego/)
    expect(t).toMatch(/`recetas\/actualizacion-sola\.md`/)
    expect(t).toMatch(/NO vale para este tipo/)
    const todas = (await llamar('biblioteca_buscar')).result.content[0]?.text ?? ''
    expect(todas).toMatch(/Todas las entradas/)
    expect(todas).toMatch(/fuentes\/donde-buscar\.md/)
    const nada = (await llamar('biblioteca_buscar', { texto: 'qwertyuiop' })).result.content[0]?.text ?? ''
    expect(nada).toMatch(/donde-buscar/)
  })

  it('biblioteca_leer devuelve la entrada entera y nada fuera de la biblioteca', async () => {
    const r = await llamar('biblioteca_leer', { entrada: 'diseno/repaso-de-maquetas.md' })
    expect(r.result.isError).toBeUndefined()
    expect(r.result.content[0]?.text).toMatch(/^# /)
    expect(
      (await llamar('biblioteca_leer', { entrada: 'diseno\\repaso-de-maquetas' })).result.isError,
    ).toBeUndefined()
    for (const entrada of ['../SKILL.md', 'SKILL.md', '../../iridium/SKILL.md', 'C:/Windows/win.ini']) {
      const mal = await llamar('biblioteca_leer', { entrada })
      expect(mal.result.isError, entrada).toBe(true)
      expect(mal.result.content[0]?.text).toMatch(/no es una entrada/)
    }
  })

  it('biblioteca_leer da también los archivos que nombra un catálogo, y solo esos (D-370)', async () => {
    const r = await llamar('biblioteca_leer', { entrada: 'diseno/estilos/papel-y-tinta.css' })
    expect(r.result.isError).toBeUndefined()
    expect(r.result.content[0]?.text).toMatch(/^\/\* Papel y tinta/)
    for (const entrada of [
      'diseno/estilos/../../SKILL.md',
      'diseno/estilos/nada.css',
      'estilos/papel-y-tinta.css',
    ]) {
      const mal = await llamar('biblioteca_leer', { entrada })
      expect(mal.result.isError, entrada).toBe(true)
    }
  })

  it('sin la biblioteca, lo dice como error', async () => {
    const r = await llamar('biblioteca_buscar', {}, ctx({ biblioteca: async () => null }))
    expect(r.result.isError).toBe(true)
  })

  it('revisar_formatos corre el control del proyecto de la conversación', async () => {
    const carpetas: string[] = []
    const c = contextoMcp('C:\\Proyectos\\Alfa', {
      version: '1',
      biblioteca: BIBLIOTECA,
      ...SIN_ANOTAR,
      controlar: async (ruta) => {
        carpetas.push(ruta)
        return [{ archivo: 'docs/estado.md', linea: 3, texto: 'falta la fecha' }] as never
      },
    })
    const t = (await llamar('revisar_formatos', {}, c)).result.content[0]?.text ?? ''
    expect(carpetas).toEqual(['C:\\Proyectos\\Alfa'])
    expect(t).toMatch(/una cosa mal escrita/)
    expect(t).toMatch(/docs\/estado\.md:3/)
    const sinFramework = contextoMcp('C:\\Beta', {
      version: '1',
      biblioteca: BIBLIOTECA,
      ...SIN_ANOTAR,
      controlar: async () => null,
    })
    expect((await llamar('revisar_formatos', {}, sinFramework)).result.content[0]?.text).toMatch(
      /no pasó al framework/,
    )
  })

  it('una herramienta que no existe, su error', async () => {
    const r = (await responderMensaje(
      { jsonrpc: '2.0', id: 9, method: 'tools/call', params: { name: 'borrar_todo' } },
      ctx(),
    )) as { error: { code: number } }
    expect(r.error.code).toBe(-32602)
  })
})

describe('el servidor', () => {
  let servidor: ServidorMcp
  const pedidas: string[] = []
  beforeAll(async () => {
    servidor = await servirMcp((carpeta) => {
      pedidas.push(carpeta)
      return ctx()
    })
  })
  afterAll(() => servidor.cerrar())

  const post = (url: string, cuerpo: unknown, cabeceras: Record<string, string> = {}) =>
    fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
        ...cabeceras,
      },
      body: JSON.stringify(cuerpo),
    })

  it('cada proyecto tiene su llave, la misma mientras Iridium esté abierto', () => {
    const a = servidor.conexion('C:\\Proyectos\\Alfa')
    expect(servidor.conexion('c:/proyectos/alfa/')).toEqual(a)
    expect(servidor.conexion('C:\\Proyectos\\Beta').llave).not.toBe(a.llave)
    expect(a.url).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/mcp$/)
  })

  it('responde con la llave, y sabe de qué proyecto es', async () => {
    const { url, llave } = servidor.conexion('C:\\Proyectos\\Gamma')
    const r = await post(
      url,
      { jsonrpc: '2.0', id: 1, method: 'tools/list' },
      { Authorization: `Bearer ${llave}` },
    )
    expect(r.status).toBe(200)
    expect(r.headers.get('content-type')).toMatch(/application\/json/)
    expect(((await r.json()) as { result: { tools: unknown[] } }).result.tools).toHaveLength(10)
    expect(pedidas.at(-1)).toBe('C:\\Proyectos\\Gamma')
    const aviso = await post(
      url,
      { jsonrpc: '2.0', method: 'notifications/initialized' },
      { Authorization: `Bearer ${llave}` },
    )
    expect(aviso.status).toBe(202)
  })

  it('sin llave, con otra llave, desde un navegador o con GET, no', async () => {
    const { url, llave } = servidor.conexion('C:\\Proyectos\\Alfa')
    const pedido = { jsonrpc: '2.0', id: 1, method: 'tools/list' }
    expect((await post(url, pedido)).status).toBe(401)
    expect((await post(url, pedido, { Authorization: 'Bearer otra' })).status).toBe(401)
    expect(
      (await post(url, pedido, { Authorization: `Bearer ${llave}`, Origin: 'https://ejemplo.com' })).status,
    ).toBe(403)
    expect((await fetch(url, { headers: { Authorization: `Bearer ${llave}` } })).status).toBe(405)
    expect(
      (await post(url.replace('/mcp', '/otra'), pedido, { Authorization: `Bearer ${llave}` })).status,
    ).toBe(404)
  })
})

describe('en las conversaciones', () => {
  const conexion = { url: 'http://127.0.0.1:5000/mcp', llave: 'abc' }

  it('Claude lo recibe por HTTP con su llave, junto con la PC si va', () => {
    expect(conectoresDeSesion(null, null)).toEqual({})
    expect(conectoresDeSesion(null, conexion).mcpServers?.iridium).toEqual({
      type: 'http',
      url: conexion.url,
      headers: { Authorization: 'Bearer abc' },
    })
    const ambos = conectoresDeSesion({ ejecutable: 'windows-mcp.exe' }, conexion).mcpServers ?? {}
    expect(Object.keys(ambos).sort()).toEqual(['iridium', 'pc'])
  })

  it('Codex lo recibe en la configuración de la conversación, con los conectores apagados', () => {
    expect(configDeSesion({ pcPrendida: true, navegador: true }, null)).toBeNull()
    const c = configDeSesion({ pcPrendida: true, navegador: true, apagados: ['codex:Notas'] }, conexion) as {
      mcp_servers: Record<string, unknown>
    }
    expect(c.mcp_servers.iridium).toEqual({
      url: conexion.url,
      http_headers: { Authorization: 'Bearer abc' },
    })
    expect(c.mcp_servers.Notas).toEqual({ enabled: false })
  })

  it('no aparece entre los conectores del usuario', () => {
    expect(conectorDeCodex({ name: 'iridium', runtimeStatus: 'ready' })).toBeNull()
    const caps = capacidadesDe(
      [
        { name: 'iridium', status: 'connected' },
        { name: 'notas', status: 'connected' },
      ],
      [],
    )
    expect(caps.conectores.map((x) => x.nombre)).toEqual(['notas'])
  })

  it('lo que se ve mientras trabaja: «Consultando la biblioteca»', () => {
    expect(ahoraDeHerramienta('mcp__iridium__biblioteca_buscar', {})).toBe('Consultando la biblioteca')
    expect(ahoraDeHerramienta('mcp__iridium__revisar_formatos', {})).toBe('Revisando los formatos')
    expect(ahoraDeHerramienta('mcp__iridium__anotar_pregunta', {})).toBe('Anotando una pregunta')
    expect(ahoraDeHerramienta('mcp__iridium__anotar_trabajo', {})).toBe('Anotando un trabajo')
    expect(ahoraDeHerramienta('mcp__iridium__anotar_decision', {})).toBe('Anotando una decisión')
  })
})
