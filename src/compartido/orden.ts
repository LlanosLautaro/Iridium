// Comparar textos en español con el comparador ya armado (T-303). `a.localeCompare(b, 'es', { … })` arma uno nuevo en
// cada comparación: ordenar los 1.200 documentos de un proyecto grande tardaba 200 ms, contra 5 ms con este, con el
// mismo resultado. En el proceso principal, eso frenaba la rueda y los clics de toda la ventana.
const natural = new Intl.Collator('es', { numeric: true })
const naturalSinAcentos = new Intl.Collator('es', { numeric: true, sensitivity: 'base' })
const base = new Intl.Collator('es', { sensitivity: 'base' })

/** El 2 antes que el 10. */
export const compararNatural = (a: string, b: string): number => natural.compare(a, b)
/** Lo mismo, sin distinguir mayúsculas ni acentos. */
export const compararNaturalSinAcentos = (a: string, b: string): number => naturalSinAcentos.compare(a, b)
/** El mismo nombre, sin distinguir mayúsculas ni acentos. */
export const mismoNombre = (a: string, b: string): boolean => a === b || base.compare(a, b) === 0
