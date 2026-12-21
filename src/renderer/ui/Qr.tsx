// Un código QR dibujado con sus módulos (los arma el proceso principal con `qrcode-generator`): emparejar el celular y
// bajar la app con un QR (T-282). Oscuro sobre claro, con el margen de cuatro módulos que piden los lectores.
export function Qr({ modulos, etiqueta }: { modulos: boolean[][]; etiqueta: string }) {
  const n = modulos.length
  let d = ''
  modulos.forEach((fila, y) => {
    fila.forEach((oscuro, x) => {
      if (oscuro) d += `M${x + 4} ${y + 4}h1v1h-1z`
    })
  })
  return (
    <span className="qr-celular" role="img" aria-label={etiqueta}>
      <svg viewBox={`0 0 ${n + 8} ${n + 8}`} shapeRendering="crispEdges" aria-hidden="true">
        <path d={d} fill="currentColor" />
      </svg>
    </span>
  )
}
