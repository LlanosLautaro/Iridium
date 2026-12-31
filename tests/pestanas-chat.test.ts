// Las pestañas del chat (En paralelo, PA-23, T-354): la marca de cada una, cuáles se ven y en qué orden.
import { describe, expect, it } from 'vitest'
import {
  CHATS_RECORDADOS,
  claveChat,
  conMovimiento,
  type DatosPestana,
  type Movimientos,
  marcaDe,
  movimientoDe,
  ordenar,
  porLeer,
  SIN_MOVIMIENTO,
  seCierra,
  seVe,
} from '../src/compartido/pestanas-chat'

const datos = (d: Partial<DatosPestana> = {}, m = {}): DatosPestana => ({
  trabaja: false,
  espera: false,
  abierta: false,
  choca: null,
  ...d,
  movimiento: { ...SIN_MOVIMIENTO, ...m },
})

describe('la marca', () => {
  // R-247: el punto, solo en la que ya no hace nada. La que tiene algo sin leer no se cierra sola ni con las leídas.
  it.each([
    { trabaja: true, espera: true, sinLeer: true, marca: 'trabaja', cierra: false },
    { trabaja: true, espera: true, sinLeer: false, marca: 'trabaja', cierra: false },
    { trabaja: true, espera: false, sinLeer: true, marca: 'trabaja', cierra: false },
    { trabaja: true, espera: false, sinLeer: false, marca: 'trabaja', cierra: false },
    { trabaja: false, espera: true, sinLeer: true, marca: 'espera', cierra: false },
    { trabaja: false, espera: true, sinLeer: false, marca: 'espera', cierra: true },
    { trabaja: false, espera: false, sinLeer: true, marca: 'leer', cierra: false },
    { trabaja: false, espera: false, sinLeer: false, marca: 'quieta', cierra: true },
  ])('trabaja $trabaja, espera $espera, sin leer $sinLeer: $marca', (c) => {
    const d = datos({ trabaja: c.trabaja, espera: c.espera }, { termino: 5, visto: c.sinLeer ? 0 : 6 })
    expect(marcaDe(d)).toBe(c.marca)
    expect(seCierra(d)).toBe(c.cierra)
    expect(porLeer(d)).toBe(c.sinLeer)
  })
  it('la que está abierta no queda sin leer, y una que no se pudo juntar sí', () => {
    expect(marcaDe(datos({ abierta: true }, { termino: 5 }))).toBe('quieta')
    expect(marcaDe(datos({ choca: 9 }, { termino: 5, visto: 6 }))).toBe('leer')
    expect(marcaDe(datos({ choca: 9 }, { visto: 10 }))).toBe('quieta')
  })
})

describe('cuáles se ven', () => {
  it('la cerrada no se ve hasta que pasa algo nuevo', () => {
    const cerrada = { movio: 5, termino: 5, visto: 6, cerrada: 7 }
    expect(seVe(datos({}, { ...cerrada, cerrada: 0 }))).toBe(true)
    expect(seVe(datos({}, cerrada))).toBe(false)
    expect(seVe(datos({ trabaja: true }, cerrada))).toBe(true)
    // La que espera algo también se cierra (Q-585): vuelve cuando se mueva.
    expect(seVe(datos({ espera: true }, cerrada))).toBe(false)
    expect(seVe(datos({ abierta: true }, cerrada))).toBe(true)
    // Pero no si además tiene algo sin leer: no se puede perder.
    expect(seVe(datos({ espera: true, choca: 8 }, cerrada))).toBe(true)
    expect(seVe(datos({ choca: 8 }, cerrada))).toBe(true)
    expect(seVe(datos({}, { ...cerrada, movio: 9, termino: 9, visto: 10 }))).toBe(true)
  })
})

describe('el orden', () => {
  const lista = [
    { clave: 'a', movio: 1 },
    { clave: 'b', movio: 3 },
    { clave: 'c', movio: 2 },
  ]
  it('primero la que se movió hace menos; con el mouse encima, como estaban y la nueva al final', () => {
    expect(ordenar(lista, null).map((x) => x.clave)).toEqual(['b', 'c', 'a'])
    expect(ordenar(lista, ['a', 'c']).map((x) => x.clave)).toEqual(['a', 'c', 'b'])
  })
})

describe('lo que se recuerda', () => {
  it('empezar y terminar se anotan; lo demás no', () => {
    expect(movimientoDe(undefined, 'trabajando', 4)).toEqual({ movio: 4 })
    expect(movimientoDe('trabajando', 'terminada', 4)).toEqual({ movio: 4, termino: 4 })
    expect(movimientoDe('trabajando', undefined, 4)).toEqual({ movio: 4, termino: 4 })
    expect(movimientoDe('terminada', undefined, 4)).toBeNull()
    expect(movimientoDe('trabajando', 'trabajando', 4)).toBeNull()
  })
  it('la misma carpeta escrita distinto es la misma, y no crece sin fin', () => {
    let m: Movimientos = {}
    m = conMovimiento(m, 'C:/Copias/Alfa/', { movio: 1 })
    m = conMovimiento(m, 'c:\\copias\\alfa', { visto: 2 })
    expect(m).toEqual({ [claveChat('C:/Copias/Alfa')]: { ...SIN_MOVIMIENTO, movio: 1, visto: 2 } })
    for (let i = 0; i < CHATS_RECORDADOS + 5; i++) m = conMovimiento(m, `C:/x${i}`, { movio: 10 + i })
    expect(Object.keys(m)).toHaveLength(CHATS_RECORDADOS)
    expect(m[claveChat('C:/Copias/Alfa')]).toBeUndefined()
  })
})
