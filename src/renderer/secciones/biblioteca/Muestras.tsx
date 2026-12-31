// Las opciones de un catálogo de diseño, vivas (T-289; ux-biblioteca.md › BI-3; maqueta
// `catalogo-estilos-movimiento.html`): los estilos sobre la misma tarjeta y los movimientos moviéndose o, con «Verlo sin
// movimiento», en su versión quieta. Cada una se dibuja en su propio árbol (shadow DOM): ni los tokens de un estilo
// tocan a Iridium ni el tema de Iridium cambia la muestra. Tocar una la muestra en grande (T-318).
import { type ReactNode, useEffect, useRef, useState } from 'react'
import type { MuestraCatalogo } from '../../../compartido/biblioteca'
import { Icono } from '../../ui/Icono'
import { useMenosMovimiento } from '../../ui/Mascota'
import { CSS_AGRANDADO, CSS_ESCENA, CSS_PANTALLA, CSS_TARJETA, ESCENAS, PANTALLA, TARJETA } from './escenas'

/** Cada cuánto se repite lo que se mueve una sola vez. */
const REPETIR_MS = 3000

function Lamina({ css, html, repetir }: { css: string; html: string; repetir: boolean }) {
  const caja = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const raiz = caja.current && (caja.current.shadowRoot ?? caja.current.attachShadow({ mode: 'open' }))
    if (!raiz) return
    const hoja = new CSSStyleSheet()
    // Los tokens de un estilo van en `:root`; en el árbol de la muestra, eso es su caja.
    hoja.replaceSync(css.replace(/:root\b/g, ':host'))
    raiz.adoptedStyleSheets = [hoja]
    const dibujar = () => {
      raiz.innerHTML = html
    }
    dibujar()
    if (!repetir) return
    const reloj = setInterval(dibujar, REPETIR_MS)
    return () => clearInterval(reloj)
  }, [css, html, repetir])
  // Un dibujo de ejemplo: el lector de pantalla lee el nombre y lo que dice, no la tarjeta.
  return <div ref={caja} className="bi-lamina" aria-hidden="true" />
}

/** Lo vivo de una muestra: en chico, la tarjeta o el movimiento; en grande, una pantalla entera o el movimiento agrandado. */
function Viva({ m, quieta, grande = false }: { m: MuestraCatalogo; quieta: boolean; grande?: boolean }) {
  if (m.que === 'estilo')
    return (
      <Lamina
        css={m.css + CSS_TARJETA + (grande ? CSS_PANTALLA : '')}
        html={grande ? PANTALLA : TARJETA}
        repetir={false}
      />
    )
  const escena = ESCENAS[m.clave] ?? `<div class="${m.clave}"></div>`
  return (
    <Lamina
      css={m.css + CSS_ESCENA + (grande ? CSS_AGRANDADO : '') + (quieta ? m.quieto : '')}
      html={`<div class="escena${quieta ? ' quieta' : ''}">${escena}</div>`}
      repetir={m.unaVez && !quieta}
    />
  )
}

function Muestra({ m, quieta, agrandar }: { m: MuestraCatalogo; quieta: boolean; agrandar: () => void }) {
  return (
    <figure className="bi-muestra" data-muestra={m.clave}>
      <Viva m={m} quieta={quieta} />
      <figcaption>
        <span>
          {/* El botón ocupa la muestra entera: se toca el dibujo o el nombre. */}
          <button
            type="button"
            className="bi-agrandar"
            aria-label={`${m.nombre}: ver en grande`}
            onClick={agrandar}
          >
            {m.nombre}
          </button>
        </span>
        <span className="detalle">{m.detalle}</span>
      </figcaption>
    </figure>
  )
}

/** Si los movimientos van quietos: hasta que el usuario toca el botón, manda lo que pide Windows. */
export function useQuieta() {
  const menos = useMenosMovimiento()
  const [elegida, setElegida] = useState<boolean | null>(null)
  const quieta = elegida ?? menos
  return { quieta, alternar: () => setElegida(!quieta) }
}

function BotonQuieta({ quieta, alternar }: ReturnType<typeof useQuieta>) {
  return (
    <button type="button" className="boton secundario chico" onClick={alternar}>
      {quieta ? 'Verlo con movimiento' : 'Verlo sin movimiento'}
    </button>
  )
}

/**
 * Una muestra en grande (T-318, BI-3; maqueta `biblioteca-grande.html`): ocupa el lugar de la entrada, con la anterior y
 * la siguiente de su clase (también con ← →). Escape vuelve. `mencionar`: el botón que la deja en un chat.
 */
export function MuestraGrande({
  muestras,
  ruta,
  movimiento,
  entrada,
  nivel,
  elegir,
  volver,
  mencionar,
}: {
  muestras: MuestraCatalogo[]
  ruta: string
  movimiento: ReturnType<typeof useQuieta>
  /** El título de su entrada, adonde se vuelve. */
  entrada: string
  nivel: 1 | 2
  elegir: (ruta: string) => void
  volver: () => void
  mencionar: (m: MuestraCatalogo) => ReactNode
}) {
  const atras = useRef<HTMLButtonElement>(null)
  useEffect(() => atras.current?.focus(), [])
  const m = muestras.find((x) => x.ruta === ruta)
  if (!m) return null
  const hermanas = muestras.filter((x) => x.que === m.que)
  const i = hermanas.indexOf(m)
  const ir = (paso: number) => {
    const otra = hermanas[(i + paso + hermanas.length) % hermanas.length]
    if (otra) elegir(otra.ruta)
  }
  return (
    <section
      className="bi-vista bi-grande"
      aria-label={`${m.nombre}, en grande`}
      onKeyDown={(ev) => {
        if (ev.defaultPrevented || ev.altKey || ev.ctrlKey || ev.shiftKey || ev.metaKey) return
        if (ev.key === 'Escape') {
          ev.preventDefault()
          volver()
        } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
          // Con la lista de proyectos abierta, las flechas son suyas.
          if ((ev.target as HTMLElement).closest('[role="menu"]')) return
          ev.preventDefault()
          ir(ev.key === 'ArrowRight' ? 1 : -1)
        }
      }}
    >
      <header className="cabecera">
        <div className="fila-cab">
          <button
            ref={atras}
            type="button"
            className="boton sin-fondo bi-volver bi-anterior"
            title={`Volver a ${entrada} (Esc)`}
            onClick={volver}
          >
            <Icono nombre="atras" />
            <span className="bi-anterior-titulo">{entrada}</span>
          </button>
          <span className="acciones-cab">{m.que === 'movimiento' && <BotonQuieta {...movimiento} />}</span>
        </div>
      </header>
      <div className="bi-cuerpo" tabIndex={-1}>
        <div className="bi-grande-cab">
          <div className="bi-grande-nombre" aria-live="polite">
            <h1 aria-level={nivel === 1 ? undefined : 2}>{m.nombre}</h1>
            <span className="detalle">
              {i + 1} de {hermanas.length}
            </span>
          </div>
          {hermanas.length > 1 && (
            <span className="bi-grande-pasos">
              <button
                type="button"
                className="boton solo-icono"
                title="Anterior (←)"
                aria-label="Anterior"
                onClick={() => ir(-1)}
              >
                <Icono nombre="chev" style={{ transform: 'rotate(180deg)' }} />
              </button>
              <button
                type="button"
                className="boton solo-icono"
                title="Siguiente (→)"
                aria-label="Siguiente"
                onClick={() => ir(1)}
              >
                <Icono nombre="chev" />
              </button>
            </span>
          )}
        </div>
        <p className="bi-nota">{m.detalle}</p>
        {mencionar(m)}
        <Viva key={m.ruta} m={m} quieta={movimiento.quieta} grande />
      </div>
    </section>
  )
}

export function Muestras({
  muestras,
  movimiento,
  agrandar,
}: {
  muestras: MuestraCatalogo[]
  movimiento: ReturnType<typeof useQuieta>
  agrandar: (ruta: string) => void
}) {
  const { quieta } = movimiento
  const estilos = muestras.filter((m) => m.que === 'estilo')
  const movimientos = muestras.filter((m) => m.que === 'movimiento')
  return (
    <>
      {estilos.length > 0 && (
        <section className="bi-muestras" aria-label="Los estilos, vivos">
          <div className="bi-muestras-cab">
            <h2>Cómo se ven</h2>
          </div>
          <div className="bi-grilla estilos">
            {estilos.map((m) => (
              <Muestra key={m.ruta} m={m} quieta={quieta} agrandar={() => agrandar(m.ruta)} />
            ))}
          </div>
        </section>
      )}
      {movimientos.length > 0 && (
        <section className="bi-muestras" aria-label="Los movimientos, vivos">
          <div className="bi-muestras-cab">
            <h2>Cómo se mueven</h2>
            <BotonQuieta {...movimiento} />
          </div>
          <div className="bi-grilla">
            {movimientos.map((m) => (
              <Muestra key={m.ruta} m={m} quieta={quieta} agrandar={() => agrandar(m.ruta)} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
