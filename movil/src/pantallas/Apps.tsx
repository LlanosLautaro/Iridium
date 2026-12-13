// Apps (frente Android, T-236; `ux.md` › Apps): las apps de Android de tus proyectos, como una tienda propia por la
// Wi-Fi de la casa. Una fila por app con su ícono, su versión y lo que se puede hacer: Instalar, Actualizar (la PC
// tiene una más nueva que la instalada) o Abrir. Bajar e instalar es lo mismo que cuando Iridium se pone al día: se
// comprueba la huella y se abre el instalador de Android. Sin la PC, lo último visto con su hora y Reintentar.
import type { AppDeProyecto } from '@iridium/src/compartido/celular'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import type { FalloBajar } from '../actualizar'
import { type Instalada, queHacer, tamanoALaVista } from '../apps'
import { SinPc } from './SinPc'

/** Lo que pasa con una app mientras se baja o se instala. */
export type ProgresoApp =
  | { tipo: 'bajando'; porcentaje: number }
  | { tipo: 'lista' }
  | { tipo: 'permiso' }
  | { tipo: 'error'; motivo: FalloBajar; detalle?: string | undefined }

const MOTIVOS: Record<FalloBajar, string> = {
  'sin-pc': 'Se cortó la conexión con tu PC.',
  distinto: 'Llegó distinta de la que tiene tu PC, así que no se instaló.',
  'no-emparejado': 'Este celular ya no está emparejado con tu PC.',
  otro: 'Algo falló al bajarla.',
}

export function Apps({
  apps,
  instaladas,
  progreso,
  sinPc,
  cargando,
  alBajar,
  alInstalar,
  alAbrir,
  alReintentar,
}: {
  /** null mientras no llegó nada; `vieja` si la PC tiene un Iridium que todavía no ofrece apps. */
  apps: AppDeProyecto[] | null | 'vieja'
  instaladas: Record<string, Instalada>
  progreso: Record<string, ProgresoApp>
  sinPc: number | null
  cargando: boolean
  alBajar: (app: AppDeProyecto) => void
  alInstalar: (app: AppDeProyecto) => void
  alAbrir: (app: AppDeProyecto) => void
  alReintentar: () => void
}) {
  return (
    <div className="pantalla con-abajo">
      <header className="cab-cel">
        <h1>Apps</h1>
      </header>
      <div className="cuerpo-cel">
        {sinPc !== null && <SinPc hora={sinPc} ocupado={cargando} alReintentar={alReintentar} />}
        {apps === 'vieja' ? (
          <div className="recuadro vacio">
            <strong>Tu PC todavía no ofrece apps</strong>
            <span>Actualiza Iridium en tu PC: abajo a la izquierda, Actualizar.</span>
          </div>
        ) : apps === null ? (
          cargando && <p className="gris">Buscando tu PC…</p>
        ) : apps.length === 0 ? (
          <div className="recuadro vacio">
            <strong>Todavía no hay apps</strong>
            <span>
              Cuando un proyecto tuyo arme su app de Android, aparece aquí para instalarla y tenerla al día.
            </span>
          </div>
        ) : (
          <>
            {Object.values(progreso).some((p) => p.tipo === 'permiso') && (
              <div className="recuadro aviso" role="status">
                <Icono nombre="espera" />
                <div className="cuerpo-recuadro">
                  <strong>Falta un permiso para instalar</strong>
                  <span>
                    Android pide permitir que Iridium instale apps. Activa «Permitir de esta fuente» y vuelve:
                    la instalación sigue sola.
                  </span>
                </div>
              </div>
            )}
            <ul className="proyectos apps">
              {apps.map((a) => (
                <FilaApp
                  key={a.id}
                  app={a}
                  instalada={instaladas[a.paquete]}
                  progreso={progreso[a.id]}
                  alBajar={() => alBajar(a)}
                  alInstalar={() => alInstalar(a)}
                  alAbrir={() => alAbrir(a)}
                />
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}

function FilaApp({
  app,
  instalada,
  progreso,
  alBajar,
  alInstalar,
  alAbrir,
}: {
  app: AppDeProyecto
  instalada: Instalada | undefined
  progreso: ProgresoApp | undefined
  alBajar: () => void
  alInstalar: () => void
  alAbrir: () => void
}) {
  const que = queHacer(app, instalada)
  const linea =
    progreso?.tipo === 'bajando'
      ? `Bajándola de tu PC… ${progreso.porcentaje} %`
      : que === 'actualizar'
        ? `Tienes la ${instalada?.version ?? 'anterior'} · hay ${app.version}`
        : que === 'abrir'
          ? `${app.version} · al día`
          : `${app.version} · ${tamanoALaVista(app.bytes)}`
  const boton =
    progreso?.tipo === 'bajando' ? null : progreso?.tipo === 'lista' || progreso?.tipo === 'permiso' ? (
      <button type="button" className="boton principal chico" onClick={alInstalar}>
        Instalar
      </button>
    ) : que === 'abrir' ? (
      <button type="button" className="boton secundario chico" onClick={alAbrir}>
        Abrir
      </button>
    ) : (
      <button type="button" className="boton principal chico" onClick={alBajar}>
        {progreso?.tipo === 'error' ? 'Reintentar' : que === 'actualizar' ? 'Actualizar' : 'Instalar'}
      </button>
    )
  return (
    <li>
      <div className="proy app-fila">
        <span className="logo">{app.icono ? <img src={app.icono} alt="" /> : app.inicial}</span>
        <span className="cuerpo-p">
          <span className="nombre">{app.nombre}</span>
          <span className="linea">{linea}</span>
          {progreso?.tipo === 'error' && (
            <span className="senal rojo">
              <Icono nombre="error" />
              <span>{MOTIVOS[progreso.motivo]}</span>
            </span>
          )}
        </span>
        {progreso?.tipo === 'bajando' ? <Icono nombre="sync" gira /> : boton}
      </div>
    </li>
  )
}
