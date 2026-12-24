// Las capturas del juego en Diseño (T-347, D-413): en un juego la maqueta HTML sirve para decidir y, al aprobarse la
// pantalla en el motor, manda su captura. Va en `docs/diseno/app-hoy/` con el nombre de su maqueta (`pantallas/menu.html`
// → `app-hoy/menu.jpg`); una pantalla puede tener solo la captura. Puro: lo usan la ventana y el proceso principal.
import type { MaquetaVista } from './diseno'

const CAPTURA = /^app-hoy\/([^/]+)\.(?:png|jpe?g|webp)$/i
const MAQUETA = /^pantallas\/([^/]+)\.html?$/i

/** Si ese archivo de `docs/diseno/` es una captura del juego. */
export const esCaptura = (archivo: string): boolean => CAPTURA.test(archivo)

/** Las capturas de una maqueta que hay en la carpeta, en orden: tendría que haber una. */
export function capturasDe(maqueta: string, existentes: Iterable<string>): string[] {
  const nombre = MAQUETA.exec(maqueta)?.[1]?.toLowerCase()
  if (!nombre) return []
  return [...existentes].filter((f) => CAPTURA.exec(f)?.[1]?.toLowerCase() === nombre).sort()
}

/** La maqueta de una captura: `app-hoy/menu.jpg` → `pantallas/menu.html`; null si no es una captura. */
export function maquetaDeCaptura(captura: string): string | null {
  const nombre = CAPTURA.exec(captura)?.[1]
  return nombre ? `pantallas/${nombre}.html` : null
}

/** Lo que se muestra de una pantalla: su captura si ya está aprobada en el juego (o si no hay otra cosa); si no, la maqueta. */
export function loQueSeVe(m: Pick<MaquetaVista, 'archivo' | 'captura'>): string {
  return m.captura?.aprobada ? m.captura.archivo : m.archivo
}

/**
 * La página que dibuja un archivo por `maqueta://`: una maqueta es ella misma; una captura, una página con la imagen
 * entera que arma el protocolo (`app-hoy/menu.jpg.html`), para que pase por donde pasan las maquetas.
 */
export const paginaDe = (archivo: string): string => (esCaptura(archivo) ? `${archivo}.html` : archivo)

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

/** «24 dic» de `2026-12-24`. */
export function diaCorto(fecha: string): string {
  const m = /^\d{4}-(\d{2})-(\d{2})/.exec(fecha)
  return m ? `${Number(m[2])} ${MESES[Number(m[1]) - 1] ?? ''}`.trim() : fecha
}
