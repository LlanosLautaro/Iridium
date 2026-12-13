// La prueba que cerró el evaluador aparte (D-347) sale de «Preguntas abiertas» sin respuesta del usuario: su informe,
// `docs/evidencia/Q-n.md`, alcanza para que la ruta que la nombra no esté mal escrita.
import { describe, expect, it } from 'vitest'
import { codigosQueExisten } from '../src/main/core/control/ruta'

describe('codigosQueExisten con los informes del evaluador (D-347)', () => {
  it('una Q-n con su informe existe aunque no tenga respuesta', () => {
    const { q } = codigosQueExisten(
      [],
      null,
      new Map(),
      new Set(['evidencia/Q-475.md', 'evidencia/Q-475/a.png']),
    )
    expect(q.has('Q-475')).toBe(true)
  })
  it('el informe de una iteración o un T-n no crea preguntas', () => {
    const { q } = codigosQueExisten(
      [],
      null,
      new Map(),
      new Set(['evidencia/PR-I4.md', 'evidencia/T-256.md']),
    )
    expect([...q]).toEqual([])
  })
})
