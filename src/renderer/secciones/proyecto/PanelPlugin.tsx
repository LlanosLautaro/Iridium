// El panel de un plugin prendido (frente Plugins, PG-I1 y PG-I2; `modulos/plugins/ux.md` › El panel de un plugin): la
// cabecera con su nombre y sus botones (el primero, el principal) y, debajo, lo que muestra su código con las piezas de
// Iridium (título, texto, estado, número, lista con acciones por fila, botón, hace y bloque), dibujadas como texto. Un
// plugin sin código muestra la lista de sus botones como en Scripts (W-16). Un comando corre en la consola de abajo.
// Con `"vista": "propia"` (D-268), debajo de la cabecera va su propia página, en un `<webview>` que el anfitrión adopta.
import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { fechaExacta, fechaRelativa } from '../../../compartido/fechas'
import type { ConfirmarPlugin, PanelPluginVista, Pide, PluginVista } from '../../../compartido/plugins'
import { textoArreglo } from '../../../compartido/plugins'

import {
  type AccionPieza,
  type EstadoPieza,
  type FilaPieza,
  numeroConPuntos,
  type Pieza,
} from '../../../compartido/plugins-piezas'
import type { ResultadoScript } from '../../../compartido/puente'
import { usarEstado } from '../../estado'
import { Cabecera } from '../../ui/Cabecera'
import { Icono, type NombreIcono } from '../../ui/Icono'
import { usarPlugins, usePanelPlugin, usePlugins, useVerEnPlugin } from './plugins'

/** Cuánto queda a la vista que algo corrió bien (un error queda hasta volver a tocarlo). */
const AVISO_MS = 8000
/** «Cargando…» recién después de medio segundo (`ux.md` › Estados › Cargando). */
const CARGANDO_MS = 500

type Corrida = { id: string; estado: 'corriendo' | ResultadoScript }
type BotonPide = Pide['botones'][number]

function useCorridas(ruta: string, carpeta: string) {
  const [ultima, setUltima] = useState<Corrida | null>(null)
  useEffect(() => {
    if (!ultima || ultima.estado === 'corriendo' || ultima.estado.tipo === 'error') return
    const t = setTimeout(() => setUltima(null), AVISO_MS)
    return () => clearTimeout(t)
  }, [ultima])
  const correr = async (id: string) => {
    setUltima({ id, estado: 'corriendo' })
    try {
      setUltima({ id, estado: await window.iridium.botonPlugin(ruta, carpeta, id) })
    } catch (e) {
      setUltima({ id, estado: { tipo: 'error', mensaje: e instanceof Error ? e.message : String(e) } })
    }
  }
  return { ultima, correr }
}

/** Un botón de la ficha, en la cabecera o como pieza. */
function BotonFicha({
  b,
  principal,
  corriendo,
  correr,
}: {
  b: BotonPide
  principal: boolean
  corriendo: boolean
  correr: (id: string) => void
}) {
  return (
    <button
      type="button"
      className={`boton ${principal ? 'principal' : 'secundario'} chico`}
      disabled={corriendo}
      title={b.tipo === 'comando' ? `Corre «${b.valor}»` : `Abre ${b.valor}`}
      data-boton={b.id}
      onClick={() => correr(b.id)}
    >
      <Icono nombre={b.tipo === 'comando' ? 'play' : 'abrir'} />
      {corriendo ? 'Corriendo…' : b.texto}
    </button>
  )
}

/** Cómo se ve un estado de pieza: la señal de Iridium con su ícono. */
const SENAL: Record<EstadoPieza, { clase: string; icono: NombreIcono; nombre: string }> = {
  bien: { clase: 'senal verde', icono: 'check', nombre: 'Bien' },
  falla: { clase: 'senal rojo', icono: 'error', nombre: 'Falla' },
  corriendo: { clase: 'senal ambar', icono: 'espera', nombre: 'Corriendo' },
  'sin-datos': { clase: 'senal', icono: 'circulo', nombre: 'Sin datos' },
}

/** Sin texto (la señal de una fila), el ícono dice el estado al lector de pantalla: el color solo no lo dice. */
function Senal({ estado, texto }: { estado: EstadoPieza; texto?: string }) {
  const s = SENAL[estado]
  return (
    <span className={s.clase} data-estado={estado}>
      {texto ? <Icono nombre={s.icono} /> : <Icono nombre={s.icono} etiqueta={s.nombre} />}
      {texto}
    </span>
  )
}

/** «hace 5 min», al día solo. */
function Hace({ fecha }: { fecha: number }) {
  const [ahora, setAhora] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 30_000)
    return () => clearInterval(t)
  }, [])
  return (
    <span className="cuenta hace-plugin" title={fechaExacta(fecha)}>
      {fechaRelativa(fecha, ahora)}
    </span>
  )
}

interface Contexto {
  ruta: string
  carpeta: string
  botones: BotonPide[]
  corriendo: string | null
  correr: (id: string) => void
  haciendo: PanelPluginVista['haciendo']
  /** `desde`: el botón tocado, donde vuelve el foco al cerrar el cuadro. */
  pedirAccion: (fila: FilaPieza, a: AccionPieza, desde: HTMLElement) => void
}

function FilaDePlugin({ f, c }: { f: FilaPieza; c: Contexto }) {
  const abrirArchivo = usarEstado((s) => s.abrirArchivo)
  const haciendo = f.id !== undefined && c.haciendo?.fila === f.id ? c.haciendo : null
  return (
    <div className="fila con-detalle" data-fila={f.id} data-ref={f.id}>
      {f.estado && <Senal estado={f.estado} />}
      <span className="principal-fila">
        {f.abrir ? (
          <button
            type="button"
            className="abre-fila titulo-fila"
            title={`Abrir ${f.abrir} en Archivos`}
            onClick={() => abrirArchivo(c.ruta, (f.abrir ?? '').replaceAll('\\', '/'))}
          >
            {f.texto}
          </button>
        ) : (
          <span className="titulo-fila">{f.texto}</span>
        )}
        {f.detalle && (
          <span className="detalle" title={f.detalle}>
            {f.detalle}
          </span>
        )}
      </span>
      {haciendo ? (
        <span className="senal ambar" role="status">
          <Icono nombre="espera" />
          {haciendo.texto}…
        </span>
      ) : (
        f.acciones &&
        f.acciones.length > 0 && (
          <span className="acciones siempre">
            {f.acciones.map((a) => (
              <button
                key={a.id}
                type="button"
                className="boton sin-fondo chico"
                disabled={c.haciendo !== null}
                data-accion={a.id}
                aria-label={`${a.texto} ${f.texto}`}
                onClick={(e) => c.pedirAccion(f, a, e.currentTarget)}
              >
                {a.texto}
              </button>
            ))}
          </span>
        )
      )}
    </div>
  )
}

function Piezas({ piezas, c }: { piezas: readonly Pieza[]; c: Contexto }) {
  return (
    <>
      {piezas.map((p, i) => (
        // Las piezas no tienen id propio: su lugar es su identidad.
        // biome-ignore lint/suspicious/noArrayIndexKey: el plugin manda la lista entera cada vez.
        <PiezaDePlugin key={i} p={p} c={c} />
      ))}
    </>
  )
}

function PiezaDePlugin({ p, c }: { p: Pieza; c: Contexto }) {
  switch (p.tipo) {
    case 'titulo':
      return <h3 className="bloque-titulo">{p.texto}</h3>
    case 'texto':
      return <p className="texto-plugin">{p.texto}</p>
    case 'estado':
      return (
        <div>
          <Senal estado={p.estado} texto={p.texto} />
        </div>
      )
    case 'numero':
      return (
        <div className="numero-plugin">
          <b className="valor">{numeroConPuntos(p.valor)}</b>
          {p.estado ? <Senal estado={p.estado} texto={p.texto} /> : <span>{p.texto}</span>}
        </div>
      )
    case 'lista':
      return (
        <div className="filas con-lineas lista-plugin">
          {p.filas.map((f, i) => (
            <FilaDePlugin key={f.id ?? `n${i}`} f={f} c={c} />
          ))}
          {p.mas > 0 && <span className="expl">y {numeroConPuntos(p.mas)} más</span>}
        </div>
      )
    case 'boton': {
      const b = c.botones.find((x) => x.id === p.boton)
      if (!b) return null
      return (
        <div>
          <BotonFicha b={b} principal={false} corriendo={c.corriendo === b.id} correr={c.correr} />
        </div>
      )
    }
    case 'hace':
      return <Hace fecha={p.fecha} />
    case 'bloque':
      return (
        <div className="bloque">
          {p.titulo && <h3 className="bloque-titulo">{p.titulo}</h3>}
          <Piezas piezas={p.piezas} c={c} />
        </div>
      )
    case 'error':
      return (
        <div className="senal rojo" role="note">
          <Icono nombre="error" />
          {p.texto}
        </div>
      )
  }
}

/**
 * El cuadro de confirmación de Iridium: el de una acción peligrosa de una fila («¿Desinstalar Gamma?») y el de
 * `$.confirmar` (D-268). Empieza en Cancelar; Tab no sale de él; Esc lo cierra.
 */
function Confirmar({
  titulo,
  detalle,
  boton,
  peligro,
  cerrar,
  hacer,
}: {
  titulo: string
  detalle: string
  boton: string
  peligro: boolean
  cerrar: () => void
  hacer: () => void
}) {
  const id = useId()
  const cancelar = useRef<HTMLButtonElement>(null)
  const hacerRef = useRef<HTMLButtonElement>(null)
  useEffect(() => cancelar.current?.focus(), [])
  useEffect(() => {
    // Esc cierra; Tab no sale del cuadro (son dos botones: va del uno al otro).
    const alTeclado = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        cerrar()
        return
      }
      if (e.key !== 'Tab') return
      e.preventDefault()
      const otro = document.activeElement === cancelar.current ? hacerRef.current : cancelar.current
      otro?.focus()
    }
    window.addEventListener('keydown', alTeclado)
    return () => window.removeEventListener('keydown', alTeclado)
  }, [cerrar])
  // En el cuerpo de la página: dentro de la sección quedaría debajo de los avisos.
  return createPortal(
    <div className="velo capa-cuadro">
      <div
        className="cuadro"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={`${id}-t`}
        aria-describedby={`${id}-d`}
      >
        <h2 id={`${id}-t`}>{titulo}</h2>
        <p id={`${id}-d`}>{detalle}</p>
        <div className="pie">
          <button ref={cancelar} type="button" className="boton sin-fondo" onClick={cerrar}>
            Cancelar
          </button>
          <button
            ref={hacerRef}
            type="button"
            className={`boton principal${peligro ? ' peligroso' : ''}`}
            onClick={hacer}
          >
            {boton}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

/** La línea de error de un plugin con código: qué pasó, Reintentar y Pedir arreglo (`ux.md` › Estados › Error). */
function ErrorDelPlugin({
  error,
  reintentar,
  pedirArreglo,
}: {
  error: string
  reintentar: () => void
  pedirArreglo: () => void
}) {
  return (
    <div className="recuadro error error-plugin" role="alert">
      <Icono nombre="error" />
      <div className="cuerpo-recuadro">{error}</div>
      <div className="acciones siempre">
        <button type="button" className="boton sin-fondo chico" onClick={reintentar}>
          Reintentar
        </button>
        <button type="button" className="boton sin-fondo chico" onClick={pedirArreglo}>
          Pedir arreglo
        </button>
      </div>
    </div>
  )
}

/** El pedido de arreglo de un plugin que falló, citado en la conversación del proyecto (D-196). */
function usePedirArreglo(ruta: string, p: PluginVista, error: string | null): () => void {
  const citar = usarEstado((s) => s.citar)
  return () =>
    citar(ruta, {
      clave: `plugin:${p.carpeta}`,
      tipo: 'Arreglar',
      nombre: `Plugin ${p.nombre}`,
      texto: textoArreglo({ ...p, estado: 'prendido', motivo: error }),
    })
}

/**
 * La vista propia de un plugin (D-268, `ux.md` › La vista propia): su página en un `<webview>` a todo el lugar de la
 * sección. El proceso principal da la partición y la dirección y adopta el `webview` como la página del plugin. Se
 * vuelve a montar con Reintentar o cuando el anfitrión la cerró (se recargó su código).
 */
function VistaPropia({ ruta, p }: { ruta: string; p: PluginVista }) {
  const panel = usePanelPlugin(ruta, p.carpeta, true)
  const montaje = usarPlugins((s) => s.montajes[`${ruta}|${p.carpeta}`] ?? 0)
  const [propio, setPropio] = useState(0)
  const [vista, setVista] = useState<{ particion: string; src: string } | null>(null)
  const [lista, setLista] = useState(false)
  const [verCargando, setVerCargando] = useState(false)
  const web = useRef<HTMLElement>(null)
  const pedirArreglo = usePedirArreglo(ruta, p, panel.error)
  // biome-ignore lint/correctness/useExhaustiveDependencies: `montaje`, `propio` y la huella piden montarla de nuevo.
  useEffect(() => {
    let vigente = true
    setVista(null)
    setLista(false)
    void window.iridium.vistaPlugin(ruta, p.carpeta).then((v) => {
      if (vigente) setVista(v)
    })
    return () => {
      vigente = false
    }
  }, [ruta, p.carpeta, p.huella, montaje, propio])
  // biome-ignore lint/correctness/useExhaustiveDependencies: con otra `vista` es otro `webview` (otro elemento).
  useEffect(() => {
    const w = web.current
    if (!w) return
    const listo = () => setLista(true)
    w.addEventListener('did-finish-load', listo)
    return () => w.removeEventListener('did-finish-load', listo)
  }, [vista])
  useVerEnPlugin(ruta, p.carpeta, lista)
  useEffect(() => {
    if (lista) {
      setVerCargando(false)
      return
    }
    const t = setTimeout(() => setVerCargando(true), CARGANDO_MS)
    return () => clearTimeout(t)
  }, [lista])
  return (
    <>
      {panel.error && (
        <ErrorDelPlugin
          error={panel.error}
          reintentar={() =>
            void window.iridium.reintentarPlugin(ruta, p.carpeta).then(() => setPropio((n) => n + 1))
          }
          pedirArreglo={pedirArreglo}
        />
      )}
      <div className={`lugar-vista-plugin${panel.error ? ' atenuado' : ''}`}>
        {!lista && verCargando && (
          <span className="expl cargando-vista-plugin" role="status">
            Cargando…
          </span>
        )}
        {vista && (
          <webview
            key={`${vista.particion}|${montaje}|${propio}`}
            ref={web}
            partition={vista.particion}
            src={vista.src}
            className={`vista-plugin-web${lista ? '' : ' cargando'}`}
            aria-label={p.nombre}
          />
        )}
      </div>
    </>
  )
}

/** Lo que piden los plugins con `$.confirmar` (D-268): el cuadro de Iridium, de a uno; lo monta el marco. */
export function ConfirmacionesDePlugins() {
  const c: ConfirmarPlugin | undefined = usarPlugins((s) => s.confirmaciones[0])
  const responder = usarPlugins((s) => s.responderConfirmar)
  if (!c) return null
  return (
    <Confirmar
      key={c.id}
      titulo={c.texto}
      detalle={
        c.detalle ??
        (c.peligro
          ? `Lo hace el plugin ${c.nombre} al confirmar; puede no tener vuelta atrás.`
          : `Lo pide el plugin ${c.nombre}.`)
      }
      boton={c.boton}
      peligro={c.peligro}
      cerrar={() => responder(c.id, false)}
      hacer={() => responder(c.id, true)}
    />
  )
}

/** Lo que muestra el código del plugin, con su línea de error, «Cargando…» y el cuadro de las acciones peligrosas. */
function Contenido({
  ruta,
  p,
  correr,
  corriendo,
}: {
  ruta: string
  p: PluginVista
  correr: (id: string) => void
  corriendo: string | null
}) {
  const panel = usePanelPlugin(ruta, p.carpeta, true)
  useVerEnPlugin(ruta, p.carpeta, true)
  const pedirArreglo = usePedirArreglo(ruta, p, panel.error)
  const [confirmando, setConfirmando] = useState<{
    fila: FilaPieza
    accion: AccionPieza
    desde: HTMLElement
  } | null>(null)
  /** Al cerrar el cuadro, el foco vuelve a la acción tocada (si mientras tanto la fila cambió y ya no está, el foco queda donde estaba). */
  const cerrarCuadro = () => {
    const desde = confirmando?.desde
    setConfirmando(null)
    requestAnimationFrame(() => {
      if (desde?.isConnected && !(desde as HTMLButtonElement).disabled) desde.focus()
    })
  }
  const [errorAccion, setErrorAccion] = useState<string | null>(null)
  const [verCargando, setVerCargando] = useState(false)
  useEffect(() => {
    if (!panel.cargando) {
      setVerCargando(false)
      return
    }
    const t = setTimeout(() => setVerCargando(true), CARGANDO_MS)
    return () => clearTimeout(t)
  }, [panel.cargando])
  const hacer = async (fila: FilaPieza, a: AccionPieza) => {
    setConfirmando(null)
    setErrorAccion(null)
    if (!fila.id) return
    const r = await window.iridium.accionPlugin(ruta, p.carpeta, a.id, fila.id)
    if (r.tipo === 'error') setErrorAccion(`${a.texto} ${fila.texto}: ${r.mensaje}`)
  }
  const c: Contexto = {
    ruta,
    carpeta: p.carpeta,
    botones: p.pide?.botones ?? [],
    corriendo,
    correr,
    haciendo: panel.haciendo,
    pedirAccion: (fila, a, desde) => {
      if (a.peligro) setConfirmando({ fila, accion: a, desde })
      else void hacer(fila, a)
    },
  }
  return (
    <>
      {panel.error && (
        <ErrorDelPlugin
          error={panel.error}
          reintentar={() => void window.iridium.reintentarPlugin(ruta, p.carpeta)}
          pedirArreglo={pedirArreglo}
        />
      )}
      {errorAccion && (
        <div className="recuadro error" role="alert">
          <Icono nombre="error" />
          <div className="cuerpo-recuadro">{errorAccion}</div>
        </div>
      )}
      {panel.piezas ? (
        <div className={`piezas-plugin${panel.error ? ' atenuado' : ''}`}>
          <Piezas piezas={panel.piezas} c={c} />
        </div>
      ) : verCargando ? (
        <span className="expl" role="status">
          Cargando…
        </span>
      ) : (
        !panel.cargando && !panel.error && <span className="expl">{p.nombre} todavía no mostró nada.</span>
      )}
      {confirmando && (
        <Confirmar
          titulo={`¿${confirmando.accion.texto} ${confirmando.fila.texto}?`}
          detalle={`${confirmando.fila.detalle ? `${confirmando.fila.detalle}. ` : ''}Lo hace el plugin al confirmar; puede no tener vuelta atrás.`}
          boton={confirmando.accion.texto}
          peligro
          cerrar={cerrarCuadro}
          hacer={() => {
            cerrarCuadro()
            void hacer(confirmando.fila, confirmando.accion)
          }}
        />
      )}
    </>
  )
}

/** La lista de botones de un plugin sin código, como en Scripts (W-16). */
function ListaDeBotones({
  botones,
  ultima,
  correr,
}: {
  botones: BotonPide[]
  ultima: Corrida | null
  correr: (id: string) => void
}) {
  return (
    <div className="filas con-lineas">
      {botones.map((b) => {
        const corrida = ultima?.id === b.id ? ultima.estado : null
        const abrir = b.tipo === 'abrir'
        const que = abrir ? `Abre ${b.valor}` : `Corre «${b.valor}» en la consola de abajo`
        const error = corrida !== null && corrida !== 'corriendo' && corrida.tipo === 'error' ? corrida : null
        return (
          <div key={b.id} className="fila con-detalle" data-boton={b.id}>
            <button
              type="button"
              className="boton solo-icono ejecutar"
              disabled={corrida === 'corriendo'}
              title={que}
              aria-label={`${abrir ? 'Abrir' : 'Ejecutar'} «${b.texto}»`}
              onClick={() => correr(b.id)}
            >
              <Icono nombre={abrir ? 'abrir' : 'play'} />
            </button>
            <span className="principal-fila">
              <span className="titulo-fila">{b.texto}</span>
              <span className="detalle" title={b.valor}>
                {b.valor}
              </span>
            </span>
            {corrida === 'corriendo' && <span className="senal">{abrir ? 'Abriendo…' : 'Ejecutando…'}</span>}
            {corrida !== null && corrida !== 'corriendo' && corrida.tipo === 'ok' && (
              <span className="senal verde" role="status">
                <Icono nombre="check" />
                {corrida.mensaje.replace(/\.$/, '')}
              </span>
            )}
            {error && (
              <span className="senal rojo" role="alert" title={error.mensaje}>
                <Icono nombre="error" />
                {error.mensaje}
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}

/**
 * Comentar (D-387): prende el F8 de la Revisión sobre este plugin. En su vista propia dice si está prendido; en un panel
 * de piezas lo prende en la ventana de Iridium, que muestra su propio aviso.
 */
function Comentar({ ruta, p }: { ruta: string; p: PluginVista }) {
  const propia = p.vista === 'propia'
  const [comentando, setComentando] = useState(false)
  useEffect(
    () =>
      window.iridium.alComentarPlugin((c) => {
        if (c.ruta === ruta && c.carpeta === p.carpeta) setComentando(c.comentando)
      }),
    [ruta, p.carpeta],
  )
  return (
    <button
      type="button"
      className="boton sin-fondo chico"
      aria-pressed={propia ? comentando : undefined}
      title="Señala algo de este plugin y dile a la IA qué cambiar (F8)"
      onClick={() => window.iridium.comentarPlugin(ruta, p.carpeta)}
    >
      <Icono nombre="revision" />
      {comentando ? 'Comentando' : 'Comentar'}
    </button>
  )
}

/** Se abrió desde lo que nombró la IA y no se pudo mostrar justo eso (T-369): qué pasó, hasta cerrarlo. */
function NoSePudoVer({ ruta, p }: { ruta: string; p: PluginVista }) {
  const clave = `${ruta}|${p.carpeta}`
  const que = usarPlugins((s) => s.sinVer[clave])
  const poner = usarPlugins((s) => s.ponerSinVer)
  if (!que) return null
  return (
    <div className="recuadro aviso" role="status">
      <Icono nombre="info" />
      <div className="cuerpo-recuadro">
        {que.motivo === 'no-sabe'
          ? `${p.nombre} todavía no sabe abrirse justo en «${que.nombre}»: búscalo aquí.`
          : `«${que.nombre}» no está en ${p.nombre}: puede que se haya borrado o que haya cambiado de nombre.`}
      </div>
      <button type="button" className="boton sin-fondo chico" onClick={() => poner(clave, null)}>
        Entendido
      </button>
    </div>
  )
}

export function PanelPlugin({ ruta, carpeta }: { ruta: string; carpeta: string }) {
  const p = usePlugins(ruta).find((x) => x.carpeta === carpeta)
  const { ultima, correr } = useCorridas(ruta, carpeta)
  // Uno sin código no recibe nada: se pide acá y contesta que no sabe.
  useVerEnPlugin(ruta, carpeta, p !== undefined && !p.conCodigo)
  if (!p?.pide) return null
  const botones = p.pide.botones
  const corriendo = ultima?.estado === 'corriendo' ? ultima.id : null
  const errorBoton =
    p.conCodigo && ultima && ultima.estado !== 'corriendo' && ultima.estado.tipo === 'error'
      ? ultima.estado.mensaje
      : null
  // Con código, el panel cambia solo al terminar un botón: el lector de pantalla lo oye acá (la vista ya lo muestra).
  const terminoBoton =
    p.conCodigo && ultima && ultima.estado !== 'corriendo' && ultima.estado.tipo === 'ok'
      ? botones.find((b) => b.id === ultima.id)
      : undefined
  return (
    <>
      <Cabecera
        titulo={p.nombre}
        icono={<Icono nombre={p.icono as NombreIcono} />}
        sub={p.descripcion ?? undefined}
        acciones={
          (p.conCodigo || botones.length > 0) && (
            <>
              {p.conCodigo && <Comentar ruta={ruta} p={p} />}
              {(p.conCodigo ? botones : botones.slice(0, 1)).map((b, i) => (
                <BotonFicha
                  key={b.id}
                  b={b}
                  principal={i === 0}
                  corriendo={corriendo === b.id}
                  correr={(id) => void correr(id)}
                />
              ))}
            </>
          )
        }
        vacia={
          !p.conCodigo && botones.length === 0 ? (
            <>{p.nombre} todavía no mostró nada ni tiene botones.</>
          ) : undefined
        }
      />
      {p.conCodigo && p.vista === 'propia' ? (
        <div className="vista-plugin" data-plugin={carpeta}>
          <span className="solo-lector" role="status">
            {terminoBoton ? `Terminó «${terminoBoton.texto}».` : ''}
          </span>
          {errorBoton && (
            <div className="recuadro error" role="alert">
              <Icono nombre="error" />
              <div className="cuerpo-recuadro">{errorBoton}</div>
            </div>
          )}
          <NoSePudoVer ruta={ruta} p={p} />
          <VistaPropia ruta={ruta} p={p} />
        </div>
      ) : (
        <div className="scripts panel-plugin" data-plugin={carpeta}>
          <div className="scripts-col">
            <span className="solo-lector" role="status">
              {terminoBoton ? `Terminó «${terminoBoton.texto}»; el panel está al día.` : ''}
            </span>
            {errorBoton && (
              <div className="recuadro error" role="alert">
                <Icono nombre="error" />
                <div className="cuerpo-recuadro">{errorBoton}</div>
              </div>
            )}
            <NoSePudoVer ruta={ruta} p={p} />
            {p.conCodigo ? (
              <Contenido ruta={ruta} p={p} correr={(id) => void correr(id)} corriendo={corriendo} />
            ) : (
              botones.length > 0 && (
                <ListaDeBotones botones={botones} ultima={ultima} correr={(id) => void correr(id)} />
              )
            )}
          </div>
        </div>
      )}
    </>
  )
}
