// Las opciones de un catálogo de diseño, vivas (T-289; ux-biblioteca.md › BI-3; maqueta
// `catalogo-estilos-movimiento.html`): los estilos sobre la misma tarjeta y los movimientos moviéndose o, con «Verlo sin
// movimiento», en su versión quieta. Cada una se dibuja en su propio árbol (shadow DOM): ni los tokens de un estilo
// tocan a Iridium ni el tema de Iridium cambia la muestra.
import { useEffect, useRef, useState } from 'react'
import type { MuestraCatalogo } from '../../../compartido/biblioteca'
import { useMenosMovimiento } from '../../ui/Mascota'
import { CSS_ESCENA, CSS_TARJETA, ESCENAS, TARJETA } from './escenas'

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

function Muestra({ m, quieta }: { m: MuestraCatalogo; quieta: boolean }) {
  const estilo = m.que === 'estilo'
  const escena = ESCENAS[m.clave] ?? `<div class="${m.clave}"></div>`
  return (
    <figure className="bi-muestra" data-muestra={m.clave}>
      {estilo ? (
        <Lamina css={m.css + CSS_TARJETA} html={TARJETA} repetir={false} />
      ) : (
        <Lamina
          css={m.css + CSS_ESCENA + (quieta ? m.quieto : '')}
          html={`<div class="escena${quieta ? ' quieta' : ''}">${escena}</div>`}
          repetir={m.unaVez && !quieta}
        />
      )}
      <figcaption>
        <span>{m.nombre}</span>
        <span className="detalle">{m.detalle}</span>
      </figcaption>
    </figure>
  )
}

export function Muestras({ muestras }: { muestras: MuestraCatalogo[] }) {
  const menos = useMenosMovimiento()
  // Hasta que el usuario toca el botón, manda lo que pide Windows.
  const [elegida, setElegida] = useState<boolean | null>(null)
  const quieta = elegida ?? menos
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
              <Muestra key={m.ruta} m={m} quieta={quieta} />
            ))}
          </div>
        </section>
      )}
      {movimientos.length > 0 && (
        <section className="bi-muestras" aria-label="Los movimientos, vivos">
          <div className="bi-muestras-cab">
            <h2>Cómo se mueven</h2>
            <button type="button" className="boton secundario chico" onClick={() => setElegida(!quieta)}>
              {quieta ? 'Verlo con movimiento' : 'Verlo sin movimiento'}
            </button>
          </div>
          <div className="bi-grilla">
            {movimientos.map((m) => (
              <Muestra key={m.ruta} m={m} quieta={quieta} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
