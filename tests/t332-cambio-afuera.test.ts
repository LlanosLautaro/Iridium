// T-332: el aviso de que la respuesta cambió afuera espera la elección del usuario, aunque la pregunta se relea.
import { describe, expect, it } from 'vitest'
import type { PendienteVista } from '../src/compartido/puente'
import {
  alDia,
  type CambioAfuera,
  comoEstaban,
  enviando,
  respondidasAfuera,
} from '../src/renderer/secciones/pendientes/cambioAfuera'

const q = (codigo: string, estado: PendienteVista['estado'], huella: string) =>
  ({ codigo, estado, huella, paraProbar: false, provisional: false }) as PendienteVista
const cambio: CambioAfuera = {
  afuera: q('Q-2', 'respondida', 'afuera'),
  antes: { estado: 'sin-responder', paraProbar: false, provisional: false, huella: 'vieja' },
  comoProvisional: false,
}

describe('la respuesta que cambió afuera (T-332)', () => {
  it('deja la pregunta como estaba, y solo esa', () => {
    const ps = [q('Q-2', 'respondida', 'afuera'), q('Q-20', 'respondida', 'x')]
    const r = comoEstaban('C:/a', ps, { 'C:/a|Q-2': cambio })
    expect(r.map((p) => [p.estado, p.huella])).toEqual([
      ['sin-responder', 'vieja'],
      ['respondida', 'x'],
    ])
    expect(comoEstaban('C:/b', ps, { 'C:/a|Q-2': cambio })).toEqual(ps)
  })

  it('al releer, muestra la de afuera como quedó', () => {
    const otra = q('Q-2', 'respondida', 'afuera-2')
    expect(alDia({ 'C:/a|Q-2': cambio }, 'C:/a', [otra])['C:/a|Q-2']?.afuera).toBe(otra)
  })

  it('la que llega antes de Enviar avisa sola, si había algo escrito y no es la propia', () => {
    const antes = [q('Q-2', 'sin-responder', 'vieja')]
    const ahora = [q('Q-2', 'respondida', 'afuera')]
    const b = { opcion: 'B', otro: '', nota: '', marcas: [], notas: [] }
    const sumar = (borradores: Parameters<typeof respondidasAfuera>[4], de = antes, a = ahora) =>
      Object.keys(respondidasAfuera({}, 'C:/a', de, a, borradores))
    expect(sumar({ 'C:/a|Q-2': b })).toEqual(['C:/a|Q-2'])
    expect(sumar({})).toEqual([])
    expect(sumar({ 'C:/a|Q-2': { ...b, opcion: null } })).toEqual([])
    // Releer sin cambios mientras se corrige una respondida no avisa.
    expect(sumar({ 'C:/a|Q-2': b }, ahora)).toEqual([])
    enviando.add('C:/a|Q-2')
    expect(sumar({ 'C:/a|Q-2': b })).toEqual([])
    enviando.delete('C:/a|Q-2')
  })

  it('una lectura de antes del cambio no lo toca, y la que ya no está lo suelta', () => {
    const cambios = { 'C:/a|Q-2': cambio, 'C:/b|Q-2': cambio }
    expect(alDia(cambios, 'C:/a', [q('Q-2', 'sin-responder', 'vieja')])).toEqual(cambios)
    expect(Object.keys(alDia(cambios, 'C:/a', []))).toEqual(['C:/b|Q-2'])
  })
})
