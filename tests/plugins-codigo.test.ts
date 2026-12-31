// PG-I2 (frente Plugins, T-95, D-257, D-262): el código de los plugins. Las piezas (cada tipo, anidadas de más, mal
// formadas, los topes), qué puede leer un plugin (`lee`, `..`, enlaces, `.git/`), las fallas y el apagado solo, el tope
// de avisos, el anfitrión con una página de mentira (el reloj de 5 s que se para con `correr`, cuatro despiertos,
// dormir), y `$` atendido con la ficha aprobada en un proyecto de verdad: leer, listar, mostrar, guardar, avisar, las
// acciones que no están en el panel, el acceso completo con `correr` y `escribir`, y lo que se rechaza sin él.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import {
  type AvisoPlugin,
  coincide,
  conFalla,
  decidir,
  type EntradaPlugin,
  huellaDe,
  leerFicha,
  type PanelPluginVista,
  pideDe,
  pideMas,
  puedeLeer,
  puedeListar,
  sinFallas,
  TopeAvisos,
  textoArreglo,
  ultimasLineas,
} from '../src/compartido/plugins'
import { accionDelPanel, revisarPiezas } from '../src/compartido/plugins-piezas'
import { Plugins } from '../src/main/app/plugins'
import { INSTRUCCION_CARPETA_SIMPLE } from '../src/main/core/sesiones'
import { archivoDeProyecto } from '../src/main/core/vigilancia'
import {
  ArchivoDePlugins,
  correrEscondido,
  DatosDePlugins,
  gitDePlugin,
  leerFichas,
} from '../src/main/infra/plugins'
import { Anfitrion, type DesdeLaPagina, type PluginADespertar } from '../src/main/plugins/anfitrion'

describe('las piezas', () => {
  const botones = ['correr']

  it('revisa cada tipo y las deja pasar como vienen', () => {
    const r = revisarPiezas(
      [
        { tipo: 'titulo', texto: 'Última corrida' },
        { tipo: 'texto', texto: '42 de 43' },
        { tipo: 'estado', estado: 'falla', texto: 'Falla' },
        { tipo: 'numero', valor: 1, texto: 'fallan', estado: 'falla' },
        {
          tipo: 'lista',
          filas: [
            {
              id: 'a',
              texto: 'ideas › lee una fecha vacía',
              detalle: 'tests/ideas.test.ts',
              estado: 'falla',
            },
            { texto: 'sin id', abrir: 'tests/ideas.test.ts' },
          ],
        },
        { tipo: 'boton', boton: 'correr' },
        { tipo: 'hace', fecha: '2026-12-04T10:00:00Z' },
        { tipo: 'bloque', titulo: 'Detalle', piezas: [{ tipo: 'texto', texto: 'adentro' }] },
      ],
      botones,
    )
    expect(r.malas).toEqual([])
    expect(r.piezas.map((p) => p.tipo)).toEqual([
      'titulo',
      'texto',
      'estado',
      'numero',
      'lista',
      'boton',
      'hace',
      'bloque',
    ])
    expect(r.piezas[6]).toEqual({ tipo: 'hace', fecha: Date.parse('2026-12-04T10:00:00Z') })
  })

  it('una pieza mal formada se cambia por una de error que dice cuál; las demás se dibujan', () => {
    const r = revisarPiezas(
      [
        { tipo: 'lista', filas: [] },
        { tipo: 'grafico', datos: [] },
        { tipo: 'boton', boton: 'otro' },
        { tipo: 'texto', texto: 'sigue' },
        { tipo: 'texto', texto: 'x', color: 'red' },
        { tipo: 'lista', filas: [{ texto: 'sin id', acciones: [{ id: 'borrar', texto: 'Borrar' }] }] },
        { tipo: 'lista', filas: [{ texto: 'sale', abrir: '../afuera.txt' }] },
      ],
      botones,
    )
    expect(r.piezas.map((p) => (p.tipo === 'error' ? p.texto : p.tipo))).toEqual([
      'Pieza mal formada: una lista sin filas',
      'Pieza mal formada: no hay piezas de tipo «grafico»',
      'Pieza mal formada: el botón «otro» no está en la ficha',
      'texto',
      'Pieza mal formada: texto: no se conoce «color»',
      expect.stringContaining('una fila con acciones lleva su id'),
      expect.stringContaining('una fila abre algo del proyecto'),
    ])
    expect(r.malas).toHaveLength(6)
  })

  it('los topes: tres niveles de bloques, 200 filas con «y N más», 500 piezas, 2000 letras', () => {
    const hondo = { tipo: 'bloque', piezas: [{ tipo: 'bloque', piezas: [{ tipo: 'bloque', piezas: [] }] }] }
    const r1 = revisarPiezas([hondo], [])
    const nivel2 = r1.piezas[0]?.tipo === 'bloque' ? r1.piezas[0].piezas[0] : null
    expect(nivel2?.tipo === 'bloque' ? nivel2.piezas[0] : null).toMatchObject({
      tipo: 'error',
      texto: expect.stringContaining('más de 3 niveles'),
    })
    const filas = Array.from({ length: 540 }, (_, i) => ({ texto: `fila ${i}` }))
    const r2 = revisarPiezas([{ tipo: 'lista', filas }], [])
    expect(r2.piezas[0]).toMatchObject({ tipo: 'lista', mas: 340 })
    if (r2.piezas[0]?.tipo === 'lista') expect(r2.piezas[0].filas).toHaveLength(200)
    const muchas = Array.from({ length: 600 }, () => ({ tipo: 'texto', texto: 'x' }))
    const r3 = revisarPiezas(muchas, [])
    expect(r3.piezas).toHaveLength(500)
    expect(r3.cortadas).toBe(100)
    const largo = revisarPiezas([{ tipo: 'texto', texto: 'a'.repeat(5000) }], [])
    expect(largo.piezas[0]?.tipo === 'texto' ? largo.piezas[0].texto.length : 0).toBe(2000)
  })

  it('una acción vale solo si su fila con esa acción está en el panel', () => {
    const { piezas } = revisarPiezas(
      [
        {
          tipo: 'bloque',
          piezas: [
            {
              tipo: 'lista',
              filas: [
                {
                  id: 'gamma',
                  texto: 'Gamma',
                  acciones: [{ id: 'desinstalar', texto: 'Desinstalar', peligro: true }],
                },
              ],
            },
          ],
        },
      ],
      [],
    )
    expect(accionDelPanel(piezas, 'gamma', 'desinstalar')?.accion.peligro).toBe(true)
    expect(accionDelPanel(piezas, 'gamma', 'borrar-todo')).toBeNull()
    expect(accionDelPanel(piezas, 'delta', 'desinstalar')).toBeNull()
  })
})

describe('qué puede leer', () => {
  it('los patrones: ** cruza carpetas, * no', () => {
    expect(coincide('src/**', 'src')).toBe(true)
    expect(coincide('src/**', 'src/a/b.ts')).toBe(true)
    expect(coincide('src/*', 'src/a/b.ts')).toBe(false)
    expect(coincide('**/*.md', 'docs/estado.md')).toBe(true)
    expect(coincide('**/*.md', 'estado.md')).toBe(true)
    expect(coincide('docs/*.md', 'docs/x.txt')).toBe(false)
  })

  it('todo el proyecto menos .git/; nada que salga', () => {
    expect(puedeLeer(['**'], 'src/a.ts')).toBe(true)
    expect(puedeLeer(['**'], '.git/config')).toBe(false)
    expect(puedeLeer(['**'], '../afuera.txt')).toBe(false)
    expect(puedeLeer(['docs/**'], 'src/a.ts')).toBe(false)
    expect(puedeListar(['docs/**'], '')).toBe(true)
    expect(puedeListar(['docs/**'], 'docs')).toBe(true)
    expect(puedeListar(['docs/**'], 'src')).toBe(false)
    expect(puedeListar(['**'], '.git')).toBe(false)
  })
})

describe('las fallas, los avisos y lo que vuelve solo', () => {
  const leida = leerFicha(JSON.stringify({ contrato: 1, nombre: 'P' }))
  if (leida.tipo !== 'ok') throw new Error('la ficha de prueba no carga')
  const pide = pideDe(leida.ficha)
  const base: EntradaPlugin = decidir(undefined, pide, 'aca').entrada

  it('tres seguidas lo apagan solo; lo que sale bien deja la cuenta en cero', () => {
    const una = conFalla(base, 'x', 'f1')
    expect(una).toMatchObject({ seApago: false, entrada: { fallas: 1, prendido: true } })
    expect(sinFallas(una.entrada).fallas).toBe(0)
    const dos = conFalla(una.entrada, 'x', 'f1')
    const tres = conFalla(dos.entrada, 'falló 3 veces seguidas: No respondió en 5 s', 'f1')
    expect(tres.seApago).toBe(true)
    expect(tres.entrada).toMatchObject({
      prendido: false,
      apagadoSolo: expect.stringContaining('No respondió'),
    })
  })

  it('apagado solo sigue así hasta que cambie su carpeta; ahí vuelve a probar', () => {
    let e = base
    for (let i = 0; i < 3; i++) e = conFalla(e, 'falló 3 veces seguidas: boom', 'f1').entrada
    expect(decidir(e, pide, 'aca', 'f1')).toMatchObject({ estado: 'fallo' })
    const vuelve = decidir(e, pide, 'aca', 'f2')
    expect(vuelve).toMatchObject({ estado: 'prendido', entrada: { prendido: true, fallas: 0 } })
    expect(vuelve.entrada.apagadoSolo).toBeUndefined()
  })

  it('hasta 3 avisos por minuto por plugin', () => {
    const t = new TopeAvisos()
    expect([0, 1, 2, 3].map((i) => t.puede('a', 1000 + i))).toEqual([true, true, true, false])
    expect(t.puede('b', 1004)).toBe(true)
    expect(t.puede('a', 61_001)).toBe(true)
  })

  it('Pedir arreglo de uno que falla dice qué pasó y dónde está el detalle', () => {
    const t = textoArreglo({
      carpeta: 'pruebas',
      nombre: 'Pruebas',
      estado: 'fallo',
      motivo: 'No respondió en 5 s',
    })
    expect(t).toContain('No respondió en 5 s')
    expect(t).toContain('registro de Iridium de hoy')
    expect(t).toContain('`.iridium/plugins/pruebas/`')
  })

  it('la salida de un botón, sin colores y en sus últimas líneas', () => {
    const salida = `uno\r\n\u001b[31mdos\u001b[0m\r\ntres\r\n\r\n`
    expect(ultimasLineas(salida, 2)).toBe('dos\ntres')
  })

  it('la vigía da los archivos de un proyecto, sin .git ni node_modules', () => {
    expect(archivoDeProyecto('Alfa\\src\\a.ts')).toEqual({ proyecto: 'Alfa', archivo: 'src/a.ts' })
    expect(archivoDeProyecto('Alfa\\.git\\index')).toBeNull()
    expect(archivoDeProyecto('Alfa\\node_modules\\x\\y.js')).toBeNull()
    expect(archivoDeProyecto('Alfa')).toBeNull()
  })

  it('la IA de una carpeta simple sabe dónde está la guía de los plugins', () => {
    expect(INSTRUCCION_CARPETA_SIMPLE).toContain('referencias/plugins.md')
  })
})

/** Una página de mentira: hace lo que la prueba le pide con cada evento. */
function paginaDeMentira(
  responder: (desde: DesdeLaPagina, id: number, evento: string) => void,
  cargar = true,
) {
  const abiertas: { clave: string; cerrada: boolean; frenada: boolean }[] = []
  const abrir = (p: PluginADespertar, desde: DesdeLaPagina) => {
    const a = { clave: p.clave, cerrada: false, frenada: false }
    abiertas.push(a)
    if (cargar) setTimeout(() => desde.listo(), 1)
    else setTimeout(() => desde.fallo('Al cargar: SyntaxError: falta un paréntesis'), 1)
    return {
      enviar: (id: number, e: { evento: string }) => responder(desde, id, e.evento),
      cerrar: () => {
        a.cerrada = true
      },
      frenar: () => {
        a.frenada = true
      },
    }
  }
  return { abrir, abiertas }
}

const plugin = (carpeta: string): PluginADespertar => ({
  clave: `R|${carpeta}`,
  ruta: 'R',
  carpeta,
  dir: 'D',
  red: [],
})

describe('el anfitrión', () => {
  afterEach(() => vi.useRealTimers())

  it('despierta, manda el evento y termina bien', async () => {
    const m = paginaDeMentira((d, id) => d.terminado(id, null))
    const a = new Anfitrion({ abrir: m.abrir, atender: async () => null, alFallaSuelta: () => {} })
    expect(await a.evento(plugin('pruebas'), { evento: 'mostrar' })).toEqual({ ok: true })
    expect(a.despiertosAhora()).toEqual(['R|pruebas'])
  })

  it('uno que no carga lo dice, y uno que tira un error en el evento también', async () => {
    const m = paginaDeMentira(() => {}, false)
    const a = new Anfitrion({ abrir: m.abrir, atender: async () => null, alFallaSuelta: () => {} })
    expect(await a.evento(plugin('roto'), { evento: 'mostrar' })).toMatchObject({
      ok: false,
      motivo: expect.stringContaining('SyntaxError'),
    })
    const m2 = paginaDeMentira((d, id) => d.terminado(id, 'TypeError: x is undefined'))
    const b = new Anfitrion({ abrir: m2.abrir, atender: async () => null, alFallaSuelta: () => {} })
    expect(await b.evento(plugin('error'), { evento: 'mostrar' })).toEqual({
      ok: false,
      motivo: 'TypeError: x is undefined',
    })
  })

  it('uno colgado: a los 5 s «No respondió» y se frena', async () => {
    const m = paginaDeMentira(() => {})
    const a = new Anfitrion({
      abrir: m.abrir,
      atender: async () => null,
      alFallaSuelta: () => {},
      tiempoMs: 60,
    })
    const r = await a.evento(plugin('colgado'), { evento: 'mostrar' })
    expect(r).toEqual({ ok: false, motivo: 'No respondió en 0.06 s' })
    expect(m.abiertas[0]?.frenada).toBe(true)
    expect(a.despiertosAhora()).toEqual([])
  })

  it('mientras espera un `correr`, el reloj se para', async () => {
    let atender: (p: PluginADespertar, pedido: unknown) => Promise<unknown> = async () => null
    const m = paginaDeMentira((d, id) => {
      void d.pedir({ que: 'correr', comando: 'lento' }).then(() => d.terminado(id, null))
    })
    atender = (_p, pedido) =>
      (pedido as { que: string }).que === 'correr'
        ? new Promise((r) => setTimeout(() => r({ ok: true }), 200))
        : Promise.resolve(null)
    const a = new Anfitrion({
      abrir: m.abrir,
      atender: (p, x) => atender(p, x),
      alFallaSuelta: () => {},
      tiempoMs: 80,
    })
    expect(await a.evento(plugin('corre'), { evento: 'mostrar' })).toEqual({ ok: true })
  })

  it('mientras espera tu respuesta a `confirmar`, el reloj también se para (D-268)', async () => {
    const m = paginaDeMentira((d, id) => {
      void d.pedir({ que: 'confirmar', texto: '¿Seguro?' }).then(() => d.terminado(id, null))
    })
    const a = new Anfitrion({
      abrir: m.abrir,
      atender: () => new Promise((r) => setTimeout(() => r(true), 200)),
      alFallaSuelta: () => {},
      tiempoMs: 80,
    })
    expect(await a.evento(plugin('pregunta'), { evento: 'mostrar' })).toEqual({ ok: true })
  })

  it('cerrar una página a medio cargar no cuenta como falla cuando vence su tiempo (T-356)', async () => {
    const a = new Anfitrion({
      abrir: () => ({ enviar: () => {}, cerrar: () => {}, frenar: () => {} }),
      atender: async () => null,
      alFallaSuelta: () => {},
      tiempoMs: 60,
    })
    const r = a.evento(plugin('apps'), { evento: 'mostrar' })
    a.adoptar(plugin('apps'), (_p, desde) => {
      setTimeout(() => desde.listo(), 0)
      return { enviar: (id) => desde.terminado(id, null), cerrar: () => {}, frenar: () => {} }
    })
    expect(await r).toMatchObject({ ok: false, cuenta: false })
    await new Promise((x) => setTimeout(x, 100))
    expect(a.estaDespierto('R|apps')).toBe(true)
  })

  it('la vista propia: adoptar cierra la escondida sin falla y le manda los eventos a la de la sección (D-268)', async () => {
    const escondida = paginaDeMentira((d, id) => d.terminado(id, null))
    const a = new Anfitrion({ abrir: escondida.abrir, atender: async () => null, alFallaSuelta: () => {} })
    expect(await a.evento(plugin('apps'), { evento: 'archivos', dato: { rutas: [] } })).toEqual({ ok: true })
    const recibidos: string[] = []
    let desdeVista: DesdeLaPagina | null = null
    const cerradas: (string | undefined)[] = []
    a.adoptar(plugin('apps'), (_p, desde) => {
      desdeVista = desde
      setTimeout(() => desde.listo(), 1)
      return {
        enviar: (id, e) => {
          recibidos.push(e.evento)
          desde.terminado(id, null)
        },
        cerrar: (motivo) => cerradas.push(motivo),
        frenar: () => {},
      }
    })
    expect(escondida.abiertas[0]?.cerrada).toBe(true)
    expect(await a.evento(plugin('apps'), { evento: 'mostrar' })).toEqual({ ok: true })
    expect(recibidos).toEqual(['mostrar'])
    expect(escondida.abiertas).toHaveLength(1)
    // El `webview` se desmontó: se duerme sin contar falla, y lo próximo despierta otra escondida.
    ;(desdeVista as DesdeLaPagina | null)?.cerrada()
    expect(a.estaDespierto('R|apps')).toBe(false)
    expect(await a.evento(plugin('apps'), { evento: 'boton' } as never)).toEqual({ ok: true })
    expect(escondida.abiertas).toHaveLength(2)
  })

  it('hasta cuatro despiertos: el quinto duerme al más quieto; sin uso se duerme solo', async () => {
    // Con el reloj simulado: con la PC cargada, 50 ms de verdad vencían antes de mirar.
    vi.useFakeTimers()
    onTestFinished(() => {
      vi.useRealTimers()
    })
    const mostrar = async (c: string) => {
      const r = a.evento(plugin(c), { evento: 'mostrar' })
      await vi.advanceTimersByTimeAsync(5)
      expect(await r).toEqual({ ok: true })
    }
    const m = paginaDeMentira((d, id) => d.terminado(id, null))
    const a = new Anfitrion({
      abrir: m.abrir,
      atender: async () => null,
      alFallaSuelta: () => {},
      dormirMs: 50,
    })
    for (const c of ['a', 'b', 'c', 'd']) await mostrar(c)
    a.visible('R|a', true)
    await mostrar('e')
    expect(a.despiertosAhora().sort()).toEqual(['R|a', 'R|c', 'R|d', 'R|e'])
    await vi.advanceTimersByTimeAsync(120)
    // El que se ve no se duerme.
    expect(a.despiertosAhora()).toEqual(['R|a'])
    a.cerrarTodo()
    expect(a.despiertosAhora()).toEqual([])
  })

  it('un error suelto, fuera de un evento, cuenta aparte', async () => {
    let desde: DesdeLaPagina | null = null
    const sueltas: string[] = []
    const m = paginaDeMentira((d, id) => {
      desde = d
      d.terminado(id, null)
    })
    const a = new Anfitrion({
      abrir: m.abrir,
      atender: async () => null,
      alFallaSuelta: (_p, x) => sueltas.push(x),
    })
    await a.evento(plugin('suelto'), { evento: 'mostrar' })
    ;(desde as DesdeLaPagina | null)?.fallo('Uncaught ReferenceError: nada')
    expect(sueltas).toEqual(['Uncaught ReferenceError: nada'])
  })
})

describe('`$` con la ficha aprobada', { timeout: 60_000 }, () => {
  let base: string
  let proyecto: string
  let avisos: AvisoPlugin[]
  let paneles: PanelPluginVista[]
  let registro: string[]

  async function escribir(archivos: Record<string, string>) {
    for (const [ruta, texto] of Object.entries(archivos)) {
      await mkdir(join(proyecto, ruta, '..'), { recursive: true })
      await writeFile(join(proyecto, ruta), texto)
    }
  }

  function armar(eventos: { evento: string }[] = [], estaDespierto = () => true, alOcultar?: 'no-sabe') {
    const plugins = new Plugins({
      archivo: new ArchivoDePlugins(join(base, 'datos', 'plugins.json')),
      leerFichas,
      gitDe: gitDePlugin,
      alCambiar: () => {},
      alAviso: (a) => avisos.push(a),
      registrar: (t) => registro.push(t),
      datos: new DatosDePlugins(join(base, 'datos', 'plugins-datos')),
      correr: correrEscondido,
      alPanel: (_r, _c, p) => paneles.push(p),
      anfitrion: {
        evento: async (_p, e) => {
          eventos.push(e)
          return { ok: true, ...(alOcultar && e.evento === 'ocultar' ? { ver: alOcultar } : {}) }
        },
        visible: () => {},
        dormir: () => {},
        estaDespierto,
        recargar: () => false,
        adoptar: () => {},
      },
    })
    return plugins
  }

  beforeEach(async () => {
    base = await mkdtemp(join(tmpdir(), 'iridium-pg2-'))
    proyecto = join(base, 'Alfa')
    avisos = []
    paneles = []
    registro = []
    await mkdir(join(base, 'afuera'), { recursive: true })
    await writeFile(join(base, 'afuera', 'secreto.txt'), 'no')
    await escribir({
      'src/a.ts': 'export const a = 1',
      'docs/estado.md': '# Estado',
      '.iridium/plugins/pruebas/plugin.json': JSON.stringify({
        contrato: 1,
        nombre: 'Pruebas',
        botones: [{ id: 'correr', texto: 'Correr', comando: 'echo hola' }],
        lee: ['src/**'],
        avisa: true,
      }),
      '.iridium/plugins/pruebas/plugin.js': 'export default function ($) {}',
      '.iridium/plugins/pc/plugin.json': JSON.stringify({ contrato: 1, nombre: 'PC', acceso: 'completo' }),
      '.iridium/plugins/pc/plugin.js': 'export default function ($) {}',
    })
    // Un repositorio de verdad, sin commitear: los plugins son de acá y se prenden solos; `.git/` existe.
    execFileSync('git', ['init', '-q'], { cwd: proyecto, windowsHide: true })
  })

  afterEach(async () => {
    await rm(base, { recursive: true, force: true, maxRetries: 5 })
  })

  it('leer y listar: dentro de `lee`, nunca .git/ ni afuera (tampoco por un enlace)', async () => {
    const p = armar()
    await p.lista(proyecto)
    expect(await p.atender(proyecto, 'pruebas', { que: 'leer', ruta: 'src/a.ts' })).toBe('export const a = 1')
    await expect(p.atender(proyecto, 'pruebas', { que: 'leer', ruta: 'docs/estado.md' })).rejects.toThrow(
      'fuera de lo que su ficha dice que lee',
    )
    await expect(
      p.atender(proyecto, 'pruebas', { que: 'leer', ruta: '../afuera/secreto.txt' }),
    ).rejects.toThrow('fuera del proyecto')
    await expect(
      p.atender(proyecto, 'pruebas', { que: 'leer', ruta: join(base, 'afuera', 'secreto.txt') }),
    ).rejects.toThrow('fuera del proyecto')
    await expect(p.atender(proyecto, 'pruebas', { que: 'leer', ruta: '.git/config' })).rejects.toThrow()
    expect(await p.atender(proyecto, 'pruebas', { que: 'listar', carpeta: '' })).toEqual([
      { nombre: 'src', tipo: 'carpeta' },
    ])
    // Un enlace de carpeta que sale del proyecto (en Windows, un «junction», que no pide permisos).
    await symlink(join(base, 'afuera'), join(proyecto, 'src', 'enlace'), 'junction')
    await expect(
      p.atender(proyecto, 'pruebas', { que: 'leer', ruta: 'src/enlace/secreto.txt' }),
    ).rejects.toThrow('sale del proyecto por un enlace')
    expect(registro.some((r) => r.includes('rechazado'))).toBe(true)
  })

  it('sin acceso completo no corre ni escribe; con él, sí (y queda en el registro)', async () => {
    const p = armar()
    await p.lista(proyecto)
    await expect(p.atender(proyecto, 'pruebas', { que: 'correr', comando: 'echo x' })).rejects.toThrow(
      'solo con "acceso": "completo"',
    )
    await expect(
      p.atender(proyecto, 'pruebas', { que: 'escribir', ruta: 'x.txt', texto: 'x' }),
    ).rejects.toThrow()
    const r = (await p.atender(proyecto, 'pc', {
      que: 'correr',
      comando: 'Get-ChildItem | Select-Object -ExpandProperty Name',
      shell: 'powershell',
      carpeta: join(base, 'afuera'),
    })) as { ok: boolean; salida: string }
    expect(r.ok).toBe(true)
    expect(r.salida).toContain('secreto.txt')
    expect(await p.atender(proyecto, 'pc', { que: 'leer', ruta: join(base, 'afuera', 'secreto.txt') })).toBe(
      'no',
    )
    await p.atender(proyecto, 'pc', { que: 'escribir', ruta: join(base, 'afuera', 'nuevo.txt'), texto: 'sí' })
    expect(await readFile(join(base, 'afuera', 'nuevo.txt'), 'utf8')).toBe('sí')
    expect(registro.some((x) => x.includes('corre (powershell'))).toBe(true)
  })

  it('mostrar guarda el último panel; guardar y recuperar; avisar con tope', async () => {
    const p = armar()
    await p.lista(proyecto)
    await p.atender(proyecto, 'pruebas', {
      que: 'mostrar',
      piezas: [
        { tipo: 'lista', filas: [{ id: 'f', texto: 'F', acciones: [{ id: 'borrar', texto: 'Borrar' }] }] },
      ],
    })
    expect(paneles.at(-1)?.piezas?.[0]?.tipo).toBe('lista')
    // Otra instancia (Iridium abierta de nuevo) lo ve al instante desde sus datos.
    expect((await armar().panel(proyecto, 'pruebas')).piezas).toHaveLength(1)
    await p.atender(proyecto, 'pruebas', { que: 'guardar', clave: 'ultima', valor: { ok: 3 } })
    expect(await armar().atender(proyecto, 'pruebas', { que: 'recuperar', clave: 'ultima' })).toEqual({
      ok: 3,
    })
    await expect(
      p.atender(proyecto, 'pruebas', { que: 'guardar', clave: 'mucho', valor: 'x'.repeat(1_100_000) }),
    ).rejects.toThrow('1 MB')
    for (let i = 0; i < 5; i++) await p.atender(proyecto, 'pruebas', { que: 'avisar', texto: `aviso ${i}` })
    expect(avisos.filter((a) => a.tipo === 'propio')).toHaveLength(3)
    await expect(p.atender(proyecto, 'pc', { que: 'avisar', texto: 'no puede' })).rejects.toThrow(
      '"avisa": true',
    )
    await expect(p.atender(proyecto, 'pruebas', { que: 'inventado' })).rejects.toThrow('pedido mal formado')
  })

  it('la vista propia: sin `mostrar`, con `confirmar` y `abrir`; se despierta al adoptarla, no al verse (D-268)', async () => {
    await escribir({
      '.iridium/plugins/apps/plugin.json': JSON.stringify({ contrato: 1, nombre: 'Apps', vista: 'propia' }),
      '.iridium/plugins/apps/plugin.js': 'export default function ($) {}',
    })
    const eventos: { evento: string }[] = []
    const confirmados: unknown[] = []
    const abiertos: string[] = []
    const adoptados: string[] = []
    const p = new Plugins({
      archivo: new ArchivoDePlugins(join(base, 'datos', 'plugins.json')),
      leerFichas,
      gitDe: gitDePlugin,
      alCambiar: () => {},
      alAviso: () => {},
      confirmar: async (c) => {
        confirmados.push(c)
        return true
      },
      abrirArchivo: (_r, archivo) => abiertos.push(archivo),
      anfitrion: {
        evento: async (_p, e) => {
          eventos.push(e)
          return { ok: true }
        },
        visible: () => {},
        dormir: () => {},
        estaDespierto: () => true,
        recargar: () => false,
        adoptar: (x) => adoptados.push(x.carpeta),
      },
    })
    const lista = await p.lista(proyecto)
    expect(lista.find((x) => x.carpeta === 'apps')?.vista).toBe('propia')
    expect(lista.find((x) => x.carpeta === 'pruebas')?.vista).toBe('piezas')
    await expect(
      p.atender(proyecto, 'apps', { que: 'mostrar', piezas: [{ tipo: 'texto', texto: 'x' }] }),
    ).rejects.toThrow('vista')
    expect(
      await p.atender(proyecto, 'apps', { que: 'confirmar', texto: '¿Borrar Gamma?', peligro: true }),
    ).toBe(true)
    expect(confirmados[0]).toMatchObject({
      nombre: 'Apps',
      texto: '¿Borrar Gamma?',
      boton: 'Confirmar',
      peligro: true,
    })
    await p.atender(proyecto, 'apps', { que: 'abrir', ruta: 'src\\a.ts' })
    expect(abiertos).toEqual(['src/a.ts'])
    await expect(
      p.atender(proyecto, 'apps', { que: 'abrir', ruta: '../afuera/secreto.txt' }),
    ).rejects.toThrow('sin «..»')
    await expect(p.atender(proyecto, 'apps', { que: 'abrir', ruta: 'no-existe.txt' })).rejects.toThrow(
      'no existe',
    )
    // Verse no la despierta escondida (la página es la del `webview`); adoptarla, sí, con `mostrar`.
    p.panelVisible(proyecto, 'apps', true)
    await new Promise((r) => setTimeout(r, 20))
    expect(eventos).toEqual([])
    expect(await p.paraVista(proyecto, 'pruebas')).toBeNull()
    await p.adoptar(proyecto, 'apps', () => {
      throw new Error('no se usa: el anfitrión de mentira no abre')
    })
    expect(adoptados).toEqual(['apps'])
    expect(eventos).toEqual([{ evento: 'mostrar' }])
  })

  /** Espera a que se manden los avisos en marcha. */
  const asentar = () => new Promise((r) => setTimeout(r, 80))
  const OCULTAR = { evento: 'ocultar' }
  const VUELVE = { evento: 'mostrar', dato: { vuelve: true } }

  it('avisa una vez al ocultarse su sección y una al volver, y nada al abrirla (T-356)', async () => {
    const eventos: { evento: string }[] = []
    const p = armar(eventos)
    await p.lista(proyecto)
    p.panelVisible(proyecto, 'pruebas', true)
    p.aLaVista(proyecto, 'pruebas', true)
    await asentar()
    expect(eventos).toEqual([{ evento: 'mostrar' }])
    p.aLaVista(proyecto, 'pruebas', false)
    p.aLaVista(proyecto, 'pruebas', false)
    await asentar()
    p.aLaVista(proyecto, 'pruebas', true)
    p.aLaVista(proyecto, 'pruebas', true)
    await asentar()
    expect(eventos.slice(1)).toEqual([OCULTAR, VUELVE])
    // Se desmontó (otro proyecto) y se abre de nuevo: el `mostrar` de siempre, sin otro de más.
    p.panelVisible(proyecto, 'pruebas', false)
    p.aLaVista(proyecto, 'pruebas', false)
    await asentar()
    p.panelVisible(proyecto, 'pruebas', true)
    p.aLaVista(proyecto, 'pruebas', true)
    await asentar()
    expect(eventos.slice(3)).toEqual([OCULTAR, { evento: 'mostrar' }])
  })

  it('si se durmió, o lo despertó otra cosa oculto, al volver le llega el `mostrar` de siempre (T-356)', async () => {
    const eventos: { evento: string }[] = []
    let despierto = false
    const p = armar(eventos, () => despierto)
    await p.lista(proyecto)
    p.panelVisible(proyecto, 'pruebas', true)
    p.aLaVista(proyecto, 'pruebas', true)
    await asentar()
    despierto = true
    p.aLaVista(proyecto, 'pruebas', false)
    await asentar()
    despierto = false
    p.aLaVista(proyecto, 'pruebas', true)
    await asentar()
    expect(eventos).toEqual([{ evento: 'mostrar' }, OCULTAR, { evento: 'mostrar' }])
    // Oculto y dormido, un botón lo despierta: esa página nueva nunca se mostró.
    despierto = true
    p.aLaVista(proyecto, 'pruebas', false)
    await asentar()
    despierto = false
    await p.alTerminarBoton(proyecto, 'pruebas', { id: 'correr', ok: true, codigo: 0, salida: '' })
    despierto = true
    eventos.length = 0
    p.aLaVista(proyecto, 'pruebas', true)
    await asentar()
    expect(eventos).toEqual([{ evento: 'mostrar' }])
  })

  it('uno que no escucha `ocultar` y se durmió oculto no se despierta al volver (T-356)', async () => {
    const eventos: { evento: string }[] = []
    let despierto = true
    const p = armar(eventos, () => despierto, 'no-sabe')
    await p.lista(proyecto)
    p.panelVisible(proyecto, 'pruebas', true)
    p.aLaVista(proyecto, 'pruebas', true)
    await asentar()
    p.aLaVista(proyecto, 'pruebas', false)
    await asentar()
    despierto = false
    eventos.length = 0
    p.aLaVista(proyecto, 'pruebas', true)
    await asentar()
    expect(eventos).toEqual([])
  })

  it('con idas y vueltas rápidas, el último aviso dice cómo quedó (T-356)', async () => {
    const eventos: { evento: string }[] = []
    const p = armar(eventos)
    await p.lista(proyecto)
    p.panelVisible(proyecto, 'pruebas', true)
    p.aLaVista(proyecto, 'pruebas', true)
    await asentar()
    for (const fin of [false, true]) {
      eventos.length = 0
      for (let i = 0; i < 7; i++) p.aLaVista(proyecto, 'pruebas', i % 2 === 0 ? fin : !fin)
      await asentar()
      expect(eventos).toEqual([fin ? VUELVE : OCULTAR])
    }
  })

  it('si se muestra de nuevo estando oculta (cambió su código), le dice que está oculta (T-356)', async () => {
    const eventos: { evento: string }[] = []
    const p = armar(eventos)
    await escribir({
      '.iridium/plugins/tres/plugin.json': JSON.stringify({ contrato: 1, nombre: 'Tres', vista: 'propia' }),
      '.iridium/plugins/tres/plugin.js': 'export default function ($) {}',
    })
    await p.lista(proyecto)
    const adoptar = () =>
      p.adoptar(proyecto, 'tres', () => {
        throw new Error('no se usa')
      })
    p.panelVisible(proyecto, 'tres', true)
    p.aLaVista(proyecto, 'tres', true)
    await adoptar()
    p.aLaVista(proyecto, 'tres', false)
    await asentar()
    eventos.length = 0
    await adoptar()
    await asentar()
    expect(eventos).toEqual([{ evento: 'mostrar' }, OCULTAR])
    p.aLaVista(proyecto, 'tres', true)
    await asentar()
    expect(eventos.slice(2)).toEqual([VUELVE])
  })

  it('el portapapeles y el navegador: solo si su ficha los pide, y lo copiado solo con su sección a la vista (T-283)', async () => {
    await escribir({
      '.iridium/plugins/enlaces/plugin.json': JSON.stringify({
        contrato: 1,
        nombre: 'Enlaces',
        vista: 'propia',
        portapapeles: true,
        navegador: true,
      }),
      '.iridium/plugins/enlaces/plugin.js': 'export default function ($) {}',
    })
    let copiado = 'https://ejemplo.org/a'
    const enlaces: string[] = []
    const p = new Plugins({
      archivo: new ArchivoDePlugins(join(base, 'datos', 'plugins.json')),
      leerFichas,
      gitDe: gitDePlugin,
      alCambiar: () => {},
      alAviso: () => {},
      registrar: (t) => registro.push(t),
      abrirEnlace: (u) => enlaces.push(u),
      portapapeles: async () => copiado,
    })
    await p.lista(proyecto)
    // Con la sección escondida no lee lo copiado; a la vista, sí.
    await expect(p.atender(proyecto, 'enlaces', { que: 'portapapeles' })).rejects.toThrow('se ve su sección')
    // Montada y escondida (otra sección a la vista) tampoco.
    p.panelVisible(proyecto, 'enlaces', true)
    await expect(p.atender(proyecto, 'enlaces', { que: 'portapapeles' })).rejects.toThrow('se ve su sección')
    p.aLaVista(proyecto, 'enlaces', true)
    expect(await p.atender(proyecto, 'enlaces', { que: 'portapapeles' })).toBe('https://ejemplo.org/a')
    copiado = 'x'.repeat(30_000)
    expect(((await p.atender(proyecto, 'enlaces', { que: 'portapapeles' })) as string).length).toBe(20_000)
    p.aLaVista(proyecto, 'enlaces', false)
    await expect(p.atender(proyecto, 'enlaces', { que: 'portapapeles' })).rejects.toThrow('se ve su sección')
    // Abrir una dirección web: al navegador, y queda en el registro.
    await p.atender(proyecto, 'enlaces', { que: 'abrir', ruta: ' https://ejemplo.org/b ' })
    expect(enlaces).toEqual(['https://ejemplo.org/b'])
    expect(registro.some((t) => t.includes('abre https://ejemplo.org/b'))).toBe(true)
    // Uno que no los pide no puede ninguna de las dos.
    p.aLaVista(proyecto, 'pruebas', true)
    await expect(p.atender(proyecto, 'pruebas', { que: 'portapapeles' })).rejects.toThrow(
      '"portapapeles": true',
    )
    await expect(
      p.atender(proyecto, 'pruebas', { que: 'abrir', ruta: 'https://ejemplo.org' }),
    ).rejects.toThrow('"navegador": true')
    expect(enlaces).toHaveLength(1)
  })

  it('pedir el portapapeles o el navegador es pedir más; la huella de los que no los piden no cambia (T-283)', () => {
    const sin = pideDe({ contrato: 1, nombre: 'A' })
    const con = pideDe({ contrato: 1, nombre: 'A', portapapeles: true, navegador: true })
    expect(sin).not.toHaveProperty('portapapeles')
    expect(pideMas(sin, con)).toEqual([
      'leer lo que copias mientras ves su sección',
      'abrir direcciones web en tu navegador',
    ])
    expect(pideMas(con, sin)).toEqual([])
    expect(huellaDe(con)).not.toBe(huellaDe(sin))
    // La huella de antes de T-283 (sin los campos nuevos), la misma: los plugins prendidos siguen prendidos.
    expect(huellaDe(sin)).toBe(huellaDe({ ...sin, portapapeles: false, navegador: false }))
    expect(leerFicha(JSON.stringify({ contrato: 1, nombre: 'A', portapapeles: 'si' })).tipo).toBe('no-carga')
  })

  it('una acción: solo la que está en su último panel', async () => {
    const eventos: { evento: string }[] = []
    const p = armar(eventos)
    await p.lista(proyecto)
    await p.atender(proyecto, 'pruebas', {
      que: 'mostrar',
      piezas: [
        { tipo: 'lista', filas: [{ id: 'f', texto: 'F', acciones: [{ id: 'borrar', texto: 'Borrar' }] }] },
      ],
    })
    expect(await p.accion(proyecto, 'pruebas', 'inventada', 'f')).toMatchObject({ tipo: 'error' })
    expect(await p.accion(proyecto, 'pruebas', 'borrar', 'f')).toEqual({ tipo: 'ok' })
    expect(eventos.at(-1)).toEqual({ evento: 'accion', dato: { accion: 'borrar', fila: 'f' } })
    expect(paneles.some((x) => x.haciendo?.texto === 'Borrar')).toBe(true)
  })

  it('tres fallas seguidas lo apagan solo con su aviso; cambiar su código lo vuelve a probar', async () => {
    let falla = true
    const p = new Plugins({
      archivo: new ArchivoDePlugins(join(base, 'datos', 'plugins.json')),
      leerFichas,
      gitDe: gitDePlugin,
      alCambiar: () => {},
      alAviso: (a) => avisos.push(a),
      registrar: (t) => registro.push(t),
      datos: new DatosDePlugins(join(base, 'datos', 'plugins-datos')),
      alPanel: (_r, _c, x) => paneles.push(x),
      anfitrion: {
        evento: async () => (falla ? { ok: false, motivo: 'No respondió en 5 s' } : { ok: true }),
        visible: () => {},
        dormir: () => {},
        estaDespierto: () => true,
        recargar: () => false,
        adoptar: () => {},
      },
    })
    await p.lista(proyecto)
    for (let i = 0; i < 3; i++) await p.reintentar(proyecto, 'pruebas')
    await p.lista(proyecto)
    const v = (await p.lista(proyecto)).find((x) => x.carpeta === 'pruebas')
    expect(v).toMatchObject({ estado: 'fallo', motivo: expect.stringContaining('No respondió') })
    expect(avisos.find((a) => a.tipo === 'apagado')).toMatchObject({ carpeta: 'pruebas' })
    // La IA lo arregla: cambia su código y vuelve solo.
    falla = false
    await writeFile(
      join(proyecto, '.iridium/plugins/pruebas/plugin.js'),
      'export default function ($) { /* ok */ }',
    )
    expect((await p.lista(proyecto)).find((x) => x.carpeta === 'pruebas')?.estado).toBe('prendido')
  })

  it('despierta a los que miran los archivos que cambiaron', async () => {
    await escribir({
      '.iridium/plugins/mira/plugin.json': JSON.stringify({ contrato: 1, nombre: 'Mira', mira: ['src/**'] }),
      '.iridium/plugins/mira/plugin.js': 'export default function ($) {}',
    })
    const eventos: { evento: string; dato?: unknown }[] = []
    const p = armar(eventos)
    await p.lista(proyecto)
    p.archivosCambiaron(proyecto, ['docs/estado.md'])
    p.archivosCambiaron(proyecto, ['src/a.ts', 'docs/estado.md'])
    await new Promise((r) => setTimeout(r, 50))
    expect(eventos).toEqual([{ evento: 'archivos', dato: { rutas: ['src/a.ts'] } }])
  })
})

describe('«Pruebas», el plugin de ejemplo de Iridium', () => {
  async function correrPlugin(boton: { id: string; ok: boolean; codigo: number; salida: string }) {
    const guardado = new Map<string, unknown>()
    const mostrado: unknown[] = []
    const avisos: string[] = []
    const al = new Map<string, (d?: unknown) => Promise<void>>()
    const $ = {
      al: (e: string, f: (d?: unknown) => Promise<void>) => al.set(e, f),
      mostrar: async (p: unknown) => {
        mostrado.push(p)
      },
      guardar: async (k: string, v: unknown) => {
        guardado.set(k, v)
      },
      recuperar: async (k: string) => guardado.get(k) ?? null,
      avisar: async (t: string) => {
        avisos.push(t)
      },
    }
    // Por su ruta en el disco: es el archivo que carga Iridium, sin tipos.
    const archivo = pathToFileURL(resolve('.iridium', 'plugins', 'pruebas', 'plugin.js')).href
    const m = (await import(/* @vite-ignore */ archivo)) as { default: (x: typeof $) => void }
    m.default($)
    await al.get('mostrar')?.()
    await al.get('boton')?.(boton)
    return { mostrado, avisos }
  }

  it('la ficha carga como la lee Iridium', async () => {
    expect(
      leerFicha(await readFile(join('.iridium', 'plugins', 'pruebas', 'plugin.json'), 'utf8')).tipo,
    ).toBe('ok')
  })

  it('lee lo que imprime Vitest: cuántas fallan y cuáles, con su archivo, y avisa', async () => {
    const salida = [
      ' FAIL  tests/co6-sin-armar.test.ts > qué falta armar > un commit solo de docs/',
      ' FAIL  tests/d081-github.test.ts > crear el repositorio > publica',
      ' FAIL  tests/co6-sin-armar.test.ts > qué falta armar > un commit solo de docs/',
      ' Test Files  2 failed | 122 passed (124)',
      '      Tests  2 failed | 1545 passed | 1 skipped (1548)',
    ].join('\n')
    const { mostrado, avisos } = await correrPlugin({ id: 'correr', ok: false, codigo: 1, salida })
    const r = revisarPiezas(mostrado.at(-1), ['correr', 'tipos'])
    expect(r.malas).toEqual([])
    const pruebas = r.piezas[0]
    expect(pruebas?.tipo === 'bloque' ? pruebas.piezas[0] : null).toMatchObject({
      estado: 'falla',
      texto: 'Fallan 2',
    })
    const lista = pruebas?.tipo === 'bloque' ? pruebas.piezas.find((p) => p.tipo === 'lista') : null
    expect(lista?.tipo === 'lista' ? lista.filas.map((f) => [f.texto, f.abrir]) : []).toEqual([
      ['qué falta armar > un commit solo de docs/', 'tests/co6-sin-armar.test.ts'],
      ['crear el repositorio > publica', 'tests/d081-github.test.ts'],
    ])
    expect(avisos).toEqual(['Fallan 2 pruebas'])
  })

  it('los tipos: cada error con su archivo y su línea', async () => {
    const salida = "src/main/x.ts(12,3): error TS2322: Type 'string' is not assignable to type 'number'."
    const { mostrado, avisos } = await correrPlugin({ id: 'tipos', ok: false, codigo: 2, salida })
    const tipos = revisarPiezas(mostrado.at(-1), []).piezas[1]
    const lista = tipos?.tipo === 'bloque' ? tipos.piezas.find((p) => p.tipo === 'lista') : null
    expect(lista?.tipo === 'lista' ? lista.filas[0] : null).toMatchObject({
      detalle: 'src/main/x.ts:12',
      abrir: 'src/main/x.ts',
    })
    expect(avisos).toEqual(['Hay 1 error de tipos'])
  })
})
