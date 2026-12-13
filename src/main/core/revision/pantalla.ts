// Qué parte de qué pantalla recortar para la captura de la Revisión en una app Tauri (D-320). Regla pura: la usa
// `infra/revision/pantalla.ts` con las pantallas que da Electron.
import type { PedidoCaptura } from '../../../compartido/revision'

export interface Recorte {
  /** El id de la pantalla (`Display.id`). */
  pantalla: number
  /** Lo que hay que recortar de la imagen de esa pantalla, en sus píxeles reales. */
  x: number
  y: number
  w: number
  h: number
}

interface Pantalla {
  id: number
  /** En píxeles de Electron (DIP). */
  bounds: { x: number; y: number; width: number; height: number }
  scaleFactor: number
}

/**
 * Qué pantalla y qué parte de su imagen: `dip` es el mismo rectángulo en píxeles de Electron (lo da
 * `screen.screenToDipRect`). Se toma la pantalla que contiene el centro y se recorta a sus bordes. null si no cae en
 * ninguna o queda vacío.
 */
export function recorteEnPantalla(
  real: PedidoCaptura,
  dip: { x: number; y: number; width: number; height: number },
  pantallas: Pantalla[],
): Recorte | null {
  const cx = dip.x + dip.width / 2
  const cy = dip.y + dip.height / 2
  const p = pantallas.find(
    (d) =>
      cx >= d.bounds.x &&
      cx < d.bounds.x + d.bounds.width &&
      cy >= d.bounds.y &&
      cy < d.bounds.y + d.bounds.height,
  )
  if (!p) return null
  const s = p.scaleFactor
  const x = Math.max(0, Math.round((dip.x - p.bounds.x) * s))
  const y = Math.max(0, Math.round((dip.y - p.bounds.y) * s))
  const ancho = Math.round(p.bounds.width * s)
  const alto = Math.round(p.bounds.height * s)
  const w = Math.min(ancho - x, real.w)
  const h = Math.min(alto - y, real.h)
  if (w < 1 || h < 1) return null
  return { pantalla: p.id, x, y, w, h }
}
