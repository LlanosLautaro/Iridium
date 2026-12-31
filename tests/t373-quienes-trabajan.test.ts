// Las IA que trabajan, en la barra de abajo (T-373): por proyecto, quién es cada una y cómo se dice el total.
import { describe, expect, it } from 'vitest'
import {
  ahoraConEsperas,
  conEsperas,
  copiasTrabajandoDe,
  loQueHace,
  quienesTrabajan,
  textoEsperaPrograma,
  textoQuienes,
  trabajoEn,
  turnosEsperados,
} from '../src/compartido/avanzando'
import type { AhoraEncargos, EncargoVisto } from '../src/compartido/encargos-vista'
import type { FichaSesion } from '../src/compartido/puente'

const ALFA = 'C:\\P\\Alfa'
const ARMAS = 'C:\\Datos\\copias\\alfa-armas'
const MAPA = 'C:\\Datos\\copias\\alfa-mapa'

const ficha = (ruta: string, cambio: Partial<FichaSesion> = {}): FichaSesion => ({
  ruta,
  estado: 'trabajando',
  preguntas: [],
  motivo: null,
  ...cambio,
})
const programa = (copia: string, frente: string | null) => ({
  proyecto: ALFA,
  copia,
  frente,
  titulo: 'Compilar',
  orden: 'call C:\\Alfa\\compilar.bat todo',
  sigue: true,
})

describe('quiénes trabajan (T-373)', () => {
  it('junta el chat del proyecto con sus frentes, aunque la ruta venga con otras mayúsculas', () => {
    const g = quienesTrabajan(
      [
        ficha(ARMAS, { deProyecto: 'c:\\p\\alfa', frente: 'armas', avance: 'Elegir el arco' }),
        ficha(ALFA, { frente: 'mapa' }),
        ficha('C:\\P\\Beta'),
      ],
      [],
    )
    expect(g).toHaveLength(2)
    expect(g[0]?.quienes.map((q) => [q.ruta, q.frente, q.detalle])).toEqual([
      [ALFA, null, null],
      [ARMAS, 'armas', 'Avanza sola: Elegir el arco'],
    ])
    expect(textoQuienes(g)).toBe('3 IA trabajando en 2 proyectos')
  })

  it('la que terminó o falló no cuenta', () => {
    const g = quienesTrabajan(
      [ficha(ALFA, { estado: 'terminada' }), ficha('C:\\P\\Beta', { estado: 'error', motivo: 'x' })],
      [],
    )
    expect(g).toEqual([])
  })

  it('un programa cuenta aparte, y no dos veces si su IA sigue trabajando', () => {
    const g = quienesTrabajan(
      [ficha(ARMAS, { deProyecto: ALFA, frente: 'armas' })],
      [programa(ARMAS, 'armas'), programa(MAPA, 'mapa')],
    )
    expect(g[0]?.quienes.map((q) => [q.frente, q.espera, q.detalle])).toEqual([
      ['armas', false, null],
      ['mapa', true, 'Espera que termine un programa: compilar.bat todo'],
    ])
    expect(textoQuienes(g)).toBe('1 IA trabajando y 1 esperando')
    expect(textoQuienes(quienesTrabajan([], [programa(MAPA, 'mapa')]))).toBe('1 esperando')
  })

  it('el chat dice qué programa espera, y que sigue sola solo si va a seguir (T-391)', () => {
    const p = programa(ARMAS, 'armas')
    expect(textoEsperaPrograma([p])).toBe(
      'Esperando que termine un programa: compilar.bat todo. Sigue sola cuando termine.',
    )
    expect(textoEsperaPrograma([{ ...p, sigue: false }])).toBe(
      'Esperando que termine un programa: compilar.bat todo',
    )
    expect(textoEsperaPrograma([p, { ...p, orden: 'pnpm test' }])).toBe(
      'Esperando que terminen 2 programas: compilar.bat todo · pnpm test. Sigue sola cuando terminen.',
    )
  })

  it('dice lo que hace con las palabras de su chat', () => {
    const paso = { tipo: 'herramienta', id: '1', accion: 'Editó', objeto: 'a.md' } as const
    expect(loQueHace([{ ...paso, ahora: 'Editando la documentación' }])).toBe('Editando la documentación')
    expect(loQueHace([paso])).toBe('Editó')
    expect(loQueHace([paso, { tipo: 'ia', id: '2', html: 'Listo', cuando: null }])).toBe('Trabajando')
    expect(loQueHace(undefined)).toBe('Trabajando')
  })

  it('el programa que lanzó el chat del proyecto lleva a ese chat', () => {
    const g = quienesTrabajan([], [programa(ALFA, null)])
    expect(g[0]?.quienes[0]).toMatchObject({ ruta: ALFA, enCopia: false, espera: true })
  })
})

describe('lo que una IA dejó de fondo se espera en todos lados (T-395)', () => {
  const quieta = ficha(ARMAS, {
    estado: 'terminada',
    deProyecto: ALFA,
    frente: 'armas',
    fondo: ['Pruebas con la app abierta'],
  })
  const ESPERA = 'Espera lo que dejó de fondo · Pruebas con la app abierta'

  it('la barra de abajo la cuenta como «esperando», con qué', () => {
    const g = quienesTrabajan([quieta], [])
    expect(g[0]?.quienes.map((q) => [q.frente, q.espera, q.detalle])).toEqual([['armas', true, ESPERA]])
    expect(textoQuienes(g)).toBe('1 esperando')
    expect(textoQuienes(quienesTrabajan([quieta, ficha(ALFA)], []))).toBe('1 IA trabajando y 1 esperando')
  })

  it('la pestaña y la tarjeta de su proyecto la esperan; escribiendo, trabaja aunque tenga algo de fondo', () => {
    const t = trabajoEn(null, copiasTrabajandoDe([quieta], ALFA))
    expect(t).toMatchObject({
      tuyas: 0,
      lineas: [],
      esperan: [`${ESPERA} (en paralelo: armas)`],
      espera: 'Pruebas con la app abierta',
    })
    const escribe = trabajoEn(null, copiasTrabajandoDe([{ ...quieta, estado: 'trabajando' }], ALFA))
    expect(escribe).toMatchObject({ tuyas: 1, esperan: [], espera: null })
  })

  it('con un programa además, es una sola que espera las dos cosas', () => {
    const juntas = conEsperas([quieta], [programa(ARMAS, 'armas'), programa(MAPA, 'mapa')])
    expect(juntas.map((f) => f.ruta)).toEqual([ARMAS, MAPA])
    expect(juntas[0]?.fondo).toHaveLength(2)
    expect(textoQuienes(quienesTrabajan([quieta], [programa(ARMAS, 'armas')]))).toBe('1 esperando')
  })

  it('en Frentes, su encargo pasa de «Trabajando» a «Esperando»', () => {
    const encargo = (copia: string) =>
      ({
        copia,
        detalle: 'trabaja en su copia',
        partes: [{ texto: 'Prepararlo en su copia', estado: 'anda', detalle: 'trabaja en su copia' }],
      }) as EncargoVisto
    const a = { trabajando: [encargo(ARMAS), encargo(MAPA)] } as AhoraEncargos
    const [armas, mapa] = ahoraConEsperas(a, [quieta]).trabajando
    expect(armas).toMatchObject({ quieto: 'fondo', detalle: `e${ESPERA.slice(1)}` })
    // Su parte también: sin la ruedita verde de lo que trabaja.
    expect(armas?.partes[0]).toMatchObject({ estado: 'espera', detalle: armas?.detalle })
    expect(mapa?.quieto).toBeUndefined()
    expect(ahoraConEsperas(a, [])).toEqual(a)
  })

  it('en Frentes, la parte del que solo espera su programa también espera; con su IA escribiendo, anda (T-396)', () => {
    const detalle = 'corre sus pruebas: compilar.bat todo'
    const encargo = (cambio: Partial<EncargoVisto>) =>
      ({
        copia: ARMAS,
        detalle,
        programa: 'compilar.bat todo',
        partes: [
          { texto: 'Prepararlo en su copia', estado: 'hecha', detalle: '' },
          { texto: 'Meterlo en el proyecto', estado: 'anda', detalle },
        ],
        ...cambio,
      }) as EncargoVisto
    const a = { trabajando: [encargo({ quieto: 'programa' }), encargo({})] } as AhoraEncargos
    const [espera, escribe] = ahoraConEsperas(a, []).trabajando
    expect(espera).toMatchObject({ quieto: 'programa', detalle })
    expect(espera?.partes.map((p) => [p.estado, p.detalle])).toEqual([
      ['hecha', ''],
      ['espera', detalle],
    ])
    expect(escribe?.partes.map((p) => p.estado)).toEqual(['hecha', 'anda'])
  })
})

describe('la que solo espera su turno se dice en todos lados (T-404)', () => {
  const turno = (copia: string, frente: string | null, espera: string) => ({
    proyecto: ALFA,
    copia,
    frente,
    espera,
  })
  // Al terminar su turno, la ficha ya no dice el frente.
  const quieta = ficha(MAPA, { estado: 'terminada', deProyecto: ALFA })
  const RECURSOS = [
    ['la carpeta', 'Espera la carpeta: la tiene el chat del proyecto'],
    ['el motor', 'Espera el motor: lo tiene «Lo de armas»'],
    ['las pruebas', 'Espera las pruebas: las tiene «Lo de armas»'],
  ] as const

  it.each(RECURSOS)('%s: la pestaña, la tarjeta y la barra, con las palabras de su chat', (_, espera) => {
    const turnos = [turno(MAPA, 'mapa', espera)]
    // Con su ficha terminada, y sin ficha, como al volver a abrir Iridium.
    for (const fichas of [[quieta], []]) {
      const t = trabajoEn(null, copiasTrabajandoDe(conEsperas(fichas, [], turnos), ALFA))
      expect(t).toMatchObject({
        tuyas: 0,
        lineas: [],
        esperan: [`${espera} (en paralelo: mapa)`],
        espera: espera.replace('Espera ', ''),
      })
      const g = quienesTrabajan(fichas, [], turnos)
      expect(g[0]?.quienes.map((q) => [q.ruta, q.frente, q.espera, q.detalle])).toEqual([
        [MAPA, 'mapa', true, espera],
      ])
      expect(textoQuienes(g)).toBe('1 esperando')
    }
  })

  it('al llegar el turno, nadie espera', () => {
    expect(copiasTrabajandoDe(conEsperas([quieta], [], []), ALFA)).toEqual([])
    expect(quienesTrabajan([quieta], [], [])).toEqual([])
  })

  it('otra IA trabajando gana, y la que escribe no espera', () => {
    const turnos = [turno(MAPA, 'mapa', RECURSOS[0][1])]
    const armas = ficha(ARMAS, { deProyecto: ALFA, frente: 'armas' })
    const t = trabajoEn(null, copiasTrabajandoDe(conEsperas([armas, quieta], [], turnos), ALFA))
    expect(t.tuyas).toBe(1)
    expect(t.esperan).toHaveLength(1)
    expect(textoQuienes(quienesTrabajan([armas, quieta], [], turnos))).toBe('1 IA trabajando y 1 esperando')
    expect(textoQuienes(quienesTrabajan([{ ...quieta, estado: 'trabajando' }], [], turnos))).toBe(
      '1 IA trabajando',
    )
  })

  it('con un programa o algo de fondo además, es una sola', () => {
    const turnos = [turno(MAPA, 'mapa', RECURSOS[0][1])]
    expect(quienesTrabajan([quieta], [programa(MAPA, 'mapa')], turnos)[0]?.quienes).toHaveLength(1)
    const g = quienesTrabajan([{ ...quieta, fondo: ['Pruebas'] }], [], turnos)
    expect(g[0]?.quienes.map((q) => q.detalle)).toEqual(['Espera lo que dejó de fondo · Pruebas'])
  })

  it('el chat del proyecto también puede esperar su turno', () => {
    const turnos = [turno(ALFA, null, RECURSOS[2][1])]
    const [suya] = conEsperas([ficha(ALFA, { estado: 'terminada' })], [], turnos)
    expect(trabajoEn(suya ?? null, []).esperan).toEqual([`${RECURSOS[2][1]} (chat del proyecto)`])
    expect(quienesTrabajan([], [], turnos)[0]?.quienes[0]).toMatchObject({ ruta: ALFA, enCopia: false })
  })

  it('junta los turnos de todos los proyectos', () => {
    const r = { proyecto: ALFA, trabajando: 0, esperan: 1, necesitan: 0, frenada: false }
    const uno = turno(MAPA, 'mapa', RECURSOS[1][1])
    expect(turnosEsperados([r, { ...r, turnos: [uno] }])).toEqual([uno])
  })
})
