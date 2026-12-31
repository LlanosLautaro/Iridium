// PG-I4 (frente Plugins, T-294, D-373): la parte de fondo con Node. La ficha (`fondo` sin acceso completo, sin
// `plugin.js`, sin `fondo.js`), la huella que pide más, el anfitrión con un fondo de mentira (arranca a la par, el reloj
// de la pantalla parado mientras espera, el latido que falta, el pedido de 30 s, la caída con su salida, el corte con
// gracia, las fallas en la misma cuenta y sin contarse dos veces, la recarga que reinicia las dos, lo que puede pedir el
// fondo, lo que manda solo), el arranque de fondo de verdad con un puerto de mentira (módulos y CommonJS), y `Plugins`
// con un proyecto de verdad (lo que no carga, la ruta de `fondo.js` que le llega al anfitrión).
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  faltaParaFondo,
  type HaciaFondo,
  huellaDe,
  leerFicha,
  pideDe,
  pideMas,
  problemasDeFicha,
  textoArreglo,
} from '../src/compartido/plugins'
import { Plugins } from '../src/main/app/plugins'
import { reglaPlugins } from '../src/main/core/control/plugins'
import { ArchivoDePlugins, DatosDePlugins, gitDePlugin, leerFichas } from '../src/main/infra/plugins'
import {
  Anfitrion,
  type DesdeElFondo,
  type DesdeLaPagina,
  type PluginADespertar,
} from '../src/main/plugins/anfitrion'
import { entornoDeFondo } from '../src/main/plugins/fondo'
import { arrancarFondo } from '../src/main/plugins/fondo-arranque'

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms))

describe('la ficha y la huella', () => {
  const ficha = (f: Record<string, unknown>) => JSON.stringify({ contrato: 1, nombre: 'Sistema', ...f })

  it('«fondo» solo con acceso completo', () => {
    expect(leerFicha(ficha({ fondo: true }))).toMatchObject({
      tipo: 'no-carga',
      motivo: expect.stringContaining('"acceso": "completo"'),
    })
    expect(leerFicha(ficha({ fondo: true, acceso: 'completo' })).tipo).toBe('ok')
  })

  it('sin `plugin.js` o sin `fondo.js` no carga, y el control lo marca', () => {
    const l = leerFicha(ficha({ fondo: true, acceso: 'completo' }))
    if (l.tipo !== 'ok') throw new Error('no carga')
    expect(faltaParaFondo(l.ficha, { conCodigo: false, fondo: 'fondo.js' })).toContain('plugin.js')
    expect(faltaParaFondo(l.ficha, { conCodigo: true, fondo: null })).toContain('fondo.js')
    expect(faltaParaFondo(l.ficha, { conCodigo: true, fondo: 'fondo.mjs' })).toBeNull()
    expect(
      problemasDeFicha('sistema', ficha({ fondo: true, acceso: 'completo' }), {
        conCodigo: true,
        fondo: null,
      }),
    ).toEqual([expect.stringContaining('sin `fondo.js`')])
    const avisos = reglaPlugins({
      plugins: [
        {
          carpeta: 'sistema',
          texto: ficha({ fondo: true, acceso: 'completo' }),
          conCodigo: false,
          fondo: 'fondo.js',
        },
        {
          carpeta: 'bien',
          texto: ficha({ fondo: true, acceso: 'completo' }),
          conCodigo: true,
          fondo: 'fondo.js',
        },
      ],
    } as never)
    expect(avisos).toHaveLength(1)
    expect(avisos[0]?.archivo).toBe('.iridium/plugins/sistema/plugin.json')
  })

  it('entra en la huella y en lo que pide de más; sin ella, la huella de siempre', () => {
    const sin = pideDe({ contrato: 1, nombre: 'S', acceso: 'completo' })
    const con = pideDe({ contrato: 1, nombre: 'S', acceso: 'completo', fondo: true })
    expect(huellaDe(sin)).not.toBe(huellaDe(con))
    expect(pideMas(sin, con)).toEqual(['correr una parte de fondo con Node mientras está despierto'])
    expect(pideMas(con, sin)).toEqual([])
    expect('fondo' in sin).toBe(false)
  })

  it('Pedir arreglo nombra `fondo.js` cuando falló la parte de fondo', () => {
    const p = { carpeta: 'sistema', nombre: 'Sistema', estado: 'fallo' as const }
    expect(textoArreglo({ ...p, motivo: 'Su parte de fondo se cerró sola (código 3)' })).toContain(
      '`fondo.js`',
    )
    expect(textoArreglo({ ...p, motivo: 'No respondió en 5 s' })).toContain('`plugin.js`')
  })

  it('el entorno del proceso: el de la PC sin lo de Iridium, con su plugin y su proyecto', () => {
    const env = entornoDeFondo(
      { PATH: 'C:/x', ELECTRON_RUN_AS_NODE: '1', IRIDIUM_DATOS: 'd', CLAUDE_CONFIG_DIR: 'c', HOME: 'h' },
      'sistema',
      'C:/Alfa',
    )
    expect(env).toEqual({ PATH: 'C:/x', HOME: 'h', IRIDIUM_PLUGIN: 'sistema', IRIDIUM_PROYECTO: 'C:/Alfa' })
  })
})

/** Un fondo de mentira: contesta lo que le piden con `responder`, da el latido si `late` y se puede hacer caer. */
function fondoDeMentira(o: {
  responder?: (dato: unknown, desde: DesdeElFondo, id: number) => void
  cargar?: boolean | string
  late?: boolean
}) {
  const abiertos: { clave: string; cortes: number[]; recibidos: HaciaFondo[]; desde: DesdeElFondo }[] = []
  const abrir = (p: PluginADespertar, desde: DesdeElFondo) => {
    const a = { clave: p.clave, cortes: [] as number[], recibidos: [] as HaciaFondo[], desde }
    abiertos.push(a)
    let latido: ReturnType<typeof setInterval> | null = null
    return {
      enviar(m: HaciaFondo) {
        a.recibidos.push(m)
        if (m.tipo === 'iniciar') {
          if (o.late !== false) latido = setInterval(() => desde.mensaje({ tipo: 'latido' }), 10)
          setTimeout(() => {
            if (o.cargar === false) return
            if (typeof o.cargar === 'string') desde.mensaje({ tipo: 'fallo', motivo: o.cargar })
            else desde.mensaje({ tipo: 'listo' })
          }, 2)
        }
        if (m.tipo === 'pedido') {
          if (o.responder) o.responder(m.dato, desde, m.id)
          else desde.mensaje({ tipo: 'respuesta', id: m.id, ok: true, valor: { eco: m.dato } })
        }
      },
      cortar(gracia: number) {
        a.cortes.push(gracia)
        if (latido) clearInterval(latido)
      },
    }
  }
  return { abrir, abiertos }
}

/** Una página de mentira que, en cada evento, hace `alEvento` con su puente. */
function paginaQue(
  alEvento: (desde: DesdeLaPagina, id: number, e: { evento: string; dato?: unknown }) => void,
) {
  const abiertas: { cerrada: boolean }[] = []
  const abrir = (_p: PluginADespertar, desde: DesdeLaPagina) => {
    const a = { cerrada: false }
    abiertas.push(a)
    setTimeout(() => desde.listo(), 1)
    return {
      enviar: (id: number, e: { evento: string; dato?: unknown }) => alEvento(desde, id, e),
      cerrar: () => {
        a.cerrada = true
      },
      frenar: () => {
        a.cerrada = true
      },
    }
  }
  return { abrir, abiertas }
}

/** Pide al fondo en cada evento y termina con lo que contestó (o el error). */
const pideAlFondo = (resultados: unknown[]) =>
  paginaQue((d, id, e) => {
    if (e.evento !== 'mostrar') return d.terminado(id, null)
    d.pedir({ que: 'fondo', dato: 'hola' }).then(
      (v) => {
        resultados.push(v)
        d.terminado(id, null)
      },
      (err: Error) => {
        resultados.push(`error: ${err.message}`)
        d.terminado(id, err.message)
      },
    )
  })

const sistema = (carpeta = 'sistema'): PluginADespertar => ({
  clave: `R|${carpeta}`,
  ruta: 'C:/R',
  carpeta,
  dir: 'D',
  red: [],
  nombre: 'Sistema',
  fondo: 'D/fondo.js',
})

describe('el anfitrión con la parte de fondo', () => {
  it('arranca a la par de la página, con su archivo y su proyecto, y contesta lo que le pide la pantalla', async () => {
    const r: unknown[] = []
    const f = fondoDeMentira({})
    const a = new Anfitrion({
      abrir: pideAlFondo(r).abrir,
      atender: async () => null,
      alFallaSuelta: () => {},
      abrirFondo: f.abrir,
    })
    expect(await a.evento(sistema(), { evento: 'mostrar' })).toEqual({ ok: true })
    expect(r).toEqual([{ eco: 'hola' }])
    expect(f.abiertos).toHaveLength(1)
    expect(f.abiertos[0]?.recibidos[0]).toEqual({
      tipo: 'iniciar',
      archivo: 'D/fondo.js',
      latidoMs: 2000,
      proyecto: { nombre: 'R', carpeta: 'C:/R' },
    })
    expect(a.conFondo('R|sistema')).toBe(true)
    a.cerrarTodo()
  })

  it('sin `fondo` en lo aprobado no arranca nada, y `fondo(...)` va a Iridium (que lo rechaza)', async () => {
    const f = fondoDeMentira({})
    const pedidos: unknown[] = []
    const r: unknown[] = []
    const a = new Anfitrion({
      abrir: pideAlFondo(r).abrir,
      atender: async (_p, x) => {
        pedidos.push(x)
        throw new Error('fondo: solo con "fondo": true')
      },
      alFallaSuelta: () => {},
      abrirFondo: f.abrir,
    })
    await a.evento({ ...sistema(), fondo: null }, { evento: 'mostrar' })
    expect(f.abiertos).toHaveLength(0)
    expect(pedidos).toEqual([{ que: 'fondo', dato: 'hola' }])
  })

  it('mientras la pantalla espera a su parte de fondo, su reloj de 5 s se para', async () => {
    const r: unknown[] = []
    const f = fondoDeMentira({
      responder: (_d, desde, id) =>
        setTimeout(() => desde.mensaje({ tipo: 'respuesta', id, ok: true, valor: 'lento' }), 200),
    })
    const a = new Anfitrion({
      abrir: pideAlFondo(r).abrir,
      atender: async () => null,
      alFallaSuelta: () => {},
      abrirFondo: f.abrir,
      tiempoMs: 80,
    })
    expect(await a.evento(sistema(), { evento: 'mostrar' })).toEqual({ ok: true })
    expect(r).toEqual(['lento'])
    a.cerrarTodo()
  })

  it('un latido que falta: la corta ya y cuenta una falla, que dice que fue la parte de fondo', async () => {
    const fallas: string[] = []
    const f = fondoDeMentira({ late: false })
    const a = new Anfitrion({
      abrir: paginaQue((d, id) => d.terminado(id, null)).abrir,
      atender: async () => null,
      alFallaSuelta: (_p, m) => fallas.push(m),
      abrirFondo: f.abrir,
      tiemposFondo: { sinLatidoMs: 60 },
    })
    await a.evento(sistema(), { evento: 'mostrar' })
    await espera(120)
    expect(fallas).toEqual(['Su parte de fondo se colgó: no dio señales en 0.06 s'])
    expect(f.abiertos[0]?.cortes).toEqual([0])
    expect(a.conFondo('R|sistema')).toBe(false)
    // La pantalla sigue despierta; lo próximo que la necesite la arranca de nuevo.
    expect(a.estaDespierto('R|sistema')).toBe(true)
    a.cerrarTodo()
  })

  it('un pedido sin respuesta en 30 s falla y cuenta, sin contar dos veces el error del evento', async () => {
    const fallas: string[] = []
    const r: unknown[] = []
    const f = fondoDeMentira({ responder: () => {} })
    const a = new Anfitrion({
      abrir: pideAlFondo(r).abrir,
      atender: async () => null,
      alFallaSuelta: (_p, m) => fallas.push(m),
      abrirFondo: f.abrir,
      tiemposFondo: { pedidoMs: 60 },
    })
    const res = await a.evento(sistema(), { evento: 'mostrar' })
    expect(r).toEqual(['error: Su parte de fondo no contestó en 0.06 s'])
    expect(fallas).toEqual(['Su parte de fondo no contestó en 0.06 s'])
    expect(res).toMatchObject({ ok: false, cuenta: false })
    a.cerrarTodo()
  })

  it('una caída cuenta, con su código y lo que imprimió; vuelve a arrancar con el próximo pedido', async () => {
    const fallas: string[] = []
    const r: unknown[] = []
    const f = fondoDeMentira({})
    const a = new Anfitrion({
      abrir: pideAlFondo(r).abrir,
      atender: async () => null,
      alFallaSuelta: (_p, m) => fallas.push(m),
      abrirFondo: f.abrir,
    })
    await a.evento(sistema(), { evento: 'mostrar' })
    f.abiertos[0]?.desde.salio(3, 'empieza\nTypeError: x no es una función\n')
    expect(fallas).toEqual([
      'Su parte de fondo se cerró sola (código 3): empieza\nTypeError: x no es una función',
    ])
    expect(a.conFondo('R|sistema')).toBe(false)
    expect(await a.evento(sistema(), { evento: 'mostrar' })).toEqual({ ok: true })
    expect(f.abiertos).toHaveLength(2)
    expect(r).toEqual([{ eco: 'hola' }, { eco: 'hola' }])
    a.cerrarTodo()
  })

  it('si no carga, la pantalla recibe ese error en su primer `fondo(...)` y cuenta una sola falla', async () => {
    const fallas: string[] = []
    const r: unknown[] = []
    const f = fondoDeMentira({ cargar: 'Error: Cannot find module "nada"' })
    const a = new Anfitrion({
      abrir: pideAlFondo(r).abrir,
      atender: async () => null,
      alFallaSuelta: (_p, m) => fallas.push(m),
      abrirFondo: f.abrir,
    })
    const res = await a.evento(sistema(), { evento: 'mostrar' })
    expect(r).toEqual(['error: Su parte de fondo no cargó: Error: Cannot find module "nada"'])
    expect(fallas).toHaveLength(1)
    expect(res).toMatchObject({ ok: false, cuenta: false })
  })

  it('no termina de cargar en 10 s: falla al cargar', async () => {
    const fallas: string[] = []
    const f = fondoDeMentira({ cargar: false })
    const a = new Anfitrion({
      abrir: paginaQue((d, id) => d.terminado(id, null)).abrir,
      atender: async () => null,
      alFallaSuelta: (_p, m) => fallas.push(m),
      abrirFondo: f.abrir,
      tiemposFondo: { cargaMs: 50 },
    })
    await a.evento(sistema(), { evento: 'mostrar' })
    await espera(100)
    expect(fallas).toEqual(['Su parte de fondo no terminó de cargar en 0.05 s'])
  })

  it('se corta con su pantalla, con gracia: lo que esperaba termina con «se cortó», sin falla', async () => {
    const fallas: string[] = []
    const r: unknown[] = []
    const f = fondoDeMentira({ responder: () => {} })
    const a = new Anfitrion({
      abrir: pideAlFondo(r).abrir,
      atender: async () => null,
      alFallaSuelta: (_p, m) => fallas.push(m),
      abrirFondo: f.abrir,
    })
    const ev = a.evento(sistema(), { evento: 'mostrar' })
    await espera(30)
    a.dormir('R|sistema')
    expect(await ev).toMatchObject({ ok: false, cuenta: false })
    await espera(5)
    expect(r).toEqual(['error: su parte de fondo se cortó (se durmió)'])
    expect(f.abiertos[0]?.cortes).toEqual([2000])
    expect(fallas).toEqual([])
  })

  it('al cerrar Iridium se corta sin gracia; una recarga reinicia las dos', async () => {
    const f = fondoDeMentira({})
    const pag = paginaQue((d, id) => d.terminado(id, null))
    const a = new Anfitrion({
      abrir: pag.abrir,
      atender: async () => null,
      alFallaSuelta: () => {},
      abrirFondo: f.abrir,
    })
    await a.evento(sistema(), { evento: 'mostrar' })
    expect(a.recargar('R|sistema')).toBe(true)
    expect(f.abiertos[0]?.cortes).toEqual([2000])
    await a.evento(sistema(), { evento: 'mostrar' })
    expect(pag.abiertas).toHaveLength(2)
    expect(f.abiertos).toHaveLength(2)
    a.cerrarTodo()
    expect(f.abiertos[1]?.cortes).toEqual([0])
  })

  it('ocupa un solo lugar de los cuatro despiertos; dormido el plugin, su fondo se corta', async () => {
    const f = fondoDeMentira({})
    const a = new Anfitrion({
      abrir: paginaQue((d, id) => d.terminado(id, null)).abrir,
      atender: async () => null,
      alFallaSuelta: () => {},
      abrirFondo: f.abrir,
    })
    for (const c of ['a', 'b', 'c', 'd']) await a.evento(sistema(c), { evento: 'mostrar' })
    expect(a.despiertosAhora()).toHaveLength(4)
    await a.evento(sistema('e'), { evento: 'mostrar' })
    expect(a.despiertosAhora()).toHaveLength(4)
    expect(f.abiertos[0]?.cortes).toEqual([2000])
    a.cerrarTodo()
  })

  it('la parte de fondo pide a Iridium solo avisar, guardar, recuperar y proyecto', async () => {
    const atendidos: unknown[] = []
    const f = fondoDeMentira({})
    const a = new Anfitrion({
      abrir: paginaQue((d, id) => d.terminado(id, null)).abrir,
      atender: async (_p, x) => {
        atendidos.push(x)
        return 'ok'
      },
      alFallaSuelta: () => {},
      abrirFondo: f.abrir,
    })
    await a.evento(sistema(), { evento: 'mostrar' })
    const fondo = f.abiertos[0]
    fondo?.desde.mensaje({ tipo: 'pedir', id: 1, pedido: { que: 'guardar', clave: 'x', valor: 1 } })
    fondo?.desde.mensaje({ tipo: 'pedir', id: 2, pedido: { que: 'correr', comando: 'del *' } })
    await espera(5)
    expect(atendidos).toEqual([{ que: 'guardar', clave: 'x', valor: 1 }])
    const respuestas = fondo?.recibidos.filter((m) => m.tipo === 'respuesta')
    expect(respuestas?.sort((x, y) => ('id' in x && 'id' in y ? x.id - y.id : 0))).toEqual([
      { tipo: 'respuesta', id: 1, ok: true, valor: 'ok' },
      expect.objectContaining({
        id: 2,
        ok: false,
        error: expect.stringContaining('lo demás lo hace con Node'),
      }),
    ])
    // Un mensaje que no es del esquema se ignora.
    fondo?.desde.mensaje({ tipo: 'ventana', abrir: 'algo' })
    a.cerrarTodo()
  })

  it('lo que manda solo va a la pantalla (alFondo); hasta 1 MB', async () => {
    const llegados: unknown[] = []
    const f = fondoDeMentira({})
    const a = new Anfitrion({
      abrir: paginaQue((d, id) => d.terminado(id, null)).abrir,
      atender: async () => null,
      alFallaSuelta: () => {},
      abrirFondo: f.abrir,
      alFondo: (_p, dato) => llegados.push(dato),
    })
    await a.evento(sistema(), { evento: 'mostrar' })
    f.abiertos[0]?.desde.mensaje({ tipo: 'pantalla', dato: { memoria: 50 } })
    f.abiertos[0]?.desde.mensaje({ tipo: 'pantalla', dato: 'x'.repeat(1024 * 1024 + 1) })
    expect(llegados).toEqual([{ memoria: 50 }])
    a.cerrarTodo()
  })

  it('lo que la pantalla manda a su fondo, hasta 1 MB y que se pueda pasar a JSON', async () => {
    const r: unknown[] = []
    const pag = paginaQue((d, id) => {
      const ciclo: Record<string, unknown> = {}
      ciclo.yo = ciclo
      Promise.allSettled([
        d.pedir({ que: 'fondo', dato: 'x'.repeat(1024 * 1024 + 1) }),
        d.pedir({ que: 'fondo', dato: ciclo }),
      ]).then((x) => {
        r.push(...x.map((y) => (y.status === 'rejected' ? (y.reason as Error).message : 'ok')))
        d.terminado(id, null)
      })
    })
    const a = new Anfitrion({
      abrir: pag.abrir,
      atender: async () => null,
      alFallaSuelta: () => {},
      abrirFondo: fondoDeMentira({}).abrir,
    })
    await a.evento(sistema(), { evento: 'mostrar' })
    expect(r).toEqual([
      'fondo: el mensaje pasa de 1 MB',
      'fondo: lo que se manda tiene que poder pasarse a JSON',
    ])
    a.cerrarTodo()
  })

  it('lo que manda el fondo no despierta ni mantiene despierto al plugin', async () => {
    const recibidos: string[] = []
    const a = new Anfitrion({
      abrir: paginaQue((d, id, e) => {
        recibidos.push(e.evento)
        d.terminado(id, null)
      }).abrir,
      atender: async () => null,
      alFallaSuelta: () => {},
      abrirFondo: fondoDeMentira({}).abrir,
      dormirMs: 60,
    })
    expect(await a.evento(sistema(), { evento: 'fondo', dato: 1 }, { sinUso: true })).toMatchObject({
      ok: false,
      cuenta: false,
    })
    expect(a.despiertosAhora()).toEqual([])
    await a.evento(sistema(), { evento: 'mostrar' })
    for (let i = 0; i < 4; i++) {
      await espera(25)
      await a.evento(sistema(), { evento: 'fondo', dato: i }, { sinUso: true })
    }
    // Pasó más de un minuto «de prueba» desde el último uso: se durmió aunque el fondo siguió mandando.
    await espera(30)
    expect(a.despiertosAhora()).toEqual([])
    expect(recibidos.filter((x) => x === 'fondo').length).toBeGreaterThan(0)
  })
})

/** Un puerto de mentira para el arranque de fondo de verdad. */
function puerto() {
  const mandados: Record<string, unknown>[] = []
  let alMensaje: (m: unknown) => void = () => {}
  return {
    mandados,
    enviar: (m: HaciaFondo) => alMensaje(m),
    p: {
      alMensaje: (fn: (m: unknown) => void) => {
        alMensaje = fn
      },
      mandar: (m: unknown) => mandados.push(m as Record<string, unknown>),
    },
    hasta: async (tipo: string, n = 1) => {
      for (let i = 0; i < 200; i++) {
        if (mandados.filter((m) => m.tipo === tipo).length >= n) return
        await espera(10)
      }
      throw new Error(`no llegó ${tipo}: ${JSON.stringify(mandados)}`)
    },
  }
}

describe('el arranque de fondo, con un `fondo.js` de verdad', () => {
  let base: string
  beforeEach(async () => {
    base = await mkdtemp(join(tmpdir(), 'iridium-pg4-'))
  })
  afterEach(async () => {
    await rm(base, { recursive: true, force: true, maxRetries: 5 })
  })

  const iniciar = (archivo: string): HaciaFondo => ({
    tipo: 'iniciar',
    archivo,
    latidoMs: 20,
    proyecto: { nombre: 'Alfa', carpeta: base },
  })

  it('un módulo: carga, late, contesta con Node, pide a Iridium, manda solo y se apaga con su `apagar`', async () => {
    const archivo = join(base, 'fondo.mjs')
    await writeFile(
      archivo,
      `import os from 'node:os'
export default function ($) {
  $.al('pedido', async (d) => {
    if (d === 'romper') throw new Error('no se puede')
    const guardado = await $.guardar('ultima', d)
    return { cpus: os.cpus().length > 0, proyecto: $.proyecto.nombre, guardado }
  })
  $.al('apagar', () => $.pantalla('chau'))
  $.pantalla({ hola: true })
}`,
    )
    const x = puerto()
    arrancarFondo(x.p)
    x.enviar(iniciar(archivo))
    await x.hasta('listo')
    expect(x.mandados).toContainEqual({ tipo: 'pantalla', dato: { hola: true } })
    await x.hasta('latido', 2)
    x.enviar({ tipo: 'pedido', id: 7, dato: 'algo' })
    await x.hasta('pedir')
    const pedir = x.mandados.find((m) => m.tipo === 'pedir') as { id: number; pedido: unknown }
    expect(pedir.pedido).toEqual({ que: 'guardar', clave: 'ultima', valor: 'algo' })
    x.enviar({ tipo: 'respuesta', id: pedir.id, ok: true, valor: null })
    await x.hasta('respuesta')
    expect(x.mandados.find((m) => m.tipo === 'respuesta')).toEqual({
      tipo: 'respuesta',
      id: 7,
      ok: true,
      valor: { cpus: true, proyecto: 'Alfa', guardado: null },
    })
    x.enviar({ tipo: 'pedido', id: 8, dato: 'romper' })
    await x.hasta('respuesta', 2)
    expect(x.mandados.filter((m) => m.tipo === 'respuesta')[1]).toMatchObject({
      id: 8,
      ok: false,
      error: expect.stringContaining('no se puede'),
    })
    x.enviar({ tipo: 'apagar' })
    await x.hasta('apagado')
    expect(x.mandados).toContainEqual({ tipo: 'pantalla', dato: 'chau' })
    const latidos = x.mandados.filter((m) => m.tipo === 'latido').length
    await espera(80)
    expect(x.mandados.filter((m) => m.tipo === 'latido').length).toBe(latidos)
  })

  it('CommonJS (`module.exports = function`) también carga', async () => {
    await mkdir(join(base, 'cjs'))
    await writeFile(join(base, 'cjs', 'package.json'), '{"type":"commonjs"}')
    const archivo = join(base, 'cjs', 'fondo.js')
    await writeFile(
      archivo,
      `const os = require('node:os')
module.exports = function ($) { $.al('pedido', () => typeof os.totalmem()) }`,
    )
    const x = puerto()
    arrancarFondo(x.p)
    x.enviar(iniciar(archivo))
    await x.hasta('listo')
    x.enviar({ tipo: 'pedido', id: 1, dato: null })
    await x.hasta('respuesta')
    expect(x.mandados.find((m) => m.tipo === 'respuesta')).toMatchObject({ ok: true, valor: 'number' })
    x.enviar({ tipo: 'apagar' })
  })

  it('uno que no exporta su función, o que tira al cargar, dice por qué; sin `pedido`, lo dice al pedirle', async () => {
    const roto = join(base, 'roto.mjs')
    await writeFile(roto, `throw new Error('falta la configuración')`)
    const x = puerto()
    arrancarFondo(x.p)
    x.enviar(iniciar(roto))
    await x.hasta('fallo')
    expect(x.mandados.find((m) => m.tipo === 'fallo')?.motivo).toContain('falta la configuración')
    x.enviar({ tipo: 'apagar' })

    const vacio = join(base, 'vacio.mjs')
    await writeFile(vacio, `export const nada = 1`)
    const y = puerto()
    arrancarFondo(y.p)
    y.enviar(iniciar(vacio))
    await y.hasta('fallo')
    expect(y.mandados.find((m) => m.tipo === 'fallo')?.motivo).toContain('no exporta su función')
    y.enviar({ tipo: 'apagar' })

    const mudo = join(base, 'mudo.mjs')
    await writeFile(mudo, `export default function () {}`)
    const z = puerto()
    arrancarFondo(z.p)
    z.enviar(iniciar(mudo))
    await z.hasta('listo')
    z.enviar({ tipo: 'pedido', id: 1, dato: null })
    await z.hasta('respuesta')
    expect(z.mandados.find((m) => m.tipo === 'respuesta')?.error).toContain("$.al('pedido', fn)")
    z.enviar({ tipo: 'apagar' })
  })
})

describe('`Plugins` con un proyecto de verdad', { timeout: 30_000 }, () => {
  let base: string
  let proyecto: string
  beforeEach(async () => {
    base = await mkdtemp(join(tmpdir(), 'iridium-pg4p-'))
    proyecto = join(base, 'Alfa')
    const archivos: Record<string, string> = {
      '.iridium/plugins/sistema/plugin.json': JSON.stringify({
        contrato: 1,
        nombre: 'Sistema',
        acceso: 'completo',
        fondo: true,
      }),
      '.iridium/plugins/sistema/plugin.js': 'export default function ($) {}',
      '.iridium/plugins/sistema/fondo.js': 'export default function ($) {}',
      '.iridium/plugins/sin-fondo/plugin.json': JSON.stringify({
        contrato: 1,
        nombre: 'Sin fondo',
        acceso: 'completo',
        fondo: true,
      }),
      '.iridium/plugins/sin-fondo/plugin.js': 'export default function ($) {}',
    }
    for (const [ruta, texto] of Object.entries(archivos)) {
      await mkdir(join(proyecto, ruta, '..'), { recursive: true })
      await writeFile(join(proyecto, ruta), texto)
    }
    execFileSync('git', ['init', '-q'], { cwd: proyecto, windowsHide: true })
  })
  afterEach(async () => {
    await rm(base, { recursive: true, force: true, maxRetries: 5 })
  })

  it('lo que no carga lo dice; al anfitrión le llega la ruta de `fondo.js` y `proyecto` dice que tiene fondo', async () => {
    const despertados: PluginADespertar[] = []
    const p = new Plugins({
      archivo: new ArchivoDePlugins(join(base, 'datos', 'plugins.json')),
      leerFichas,
      gitDe: gitDePlugin,
      alCambiar: () => {},
      alAviso: () => {},
      datos: new DatosDePlugins(join(base, 'datos', 'plugins-datos')),
      anfitrion: {
        evento: async (x) => {
          despertados.push(x)
          return { ok: true }
        },
        visible: () => {},
        dormir: () => {},
        estaDespierto: () => true,
        recargar: () => false,
        adoptar: () => {},
      },
    })
    const lista = await p.lista(proyecto)
    expect(lista.find((v) => v.carpeta === 'sin-fondo')).toMatchObject({
      estado: 'no-carga',
      motivo: expect.stringContaining('sin `fondo.js`'),
    })
    const s = lista.find((v) => v.carpeta === 'sistema')
    expect(s).toMatchObject({ estado: 'prendido', conFondo: true })
    expect(s?.pide?.fondo).toBe(true)
    p.panelVisible(proyecto, 'sistema', true)
    await espera(50)
    expect(despertados[0]?.fondo).toBe(join(proyecto, '.iridium', 'plugins', 'sistema', 'fondo.js'))
    expect(despertados[0]?.nombre).toBe('Sistema')
    expect(await p.atender(proyecto, 'sistema', { que: 'proyecto' })).toMatchObject({
      acceso: 'completo',
      fondo: true,
    })
    // Si `fondo` llega a Iridium (el anfitrión no lo atendió), se rechaza.
    await expect(p.atender(proyecto, 'sistema', { que: 'fondo', dato: 1 })).rejects.toThrow('fondo: solo con')
  })
})
