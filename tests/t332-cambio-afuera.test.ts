// T-332: el aviso de que la respuesta cambió afuera espera la elección del usuario, aunque la pregunta se relea.
import { describe, expect, it } from 'vitest'
import type { PendienteVista } from '../src/compartido/puente'
import {
  alDia,
  type CambioAfuera,
  comoEstaban,
  conLoDeAMedias,
  decididas,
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
  leida: false,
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
    // Cambió la pregunta, no la respuesta; o la IA procesó la provisional.
    expect(sumar({ ...mala, pregunta: '¿Otra?' })).toEqual([])
    expect(sumar({ ...mala, paraProbar: true })).toEqual([])
    expect(alDia({ 'C:/a|Q-2': cambio }, 'C:/a', [mala])['C:/a|Q-2']?.afuera).toBe(mala)
    expect(porQueNoCuenta(mala)).toContain('no coincide')
    expect(porQueNoCuenta({ ...mala, sinContar: { texto: ' \n', deOtra: false } })).toContain('vacío')
    expect(porQueNoCuenta(q('Q-2', 'sin-responder', ''))).toContain('ya no está')
  })

  it('al abrir Iridium avisa si lo que quedó a medias se escribió sobre otro archivo (T-335)', () => {
    const b = { opcion: 'B', otro: '', nota: '', marcas: [], notas: [] }
    const k = 'C:/a|Q-2'
    for (const estado of ['a-medias', 'respondida'] as const) {
      const p = {
        ...q('Q-2', estado, 'afuera'),
        escritoAntes: { borrador: b, huella: 'vieja', corrige: false },
      }
      // La primera lectura: no hay una de antes, ni nada en memoria.
      const cambios = respondidasAfuera({}, 'C:/a', [], [p], {})
      expect(cambios[k]).toMatchObject({ afuera: p, antes: { estado: 'a-medias', huella: 'vieja' } })
      expect(conLoDeAMedias({}, cambios, 'C:/a', [], [p])).toEqual({ [k]: b })
      // Lo que se borró del formulario no vuelve, y lo ya elegido no se pregunta de nuevo.
      expect(respondidasAfuera({}, 'C:/a', [], [p], { [k]: { ...b, opcion: null } })).toEqual({})
      decididas.set(k, 'afuera')
      expect(respondidasAfuera({}, 'C:/a', [], [p], {})).toEqual({})
      decididas.clear()
    }
  })

  it('la corrección sin enviar vuelve al abrir, y no después de cancelarla (T-336)', () => {
    const b = { opcion: 'B', otro: '', nota: '', marcas: [], notas: [] }
    const k = 'C:/a|Q-2'
    const p = { ...q('Q-2', 'respondida', 'mia'), correccion: b }
    expect(conLoDeAMedias({}, {}, 'C:/a', [], [p])).toEqual({ [k]: b })
    // Ya se había leído: la soltó el usuario, y esta lectura salió antes de borrarse. Lo de memoria manda.
    expect(conLoDeAMedias({}, {}, 'C:/a', [p], [p])).toEqual({})
    const otra = { ...b, opcion: 'A' }
    expect(conLoDeAMedias({ [k]: otra }, {}, 'C:/a', [], [p])).toEqual({ [k]: otra })
    // La que borró todo también espera: si otro cambia el archivo, avisa.
    const vacia = { [k]: { ...b, opcion: null } }
    const deOtro = q('Q-2', 'respondida', 'afuera')
    expect(Object.keys(respondidasAfuera({}, 'C:/a', [p], [deOtro], vacia))).toEqual([k])
    // Si además cambió el archivo, avisa y sigue siendo una corrección.
    const cambiada = {
      ...q('Q-2', 'respondida', 'afuera'),
      escritoAntes: { borrador: b, huella: 'mia', corrige: true },
    }
    const cambios = respondidasAfuera({}, 'C:/a', [], [cambiada], {})
    expect(cambios[k]?.antes).toMatchObject({ estado: 'respondida', huella: 'mia' })
    expect(conLoDeAMedias({}, cambios, 'C:/a', [], [cambiada])).toEqual({ [k]: b })
  })

  it('si el archivo se borra con el aviso a la vista, deja de mostrar el texto viejo (T-335)', () => {
    const k = 'C:/a|Q-2'
    const mala = { ...q('Q-2', 'a-medias', 'mala'), sinContar: { texto: 'x', deOtra: true } }
    const leido = alDia({ [k]: cambio }, 'C:/a', [mala])
    const borrado = q('Q-2', 'a-medias', 'vieja')
    expect(alDia(leido, 'C:/a', [borrado])[k]?.afuera).toBe(borrado)
  })

  it('sin nada escrito avisa del archivo que no cuenta, y se va solo si se borra o ya cuenta (T-337)', () => {
    const k = 'C:/a|Q-2'
    const b = { opcion: 'B', otro: '', nota: '', marcas: [], notas: [] }
    const mala = { ...q('Q-2', 'sin-responder', 'mala'), sinContar: { texto: '', deOtra: true } }
    const buena = q('Q-2', 'respondida', 'afuera')
    // Al abrir, si llega con Iridium abierta, sobre la ya enviada y con lo escrito borrado.
    for (const antes of [[], [q('Q-2', 'sin-responder', '')], [q('Q-2', 'respondida', 'mia')]])
      expect(respondidasAfuera({}, 'C:/a', antes, [mala], {})[k]).toMatchObject({
        soloArchivo: true,
        antes: { estado: 'sin-responder', huella: '' },
      })
    const cambios = respondidasAfuera({}, 'C:/a', [], [mala], { [k]: { ...b, opcion: null } })
    expect(cambios[k]?.soloArchivo).toBe(true)
    // Ya se eligió dejarlo, ya la procesó la IA, o lo escrito se hizo viéndolo.
    expect(respondidasAfuera({}, 'C:/a', [], [{ ...mala, paraProbar: true }], {})).toEqual({})
    expect(respondidasAfuera({}, 'C:/a', [], [{ ...mala, estado: 'a-medias' }], {})).toEqual({})
    decididas.set(k, 'mala')
    expect(respondidasAfuera({}, 'C:/a', [], [mala], {})).toEqual({})
    decididas.clear()

    expect(alDia(cambios, 'C:/a', [mala])[k]?.soloArchivo).toBe(true)
    expect(alDia(cambios, 'C:/a', [q('Q-2', 'sin-responder', '')])).toEqual({})
    expect(alDia(cambios, 'C:/a', [buena])).toEqual({})
    expect(alDia(cambios, 'C:/a', [buena], { [k]: b })[k]).toMatchObject({
      afuera: buena,
      soloArchivo: false,
    })
  })

  it('una lectura de antes del cambio no lo toca, y la que ya no está lo suelta', () => {
    const cambios = { 'C:/a|Q-2': cambio, 'C:/b|Q-2': cambio }
    expect(alDia(cambios, 'C:/a', [q('Q-2', 'sin-responder', 'vieja')])).toEqual(cambios)
    expect(Object.keys(alDia(cambios, 'C:/a', []))).toEqual(['C:/b|Q-2'])
  })
})
