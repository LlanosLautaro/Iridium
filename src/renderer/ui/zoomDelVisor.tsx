// El zoom del visor (R-233): la foto se maximiza a toda la ventana y se acerca con la rueda, un clic, + y − o los
// botones; acercada, se arrastra. Acercarla la maximiza sola: en el cuadro chico no entraría casi nada. Una maqueta
// viva usa lo mismo con los botones y las teclas: la rueda, el clic y el arrastre son de la maqueta.
import { type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { acotar, escalaEntera, type Medidas } from '../../compartido/zoom'
import { Icono } from './Icono'
import { MaquetaViva, MEDIDAS_MAQUETA } from './MaquetaViva'

/** Cuánto crece con cada paso de la rueda, de un botón o de una tecla. */
const PASO = 1.25
/** Lo que se mueve el mouse para que sea arrastrar y no un clic. */
const ARRASTRE = 4

const SIN_MEDIR: Medidas = { ancho: 0, alto: 0 }

/** Lo que se mira con zoom: la dirección de una foto o, `viva`, la de una maqueta. */
export interface ConZoom {
  src: string
  nombre: string
  viva: boolean
}

/** Lo que va en el lienzo y los botones del pie; nada si no hay qué acercar (un texto, una foto que se está pidiendo). */
export function useZoom({
  que,
  maximizada,
  maximizar,
  fija,
  cerrar,
}: {
  que: ConZoom | null
  maximizada: boolean
  maximizar: (si: boolean) => void
  /** El cuadro chico tiene su medida y lo de adentro se acomoda; si no, el cuadro toma la de la foto. */
  fija: boolean
  cerrar: () => void
}): { lienzo: ReactNode; controles: ReactNode } {
  const [lugar, setLugar] = useState<HTMLDivElement | null>(null)
  const cosa = useRef<HTMLElement | null>(null)
  const ponerCosa = useCallback((e: HTMLElement | null) => {
    cosa.current = e
  }, [])
  const [medida, setMedida] = useState<Medidas>(SIN_MEDIR)
  const [hay, setHay] = useState<Medidas>(SIN_MEDIR)
  /** null: entera. */
  const [escala, setEscala] = useState<number | null>(null)
  // Al pasar a otra, entera.
  const [vista, setVista] = useState(que?.src)
  if (vista !== que?.src) {
    setVista(que?.src)
    setMedida(SIN_MEDIR)
    setEscala(null)
  }
  const viva = que?.viva ?? false
  const real = viva ? MEDIDAS_MAQUETA : medida
  /** El punto de la foto (de 0 a 1) que tiene que quedar bajo ese punto de la ventana después de acercar. */
  const fijo = useRef<{ fx: number; fy: number; x: number; y: number } | null>(null)
  const arrastre = useRef<{ x: number; y: number; izq: number; arriba: number; movio: boolean } | null>(null)

  useLayoutEffect(() => {
    if (!lugar) return
    const medir = () => setHay({ ancho: lugar.offsetWidth, alto: lugar.offsetHeight })
    medir()
    const o = new ResizeObserver(medir)
    o.observe(lugar)
    return () => o.disconnect()
  }, [lugar])

  const entera = escalaEntera(real, hay)
  const acercada = escala !== null && escala > entera * 1.001
  const actual = acercada ? escala : entera

  // biome-ignore lint/correctness/useExhaustiveDependencies: con otro tamaño se acomoda el punto que se estaba mirando.
  useLayoutEffect(() => {
    const f = fijo.current
    const caja = cosa.current?.getBoundingClientRect()
    if (!lugar || !f || !caja) return
    lugar.scrollLeft += caja.left + f.fx * caja.width - f.x
    lugar.scrollTop += caja.top + f.fy * caja.height - f.y
  }, [escala, hay, maximizada])

  /** Lleva la foto a esa escala dejando quieto un punto de la ventana; sin él, el centro. */
  const acercar = useCallback(
    (pedida: (actual: number, entera: number) => number, x?: number, y?: number) => {
      const caja = cosa.current?.getBoundingClientRect()
      if (!caja || !real.ancho || !lugar) return
      const donde = lugar.getBoundingClientRect()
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
      const ahora = caja.width / real.ancho
      const nueva = acotar(pedida(ahora, entera), maximizada ? entera : ahora)
      setEscala(nueva)
      if (nueva !== null) maximizar(true)
    },
    [entera, lugar, maximizada, maximizar, real.ancho],
  )

  // La rueda se escucha a mano: React la registra sin dejar frenar el desplazamiento de la página.
  useEffect(() => {
    if (!lugar) return
    const rueda = (e: WheelEvent) => {
      e.preventDefault()
      if (e.deltaY !== 0) acercar((a) => (e.deltaY < 0 ? a * PASO : a / PASO), e.clientX, e.clientY)
    }
    lugar.addEventListener('wheel', rueda, { passive: false })
    return () => lugar.removeEventListener('wheel', rueda)
  }, [acercar, lugar])

  const hayQueMirar = que !== null
  useEffect(() => {
    if (!hayQueMirar) return
    const tecla = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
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
      else if (m && lugar && acercada) lugar.scrollBy({ left: m[0], top: m[1] })
      else return
      e.preventDefault()
      e.stopPropagation()
    }
    document.addEventListener('keydown', tecla, true)
    return () => document.removeEventListener('keydown', tecla, true)
  }, [acercada, acercar, hayQueMirar, lugar])

  if (!que) return { lienzo: null, controles: null }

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
        title={viva ? 'Acercar (+)' : 'Acercar (+), o la rueda del mouse'}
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

  const clase = acercada ? 'zoom acercada' : 'zoom'
  const tamano =
    (maximizada || fija) && real.ancho
      ? { width: real.ancho * actual, height: real.alto * actual, maxWidth: 'none', maxHeight: 'none' }
      : undefined
  const lienzo = (
    // biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: con el teclado, + − 0 y las flechas (arriba) y los botones del pie.
    <div
      ref={setLugar}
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
        // Lo resuelve acá: al soltar un arrastre, el velo creería que fue un clic afuera.
        e.stopPropagation()
        const movio = arrastre.current?.movio
        arrastre.current = null
        if (movio) return
        // Fuera de la foto, cierra, como en el velo (R-209).
        if (e.target !== cosa.current) return cerrar()
        if (viva) return
        if (acercada) {
          fijo.current = null
          setEscala(null)
        } else acercar((a) => Math.max(1, a * 2), e.clientX, e.clientY)
      }}
    >
      {viva ? (
        <div ref={ponerCosa} className="maqueta-visor" style={tamano}>
          <MaquetaViva key={que.src} url={que.src} nombre={que.nombre} tocable />
        </div>
      ) : (
        <img
          key={que.src}
          ref={ponerCosa}
          src={que.src}
          alt={que.nombre}
          draggable={false}
          onLoad={(e) =>
            setMedida({ ancho: e.currentTarget.naturalWidth, alto: e.currentTarget.naturalHeight })
          }
          style={tamano}
        />
      )}
    </div>
  )
  return { lienzo, controles }
}
