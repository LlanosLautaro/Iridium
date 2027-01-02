// Lo citado a la vista (T-222, D-332; `docs/diseno/pantallas/pregunta-citas.html`): lo que una pregunta cita y se mira,
// entre «Mostrar detalles» y las opciones, cada cosa en su cuadro. Las maquetas, vivas y en chico en la Tira de capturas
// (PZ-19), por `maqueta://` y aisladas como las de Diseño; un clic la agranda sobre la Bandeja, viva (se puede tocar),
// con ← → entre las que cita, Esc y «Abrir en Diseño». Un diagrama o un dibujo en texto de una sección citada, solo el
// dibujo (los diagramas los dibuja el vigía de `ui/diagramas.ts`), con «Ver entero». Los sitios, con la Vista previa de
// un enlace (PZ-17), que Iridium baja una vez y guarda en sus datos; sin ella, la dirección.
import { useEffect, useRef, useState } from 'react'
import { esCaptura } from '../../../compartido/captura-juego'
import { textoDeVer } from '../../../compartido/plugins'
import type { CitadoAVista, Destino, VistaDeSitio } from '../../../compartido/puente'
import { usarEstado } from '../../estado'
import { Icono } from '../../ui/Icono'
import { MaquetaViva, urlDeMaqueta } from '../../ui/MaquetaViva'
import { SE_AGRANDA } from '../../ui/seAgranda'
import { useVisor } from '../../ui/Visor'
import { CosaImagen, FaltaCosa } from './Cosa'
import { LoQueSeDecide } from './SeDecide'

type Maqueta = CitadoAVista['maquetas'][number]

/** La base `maqueta://<id>/` del proyecto, pedida una vez por tarjeta. */
export function useBase(ruta: string, hace: boolean): string | null {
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

function Maquetas({ ruta, maquetas }: { ruta: string; maquetas: Maqueta[] }) {
  const base = useBase(
    ruta,
    maquetas.some((m) => !m.falta),
  )
  const [visor, ver] = useVisor()
  const tira = useRef<HTMLDivElement>(null)
  const abrirMaqueta = usarEstado((s) => s.abrirMaqueta)
  const vivas = maquetas.filter((m) => !m.falta)
  const agrandar = (i: number) =>
    base &&
    ver(
      vivas.map((m) => ({
        tipo: 'maqueta',
        nombre: m.nombre,
        url: urlDeMaqueta(base, m.archivo),
        abrirEnDiseno: () => abrirMaqueta(ruta, m.archivo),
      })),
      i,
      (ultima) => tira.current?.querySelectorAll<HTMLElement>('.captura.maqueta')[ultima]?.focus(),
    )
  const n = maquetas.length
  const que = maquetas.every((m) => esCaptura(m.archivo)) ? 'captura' : 'maqueta'
  return (
    <>
      <div className="cab-citado">
        <span className="que">{n === 1 ? `1 ${que}` : `${n} ${que}s`}</span>
        <span>de Diseño</span>
      </div>
      <div className="tira-capturas maquetas-citadas" ref={tira}>
        {maquetas.map((m) =>
          m.falta ? (
            <FaltaCosa key={m.archivo} nombre={m.nombre} ruta={`diseno/${m.archivo}`} />
          ) : (
            <div key={m.archivo} className="maqueta-citada">
              <button
                type="button"
                className="captura maqueta"
                data-maqueta={m.archivo}
                aria-label={`Agrandar la maqueta ${m.nombre}`}
                title={`diseno/${m.archivo}`}
                onClick={() => agrandar(vivas.indexOf(m))}
              >
                {base && (
                  <MaquetaViva url={urlDeMaqueta(base, m.archivo)} nombre={m.nombre} tocable={false} />
                )}
              </button>
              <span className="nombre-maqueta">{m.nombre}</span>
            </div>
          ),
        )}
      </div>
      {visor}
    </>
  )
}

export function Sitio({ url, sitio, nombre }: { url: string; sitio: string; nombre?: string | undefined }) {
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
        <span className="vista-titulo">{nombre ?? (ok ? ok.titulo : url)}</span>
        {ok?.descripcion && <span className="vista-descripcion">{ok.descripcion}</span>}
        <span className="vista-sitio">{sitio}</span>
      </div>
    </a>
  )
}

/** Las imágenes del proyecto que muestra (T-352, R-234), con su nombre; la que no está o está dañada lo dice (T-401). En
 * una pregunta de antes, una dañada no se cuenta ni se muestra, como siempre (D-491). */
function Capturas({ capturas: todas, deAntes }: { capturas: CitadoAVista['capturas']; deAntes: boolean }) {
  const [danadas, setDanadas] = useState<string[]>([])
  const capturas = todas.filter((c) => !danadas.includes(c.ruta))
  if (capturas.length === 0) return null
  return (
    <div>
      <div className="cab-citado">
        <span className="que">{capturas.length === 1 ? '1 imagen' : `${capturas.length} imágenes`}</span>
      </div>
      <div className="mirar-chat">
        {capturas.map((c) => (
          <CosaImagen
            key={c.ruta}
            c={c}
            clase=""
            alFallar={deAntes ? () => setDanadas((x) => [...x, c.ruta]) : undefined}
          />
        ))}
      </div>
    </div>
  )
}

/** Lo que cita de un plugin (T-369): su captura y el botón que lo abre ahí (lo atiende la tarjeta, `tocarPlugin`). */
export function DePlugin({ p }: { p: CitadoAVista['plugins'][number] }) {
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
  deAntes,
  abrirDoc,
}: {
  ruta: string
  citado: CitadoAVista
  deAntes: boolean
  abrirDoc: (d: Destino) => void
}) {
  const { maquetas, capturas, plugins, dibujos, sitios, secciones = [], faltan = [] } = citado
  const cuantas = [maquetas, capturas, plugins, dibujos, sitios, secciones, faltan].map((x) => x.length)
  if (cuantas.every((n) => n === 0)) return null
  return (
    <div className="citado-q">
      {maquetas.length > 0 && <Maquetas ruta={ruta} maquetas={maquetas} />}
      {plugins.map((p) => (
        <DePlugin key={`${p.carpeta}/${p.que}`} p={p} />
      ))}
      {capturas.length > 0 && <Capturas capturas={capturas} deAntes={deAntes} />}
      {faltan.map((f) => (
        <FaltaCosa key={f.cita} nombre={f.nombre} ruta={f.cita} que="No se encontró." />
      ))}
      {secciones.map((s) => (
        <LoQueSeDecide key={`${s.ruta}#${s.ancla}`} s={s} abrirDoc={abrirDoc} />
      ))}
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
        <Sitio key={s.url} {...s} />
      ))}
    </div>
  )
}
