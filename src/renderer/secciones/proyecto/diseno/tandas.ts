// Las opciones de una maqueta se ven de a tres (DI-I5, D-363): la primera tanda son las últimas tres letras, las más
// nuevas; Anteriores lleva a las de antes.

/** Cuántas opciones se ven a la vez (sin contar la de hoy). */
export const POR_VEZ = 3

/** Las de a tres, de la más nueva a la más vieja. */
export function tandas<T>(lista: readonly T[]): T[][] {
  const salida: T[][] = []
  for (let fin = lista.length; fin > 0; fin -= POR_VEZ)
    salida.push(lista.slice(Math.max(0, fin - POR_VEZ), fin))
  return salida
}
