// Lo que la ventana muestra de un paso del avance solo que trabaja (frente En paralelo, PA-3, D-229 › 6): la tarjeta de
// Inicio, su menú (Frenar el avance) y la cuenta de la cabecera.
import type { FichaSesion } from './puente'

/** Si la sesión es un paso del avance solo trabajando: su texto; si no (o la abrió el usuario), null. */
export function avanceDe(ficha: FichaSesion | null): string | null {
  return ficha?.estado === 'trabajando' && ficha.avance ? ficha.avance : null
}
