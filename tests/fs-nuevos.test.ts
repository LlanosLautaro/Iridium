// Frentes, D-220: cómo empiezan los proyectos nuevos con el avance solo (Ajustes › Capacidades).
import { describe, expect, it } from 'vitest'
import { AJUSTE_AVANCE_INICIAL, alCrearProyecto, apagado, NINGUNO_APAGADO } from '../src/main/core/avance'
import { AjusteAvance as EsquemaAvance } from '../src/main/infra/config'

const ya = { proyectos: ['C:PBeta'], frentes: [{ ruta: 'C:PAlfa', carpeta: 'galeria' }] }

describe('los proyectos nuevos (D-220)', () => {
  it('de entrada empiezan prendidos, como antes; un config.json de antes los toma así', () => {
    expect(AJUSTE_AVANCE_INICIAL.nuevosApagados).toBe(false)
    const { nuevosApagados: _, ...viejo } = AJUSTE_AVANCE_INICIAL
    expect(EsquemaAvance.parse(viejo).nuevosApagados).toBe(false)
    expect(alCrearProyecto(ya, AJUSTE_AVANCE_INICIAL, 'C:PDelta')).toBe(ya)
  })

  it('con «apagados», el nuevo entra a la lista y lo que ya estaba no cambia', () => {
    const ajuste = { ...AJUSTE_AVANCE_INICIAL, nuevosApagados: true }
    const despues = alCrearProyecto(ya, ajuste, 'C:PDelta')
    expect(despues.proyectos).toEqual(['C:PBeta', 'C:PDelta'])
    expect(despues.frentes).toEqual(ya.frentes)
    expect(apagado(despues, 'C:PDelta', 'galeria')).toBe(true)
    expect(apagado(despues, 'C:PAlfa')).toBe(false)
    expect(alCrearProyecto(NINGUNO_APAGADO, ajuste, 'C:PDelta').proyectos).toEqual(['C:PDelta'])
  })

  it('vale aunque el avance solo esté apagado: decide cómo arranca si después lo prendés', () => {
    const ajuste = { ...AJUSTE_AVANCE_INICIAL, prendido: false, nuevosApagados: true }
    expect(alCrearProyecto(NINGUNO_APAGADO, ajuste, 'C:PDelta').proyectos).toEqual(['C:PDelta'])
  })
})
