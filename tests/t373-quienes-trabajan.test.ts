// Cómo está cada IA (T-373, T-391, T-395, T-404, T-440): una sola regla para las pestañas, la tarjeta, el robot, Frentes
// y el chat. Trabaja solo la que está encendida; las demás corren un programa, están en la fila o esperan.
import { describe, expect, it } from 'vitest'
import { loQueHace, type ProgramaEnMarcha } from '../src/compartido/avanzando'
import type { AhoraEncargos, EncargoVisto, TurnoEsperado } from '../src/compartido/encargos-vista'
import {
  cuantoLleva,
  decir,
  delProyecto,
  detalleDePrograma,
  type EstadoIA,
  estadoDe,
  estadoDeEncargo,
  iasEnMarcha,
  lineasDe,
  type Programa,
  repartirAhora,
  separar,
  textoSeparadas,
  turnosEsperados,
} from '../src/compartido/estado-ia'
import type { FichaSesion } from '../src/compartido/puente'

const ALFA = 'C:\\P\\Alfa'
const BETA = 'C:\\P\\Beta'
const ARMAS = 'C:\\Datos\\copias\\alfa-armas'
const MAPA = 'C:\\Datos\\copias\\alfa-mapa'
const MIN = 60_000
const T0 = 1_000_000_000

const ficha = (ruta: string, cambio: Partial<FichaSesion> = {}): FichaSesion => ({
  ruta,
  estado: 'trabajando',
  preguntas: [],
  motivo: null,
  ...cambio,
})
const programa = (
  copia: string,
  frente: string | null,
  cambio: Partial<ProgramaEnMarcha> = {},
): ProgramaEnMarcha => ({
  proyecto: ALFA,
  copia,
  frente,
  titulo: 'Compilar',
  orden: 'call C:\\Alfa\\compilar.bat todo',
  sigue: true,
  turno: 'pruebas',
  desde: T0,
  ...cambio,
})
const turno = (
  copia: string,
  frente: string,
  lugar: number,
  c: Partial<TurnoEsperado> = {},
): TurnoEsperado => ({
  proyecto: ALFA,
  copia,
  frente,
  recurso: 'pruebas',
  lugar,
  espera: 'Espera las pruebas: las tiene «Lo de armas»',
  ...c,
})
const como = (e: EstadoIA | null | undefined) => (e ? decir(e, T0 + 6 * MIN) : null)

describe('quién trabaja de verdad (T-440)', () => {
  it('el chat del proyecto y sus frentes, aunque la ruta venga con otras mayúsculas', () => {
    const ias = iasEnMarcha(
      [
        ficha(ARMAS, { deProyecto: 'c:\\p\\alfa', frente: 'armas', avance: 'Elegir el arco' }),
        ficha(ALFA, { frente: 'mapa' }),
        ficha(BETA),
      ],
      [],
    )
    expect(textoSeparadas(separar(ias))).toBe('3 IA trabajando en 2 proyectos')
    const alfa = delProyecto(ias, ALFA)
    expect(separar(alfa).trabajan.map((x) => [x.ruta, x.frente])).toEqual([
      [ALFA, null],
      [ARMAS, 'armas'],
    ])
    expect(lineasDe(alfa, T0)).toEqual(['Director: trabajando', 'Armas: avanza sola, Elegir el arco'])
  })

  it('la que terminó o falló no cuenta', () => {
    expect(iasEnMarcha([ficha(ALFA, { estado: 'terminada' }), ficha(BETA, { estado: 'error' })], [])).toEqual(
      [],
    )
  })

  it('una encendida, un programa y tres en la fila, en dos proyectos: trabaja una sola', () => {
    const turnos = [
      turno('C:\\c\\c', 'exportar', 2),
      turno('C:\\c\\a', 'avisos', 1),
      turno('C:\\c\\b', 'ajustes', 1, { proyecto: BETA }),
    ]
    const s = separar(iasEnMarcha([ficha(ARMAS, { deProyecto: ALFA })], [programa(MAPA, 'mapa')], turnos))
    expect([s.trabajan.length, s.programas.length, s.fila.length]).toEqual([1, 1, 3])
    // En el orden de verdad, no en el que llegaron; la fila de cada proyecto, junta (D-486).
    expect(s.fila.map((x) => x.frente)).toEqual(['avisos', 'exportar', 'ajustes'])
    expect(textoSeparadas(s)).toBe('1 IA trabajando, 1 programa corriendo y 3 en la fila en 2 proyectos')
  })

  it('sin ninguna encendida, nadie trabaja', () => {
    const s = separar(iasEnMarcha([], [], [turno(MAPA, 'mapa', 1), turno(ARMAS, 'armas', 2)]))
    expect(textoSeparadas(s)).toBe('Nadie trabaja: 2 en la fila')
  })

  it('cada una está en un solo estado: trabajar gana al programa, y el programa a la fila', () => {
    const p = [programa(ARMAS, 'armas')]
    const t = [turno(ARMAS, 'armas', 1)]
    const de = (fichas: FichaSesion[], ps = p) => iasEnMarcha(fichas, ps, t).map((x) => x.estado.e)
    expect(de([ficha(ARMAS, { deProyecto: ALFA })])).toEqual(['trabaja'])
    expect(de([ficha(ARMAS, { deProyecto: ALFA, estado: 'terminada' })])).toEqual(['programa'])
    expect(de([ficha(ARMAS, { deProyecto: ALFA, estado: 'terminada' })], [])).toEqual(['fila'])
  })

  it('el programa que lanzó el chat del proyecto lleva a ese chat', () => {
    expect(iasEnMarcha([], [programa(ALFA, null)])[0]).toMatchObject({ ruta: ALFA, enCopia: false })
  })

  it('dice lo que hace con las palabras de su chat', () => {
    const paso = { tipo: 'herramienta', id: '1', accion: 'Editó', objeto: 'a.md' } as const
    expect(loQueHace([{ ...paso, ahora: 'Editando la documentación' }])).toBe('Editando la documentación')
    expect(loQueHace([paso])).toBe('Editó')
    expect(loQueHace([paso, { tipo: 'ia', id: '2', html: 'Listo', cuando: null }])).toBe('Trabajando')
    expect(loQueHace(undefined)).toBe('Trabajando')
  })
})

describe('las palabras de cada marca', () => {
  const de = (ps: ProgramaEnMarcha[]) => estadoDe(iasEnMarcha([], ps), ARMAS)

  it('un programa: sus minutos y, si se sabe, cuánto suele tardar', () => {
    expect(como(de([programa(ARMAS, 'armas', { suele: 8 * MIN })]))).toBe(
      'Corren sus pruebas hace 6 min; suelen tardar 8. La IA está apagada y vuelve sola',
    )
    expect(como(de([programa(ARMAS, 'armas')]))).toBe(
      'Corren sus pruebas hace 6 min. La IA está apagada y vuelve sola',
    )
    // Solo dice que vuelve si va a volver (T-391).
    expect(como(de([programa(ARMAS, 'armas', { sigue: false })]))).toBe(
      'Corren sus pruebas hace 6 min. La IA está apagada',
    )
    const p = de([programa(ARMAS, 'armas', { suele: 8 * MIN })]) as Programa
    expect(cuantoLleva(p, T0 + 6 * MIN)).toBe('6 min')
    expect(detalleDePrograma(p, T0 + 6 * MIN)).toBe(
      'Sus pruebas, hace 6 min; suelen tardar 8: compilar.bat todo',
    )
  })

  it('la fila: su lugar', () => {
    const de = (c: Partial<TurnoEsperado>) =>
      como(estadoDe(iasEnMarcha([], [], [turno(MAPA, 'mapa', 3, c)]), MAPA))
    expect(de({})).toBe('3.º en la fila de las pruebas. La IA está apagada y vuelve sola cuando le toque')
    expect(de({ recurso: 'motor' })).toContain('3.º en la fila del motor')
    expect(de({ recurso: 'carpeta', cerrado: true })).toBe(
      '3.º en la fila de la carpeta. La IA ya terminó: falta juntar lo que hizo',
    )
  })

  it('lo que dejó de fondo: qué es, sin decir que está apagada (T-395)', () => {
    const quieta = ficha(ARMAS, { estado: 'terminada', deProyecto: ALFA, fondo: ['Pruebas'], fondoDesde: T0 })
    expect(como(estadoDe(iasEnMarcha([quieta], []), ARMAS))).toBe(
      'Corre lo que dejó de fondo hace 6 min: Pruebas. La IA vuelve sola cuando termine',
    )
  })

  it('junta los turnos de todos los proyectos (T-404)', () => {
    const r = { proyecto: ALFA, trabajando: 0, esperan: 1, porEmpezar: 0, necesitan: 0, frenada: false }
    const uno = turno(MAPA, 'mapa', 1)
    expect(turnosEsperados([r, { ...r, turnos: [uno] }])).toEqual([uno])
  })
})

describe('los bloques de Ahora', () => {
  const encargo = (id: string, copia: string | undefined, c: Partial<EncargoVisto> = {}) =>
    ({ id, copia, empezo: copia !== undefined, detalle: '', partes: [], ...c }) as unknown as EncargoVisto

  it('cada encargo en el suyo, la fila en su orden y lo que no empezó aparte', () => {
    const a = {
      trabajando: [encargo('E-1', ARMAS), encargo('E-2', MAPA)],
      cola: [
        encargo('E-3', 'C:\\c\\c'),
        encargo('E-4', 'C:\\c\\d'),
        encargo('E-5', undefined),
        encargo('E-6', 'C:\\c\\f', { espera: 'Espera lugar' }),
        encargo('E-7', 'C:\\c\\g', { frenado: true, espera: 'La papelera está llena' }),
      ],
      filas: { pruebas: [], motor: [], carpeta: [] },
    } as unknown as AhoraEncargos
    const ias = iasEnMarcha(
      [ficha(ARMAS, { deProyecto: ALFA })],
      [programa(MAPA, 'mapa')],
      [turno('C:\\c\\c', 'c', 2), turno('C:\\c\\d', 'd', 1)],
    )
    const r = repartirAhora(a, ias)
    const ids = (xs: { e?: EncargoVisto }[]) => xs.map((x) => x.e?.id)
    expect(r.trabajan.map((e) => e.id)).toEqual(['E-1'])
    expect(ids(r.programas)).toEqual(['E-2'])
    expect(r.filas.map(([que, xs]) => [que, ids(xs)])).toEqual([['pruebas', ['E-4', 'E-3']]])
    expect(r.porEmpezar.map((e) => e.id)).toEqual(['E-5'])
    expect(r.porSeguir.map((e) => e.id)).toEqual(['E-6'])
    expect(r.frenados.map((e) => e.id)).toEqual(['E-7'])
    // Con la cola frenada, lo que empezó no sigue solo: vuelve a la cola.
    const frenada = { ...a, frenada: true } as AhoraEncargos
    expect(repartirAhora(frenada, ias).porEmpezar.map((e) => e.id)).toEqual(['E-5', 'E-6'])
  })

  it('frenado manda aunque su IA todavía escriba (T-407)', () => {
    const e = encargo('E-1', ARMAS, { frenado: true, espera: 'La papelera está llena' })
    const a = { trabajando: [], cola: [e] } as unknown as AhoraEncargos
    expect(estadoDeEncargo(a, e, iasEnMarcha([ficha(ARMAS)], []))?.e).toBe('frenado')
  })
})
