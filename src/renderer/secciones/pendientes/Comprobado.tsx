// Lo que ya comprobó otra IA (T-262, D-341): el evaluador aparte recorrió la app con los criterios de aceptación antes
// de dejar la prueba, y su informe (`docs/evidencia/<iteración>.md`, citado en la línea `Comprobado:`) se muestra a la
// vista entre lo citado y las casillas del usuario: quién lo comprobó, cada criterio con ✓ (o ✕ si falló; lo que no pudo
// comprobar es del usuario y va en sus casillas, «Lo que te toca a ti») y
// sus capturas en un mosaico chico, como un álbum en un chat (R-202), que un clic agranda sobre la Bandeja con ← →. Así el usuario prueba solo
// lo que necesita su ojo o su mundo real, con la evidencia al lado.
import { useEffect, useRef, useState } from 'react'
import type { ComprobadoVista, Destino } from '../../../compartido/puente'
import { Icono } from '../../ui/Icono'

interface Captura {
  ruta: string
  url: string
  /** El criterio que muestra. */
  criterio: string
}

const MARCA = { anda: '✓', falla: '✕' } as const

/** La captura ampliada sobre la Bandeja oscurecida, con su criterio: ← y → pasan, Esc o un clic afuera cierran. */
function CapturaGrande({
  capturas,
  inicial,
  cerrar,
}: {
  capturas: Captura[]
  inicial: number
  cerrar: () => void
}) {
  const [i, setI] = useState(inicial)
  const botonCerrar = useRef<HTMLButtonElement>(null)
  const c = capturas[i]
  useEffect(() => {
    botonCerrar.current?.focus()
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        cerrar()
      } else if (e.key === 'ArrowRight') setI((x) => Math.min(capturas.length - 1, x + 1))
      else if (e.key === 'ArrowLeft') setI((x) => Math.max(0, x - 1))
    }
    window.addEventListener('keydown', tecla, true)
    return () => window.removeEventListener('keydown', tecla, true)
  }, [capturas.length, cerrar])
  if (!c) return null
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents lint/a11y/noStaticElementInteractions: el velo cierra con un clic afuera; con el teclado, Esc (arriba).
    <div className="velo" onClick={(e) => e.target === e.currentTarget && cerrar()}>
      <figure className="captura-grande" role="dialog" aria-modal="true" aria-label={c.criterio}>
        <div className="imagen">
          <img src={c.url} alt="" />
        </div>
        <figcaption className="pie-captura">
          {capturas.length > 1 && (
            <button
              type="button"
              className="boton sin-fondo chico"
              aria-label="Anterior"
              disabled={i === 0}
              onClick={() => setI(i - 1)}
            >
              <Icono nombre="izquierda" />
            </button>
          )}
          <span>
            {c.criterio}
            {capturas.length > 1 && ` · ${i + 1} de ${capturas.length}`}
          </span>
          {capturas.length > 1 && (
            <button
              type="button"
              className="boton sin-fondo chico"
              aria-label="Siguiente"
              disabled={i === capturas.length - 1}
              onClick={() => setI(i + 1)}
            >
              <Icono nombre="chev" />
            </button>
          )}
          <button type="button" ref={botonCerrar} className="boton sin-fondo chico" onClick={cerrar}>
            Cerrar
          </button>
        </figcaption>
      </figure>
    </div>
  )
}

/** Cuántas miniaturas entran en el mosaico; las demás se cuentan en la última («+2»). */
const EN_MOSAICO = 4

/**
 * Las capturas en un mosaico chico, como un álbum de fotos en un chat (R-202): una sola, entera; dos, lado a lado; tres,
 * la primera arriba a lo ancho; cuatro o más, de a dos por fila y la última con «+N». Sin texto debajo: el criterio se
 * lee al agrandarla.
 */
function Galeria({ capturas, abrir }: { capturas: Captura[]; abrir: (i: number) => void }) {
  const vistas = capturas.slice(0, EN_MOSAICO)
  const resto = capturas.length - vistas.length
  return (
    <div className={`galeria-comprobado de-${vistas.length}`}>
      {vistas.map((x, i) => (
        <button
          key={x.ruta}
          type="button"
          className="foto"
          data-captura={x.ruta}
          aria-label={`Agrandar la captura: ${x.criterio}`}
          title={x.criterio}
          onClick={() => abrir(i)}
        >
          <img src={x.url} alt="" />
          {resto > 0 && i === vistas.length - 1 && <span className="mas-fotos">+{resto}</span>}
        </button>
      ))}
    </div>
  )
}

/** Lo comprobado de una pregunta; nada si no cita un informe. */
export function LoComprobado({
  comprobado: c,
  abrirDoc,
}: {
  comprobado: ComprobadoVista | null
  abrirDoc: (d: Destino) => void
}) {
  const [grande, setGrande] = useState<number | null>(null)
  if (!c) return null
  const verInforme = (
    <button
      type="button"
      className="boton sin-fondo chico"
      onClick={() => abrirDoc({ documento: `docs/${c.ruta}`, ancla: '' })}
    >
      Ver el informe
    </button>
  )
  if (c.falta)
    return (
      <div className="comprobado-q">
        <div className="cab-citado">
          <span className="que">Lo comprobado</span>
          <span>No se encontró el informe</span>
          <code title={`docs/${c.ruta}`}>{c.ruta}</code>
        </div>
      </div>
    )
  const anda = c.criterios.filter((x) => x.estado === 'anda').length
  // Lo que no pudo comprobar es del usuario: va en sus casillas, abajo, no dos veces (lo vio el evaluador de PR-I4).
  const comprobados = c.criterios.filter((x) => x.estado !== 'no')
  const paraVos = c.criterios.length - comprobados.length
  const capturas: Captura[] = c.criterios.flatMap((x) =>
    x.capturas.flatMap((ruta) => {
      const url = c.imagenes[ruta]
      return url ? [{ ruta, url, criterio: x.texto }] : []
    }),
  )
  const quien = c.otraIa ? 'Lo comprobó otra IA' : 'Lo comprobó la misma IA que lo hizo'
  return (
    <div className="comprobado-q">
      <div className="cab-citado">
        <span className="que">{quien}</span>
        <span>
          {anda} de {comprobados.length} andan
          {paraVos > 0 && ` · ${paraVos} ${paraVos === 1 ? 'queda' : 'quedan'} para ti`}
          {c.fecha && ` · ${c.fecha}`}
        </span>
        {verInforme}
      </div>
      <ul className="criterios-comprobados" aria-label="Lo comprobado">
        {comprobados.map((x) => (
          <li key={`${x.texto}·${x.nota}`} className={`criterio-comprobado ${x.estado}`}>
            <span className="marca" aria-hidden="true">
              {x.estado === 'falla' ? MARCA.falla : MARCA.anda}
            </span>
            <span className="texto-criterio">
              {x.texto}
              {x.nota && <span className="nota-criterio">{x.nota}</span>}
            </span>
            {capturas.some((k) => k.criterio === x.texto) && (
              <button
                type="button"
                className="boton sin-fondo chico solo-icono"
                aria-label={`Ver la captura: ${x.texto}`}
                title="Ver la captura"
                onClick={() => setGrande(capturas.findIndex((k) => k.criterio === x.texto))}
              >
                <Icono nombre="imagen" />
              </button>
            )}
          </li>
        ))}
      </ul>
      {capturas.length > 0 && <Galeria capturas={capturas} abrir={setGrande} />}
      {grande !== null && (
        <CapturaGrande capturas={capturas} inicial={grande} cerrar={() => setGrande(null)} />
      )}
    </div>
  )
}
