// R-172: el resumen plegado del proceso dice también cuánto trabajó la IA, desde el mensaje hasta su respuesta.
import { describe, expect, it } from 'vitest'
import { duracionCorta } from '../src/compartido/agentes'
import { duracionDelTramo } from '../src/renderer/secciones/proyecto/duracion-tramo'

const ia = (id: string, cuando: number | null) => ({ tipo: 'ia' as const, id, html: '', cuando })
const herramienta = (id: string) => ({ tipo: 'herramienta' as const, id, accion: 'Leyó', objeto: null })

describe('R-172: cuánto trabajó la IA en un tramo', () => {
  it('desde el mensaje del usuario hasta la respuesta', () => {
    const entradas = [herramienta('h1'), ia('n1', 60_000), herramienta('h2'), ia('r', 12 * 60_000)]
    expect(duracionDelTramo(entradas, 0)).toBe(12 * 60_000)
    expect(duracionCorta(12 * 60_000)).toBe('12 min')
  })

  it('si retomó sola (sin mensaje), desde su primer texto', () => {
    const entradas = [ia('n1', 1_000), herramienta('h'), ia('r', 31_000)]
    expect(duracionDelTramo(entradas, null)).toBe(30_000)
  })

  it('sin horas, no dice nada', () => {
    expect(duracionDelTramo([herramienta('h'), ia('r', null)], null)).toBeNull()
  })
})
