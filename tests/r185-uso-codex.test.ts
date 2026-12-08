// R-185: el uso de Codex en la barra de abajo, al lado del de Claude. Codex dice sus ventanas (`primary` y, en los
// planes que la tienen, `secondary`) con lo que dura cada una; Iridium las nombra por su duración.
import { describe, expect, it } from 'vitest'
import { nombreDeVentana, ventanasCodex } from '../src/compartido/puente'
import { usoDe, ventanasDe } from '../src/main/motor/codex'

describe('R-185: el uso de Codex en la barra', () => {
  it('nombra cada ventana por lo que dura', () => {
    expect(nombreDeVentana(300)).toBe('5 h')
    expect(nombreDeVentana(10_080)).toBe('Semana')
    expect(nombreDeVentana(1440)).toBe('Día')
    expect(nombreDeVentana(4320)).toBe('3 días')
    expect(nombreDeVentana(20)).toBe('1 h')
    expect(nombreDeVentana(null)).toBe('Uso')
    expect(nombreDeVentana(0)).toBe('Uso')
  })

  it('lee las dos ventanas de la cuenta, la principal primero, y la principal sigue igual para el avance', () => {
    const r = {
      rateLimits: {
        primary: { usedPercent: 12, windowDurationMins: 300, resetsAt: 1_800_000_000 },
        secondary: { usedPercent: 40, windowDurationMins: 10_080, resetsAt: null },
        rateLimitReachedType: null,
      },
    }
    expect(ventanasDe(r)).toEqual([
      { usado: 12, libera: 1_800_000_000_000, agotada: false, minutos: 300 },
      { usado: 40, libera: null, agotada: false, minutos: 10_080 },
    ])
    expect(usoDe(r)).toEqual({ usado: 12, libera: 1_800_000_000_000, agotada: false })
  })

  it('con una sola ventana, sin duración o sin datos', () => {
    expect(ventanasDe({ rateLimits: { primary: { usedPercent: 5 } } })).toEqual([
      { usado: 5, libera: null, agotada: false, minutos: null },
    ])
    expect(ventanasDe(null)).toEqual([])
    expect(ventanasDe({ rateLimits: { primary: null, secondary: null } })).toEqual([])
  })

  it('el tope alcanzado marca agotada la principal; la segunda, solo si llegó a 100', () => {
    const r = {
      rateLimits: {
        primary: { usedPercent: 60, windowDurationMins: 300 },
        secondary: { usedPercent: 70, windowDurationMins: 10_080 },
        rateLimitReachedType: 'rate_limit_reached',
      },
    }
    expect(ventanasDe(r).map((v) => v.agotada)).toEqual([true, false])
  })

  it('la barra usa las ventanas de la cuenta o, si no vienen, la principal sola', () => {
    const uso = { usado: 3, libera: null, agotada: false }
    expect(ventanasCodex(undefined)).toEqual([])
    expect(ventanasCodex({ plan: 'plus', uso: null })).toEqual([])
    expect(ventanasCodex({ plan: 'plus', uso })).toEqual([{ ...uso, minutos: null }])
    const ventanas = [{ ...uso, minutos: 300 }]
    expect(ventanasCodex({ plan: 'plus', uso, ventanas })).toBe(ventanas)
  })
})
