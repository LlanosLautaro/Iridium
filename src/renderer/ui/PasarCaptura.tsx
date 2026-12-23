// Las franjas a los lados de una captura ampliada (.captura-grande, PZ-19), en la Bandeja y en la Tienda (R-203, R-221).
import { Icono } from './Icono'

/** Una franja a cada lado, de todo el alto de la imagen y por fuera de ella; la que no tiene a dónde ir se apaga. */
export function PasarCaptura({ i, total, ir }: { i: number; total: number; ir: (n: number) => void }) {
  return (
    <>
      <button
        type="button"
        className="pasar-captura anterior"
        aria-label="Anterior"
        disabled={i === 0}
        onClick={() => ir(i - 1)}
      >
        <Icono nombre="izquierda" />
      </button>
      <button
        type="button"
        className="pasar-captura siguiente"
        aria-label="Siguiente"
        disabled={i === total - 1}
        onClick={() => ir(i + 1)}
      >
        <Icono nombre="chev" />
      </button>
    </>
  )
}

/**
 * Si un clic sobre la captura ampliada cae afuera de lo que se ve de la imagen (R-209): el velo, el recuadro alrededor
 * (una captura de celular deja mucho vacío a los costados) o el pie, menos sus botones. Así cualquier clic que no sea en
 * la imagen ni en un botón la cierra, como en un visor de fotos.
 */
export function clicAfueraDeLaCaptura(e: { target: EventTarget; clientX: number; clientY: number }): boolean {
  const t = e.target as Element
  if (t.closest('button, a, iframe, input')) return false
  if (!(t instanceof HTMLImageElement) || !t.naturalWidth || !t.naturalHeight) return true
  // La imagen va con object-fit: contain y centrada: lo que se ve es el rectángulo de su proporción dentro de la caja.
  const caja = t.getBoundingClientRect()
  const escala = Math.min(caja.width / t.naturalWidth, caja.height / t.naturalHeight)
  const ancho = t.naturalWidth * escala
  const alto = t.naturalHeight * escala
  const izq = caja.left + (caja.width - ancho) / 2
  const arriba = caja.top + (caja.height - alto) / 2
  const adentro =
    e.clientX >= izq && e.clientX <= izq + ancho && e.clientY >= arriba && e.clientY <= arriba + alto
  return !adentro
}
