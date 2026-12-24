// T-332: el aviso de que la respuesta cambió afuera espera la elección del usuario, aunque la pregunta se relea.
import { describe, expect, it } from 'vitest'
import type { PendienteVista } from '../src/compartido/puente'
import {
  alDia,
  type CambioAfuera,
  comoEstaban,
  conLoDeAMedias,
  enviando,
  porQueNoCuenta,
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

  it('avisa y se pone al día también con un archivo que no cuenta como respuesta (T-334)', () => {
    const b = { opcion: 'B', otro: '', nota: '', marcas: [], notas: [] }
    const antes = [q('Q-2', 'sin-responder', '')]
    const mala = { ...q('Q-2', 'a-medias', 'mala'), sinContar: { texto: '# Q-2 — Otra', deOtra: true } }
    const sumar = (p: PendienteVista) =>
      Object.keys(respondidasAfuera({}, 'C:/a', antes, [p], { 'C:/a|Q-2': b }))
    expect(sumar(mala)).toEqual(['C:/a|Q-2'])
    // Lo que quedó a medias al cerrar Iridium también cuenta como escrito, y pasa a la memoria.
    const medias = [{ ...q('Q-2', 'a-medias', ''), borrador: b }]
    const cambios = respondidasAfuera({}, 'C:/a', medias, [mala], {})
    expect(Object.keys(cambios)).toEqual(['C:/a|Q-2'])
    expect(conLoDeAMedias({}, cambios, 'C:/a', medias)).toEqual({ 'C:/a|Q-2': b })
    // Cambió la pregunta, no la respuesta; o la IA procesó la provisional.
    expect(sumar({ ...mala, pregunta: '¿Otra?' })).toEqual([])
    expect(sumar({ ...mala, paraProbar: true })).toEqual([])
    expect(alDia({ 'C:/a|Q-2': cambio }, 'C:/a', [mala])['C:/a|Q-2']?.afuera).toBe(mala)
    expect(porQueNoCuenta(mala)).toContain('no coincide')
    expect(porQueNoCuenta({ ...mala, sinContar: { texto: ' \n', deOtra: false } })).toContain('vacío')
    expect(porQueNoCuenta(q('Q-2', 'sin-responder', ''))).toContain('ya no está')
  })

  it('una lectura de antes del cambio no lo toca, y la que ya no está lo suelta', () => {
    const cambios = { 'C:/a|Q-2': cambio, 'C:/b|Q-2': cambio }
    expect(alDia(cambios, 'C:/a', [q('Q-2', 'sin-responder', 'vieja')])).toEqual(cambios)
    expect(Object.keys(alDia(cambios, 'C:/a', []))).toEqual(['C:/b|Q-2'])
  })
})
