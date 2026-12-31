// El visor: lo único de la app que muestra algo en grande (T-402). Una foto, una maqueta viva, un texto pegado o un
// informe, sobre el velo: la foto y la maqueta se acercan y se maximizan (`zoomDelVisor.tsx`); si son varias, ← y → o las
// franjas de los costados pasan de una a otra; Esc o un clic afuera lo cierran y el foco vuelve a donde estaba.
// Quien lo necesita usa `useVisor`; las imágenes de un documento y las marcadas con `SE_AGRANDA` se abren solas
// (`marco/ImagenEnGrande.tsx`). Un contenido nuevo (un video, un modelo 3D) es un tipo más de `EnVisor` y su caso en
// el lienzo: el velo, el foco, las teclas y el pasar ya están. Lo cuida `tests/t402-un-solo-visor.test.ts`.
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { textoLineas } from '../../compartido/adjuntos'
import { esLaVentanaDeArriba, useFocoEnVentana } from './focoEnVentana'
import { Icono } from './Icono'
import { useZoom } from './zoomDelVisor'

/** Una foto que se pidió: su dirección y, si se saben, sus medidas y su peso, que van en el pie. */
export interface FotoLeida {
  src: string
  ancho?: number
  alto?: number
  bytes?: number
}

/** Lo que muestra el visor. La foto que no está a mano se pide al verla. */
export type EnVisor =
  | { tipo: 'foto'; nombre: string; src: string | (() => Promise<FotoLeida | null>) }
  | { tipo: 'maqueta'; nombre: string; url: string; abrirEnDiseno?: () => void }
  | { tipo: 'texto'; texto: string; lineas: number }
  | { tipo: 'documento'; nombre: string; contenido: ReactNode; acciones?: ReactNode }

/** Abre una cosa o varias, desde la `i`; `alPasar` recibe la última que se miró, si no es la que se abrió. null: cierra. */
export type Ver = (que: EnVisor | EnVisor[] | null, i?: number, alPasar?: (ultima: number) => void) => void

/** El visor de una pantalla: lo que hay que dibujar y con qué se abre. */
export function useVisor(): [ReactNode, Ver] {
  const [abierto, setAbierto] = useState<{
    cosas: EnVisor[]
    i: number
    alPasar: ((ultima: number) => void) | undefined
  } | null>(null)
  const ver = useCallback<Ver>(
    (que, i = 0, alPasar) => setAbierto(que && { cosas: Array.isArray(que) ? que : [que], i, alPasar }),
    [],
  )
  const cerrar = (ultima: number) => {
    setAbierto(null)
    // Después de que el foco vuelva a donde estaba.
    if (abierto && ultima !== abierto.i) requestAnimationFrame(() => abierto.alPasar?.(ultima))
  }
  return [abierto && <Visor cosas={abierto.cosas} inicial={abierto.i} cerrar={cerrar} />, ver]
}

const kb = (bytes: number) =>
  bytes >= 2 ** 20 ? `${(bytes / 2 ** 20).toFixed(1).replace('.', ',')} MB` : `${Math.ceil(bytes / 1024)} KB`

/** Lo que se agranda (con zoom, y un clic en cualquier otro lado lo cierra) o lo que se lee. */
const seMira = (que: EnVisor) => que.tipo === 'foto' || que.tipo === 'maqueta'

/** La foto de una cosa: su dirección, o lo que contestó el pedido; null si no se pudo. */
function useFoto(que: EnVisor): FotoLeida | null | 'cargando' {
  const [leida, setLeida] = useState<{ de: EnVisor; foto: FotoLeida | null } | null>(null)
  useEffect(() => {
    if (que.tipo !== 'foto' || typeof que.src === 'string') return
    let vigente = true
    que
      .src()
      .catch(() => null)
      .then((foto) => vigente && setLeida({ de: que, foto }))
    return () => {
      vigente = false
    }
  }, [que])
  if (que.tipo === 'foto' && typeof que.src === 'string') return { src: que.src }
  return leida?.de === que ? leida.foto : 'cargando'
}

function Visor({
  cosas,
  inicial,
  cerrar,
}: {
  cosas: EnVisor[]
  inicial: number
  cerrar: (ultima: number) => void
}) {
  const [i, setI] = useState(inicial)
  const que = cosas[i] as EnVisor
  const [maximizada, setMaximizada] = useState(false)
  const caja = useRef<HTMLDivElement>(null)
  useFocoEnVentana(caja)
  const total = cosas.length
  const salir = useRef(() => {})
  salir.current = () => cerrar(i)
  useEffect(() => {
    caja.current?.focus()
    // Esc lo cierra aunque el foco no esté adentro. Acercada, ← y → recorren la imagen (`zoomDelVisor.tsx`).
    const tecla = (e: KeyboardEvent) => {
      if (!esLaVentanaDeArriba(caja)) return
      const paso = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (e.key === 'Escape') salir.current()
      else if (paso && total > 1 && !caja.current?.querySelector('.acercada'))
        setI((x) => Math.min(total - 1, Math.max(0, x + paso)))
      else return
      e.preventDefault()
      e.stopPropagation()
    }
    window.addEventListener('keydown', tecla, true)
    // Después de tocar una maqueta viva, el teclado es de ella: Esc lo avisa el proceso principal.
    const soltar = window.iridium.alEscapeVisor(() => {
      if (esLaVentanaDeArriba(caja)) salir.current()
    })
    return () => {
      window.removeEventListener('keydown', tecla, true)
      soltar()
    }
  }, [total])
  const foto = useFoto(que)
  const titulo = que.tipo === 'texto' ? 'Texto pegado' : que.nombre
  const cuenta = total > 1 ? `${i + 1} de ${total}` : null
  // Del mismo tamaño al pasar: las franjas no se mueven de abajo del mouse.
  const fija = total > 1 || que.tipo === 'maqueta'
  const { lienzo, controles } = useZoom({
    que:
      que.tipo === 'maqueta'
        ? { src: que.url, nombre: que.nombre, viva: true }
        : foto && foto !== 'cargando'
          ? { src: foto.src, nombre: titulo, viva: false }
          : null,
    maximizada,
    maximizar: setMaximizada,
    fija,
    cerrar: () => cerrar(i),
  })
  const detalle =
    que.tipo === 'texto'
      ? textoLineas(que.lineas)
      : foto && foto !== 'cargando' && foto.ancho && foto.alto && foto.bytes
        ? `${foto.ancho}×${foto.alto} · ${kb(foto.bytes)}`
        : null
  const franja = (paso: -1 | 1) =>
    total > 1 && (
      <button
        type="button"
        className="pasar-visor"
        aria-label={paso < 0 ? 'Anterior' : 'Siguiente'}
        disabled={!cosas[i + paso]}
        onClick={() => setI(i + paso)}
      >
        <Icono nombre={paso < 0 ? 'izquierda' : 'chev'} />
      </button>
    )
  const clase = `cuadro visor${seMira(que) ? '' : ' texto'}${fija ? ' fija' : ''}${maximizada ? ' maximizada' : ''}`
  return createPortal(
    // biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: el velo cierra con un clic afuera; con el teclado, Esc (arriba).
    <div
      className="velo capa-cuadro"
      onClick={(e) => {
        // Lo que lo abrió (una fila, una casilla) no se entera de los clics de acá.
        e.stopPropagation()
        const t = e.target as Element
        // Como en un visor de fotos: cualquier clic que no sea en lo que se mira ni en un botón (R-209).
        if (t === e.currentTarget || (seMira(que) && !t.closest('button'))) cerrar(i)
      }}
    >
      <div
        ref={caja}
        className={clase}
        role="dialog"
        aria-modal="true"
        aria-label={cuenta ? `${titulo}, ${cuenta}` : titulo}
        tabIndex={-1}
      >
        <div className="lienzo-visor">
          {franja(-1)}
          {que.tipo === 'texto' ? (
            <pre className="texto-pegado">{que.texto}</pre>
          ) : que.tipo === 'documento' ? (
            <div className="documento-visor">{que.contenido}</div>
          ) : (
            (lienzo ?? (
              <p className="nota aviso-visor">
                {foto ? 'Abriendo la foto…' : 'No se puede abrir: ya no está o no es una imagen.'}
              </p>
            ))
          )}
          {franja(1)}
        </div>
        <div className="pie">
          <span className="nota pie-visor">{[titulo, cuenta, detalle].filter(Boolean).join(' · ')}</span>
          {que.tipo === 'documento' && que.acciones}
          {que.tipo === 'maqueta' && que.abrirEnDiseno && (
            <button
              type="button"
              className="boton secundario"
              onClick={() => {
                cerrar(i)
                que.abrirEnDiseno?.()
              }}
            >
              <Icono nombre="diseno" />
              Abrir en Diseño
            </button>
          )}
          {controles}
          <button type="button" className="boton sin-fondo" onClick={() => cerrar(i)}>
            Cerrar
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
