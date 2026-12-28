// Las IA que trabajan, en la barra de abajo (T-373): por proyecto, quién es cada una y cómo se dice el total.
import { describe, expect, it } from 'vitest'
import { loQueHace, quienesTrabajan, textoEsperaPrograma, textoQuienes } from '../src/compartido/avanzando'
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

  it('la que terminó, falló o espera lo de fondo no cuenta', () => {
    const g = quienesTrabajan(
      [
        ficha(ALFA, { estado: 'terminada', fondo: ['pruebas'] }),
        ficha('C:\\P\\Beta', { estado: 'error', motivo: 'x' }),
      ],
      [],
    )
    expect(g).toEqual([])
  })

  it('un programa cuenta aparte, y no dos veces si su IA sigue trabajando', () => {
    const g = quienesTrabajan(
      [ficha(ARMAS, { deProyecto: ALFA, frente: 'armas' })],
      [programa(ARMAS, 'armas'), programa(MAPA, 'mapa')],
    )
    expect(g[0]?.quienes.map((q) => [q.frente, q.programa, q.detalle])).toEqual([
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
    expect(g[0]?.quienes[0]).toMatchObject({ ruta: ALFA, enCopia: false, programa: true })
  })
})
