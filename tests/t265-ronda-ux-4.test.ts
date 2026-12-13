// T-265 (la ronda de UX 4): un frente descartado va con los archivados de Frentes, no arriba con «Todo hecho».
import { describe, expect, it } from 'vitest'
import type { FrenteMapa } from '../src/compartido/puente'
import { archivado } from '../src/renderer/secciones/proyecto/frentes'

const frente = (o: Partial<FrenteMapa>): FrenteMapa =>
  ({
    clave: 'alfa',
    nombre: 'Alfa',
    estado: 'en uso',
    estadoTexto: 'hecho',
    pasos: [],
    sinLugar: [],
    ...o,
  }) as FrenteMapa

describe('los frentes archivados', () => {
  it('un frente en uso sin nada por hacer se archiva; uno en curso, no', () => {
    expect(archivado(frente({}))).toBe(true)
    expect(archivado(frente({ estado: 'en curso', estadoTexto: 'en curso' }))).toBe(false)
  })
  it('un frente descartado también se archiva', () => {
    expect(archivado(frente({ estado: 'otro', estadoTexto: 'descartado' }))).toBe(true)
  })
  it('otra palabra fuera del vocabulario no se archiva', () => {
    expect(archivado(frente({ estado: 'otro', estadoTexto: 'raro' }))).toBe(false)
  })
})
