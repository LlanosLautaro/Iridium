import { describe, expect, it, vi } from 'vitest'
import { Paralelo } from '../src/main/app/paralelo'

import {
  copiaLista,
  crearCola,
  estado,
  leer,
  mensajes,
  pc,
  pedir,
  preparar,
  veces,
} from './muestras/ideas-en-git'

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 })
preparar()

describe('4. guardar al escribir y al juntar', () => {
  it('al escribir se guarda solo, enseguida', async () => {
    pc.cola.cerrar()
    pc.cola = crearCola({ guardar: 50, nota: 50, reintentar: 50 })
    await pedir()
    await vi.waitFor(() => expect(mensajes()[0]).toBe('Ideas: T-2'), { timeout: 50_000, interval: 200 })
  })

  it('una copia que también cambia trabajo.md entra sola y no se pierde nada', async () => {
    const c = await copiaLista()
    pc.ocupado = true
    await pedir()
    await pc.cola.ahora(pc.alfa)
    expect(mensajes()).toEqual(['inicio'])
    expect((await pc.paralelo.juntarDeEncargo(c)).resultado).toBe('juntado')
    expect(estado()).toBe('')
    for (const t of ['T-1', 'T-2', 'T-9']) expect(veces(await leer(), t)).toBe(1)
  })

  it('un pedido que llega mientras se junta también entra', async () => {
    const c = await copiaLista()
    let llamadas = 0
    pc.paralelo = new Paralelo({
      datos: pc.datos,
      trabajando: () => false,
      mandar: async () => {},
      aLaVez: async () => 2,
      alCambio: () => {},
      guardarLoEscrito: async (r) => {
        // La segunda es justo antes de avanzar el proyecto.
        if (++llamadas === 2) await pedir()
        return pc.cola.guardar(r)
      },
    })
    expect((await pc.paralelo.juntarDeEncargo(c)).resultado).toBe('juntado')
    expect(estado()).toBe('')
    for (const t of ['T-1', 'T-2', 'T-9']) expect(veces(await leer(), t)).toBe(1)
  })

  it('espera su turno en la fila del proyecto', async () => {
    await pedir()
    let soltar = () => {}
    const otro = pc.paralelo.sinCruzarse(pc.alfa, () => new Promise<void>((r) => (soltar = r)))
    const p = pc.cola.ahora(pc.alfa)
    await new Promise((r) => setTimeout(r, 500))
    expect(mensajes()).toEqual(['inicio'])
    soltar()
    await Promise.all([otro, p])
    expect(mensajes()[0]).toBe('Ideas: T-2')
  })
})
