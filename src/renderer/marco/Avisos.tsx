// Los avisos de H-13 (abajo a la derecha, W-4), el aviso al volver del arranque (AR-4) y la confirmación de cerrar con
// sesiones trabajando (F-6).
import { useEffect, useRef, useState } from 'react'
import {
  type EntradaVista,
  textoDelAvisoDeEntrada,
  textoDeNoSalio,
  type VersionQueNoSalio,
} from '../../compartido/actualizar'
import { textoDeCierre } from '../../compartido/consolas'
import { textoArreglo } from '../../compartido/plugins'
import type { ArmadoSinUsarVista, RenglonArranqueVista } from '../../compartido/puente'
import { type AvisoEjecutar, type AvisoSesion, tarjetaDe, usarEstado } from '../estado'
import { armarProyecto } from '../secciones/proyecto/ejecutar'
import { leerPlugins, usarPlugins, verPlugin } from '../secciones/proyecto/plugins'
import { type AvisoTienda, usarInstalar } from '../secciones/tienda/instalar'
import { useAnchoConversacion } from '../ui/Divisor'
import { Icono } from '../ui/Icono'
import { horaCorta, porQueNo, queDejo } from './arranque'
import { AvisoDelTurnoUsuario, useAvisoDelTurno } from './QuieroProbar'

/**
 * Cuánto queda un aviso a la vista (no mientras el mouse está encima): «terminó» se va rápido (R-106); si dejó
 * preguntas o falló, queda más para leerlo.
 */
const DURA_MS = { ok: 4000, otro: 5000 }

/** Si la ventana de Iridium está en uso: fuera de ella, los avisos esperan a que vuelvas (R-106). */
function useVentanaEnUso(): boolean {
  const [enUso, setEnUso] = useState(() => document.hasFocus())
  useEffect(() => {
    const si = () => setEnUso(true)
    const no = () => setEnUso(false)
    window.addEventListener('focus', si)
    window.addEventListener('blur', no)
    return () => {
      window.removeEventListener('focus', si)
      window.removeEventListener('blur', no)
    }
  }, [])
  return enUso
}

function nombreDe(ruta: string): string {
  const t = tarjetaDe(usarEstado.getState().lista, ruta)
  return t?.nombre ?? ruta.split(/[\\/]/).pop() ?? ruta
}

/** «Alfa terminó», «Alfa terminó y dejó 2 preguntas», «Alfa falló». */
function textoDe(a: AvisoSesion, nombre: string): { titulo: string; detalle: string | null } {
  if (a.estado === 'error') return { titulo: `${nombre} falló`, detalle: a.motivo }
  if (a.preguntas === 0) return { titulo: `${nombre} terminó`, detalle: null }
  const n = a.preguntas === 1 ? '1 pregunta' : `${a.preguntas} preguntas`
  const frenan =
    a.frenan === 0
      ? null
      : a.frenan === 1
        ? a.preguntas === 1
          ? 'frena'
          : 'una frena'
        : `${a.frenan} frenan`
  return {
    titulo: `${nombre} terminó y dejó ${n}`,
    detalle: frenan ? `${frenan[0]?.toUpperCase()}${frenan.slice(1)}.` : null,
  }
}

function Aviso({ a }: { a: AvisoSesion }) {
  const quitar = usarEstado((s) => s.quitarAviso)
  const abrirProyecto = usarEstado((s) => s.abrirProyecto)
  const responderEn = usarEstado((s) => s.responderEn)
  const nombre = usarEstado((s) => tarjetaDe(s.lista, a.ruta)?.nombre) ?? nombreDe(a.ruta)
  const [encima, setEncima] = useState(false)
  const enUso = useVentanaEnUso()
  const espera = a.estado === 'terminada' && a.preguntas > 0
  const dura = a.estado === 'error' || espera ? DURA_MS.otro : DURA_MS.ok
  // Se va solo mientras usás Iridium; el tiempo vuelve a empezar al sacar el mouse, al volver a la ventana o al llegar
  // las preguntas.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `a.preguntas` reinicia la cuenta a propósito.
  useEffect(() => {
    if (encima || !enUso) return
    const t = setTimeout(() => quitar(a.id), dura)
    return () => clearTimeout(t)
  }, [encima, enUso, dura, quitar, a.id, a.preguntas])
  const { titulo, detalle } = textoDe(a, nombre)
  return (
    <div
      className="aviso-flotante"
      data-estado={a.estado === 'error' ? 'error' : espera ? 'espera' : 'ok'}
      role={a.estado === 'error' ? 'alert' : 'status'}
      onPointerEnter={() => setEncima(true)}
      onPointerLeave={() => setEncima(false)}
    >
      <Icono nombre={a.estado === 'error' ? 'error' : espera ? 'espera' : 'check'} />
      <b className="t">{titulo}</b>
      <button type="button" className="x" aria-label="Cerrar el aviso" onClick={() => quitar(a.id)}>
        <Icono nombre="x" />
      </button>
      {detalle && <span className="d">{detalle}</span>}
      <div className="pie">
        <button type="button" className="boton secundario chico" onClick={() => abrirProyecto(a.ruta)}>
          Abrir
        </button>
        {espera && (
          <button
            type="button"
            className="boton principal chico"
            onClick={() => {
              quitar(a.id)
              responderEn(a.ruta)
            }}
          >
            Responder en {nombre}
          </button>
        )}
      </div>
    </div>
  )
}

/** Con más de estos, el aviso al volver muestra los últimos y «y N más». */
const FILAS_ARRANQUE = 4

/**
 * Un renglón del aviso al volver: «Alfa  03:02  dejó 2 preguntas  Abrir», «Alfa  03:40  avanzó «Cargar el tema
 * propio» · terminó  Abrir» o «13:10 no arrancó: …».
 */
function FilaArranque({ r }: { r: RenglonArranqueVista }) {
  const abrirProyecto = usarEstado((s) => s.abrirProyecto)
  if (!r.proyecto)
    return (
      <li className="sin-arrancar">
        <span className="cuando">{horaCorta(r.cuando)}</span> {porQueNo(r)}
      </li>
    )
  const p = r.proyecto
  // Se cortó por el uso (D-194): no falló el trabajo, se retoma cuando se libera.
  const sinUso = r.agotado && p.estado === 'error'
  return (
    <li>
      <b>{p.nombre}</b>
      <span className="cuando">{horaCorta(r.cuando)}</span>
      <span>
        {/* Lo que tomó el avance solo (FS-5): el paso; sus respuestas de la Bandeja, como el Arranque. */}
        {r.avance && <>avanzó «{r.avance.texto}» · </>}
        {/* En una copia aparte (D-274 › 8): «en paralelo», y en ámbar si no se pudo juntar. */}
        {r.enCopia && <>en paralelo · </>}
        {r.sinJuntar && <span className="sin-juntar">no se pudo juntar · </span>}
        <span
          className={sinUso ? 'sin-uso' : p.frenan > 0 ? 'frena' : p.estado === 'error' ? 'fallo' : undefined}
        >
          {sinUso ? 'se quedó sin uso, sigue cuando se libere' : queDejo(p)}
        </span>
      </span>
      <button
        type="button"
        className="boton sin-fondo chico"
        // Un Abrir por renglón: el lector de pantalla dice cuál.
        aria-label={`Abrir ${p.nombre}`}
        onClick={() => abrirProyecto(p.ruta)}
      >
        Abrir
      </button>
    </li>
  )
}

/**
 * Un renglón de una app que se armó sola mientras no estaba el usuario (frente Abrir, T-86): «Alfa  04:10  se
 * actualizó  Abrir» o, en rojo, «no se pudo actualizar» (como la Señal de la tarjeta) con el motivo al pasar el mouse.
 */
function FilaArmado({ a }: { a: ArmadoSinUsarVista }) {
  const abrirProyecto = usarEstado((s) => s.abrirProyecto)
  const fallo = a.resultado === 'falla'
  // Armada con la app abierta (T-193): la versión nueva entra al cerrarla.
  const lista = a.resultado === 'lista'
  return (
    <li>
      <b>{a.nombre}</b>
      <span className="cuando">{horaCorta(a.cuando)}</span>
      <span
        className={fallo ? 'fallo' : undefined}
        title={fallo ? (a.motivo ?? undefined) : lista ? 'Entra cuando la cierres.' : undefined}
      >
        {fallo ? 'no se pudo actualizar' : lista ? 'versión nueva lista' : 'se actualizó'}
      </span>
      <button
        type="button"
        className="boton sin-fondo chico"
        aria-label={`Abrir ${a.nombre}`}
        onClick={() => abrirProyecto(a.ruta)}
      >
        Abrir
      </button>
    </li>
  )
}

/** Un renglón del aviso al volver: un momento del arranque o del avance solo, o una app que se armó sola. */
type RenglonAviso = { tipo: 'arranque'; r: RenglonArranqueVista } | { tipo: 'armado'; a: ArmadoSinUsarVista }

const cuandoDe = (x: RenglonAviso) => (x.tipo === 'arranque' ? x.r.cuando : x.a.cuando)

/**
 * AR-4: lo que hizo el arranque mientras no estaba el usuario, con las apps que se armaron solas (T-86). No se va solo:
 * es lo primero que ve al volver; Listo lo cierra y lo que mostró no vuelve a aparecer. Sube desde la barra de abajo,
 * a todo el ancho de la sección (R-187): cada renglón en una línea, no apilado en una columna angosta.
 */
function AvisoArranque({ filas, armados }: { filas: RenglonArranqueVista[]; armados: ArmadoSinUsarVista[] }) {
  const [cerrado, setCerrado] = useState<number | null>(null)
  const [todas, setTodas] = useState(false)
  const renglones: RenglonAviso[] = [
    ...filas.map((r) => ({ tipo: 'arranque' as const, r })),
    ...armados.map((a) => ({ tipo: 'armado' as const, a })),
  ].sort((x, y) => cuandoDe(x) - cuandoDe(y))
  const ultimo = renglones.at(-1)
  if (!ultimo || (cerrado !== null && cerrado >= cuandoDe(ultimo))) return null
  const mostradas = todas ? renglones : renglones.slice(-FILAS_ARRANQUE)
  const resto = renglones.length - mostradas.length
  // Rojo si una conversación o un armado falló; ámbar si dejó preguntas o algo no arrancó.
  const falla =
    filas.some((r) => r.proyecto?.estado === 'error' && !r.agotado) ||
    armados.some((a) => a.resultado === 'falla')
  const espera = filas.some((r) => !r.proyecto || r.proyecto.preguntas > 0 || r.agotado)
  return (
    <div
      className="aviso-flotante fijo aviso-abajo"
      data-estado={falla ? 'error' : espera ? 'espera' : 'ok'}
      role="status"
      aria-label="Lo que hizo Iridium mientras no estabas"
    >
      <Icono nombre={falla ? 'error' : espera ? 'espera' : 'check'} />
      <b className="t">Mientras no estabas</b>
      <ul className="renglones-arranque">
        {mostradas.map((x) =>
          x.tipo === 'arranque' ? (
            <FilaArranque key={`r${x.r.cuando}`} r={x.r} />
          ) : (
            <FilaArmado key={`a${x.a.cuando}${x.a.ruta}`} a={x.a} />
          ),
        )}
      </ul>
      <div className="pie">
        {resto > 0 && !todas && (
          <button
            type="button"
            className="boton sin-fondo chico"
            // R-99: los demás se despliegan en el mismo aviso (el detalle del uso ya no los tiene).
            onClick={() => setTodas(true)}
          >
            y {resto} más
          </button>
        )}
        <button
          type="button"
          className="boton principal chico"
          onClick={() => {
            const hasta = cuandoDe(ultimo)
            setCerrado(hasta)
            void window.iridium.arranqueVisto(hasta)
          }}
        >
          Listo
        </button>
      </div>
    </div>
  )
}

/** Ejecutar Alfa no abrió (frente Abrir, AB-2): todavía no está armada, con Armar ahora, o un error. Se cierra a mano. */
function AvisoDeEjecutar({ a }: { a: AvisoEjecutar }) {
  const poner = usarEstado((s) => s.ponerAvisoEjecutar)
  const nombre = usarEstado((s) => tarjetaDe(s.lista, a.ruta)?.nombre) ?? nombreDe(a.ruta)
  // Esperando el armado (AB-2): cuando termina, la app se abre sola y el aviso se va.
  const armando = usarEstado((s) => s.actualizaciones[a.ruta]?.armando != null)
  const vioArmando = useRef(false)
  useEffect(() => {
    if (!a.esperaArmado) return
    if (armando) vioArmando.current = true
    else if (vioArmando.current) poner(null)
  }, [a.esperaArmado, armando, poner])
  return (
    <div
      className="aviso-flotante"
      data-estado={a.error ? 'error' : 'espera'}
      role={a.error ? 'alert' : 'status'}
    >
      <Icono nombre={a.error ? 'error' : 'espera'} />
      <b className="t">{a.titulo}</b>
      <button type="button" className="x" aria-label="Cerrar el aviso" onClick={() => poner(null)}>
        <Icono nombre="x" />
      </button>
      {a.detalle && <span className="d">{a.detalle}</span>}
      {a.esperaArmado && armando && (
        <div className="pie">
          <button
            type="button"
            className="boton sin-fondo chico"
            onClick={() => void window.iridium.consolaArmado(a.ruta)}
          >
            Ver la consola
          </button>
        </div>
      )}
      {a.armar && (
        <div className="pie">
          <button
            type="button"
            className="boton principal chico"
            title="La arma mostrando cómo va en la consola de abajo y la abre al terminar"
            onClick={() => void armarProyecto({ ruta: a.ruta, nombre })}
          >
            Armar ahora
          </button>
        </div>
      )}
    </div>
  )
}

/** Instalar desde la Tienda terminó mientras no mirabas su ficha (T-182, W-4): «Alfa quedó instalada» con Abrir. */
function AvisoDeTienda({ a }: { a: AvisoTienda }) {
  const quitar = usarInstalar((s) => s.quitarAviso)
  return (
    <div
      className="aviso-flotante"
      data-estado={a.error ? 'error' : 'ok'}
      role={a.error ? 'alert' : 'status'}
    >
      <Icono nombre={a.error ? 'error' : 'check'} />
      <b className="t">{a.titulo}</b>
      <button type="button" className="x" aria-label="Cerrar el aviso" onClick={quitar}>
        <Icono nombre="x" />
      </button>
      {a.detalle && <span className="d">{a.detalle}</span>}
      {!a.error && !a.sinAbrir && (
        <div className="pie">
          <button
            type="button"
            className="boton secundario chico"
            onClick={() => {
              quitar()
              void window.iridium.abrirAppTienda(a.id).catch(() => undefined)
            }}
          >
            Abrir
          </button>
        </div>
      )}
    </div>
  )
}

type AvisoDePluginVista = ReturnType<typeof usarPlugins.getState>['avisos'][number]

/**
 * Un plugin que apareció (frente Plugins, `ux.md` › Los avisos): sumado en esta PC (se va solo, con Ver y Apagar) o
 * llegado por git y el que pide más (quedan hasta tocarlos, y Ver lleva a su «Prender» en Ajustes).
 */
function AvisoDePlugin({ a }: { a: AvisoDePluginVista }) {
  const quitar = usarPlugins((s) => s.quitarAviso)
  const nombre = usarEstado((s) => tarjetaDe(s.lista, a.ruta)?.nombre) ?? nombreDe(a.ruta)
  const [encima, setEncima] = useState(false)
  const enUso = useVentanaEnUso()
  const citar = usarEstado((s) => s.citar)
  const sumado = a.tipo === 'sumado'
  const propio = a.tipo === 'propio'
  // El de sumado y el de un plugin se van solos (W-4); el de nuevo, pide más y apagado esperan a que los toques.
  const seVa = sumado || propio
  // Lo que nombró la IA y no se puede abrir (T-369).
  const sinVer = a.tipo === 'sin-abrir' || a.tipo === 'no-hay'
  useEffect(() => {
    if (!seVa || encima || !enUso) return
    const t = setTimeout(() => quitar(a.id), DURA_MS.otro)
    return () => clearTimeout(t)
  }, [seVa, encima, enUso, quitar, a.id])
  const titulo = sumado
    ? `${nombre} sumó el plugin ${a.nombre}`
    : a.tipo === 'nuevo'
      ? `${nombre} tiene un plugin nuevo`
      : a.tipo === 'propio'
        ? `${a.nombre} · ${nombre}`
        : a.tipo === 'apagado'
          ? `${a.nombre} se apagó: falló 3 veces seguidas`
          : sinVer
            ? a.nombre
            : `${a.nombre} pide más`
  const detalle =
    a.tipo === 'nuevo'
      ? `${a.nombre}${a.descripcion ? `: ${a.descripcion}` : ''}`
      : a.tipo === 'pide-mas'
        ? `${nombre}: ${a.nuevo.join('; ')}`
        : a.tipo === 'propio' || a.tipo === 'apagado' || sinVer
          ? (a.texto ?? null)
          : a.descripcion
  const estado =
    a.tipo === 'apagado' || a.estado === 'falla' ? 'error' : sumado || a.estado === 'bien' ? 'ok' : 'espera'
  const icono = sumado
    ? 'enchufe'
    : a.tipo === 'apagado' || a.estado === 'falla'
      ? 'error'
      : a.estado === 'bien'
        ? 'check'
        : propio
          ? 'enchufe'
          : 'espera'
  return (
    <div
      className="aviso-flotante"
      data-estado={estado}
      data-aviso-plugin={a.carpeta}
      data-tipo={a.tipo}
      role="status"
      onPointerEnter={() => setEncima(true)}
      onPointerLeave={() => setEncima(false)}
    >
      <Icono nombre={icono} />
      <b className="t">{titulo}</b>
      <button type="button" className="x" aria-label="Cerrar el aviso" onClick={() => quitar(a.id)}>
        <Icono nombre="x" />
      </button>
      {detalle && <span className="d">{detalle}</span>}
      <div className="pie">
        {sumado && (
          <button
            type="button"
            className="boton secundario chico"
            onClick={() => {
              quitar(a.id)
              void window.iridium.apagarPlugin(a.ruta, a.carpeta).then(() => leerPlugins(a.ruta))
            }}
          >
            Apagar
          </button>
        )}
        {a.tipo === 'apagado' && (
          <button
            type="button"
            className="boton secundario chico"
            onClick={() => {
              quitar(a.id)
              usarEstado.getState().abrirProyecto(a.ruta)
              citar(a.ruta, {
                clave: `plugin:${a.carpeta}`,
                tipo: 'Arreglar',
                nombre: `Plugin ${a.nombre}`,
                texto: textoArreglo({
                  carpeta: a.carpeta,
                  nombre: a.nombre,
                  estado: 'fallo',
                  motivo: a.texto ?? null,
                }),
              })
            }}
          >
            Pedir arreglo
          </button>
        )}
        {a.tipo !== 'no-hay' && (
          <button
            type="button"
            className="boton principal chico"
            onClick={() => {
              quitar(a.id)
              verPlugin(a, sumado || propio)
            }}
          >
            {a.tipo === 'sin-abrir' ? 'Ver en Ajustes' : 'Ver'}
          </button>
        )}
      </div>
    </div>
  )
}

/** Abajo a la derecha, sobre todo lo demás; `Esc` cierra el último. */
/** «0:45»: lo que falta de la cuenta antes de apagar. */
function cuentaRegresiva(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/**
 * Apagar al terminar (T-134, D-195): con todo quieto, la cuenta antes de apagar, con Cancelar (no se va sola: es lo
 * último que se ve). Si Windows no dejó apagar, lo dice.
 */
function AvisoApagar() {
  const apagar = usarEstado((s) => s.apagar)
  const ponerApagar = usarEstado((s) => s.ponerApagar)
  const [ahora, setAhora] = useState(() => Date.now())
  useEffect(() => {
    if (apagar.apagaEn === null) return
    setAhora(Date.now())
    const t = setInterval(() => setAhora(Date.now()), 500)
    return () => clearInterval(t)
  }, [apagar.apagaEn])
  if (apagar.fallo)
    return (
      <div className="aviso-flotante" data-estado="error" role="alert">
        <Icono nombre="error" />
        <b className="t">No se pudo apagar la PC</b>
        <button
          type="button"
          className="x"
          aria-label="Cerrar el aviso"
          onClick={() => ponerApagar({ armado: false, apagaEn: null, esperando: 0 })}
        >
          <Icono nombre="x" />
        </button>
        <span className="d">{apagar.fallo}</span>
      </div>
    )
  if (!apagar.armado || apagar.apagaEn === null) return null
  return (
    <div className="aviso-flotante fijo" data-estado="espera" role="alert" aria-label="La PC se va a apagar">
      <Icono nombre="apagar" />
      <b className="t">La IA terminó: la PC se apaga en {cuentaRegresiva(apagar.apagaEn - ahora)}</b>
      <span className="d">
        Iridium se cierra y Windows apaga la PC. Lo que no guardaste en otros programas se pierde.
      </span>
      <div className="pie">
        <button
          type="button"
          className="boton principal chico"
          onClick={() => void window.iridium.ponerApagar(false)}
        >
          No apagar
        </button>
      </div>
    </div>
  )
}

/**
 * Cerrar cuando termine (T-186): con todo quieto, la cuenta antes de cerrar, con «No cerrar». Mientras espera no hay
 * aviso (T-194, R-153): alcanza el botón «Cerrar al terminar ✕» de la conversación.
 */
function AvisoCerrar() {
  const cerrar = usarEstado((s) => s.cerrarAlTerminar)
  const [ahora, setAhora] = useState(() => Date.now())
  useEffect(() => {
    if (cerrar.apagaEn === null) return
    setAhora(Date.now())
    const t = setInterval(() => setAhora(Date.now()), 500)
    return () => clearInterval(t)
  }, [cerrar.apagaEn])
  if (!cerrar.armado || cerrar.apagaEn === null) return null
  return (
    <div
      className="aviso-flotante fijo"
      data-estado="espera"
      role="alert"
      aria-label="Iridium se va a cerrar"
    >
      <Icono nombre="reloj" />
      <b className="t">{`La IA terminó: Iridium se cierra en ${cuentaRegresiva(cerrar.apagaEn - ahora)}`}</b>
      <span className="d">Las conversaciones quedan guardadas.</span>
      <div className="pie">
        <button
          type="button"
          className="boton principal chico"
          onClick={() => void window.iridium.ponerCerrarAlTerminar(false)}
        >
          No cerrar
        </button>
      </div>
    </div>
  )
}

/** Una versión de Iridium no pudo salir a GitHub (T-412): qué pasó y qué hacer. Queda hasta cerrarlo o hasta que salga una. */
function AvisoDeNoSalio({ v }: { v: VersionQueNoSalio }) {
  const { titulo, que, hacer } = textoDeNoSalio(v)
  return (
    <div className="aviso-flotante fijo" data-estado="error" role="alert" data-aviso-no-salio={v.version}>
      <Icono nombre="error" />
      <b className="t">{titulo}</b>
      <span className="d">
        {que} {hacer}
      </span>
      <div className="pie">
        <button
          type="button"
          className="boton principal chico"
          onClick={() => void window.iridium.noSalioVisto(v.version)}
        >
          Entendido
        </button>
      </div>
    </div>
  )
}

/** La versión lista no encontró un hueco en su plazo (T-430): qué falta, y cómo ponerla ya. */
function AvisoDeEntrada({ v }: { v: EntradaVista }) {
  const reiniciarAhora = usarEstado((s) => s.reiniciarAhora)
  const { titulo, que, hacer } = textoDelAvisoDeEntrada(v)
  return (
    <div className="aviso-flotante fijo" role="status" data-aviso-entrada>
      <Icono nombre="bajar" />
      <b className="t">{titulo}</b>
      <span className="d">
        {que} {hacer}
      </span>
      <div className="pie">
        <button
          type="button"
          className="boton sin-fondo chico"
          onClick={() => void window.iridium.entradaVisto()}
        >
          Ahora no
        </button>
        <button
          type="button"
          className="boton principal chico"
          onClick={() => {
            void window.iridium.entradaVisto()
            reiniciarAhora()
          }}
        >
          Actualizar ahora
        </button>
      </div>
    </div>
  )
}

export function Avisos() {
  const avisos = usarEstado((s) => s.avisos)
  const delArranque = usarEstado((s) => s.arranque?.aviso) ?? []
  const armados = usarEstado((s) => s.arranque?.armados) ?? []
  const quitar = usarEstado((s) => s.quitarAviso)
  const deEjecutar = usarEstado((s) => s.avisoEjecutar)
  const dePlugins = usarPlugins((s) => s.avisos)
  const deTienda = usarInstalar((s) => s.aviso)
  const noSalio = usarEstado((s) => s.noSalio)
  const turno = useAvisoDelTurno()
  const entrada = usarEstado((s) => (s.entrada?.aviso && !s.reiniciando ? s.entrada : null))
  const apagar = usarEstado((s) => (s.apagar.armado && s.apagar.apagaEn !== null) || !!s.apagar.fallo)
  const cerrar = usarEstado((s) => s.cerrarAlTerminar.armado && s.cerrarAlTerminar.apagaEn !== null)
  // A la izquierda de la conversación que esté a la vista (la del proyecto, la general o la de Skills): no tapa el
  // cuadro para escribir (D-032).
  const seccion = usarEstado((s) => s.seccion)
  const ruta = usarEstado((s) => (s.seccion === 'proyecto' ? s.proyectoAbierto : null))
  const ancho = useAnchoConversacion(
    ruta
      ? { proyecto: ruta }
      : seccion === 'skills' || seccion === 'biblioteca'
        ? 'skills'
        : seccion === 'proyecto' || seccion === 'tienda' // la Tienda no tiene conversación: van a la esquina
          ? null
          : 'general',
  )
  useEffect(() => {
    const ultimo = avisos.at(-1)
    if (!ultimo) return
    const alTeclado = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) quitar(ultimo.id)
    }
    window.addEventListener('keydown', alTeclado)
    return () => window.removeEventListener('keydown', alTeclado)
  }, [avisos, quitar])
  if (
    avisos.length === 0 &&
    delArranque.length === 0 &&
    armados.length === 0 &&
    !deEjecutar &&
    !deTienda &&
    !noSalio &&
    !entrada &&
    dePlugins.length === 0 &&
    !turno &&
    !apagar &&
    !cerrar
  )
    return null
  return (
    <section className="avisos" aria-label="Avisos de las sesiones" style={{ right: ancho + 12 }}>
      {turno && <AvisoDelTurnoUsuario />}
      {cerrar && <AvisoCerrar />}
      {apagar && <AvisoApagar />}
      {noSalio && <AvisoDeNoSalio v={noSalio} />}
      {entrada && <AvisoDeEntrada v={entrada} />}
      {avisos.map((a) => (
        <Aviso key={a.id} a={a} />
      ))}
      {deEjecutar && <AvisoDeEjecutar a={deEjecutar} />}
      {deTienda && <AvisoDeTienda a={deTienda} />}
      {dePlugins.map((a) => (
        <AvisoDePlugin key={a.id} a={a} />
      ))}
      {/* El último, pegado a la barra de abajo y a todo el ancho (R-187): sus renglones se leen enteros. */}
      {(delArranque.length > 0 || armados.length > 0) && (
        <AvisoArranque filas={delArranque} armados={armados} />
      )}
    </section>
  )
}

/** F-6: «Alfa y Beta están trabajando. Cerrar las frena.» (y las consolas corriendo, I-10). Cancelar tiene el foco. */
export function ConfirmarCierre() {
  const cierre = usarEstado((s) => s.cierre)
  const ponerCierre = usarEstado((s) => s.ponerCierre)
  const lista = usarEstado((s) => s.lista)
  const reiniciando = usarEstado((s) => s.reiniciando)
  const esperar = usarEstado((s) => s.esperarParaReiniciar)
  const cancelar = useRef<HTMLButtonElement>(null)
  const [cerrando, setCerrando] = useState(false)
  useEffect(() => {
    if (!cierre) return
    cancelar.current?.focus()
    const alTeclado = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        ponerCierre(null)
      }
    }
    window.addEventListener('keydown', alTeclado)
    return () => window.removeEventListener('keydown', alTeclado)
  }, [cierre, ponerCierre])
  if (!cierre) return null
  const nombres = cierre.trabajando.map((r) => tarjetaDe(lista, r)?.nombre ?? r.split(/[\\/]/).pop() ?? r)
  const { titulo, texto } = textoDeCierre(nombres, cierre.consolas, reiniciando, cierre.encargos)
  return (
    <div className="velo capa-cuadro">
      <div
        className="cuadro"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="cierre-t"
        aria-describedby="cierre-d"
      >
        <h2 id="cierre-t">{titulo}</h2>
        <p id="cierre-d">{texto}</p>
        <div className="pie">
          <button
            ref={cancelar}
            type="button"
            className="boton sin-fondo"
            disabled={cerrando}
            onClick={() => ponerCierre(null)}
          >
            Cancelar
          </button>
          {/* Esperar espera a las sesiones: con solo consolas (que pueden no terminar nunca), no va. */}
          {reiniciando && nombres.length > 0 && (
            <button
              type="button"
              className="boton secundario"
              disabled={cerrando}
              title="La versión nueva queda lista: Iridium se reinicia solo cuando terminen"
              onClick={esperar}
            >
              Esperar
            </button>
          )}
          {/* Cerrar cuando termine (T-186): como Esperar, pero sin versión nueva; Iridium se cierra solo. */}
          {!reiniciando && nombres.length > 0 && (
            <button
              type="button"
              className="boton secundario"
              disabled={cerrando}
              title="Iridium espera a que la IA termine y se cierra solo; el avance solo no empieza nada nuevo"
              onClick={() => {
                ponerCierre(null)
                void window.iridium.ponerCerrarAlTerminar(true)
              }}
            >
              Cerrar cuando termine
            </button>
          )}
          <button
            type="button"
            className="boton principal peligroso"
            disabled={cerrando}
            onClick={() => {
              setCerrando(true)
              void window.iridium.cerrarIgual()
            }}
          >
            {cerrando
              ? nombres.length > 0
                ? 'Frenando…'
                : 'Cerrando…'
              : reiniciando
                ? 'Reiniciar igual'
                : 'Cerrar igual'}
          </button>
        </div>
      </div>
    </div>
  )
}
