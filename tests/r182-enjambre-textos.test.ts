// R-182: lo que dicen el botón y el aviso del enjambre cuando no toma: por qué, agrupado por motivo.
import { describe, expect, it } from 'vitest'
import { porQueNoTomo, textoDelFin } from '../src/renderer/secciones/proyectos/enjambre-textos'

describe('por qué no tomó (R-182)', () => {
  it('agrupa los proyectos por motivo y nombra lo que frena a todos', () => {
    expect(
      porQueNoTomo(
        [
          { nombre: 'Alfa', motivo: 'usando' },
          { nombre: 'Beta', motivo: 'reciente' },
          { nombre: 'Gamma', motivo: 'reciente' },
          { nombre: 'Delta', motivo: 'reciente' },
        ],
        null,
      ),
    ).toBe('Alfa: lo estás usando y su carpeta no se toca; Beta, Gamma y Delta: lo suyo ya se tomó hace poco')
    // Lo que no entra en el uso dice cuánto pide y cuánto queda (D-328), de a uno.
    expect(
      porQueNoTomo(
        [
          { nombre: 'Alfa', motivo: 'uso', detalle: 'pide 26 % libre y quedan 13 %' },
          { nombre: 'Beta', motivo: 'uso' },
          { nombre: 'Gamma', motivo: 'uso' },
        ],
        null,
      ),
    ).toBe('Alfa: pide 26 % libre y quedan 13 %; Beta y Gamma: lo suyo no entra en el uso que queda')
    expect(porQueNoTomo([], 'sin-sesion')).toBe('Claude Code no tiene la sesión iniciada')
    expect(porQueNoTomo([], null)).toBe('')
  })

  it('el aviso del fin lo dice; sin nada que decir, que no hay nada por hacer; un error, en rojo', () => {
    expect(
      textoDelFin({ cuando: 1, motivo: 'nada', tomados: 0, esperan: [{ nombre: 'Alfa', motivo: 'usando' }] }),
    ).toEqual({
      texto: 'El enjambre no tomó nada: Alfa: lo estás usando y su carpeta no se toca.',
      error: false,
    })
    expect(textoDelFin({ cuando: 1, motivo: 'nada', tomados: 0 }).texto).toContain('ningún proyecto tiene')
    expect(
      textoDelFin({
        cuando: 1,
        motivo: 'listo',
        tomados: 1,
        esperan: [{ nombre: 'Beta', motivo: 'apagado' }],
      }).texto,
    ).toBe(
      'El enjambre terminó: tomó 1 paso. Lo hecho está en cada proyecto. No tomó: Beta: el avance solo está apagado ahí.',
    )
    expect(textoDelFin({ cuando: 1, motivo: 'fallo', tomados: 0, detalle: 'x' })).toMatchObject({
      error: true,
    })
  })
})
