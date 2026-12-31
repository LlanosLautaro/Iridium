// Lo que está siempre (04-ux.md › W-1, D-041), como el marco de las maquetas (DI-I3, tanda 4): arriba el inicio y la
// barra de proyectos, a la izquierda la de secciones (cambia entre el inicio y el proyecto abierto) y abajo la de estado.
import {
  type PointerEvent as EventoPuntero,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { estadoActualizar, queHacerSolo, tiempoArmando } from '../../compartido/actualizar'
import {
  conEsperas,
  copiasTrabajandoDe,
  quedaEsperando,
  trabajoEn,
  turnosEsperados,
} from '../../compartido/avanzando'
import { textoDeCuenta } from '../../compartido/cuentas'
import type { ActualizarSolo, EstadoMotor, FichaSesion } from '../../compartido/puente'
import { tarjetaDe, totalBandeja, usarEstado, vistaDe } from '../estado'
import { nombreDeSeccion, SECCIONES, SECCIONES_PROYECTO, type SeccionDeProyecto } from '../secciones'
import { ejecutarProyecto, nombreEjecutar } from '../secciones/proyecto/ejecutar'
import { mismaRuta } from '../secciones/proyecto/enlaces'
import { flechasDe, useGit, useSincronizando } from '../secciones/proyecto/Git'
import { useFrentesConAvance } from '../secciones/proyecto/Mapa'
import { ConfirmacionesDePlugins } from '../secciones/proyecto/PanelPlugin'
import { prendidos, useEscucharPlugins, usePlugins } from '../secciones/proyecto/plugins'
import { usarNovedadesProyecto, useNovedadesDe } from '../secciones/proyecto/sin-ver-novedades'
import { Cuenta } from '../ui/Cuenta'
import { Icono, type NombreIcono } from '../ui/Icono'
import { Ajustes } from './Ajustes'
import { Avisos, ConfirmarCierre } from './Avisos'
import { usarNovedades, useHayNovedades } from './ajustes/novedades'
import { PanelConsolas, SenalConsolas } from './Consolas'
import { useEscucharDemo } from './demo/estadoDemo'
import { FinDemo } from './demo/FinDemo'
import { GuiaDemo } from './demo/GuiaDemo'
import { GuiaSeccion } from './demo/GuiaSeccion'
import { RetomarDemo } from './demo/RetomarDemo'
import { TrabajandoEnLaBarra } from './Trabajando'
import { UsoEnLaBarra } from './Uso'

const SIN_PREGUNTAS = { sinResponder: 0, frenan: 0 }

function BotonActividad({
  activa,
  nombre,
  detalle,
  icono,
  n,
  queCuenta = 'abiertos',
  punto = 'gris',
  cifra = 0,
  gira = false,
  alerta = false,
  robot = false,
  demo,
  clase,
  alTocar,
}: {
  activa: boolean
  nombre: string
  detalle: string
  icono: NombreIcono
  n: number
  /** Qué cuenta el número, para el lector de pantalla. */
  queCuenta?: string
  /** El color del punto: en el acento si algo espera al usuario, naranja si frena (D-197); gris si espera a la IA. */
  punto?: 'gris' | 'acento' | 'ambar'
  /** Un número a la vista, en vez del punto: los cambios sin guardar de Git (T-152). */
  cifra?: number
  /** Algo se está haciendo ahora: Git sincronizándose con GitHub (T-152). */
  gira?: boolean
  /** Algo salió mal y hay que mirarlo: Git no pudo juntar lo de las dos PC (D-222). En naranja. */
  alerta?: boolean
  /** El avance solo tiene algo para tomar en este proyecto: el robot abajo a la derecha de Frentes (R-137). */
  robot?: boolean
  /** La marca de la demo (`seccion-mapa`…): el globo de la vuelta apunta acá. */
  demo?: string
  /** Una clase más, para ubicarlo en la barra. */
  clase?: string | undefined
  alTocar: () => void
}) {
  return (
    <button
      type="button"
      className={`${activa ? 'act elegida' : 'act'}${clase ? ` ${clase}` : ''}`}
      title={`${nombre}${detalle}${n > 0 ? ` · ${n} ${queCuenta}` : ''}`}
      aria-label={`${nombre}${n > 0 ? `, ${n} ${queCuenta}` : ''}${robot ? ', la IA avanza sola' : ''}`}
      aria-current={activa ? 'page' : undefined}
      data-demo={demo}
      onClick={alTocar}
    >
      <Icono nombre={icono} />
      {/* Un punto, el número está en el nombre: la Bandeja, si algo espera al usuario (R-103; en el acento, naranja si
      frena, como el inicio), y los comentarios abiertos de la Revisión, gris: esperan a la IA, no al usuario (R-50). */}
      {(n > 0 || alerta) && cifra === 0 && (
        <span className={alerta ? 'punto ambar' : punto === 'gris' ? 'punto' : `punto ${punto}`} />
      )}
      {cifra > 0 && (
        <span className={alerta ? 'cifra-act ambar' : 'cifra-act'}>{cifra > 99 ? '99+' : cifra}</span>
      )}
      {robot && (
        <span className="robot-act" aria-hidden="true">
          <Icono nombre="robot" />
        </span>
      )}
      {gira && (
        <span className="gira-act" aria-hidden="true">
          <Icono nombre="sync" gira />
        </span>
      )}
    </button>
  )
}

/**
 * El ⚙ de abajo, en cualquier pantalla: abre la ventana de Ajustes (AJ-W1); dentro de un proyecto, en «Este proyecto»
 * (W-3, AB-4). Con novedades de Iridium sin ver, el punto del acento y, al tocarlo, Acerca de (NV-I1).
 */
function BotonAjustes({ seccion }: { seccion?: 'proyecto' }) {
  const abierta = usarEstado((s) => s.ajustes.abierta)
  const abrirAjustes = usarEstado((s) => s.abrirAjustes)
  const novedades = useHayNovedades()
  return (
    <button
      type="button"
      className={abierta ? 'act elegida boton-ajustes' : 'act boton-ajustes'}
      title={novedades ? 'Ajustes (Ctrl+,) · novedades de Iridium sin ver' : 'Ajustes (Ctrl+,)'}
      aria-label={novedades ? 'Ajustes, novedades de Iridium sin ver' : 'Ajustes'}
      aria-haspopup="dialog"
      onClick={() => abrirAjustes(novedades ? 'acerca' : seccion)}
    >
      <Icono nombre="ajustes" />
      {novedades && <span className="punto acento" />}
    </button>
  )
}

/** Cada cuánto la barra relee el git del proyecto abierto, para el número de la pestaña Git. */
const GIT_BARRA_MS = 10_000

/**
 * La pestaña Git (T-152), como VS Code: el número de cambios sin guardar y, mientras habla con GitHub, el ícono que
 * gira. Lo que falta bajar o subir va al pasar el mouse.
 */
function useGitDeLaBarra(ruta: string | null): {
  cambios: number
  sincronizando: boolean
  alerta: boolean
  detalle: string
} {
  const [g] = useGit(ruta ?? '', ruta !== null, GIT_BARRA_MS)
  const sincronizando = useSincronizando(ruta)
  if (!ruta) return { cambios: 0, sincronizando: false, alerta: false, detalle: '' }
  const ok = g?.tipo === 'ok' ? g : null
  const flechas = ok ? flechasDe(ok.remoto).trim() : ''
  // Si las dos PC no se pudieron juntar (D-222), la pestaña lo avisa en naranja y dice por qué al pasar el mouse.
  const s = ok?.remoto.tipo === 'remoto' ? ok.remoto.sincronia : null
  const alerta = s !== null && (s.resultado === 'choca' || s.resultado === 'separada')
  const detalle = sincronizando
    ? ' · sincronizando con GitHub'
    : alerta
      ? ` · ${s?.motivo ?? 'esta PC y GitHub tienen commits distintos'}`
      : flechas
        ? ` · para sincronizar: ${flechas}`
        : ''
  return {
    cambios: ok?.cambios.length ?? 0,
    sincronizando,
    alerta,
    detalle,
  }
}

/**
 * Lo sin ver de Novedades en el proyecto abierto (T-214): lo del cartel «Mientras no estabas» de ese proyecto que no
 * se miró en la sección. Se cuenta con el arranque, que la ventana ya tiene al día.
 */
function useNovedadesDeLaBarra(ruta: string | null): number {
  const cargar = usarNovedadesProyecto((s) => s.cargar)
  useEffect(() => {
    void cargar()
  }, [cargar])
  return useNovedadesDe(ruta).sinVer
}

/** La barra de secciones (D-041): en el inicio, Proyectos, Skills e Ideas (D-111); dentro de un proyecto, las suyas. */
function BarraActividad() {
  const seccion = usarEstado((s) => s.seccion)
  const hayTienda = usarEstado((s) => s.hayTienda)
  const lista = usarEstado((s) => s.lista)
  const ruta = usarEstado((s) => s.proyectoAbierto)
  const seccionProyecto = usarEstado((s) => (ruta ? vistaDe(s.vistas, ruta).seccion : null))
  const irA = usarEstado((s) => s.irA)
  const irASeccion = usarEstado((s) => s.irASeccion)
  const tarjeta = tarjetaDe(lista, ruta)
  const revision = tarjeta?.revision ?? 0
  const { sinResponder, frenan } = tarjeta?.preguntas ?? SIN_PREGUNTAS
  const git = useGitDeLaBarra(seccion === 'proyecto' ? ruta : null)
  const solos = useFrentesConAvance(seccion === 'proyecto' ? ruta : null)
  const novedadesN = useNovedadesDeLaBarra(seccion === 'proyecto' ? ruta : null)
  // Mientras se mira Novedades, lo que llega se ve ahí: el punto espera a que salgas.
  const sinVer = seccionProyecto === 'novedades' ? 0 : novedadesN
  const plugins = prendidos(usePlugins(seccion === 'proyecto' ? ruta : null))
  if (seccion === 'proyecto' && ruta) {
    const boton = (s: SeccionDeProyecto) => (
      <BotonActividad
        key={s.id}
        activa={seccionProyecto === s.id}
        nombre={nombreDeSeccion(s, tarjeta)}
        detalle={
          s.id === 'revision' && revision > 0
            ? ` · ${revision} ${revision === 1 ? 'abierto, espera' : 'abiertos, esperan'} a la IA`
            : s.id === 'pendientes' && frenan > 0
              ? ` · ${frenan === 1 ? 'una frena' : `${frenan} frenan`} el proyecto`
              : s.id === 'git'
                ? git.detalle
                : s.id === 'mapa' && solos > 0
                  ? ` · la IA avanza sola en ${solos === 1 ? 'un frente' : `${solos} frentes`}`
                  : s.id === 'novedades' && sinVer > 0
                    ? ' · lo que la IA avanzó sola mientras no estabas'
                    : ''
        }
        icono={s.icono}
        n={
          s.id === 'revision'
            ? revision
            : s.id === 'pendientes'
              ? sinResponder
              : s.id === 'git'
                ? git.cambios
                : s.id === 'novedades'
                  ? sinVer
                  : 0
        }
        queCuenta={
          s.id === 'pendientes'
            ? 'sin responder'
            : s.id === 'git'
              ? git.cambios === 1
                ? 'cambio sin guardar'
                : 'cambios sin guardar'
              : s.id === 'novedades'
                ? 'sin ver'
                : revision === 1
                  ? 'abierto'
                  : 'abiertos'
        }
        cifra={s.id === 'git' ? git.cambios : 0}
        gira={s.id === 'git' && git.sincronizando}
        alerta={s.id === 'git' && git.alerta}
        robot={s.id === 'mapa' && solos > 0}
        demo={`seccion-${s.id}`}
        clase={s.grupo === 'pie' ? 'boton-pie' : undefined}
        punto={
          s.id === 'pendientes' ? (frenan > 0 ? 'ambar' : 'acento') : s.id === 'novedades' ? 'acento' : 'gris'
        }
        alTocar={() => irASeccion(ruta, s.id)}
      />
    )
    const visibles = SECCIONES_PROYECTO.filter((s) => !s.soloSi || (tarjeta && s.soloSi(tarjeta)))
    // Dos grupos (W-3): lo que se sigue y, debajo de una línea, el proyecto por dentro.
    return (
      <nav className="actividad" aria-label="Secciones del proyecto">
        {visibles.filter((s) => s.grupo === 'sigue').map(boton)}
        {visibles.some((s) => s.grupo === 'sigue') && <div className="sep" />}
        {visibles.filter((s) => s.grupo === 'dentro' && s.id !== 'skills').map(boton)}
        {/* Un plugin prendido es una sección más, después de Scripts (frente Plugins, `ux.md` › El panel), separado
            del proyecto por una línea, como los otros grupos (R-160). */}
        {plugins.length > 0 && <div className="sep sep-plugins" />}
        {plugins.map((p) => (
          <BotonActividad
            key={`plugin:${p.carpeta}`}
            activa={seccionProyecto === `plugin:${p.carpeta}`}
            nombre={p.nombre}
            detalle={p.descripcion ? ` · ${p.descripcion}` : ''}
            icono={p.icono as NombreIcono}
            n={0}
            alTocar={() => irASeccion(ruta, `plugin:${p.carpeta}`)}
          />
        ))}
        {visibles.filter((s) => s.id === 'skills').map(boton)}
        {/* Ejecutar Alfa (frente Abrir, AB-1): abajo, encima de los ajustes, si el proyecto marca lo que abre. */}
        {tarjeta?.ejecutar && (
          <button
            type="button"
            className="act boton-ejecutar"
            data-demo="ejecutar"
            title={`${nombreEjecutar(tarjeta)} · ${tarjeta.ejecutar.detalle}`}
            aria-label={nombreEjecutar(tarjeta)}
            onClick={() => void ejecutarProyecto(tarjeta)}
          >
            <Icono nombre="play" />
          </button>
        )}
        {visibles.filter((s) => s.grupo === 'pie').map(boton)}
        <BotonAjustes seccion="proyecto" />
      </nav>
    )
  }
  return (
    <nav className="actividad" aria-label="Secciones">
      {SECCIONES.filter((s) => !s.soloConTienda || hayTienda).map((s) => (
        <BotonActividad
          key={s.id}
          activa={seccion === s.id}
          nombre={s.nombre}
          detalle={` (Ctrl+${s.atajo})`}
          icono={s.icono}
          n={0}
          demo={`seccion-${s.id}`}
          alTocar={() => irA(s.id)}
        />
      ))}
      <BotonAjustes />
    </nav>
  )
}

/**
 * El estado de una sesión con ícono y palabra (H-2), como Señal (PZ-7): trabajando · esperando lo que dejó de fondo
 * (T-65) · terminada (con sus preguntas, en ámbar) · error (en rojo). Las preguntas que dejó el turno cuentan mientras
 * sigan sin responder (R-98): con `sinResponder`, las que ya respondiste no se cuentan.
 */
export function SenalSesion({ ficha, sinResponder }: { ficha: FichaSesion; sinResponder?: number }) {
  if (ficha.estado === 'trabajando')
    return (
      <span className="senal verde">
        <Icono nombre="sync" gira />
        Trabajando
      </span>
    )
  if (ficha.estado === 'error')
    return (
      <span className="senal rojo" title={ficha.motivo ?? undefined}>
        <Icono nombre="error" />
        Error
      </span>
    )
  if (ficha.fondo?.length)
    return (
      <span className="senal" title={`Esperando lo que dejó de fondo: ${ficha.fondo.join(' · ')}`}>
        <Icono nombre="sync" gira />
        Esperando
      </span>
    )
  const n = Math.min(ficha.preguntas.length, sinResponder ?? Number.POSITIVE_INFINITY)
  if (n > 0)
    return (
      <span className="senal ambar">
        <Icono nombre="espera" />
        {n} {n === 1 ? 'pregunta' : 'preguntas'}
      </span>
    )
  return (
    <span className="senal">
      <Icono nombre="check" />
      Terminada
    </span>
  )
}

/** «Esperando», y qué al pasar el mouse: un programa que lanzó la IA (T-391), lo que dejó de fondo (T-395) o su turno (T-404). */
export function SenalEspera({ esperan, corto }: { esperan: readonly string[]; corto?: string | undefined }) {
  return (
    <span className={corto ? 'senal avanzando' : 'senal'} title={esperan.join('\n')}>
      <Icono nombre="sync" gira />
      <span className="paso-t">
        {esperan.length > 1 ? `${esperan.length} esperando` : corto ? `Esperando · ${corto}` : 'Esperando'}
      </span>
    </span>
  )
}

/**
 * El botón de arriba a la izquierda (D-041, R-22): el inicio, con un punto si algo espera en algún proyecto (04-ux.md ›
 * Un número que manda); gris, o ámbar si algo frena. El número, al pasar el mouse (R-50).
 */
function BotonInicio() {
  const seccion = usarEstado((s) => s.seccion)
  const lista = usarEstado((s) => s.lista)
  const irAlInicio = usarEstado((s) => s.irAlInicio)
  const { n, frenan } = totalBandeja(lista)
  const detalle = n > 0 ? `, ${textoDeCuenta(n, frenan)}` : ''
  return (
    <button
      type="button"
      className="boton-menu"
      title={`Inicio${detalle}`}
      aria-label={`Inicio${detalle}`}
      // Resaltado en cualquier sección del inicio (R-125): Proyectos, Ideas y Skills; no dentro de un proyecto.
      aria-current={seccion !== 'proyecto' ? 'page' : undefined}
      onClick={irAlInicio}
    >
      <Icono nombre="inicio" />
      {n > 0 && <span className={frenan > 0 ? 'punto ambar' : 'punto acento'} />}
    </button>
  )
}

/**
 * El estado de un proyecto en su pestaña (D-043, W-4): trabajando, esperando (lo de fondo, un programa o su turno) o con error; si no, su cuenta de la bandeja (la
 * misma regla de color que el inicio) o, sin nada, terminada si todavía no se vio. Si no hay nada de eso, solo el
 * nombre. Las IA de sus copias en paralelo también cuentan (R-195), como en la tarjeta: «2 trabajando», con cuál es
 * cuál al pasar el mouse.
 */
export function EstadoPestana({
  ficha,
  copias = [],
  preguntas,
}: {
  ficha: FichaSesion | null
  copias?: readonly FichaSesion[]
  preguntas: { sinResponder: number; frenan: number }
}) {
  const t = trabajoEn(ficha, copias)
  if (copias.some((c) => c.estado === 'trabajando' && !c.programa)) {
    const n = t.lineas.length
    return (
      <span className="senal verde" title={[...t.lineas, ...t.esperan].join('\n')}>
        <Icono nombre="sync" gira />
        {n === 1 ? 'Trabajando' : `${n} trabajando`}
      </span>
    )
  }
  if (ficha?.estado === 'trabajando' || ficha?.estado === 'error') return <SenalSesion ficha={ficha} />
  // Solo un programa que lanzó una IA, lo que dejó de fondo o su turno: nadie trabaja, se espera (T-391, T-395, T-404).
  if (t.esperan.length > 0) return <SenalEspera esperan={t.esperan} />
  if (preguntas.sinResponder > 0) return <Cuenta n={preguntas.sinResponder} frenan={preguntas.frenan} />
  if (ficha) return <SenalSesion ficha={ficha} sinResponder={preguntas.sinResponder} />
  return null
}

/**
 * La barra de título propia (D-041): el inicio y la barra de proyectos, una pestaña por cada proyecto abierto, con su
 * ícono (Q-62), que queda aunque no trabaje (D-043); tocar una abre el proyecto y × la cierra (salvo mientras la IA
 * trabaja); arrastrar una pestaña la cambia de lugar, y el orden se recuerda (R-102). La ventana se arrastra desde el
 * espacio libre; los tres botones de la derecha los dibuja Windows.
 */
function BarraTitulo() {
  const soloFichas = usarEstado((s) => s.fichas)
  const programas = usarEstado((s) => s.programas)
  const encargos = usarEstado((s) => s.encargos)
  const fichas = useMemo(
    () => conEsperas(soloFichas, programas, turnosEsperados(encargos)),
    [soloFichas, programas, encargos],
  )
  const lista = usarEstado((s) => s.lista)
  const guardadas = usarEstado((s) => s.preferencias.pestanas)
  const seccion = usarEstado((s) => s.seccion)
  const abierto = usarEstado((s) => s.proyectoAbierto)
  const abrirProyecto = usarEstado((s) => s.abrirProyecto)
  const cerrarPestana = usarEstado((s) => s.cerrarPestana)
  const guardarPreferencias = usarEstado((s) => s.guardarPreferencias)
  const fila = useRef<HTMLDivElement>(null)
  const recienArrastrada = useRef(false)
  // Las pestañas que se suman con Iridium abierta entran con un movimiento (Q-351); las de al abrir, quietas.
  const montada = useRef(Date.now())
  const conocidas = useRef(new Set<string>())
  const nuevas = useRef(new Set<string>())
  // Las guardadas que siguen en la carpeta, más las sesiones que arrancaron sin abrir el proyecto y el abierto.
  const rutas = guardadas.filter((r) => lista?.tipo !== 'lista' || tarjetaDe(lista, r))
  // La sesión de la copia de un frente en paralelo (PA-7) no es un proyecto: se ve en el selector de su conversación.
  // La de la copia cuenta en la pestaña de su proyecto (R-195), que se abre aunque solo trabaje la copia.
  const sesiones = fichas
    .map((f) => (f.deProyecto && (f.estado === 'trabajando' || quedaEsperando(f)) ? f.deProyecto : f.ruta))
    .filter((r) => lista?.tipo !== 'lista' || tarjetaDe(lista, r))
  for (const r of [...sesiones, ...(abierto ? [abierto] : [])]) if (!rutas.includes(r)) rutas.push(r)
  /**
   * El arrastre propio de las pestañas (Pulido, D-197), como la maqueta (`pulido.js`): la pestaña sigue al mouse y las
   * que pasa se corren para dejarle lugar; al soltar queda ahí y el orden se guarda; Escape la vuelve a su lugar.
   * Empieza después de unos píxeles, así un clic sigue eligiendo la pestaña.
   */
  const empezarArrastre = (e: EventoPuntero<HTMLDivElement>, ruta: string) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('.cerrar') || !fila.current) return
    const p = e.currentTarget
    const pestanas = [...fila.current.children] as HTMLElement[]
    const inicio = pestanas.indexOf(p)
    const cajas = pestanas.map((x) => x.getBoundingClientRect())
    const caja = cajas[inicio]
    if (inicio < 0 || !caja) return
    const paso = caja.width + 2
    const x0 = e.clientX
    const id = e.pointerId
    const minimo = (cajas[0]?.left ?? caja.left) - caja.left
    const maximo = (cajas.at(-1)?.right ?? caja.right) - caja.right
    let destino = inicio
    let arrastrando = false
    let cancelado = false
    const correr = (dx: number) => {
      p.style.transform = `translateX(${dx}px)`
      const centro = caja.left + caja.width / 2 + dx
      destino = cajas.findIndex((c) => centro < c.right)
      if (destino < 0) destino = pestanas.length - 1
      pestanas.forEach((x, i) => {
        if (x === p) return
        const corre = inicio < destino ? i > inicio && i <= destino : i >= destino && i < inicio
        x.style.transform = corre ? `translateX(${inicio < destino ? -paso : paso}px)` : ''
      })
    }
    const mover = (ev: PointerEvent) => {
      if (ev.pointerId !== id || cancelado) return
      // No pasa de la primera ni de la última: la barra corta lo que sale.
      const dx = Math.min(Math.max(ev.clientX - x0, minimo), maximo)
      if (!arrastrando) {
        if (Math.abs(ev.clientX - x0) < 5) return
        arrastrando = true
        p.classList.add('arrastrada')
        p.setPointerCapture(id)
      }
      correr(dx)
    }
    /** Todas vuelven a su lugar con su transición (Escape, o soltar donde estaba). */
    const volver = () => {
      p.classList.remove('arrastrada')
      for (const x of pestanas) x.style.transform = ''
    }
    const terminar = (ev: PointerEvent) => {
      if (ev.pointerId !== id) return
      window.removeEventListener('pointermove', mover)
      window.removeEventListener('pointerup', terminar)
      window.removeEventListener('pointercancel', terminar)
      window.removeEventListener('keydown', alTeclado, true)
      if (!arrastrando) return
      if (p.hasPointerCapture(id)) p.releasePointerCapture(id)
      // El clic que llega al soltar no elige la pestaña.
      recienArrastrada.current = true
      setTimeout(() => {
        recienArrastrada.current = false
      })
      if (cancelado || ev.type === 'pointercancel' || destino === inicio) {
        volver()
        return
      }
      // El orden nuevo entra antes de pintar: se sacan los corrimientos sin transición y React las pone en su lugar.
      p.classList.remove('arrastrada')
      for (const x of pestanas) {
        x.style.transition = 'none'
        x.style.transform = ''
      }
      const sin = rutas.filter((r) => r !== ruta)
      guardarPreferencias({ pestanas: [...sin.slice(0, destino), ruta, ...sin.slice(destino)] })
      requestAnimationFrame(() => {
        for (const x of pestanas) x.style.transition = ''
      })
    }
    const alTeclado = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape' || !arrastrando || cancelado) return
      ev.preventDefault()
      ev.stopPropagation()
      cancelado = true
      volver()
    }
    window.addEventListener('pointermove', mover)
    window.addEventListener('pointerup', terminar)
    window.addEventListener('pointercancel', terminar)
    window.addEventListener('keydown', alTeclado, true)
  }
  return (
    <header className="titulo">
      <BotonInicio />
      <div className="barra-proyectos" role="tablist" aria-label="Proyectos abiertos" ref={fila}>
        {rutas.map((ruta) => {
          const tarjeta = tarjetaDe(lista, ruta)
          const ficha = fichas.find((f) => f.ruta === ruta && !f.programa) ?? null
          const nombre = tarjeta?.nombre ?? ruta.split(/[\\/]/).pop() ?? ruta
          const activa = seccion === 'proyecto' && abierto === ruta
          if (!conocidas.current.has(ruta)) {
            conocidas.current.add(ruta)
            if (Date.now() - montada.current > 1500) nuevas.current.add(ruta)
          }
          const clase = ['proy', activa && 'elegido', nuevas.current.has(ruta) && 'entra']
            .filter(Boolean)
            .join(' ')
          return (
            <div
              key={ruta}
              className={clase}
              onPointerDown={(e) => empezarArrastre(e, ruta)}
              onClickCapture={(e) => {
                if (recienArrastrada.current) e.stopPropagation()
              }}
            >
              <button
                type="button"
                role="tab"
                aria-selected={activa}
                title={`Abrir ${nombre}`}
                onClick={() => abrirProyecto(ruta)}
              >
                <span className="ico-proy" aria-hidden="true">
                  {tarjeta?.icono ? <img src={tarjeta.icono} alt="" /> : (tarjeta?.inicial ?? nombre[0])}
                </span>
                <span className="nom">{nombre}</span>
                <EstadoPestana
                  ficha={ficha}
                  copias={copiasTrabajandoDe(fichas, ruta)}
                  preguntas={tarjeta?.preguntas ?? SIN_PREGUNTAS}
                />
              </button>
              {ficha?.estado !== 'trabajando' && (
                <button
                  type="button"
                  className="cerrar"
                  title="Cerrar la pestaña (la conversación queda para Continuar)"
                  aria-label={`Cerrar ${nombre}`}
                  onClick={() => cerrarPestana(ruta)}
                >
                  <Icono nombre="x" />
                </button>
              )}
            </div>
          )
        })}
      </div>
      <div className="arrastre" />
      <div className="botones-ventana" aria-hidden="true" />
    </header>
  )
}

/**
 * Claude abajo solo cuando falla (D-108, R-21): sin sesión, en rojo, y tocarlo inicia sesión (CO-I1); con una clave
 * de API en vez de la suscripción, en ámbar; si no arranca, en rojo. Verificando o listo, nada. Si Codex tiene sesión
 * se sigue trabajando con él: la falta de Claude se dice en gris, sin alarma (R-186).
 */
function SenalClaude({ motor }: { motor: EstadoMotor }) {
  const iniciando = usarEstado((s) => s.iniciandoSesion)
  const iniciarSesion = usarEstado((s) => s.iniciarSesion)
  const conCodex = motor.codex !== undefined
  const falta = conCodex ? 'senal' : 'senal rojo'
  switch (motor.tipo) {
    case 'verificando':
    case 'listo':
      return null
    case 'sin-sesion':
      return (
        <button
          type="button"
          className={falta}
          disabled={iniciando}
          title={
            conCodex
              ? 'Mientras tanto se trabaja con Codex. Abre el navegador para entrar con tu cuenta de Claude'
              : 'Abre el navegador para entrar con tu cuenta de Claude, como desde VS Code'
          }
          onClick={iniciarSesion}
        >
          <Icono nombre={iniciando ? 'sync' : conCodex ? 'info' : 'error'} gira={iniciando} />
          {iniciando ? 'Esperando el navegador…' : 'Claude sin sesión · Iniciar sesión'}
        </button>
      )
    case 'clave-api':
      return (
        <span
          className="senal ambar"
          title={`Claude Code usa una clave de API (${motor.origen}) en vez de tu suscripción: gastaría por uso`}
        >
          <Icono nombre="espera" />
          Clave de API, no la suscripción
        </span>
      )
    case 'falla':
      return (
        <span className={falta} title={conCodex ? `Se trabaja con Codex. ${motor.motivo}` : motor.motivo}>
          <Icono nombre={conCodex ? 'info' : 'error'} />
          Claude no arranca
        </span>
      )
  }
}

/**
 * Actualizar (R-12, T-46, 04-ux.md › W-1 y F-7): un solo botón junta «Armar» y «Reiniciar ahora». Con una versión
 * lista, reinicia (con F-6 si hay sesiones trabajando); sin ella, arma sin consola a la vista y reinicia sola al
 * terminar. Mientras la IA del código de Iridium trabaja, no arma: tomaría su trabajo a mitad de camino.
 * Además lo hace solo (T-67, `queHacerSolo`): arma cuando los cambios están commiteados y la IA de Iridium lleva un rato
 * libre, y reinicia cuando ninguna IA trabaja ni espera y nadie usa Iridium hace unos minutos (la PC puede seguir en uso).
 * Con eso prendido (R-183), el botón aparece solo cuando falta reiniciar; mientras arma, la barra dice «Preparando la
 * versión nueva». Apagado (las pruebas), el botón también arma.
 */
function Actualizar() {
  const sinArmar = usarEstado((s) => s.sinArmar)
  const version = usarEstado((s) => s.versionNueva)
  const iaTrabajando = usarEstado((s) =>
    s.fichas.some(
      (f) => sinArmar !== null && f.estado === 'trabajando' && mismaRuta(f.ruta, sinArmar.carpeta),
    ),
  )
  // El programa de un encargo también (T-348): al cerrar cuenta como trabajando, y «Esperar» volvería a preguntar.
  const algunPrograma = usarEstado((s) => s.programas.length > 0)
  const algunaTrabajando = usarEstado((s) => s.fichas.some((f) => f.estado === 'trabajando')) || algunPrograma
  const ocupada = (f: FichaSesion) => f.estado === 'trabajando' || !!f.fondo?.length
  const iaIridiumOcupada = usarEstado((s) =>
    s.fichas.some((f) => sinArmar !== null && ocupada(f) && mismaRuta(f.ruta, sinArmar.carpeta)),
  )
  // Una consola corriendo (un `pnpm dev`) también: reiniciar solo la cortaría (I-10).
  const algunaOcupada =
    usarEstado((s) => s.fichas.some(ocupada) || s.consolas.some((c) => c.estado === 'corriendo')) ||
    algunPrograma
  const reiniciando = usarEstado((s) => s.reiniciando)
  const reiniciarAhora = usarEstado((s) => s.reiniciarAhora)
  const pedido = usarEstado((s) => s.actualizarPedido)
  const ponerPedido = usarEstado((s) => s.ponerActualizarPedido)
  const alTerminar = usarEstado((s) => s.reiniciarAlTerminar)
  const [error, setError] = useState<string | null>(null)
  const [ahora, setAhora] = useState(() => Date.now())
  const estado = estadoActualizar({ sinArmar, version, iaTrabajando })
  const [solo, setSolo] = useState<ActualizarSolo | null>(null)
  /** El commit que se armó solo: si falla, no se reintenta solo hasta que haya otro. */
  const [armadoSolo, setArmadoSolo] = useState<string | null>(null)
  const accion = solo
    ? queHacerSolo({
        sinArmar,
        version,
        iaIridiumOcupada,
        algunaOcupada,
        fallido: sinArmar?.fallo ? armadoSolo : null,
      })
    : null
  const pendienteCommit = sinArmar?.pendiente?.commit ?? null

  useEffect(() => {
    void window.iridium.actualizarSolo().then(setSolo)
  }, [])
  // Armar solo: si sigue así todo el rato de espera (la IA no vuelve a trabajar ni llega otro commit).
  useEffect(() => {
    if (accion !== 'armar' || !solo || pedido) return
    const t = setTimeout(() => {
      setArmadoSolo(pendienteCommit)
      void window.iridium.armar()
    }, solo.esperaMs)
    return () => clearTimeout(t)
  }, [accion, solo, pedido, pendienteCommit])
  // Reiniciar solo: se mira cada tanto si Iridium lleva el rato sin usarse; mientras se la usa, se espera.
  useEffect(() => {
    if (accion !== 'reiniciar' || !solo || reiniciando || alTerminar) return
    let vivo = true
    const mirar = async () => {
      const sinUsar = (await window.iridium.segundosSinUso()) >= solo.quietoSeg
      if (vivo && sinUsar) reiniciarAhora()
    }
    const t = setInterval(() => void mirar(), Math.min(15_000, Math.max(250, solo.esperaMs)))
    return () => {
      vivo = false
      clearInterval(t)
    }
  }, [accion, solo, reiniciando, alTerminar, reiniciarAhora])

  // Pedido con Actualizar: apareció la versión que se armó (una lista distinta de la que había) y el script terminó
  // (después de dejar la versión lista todavía sube `main`), se reinicia.
  useEffect(() => {
    if (!pedido) return
    if (version && version.fecha !== pedido.antes && estado.tipo !== 'armando') {
      ponerPedido(null)
      reiniciarAhora()
    } else if (estado.tipo === 'fallo') ponerPedido(null)
  }, [pedido, version, estado.tipo, ponerPedido, reiniciarAhora])
  // «Esperar» en F-6: reinicia cuando ninguna sesión trabaja.
  useEffect(() => {
    if (alTerminar && !algunaTrabajando && version) reiniciarAhora()
  }, [alTerminar, algunaTrabajando, version, reiniciarAhora])
  useEffect(() => {
    if (estado.tipo !== 'armando') return
    const t = setInterval(() => setAhora(Date.now()), 15_000)
    return () => clearInterval(t)
  }, [estado.tipo])

  const armar = async () => {
    setError(null)
    const antes = version?.fecha ?? null
    // El pedido va después: con Reintentar, el fallo de la vez anterior todavía está y lo borraría en el acto. Cuando
    // `armar` responde, el estado nuevo (armando) ya llegó.
    const r = await window.iridium.armar()
    if (r.tipo === 'error') setError(r.mensaje)
    // Con Actualizar solo (R-183), Reintentar vuelve a armar en segundo plano: no reinicia al terminar, aparece el botón.
    else if (!solo) ponerPedido({ antes })
  }
  const actualizar = () => {
    if (estado.tipo === 'disponible' && estado.lista) reiniciarAhora()
    else void armar()
  }
  const cancelar = () => {
    ponerPedido(null)
    void window.iridium.cancelarArmado()
  }
  const verConsola = async () => {
    const r = await window.iridium.verConsolaArmado()
    setError(r.tipo === 'error' ? r.mensaje : null)
  }

  if (error || estado.tipo === 'fallo')
    return (
      <span className="it actualizar-it">
        <span className="senal rojo" title={error ?? (estado.tipo === 'fallo' ? estado.motivo : undefined)}>
          <Icono nombre="error" />
          No se pudo actualizar
        </span>
        <button type="button" className="enlace" onClick={() => void armar()}>
          Reintentar
        </button>
        <button type="button" className="enlace" onClick={() => void verConsola()}>
          Ver la consola
        </button>
      </span>
    )
  // «Actualizando…» solo cuando de verdad empezó: tocaste Actualizar o Iridium se está reiniciando. Mientras la versión
  // nueva se prepara sola, el botón sigue ahí: tocarlo la pone apenas esté.
  if (reiniciando)
    return (
      <span className="it actualizar-it">
        <span className="armando">
          <Icono nombre="sync" gira />
          Actualizando…
        </span>
      </span>
    )
  // Armar en segundo plano (R-183, como VS Code): mientras se prepara, la barra lo dice sin botón; Actualizar aparece
  // cuando solo falta reiniciar.
  if (estado.tipo === 'armando' && !pedido && solo)
    return (
      <span
        className="it actualizar-it"
        title="Se arma en segundo plano y la app se sigue usando. Cuando esté lista aparece Actualizar, que solo reinicia; si no lo tocas, entra sola cuando ninguna IA trabaje y no uses Iridium un rato"
      >
        <span className="armando">
          <Icono nombre="sync" gira />
          Preparando la versión nueva
          <span className="t">{tiempoArmando(estado.desde, ahora) || 'recién empieza'}</span>
        </span>
      </span>
    )
  if (estado.tipo === 'armando' && !pedido)
    return (
      <span className="it actualizar-it">
        <button
          type="button"
          className="boton secundario chico"
          title={`Preparando la versión nueva (${tiempoArmando(estado.desde, ahora) || 'recién empieza'}). Actualizar la pone apenas esté lista`}
          onClick={() => void armar()}
        >
          <Icono nombre="bajar" />
          Actualizar
        </button>
      </span>
    )
  // Con commits sin armar, se arman solos cuando la IA de Iridium queda libre: no hay botón hasta que estén listos.
  // Si ya había una versión lista de antes, el botón pone esa (lo nuevo se arma después).
  const porArmar = estado.tipo === 'bloqueado' || (estado.tipo === 'disponible' && !estado.lista)
  if (solo && porArmar) {
    if (!version) return null
    const lista = estadoActualizar({ sinArmar: null, version, iaTrabajando: false })
    return (
      <span className="it actualizar-it">
        <button
          type="button"
          className="boton secundario chico"
          title={lista.tipo === 'disponible' ? `${lista.detalle}. Actualizar reinicia con ella` : undefined}
          onClick={reiniciarAhora}
        >
          <Icono nombre="bajar" />
          Actualizar
        </button>
      </span>
    )
  }
  if (estado.tipo === 'armando')
    return (
      <span
        className="it actualizar-it"
        title="La app se sigue usando; al terminar de prepararla, se reinicia sola"
      >
        <span className="armando">
          <Icono nombre="sync" gira />
          Actualizando…
          {estado.desde !== null && <span className="t">{tiempoArmando(estado.desde, ahora)}</span>}
        </span>
        <button type="button" className="enlace" onClick={cancelar}>
          Cancelar
        </button>
      </span>
    )
  if (estado.tipo === 'al-dia') return null
  const bloqueado = estado.tipo === 'bloqueado'
  return (
    <span className="it actualizar-it">
      <button
        type="button"
        className="boton secundario chico"
        disabled={bloqueado}
        title={
          bloqueado
            ? 'Espera a que la IA de Iridium termine'
            : solo
              ? `${estado.detalle}. Entra sola cuando ninguna IA trabaje y no uses Iridium un rato; Actualizar la pone ya`
              : estado.detalle
        }
        onClick={actualizar}
      >
        <Icono nombre="bajar" />
        Actualizar
      </button>
      {bloqueado && <span className="motivo">espera a que la IA de Iridium termine</span>}
      {/* Ya se intentó y no entró: sin esto, el botón parece prometer algo que acaba de fallar. */}
      {estado.tipo === 'disponible' && version?.noEntro && !alTerminar && (
        <span className="motivo">la última vez no entró</span>
      )}
      {alTerminar && <span className="motivo">se reinicia cuando terminen las sesiones</span>}
    </span>
  )
}

/**
 * La barra de abajo sin ruido (D-108): Claude solo cuando falla, las IA que trabajan (T-373), lo de la sección,
 * Actualizar y, a la derecha, el uso. Lo que no pasa no ocupa lugar.
 */
function BarraEstado() {
  const motor = usarEstado((s) => s.motor)
  return (
    <footer className="estado-barra">
      <span className="it claude" data-motor={motor.tipo}>
        <SenalClaude motor={motor} />
      </span>
      <TrabajandoEnLaBarra />
      <SenalConsolas />
      <Actualizar />
      <span className="der">
        <UsoEnLaBarra />
      </span>
    </footer>
  )
}

/** Fuera de un proyecto, el panel de las consolas va abajo de toda la pantalla, con todas (T-116). */
function ConsolasDelInicio() {
  const seccion = usarEstado((s) => s.seccion)
  if (seccion === 'proyecto') return null
  return (
    <div className="consolas-inicio">
      <PanelConsolas lugar={null} />
    </div>
  )
}

export function Marco({ children }: { children: ReactNode }) {
  useEscucharPlugins()
  useEscucharDemo()
  // Las novedades de Iridium (NV-I1): una vez al arrancar, para el punto del ⚙.
  const cargarNovedades = usarNovedades((s) => s.cargar)
  useEffect(() => {
    void cargarNovedades()
  }, [cargarNovedades])
  return (
    <div className="app">
      <BarraTitulo />
      <BarraActividad />
      {children}
      <ConsolasDelInicio />
      <BarraEstado />
      <Avisos />
      <ConfirmacionesDePlugins />
      <Ajustes />
      <ConfirmarCierre />
      {/* La demo de la primera vez (frente Demo): el globo encima de todo, su cuadro final y el de retomar. */}
      <GuiaDemo />
      {/* Las guías de cada sección (T-216): el mismo globo, desde Ajustes › Guías. */}
      <GuiaSeccion />
      <FinDemo />
      <RetomarDemo />
    </div>
  )
}
