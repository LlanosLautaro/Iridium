// La foto del visor, para mirarla de cerca (R-233): se maximiza a toda la ventana y se acerca con la rueda, un clic,
// + y − o los botones; acercada, se arrastra. Acercarla la maximiza sola: en el cuadro chico no entraría casi nada.
import { type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { acotar, escalaEntera, type Medidas } from '../../compartido/zoom'
import { Icono } from './Icono'

/** Cuánto crece con cada paso de la rueda, de un botón o de una tecla. */
const PASO = 1.25
/** Lo que se mueve el mouse para que sea arrastrar y no un clic. */
const ARRASTRE = 4

export function FotoConZoom({
  src,
  nombre,
  maximizada,
  maximizar,
  cerrar,
  children,
}: {
  src: string
  nombre: string
  maximizada: boolean
  maximizar: (si: boolean) => void
  cerrar: () => void
  /** El pie del visor, con los botones de acercar adentro. */
  children: (controles: ReactNode) => ReactNode
}) {
  const lugar = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const [foto, setFoto] = useState<Medidas>({ ancho: 0, alto: 0 })
  const [hay, setHay] = useState<Medidas>({ ancho: 0, alto: 0 })
  /** null: entera. */
  const [escala, setEscala] = useState<number | null>(null)
  /** El punto de la foto (de 0 a 1) que tiene que quedar bajo ese punto de la ventana después de acercar. */
  const fijo = useRef<{ fx: number; fy: number; x: number; y: number } | null>(null)
  const arrastre = useRef<{ x: number; y: number; izq: number; arriba: number; movio: boolean } | null>(null)

  useLayoutEffect(() => {
    const l = lugar.current
    if (!l) return
    const medir = () => setHay({ ancho: l.offsetWidth, alto: l.offsetHeight })
    medir()
    const o = new ResizeObserver(medir)
    o.observe(l)
    return () => o.disconnect()
  }, [])

  const entera = escalaEntera(foto, hay)
  const acercada = escala !== null && escala > entera * 1.001
  const actual = acercada ? escala : entera

  // biome-ignore lint/correctness/useExhaustiveDependencies: con otro tamaño se acomoda el punto que se estaba mirando.
  useLayoutEffect(() => {
    const l = lugar.current
    const f = fijo.current
    const caja = img.current?.getBoundingClientRect()
    if (!l || !f || !caja) return
    l.scrollLeft += caja.left + f.fx * caja.width - f.x
    l.scrollTop += caja.top + f.fy * caja.height - f.y
  }, [escala, hay, maximizada])

  /** Lleva la foto a esa escala dejando quieto un punto de la ventana; sin él, el centro. */
  const acercar = useCallback(
    (pedida: (actual: number, entera: number) => number, x?: number, y?: number) => {
      const i = img.current
      const l = lugar.current
      if (!i?.naturalWidth || !l) return
      const caja = i.getBoundingClientRect()
      const donde = l.getBoundingClientRect()
      const px = x ?? donde.left + donde.width / 2
      const py = y ?? donde.top + donde.height / 2
      const dentro = (n: number) => Math.min(1, Math.max(0, n))
      fijo.current = {
        fx: dentro((px - caja.left) / caja.width),
        fy: dentro((py - caja.top) / caja.height),
        x: px,
        y: py,
      }
      // Lo que se ve ahora, también en el cuadro chico: de ahí sigue.
      const ahora = caja.width / i.naturalWidth
      const nueva = acotar(pedida(ahora, entera), maximizada ? entera : ahora)
      setEscala(nueva)
      if (nueva !== null) maximizar(true)
    },
    [entera, maximizada, maximizar],
  )

  // La rueda se escucha a mano: React la registra sin dejar frenar el desplazamiento de la página.
  useEffect(() => {
    const l = lugar.current
    if (!l) return
    const rueda = (e: WheelEvent) => {
      e.preventDefault()
      if (e.deltaY !== 0) acercar((a) => (e.deltaY < 0 ? a * PASO : a / PASO), e.clientX, e.clientY)
    }
    l.addEventListener('wheel', rueda, { passive: false })
    return () => l.removeEventListener('wheel', rueda)
  }, [acercar])

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const l = lugar.current
      const mover: Record<string, [number, number]> = {
        ArrowLeft: [-80, 0],
        ArrowRight: [80, 0],
        ArrowUp: [0, -80],
        ArrowDown: [0, 80],
      }
      const m = mover[e.key]
      if (e.key === '+' || e.key === '=') acercar((a) => a * PASO)
      else if (e.key === '-') acercar((a) => a / PASO)
      else if (e.key === '0') setEscala(null)
      else if (m && l) l.scrollBy({ left: m[0], top: m[1] })
      else return
      e.preventDefault()
      e.stopPropagation()
    }
    document.addEventListener('keydown', tecla, true)
    return () => document.removeEventListener('keydown', tecla, true)
  }, [acercar])

  const alternar = () => {
    fijo.current = null
    if (maximizada) setEscala(null)
    maximizar(!maximizada)
  }

  const controles = (
    <span className="zoom-visor">
      <button
        type="button"
        className="boton sin-fondo solo-icono"
        aria-label="Alejar"
        title="Alejar (−)"
        disabled={!acercada}
        onClick={() => acercar((a) => a / PASO)}
      >
        <Icono nombre="menos" />
      </button>
      <span className="nota cuanto-zoom" role="status" aria-label="Tamaño">
        {maximizada ? `${Math.round(actual * 100)} %` : 'Entera'}
      </span>
      <button
        type="button"
        className="boton sin-fondo solo-icono"
        aria-label="Acercar"
        title="Acercar (+), o la rueda del mouse"
        onClick={() => acercar((a) => a * PASO)}
      >
        <Icono nombre="mas" />
      </button>
      <button type="button" className="boton sin-fondo" onClick={alternar}>
        <Icono nombre={maximizada ? 'achicar' : 'maximizar'} />
        {maximizada ? 'Achicar' : 'Maximizar'}
      </button>
    </span>
  )

  const clase = acercada ? 'foto-zoom acercada' : 'foto-zoom'
  return (
    <>
      {/* biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: con el teclado, + − 0 y las flechas (arriba) y los botones del pie. */}
      <div
        ref={lugar}
        className={clase}
        onPointerDown={(e) => {
          if (e.button !== 0) return
          const l = e.currentTarget
          arrastre.current = {
            x: e.clientX,
            y: e.clientY,
            izq: l.scrollLeft,
            arriba: l.scrollTop,
            movio: false,
          }
        }}
        onPointerMove={(e) => {
          const a = arrastre.current
          if (!a || e.buttons !== 1) return
          const [dx, dy] = [e.clientX - a.x, e.clientY - a.y]
          if (!a.movio && Math.hypot(dx, dy) < ARRASTRE) return
          if (!a.movio) e.currentTarget.setPointerCapture(e.pointerId)
          a.movio = true
          e.currentTarget.scrollLeft = a.izq - dx
          e.currentTarget.scrollTop = a.arriba - dy
        }}
        onClick={(e) => {
          const movio = arrastre.current?.movio
          arrastre.current = null
          if (movio) return
          // Fuera de la foto, cierra, como en el velo (R-209).
          if (e.target !== img.current) return cerrar()
          if (acercada) {
            fijo.current = null
            setEscala(null)
          } else acercar((a) => Math.max(1, a * 2), e.clientX, e.clientY)
        }}
      >
        <img
          ref={img}
          src={src}
          alt={nombre}
          draggable={false}
          onLoad={(e) =>
            setFoto({ ancho: e.currentTarget.naturalWidth, alto: e.currentTarget.naturalHeight })
          }
          style={
            maximizada && foto.ancho
              ? {
                  width: foto.ancho * actual,
                  height: foto.alto * actual,
                  maxWidth: 'none',
                  maxHeight: 'none',
                }
              : undefined
          }
        />
      </div>
      {children(controles)}
    </>
  )
}
