// Lo que llega del proceso principal es siempre una copia nueva, aunque diga lo mismo. Conservar el objeto de antes en lo
// que no cambió deja que React no lo vuelva a dibujar (T-417, T-420).

/** Si dos datos del puente dicen lo mismo. */
export const iguales = (a: unknown, b: unknown): boolean => a === b || JSON.stringify(a) === JSON.stringify(b)

/** Los de ahora, con el objeto de antes en los que no cambiaron. */
export function conservar<T>(antes: readonly T[], ahora: readonly T[], clave: (x: T) => string): T[] {
  const deAntes = new Map(antes.map((x) => [clave(x), x]))
  return ahora.map((x) => {
    const viejo = deAntes.get(clave(x))
    return viejo !== undefined && iguales(viejo, x) ? viejo : x
  })
}
