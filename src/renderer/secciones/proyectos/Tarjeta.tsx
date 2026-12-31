// La tarjeta de un proyecto (04-ux.md › W-2, D-034), como la maqueta (docs/diseno/pantallas/grilla.html, DI-I3 tanda 17):
// sin relleno, una línea que se aclara al pasar el mouse; el ícono redondo sin caja y el estado con su punto debajo del
// nombre; la cuenta de la bandeja arriba a la derecha, amarilla solo si algo frena (D-100); sin nada que responder, una marca: el tilde si todo está respondido y
// la IA puede seguir, el círculo vacío si la bandeja está vacía o el proyecto no empezó (R-81). Con el
// clic derecho (o la tecla de menú), o con el ⋯ que aparece al pasar el mouse, sus acciones (R-7, T-58). Una archivada dice
// desde cuándo en lugar del estado: «archivado el 12 oct». Si el avance solo tiene algo para tomar, el robot antes de la
// cuenta, tenue si espera (R-196).

import type { MouseEvent } from 'react'
import { avanceDe, quedaEsperando, textoAvances, trabajoEn } from '../../../compartido/avanzando'
import { marcaDeBandeja, TEXTO_MARCA, textoDeCuenta } from '../../../compartido/cuentas'
import { pieDeEncargos, type ResumenEncargos } from '../../../compartido/encargos-vista'
import { textoPorVer } from '../../../compartido/enlaces'
import { tipoDeTarjeta } from '../../../compartido/estado-tarjeta'
import { diaCorto } from '../../../compartido/fechas'
import type {
  ActualizacionProyecto,
  CandidatoEnjambre,
  FichaSesion,
  TarjetaProyecto,
} from '../../../compartido/puente'
import type { Estado } from '../../../compartido/tipos'
import { usarEstado } from '../../estado'
import { SenalEspera, SenalSesion } from '../../marco/Marco'
import { Cuenta } from '../../ui/Cuenta'
import { Icono } from '../../ui/Icono'
import { robotDe } from './robot'

/**
 * El estado, con su punto (PZ-7) y su color (D-197): en uso verde, en desarrollo azul, idea violeta, en rescate coral,
 * para eliminar rojo; pausado y descontinuado, en gris y sin brillo.
 */
const ESTADOS: Record<Estado, { nombre: string; color: string | null }> = {
  'en-desarrollo': { nombre: 'en desarrollo', color: 'desarrollo' },
  'en-uso': { nombre: 'en uso', color: 'uso' },
  idea: { nombre: 'idea', color: 'idea' },
  pausado: { nombre: 'pausado', color: null },
  'en-rescate': { nombre: 'en rescate', color: 'rescate' },
  descontinuado: { nombre: 'descontinuado', color: null },
  'para-eliminar': { nombre: 'para eliminar', color: 'eliminar' },
}
const SIN_FICHA = { nombre: 'sin clasificar', color: null } as const

export function textoPreguntas(p: TarjetaProyecto['preguntas']): string | null {
  if (p.sinResponder === 0) return null
  return textoDeCuenta(p.sinResponder, p.frenan)
}

/** «! 2 avisos del framework» (W-2): lo que el control encontró mal escrito; null sin avisos. */
export function textoAvisos(f: TarjetaProyecto['framework']): string | null {
  if (f === null || f === 'viejo' || f.avisos.length === 0) return null
  const n = f.avisos.length
  return `${n > 99 ? '99+' : n} ${n === 1 ? 'aviso' : 'avisos'} del framework`
}

/** «2 novedades del framework» (T-64, D-118): lo que el framework le pide desde su fecha; null sin novedades. */
export function textoNovedades(f: TarjetaProyecto['framework']): string | null {
  const n = f === null || f === 'viejo' ? 0 : (f.novedades?.length ?? 0)
  if (n === 0) return null
  return `${n} ${n === 1 ? 'novedad' : 'novedades'} del framework`
}

interface Props {
  p: TarjetaProyecto
  /** La sesión del proyecto, si tiene una abierta: la tarjeta muestra el mismo estado que su ficha (H-2). */
  ficha: FichaSesion | null
  /**
   * Las IA que trabajan en sus copias en paralelo (D-254 › 2): con la del proyecto, «● 2 trabajando»; si son todas del
   * avance solo, «▶ 2 avanzando solas · …» (PA-12).
   */
  copias?: readonly FichaSesion[]
  abrir: () => void
  /** El clic con la ruedita (R-124): la abre como pestaña sin salir de Proyectos. */
  abrirAtras?: () => void
  /** Tocar «! N avisos del framework»: la lista en Skills › Framework (T-48). */
  verAvisos?: () => void
  /** El clic derecho o el ⋯: abre el menú de la tarjeta (R-7). */
  menu?: (e: MouseEvent<HTMLElement>) => void
  /** Lo que el avance solo tiene para tomar en el proyecto (R-196): con algo, el robot. */
  avance?: readonly CandidatoEnjambre[] | undefined
  /** Los enlaces por ver del proyecto en Enlaces (EN-16), si tiene, y cómo verlos. */
  porVer?: { n: number; ver: () => void } | undefined
  /** Lo que trabaja y espera por encargos (T-353). */
  encargos?: ResumenEncargos | undefined
}

const PALABRA_SESION = {
  trabajando: 'IA trabajando',
  terminada: 'IA terminada',
  error: 'IA con error',
} as const

/**
 * La actualización automática en la tarjeta (frente Abrir, AB-3, AB-4): «Actualizando…» mientras se arma,
 * «No se pudo actualizar» si falló con el commit de ahora y «Versión nueva lista» si se armó con la app abierta y entra
 * al cerrarla (T-193); si el armado espera algo, qué (T-302); al día no se dice.
 */
export function SenalActualizacion({ a }: { a: ActualizacionProyecto | undefined }) {
  if (a?.armando != null)
    return (
      <span className="senal actualizacion">
        <Icono nombre="sync" gira />
        Actualizando…
      </span>
    )
  if (a?.fallo)
    return (
      <span className="senal rojo actualizacion" title={a.ultimo?.motivo ?? undefined}>
        <Icono nombre="error" />
        No se pudo actualizar
        {/* El motivo, que se lee al pasar el mouse, también para el lector de pantalla (paso 8). */}
        {a.ultimo?.motivo && <span className="solo-lector">: {a.ultimo.motivo}</span>}
      </span>
    )
  if (a?.lista)
    return (
      <span className="senal actualizacion" title="Entra cuando cierres la app.">
        <Icono nombre="bajar" />
        Versión nueva lista
        <span className="solo-lector">: entra cuando cierres la app</span>
      </span>
    )
  if (a?.espera)
    return (
      <span
        className="senal avanzando actualizacion"
        title={`${TEXTO_ESPERA[a.espera]}: hay cambios que la app instalada todavía no tiene. Para ponerlos ya: Ajustes › Este proyecto › Actualizar ahora.`}
      >
        <Icono nombre="reloj" />
        <span className="paso-t">{ESPERA_CORTA[a.espera]}</span>
      </span>
    )
  return null
}

type Espera = NonNullable<ActualizacionProyecto['espera']>

/** Lo mismo que `TEXTO_ESPERA`, en lo que entra al pie de la tarjeta. */
const ESPERA_CORTA: Record<Espera, string> = {
  'a-medias': 'Se actualiza al guardar',
  ia: 'Se actualiza tras la IA',
  abierta: 'Se actualiza al cerrarla',
}

/** Qué espera la actualización de una app que tiene cambios sin armar (T-302). */
export const TEXTO_ESPERA: Record<Espera, string> = {
  'a-medias': 'Se actualiza cuando se guarden los cambios a medio hacer',
  ia: 'Se actualiza cuando la IA termine',
  abierta: 'Se actualiza cuando cierres la app',
}

/** «archivado el 12 oct» (como la maqueta archivados.html); «archivado» si se archivó a mano o antes de guardar el día. */
export function archivadoDesde(dia: string | null | undefined, hoy = new Date()): string {
  if (!dia) return 'archivado'
  const corto = diaCorto(dia, hoy)
  return corto === 'hoy' || corto === 'ayer' ? `archivado ${corto}` : `archivado el ${corto}`
}

/**
 * «▶ Avanzando sola · Cargar el tema propio» (PA-3) o, con varios pasos del avance en el mismo proyecto, «▶ 2 avanzando
 * solas · Cargar el tema propio, Pegar imágenes» (PA-12): cortado con «…» si no entra, entero (uno por línea) al pasar
 * el mouse.
 */
export function SenalAvance({ pasos }: { pasos: readonly string[] }) {
  return (
    <span
      className="senal verde avanzando"
      title={
        pasos.length === 1
          ? `Avanzando sola: ${pasos[0]}`
          : `Avanzando solas:\n${pasos.map((p) => `· ${p}`).join('\n')}`
      }
    >
      <Icono nombre="play" />
      <span className="paso-t">{textoAvances(pasos)}</span>
    </span>
  )
}

/**
 * «● 2 trabajando»: el chat del proyecto y sus copias en paralelo (PA-7); con una sola, «Trabajando». Con una del avance
 * entre ellas, al pasar el mouse dice cuál es cuál (PA-12).
 */
export function SenalVarias({ n, detalle }: { n: number; detalle?: readonly string[] | undefined }) {
  return (
    <span className="senal verde" title={detalle && detalle.length > 1 ? detalle.join('\n') : undefined}>
      <Icono nombre="sync" gira />
      {n === 1 ? 'Trabajando' : `${n} trabajando`}
    </span>
  )
}

export function Tarjeta({
  p,
  ficha,
  copias = [],
  abrir,
  abrirAtras,
  verAvisos,
  menu,
  avance,
  porVer,
  encargos,
}: Props) {
  // La ruedita no hace el desplazamiento automático de Windows sobre la tarjeta: la abre atrás.
  const ruedita = {
    onMouseDown: (e: MouseEvent<HTMLElement>) => {
      if (e.button === 1 && abrirAtras) e.preventDefault()
    },
    onAuxClick: (e: MouseEvent<HTMLElement>) => {
      if (e.button !== 1 || !abrirAtras) return
      e.preventDefault()
      abrirAtras()
    },
  }
  const actualizacion = usarEstado((s) => s.actualizaciones[p.ruta])
  if (p.problema !== null) {
    return (
      <button
        type="button"
        className="tarjeta danada"
        title={`${p.nombre} · ${p.problema}`}
        onClick={abrir}
        onContextMenu={menu}
        {...ruedita}
      >
        <div className="cab-t">
          <span className="logo">
            <Icono nombre="ficha" />
          </span>
          <span className="nombre-t">
            <span className="nombre">{p.nombre}</span>
            <span className="senal rojo">
              <Icono nombre="error" />
              Ficha dañada
            </span>
          </span>
        </div>
        <p className="desc">
          El .proyecto.json no se puede usar: {p.problema}. Se muestra al final hasta que se arregle.
        </p>
        <div className="pie-t">
          <span className="linea">Pide a la IA que la arregle</span>
        </div>
      </button>
    )
  }

  const est = p.estado ? ESTADOS[p.estado] : SIN_FICHA
  const preguntas = textoPreguntas(p.preguntas)
  const avisos = textoAvisos(p.framework)
  const novedades = p.archivado ? null : textoNovedades(p.framework)
  const listaNovedades = p.framework !== null && p.framework !== 'viejo' ? (p.framework.novedades ?? []) : []
  const enlaces = porVer && !p.archivado ? textoPorVer(porVer.n) : null
  const actualiza =
    actualizacion?.armando != null ||
    actualizacion?.fallo === true ||
    actualizacion?.lista === true ||
    (actualizacion?.espera ?? null) !== null
  // Lo que trabaja (PA-12): si todo es del avance solo, «▶ N avanzando solas»; si hay una IA tuya, «● N trabajando».
  const t = trabajoEn(ficha, copias)
  const varias = t.tuyas + t.avances.length
  const enCopias = copias.filter((c) => c.estado === 'trabajando' && !c.programa).length
  // Solo corre un programa que lanzó una IA, lo que dejó de fondo o su turno: se espera, no trabaja nadie (T-391, T-395, T-404).
  const conEspera = varias === 0 && t.esperan.length > 0
  // El que espera su turno ya lo dice «Esperando»: el pie no lo cuenta otra vez.
  const pie = p.archivado
    ? null
    : pieDeEncargos(encargos, conEspera ? copias.filter((c) => c.turno && quedaEsperando(c)).length : 0)
  const conSenales =
    p.framework === 'viejo' || ficha !== null || copias.length > 0 || actualiza || pie !== null
  const soloAvance = t.tuyas === 0 && t.avances.length > 0
  // «● N trabajando» con una copia trabajando o con una IA tuya junto al avance; con una sola, la de la carpeta va
  // con su señal de siempre (SenalSesion).
  const conVarias = !soloAvance && (enCopias > 0 || (t.tuyas > 0 && t.avances.length > 0))
  // Con varias, «N trabajando» cuenta también la del proyecto: su «Trabajando» no se repite.
  const conSesion =
    ficha !== null &&
    !avanceDe(ficha) &&
    !(ficha.estado === 'trabajando' && (enCopias > 0 || varias > 1)) &&
    !((conEspera || quedaEsperando(ficha)) && ficha.estado !== 'error')
  const conAvisos = avisos !== null && p.framework !== null && p.framework !== 'viejo'
  // Un archivado no espera nada: sin marca.
  const marca = p.archivado ? 'cuenta' : marcaDeBandeja(p.preguntas, p.hito !== null)
  // Un archivado no avanza: sin robot.
  const robot = p.archivado ? null : robotDe(avance)
  // El tipo (D-221) va después del estado, tenue. El hito, el frente y lo que falta no van en la tarjeta, tampoco al
  // pasar el mouse: se ven al entrar (D-408).
  const tipo = tipoDeTarjeta(p)
  const etiqueta = [
    p.nombre,
    est.nombre,
    tipo,
    p.demo && 'de la demo',
    p.reemplazadoPor && `pasa a ${p.reemplazadoPor}`,
    p.framework === 'viejo' && 'framework viejo',
    preguntas ?? (marca !== 'cuenta' && TEXTO_MARCA[marca]),
    robot && (robot.ahora ? 'la IA puede avanzar sola' : 'la IA tiene para avanzar sola, cuando se pueda'),
    avisos,
    novedades,
    enlaces,
    soloAvance
      ? t.avances.length === 1
        ? `avanzando sola: ${t.avances[0]}`
        : `${t.avances.length} avanzando solas: ${t.avances.join(', ')}`
      : conSesion && ficha && PALABRA_SESION[ficha.estado],
    conVarias && (varias === 1 ? 'trabajando' : `${varias} trabajando: ${t.lineas.join(', ')}`),
    ...t.esperan.map((e) => e.charAt(0).toLowerCase() + e.slice(1)),
    pie?.texto,
    actualizacion?.armando != null && 'actualizando',
    actualizacion?.fallo && 'no se pudo actualizar',
    actualizacion?.espera && !actualizacion.lista && TEXTO_ESPERA[actualizacion.espera].replace(/^S/, 's'),
    p.archivado && archivadoDesde(p.archivadoEl),
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <button
      type="button"
      className={p.archivado ? 'tarjeta archivada' : 'tarjeta'}
      title={etiqueta}
      aria-label={etiqueta}
      aria-haspopup="menu"
      data-demo="tarjeta"
      data-ruta={p.ruta}
      // Los avisos del pie llevan a su lista (T-48); el resto de la tarjeta abre el proyecto. Con el teclado, la
      // lista está en el menú de la tarjeta.
      onClick={(e) => {
        const en = e.target as Element
        if (verAvisos && en.closest('.avisos-t, .novedades-t')) verAvisos()
        else if (porVer && en.closest('.enlaces-t')) porVer.ver()
        else abrir()
      }}
      onContextMenu={menu}
      {...ruedita}
    >
      <div className="cab-t">
        <span className="logo">{p.icono ? <img src={p.icono} alt="" /> : p.inicial}</span>
        <span className="nombre-t">
          <span className="nombre">
            <span className="nombre-texto">{p.nombre}</span>
            {/* El proyecto que creó la demo (D-264): se borra desde el menú de la tarjeta (DE-I3). */}
            {p.demo && <span className="marca-demo">demo</span>}
          </span>
          <span className="estado-t" data-color={p.archivado ? undefined : (est.color ?? undefined)}>
            {p.archivado ? (
              archivadoDesde(p.archivadoEl)
            ) : (
              <>
                {p.estado && <span className={est.color ? 'punto del-color' : 'punto'} />}
                {est.nombre}
                {tipo && <span className="tipo-t"> · {tipo}</span>}
                {p.reemplazadoPor && <span className="hacia"> → {p.reemplazadoPor}</span>}
              </>
            )}
          </span>
        </span>
        <span className="derecha-t">
          {robot && (
            <span
              className={robot.ahora ? 'senal robot-t' : 'senal robot-t espera'}
              title={robot.texto}
              role="img"
              aria-label={
                robot.ahora ? 'La IA puede avanzar sola' : 'La IA tiene para avanzar sola, cuando se pueda'
              }
            >
              <Icono nombre="robot" />
            </span>
          )}
          {marca === 'cuenta' ? (
            <Cuenta n={p.preguntas.sinResponder} frenan={p.preguntas.frenan} />
          ) : (
            <span
              className={marca === 'respondida' ? 'senal blanco' : 'senal'}
              title={TEXTO_MARCA[marca]}
              role="img"
              aria-label={TEXTO_MARCA[marca]}
            >
              <Icono nombre={marca === 'respondida' ? 'tilde' : 'circulo'} />
            </span>
          )}
          {menu && (
            // Dentro del botón de la tarjeta no puede ir otro botón: es un atajo del mouse; con el teclado, la tecla de
            // menú abre lo mismo.
            <span
              className="boton solo-icono chico mas-t"
              aria-hidden="true"
              title="Más"
              onClick={(e) => {
                e.stopPropagation()
                menu(e)
              }}
            >
              <Icono nombre="puntos" />
            </span>
          )}
        </span>
      </div>
      <p className="desc">{p.descripcion}</p>
      {(conSenales || conAvisos || novedades || enlaces) && (
        <div className="pie-t">
          {conAvisos && p.framework !== null && p.framework !== 'viejo' && (
            <span
              className="linea senal rojo avisos-t"
              title={`${p.framework.avisos.join('\n')}\n\nToca para ver la lista en Skills › Framework`}
            >
              ! {avisos}
            </span>
          )}
          {novedades && (
            // En blanco, no en ámbar: no frena nada (Q-311). Lleva a la lista en Skills › Framework.
            <span
              className="linea senal blanco novedades-t"
              title={`El framework cambió desde que este proyecto se puso al día:\n${listaNovedades
                .map((n) => `· ${n.titulo}`)
                .join('\n')}\n\nToca para verlas en Skills › Framework`}
            >
              {novedades}
            </span>
          )}
          {enlaces && (
            <span className="linea enlaces-t" title="Toca para verlos en Enlaces">
              {enlaces}
            </span>
          )}
          {conSenales && (
            <span className="linea senales-t">
              {p.framework === 'viejo' && <span className="senal viejo">framework viejo</span>}
              {soloAvance && <SenalAvance pasos={t.avances} />}
              {conSesion && <SenalSesion ficha={ficha} sinResponder={p.preguntas.sinResponder} />}
              {conEspera && <SenalEspera esperan={t.esperan} corto={t.espera ?? undefined} />}
              {conVarias && (
                <SenalVarias
                  n={varias}
                  detalle={t.avances.length + t.esperan.length > 0 ? [...t.lineas, ...t.esperan] : undefined}
                />
              )}
              {pie && (
                <span className={pie.tono === 'ambar' ? 'senal ambar' : 'senal'}>
                  <Icono nombre={pie.icono} />
                  {pie.texto}
                </span>
              )}
              {actualiza && <SenalActualizacion a={actualizacion} />}
            </span>
          )}
        </div>
      )}
    </button>
  )
}
