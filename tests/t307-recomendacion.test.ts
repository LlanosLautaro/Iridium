// La recomendación de la IA en una idea evaluada (T-307, D-383): cómo se lee, cuándo se muestra, el control de una mal
// escrita y la revisión del avance solo, que se la pide a las evaluadas de antes.
import { describe, expect, it } from 'vitest'
import {
  evaluacionDe,
  leerRecomendacion,
  partesDeEnlace,
  recomendacionDe,
  sinRecomendacion,
} from '../src/compartido/ideas'
import {
  clavesDeRevision,
  hayQueRevisar,
  type RevisionSola,
  sinRevisar,
  textoDe,
} from '../src/main/core/avance'
import type { ArchivosControl } from '../src/main/core/control/tipos'
import { reglaTrabajo } from '../src/main/core/control/trabajo'

const TEXTO =
  'Evaluada el 2026-12-22: chica, del Núcleo.\nRecomendación: aprobar — ahorra un paso cada día.\nLo demás.'

describe('la recomendación de una idea', () => {
  it('se lee con su porqué; otra palabra o sin porqué no se entiende', () => {
    expect(leerRecomendacion(TEXTO)).toEqual({ que: 'aprobar', porque: 'ahorra un paso cada día.' })
    expect(leerRecomendacion('Recomendacion: Rechazar - ya está hecho')).toEqual({
      que: 'rechazar',
      porque: 'ya está hecho',
    })
    expect(leerRecomendacion('Recomendación: esperar — no sé')).toBe('mal')
    expect(leerRecomendacion('Recomendación: aprobar')).toBe('mal')
    expect(leerRecomendacion('Una recomendación: aprobar')).toBeNull()
  })

  it('se muestra solo mientras el usuario no decidió', () => {
    expect(recomendacionDe({ estado: 'sin-evaluar', texto: TEXTO })?.que).toBe('aprobar')
    expect(recomendacionDe({ estado: 'aprobada', texto: TEXTO })).toBeNull()
    expect(recomendacionDe({ estado: 'rechazada', texto: TEXTO })).toBeNull()
  })

  it('sale del texto, y la evaluación se lee sin su fecha', () => {
    expect(sinRecomendacion(TEXTO)).toBe('Evaluada el 2026-12-22: chica, del Núcleo.\nLo demás.')
    expect(evaluacionDe(TEXTO)).toBe('Chica, del Núcleo.')
    expect(evaluacionDe('sin evaluar')).toBeNull()
  })

  it('al editar un enlace es de la IA: no se mezcla con lo escrito', () => {
    expect(partesDeEnlace('Recomendación: rechazar — ya la miramos.\nuna pizarra')).toEqual({
      escrito: 'una pizarra',
      deLaIa: 'Recomendación: rechazar — ya la miramos.',
    })
  })
})

it('el control marca una recomendación que no se entiende', () => {
  const con = (linea: string) =>
    reglaTrabajo({
      trabajo: `# Trabajo\n\n## T-1 — Algo\nEstado: nueva · Idea: IA\n${linea}\n`,
      frentes: [],
      documentos: [],
    } as unknown as ArchivosControl).map((a) => a.texto)
  expect(con('Recomendación: aprobar — vale.')).toEqual([])
  expect(con('Recomendación: quizás')).toEqual([
    expect.stringContaining('T-1: la recomendación no se entiende'),
  ])
})

it('la revisión del avance solo pide la recomendación que falta, una sola vez', () => {
  const r: RevisionSola = {
    ruta: 'C:\\P\\Alfa',
    nombre: 'Alfa',
    ideas: [],
    sinRecomendacion: ['T-7'],
    pasos: [],
    nucleo: [],
    sinPasos: [],
    sinLugar: [],
  }
  expect(hayQueRevisar(r)).toBe(true)
  expect(textoDe({ tipo: 'revision', revision: r })).toContain(
    'sin su recomendación (aprobar o rechazar): T-7',
  )
  expect(hayQueRevisar(sinRevisar(r, new Set(clavesDeRevision(r))))).toBe(false)
})
