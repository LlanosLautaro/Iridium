// Las cuentas del zoom de una imagen en el visor (R-233). Reglas puras.

/** Hasta cuánto se acerca, en veces su tamaño de verdad; una imagen enorme, al menos cuatro veces lo que entra. */
const MAXIMO = 8
/** Entera, una chica se agranda hasta el doble: más se vería borrosa. */
const MAXIMO_ENTERA = 2
export interface Medidas {
  ancho: number
  alto: number
}

/** La escala a la que la foto entra entera en el lugar que hay. */
export function escalaEntera(foto: Medidas, lugar: Medidas): number {
  if (!foto.ancho || !foto.alto || !lugar.ancho || !lugar.alto) return 1
  return Math.min(lugar.ancho / foto.ancho, lugar.alto / foto.alto, MAXIMO_ENTERA)
}

/** La escala pedida dentro de lo que se puede; null: entera. */
export function acotar(escala: number, entera: number): number | null {
  if (escala <= entera * 1.001) return null
  return Math.min(escala, Math.max(MAXIMO, entera * 4))
}
