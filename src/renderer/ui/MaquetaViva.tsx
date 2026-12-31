// Una maqueta de Diseño viva (T-222): su página por `maqueta://`, aislada como las de Diseño, a la escala de su lugar.
import { useEffect, useRef, useState } from 'react'
import { paginaDe } from '../../compartido/captura-juego'

/** Para qué tamaño se dibujan las maquetas (como en Diseño, `Miniatura.tsx`). */
export const MEDIDAS_MAQUETA = { ancho: 1440, alto: 900 }

/** La dirección de un archivo de Diseño en la base `maqueta://<id>/` de su proyecto. */
export const urlDeMaqueta = (base: string, archivo: string) =>
  new URL(paginaDe(archivo).split('/').map(encodeURIComponent).join('/'), base).href

export function MaquetaViva({ url, nombre, tocable }: { url: string; nombre: string; tocable: boolean }) {
  const marco = useRef<HTMLDivElement>(null)
  const [escala, setEscala] = useState(0)
  useEffect(() => {
    const el = marco.current
    if (!el) return
    const medir = () => setEscala(el.clientWidth / MEDIDAS_MAQUETA.ancho)
    medir()
    const o = new ResizeObserver(medir)
    o.observe(el)
    return () => o.disconnect()
  }, [])
  return (
    <div ref={marco} className="marco-maqueta">
      {escala > 0 && (
        <iframe
          title={nombre}
          src={url}
          sandbox="allow-scripts"
          tabIndex={tocable ? 0 : -1}
          aria-hidden={tocable ? undefined : true}
          style={{
            width: MEDIDAS_MAQUETA.ancho,
            height: MEDIDAS_MAQUETA.alto,
            transform: `scale(${escala})`,
            pointerEvents: tocable ? 'auto' : 'none',
          }}
        />
      )}
    </div>
  )
}
