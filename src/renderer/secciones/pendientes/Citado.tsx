// Lo citado a la vista (T-222, D-332; `docs/diseno/pantallas/pregunta-citas.html`): lo que una pregunta cita y se mira,
// entre «Mostrar detalles» y las opciones, cada cosa en su cuadro. Las maquetas, vivas y en chico en la Tira de capturas
// (PZ-19), por `maqueta://` y aisladas como las de Diseño; un clic la agranda sobre la Bandeja, viva (se puede tocar),
// con ← → entre las que cita, Esc y «Abrir en Diseño». Un diagrama o un dibujo en texto de una sección citada, solo el
// dibujo (los diagramas los dibuja el vigía de `ui/diagramas.ts`), con «Ver entero». Los sitios, con la Vista previa de
// un enlace (PZ-17), que Iridium baja una vez y guarda en sus datos; sin ella, la dirección.
import { type RefObject, useEffect, useRef, useState } from 'react'
import { esCaptura, paginaDe } from '../../../compartido/captura-juego'
import { textoDeVer } from '../../../compartido/plugins'
import type { CitadoAVista, Destino, VistaDeSitio } from '../../../compartido/puente'
import { usarEstado } from '../../estado'
import { Icono } from '../../ui/Icono'
import { clicAfueraDeLaCaptura, PasarCaptura } from '../../ui/PasarCaptura'
import { SE_AGRANDA } from '../../ui/seAgranda'

/** Para qué tamaño se dibujan las maquetas (como en Diseño, `Miniatura.tsx`). */
const ANCHO_MAQUETA = 1440
const ALTO_MAQUETA = 900

type Maqueta = CitadoAVista['maquetas'][number]

/** La escala para que una maqueta de 1440 de ancho entre en el ancho del elemento; sigue sus cambios de tamaño. */
function useEscala(ref: RefObject<HTMLElement | null>): number {
  const [escala, setEscala] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const medir = () => setEscala(el.clientWidth / ANCHO_MAQUETA)
    medir()
    const o = new ResizeObserver(medir)
    o.observe(el)
    return () => o.disconnect()
  }, [ref])
  return escala
}

/** La base `maqueta://<id>/` del proyecto, pedida una vez por tarjeta. */
function useBase(ruta: string, hace: boolean): string | null {
  const [base, setBase] = useState<string | null>(null)
  useEffect(() => {
    if (!hace) return
    let vale = true
    window.iridium
      .baseMaquetas(ruta)
      .then((b) => vale && setBase(b))
      .catch(() => {})
    return () => {
      vale = false
    }
  }, [ruta, hace])
  return base
}

/** La maqueta viva dentro de un marco: aislada, sin red, a la escala de su marco. */
function MaquetaViva({ url, nombre, tocable }: { url: string; nombre: string; tocable: boolean }) {
  const marco = useRef<HTMLDivElement>(null)
  const escala = useEscala(marco)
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
            width: ANCHO_MAQUETA,
            height: ALTO_MAQUETA,
            transform: `scale(${escala})`,
            pointerEvents: tocable ? 'auto' : 'none',
          }}
        />
      )}
    </div>
  )
}

const urlDe = (base: string, archivo: string) =>
  new URL(paginaDe(archivo).split('/').map(encodeURIComponent).join('/'), base).href

/** La maqueta ampliada sobre la Bandeja oscurecida: viva, con ← → entre las que cita la pregunta. */
export function MaquetaGrande({
  base,
  maquetas,
  inicial,
  cerrar,
  abrirEnDiseno,
}: {
  base: string
  maquetas: Maqueta[]
  inicial: number
  cerrar: () => void
  /** null: la maqueta no es del proyecto abierto (la copia de un frente, T-322), y Diseño no la tiene. */
  abrirEnDiseno: ((archivo: string) => void) | null
}) {
  const [i, setI] = useState(inicial)
  const botonCerrar = useRef<HTMLButtonElement>(null)
  const m = maquetas[i]
  useEffect(() => {
    botonCerrar.current?.focus()
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        cerrar()
      } else if (e.key === 'ArrowRight') setI((x) => Math.min(maquetas.length - 1, x + 1))
      else if (e.key === 'ArrowLeft') setI((x) => Math.max(0, x - 1))
    }
    window.addEventListener('keydown', tecla, true)
    return () => window.removeEventListener('keydown', tecla, true)
  }, [maquetas.length, cerrar])
  if (!m) return null
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents lint/a11y/noStaticElementInteractions: el velo cierra con un clic afuera; con el teclado, Esc (arriba).
    <div className="velo" onClick={(e) => clicAfueraDeLaCaptura(e) && cerrar()}>
      <figure className="captura-grande maqueta-grande" role="dialog" aria-modal="true" aria-label={m.nombre}>
        <div className="marco-captura">
          <div className="imagen">
            <MaquetaViva key={m.archivo} url={urlDe(base, m.archivo)} nombre={m.nombre} tocable />
          </div>
          {maquetas.length > 1 && <PasarCaptura i={i} total={maquetas.length} ir={setI} />}
        </div>
        <figcaption className="pie-captura">
          <span>
            {m.nombre}
            {maquetas.length > 1 && ` · ${i + 1} de ${maquetas.length}`}
          </span>
          {abrirEnDiseno && (
            <button type="button" className="boton secundario chico" onClick={() => abrirEnDiseno(m.archivo)}>
              <Icono nombre="diseno" />
              Abrir en Diseño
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

function Maquetas({ ruta, maquetas }: { ruta: string; maquetas: Maqueta[] }) {
  const base = useBase(
    ruta,
    maquetas.some((m) => !m.falta),
  )
  const [grande, setGrande] = useState<number | null>(null)
  const abrirMaqueta = usarEstado((s) => s.abrirMaqueta)
  const vivas = maquetas.filter((m) => !m.falta)
  const n = maquetas.length
  const que = maquetas.every((m) => esCaptura(m.archivo)) ? 'captura' : 'maqueta'
  return (
    <>
      <div className="cab-citado">
        <span className="que">{n === 1 ? `1 ${que}` : `${n} ${que}s`}</span>
        <span>de Diseño</span>
      </div>
      <div className="tira-capturas maquetas-citadas">
        {maquetas.map((m) =>
          m.falta ? (
            <div key={m.archivo} className="maqueta-citada">
              <div className="captura falta" title={`diseno/${m.archivo}`}>
                <Icono nombre="busca" />
                No se encontró la maqueta: puede que haya cambiado de nombre.
              </div>
              <span className="nombre-maqueta">{m.nombre}</span>
            </div>
          ) : (
            <div key={m.archivo} className="maqueta-citada">
              <button
                type="button"
                className="captura maqueta"
                data-maqueta={m.archivo}
                aria-label={`Agrandar la maqueta ${m.nombre}`}
                title={`diseno/${m.archivo}`}
                onClick={() => base && setGrande(vivas.indexOf(m))}
              >
                {base && <MaquetaViva url={urlDe(base, m.archivo)} nombre={m.nombre} tocable={false} />}
              </button>
              <span className="nombre-maqueta">{m.nombre}</span>
            </div>
          ),
        )}
      </div>
      {grande !== null && base && (
        <MaquetaGrande
          base={base}
          maquetas={vivas}
          inicial={grande}
          cerrar={() => setGrande(null)}
          abrirEnDiseno={(archivo) => {
            setGrande(null)
            abrirMaqueta(ruta, archivo)
          }}
        />
      )}
    </>
  )
}

function Sitio({ url, sitio }: { url: string; sitio: string }) {
  const [vista, setVista] = useState<VistaDeSitio | null>(null)
  useEffect(() => {
    let vale = true
    window.iridium
      .vistaDeSitio(url)
      .then((v) => vale && setVista(v))
      .catch(() => vale && setVista({ tipo: 'nada' }))
    return () => {
      vale = false
    }
  }, [url])
  const abrir = () => window.open(url)
  const ok = vista?.tipo === 'ok' ? vista : null
  return (
    <a
      className={ok ? 'nota-vista sitio-citado' : 'nota-vista sitio-citado sin-vista'}
      data-sitio={url}
      href={url}
      title={`Se abre en el navegador: ${url}`}
      onClick={(e) => {
        // La tarjeta delega los enlaces (`alTocarEnlace`): este lo abre él.
        e.preventDefault()
        e.stopPropagation()
        abrir()
      }}
    >
      {ok?.imagen ? (
        <img src={ok.imagen} alt="" />
      ) : (
        <span className="sin-imagen" aria-hidden="true">
          {ok ? (sitio[0] ?? '?').toUpperCase() : <Icono nombre="abrir" />}
        </span>
      )}
      <div className="vista-texto">
        <span className="vista-titulo">{ok ? ok.titulo : url}</span>
        {ok?.descripcion && <span className="vista-descripcion">{ok.descripcion}</span>}
        <span className="vista-sitio">{sitio}</span>
      </div>
    </a>
  )
}

/** Las imágenes del proyecto que cita (T-352, R-234); un clic la abre en grande (`marco/ImagenEnGrande.tsx`). */
function Capturas({ capturas: citadas }: { capturas: CitadoAVista['capturas'] }) {
  // Una dañada no se cuenta ni se muestra (lo encontró el evaluador).
  const [danadas, setDanadas] = useState<string[]>([])
  const capturas = citadas.filter((c) => !danadas.includes(c.src))
  if (capturas.length === 0) return null
  return (
    <div>
      <div className="cab-citado">
        <span className="que">{capturas.length === 1 ? '1 imagen' : `${capturas.length} imágenes`}</span>
      </div>
      <div className="mirar-chat">
        {capturas.map((c) => {
          const nombre = c.ruta.split('/').at(-1) ?? c.ruta
          return (
            <img
              key={c.src}
              src={c.src}
              alt={nombre}
              data-ruta={c.ruta}
              loading="lazy"
              onError={() => setDanadas((x) => [...x, c.src])}
              {...SE_AGRANDA}
              title={`Ver en grande: ${c.ruta}`}
            />
          )
        })}
      </div>
    </div>
  )
}

/** Lo que cita de un plugin (T-369): su captura y el botón que lo abre ahí (lo atiende la tarjeta, `tocarPlugin`). */
function DePlugin({ p }: { p: CitadoAVista['plugins'][number] }) {
  const [danada, setDanada] = useState(false)
  return (
    <div className="mirar-chat en-plugin">
      {p.captura && !danada && (
        <img
          src={p.captura.src}
          alt={p.nombre}
          data-ruta={p.captura.ruta}
          loading="lazy"
          onError={() => setDanada(true)}
          {...SE_AGRANDA}
          title={`Ver en grande: ${p.captura.ruta}`}
        />
      )}
      <button
        type="button"
        className="boton secundario chico"
        data-plugin={p.carpeta}
        data-que={p.que}
        data-nombre={p.nombre}
      >
        {textoDeVer(p.nombre, p.plugin)}
      </button>
    </div>
  )
}

/** Lo citado a la vista de una pregunta; nada si no cita nada que se mire. */
export function LoCitado({
  ruta,
  citado,
  abrirDoc,
}: {
  ruta: string
  citado: CitadoAVista
  abrirDoc: (d: Destino) => void
}) {
  const { maquetas, capturas, plugins, dibujos, sitios } = citado
  if (maquetas.length + capturas.length + plugins.length + dibujos.length + sitios.length === 0) return null
  return (
    <div className="citado-q">
      {maquetas.length > 0 && <Maquetas ruta={ruta} maquetas={maquetas} />}
      {plugins.map((p) => (
        <DePlugin key={`${p.carpeta}/${p.que}`} p={p} />
      ))}
      {capturas.length > 0 && <Capturas capturas={capturas} />}
      {dibujos.map((d) => (
        <div key={`${d.ruta}#${d.ancla}`} className="dibujo-citado">
          <div className="cab-citado">
            <span className="que">{d.tipo === 'diagrama' ? 'Diagrama' : 'Dibujo'}</span>
            <code title={d.etiqueta} data-copiar={d.ruta}>
              {d.etiqueta}
            </code>
            <button
              type="button"
              className="boton sin-fondo chico"
              onClick={() => abrirDoc({ documento: d.ruta, ancla: d.ancla })}
            >
              Ver entero
            </button>
          </div>
          <div
            className="cuadro-dibujo texto-doc"
            // biome-ignore lint/security/noDangerouslySetInnerHtml: HTML armado por el proceso principal con markdown-it sin HTML crudo (D-027).
            dangerouslySetInnerHTML={{ __html: d.html }}
          />
        </div>
      ))}
      {sitios.map((s) => (
        <Sitio key={s.url} url={s.url} sitio={s.sitio} />
      ))}
    </div>
  )
}
