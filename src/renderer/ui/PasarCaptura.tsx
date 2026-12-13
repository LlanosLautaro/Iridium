// Las flechas a los costados de una captura ampliada (.captura-grande, PZ-19), en la Bandeja y en la Tienda (R-203).
import { Icono } from './Icono'

/** Las flechas a los costados de la captura ampliada (R-203): la que no tiene a dónde ir no se ve. */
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
