// Los textos del tema propio (T-75) que dicen Ajustes y el pedido a la IA: lo que cambia y los colores que no se leen.
import type { Cita } from './citas'
import type { EstadoTema } from './puente'

/** «cambia 9 colores y la letra». */
export function resumenTema(t: EstadoTema): string {
  const partes = [
    t.colores > 0 ? `${t.colores} ${t.colores === 1 ? 'color' : 'colores'}` : null,
    t.letra ? 'la letra' : null,
  ].filter((p) => p !== null)
  if (partes.length === 0) return `cambia ${t.tokens} ${t.tokens === 1 ? 'token' : 'tokens'}`
  return `cambia ${partes.join(' y ')}`
}

export const numeroRazon = (n: number) => n.toLocaleString('es-AR', { maximumFractionDigits: 1 })

/** El pedido a la IA para los colores que no se leen (D-196: queda citado en la conversación del tema). */
export function citaContraste(t: EstadoTema): Cita {
  return {
    clave: 'tema-contraste',
    tipo: 'Tema',
    nombre: 'Colores que no se leen',
    texto: [
      'Estos colores de tema.css no se leen bien sobre su fondo (hace falta 4,5 a 1); hasta que se arreglen, Iridium los muestra como en el negro:',
      ...t.problemas.map((p) => `- ${p.que}: ${p.texto} sobre ${p.fondo}, ${numeroRazon(p.razon)} a 1.`),
      'Arréglalos sin cambiar el clima del tema.',
    ].join('\n'),
  }
}

/** «El texto de apoyo sobre el fondo (1,3 a 1) y el texto de apoyo de los menús (1,2 a 1)»: una frase, sin mayúsculas en el medio. */
export function listaProblemas(t: EstadoTema): string {
  const partes = t.problemas.map(
    (p, i) =>
      `${i === 0 ? p.que : p.que.charAt(0).toLowerCase() + p.que.slice(1)} (${numeroRazon(p.razon)} a 1)`,
  )
  return partes.length > 1 ? `${partes.slice(0, -1).join(', ')} y ${partes.at(-1)}` : (partes[0] ?? '')
}
