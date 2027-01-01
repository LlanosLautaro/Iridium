// T-463 (E-207): que nada se estanque sin aviso. Cuándo un encargo que espera de más o falla seguido despierta al Director,
// qué se le dice, y cuánto lo espera la próxima corrida. Lo que pasa con copias y git de verdad está en `pa16-encargos`.
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type DependenciasEncargos, Encargos } from '../src/main/app/encargos'
import { desperto, mensajeParaDespertar, paraDespertar, seDetuvo } from '../src/main/core/director'
import {
  CORRIDA,
  cancelarPedido,
  type DatosEncargos,
  detenerCola,
  type Encargo,
  ESPERA_DECISION_MS,
  escribioElDirector,
  escribirEncargos,
  leerEncargos,
  ordenTermino,
  type Programa,
  pedir,
  ponerFrenada,
  porQueEspera,
  programaColgado,
  programaLanzado,
  programaTermino,
  queSigaCorriendo,
  queToca,
  type Resultado,
  SIN_ENCARGOS,
  type Situacion,
} from '../src/main/core/encargos'
import { novedadesEnTexto, textoDeFrentes } from '../src/main/core/encargos-textos'

const P = 'C:/Proyectos/Alfa'
const MIN = 60_000
const T = new Date(2027, 0, 1, 10, 0).getTime()
const e = (id: string, mas: Partial<Encargo> = {}): Encargo => ({
  id,
  proyecto: P,
  frente: id.toLowerCase(),
  titulo: `Lo de ${id}`,
  lograr: 'x',
  sabe: '',
  comprobar: 'x',
  noTocar: '',
  cambia: [],
  trae: [],
  entrega: [],
  motor: false,
  tamano: 'chico',
  despuesDe: [],
  estado: 'trabajando',
  orden: 1,
  huellas: {},
  avisos: [],
  frenos: 0,
  vueltas: 0,
  historia: [{ cuando: T, que: 'x' }],
  ...mas,
})
const datos = (...encargos: Encargo[]): DatosEncargos => ({ ...structuredClone(SIN_ENCARGOS), encargos })
const q = (encargo: string) => ({ proyecto: P, encargo })
const bien = (r: Resultado): DatosEncargos => {
  if (!r.ok) throw new Error(r.falta.join('. '))
  return r.datos
}
const s = (ahora: number, mas: Partial<Situacion> = {}): Situacion => ({
  aLaVez: 3,
  otrosTrabajando: 0,
  hayUso: true,
  respondiendo: new Set(),
  chatRespondiendo: [],
  ocupadas: [],
  copiasAjenas: [],
  motoresAjenos: [],
  dandose: [],
  trabados: new Map(),
  deAUno: new Set(),
  ahora,
  ...mas,
})
let pid = 1
const programa = (encargo: string, orden: string, mas: Partial<Programa> = {}): Programa => ({
  ...q(encargo),
  orden,
  turno: 'pruebas',
  carpeta: P,
  pid: pid++,
  nacio: T,
  hijos: [],
  salida: '',
  ...mas,
})
/** Corre una orden entera, desde pedirla. */
const correr = (d: DatosEncargos, orden: string, codigo: number | undefined, ahora: number) => {
  const p = programa('E-1', orden)
  return programaTermino(
    programaLanzado(bien(pedir(d, q('E-1'), ['pruebas'], ahora, orden)), p, ahora),
    p,
    codigo,
    false,
    ahora,
  )
}
const fallasDe = (d: DatosEncargos) => d.encargos[0]?.fallas?.map((f) => f.codigo) ?? []

/** E-9 tiene la carpeta; E-1 la espera desde T, y E-2 va después de E-1. */
const esperando = () => {
  const d = datos(
    e('E-1', { pide: { turnos: ['carpeta'], desde: T } }),
    e('E-9'),
    e('E-2', { estado: 'cola', despuesDe: ['E-1'] }),
  )
  d.turnos = [{ que: 'carpeta', proyecto: P, encargo: 'E-9', desde: T - 5 * MIN, paso: 'dado' }]
  return d
}

describe('cuándo está estancado', () => {
  const quienes = (d: DatosEncargos, ahora: number) =>
    paraDespertar(d, P, ahora)?.estancados?.map((x) => x.encargo.id) ?? []

  it('a los 50 minutos no; a los 61, una vez; si sigue igual, otra a las dos horas', () => {
    let d = esperando()
    expect(quienes(d, T + 50 * MIN)).toEqual([])
    const ahora = T + 61 * MIN
    const m = paraDespertar(d, P, ahora)
    expect(m?.estancados).toMatchObject([{ encargo: { id: 'E-1' }, espera: T }])
    if (m) d = desperto(d, P, m, ahora)
    // Reabrir Iridium no lo olvida.
    d = leerEncargos(escribirEncargos(d))
    expect(quienes(d, ahora + MIN)).toEqual([])
    expect(quienes(d, ahora + 119 * MIN)).toEqual([])
    expect(quienes(d, ahora + 120 * MIN)).toEqual(['E-1'])
  })
  it('pedir otra cosa es otra espera, y se vuelve a contar desde ahí', () => {
    let d = esperando()
    const m = paraDespertar(d, P, T + 61 * MIN)
    if (m) d = desperto(d, P, m, T + 61 * MIN)
    ;(d.encargos[0] as Encargo).pide = { turnos: ['carpeta'], desde: T, pidio: T + 70 * MIN }
    expect(quienes(d, T + 100 * MIN)).toEqual([])
    expect(quienes(d, T + 131 * MIN)).toEqual(['E-1'])
  })
  it('si se le está dando, o la cola está detenida, no', () => {
    const d = esperando()
    const dando = structuredClone(d)
    dando.turnos = [{ que: 'carpeta', proyecto: P, encargo: 'E-1', desde: T, paso: 'dando' }]
    expect(quienes(dando, T + 61 * MIN)).toEqual([])
    expect(quienes(ponerFrenada(d, P, true), T + 61 * MIN)).toEqual([])
    expect(quienes(bien(detenerCola(d, P, [], 'algo', T)), T + 61 * MIN)).toEqual([])
    expect(quienes(bien(detenerCola(d, P, ['E-1'], 'algo', T)), T + 61 * MIN)).toEqual([])
  })
  it('dos corridas seguidas con error, una vez; con otra falla más adelante, de nuevo', () => {
    let d = correr(datos(e('E-1')), 'a.bat', 1, T)
    expect(quienes(d, T)).toEqual([])
    d = correr(d, 'b.bat', 2, T + MIN)
    const m = paraDespertar(d, P, T + MIN)
    expect(m?.estancados?.[0]?.fallas?.map((f) => f.orden)).toEqual(['a.bat', 'b.bat'])
    if (m) d = desperto(d, P, m, T + MIN)
    expect(quienes(d, T + 2 * MIN)).toEqual([])
  })
  it('no gasta los despertares del Director ni lo frena que ya los haya gastado', () => {
    const d = esperando()
    d.despertares = [{ proyecto: P, seguidos: 3, avisado: true }]
    const m = paraDespertar(d, P, T + 61 * MIN)
    if (!m) throw new Error('no despierta')
    expect(seDetuvo(d, P, m)).toBe(false)
    expect(desperto(d, P, m, T).despertares).toEqual([{ proyecto: P, seguidos: 3, avisado: true }])
    const limpio = esperando()
    expect(desperto(limpio, P, m, T).despertares).toEqual([{ proyecto: P, seguidos: 0 }])
  })
})

describe('el límite de vueltas', () => {
  const dosMal = () => correr(correr(datos(e('E-1')), 'a.bat', 1, T), 'b.bat', 1, T)
  const lanza = (d: DatosEncargos, ahora: number) => queToca(d, s(ahora)).some((p) => p.que === 'lanzar')

  it('una bien pone la cuenta en cero; una cortada no cuenta ni borra', () => {
    expect(fallasDe(dosMal())).toEqual([1, 1])
    const una = correr(datos(e('E-1')), 'a.bat', 1, T)
    expect(fallasDe(correr(una, 'b.bat', 0, T))).toEqual([])
    expect(fallasDe(correr(una, 'b.bat', undefined, T))).toEqual([1])
  })
  it('la que dejó algo abierto cuenta una sola vez', () => {
    const p = programa('E-1', 'a.bat')
    let d = programaLanzado(datos(e('E-1')), p, T)
    d = ordenTermino(d, p, 1, false, T)
    d = programaTermino(d, p, 1, false, T)
    expect(fallasDe(d)).toEqual([1])
  })
  it('la que Iridium cortó por colgada sigue con su regla', () => {
    const p = programa('E-1', 'a.bat')
    const d = programaColgado(programaLanzado(datos(e('E-1')), p, T), p, 'no escribe', '', T)
    expect(fallasDe(d)).toEqual([])
    expect(d.encargos[0]?.colgados).toBe(1)
  })
  it('la tercera espera; sin respuesta corre al cumplirse el plazo, y la cuenta empieza de nuevo', () => {
    const d = bien(pedir(dosMal(), q('E-1'), ['pruebas'], T, 'c.bat'))
    expect(lanza(d, T)).toBe(false)
    expect(porQueEspera(d, q('E-1'), s(T))).toBe(
      'Espera a que la IA del proyecto decida, porque sus dos últimas corridas terminaron con error: si no contesta, sigue sola a las 10:10',
    )
    const guardado = leerEncargos(escribirEncargos(d))
    expect(lanza(guardado, T + ESPERA_DECISION_MS - 1)).toBe(false)
    expect(lanza(guardado, T + ESPERA_DECISION_MS)).toBe(true)
    const corre = programaLanzado(guardado, programa('E-1', 'c.bat'), T + ESPERA_DECISION_MS)
    expect(fallasDe(corre)).toEqual([])
    expect(corre.encargos[0]?.decide).toBeUndefined()
  })
  it('retirarla y pedirla otra vez no reinicia el plazo', () => {
    let d = bien(pedir(dosMal(), q('E-1'), ['pruebas'], T, 'c.bat'))
    d = bien(cancelarPedido(d, q('E-1'), T + 5 * MIN))
    d = bien(pedir(d, q('E-1'), ['pruebas'], T + 6 * MIN, 'd.bat'))
    expect(lanza(d, T + 9 * MIN)).toBe(false)
    expect(lanza(d, T + 10 * MIN)).toBe(true)
  })
  it('el Director dice que siga, antes o después de que la pida, o le escribe otra cosa', () => {
    const d = bien(pedir(dosMal(), q('E-1'), ['pruebas'], T, 'c.bat'))
    expect(lanza(bien(queSigaCorriendo(d, 'E-1', T)), T)).toBe(true)
    const antes = bien(queSigaCorriendo(dosMal(), 'E-1', T))
    expect(lanza(bien(pedir(antes, q('E-1'), ['pruebas'], T, 'c.bat')), T)).toBe(true)
    const otra = bien(escribioElDirector(d, 'E-1', 'Corre solo la de mapas', true, T))
    expect(otra.encargos[0]?.pide).toBeUndefined()
    expect(lanza(bien(pedir(otra, q('E-1'), ['pruebas'], T, 'mapas.bat')), T)).toBe(true)
    expect(queSigaCorriendo(datos(e('E-1')), 'E-1', T)).toMatchObject({ ok: false })
  })
  it('pedir la carpeta sin orden no espera la decisión', () => {
    const d = bien(pedir(dosMal(), q('E-1'), ['carpeta'], T))
    expect(queToca(d, s(T)).map((p) => p.que)).toContain('dar')
  })
  it('mientras espera, las pruebas las usa otro', () => {
    let d = dosMal()
    d.encargos.push(e('E-2'))
    d = bien(pedir(d, q('E-1'), ['pruebas'], T, 'c.bat'))
    d = bien(pedir(d, q('E-2'), ['pruebas'], T + 1, 'otra.bat'))
    expect(queToca(d, s(T + 1)).filter((p) => p.que === 'lanzar')).toMatchObject([{ orden: 'otra.bat' }])
  })
})

describe('la corrida del chat, en la fila', () => {
  const pedida = (d: DatosEncargos, ahora = T) => bien(pedir(d, q(CORRIDA), ['pruebas'], ahora, 'todo.bat'))
  it('solo pruebas, y el chat puede pedir la carpeta mientras tanto', () => {
    expect(pedir(datos(), q(CORRIDA), ['motor'], T, 'x')).toMatchObject({ ok: false })
    expect(pedir(datos(), q(CORRIDA), ['carpeta', 'pruebas'], T, 'x')).toMatchObject({ ok: false })
    const d = bien(pedir(pedida(datos()), q('chat'), ['carpeta'], T))
    expect(d.pedidosChat).toHaveLength(2)
    expect(leerEncargos(escribirEncargos(d)).pedidosChat).toEqual(d.pedidosChat)
  })
  it('espera detrás del que llegó antes y no le quita la carpeta a nadie', () => {
    let d = datos(e('E-1'), e('E-2'), e('E-3'))
    d = programaLanzado(d, programa('E-3', 'tres.bat'), T)
    d = bien(pedir(d, q('E-1'), ['pruebas'], T, 'uno.bat'))
    d = bien(pedir(pedida(d, T + 1), q('E-2'), ['carpeta'], T + 2))
    expect(queToca(d, s(T + 2)).filter((p) => p.que === 'dar')).toMatchObject([{ quien: { encargo: 'E-2' } }])
    d.turnos = []
    d.programas = []
    expect(queToca(d, s(T + 2)).filter((p) => p.que === 'lanzar')).toMatchObject([{ orden: 'uno.bat' }])
  })
  it('con Frenar todo o una versión por entrar, espera', () => {
    const lanza = (d: DatosEncargos, mas: Partial<Situacion> = {}) =>
      queToca(d, s(T, mas)).some((p) => p.que === 'lanzar')
    expect(lanza(pedida(datos()))).toBe(true)
    expect(lanza(ponerFrenada(pedida(datos()), P, true))).toBe(false)
    expect(lanza(pedida(datos()), { porEntrar: true })).toBe(false)
  })
  it('al terminar lo despierta con cómo salió, sin gastar despertares', () => {
    const p = programa(CORRIDA, 'todo.bat', { foto: 'abcdef1234567' })
    let d = programaTermino(programaLanzado(pedida(datos()), p, T), p, 1, false, T)
    expect(d.turnos).toEqual([])
    d = leerEncargos(escribirEncargos(d))
    const m = paraDespertar(d, P, T)
    if (!m) throw new Error('no despierta')
    expect(m.corridas).toEqual(['la corrida que pidió terminó con error'])
    expect(seDetuvo({ ...d, despertares: [{ proyecto: P, seguidos: 3 }] }, P, m)).toBe(false)
    expect(novedadesEnTexto(d, P, [])).toContain(
      'La corrida que pediste, «todo.bat», terminó con error (código 1). Usó una foto del commit abcdef12.',
    )
    expect(mensajeParaDespertar(m)).toContain('mira lo que escribió con `correr`, sin orden')
    // Si la herramienta ya se lo contestó, no.
    const visto = programaTermino(programaLanzado(pedida(datos()), p, T), p, 0, true, T)
    expect(paraDespertar(visto, P, T)).toBeNull()
  })
  it('se ve en frentes_ver, en la fila y corriendo', () => {
    const ver = (d: DatosEncargos) => textoDeFrentes(d, P, s(T + 5 * MIN), [], T + 5 * MIN)
    let d = programaLanzado(datos(e('E-3')), programa('E-3', 'tres.bat'), T)
    d = pedida(d)
    expect(ver(d)).toMatch(
      /La corrida que pediste, «todo\.bat», está en la fila desde hace 5 min\. Espera las pruebas/,
    )
    d = programaLanzado(pedida(datos()), programa(CORRIDA, 'todo.bat'), T)
    expect(ver(d)).toMatch(/Las pruebas pesadas: la corrida que pediste, corre «todo\.bat» desde hace/)
  })
})

describe('con el reloj', () => {
  let carpeta: string
  let mandados: string[]
  let ahora: number
  let encargos: Encargos
  const abrir = async (d?: DatosEncargos, mas: Partial<DependenciasEncargos> = {}) => {
    if (d) await writeFile(join(carpeta, 'encargos.json'), escribirEncargos(d))
    encargos = new Encargos({
      datos: carpeta,
      proyectos: async () => [P],
      paralelo: {
        deQuien: () => null,
        de: async () => [],
        frenos: async () => ({ siguen: [], resueltas: [] }),
      } as unknown as DependenciasEncargos['paralelo'],
      ocupada: () => false,
      chatDe: () => null,
      mandar: async () => true,
      detener: async () => {},
      aLaVez: async () => 2,
      otrosTrabajando: () => 0,
      hayUso: () => true,
      ahora: () => ahora,
      programas: {
        procesos: async () => [],
        sinAnotar: async () => [],
        limpiarProgramas: async () => {},
      } as unknown as NonNullable<DependenciasEncargos['programas']>,
      despertar: async (p, texto) => {
        const n = await encargos.novedades(p)
        mandados.push(texto)
        await n?.dicho()
        return true
      },
      ...mas,
    })
    await encargos.iniciar()
  }
  /** Como el reloj de verdad: mira cada tanto. */
  const hasta = async (minuto: number) => {
    while (ahora < T + minuto * MIN) {
      ahora = Math.min(ahora + 5 * MIN, T + minuto * MIN)
      await encargos.mirar()
      await new Promise((r) => setTimeout(r, 15))
    }
  }
  beforeEach(async () => {
    carpeta = await mkdtemp(join(tmpdir(), 'iridium-t463-'))
    mandados = []
    ahora = T
  })
  afterEach(async () => {
    encargos.cerrando()
    await rm(carpeta, { recursive: true, force: true, maxRetries: 5 })
  })

  it('61 minutos despierta una vez, con todo lo que hace falta; a las dos horas, otra; al reabrir no repite', async () => {
    await abrir(esperando())
    await hasta(50)
    expect(mandados).toEqual([])
    await hasta(61)
    await vi.waitFor(() => expect(mandados).toHaveLength(1))
    expect(mandados[0]).toContain('Iridium te despierta: se estancó «Lo de E-1».')
    expect(mandados[0]).toMatch(
      /E-1 «Lo de E-1» \(e-1\): espera desde las 10:00 \(hace 1 h\)[\s\S]*la carpeta: E-9 «Lo de E-9»[\s\S]*Dependen de él: E-2/,
    )
    expect(mandados[0]).not.toContain('qué quedó hecho')
    await hasta(100)
    encargos.cerrando()
    await abrir()
    await hasta(170)
    expect(mandados).toHaveLength(1)
    await hasta(185)
    await vi.waitFor(() => expect(mandados).toHaveLength(2))
  })
  it('varios a la vez van en un solo mensaje', async () => {
    const d = esperando()
    d.encargos.push(
      e('E-5', {
        pide: { turnos: ['carpeta'], desde: T + 60 * MIN },
        fallas: [
          { orden: 'a.bat', codigo: 1, cuando: T },
          { orden: 'b.bat', codigo: 3, cuando: T + 61 * MIN },
        ],
      }),
    )
    ahora = T + 61 * MIN
    await abrir(d)
    await encargos.mirar()
    await vi.waitFor(() => expect(mandados).toHaveLength(1))
    expect(mandados[0]).toContain('se estancaron «Lo de E-1» y «Lo de E-5»')
    expect(mandados[0]).toMatch(
      /E-5 [^\n]*terminaron con error: «a\.bat» \(código 1[^\n]*«b\.bat» \(código 3/,
    )
    expect(mandados[0]).toContain('sigue sola')
    await encargos.mirar()
    expect(mandados).toHaveLength(1)
  })
  it('con la cola o el chat detenidos por el usuario, no; al soltarlos, sí', async () => {
    await abrir(ponerFrenada(esperando(), P, true))
    await hasta(90)
    expect(mandados).toEqual([])
    await encargos.reanudar(P)
    await vi.waitFor(() => expect(mandados).toHaveLength(1))
    encargos.cerrando()

    mandados = []
    ahora = T
    const d = esperando()
    d.despertares = [{ proyecto: P, seguidos: 0, detenido: true }]
    await abrir(d)
    await hasta(90)
    expect(mandados).toEqual([])
    await encargos.escribioAlChat(P)
    await encargos.mirar()
    await vi.waitFor(() => expect(mandados).toHaveLength(1))
  })
  it('lo dicho queda guardado', async () => {
    await abrir(esperando())
    await hasta(61)
    await vi.waitFor(async () =>
      expect(await readFile(join(carpeta, 'encargos.json'), 'utf8')).toContain('"dicho"'),
    )
  })
})
