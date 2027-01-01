// Los comandos del chat plegados en el celular (T-350): qué queda en «Proceso» y qué a la vista, como en la PC (D-061).
import { describe, expect, it } from 'vitest'
import type { EntradaCelular } from '../src/compartido/celular'
import { clavesDe, conLoDeAntes, piezasDeLaIa } from '../src/compartido/proceso-celular'
import type { Entrada } from '../src/compartido/puente'
import { entradaCelular } from '../src/main/app/celular'

const ia = (id: string, cuando: number | null = null, final = false): EntradaCelular => ({
  tipo: 'ia',
  id,
  texto: id,
  cuando,
  ...(final ? { final: true as const } : {}),
})
const paso = (id: string): EntradaCelular => ({
  tipo: 'paso',
  id,
  accion: 'Leyó',
  objeto: null,
  vivo: false,
})
const aviso = (id: string, o: object = {}): EntradaCelular => ({
  tipo: 'aviso',
  id,
  texto: id,
  error: false,
  ...o,
})

/** «[a b]» plegado, «(a b)» sin plegar, y lo suelto por su id. */
const ver = (es: EntradaCelular[], enCurso = false, desde: number | null = null) =>
  piezasDeLaIa(es, enCurso, desde)
    .map((p) => {
      if (p.tipo === 'suelta') return p.entrada.id
      const ids = p.pasos.map((x) => x.id).join(' ')
      return p.plegable ? `[${ids}]` : `(${ids})`
    })
    .join(' ')

describe('qué se pliega', () => {
  it('con la respuesta, todo lo de antes; mientras trabaja, nada', () => {
    const es = [ia('n'), paso('1'), paso('2'), ia('r')]
    expect(ver(es)).toBe('[n 1 2] r')
    expect(ver(es, true)).toBe('(n 1 2 r)')
  })

  it('dice cuántas herramientas, notas y cuánto tardó', () => {
    const es = [ia('n', 61_000), paso('1'), paso('2'), ia('r', 181_000)]
    expect(piezasDeLaIa(es, false, 1_000)[0]).toMatchObject({ resumen: '2 herramientas · 1 nota · 3 min' })
    expect(piezasDeLaIa([paso('1'), ia('r')], false, null)[0]).toMatchObject({ resumen: '1 herramienta' })
  })

  it('sin herramientas no hay proceso', () => {
    expect(ver([ia('r')])).toBe('r')
  })

  it('si falló o la detuviste sin responder, los pasos quedan a la vista', () => {
    expect(ver([ia('n'), paso('1'), aviso('e', { error: true, clase: 'error' })])).toBe('(n 1) e')
    expect(ver([paso('1'), aviso('d', { clase: 'detenida' })])).toBe('(1) d')
  })

  it('frenada justo después de una nota, los pasos quedan a la vista; después de su respuesta, no', () => {
    const d = aviso('d', { clase: 'detenida' })
    expect(ver([paso('1'), ia('n'), d])).toBe('(1) n d')
    expect(ver([paso('1'), ia('n'), aviso('e', { error: true })])).toBe('(1) n e')
    expect(ver([paso('1'), ia('r', null, true), d])).toBe('[1] r d')
  })

  it('un error o unas preguntas en medio nunca quedan adentro', () => {
    const q: EntradaCelular = { tipo: 'preguntas', id: 'q', preguntas: [] }
    expect(ver([paso('1'), aviso('e', { error: true }), q, paso('2'), ia('r')])).toBe('[1 2] e q r')
  })

  it('si respondió y siguió, cada respuesta queda a la vista', () => {
    const es = [paso('1'), ia('r1', null, true), paso('2'), ia('r2', null, true)]
    expect(ver(es)).toBe('[1] r1 [2] r2')
    expect(ver(es.slice(0, 3), true)).toBe('[1] r1 (2)')
  })

  it('si se resumió a mitad, la línea parte el proceso', () => {
    expect(ver([paso('1'), aviso('c', { clase: 'resumida' }), paso('2'), ia('r')])).toBe('[1] c [2] r')
  })

  it('lo que le escribió Iridium empieza otro turno; también sin clase, de una PC de antes', () => {
    for (const o of [{ clase: 'iridium' }, {}])
      expect(ver([paso('1'), ia('r1'), aviso('w', o), paso('2'), ia('r2')])).toBe('[1] r1 w [2] r2')
  })
})

describe('lo que manda la PC', () => {
  it('la respuesta final y de qué es cada aviso', () => {
    const e = (x: Entrada) => entradaCelular(x, false)
    expect(e({ tipo: 'ia', id: 'i', html: '<p>a</p>', cuando: null, final: true })).toMatchObject({
      final: true,
    })
    expect(e({ tipo: 'aviso', id: 'a', clase: 'resumida', texto: '' })).toMatchObject({ clase: 'resumida' })
    expect(e({ tipo: 'desperto', id: 'd', texto: '', cuando: 5 })).toMatchObject({
      clase: 'iridium',
      cuando: 5,
    })
  })
})

describe('lo que ya se veía', () => {
  const ids = (es: EntradaCelular[]) => es.map((e) => e.id).join(' ')
  it('sigue arriba de lo que llega, sin nada en marcha; otra conversación empieza de cero', () => {
    const vivo: EntradaCelular = { tipo: 'paso', id: '1', accion: 'Leyó', objeto: null, vivo: true }
    const r = conLoDeAntes([ia('a'), vivo, paso('2')], [paso('2'), paso('3')])
    expect(ids(r)).toBe('a 1 2 3')
    expect(r[1]).toMatchObject({ vivo: false })
    expect(ids(conLoDeAntes([ia('a')], [ia('z')]))).toBe('z')
    expect(ids(conLoDeAntes([ia('a')], []))).toBe('')
  })
})

describe('las claves', () => {
  const g = (...ids: string[]) => ids.map((id) => ({ id }))
  it('no cambian cuando se van las primeras entradas, y no se repiten si un grupo se parte', () => {
    const m = new Map<string, string>()
    expect(clavesDe([g('a', 'b', 'c')], m)).toEqual(['a'])
    expect(clavesDe([g('b', 'c', 'd')], m)).toEqual(['a'])
    expect(clavesDe([g('b', 'c'), g('d', 'e')], m)).toEqual(['a', 'd'])
  })
})
