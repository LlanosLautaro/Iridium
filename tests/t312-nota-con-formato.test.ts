// La nota de una idea con su formato y sin el título repetido (T-312): leer el formato no cambia lo escrito.
import { describe, expect, it } from 'vitest'
import { bloquesDeIdea, conRepetido, escritoDeIdea, separarRepetido } from '../src/compartido/ideas'
import { sinMarcas, type Tramo, tramosDe } from '../src/compartido/notas'

const tal = (t: Tramo): string =>
  t.tipo === 'texto' ? t.texto : t.abre + t.adentro.map(tal).join('') + t.cierra
const tipos = (r: string) => tramosDe(r).map((t) => t.tipo)

describe('el formato de un renglón', () => {
  it('negrita, código, cursiva y títulos', () => {
    expect(tipos('**1. Que Claude maneje Iridium**')).toEqual(['negrita'])
    expect(tipos('ver `docs/a.md` y *esto*')).toEqual(['texto', 'codigo', 'texto', 'cursiva'])
    expect(tipos('## Lo que se averiguó')).toEqual(['encabezado'])
    expect(sinMarcas('- **El `CLI` y el SDK:** *solo* dictado')).toBe('- El CLI y el SDK: solo dictado')
  })
  it('lo que no es formato queda como está', () => {
    for (const r of ['2 * 3 * 4', 'a*b*c', '#sin espacio', '** nada **', 'un ` suelto', '**', '* lista'])
      expect(tipos(r)).toEqual(['texto'])
    expect(sinMarcas('`**x**`')).toBe('**x**')
  })
  it('juntando los tramos sale lo escrito, tal cual', () => {
    for (const r of [
      '**a** `b` *c*',
      '### **a** b',
      '***a***',
      '**a *b* c**',
      '``a`b``',
      '****',
      '**a****b**',
      ' x ',
    ])
      expect(tramosDe(r).map(tal).join('')).toBe(r)
  })
})

describe('el título repetido en la nota', () => {
  it('se aparta si el primer renglón es el título, con o sin marcas', () => {
    expect(separarRepetido('Dictado', 'Dictado\n\nPor voz.')).toEqual({
      repetido: 'Dictado\n\n',
      resto: 'Por voz.',
    })
    expect(separarRepetido('Dictado', '## **dictado**.\nPor voz.').resto).toBe('Por voz.')
    expect(separarRepetido('Dictado', 'Dictado').resto).toBe('')
  })
  it('si solo empieza parecido, no', () => {
    expect(separarRepetido('Dictado', 'Dictado por voz\n\nMás.').repetido).toBe('')
    expect(separarRepetido('Dictado', '').repetido).toBe('')
  })
  it('al guardar vuelve a su lugar: abrir sin escribir no cambia nada', () => {
    for (const nota of ['Dictado\n\nPor voz.\n\nMás.\n', 'Dictado\nPor voz.', 'Dictado\n', 'Otra cosa']) {
      const entera = escritoDeIdea(bloquesDeIdea('Dictado', nota))
      const { repetido, resto } = separarRepetido('Dictado', nota)
      expect(conRepetido(escritoDeIdea(bloquesDeIdea('Dictado', resto)), repetido)).toBe(entera)
    }
    expect(conRepetido('Dictado\nnuevo', 'Dictado\n\n')).toBe('Dictado\nDictado\n\nnuevo')
  })
})
