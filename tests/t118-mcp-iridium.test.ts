// El conector de Iridium (T-118): lo que responde (`core/mcp-iridium.ts`), el servidor con su llave
// (`infra/mcp-iridium.ts`), lo que lee de una biblioteca de muestra y cómo entra en las conversaciones de Claude y de Codex.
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
  type EntradaParaIa,
  HERRAMIENTAS,
  responderCuerpo,
  responderMensaje,
  valePara,
} from '../src/main/core/mcp-iridium'
import { type ServidorMcp, servirMcp } from '../src/main/infra/mcp-iridium'
import { conectorDeCodex, configDeSesion } from '../src/main/motor/codex'
import { capacidadesDe, conectoresDeSesion } from '../src/main/motor/sdk'

const BIBLIOTECA = join(process.cwd(), 'tests', 'muestras', 'biblioteca')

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
  it('lee las entradas, con lo que dice de cada una el índice y su texto', async () => {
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
    // La que se aplica siempre, antes que la que es solo a pedido (lo encontró el evaluador de E-49).
    expect(buscarEntradas(entradas, 'actualizar la app')[0]?.ruta).toBe('recetas/actualizacion-en-esta-pc.md')
    expect(buscarEntradas(entradas, 'zzzz inexistente')).toEqual([])
    expect(buscarEntradas(entradas, '')).toHaveLength(entradas.length)
  })

  // T-379: con entradas inventadas, para que no dependa de lo que se sume a la Biblioteca.
  const inventada = (o: Partial<EntradaParaIa>): EntradaParaIa => ({
    ruta: 'recetas/alfa.md',
    titulo: 'Alfa',
    clase: 'guía',
    para: 'todos',
    seAplica: null,
    resumen: null,
    texto: '# Alfa',
    ...o,
  })
  const rutas = (es: readonly EntradaParaIa[], q: string) => buscarEntradas(es, q).map((e) => e.ruta)

  it('una palabra vale si empieza otra, nunca en el medio; la raíz y el plural sí (T-379)', () => {
    const es = [
      inventada({ ruta: 'recetas/beta.md', resumen: 'cómo se comprueba en los juegos serios' }),
      inventada({
        ruta: 'recetas/gamma.md',
        texto: '# Gamma\nLas pruebas y el río. Solo eso, y su actualización.',
      }),
    ]
    for (const q of ['pruebas', 'prueba', 'ríos', 'río', 'actualizar'])
      expect(rutas(es, q), q).toEqual(['recetas/gamma.md'])
    expect(rutas(es, 'sol')).toEqual([])
    expect(rutas(es, 'comprobar')).toEqual([])
    expect(rutas(es, 'comprueban')).toEqual(['recetas/beta.md'])
  })

  it('pesa más el título o el archivo que el resumen, y el resumen que el cuerpo por más que se repita (T-379)', () => {
    const es = [
      inventada({ ruta: 'recetas/poco.md', texto: 'faro' }),
      inventada({ ruta: 'recetas/mucho.md', texto: 'faro '.repeat(500) }),
      inventada({ ruta: 'recetas/resumen.md', resumen: 'un faro' }),
      inventada({ ruta: 'recetas/las-dos.md', resumen: 'un faro', texto: 'faro '.repeat(500) }),
      inventada({ ruta: 'recetas/faros.md' }),
      inventada({ ruta: 'recetas/titulo.md', titulo: 'El faro', texto: '# El faro' }),
    ]
    const orden = rutas(es, 'faro')
    expect(orden.slice(0, 2).sort()).toEqual(['recetas/faros.md', 'recetas/titulo.md'])
    expect(orden.slice(2)).toEqual([
      'recetas/las-dos.md',
      'recetas/resumen.md',
      'recetas/mucho.md',
      'recetas/poco.md',
    ])
  })

  it('con y sin tilde da lo mismo, en lo buscado y en la entrada (T-379)', async () => {
    const reales = (await leerBibliotecaParaIa(BIBLIOTECA)) ?? []
    for (const [con, sin] of [
      ['dirección visual', 'direccion visual'],
      ['ríos', 'rios'],
      ['animación', 'animacion'],
    ] as const) {
      expect(rutas(reales, sin).length, sin).toBeGreaterThan(0)
      expect(rutas(reales, sin)).toEqual(rutas(reales, con))
    }
    expect(rutas(reales, 'direccion visual')[0]).toBe('diseno/direccion.md')
  })

  it('con veinte que coinciden, la del título va primera y dice cuáles quedaron afuera (T-379)', async () => {
    const es = Array.from({ length: 20 }, (_, i) =>
      inventada({ ruta: `recetas/n${i + 1}.md`, resumen: 'habla de un faro' }),
    )
    es[19] = inventada({ ruta: 'recetas/n20.md', titulo: 'El faro' })
    const buscar = async (texto: string, biblioteca = es) =>
      (await llamar('biblioteca_buscar', { texto }, ctx({ biblioteca: async () => biblioteca }))).result
        .content[0]?.text ?? ''
    const t = await buscar('faro')
    expect(t.match(/^- `.*?`/gm)).toHaveLength(8)
    expect(t.match(/^- `(.*?)`/m)?.[1]).toBe('recetas/n20.md')
    const linea = t.split('\n').find((l) => l.startsWith('Quedan 12 más que coinciden: ')) ?? ''
    expect(linea.match(/recetas\/n\d+\b/g)).toHaveLength(12)
    expect(linea).toContain('recetas/n19.')
    // Una sola afuera, en singular; ninguna, sin línea; con muchísimas, la línea sigue corta.
    expect(await buscar('faro', es.slice(0, 9))).toContain('Queda 1 más que coincide: recetas/n9.')
    expect(await buscar('faro', es.slice(0, 8))).not.toMatch(/Queda/)
    expect(await buscar('')).not.toMatch(/Queda/)
    const cien = Array.from({ length: 100 }, (_, i) =>
      inventada({ ruta: `recetas/n${i}.md`, resumen: 'un faro' }),
    )
    expect(await buscar('faro', cien)).toMatch(/^Quedan 92 más .* y otras 62: busca con más palabras\.$/m)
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
      'biblioteca_guardar',
      'revisar_formatos',
      'anotar_pregunta',
      'anotar_trabajo',
      'anotar_decision',
      'pedir_a_iridium',
      'enlaces_buscar',
      'enlace_ficha',
      'enlace_marcar',
      'informe_avance',
    ])
    // Solo la que guarda en la biblioteca (E-83), las de anotar, la del pedido a Iridium (D-374) las dos que cambian un enlace (EN-I2) y el informe, que queda anotado (T-389) escriben.
    expect(lista.result.tools.filter((t) => !t.annotations.readOnlyHint).map((t) => t.name)).toEqual([
      'biblioteca_guardar',
      'anotar_pregunta',
      'anotar_trabajo',
      'anotar_decision',
      'pedir_a_iridium',
      'enlace_ficha',
      'enlace_marcar',
      'informe_avance',
    ])
    expect(HERRAMIENTAS).toHaveLength(12)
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
      biblioteca: async () => BIBLIOTECA,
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
      biblioteca: async () => BIBLIOTECA,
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
    expect(((await r.json()) as { result: { tools: unknown[] } }).result.tools).toHaveLength(12)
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
