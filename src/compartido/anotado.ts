// Qué es lo que se escribe en Ideas (ID-1, ID-4): una idea con su nota, o un enlace para revisar. Lo usan la PC, al
// guardarlo, y la app del celular (T-9), para decir antes de guardar a dónde va lo que se comparte.

/** Lo que se escribió en el campo de arriba (ID-1, ID-4). */
export type Anotado =
  | { tipo: 'idea'; titulo: string; nota: string }
  | { tipo: 'enlace'; url: string; descripcion: string }

const DIRECCION = /^<?(https?:\/\/[^\s<>]+?)>?$/i
/** La dirección al empezar y, en el mismo renglón, lo que se escribió después. */
const DIRECCION_Y_NOTA = /^<?(https?:\/\/[^\s<>]+?)>?\s+(\S.*)$/i

const lineasDe = (texto: string) => texto.replace(/^\uFEFF/, '').split(/\r?\n/)

/**
 * Una línea que es solo una dirección, o empezar con ella, si es la única dirección de lo escrito, lo vuelve un enlace
 * para revisar (lo demás es su descripción, que va a su nota en Enlaces). Una frase que la nombra es una idea. Si no, la primera línea es el título y el resto, la nota. null si no hay nada.
 */
export function leerAnotado(texto: string): Anotado | null {
  const lineas = lineasDe(texto.trim()).map((l) => l.trimEnd())
  if (!lineas.join('').trim()) return null
  const sola = lineas.findIndex((l) => DIRECCION.test(l.trim()))
  const direcciones = (texto.match(/https?:\/\//gi) ?? []).length
  if (sola >= 0 && direcciones === 1) {
    const url = DIRECCION.exec(lineas[sola]?.trim() ?? '')?.[1] ?? ''
    const descripcion = lineas
      .filter((_, n) => n !== sola)
      .join('\n')
      .trim()
    return { tipo: 'enlace', url, descripcion }
  }
  const [primera = '', ...resto] = lineas
  const alEmpezar = direcciones === 1 ? DIRECCION_Y_NOTA.exec(primera) : null
  if (alEmpezar?.[1])
    return { tipo: 'enlace', url: alEmpezar[1], descripcion: [alEmpezar[2], ...resto].join('\n').trim() }
  return { tipo: 'idea', titulo: limpiarTitulo(primera), nota: resto.join('\n').trim() }
}

/** Un título que no rompe la línea `## T-n — título`: sin saltos ni `#` al principio, con los espacios juntos. */
export function limpiarTitulo(texto: string): string {
  return texto
    .replace(/\s+/g, ' ')
    .replace(/^[#\s]+/, '')
    .trim()
}

/**
 * Un enlace no lleva fotos: lo escrito con una pasa a ser una idea que lo nombra, sin perder nada. La dirección que
 * abre lo escrito queda «Foto de github.com: https://…»; la que va sola en otro renglón, «Enlace: https://…».
 */
export function comoIdea(texto: string): string {
  if (leerAnotado(texto)?.tipo !== 'enlace') return texto
  const lineas = lineasDe(texto.trim())
  const sola = lineas.findIndex((l) => DIRECCION.test(l.trim()))
  const cual = Math.max(sola, 0)
  const linea = (lineas[cual] ?? '').trim()
  let antes = 'Enlace'
  if (cual === 0) {
    const url = /https?:\/\/[^\s<>]+/i.exec(linea)?.[0] ?? ''
    try {
      antes = `Foto de ${new URL(url).hostname.replace(/^www\./, '')}`
    } catch {
      antes = 'Foto'
    }
  }
  lineas[cual] = `${antes}: ${linea}`
  return lineas.join('\n')
}
