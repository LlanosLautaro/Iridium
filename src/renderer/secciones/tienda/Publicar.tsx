// Publicar y Sacar de la Tienda (T-182, D-295, D-312; `modulos/tienda/ux.md` › En la tienda, La vista previa de Publicar
// y Sacar de la tienda; maqueta `tienda-publicar.html`): el bloque «En la tienda» de Ajustes › Este proyecto, la ventana
// de la vista previa (lo que sale a la izquierda, la ficha tal como se ve a la derecha y el repaso abajo, que frena sin
// «publicar igual») y el cuadro para sacar una app. Publicar y Sacar son siempre el botón del usuario; el proceso
// principal vuelve a comprobar que nada frene.
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { create } from 'zustand'
import {
  type CapturaElegida,
  type DatosFichaTienda,
  diaEnPalabras,
  type EnLaTienda,
  frenaElRepaso,
  LARGOS_FICHA,
  type LineaDelRepaso,
  MAX_CAPTURAS,
  type MaquetaParaTienda,
  type ParteDelRepaso,
  pedidoParaPreparar,
  pedidoParaSacar,
  tamanoEnPalabras,
  type VistaPublicar,
} from '../../../compartido/tienda'
import { usarEstado } from '../../estado'
import { Ajuste } from '../../marco/ajustes/Ajuste'
import { Icono } from '../../ui/Icono'
import { Menu } from '../../ui/Menu'
import { usarInstalar } from './instalar'
import { FichaApp, IconoDeDatos } from './Tienda'

const motivoDe = (e: unknown) =>
  e instanceof Error
    ? e.message.replace(/^Error invoking remote method '[^']+': (?:Error: )?/, '')
    : String(e)

/** El proyecto cuya vista previa de Publicar se pidió abrir desde la Tienda (Poner al día desde el `…` de la ficha). */
const usarPedidoPublicar = create<{ ruta: string | null }>(() => ({ ruta: null }))

/** Poner al día desde la Tienda: abre el proyecto, Ajustes › Este proyecto y su vista previa (`ux.md` › Puntos de entrada). */
export function ponerAlDia(ruta: string): void {
  usarPedidoPublicar.setState({ ruta })
  const e = usarEstado.getState()
  e.abrirProyecto(ruta)
  e.abrirAjustes('proyecto')
}

/** Un aviso de la Tienda (W-4) sin Abrir: «Alfa está en la tienda». */
function avisar(id: string, nombre: string, titulo: string): void {
  usarInstalar.setState({ aviso: { id, nombre, titulo, detalle: null, error: false, sinAbrir: true } })
}

/** Esc cierra lo de arriba de todo (antes que Ajustes, que está debajo). */
function useEscape(cerrar: () => void, activo: boolean): void {
  useEffect(() => {
    if (!activo) return
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      e.preventDefault()
      cerrar()
    }
    window.addEventListener('keydown', tecla, true)
    return () => window.removeEventListener('keydown', tecla, true)
  }, [cerrar, activo])
}

/** «¿Sacar Alfa de la tienda?» (PZ-8, el botón en rojo). El foco empieza en Cancelar. */
export function CuadroSacar({
  id,
  nombre,
  cerrar,
  listo,
  aPrivada = false,
}: {
  id: string
  nombre: string
  cerrar: () => void
  listo: () => void
  /** Volver a privada (D-338): la misma acción, con sus palabras. */
  aPrivada?: boolean
}) {
  const [haciendo, setHaciendo] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const cancelar = useRef<HTMLButtonElement>(null)
  useEffect(() => cancelar.current?.focus(), [])
  useEscape(cerrar, !haciendo)
  const sacar = async () => {
    setHaciendo(true)
    setError(null)
    try {
      const r = await window.iridium.sacarTienda(id)
      if (r.tipo === 'ok') {
        avisar(id, nombre, aPrivada ? `${nombre} volvió a ser privada` : `${nombre} ya no está en la tienda`)
        listo()
      } else setError(r.motivo)
    } catch (e) {
      setError(motivoDe(e))
    } finally {
      setHaciendo(false)
    }
  }
  return createPortal(
    <div className="velo capa-cuadro">
      <div
        className="cuadro"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="sacar-tienda-t"
        aria-describedby="sacar-tienda-d"
      >
        <h2 id="sacar-tienda-t">
          {aPrivada ? `¿Volver ${nombre} a privada?` : `¿Sacar ${nombre} de la tienda?`}
        </h2>
        <p id="sacar-tienda-d">
          {aPrivada
            ? 'Deja de verse en todas las Iridium en unos minutos y su APK se borra del repo de instaladores. Quien ya la instaló la conserva, pero deja de ponerse al día. En esta PC y tu celular sigue como antes.'
            : 'Deja de verse en todas las Iridium en unos minutos. Quien ya la instaló la conserva; sus versiones siguen en su repo.'}
        </p>
        {error && (
          <div className="recuadro error" role="alert">
            <Icono nombre="error" />
            <div className="cuerpo-recuadro">{error}</div>
          </div>
        )}
        <div className="pie">
          <button
            ref={cancelar}
            type="button"
            className="boton sin-fondo"
            disabled={haciendo}
            onClick={cerrar}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="boton principal peligroso"
            disabled={haciendo}
            onClick={() => void sacar()}
          >
            {haciendo ? (aPrivada ? 'Volviendo…' : 'Sacando…') : aPrivada ? 'Volver a privada' : 'Sacar'}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

/** El bloque «En la tienda» de Ajustes › Este proyecto: solo para el dueño del catálogo y en apps de escritorio. */
export function EnLaTiendaAjuste() {
  const ruta = usarEstado((s) => s.proyectoAbierto)
  const citar = usarEstado((s) => s.citar)
  const cerrarAjustes = usarEstado((s) => s.cerrarAjustes)
  const [estado, setEstado] = useState<EnLaTienda | null>(null)
  const [publicando, setPublicando] = useState(false)
  const [sacando, setSacando] = useState(false)
  const leer = useCallback(() => {
    if (!ruta || !window.iridium?.enLaTienda) return
    window.iridium
      .enLaTienda(ruta)
      .then(setEstado)
      .catch(() => setEstado({ tipo: 'no' }))
  }, [ruta])
  useEffect(leer, [leer])
  // Pedida desde la Tienda: la vista previa se abre sola cuando el bloque ya sabe que se puede publicar.
  const pedido = usarPedidoPublicar((x) => x.ruta)
  useEffect(() => {
    if (!pedido || pedido !== ruta || !estado) return
    usarPedidoPublicar.setState({ ruta: null })
    if (estado.tipo !== 'no' && estado.tipo !== 'sin-versiones') setPublicando(true)
  }, [pedido, ruta, estado])
  if (!ruta || !estado || estado.tipo === 'no') return null
  if (estado.tipo === 'sin-versiones')
    return (
      <Ajuste
        titulo="En la tienda"
        detalle={`Para estar en la tienda, ${estado.nombre} tiene que publicar sus versiones en un repo público (como Iridium). Su IA lo puede preparar.`}
        clase="en-la-tienda"
      >
        <button
          type="button"
          className="boton secundario"
          onClick={() => {
            citar(ruta, {
              clave: 'tienda:preparar',
              tipo: 'Preparar',
              nombre: 'Publicar sus versiones',
              texto: pedidoParaPreparar(estado.nombre),
            })
            cerrarAjustes()
          }}
        >
          Pedir a la IA que lo prepare
        </button>
      </Ajuste>
    )
  const nombre = estado.nombre
  return (
    <>
      {estado.tipo === 'android-privada' ? (
        <Ajuste
          titulo="En la tienda"
          detalle={`Privada: ${nombre} ${estado.version} está solo en esta PC y tu celular`}
          clase="en-la-tienda"
        >
          <button type="button" className="boton secundario" onClick={() => setPublicando(true)}>
            Hacer pública
          </button>
        </Ajuste>
      ) : estado.tipo === 'android-publica' ? (
        <Ajuste
          titulo="En la tienda"
          detalle={`Pública desde el ${diaEnPalabras(estado.publicadaEl, new Date())} · versión ${estado.version}${estado.armaste ? ` · armaste la ${estado.armaste}` : ''}`}
          clase="en-la-tienda"
        >
          <span className="acciones-en-tienda">
            <button type="button" className="boton secundario" onClick={() => setPublicando(true)}>
              Poner al día
            </button>
            <button type="button" className="boton sin-fondo" onClick={() => setSacando(true)}>
              Volver a privada
            </button>
          </span>
        </Ajuste>
      ) : estado.tipo === 'sin-publicar' ? (
        <Ajuste
          titulo="En la tienda"
          detalle={`Que otras personas con Iridium vean ${nombre} y la instalen`}
          clase="en-la-tienda"
        >
          <button type="button" className="boton secundario" onClick={() => setPublicando(true)}>
            Publicar en la tienda
          </button>
        </Ajuste>
      ) : (
        <Ajuste
          titulo="En la tienda"
          detalle={`Publicada el ${diaEnPalabras(estado.publicadaEl, new Date())} · la ven todas las Iridium`}
          clase="en-la-tienda"
        >
          <span className="acciones-en-tienda">
            <button type="button" className="boton secundario" onClick={() => setPublicando(true)}>
              Poner al día
            </button>
            <button type="button" className="boton sin-fondo" onClick={() => setSacando(true)}>
              Sacar de la tienda
            </button>
          </span>
        </Ajuste>
      )}
      {publicando && (
        <VentanaPublicar
          ruta={ruta}
          cerrar={() => setPublicando(false)}
          publicada={() => {
            setPublicando(false)
            leer()
          }}
        />
      )}
      {sacando && (estado.tipo === 'publicada' || estado.tipo === 'android-publica') && (
        <CuadroSacar
          id={estado.id}
          nombre={nombre}
          aPrivada={estado.tipo === 'android-publica'}
          cerrar={() => setSacando(false)}
          listo={() => {
            setSacando(false)
            leer()
          }}
        />
      )}
    </>
  )
}

/** «Se crea el repo público iridium-tienda en tu GitHub», o los dos (el catálogo y el de instaladores, D-338). */
function reposNuevos(catalogo: string | null, instaladores: string | null): string {
  if (catalogo && instaladores)
    return `Se crean los repos públicos ${catalogo} y ${instaladores} en tu GitHub`
  return `Se crea el repo público ${catalogo ?? instaladores} en tu GitHub`
}

/** La línea de la versión en la vista previa, como la de la ficha. */
function lineaDeLaVista(v: Extract<VistaPublicar, { tipo: 'ok' }>): string {
  const partes = [`Versión ${v.version.numero}`]
  const dia = v.version.fecha ? diaEnPalabras(v.version.fecha, new Date()) : ''
  if (dia) partes.push(dia)
  if (v.version.tamano) partes.push(tamanoEnPalabras(v.version.tamano))
  partes.push(`la publica ${v.publica}`)
  return partes.join(' · ')
}

const MARCA: Record<LineaDelRepaso['estado'], { icono: 'check' | 'x' | 'info' | 'espera'; palabra: string }> =
  {
    limpio: { icono: 'check', palabra: '' },
    frena: { icono: 'x', palabra: 'frena' },
    avisa: { icono: 'info', palabra: 'avisa' },
    'no-pudo': { icono: 'espera', palabra: 'no se pudo' },
  }

function LineaRepaso({ l }: { l: LineaDelRepaso }) {
  const [abierta, setAbierta] = useState(false)
  const plegable = l.estado === 'avisa' && l.detalle.length > 0
  const m = MARCA[l.estado]
  return (
    <>
      <div className={`linea-repaso ${l.estado}`} data-linea={l.clave}>
        <span className="marca-repaso">
          <Icono nombre={m.icono} />
        </span>
        <span>{l.titulo}</span>
        <span className="que-encontro" title={l.resumen}>
          {m.palabra && <b className="palabra">{m.palabra}</b>}
          {m.palabra && ' · '}
          {l.resumen}
        </span>
        {plegable ? (
          <button
            type="button"
            className="boton solo-icono chico"
            aria-expanded={abierta}
            aria-label={abierta ? 'Ocultar el detalle' : 'Ver el detalle'}
            onClick={() => setAbierta(!abierta)}
          >
            <Icono nombre="chev" />
          </button>
        ) : (
          <span />
        )}
      </div>
      {(abierta || (l.estado === 'frena' && l.detalle.length > 1)) && (
        <ul className="detalle-repaso">
          {l.detalle.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      )}
    </>
  )
}

const TITULOS: Record<ParteDelRepaso, string> = {
  ficha: 'La ficha y qué cambió',
  instalador: 'El instalador',
  capturas: 'Las capturas (texto leído)',
}

/** La ventana de la vista previa de Publicar (PZ-8, `.ventana` con `.publicar-tienda`). */
function VentanaPublicar({
  ruta,
  cerrar,
  publicada,
}: {
  ruta: string
  cerrar: () => void
  publicada: () => void
}) {
  const citar = usarEstado((s) => s.citar)
  const cerrarAjustes = usarEstado((s) => s.cerrarAjustes)
  const [vista, setVista] = useState<VistaPublicar | null>(null)
  const [datos, setDatos] = useState<DatosFichaTienda>({ nombre: '', descripcion: '', cambios: '' })
  const [capturas, setCapturas] = useState<CapturaElegida[]>([])
  const [lineas, setLineas] = useState<Record<ParteDelRepaso, LineaDelRepaso[] | null>>({
    ficha: null,
    instalador: null,
    capturas: null,
  })
  const [enQueVa, setEnQueVa] = useState('')
  const [publicando, setPublicando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [citado, setCitado] = useState(false)
  const [arrastrando, setArrastrando] = useState<string | null>(null)
  const [maquetas, setMaquetas] = useState<MaquetaParaTienda[] | null>(null)
  const [dibujando, setDibujando] = useState<string | null>(null)
  const primerCampo = useRef<HTMLInputElement>(null)
  const datosActuales = useRef(datos)
  datosActuales.current = datos
  useEscape(cerrar, !publicando)

  const repasar = useCallback(
    (parte: ParteDelRepaso, deNuevo = false) => {
      setLineas((l) => ({ ...l, [parte]: null }))
      window.iridium
        .repasarTienda(ruta, parte, datosActuales.current, deNuevo)
        .then((r) => setLineas((l) => ({ ...l, [parte]: r })))
        .catch((e: unknown) =>
          setLineas((l) => ({
            ...l,
            [parte]: [
              { clave: parte, titulo: TITULOS[parte], estado: 'no-pudo', resumen: motivoDe(e), detalle: [] },
            ],
          })),
        )
    },
    [ruta],
  )

  const abrir = useCallback(() => {
    setVista(null)
    setError(null)
    window.iridium
      .prepararPublicacion(ruta)
      .then((v) => {
        setVista(v)
        if (v.tipo !== 'ok') return
        setDatos(v.datos)
        datosActuales.current = v.datos
        setCapturas(v.capturas)
        repasar('ficha')
        repasar('instalador')
        repasar('capturas')
        requestAnimationFrame(() => primerCampo.current?.focus())
      })
      .catch((e: unknown) => setVista({ tipo: 'error', motivo: motivoDe(e) }))
  }, [ruta, repasar])
  useEffect(abrir, [abrir])
  useEffect(
    () =>
      window.iridium.alRepasarTienda((e) => {
        if (e.ruta === ruta) setEnQueVa(e.texto)
      }),
    [ruta],
  )

  // Lo escrito se guarda y la ficha se repasa de nuevo un momento después de dejar de escribir.
  const primera = useRef(true)
  useEffect(() => {
    if (vista?.tipo !== 'ok') return
    if (primera.current) {
      primera.current = false
      return
    }
    const t = setTimeout(() => {
      void window.iridium.guardarFichaTienda(ruta, datos).catch(() => undefined)
      repasar('ficha')
    }, 400)
    return () => clearTimeout(t)
  }, [datos, ruta, vista, repasar])

  const cambiarCapturas = (nuevas: CapturaElegida[]) => {
    setCapturas(nuevas)
    repasar('capturas')
  }
  const agregar = async () => {
    setError(null)
    try {
      const r = await window.iridium.agregarCapturaTienda(ruta)
      if (r) cambiarCapturas(r)
    } catch (e) {
      setError(motivoDe(e))
    }
  }
  const agregarDeMaqueta = async (m: MaquetaParaTienda) => {
    setError(null)
    setDibujando(m.nombre)
    try {
      cambiarCapturas(await window.iridium.agregarCapturaDeMaqueta(ruta, m.archivo))
    } catch (e) {
      setError(motivoDe(e))
    } finally {
      setDibujando(null)
    }
  }
  const ordenar = async (claves: string[]) => {
    try {
      cambiarCapturas(await window.iridium.ordenarCapturasTienda(ruta, claves))
    } catch (e) {
      setError(motivoDe(e))
    }
  }
  const soltarEn = (destino: string) => {
    if (!arrastrando || arrastrando === destino) return
    const claves = capturas.map((c) => c.clave).filter((c) => c !== arrastrando)
    claves.splice(claves.indexOf(destino), 0, arrastrando)
    void ordenar(claves)
  }

  const android = vista?.tipo === 'ok' ? vista.android : undefined
  const queSeRepasa = android ? 'el APK' : 'el instalador'
  const todas = [...(lineas.ficha ?? []), ...(lineas.instalador ?? []), ...(lineas.capturas ?? [])]
  const repasando = lineas.ficha === null || lineas.instalador === null || lineas.capturas === null
  const instaladorNoPudo = (lineas.instalador ?? []).some((l) => l.estado === 'no-pudo')
  const frena = frenaElRepaso(todas)
  const vacio = !datos.nombre.trim()
  const razon = repasando
    ? 'Esperando el repaso…'
    : frena
      ? 'Algo frena: hace falta sacarlo y publicar una versión nueva de la app'
      : instaladorNoPudo
        ? `No se pudo repasar ${queSeRepasa}`
        : vacio
          ? 'Falta el nombre'
          : null

  const publicar = async () => {
    if (vista?.tipo !== 'ok' || razon) return
    setPublicando(true)
    setError(null)
    try {
      await window.iridium.guardarFichaTienda(ruta, datos).catch(() => undefined)
      const r = await window.iridium.publicarTienda(ruta, datos)
      if (r.tipo === 'ok') {
        avisar(
          vista.id,
          datos.nombre,
          vista.android ? `${datos.nombre} es pública` : `${datos.nombre} está en la tienda`,
        )
        publicada()
      } else setError(r.motivo)
    } catch (e) {
      setError(motivoDe(e))
    } finally {
      setPublicando(false)
    }
  }

  const titulo =
    vista?.tipo === 'ok'
      ? vista.android && !vista.yaPublicada
        ? `Hacer pública ${datos.nombre || 'la app'}`
        : `${vista.yaPublicada ? 'Poner al día' : 'Publicar'} ${datos.nombre || 'la app'} en la tienda`
      : 'Publicar en la tienda'

  let cuerpo: ReactNode
  if (!vista)
    cuerpo = (
      <div className="medio-mensaje">
        <p className="ti-nada">Preparando la vista previa…</p>
      </div>
    )
  else if (vista.tipo === 'error')
    cuerpo = (
      <div className="medio-mensaje">
        <div className="recuadro aviso" role="alert">
          <Icono nombre="espera" />
          <div className="cuerpo-recuadro">
            <strong>{vista.motivo}</strong>
            <button type="button" className="boton secundario chico" onClick={abrir}>
              <Icono nombre="reintentar" />
              Reintentar
            </button>
          </div>
        </div>
      </div>
    )
  else if (vista.tipo === 'sin-versiones')
    cuerpo = (
      <div className="medio-mensaje">
        <div className="recuadro aviso" role="note">
          <Icono nombre="info" />
          <div className="cuerpo-recuadro">
            <strong>Para estar en la tienda, {vista.nombre} tiene que publicar sus versiones</strong>
            <span>
              En un repo público de GitHub, como Iridium ({vista.motivo.toLowerCase()}). Su IA lo puede
              preparar.
            </span>
            <button
              type="button"
              className="boton secundario chico"
              onClick={() => {
                citar(ruta, {
                  clave: 'tienda:preparar',
                  tipo: 'Preparar',
                  nombre: 'Publicar sus versiones',
                  texto: pedidoParaPreparar(vista.nombre),
                })
                cerrar()
                cerrarAjustes()
              }}
            >
              Pedir a la IA que lo prepare
            </button>
          </div>
        </div>
      </div>
    )
  else
    cuerpo = (
      <>
        <div className="medio">
          <div className="editar-ficha">
            <h3>Lo que sale</h3>
            <label>
              Nombre
              <input
                ref={primerCampo}
                className="campo"
                value={datos.nombre}
                maxLength={LARGOS_FICHA.nombre}
                onChange={(e) => setDatos({ ...datos, nombre: e.target.value })}
              />
              <span className="cuenta-letras">
                {datos.nombre.length} de {LARGOS_FICHA.nombre}
              </span>
            </label>
            <label>
              Descripción
              <textarea
                className="area"
                rows={3}
                value={datos.descripcion}
                maxLength={LARGOS_FICHA.descripcion}
                onChange={(e) => setDatos({ ...datos, descripcion: e.target.value })}
              />
              <span className="cuenta-letras">
                {datos.descripcion.length} de {LARGOS_FICHA.descripcion}
              </span>
            </label>
            <div className="campo-capturas">
              <span>Capturas</span>
              <span className="con-agregar">
                {capturas.length > 0 && (
                  <span className="tira-capturas chica">
                    {capturas.map((c, i) => (
                      // biome-ignore lint/a11y/noStaticElementInteractions: se ordenan arrastrando; con el teclado, sacar y volver a agregar.
                      <span
                        key={c.clave}
                        className={`captura${arrastrando === c.clave ? ' arrastrando' : ''}`}
                        draggable
                        title="Arrastra para ordenar"
                        onDragStart={() => setArrastrando(c.clave)}
                        onDragEnd={() => setArrastrando(null)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault()
                          soltarEn(c.clave)
                          setArrastrando(null)
                        }}
                      >
                        <img src={c.url} alt={`Captura ${i + 1}`} />
                        <button
                          type="button"
                          className="quitar"
                          aria-label={`Sacar la captura ${i + 1}`}
                          onClick={() =>
                            void ordenar(capturas.filter((x) => x.clave !== c.clave).map((x) => x.clave))
                          }
                        >
                          <Icono nombre="x" />
                        </button>
                      </span>
                    ))}
                  </span>
                )}
                {capturas.length < MAX_CAPTURAS &&
                  (dibujando ? (
                    <span className="expl" role="status">
                      Dibujando «{dibujando}»…
                    </span>
                  ) : (
                    <Menu
                      boton={
                        <>
                          <Icono nombre="mas" />
                          Agregar
                        </>
                      }
                      titulo="Agregar una captura"
                      enLista
                      clase="capturas-desde"
                      claseLista="arriba"
                      alAbrir={() => {
                        if (maquetas === null)
                          window.iridium
                            .maquetasParaTienda(ruta)
                            .then(setMaquetas)
                            .catch(() => setMaquetas([]))
                      }}
                    >
                      {(cerrarMenu) => (
                        <>
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              cerrarMenu()
                              void agregar()
                            }}
                          >
                            <span className="principal-fila">
                              <span className="titulo-fila">Desde un archivo…</span>
                            </span>
                          </button>
                          <hr />
                          <p className="titulo-menu">Desde una maqueta de Diseño</p>
                          {maquetas === null && <p className="titulo-menu">Buscando las maquetas…</p>}
                          {maquetas?.length === 0 && (
                            <p className="titulo-menu">Este proyecto no tiene maquetas en Diseño</p>
                          )}
                          {maquetas?.map((m) => (
                            <button
                              key={m.archivo}
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                cerrarMenu()
                                void agregarDeMaqueta(m)
                              }}
                            >
                              <span className="principal-fila">
                                <span className="titulo-fila">{m.nombre}</span>
                                <span className="detalle">{m.seccion}</span>
                              </span>
                            </button>
                          ))}
                        </>
                      )}
                    </Menu>
                  ))}
              </span>
              <span className="expl">Mejor con datos de muestra, sin tus cosas. Hasta {MAX_CAPTURAS}.</span>
            </div>
            <label>
              Qué cambió
              <textarea
                className="area"
                rows={3}
                placeholder="Opcional; no son los commits"
                value={datos.cambios}
                maxLength={LARGOS_FICHA.cambios}
                onChange={(e) => setDatos({ ...datos, cambios: e.target.value })}
              />
            </label>
          </div>
          <div>
            <h3>Así se ve en la Tienda</h3>
            <div className="asi-se-ve">
              <FichaApp
                avisoFirma={!vista.android}
                icono={<IconoDeDatos url={vista.icono} nombre={datos.nombre || '?'} />}
                nombre={datos.nombre}
                descripcion={datos.descripcion}
                version={lineaDeLaVista(vista)}
                acciones={
                  <div className="acciones-app">
                    {vista.android ? (
                      <span className="senal">Se instala desde el celular</span>
                    ) : (
                      <button type="button" className="boton principal" tabIndex={-1} aria-hidden="true">
                        <Icono nombre="bajar" />
                        Instalar
                      </button>
                    )}
                  </div>
                }
                tira={
                  capturas.length > 0 && (
                    <div className="tira-capturas">
                      {capturas.map((c, i) => (
                        <span key={c.clave} className="captura">
                          <img src={c.url} alt={`Captura ${i + 1} de ${datos.nombre}`} />
                        </span>
                      ))}
                    </div>
                  )
                }
                cambios={datos.cambios.trim()}
              />
            </div>
          </div>
        </div>
        <section className="repaso" aria-live="polite" aria-label="Repaso de privacidad">
          <h3>Repaso de privacidad</h3>
          {(['ficha', 'instalador', 'capturas'] as const).map((parte) =>
            lineas[parte] === null ? (
              <div key={parte} className="linea-repaso repasando" data-linea={parte}>
                <span className="marca-repaso">
                  <Icono nombre="sync" gira />
                </span>
                <span>
                  {parte === 'instalador'
                    ? `${vista.android ? 'El APK' : 'El instalador'} ${vista.version.numero}`
                    : TITULOS[parte]}
                </span>
                <span className="que-encontro">{(parte === 'instalador' && enQueVa) || '…'}</span>
                <span />
              </div>
            ) : (
              lineas[parte]?.map((l) => <LineaRepaso key={l.clave} l={l} />)
            ),
          )}
          <p className="no-ve">
            No ve: el texto comprimido en programas de terceros ni lo que la app baje después.
          </p>
        </section>
      </>
    )

  return createPortal(
    <div className="velo capa-cuadro">
      <div
        className="ventana publicar-tienda"
        role="dialog"
        aria-modal="true"
        aria-labelledby="publicar-tienda-t"
      >
        <header>
          <h2 id="publicar-tienda-t">{titulo}</h2>
          <button
            type="button"
            className="boton solo-icono cerrar-publicar"
            aria-label="Cerrar"
            disabled={publicando}
            onClick={cerrar}
          >
            <Icono nombre="x" />
          </button>
        </header>
        {cuerpo}
        {error && (
          <div className="recuadro error error-publicar" role="alert">
            <Icono nombre="error" />
            <div className="cuerpo-recuadro">{error}</div>
          </div>
        )}
        {vista?.tipo === 'ok' && (
          <footer>
            {frena && (
              <button
                type="button"
                className="boton secundario"
                onClick={() => {
                  citar(ruta, {
                    clave: 'tienda:sacar-privado',
                    tipo: 'Arreglar',
                    nombre: 'Lo privado de la app',
                    texto: pedidoParaSacar(datos.nombre, vista.version.numero, todas, !!vista.android),
                  })
                  setCitado(true)
                }}
              >
                Pedir a la IA que lo saque
              </button>
            )}
            <button
              type="button"
              className="boton sin-fondo"
              disabled={repasando || publicando}
              onClick={() => {
                repasar('ficha')
                repasar('instalador', true)
                repasar('capturas')
              }}
            >
              Repasar de nuevo
            </button>
            {citado && <span className="razon">Quedó citado en la conversación del proyecto.</span>}
            <span className="derecha">
              {!razon && (vista.catalogoNuevo || vista.android?.instaladoresNuevo) && (
                <span className="razon">
                  {reposNuevos(vista.catalogoNuevo, vista.android?.instaladoresNuevo ?? null)}
                </span>
              )}
              {razon && !publicando && <span className="razon">{razon}</span>}
              {publicando && (
                <span className="razon" role="status">
                  Subiendo a la tienda…
                </span>
              )}
              <button type="button" className="boton sin-fondo" disabled={publicando} onClick={cerrar}>
                Cancelar
              </button>
              <button
                type="button"
                className="boton principal"
                disabled={!!razon || publicando}
                title={razon ?? undefined}
                onClick={() => void publicar()}
              >
                {vista.yaPublicada ? 'Poner al día' : vista.android ? 'Hacer pública' : 'Publicar'}
              </button>
            </span>
          </footer>
        )}
      </div>
    </div>,
    document.body,
  )
}
