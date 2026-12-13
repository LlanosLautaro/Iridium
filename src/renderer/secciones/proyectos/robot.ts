// El robot de la tarjeta (R-196), aparte de Tarjeta.tsx para que sus pruebas se revisen sin JSX (T-247).

import type { CandidatoEnjambre, MotivoCandidato } from '../../../compartido/puente'
import { porQueNoVa } from './enjambre-textos'

/**
 * Lo que no cuenta como «tiene para avanzar solo» (R-196): apagado, de un tamaño que Ajustes no deja, sin `Toca:` o
 * lo que ya trabaja una IA. Lo demás espera algo que pasa solo (que lo dejes de usar, que termine otra, el uso).
 */
const NO_DISPONIBLE: readonly MotivoCandidato[] = ['apagado', 'tamano', 'sin-toca', 'trabajando']

/**
 * El robot de la tarjeta (R-196): el proyecto tiene algo que el avance solo puede tomar. `ahora` si lo tomaría ya; si
 * no, espera (el robot va tenue). Al pasar el mouse, qué es y, si espera, por qué. Null sin nada para tomar.
 */
export function robotDe(
  candidatos: readonly CandidatoEnjambre[] | undefined,
): { ahora: boolean; texto: string } | null {
  const hay = (candidatos ?? []).filter((c) => c.motivo === null || !NO_DISPONIBLE.includes(c.motivo))
  if (hay.length === 0) return null
  const van = hay.filter((c) => c.motivo === null)
  if (van.length > 0)
    return {
      ahora: true,
      texto: `La IA puede avanzar sola:\n${van.map((c) => `· ${c.que}`).join('\n')}`,
    }
  return {
    ahora: false,
    texto: `La IA tiene para avanzar sola, pero ahora espera:\n${hay.map((c) => `· ${c.que}: ${porQueNoVa(c)}`).join('\n')}`,
  }
}
