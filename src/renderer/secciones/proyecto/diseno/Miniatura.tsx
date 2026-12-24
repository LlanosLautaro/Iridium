// Una maqueta achicada en el lienzo (DS-3, S-4): su captura (T-170), que Iridium saca la primera vez y vuelve a sacar
// cuando cambia la maqueta o lo que usa; mientras no la tiene, la maqueta viva en un `iframe` aislado (sin
// `allow-same-origin`) que carga por `maqueta://`. No recibe el ratón: tocarla la agranda. Solo carga cuando está a la
// vista. Rota, muestra el motivo.
// Si tiene otras versiones (DI-I4), lo dice junto al nombre; una versión nueva sin mirar también lleva el punto.
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { diaCorto, esCaptura, loQueSeVe, paginaDe } from '../../../../compartido/captura-juego'
import type { MaquetaVista } from '../../../../compartido/diseno'

/** Para qué tamaño se dibujan las maquetas (`diseno-tecnico.md` › Las maquetas). */
export const ANCHO_MAQUETA = 1440
export const ALTO_MAQUETA = 900

/**
 * Si las maquetas pueden estar cargadas. Iridium deja montada la sección al salir de ella (para volver al instante), pero
 * las maquetas siguen vivas, con su memoria y sus animaciones: Diseño las descarga un rato después de salir (paso 8).
 */
export const MaquetasVivas = createContext(true)

export function Miniatura({
  base,
  maqueta,
  ancho,
  agrandar,
  boton,
  clave,
  enTab = true,
  marca = false,
}: {
  base: string
  maqueta: MaquetaVista
  ancho: number
  agrandar: () => void
  /** Para moverse con las flechas del teclado entre miniaturas. */
  boton?: (el: HTMLButtonElement | null) => void
  /** En el lienzo: cómo la conoce el lienzo y si es la que recibe el Tab (las demás, con las flechas). */
  clave?: string
  enTab?: boolean
  /** En el lienzo (T-293): si dice «En la app» o «Propuesta» debajo del nombre. */
  marca?: boolean
}) {
  const marco = useRef<HTMLDivElement>(null)
  const vivas = useContext(MaquetasVivas)
  const [aLaVista, setALaVista] = useState(false)
  const escala = ancho / ANCHO_MAQUETA
  // En un juego, la captura del motor cuando la pantalla ya está aprobada (T-347).
  const url = `${base}${maqueta.captura === undefined ? maqueta.archivo : paginaDe(loQueSeVe(maqueta))}`
  /** La última captura que llegó (aunque sea de una huella anterior: mientras llega la nueva, se ve la de antes). */
  const [captura, setCaptura] = useState<{ url: string; datos: string } | null>(null)
  /** Sin captura todavía (o si no se pudo sacar), la maqueta viva. */
  const [viva, setViva] = useState(false)
  const hayCaptura = useRef(false)

  useEffect(() => {
    // Fuera de Diseño (las maquetas descargadas) se queda la imagen que había: no se saca ninguna.
    if (!aLaVista || maqueta.rota || !vivas) return
    let vale = true
    // Si la guardada no llega enseguida, es que hay que sacarla: mientras tanto, viva (o la captura de antes, si cambió).
    const espera = setTimeout(() => vale && !hayCaptura.current && setViva(true), 150)
    window.iridium
      .capturaMaqueta(url, maqueta.huella)
      .then((d) => {
        if (!vale) return
        clearTimeout(espera)
        if (d) {
          hayCaptura.current = true
          setCaptura({ url, datos: d })
          setViva(false)
        } else setViva(true)
      })
      .catch(() => vale && setViva(true))
    return () => {
      vale = false
      clearTimeout(espera)
    }
  }, [aLaVista, url, maqueta.huella, maqueta.rota, vivas])

  useEffect(() => {
    const el = marco.current
    if (!el) return
    const o = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) {
        setALaVista(true)
        o.disconnect()
      }
    })
    o.observe(el)
    return () => o.disconnect()
  }, [])

  const n = maqueta.versiones.length
  const versiones = n === 0 ? null : n === 1 ? '1 opción' : `${n} opciones`
  const cambio = maqueta.cambiada || maqueta.versiones.some((v) => v.cambiada)
  const enApp = maqueta.enLaApp !== null
  const suya = maqueta.captura
  const enJuego = suya !== undefined
  const queEs = !marca
    ? null
    : enApp
      ? enJuego
        ? `En el juego${suya ? ` · ${diaCorto(suya.fecha)}` : ''}`
        : 'En la app'
      : suya
        ? 'Captura sin aprobar'
        : 'Propuesta'
  const porQue = enJuego
    ? enApp
      ? suya
        ? `Captura del juego, del ${diaCorto(suya.fecha)}`
        : `En el juego desde el ${diaCorto(maqueta.enLaApp ?? '')}, sin captura`
      : suya
        ? `Captura del ${diaCorto(suya.fecha)}${esCaptura(maqueta.archivo) ? '' : ': ábrela para compararla con la maqueta'}`
        : 'Todavía no está en el juego'
    : enApp
      ? maqueta.pendiente
        ? `Pasada a la app el ${maqueta.enLaApp}; cambió después`
        : `Pasada a la app el ${maqueta.enLaApp}`
      : 'Todavía no está en la app'
  const etiqueta = `${maqueta.nombre}${queEs ? `, ${queEs.toLowerCase()}` : ''}${versiones ? `, ${versiones}` : ''}${cambio ? ' (cambió)' : ''}${maqueta.rota ? `: ${maqueta.rota}` : ''}`
  return (
    <button
      ref={boton}
      type="button"
      className="di-mini"
      data-demo="maqueta"
      data-archivo={maqueta.archivo}
      data-clave={clave}
      tabIndex={enTab ? 0 : -1}
      aria-label={etiqueta}
      title={maqueta.archivo}
      onClick={agrandar}
    >
      <div
        ref={marco}
        className={maqueta.rota ? 'di-marco rota' : 'di-marco'}
        style={{ width: ancho, height: ALTO_MAQUETA * escala }}
      >
        {maqueta.rota ? (
          <span className="di-motivo">{maqueta.rota}</span>
        ) : captura && !viva ? (
          <img src={captura.datos} alt="" aria-hidden="true" draggable={false} data-captura={captura.url} />
        ) : (
          aLaVista &&
          vivas &&
          viva && (
            <iframe
              key={maqueta.huella}
              title={maqueta.nombre}
              src={`${url}?v=${maqueta.huella}`}
              sandbox="allow-scripts"
              tabIndex={-1}
              aria-hidden="true"
              style={{ width: ANCHO_MAQUETA, height: ALTO_MAQUETA, transform: `scale(${escala})` }}
            />
          )
        )}
      </div>
      <span className="di-nombre">
        {maqueta.nombre}
        {versiones && <span className="di-nversiones">{versiones}</span>}
        {cambio && <span className="di-punto" aria-hidden="true" />}
      </span>
      {queEs && (
        <span className={enApp ? 'di-que en-app' : 'di-que'} title={porQue}>
          {queEs}
        </span>
      )}
    </button>
  )
}
