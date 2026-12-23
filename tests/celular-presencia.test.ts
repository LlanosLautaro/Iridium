// Cuándo la app del celular dice «Tu PC no responde» (T-324): un pedido viejo que falla después de que la PC contestó
// otro, o que venció con la app atrás, se prueba de nuevo; con la PC apagada, se dice a la primera.
import { describe, expect, it, vi } from 'vitest'
import { contesto, insistir, type Pantalla } from '../movil/src/presencia'

const aLaVista: Pantalla = { atras: () => false, idas: () => 0, alVolver: async () => {} }

describe('insistir', () => {
  it('con la PC apagada no insiste: se dice enseguida', async () => {
    const pedir = vi.fn(async () => null)
    expect(await insistir(pedir, aLaVista)).toBeNull()
    expect(pedir).toHaveBeenCalledTimes(1)
  })

  it('si la PC contestó otro pedido mientras tanto, prueba de nuevo', async () => {
    const pedir = vi
      .fn<() => Promise<string | null>>()
      .mockImplementationOnce(async () => {
        contesto()
        return null
      })
      .mockResolvedValue('hola')
    expect(await insistir(pedir, aLaVista)).toBe('hola')
    expect(pedir).toHaveBeenCalledTimes(2)
  })

  it('si la app quedó atrás, espera a que vuelva y prueba de nuevo', async () => {
    let atras = false
    let idas = 0
    let volver = () => {}
    const pantalla: Pantalla = {
      atras: () => atras,
      idas: () => idas,
      alVolver: () =>
        new Promise((listo) => {
          volver = listo
        }),
    }
    const pedir = vi
      .fn<() => Promise<string | null>>()
      .mockImplementationOnce(async () => {
        atras = true
        idas += 1
        return null
      })
      .mockResolvedValue('hola')
    const r = insistir(pedir, pantalla)
    await new Promise((listo) => setTimeout(listo, 10))
    expect(pedir).toHaveBeenCalledTimes(1)
    atras = false
    volver()
    expect(await r).toBe('hola')
  })

  it('si fue y volvió antes de que el pedido venciera, también prueba de nuevo', async () => {
    let idas = 0
    const pedir = vi
      .fn<() => Promise<string | null>>()
      .mockImplementationOnce(async () => {
        idas += 1
        return null
      })
      .mockResolvedValue('hola')
    expect(await insistir(pedir, { ...aLaVista, idas: () => idas })).toBe('hola')
  })

  it('no insiste para siempre', async () => {
    const pedir = vi.fn(async () => {
      contesto()
      return null
    })
    expect(await insistir(pedir, aLaVista)).toBeNull()
    expect(pedir).toHaveBeenCalledTimes(3)
  })
})
