// R-192: en el último día de la semana, el ritmo no dice «por día» (17 % en 5 h parecían «82 % por día»).
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ritmoSemana } from '../../src/main/core/uso'
import { Ritmo } from '../../src/renderer/ui/DetalleUso'

const HORA = 3_600_000
const AHORA = Date.UTC(2026, 11, 8, 15)

const texto = (usado: number, horasQuedan: number) => {
  const semana = { usado, libera: AHORA + horasQuedan * HORA, agotada: false }
  const r = ritmoSemana(semana, AHORA)
  if (!r) throw new Error('sin ritmo')
  return renderToStaticMarkup(createElement(Ritmo, { r, semana }))
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
}

describe('el ritmo en el último día (R-192)', () => {
  it('alcanza: dice lo que queda para las horas que faltan, sin «por día» de lo que queda', () => {
    const t = texto(83, 5)
    expect(t).toContain('Llevas 83 % en el día 7 de 7')
    expect(t).toContain('quedan 17 % para 5 h.')
    expect(t).not.toMatch(/hasta \d+ % por día/)
  })

  it('no alcanza: para llegar, lo que queda en las horas que faltan', () => {
    const t = texto(97, 20)
    expect(t).toContain('se agota')
    expect(t).toContain('hasta 3 % en las 20 h que faltan')
    expect(t).not.toMatch(/hasta \d+ % por día/)
  })

  it('con más de un día, sigue diciendo hasta cuánto por día', () => {
    expect(texto(50, 3 * 24)).toContain('quedan 50 % para 3 días, hasta 17 % por día.')
  })
})
