// T-417: un mensaje nuevo deja los turnos de antes como estaban, así no se vuelven a dibujar.
import { describe, expect, it } from 'vitest'
import type { Entrada } from '../../src/compartido/puente'
import { conservarTurnos, enTurnos } from '../../src/renderer/secciones/proyecto/turnos'

const yo = (n: number): Entrada => ({ tipo: 'usuario', id: `u${n}`, texto: `Mensaje ${n}`, cuando: n })
const ia = (n: number, parte = ''): Entrada => ({ tipo: 'ia', id: `i${n}${parte}`, html: 'Listo', cuando: n })
const charla = (n: number) => Array.from({ length: n }, (_, i) => [yo(i), ia(i)]).flat()

describe('los turnos que no cambiaron son los mismos (T-417)', () => {
  it('con un mensaje más, solo el nuevo es otro', () => {
    const entradas = charla(100)
    const antes = enTurnos(entradas)
    const ahora = conservarTurnos(antes, enTurnos([...entradas, yo(100)]))
    expect(ahora).toHaveLength(201)
    expect(ahora.filter((t, i) => t !== antes[i])).toHaveLength(1)
  })

  it('si la IA suma algo a su último turno, cambia ese y ningún otro', () => {
    const entradas = charla(3)
    const antes = enTurnos(entradas)
    const ahora = conservarTurnos(antes, enTurnos([...entradas, ia(2, 'b')]))
    expect(ahora.map((t, i) => t === antes[i])).toEqual([true, true, true, true, true, false])
    expect(ahora.at(-1)).toMatchObject({ entradas: [{ id: 'i2' }, { id: 'i2b' }] })
  })

  it('una entrada que se cambia en su lugar (el control que termina de corregir) cambia su turno', () => {
    const control = (corrigiendo: boolean): Entrada => ({ tipo: 'control', id: 'c', avisos: [], corrigiendo })
    const primero = [yo(0), ia(0)]
    const ultimo = yo(1)
    const antes = enTurnos([...primero, control(true), ultimo])
    const ahora = conservarTurnos(antes, enTurnos([...primero, control(false), ultimo]))
    expect(ahora.map((t, i) => t === antes[i])).toEqual([true, false, true])
    expect(ahora[1]).toMatchObject({ entradas: [{ id: 'i0' }, { corrigiendo: false }] })
  })
})
