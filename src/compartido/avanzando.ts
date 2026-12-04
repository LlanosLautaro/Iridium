// Lo que la ventana muestra de un paso del avance solo que trabaja (frente En paralelo, PA-3, D-229 › 6): la tarjeta de
// Inicio, su menú (Frenar el avance) y la cuenta de la cabecera.
import type { FichaSesion } from './puente'

/** Si la sesión es un paso del avance solo trabajando: su texto; si no (o la abrió el usuario), null. */
export function avanceDe(ficha: FichaSesion | null): string | null {
  return ficha?.estado === 'trabajando' && ficha.avance ? ficha.avance : null
}

/** Cuántas IA de las copias en paralelo de un proyecto trabajan (D-254 › 2), para su tarjeta de Inicio. */
export function enParaleloDe(fichas: readonly FichaSesion[], ruta: string): number {
  const r = ruta.toLowerCase()
  return fichas.filter((f) => f.estado === 'trabajando' && f.deProyecto?.toLowerCase() === r).length
}

/**
 * Cuántas IA trabajan en un proyecto sin contar el avance solo, que tiene su señal: la del chat del proyecto y las de
 * sus copias en paralelo («● 2 trabajando», PA-7).
 */
export function trabajandoEn(ficha: FichaSesion | null, enParalelo: number): number {
  const propia = ficha?.estado === 'trabajando' && !avanceDe(ficha) ? 1 : 0
  return propia + enParalelo
}
