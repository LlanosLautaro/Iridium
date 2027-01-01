// T-457: con cada renglón de cada IA, tres partes de la ventana pedían lo mismo, cada una por su lado. Acá: que compartan
// un pedido y un solo aviso, y que un cambio que llega mientras se lee no se pierda.
import { describe, expect, it } from 'vitest'
import { lecturaCompartida, quienesTrabajan } from '../src/renderer/secciones/proyecto/lectura'

const asentar = () => new Promise((r) => setTimeout(r, 0))

function armar() {
  const pedidos: { ruta: string; listo: (x: string) => void; falla: () => void }[] = []
  const escuchan = new Map<string, () => void>()
  let veces = 0
  const l = lecturaCompartida<string>(
    (ruta) =>
      new Promise((listo, no) => pedidos.push({ ruta, listo, falla: () => no(new Error('no se pudo')) })),
    (ruta, releer) => {
      veces++
      escuchan.set(ruta, releer)
      return () => escuchan.delete(ruta)
    },
  )
  return { l, pedidos, escuchan, veces: () => veces }
}

describe('lecturaCompartida', () => {
  it('tres que miran lo mismo hacen un pedido y escuchan una vez, y a los tres les llega', async () => {
    const { l, pedidos, veces } = armar()
    const avisos = [0, 0, 0]
    avisos.forEach((_, i) => {
      l.mirar('alfa', () => {
        avisos[i] = (avisos[i] ?? 0) + 1
      })
    })
    expect(pedidos).toHaveLength(1)
    expect(veces()).toBe(1)
    pedidos[0]?.listo('uno')
    await asentar()
    expect(avisos).toEqual([1, 1, 1])
    expect(l.ultimo('alfa')).toBe('uno')
    // El que llega después no pide de nuevo.
    l.mirar('alfa', () => {})
    expect(pedidos).toHaveLength(1)
  })

  it('cien cambios mientras lee son un solo pedido más, y vale lo último', async () => {
    const { l, pedidos, escuchan } = armar()
    l.mirar('alfa', () => {})
    for (let i = 0; i < 100; i++) escuchan.get('alfa')?.()
    expect(pedidos).toHaveLength(1)
    pedidos[0]?.listo('viejo')
    await asentar()
    expect(pedidos).toHaveLength(2)
    pedidos[1]?.listo('nuevo')
    await asentar()
    expect(l.ultimo('alfa')).toBe('nuevo')
    expect(pedidos).toHaveLength(2)
  })

  it('si falla queda lo último, y el cambio siguiente vuelve a pedir', async () => {
    const { l, pedidos, escuchan } = armar()
    l.mirar('alfa', () => {})
    pedidos[0]?.listo('uno')
    await asentar()
    escuchan.get('alfa')?.()
    pedidos[1]?.falla()
    await asentar()
    expect(l.ultimo('alfa')).toBe('uno')
    escuchan.get('alfa')?.()
    pedidos[2]?.listo('dos')
    await asentar()
    expect(l.ultimo('alfa')).toBe('dos')
  })

  it('sin nadie que mire no escucha ni pide; al volver lee de nuevo, y cada proyecto va por su lado', async () => {
    const { l, pedidos, escuchan } = armar()
    const soltar = l.mirar('alfa', () => {})
    const otro = l.mirar('alfa', () => {})
    soltar()
    expect(escuchan.has('alfa')).toBe(true)
    escuchan.get('alfa')?.()
    otro()
    expect(escuchan.has('alfa')).toBe(false)
    pedidos[0]?.listo('uno')
    await asentar()
    l.releer('alfa')
    expect(pedidos).toHaveLength(1)
    l.mirar('alfa', () => {})
    l.mirar('beta', () => {})
    expect(pedidos.map((p) => p.ruta)).toEqual(['alfa', 'alfa', 'beta'])
  })
})

it('quienesTrabajan cambia cuando una empieza, termina o deja algo de fondo, no con cada renglón', () => {
  const f = { ruta: 'alfa', estado: 'trabajando', frente: null as string | null }
  const antes = quienesTrabajan([f])
  const otroFrente = { ...f, frente: 'armas' }
  expect(quienesTrabajan([otroFrente])).toBe(antes)
  expect(quienesTrabajan([{ ...f, estado: 'terminada' }])).not.toBe(antes)
  expect(quienesTrabajan([{ ...f, fondo: ['un servidor'] }])).not.toBe(antes)
  expect(quienesTrabajan([])).not.toBe(antes)
})
