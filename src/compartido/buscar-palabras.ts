// La regla de palabras de la Biblioteca (T-379), una sola para la búsqueda de la IA (`core/mcp-iridium.ts`) y el
// buscador de la sección (`compartido/biblioteca.ts`): lo buscado vale si EMPIEZA una palabra, nunca en el medio
// («prueb» no está en «comprueba»), sin importar tildes ni mayúsculas.

/** Sin tildes ni mayúsculas, para que «diseno» encuentre «Diseño». */
export function plano(t: string): string {
  return t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

/** Las palabras de un texto, planas y en orden. */
export function palabrasDe(t: string): string[] {
  return plano(t)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
}

/** Las que no dicen de qué trata lo buscado: «cómo hacer que los ríos…» busca «hacer» y «ríos». */
export const VACIAS = new Set(
  'a al algo como con cual cuando de del desde donde el en es esta este la las lo los mas me mi no o para pero por que se si sin sobre son su sus un una uno y ya'.split(
    ' ',
  ),
)

/** Lo mismo en singular y en plural: «ríos» y «río», «motores» y «motor», «luces» y «luz». */
function singular(p: string): string {
  if (p.length < 4) return p.replace(/z$/, 'c')
  return p.replace(/s$/, '').replace(/e$/, '').replace(/z$/, 'c')
}

/** Con qué tiene que empezar una palabra para ser de la misma familia: «actualiz» para «actualizar» y «actualización». */
function raiz(p: string): string {
  if (p.length > 5) return p.slice(0, Math.max(5, p.length - 2))
  return p.length > 3 ? p.replace(/s$/, '') : p
}

/**
 * Cuánto se parece una palabra a la buscada: `igual` (o su plural), `familia` (empieza con su raíz) o null. Una de hasta
 * tres letras no tiene familia: «sol» no es «solo».
 */
export function parecido(buscada: string, palabra: string): 'igual' | 'familia' | null {
  if (singular(buscada) === singular(palabra)) return 'igual'
  return buscada.length > 3 && palabra.startsWith(raiz(buscada)) ? 'familia' : null
}

/** Si cada palabra buscada empieza alguna del texto, aunque esté a medio escribir. Sin palabras, sí. */
export function tieneLoBuscado(texto: string, busqueda: string): boolean {
  const hay = palabrasDe(texto)
  return palabrasDe(busqueda).every((b) => hay.some((p) => p.startsWith(b) || parecido(b, p)))
}
