// Los dibujos en texto (R-13): un bloque de código con líneas de cuadro usa solo caracteres que tiene la letra de ancho
// fijo de Iridium (`docs/ui/fuentes/LEEME.txt`); uno de afuera sale de otra letra con otro ancho y desarma el cuadro.
// T-253 (R-199): dentro de un marco ┌…┐, cada renglón tiene su borde derecho en la columna del ┐ y el cierre └…┘ también;
// un renglón más ancho o más corto desarma el dibujo. Vale desde que el proyecto se pone al día con su novedad.
import { partirLineas } from '../visor/lineas'
import { alDiaConNovedad } from './preguntas'
import type { Aviso, Regla } from './tipos'

const CUADRO = /[─-╿]/
/**
 * Los caracteres de JetBrains Mono que trae Iridium, sacados de la letra (`docs/ui/fuentes/`): ASCII, latín 1, la
 * puntuación, las líneas de cuadro y los bloques, y las figuras, flechas y símbolos que tiene.
 */
const FIGURAS =
  '■□▪▫▲△▴▵▶▷▸▹►▻▼▽▾▿◀◁◂◃◄◅◆◇◈◉◊○◌◎●◔◕◦◧◨◩◪◫◯◶' +
  '←↑→↓↔↕↖↗↘↙↝↞↠↢↣↥↦↧↩↪↭↾⇉⇐⇑⇒⇓⇔⇛⇞⇟⇥⇧⇨⇪' +
  '✓✕✗✶❮❯❰❱➔➜➝➞–—‘’‚“”„•…′″‹›⁄€™−∕'
const PERMITIDO = new RegExp(`^[\u0020-\u007e\u00a0-\u00ff\u2500-\u259f${FIGURAS}]$`, 'u')

/** La novedad que trae el marco parejo (T-253): desde que el proyecto se pone al día, el control lo pide. */
export const NOVEDAD_MARCO_PAREJO = {
  fecha: '2026-12-11',
  titulo: 'Los dibujos en texto tienen el marco parejo',
}

const ARRIBA_IZQ = '┌╭╔'
const ARRIBA_DER = '┐╮╗'
const ABAJO_IZQ = '└╰╚'
const ABAJO_DER = '┘╯╝'
/** Lo que puede haber en la columna del borde izquierdo y del derecho de un renglón del medio. */
const BORDE_IZQ = '│║├╟╠┼╪╫╬'
const BORDE_DER = '│║┤╢╣┼╪╫╬'

/** Si el carácter (uno, no vacío: más allá del renglón no hay nada) es uno de esos. */
const es = (conjunto: string, x: string | undefined): boolean => !!x && conjunto.includes(x)

/**
 * Los renglones de un bloque cuyo borde derecho no cae en la columna del marco: por cada ┌ de un renglón, su ┐ (el
 * siguiente, sin otro ┌ en el medio) marca la columna; se baja mientras el borde izquierdo siga en su columna, hasta el └.
 * Devuelve el índice (dentro del bloque) de cada renglón desparejo, sin repetir.
 */
export function renglonesDesparejos(bloque: readonly string[]): number[] {
  const filas = bloque.map((l) => [...l])
  const malos = new Set<number>()
  for (const [i, fila] of filas.entries()) {
    for (let c1 = 0; c1 < fila.length; c1++) {
      if (!es(ARRIBA_IZQ, fila[c1])) continue
      let c2 = -1
      for (let c = c1 + 1; c < fila.length; c++) {
        const x = fila[c]
        if (es(ARRIBA_IZQ, x)) break
        if (es(ARRIBA_DER, x)) {
          c2 = c
          break
        }
      }
      if (c2 < 0) continue
      for (let j = i + 1; j < filas.length; j++) {
        const f = filas[j] ?? []
        const izq = f[c1]
        if (es(ABAJO_IZQ, izq)) {
          if (!es(ABAJO_DER, f[c2])) malos.add(j)
          break
        }
        // Sin el borde izquierdo en su columna ya no es este marco (o no se entiende): no se sigue.
        if (!es(BORDE_IZQ, izq)) break
        // Más ancho: en la columna del marco hay texto o espacio; más corto: el renglón termina antes.
        if (!es(BORDE_DER, f[c2])) malos.add(j)
      }
    }
  }
  return [...malos].sort((x, y) => x - y)
}

export const reglaDibujos: Regla = (a) => {
  const avisos: Aviso[] = []
  const readme = a.documentos.find((d) => d.ruta === 'docs/README.md')?.texto ?? null
  const parejo = alDiaConNovedad(readme, NOVEDAD_MARCO_PAREJO)
  for (const d of a.documentos) {
    // Las notas de las ideas son texto libre del usuario (D-130).
    if (d.ruta.startsWith('docs/ideas/')) continue
    const lineas = partirLineas(d.texto)
    let inicio = -1
    for (const [n, l] of lineas.entries()) {
      if (!/^ {0,3}(`{3,}|~{3,})/.test(l)) continue
      if (inicio < 0) {
        inicio = n
        continue
      }
      const bloque = lineas.slice(inicio + 1, n)
      if (bloque.some((x) => CUADRO.test(x))) {
        const malos = new Set([...bloque.join('')].filter((c) => !PERMITIDO.test(c)))
        if (malos.size)
          avisos.push({
            regla: 'dibujos',
            archivo: d.ruta,
            linea: inicio + 1,
            texto: `el dibujo usa ${[...malos].join(' ')}, que no está en la letra de ancho fijo: usa una figura (■ ● ▶ ✓…) o una palabra entre corchetes`,
          })
        else if (parejo) {
          const desparejos = renglonesDesparejos(bloque)
          const primero = desparejos[0]
          if (primero !== undefined) {
            const otros = desparejos.length - 1
            avisos.push({
              regla: 'dibujos',
              archivo: d.ruta,
              linea: inicio + 2 + primero,
              texto: `el renglón ${inicio + 2 + primero} del dibujo es más ancho o más corto que su marco: el borde derecho va en la misma columna que el ┐ de arriba${otros ? ` (y ${otros} renglón${otros > 1 ? 'es' : ''} más)` : ''}`,
            })
          }
        }
      }
      inicio = -1
    }
  }
  return avisos
}
