// PR-I10 (T-401): cada cosa junto a su casilla o su opción. Las reglas puras.
import { describe, expect, it } from 'vitest'
import { claveDeCosa, cuantasCosas, nombresDeCosas, sinLoQueSeVe, sinSuCarpeta } from '../src/main/core/junto'

const todo = () => true

describe('PR-I10: el paréntesis de lo que se muestra', () => {
  it('el nombre es lo que va antes de la ruta, y el paréntesis sale del texto', () => {
    const t = 'La lista queda así (así tiene que quedar `evidencia/lista.png`)'
    expect([...nombresDeCosas(t)]).toEqual([['evidencia/lista.png', 'Así tiene que quedar']])
    expect(sinLoQueSeVe(t, todo)).toBe('La lista queda así')
  })

  it('varias, separadas por coma, cada una con el suyo', () => {
    const t =
      'Suena bien (solo `evidencia/a.png`, con música `evidencia/b.png` y de noche `evidencia/c.png`).'
    expect([...nombresDeCosas(t).values()]).toEqual(['Solo', 'Con música', 'De noche'])
    expect(sinLoQueSeVe(t, todo)).toBe('Suena bien.')
  })

  it('una maqueta también, con o sin docs/', () => {
    const t = 'Cónica (`docs/diseno/pantallas/a.html`) (recomendada: alumbra mejor)'
    expect(sinLoQueSeVe(t, (c) => c === 'diseno/pantallas/a.html')).toBe(
      'Cónica (recomendada: alumbra mejor)',
    )
    expect(claveDeCosa('docs/diseno/pantallas/A.html')).toBe('diseno/pantallas/a.html')
  })

  it('«ver» o «mira la captura» no son un nombre', () => {
    for (const r of ['ver ', 'mira la captura ', 'como en ', ''])
      expect(nombresDeCosas(`Queda (${r}\`evidencia/a.png\`)`).size).toBe(0)
  })

  it('lo que no se ve queda escrito, y si falta una de dos, el paréntesis entero', () => {
    const t = 'Se ve (antes `evidencia/a.png`, después `evidencia/b.png`)'
    expect(sinLoQueSeVe(t, () => false)).toBe(t)
    expect(sinLoQueSeVe(t, (c) => c === 'evidencia/a.png')).toBe(t)
  })

  it('un paréntesis que dice algo más, una cita o un archivo que no se mira no se tocan', () => {
    for (const t of [
      'Guarda (en `evidencia/a.png`, dentro de la carpeta)',
      'Abre el juego (`scripts.md` › Jugar el borrador)',
      'Guarda en `evidencia/a.png`',
      'Cambia (`src/a.ts`)',
      'Mira (`evidencia/a.png` y `src/a.ts`)',
      `Mira (${'una aclaración larga que no es un nombre '.repeat(3)}\`evidencia/a.png\`)`,
    ])
      expect(sinLoQueSeVe(t, todo)).toBe(t)
  })

  it('un archivo sin su carpeta, y cuántas cosas hay', () => {
    expect(sinSuCarpeta('Queda (así `foto.png`) y (`evidencia/b.png`)')).toEqual(['foto.png'])
    expect(cuantasCosas('`evidencia/a.png` `docs/evidencia/a.png` `diseno/pantallas/b.html`')).toBe(2)
  })
})
