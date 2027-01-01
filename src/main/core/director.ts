// Cuándo se despierta solo al chat de un proyecto que trabaja por encargos y qué se le dice (En paralelo, parte 7,
// etapa 4; T-339, D-416, `modulos/paralelo/director-tecnico.md`). Sin disco: `app/encargos.ts` lo hace.
import {
  clave,
  colaDetenida,
  corriendo,
  type DatosEncargos,
  type Encargo,
  estaFrenada,
  mismoFrente,
  mismoProyecto,
  parado,
  paraRetomar,
  sinContarAlChat,
  terminado,
  turnosDe,
} from './encargos'

/** Con otros en marcha, cuánto se espera después de que uno se frena, para juntar varios en un solo aviso. */
export const ESPERA_FRENADO_MS = 2 * 60_000
/** Lo más que espera lo terminado a que terminen los demás: uno puede estar horas esperando un motor abierto. */
export const ESPERA_TERMINADOS_MS = 30 * 60_000
/** Cuántas veces seguidas se lo despierta sin que se haya cerrado ningún encargo. */
export const MAXIMO_DESPERTARES = 3

export interface Motivo {
  terminaron: Encargo[]
  frenados: Encargo[]
  /** Desde cuándo tiene la carpeta en sus manos sin usarla, si todavía no se lo despertó por eso. */
  carpeta?: number
  /** Lo que pasó con la cola que detuvo él o con la versión que pidió (T-441), corto. */
  cola?: string[]
}

const despertarDe = (d: DatosEncargos, proyecto: string) =>
  d.despertares.find((x) => mismoProyecto(x.proyecto, proyecto))

const frenadoDelTodo = (e: Encargo) => e.estado === 'frenado' && !paraRetomar(e)

/** Si va a avanzar sin que nadie decida nada. Uno en la cola detrás de otro frenado, no. */
function sigueSolo(d: DatosEncargos, e: Encargo, vistos: ReadonlySet<string> = new Set()): boolean {
  if (terminado(e) || frenadoDelTodo(e) || parado(d, e) || e.arranque === 'mano') return false
  if (e.estado !== 'cola' || e.cortado) return true
  if (vistos.has(e.id)) return false
  const con = new Set([...vistos, e.id])
  const detenido = d.encargos.some((o) => o.id !== e.id && mismoFrente(o, e) && frenadoDelTodo(o))
  return (
    !detenido &&
    e.despuesDe.every((id) => {
      const o = d.encargos.find((x) => x.id === id)
      return !o || (o.estado === 'hecho' && terminado(o)) || sigueSolo(d, o, con)
    })
  )
}

/** Por qué despertar ahora al chat de ese proyecto; null si no hay nada que decidir o conviene esperar. */
export function paraDespertar(d: DatosEncargos, proyecto: string, ahora: number): Motivo | null {
  const cola = (d.porContar ?? []).filter((x) => mismoProyecto(x.proyecto, proyecto)).map((x) => x.corto)
  // Con la cola detenida no se lo despierta por lo de siempre: cuando queda quieta se le cuenta todo junto.
  if (colaDetenida(d, proyecto) && !cola.length) return null
  const nuevos = sinContarAlChat(d, proyecto)
  const terminaron = nuevos.filter((e) => e.estado === 'hecho')
  const frenados = nuevos.filter((e) => e.estado === 'frenado' && e.frenadoPor !== 'usuario')
  const chat = { proyecto, encargo: 'chat' }
  const turno = corriendo(d, chat).length ? undefined : turnosDe(d, chat).find((t) => t.que === 'carpeta')
  const carpeta = turno && despertarDe(d, proyecto)?.carpeta !== turno.desde ? turno.desde : undefined
  if (!terminaron.length && !frenados.length && carpeta === undefined && !cola.length) return null

  const motivo: Motivo = {
    terminaron,
    frenados,
    ...(carpeta === undefined ? {} : { carpeta }),
    ...(cola.length ? { cola } : {}),
  }
  if (cola.length) return motivo
  const otros = d.encargos.some((e) => mismoProyecto(e.proyecto, proyecto) && sigueSolo(d, e))
  if (!otros) return motivo
  const cuando = (e: Encargo) => e.historia.at(-1)?.cuando ?? 0
  const urgentes = [...frenados.map(cuando), ...(carpeta === undefined ? [] : [carpeta])]
  if (urgentes.some((c) => ahora - c >= ESPERA_FRENADO_MS)) return motivo
  return terminaron.some((e) => ahora - cuando(e) >= ESPERA_TERMINADOS_MS) ? motivo : null
}

/**
 * Si, al terminar el programa que lanzó el chat del proyecto, se lo va a despertar (T-391): por la carpeta que le queda en
 * las manos, si no se lo despertó ya por ella.
 */
export function sigueAlTerminar(d: DatosEncargos, proyecto: string): boolean {
  const turno = turnosDe(d, { proyecto, encargo: 'chat' }).find((t) => t.que === 'carpeta')
  if (!turno || despertarDe(d, proyecto)?.carpeta === turno.desde) return false
  return !estaDetenido(d, proyecto) && !estaFrenada(d, proyecto)
}

/** Si ya se lo despertó demasiadas veces seguidas sin que se cerrara nada. Algo terminado lo vuelve a habilitar. */
export const seDetuvo = (d: DatosEncargos, proyecto: string, m: Motivo): boolean =>
  !m.terminaron.length && !m.cola && (despertarDe(d, proyecto)?.seguidos ?? 0) >= MAXIMO_DESPERTARES

function conDespertar(
  d: DatosEncargos,
  proyecto: string,
  f: (x: DatosEncargos['despertares'][number]) => void,
): DatosEncargos {
  const n = structuredClone(d)
  let suyo = despertarDe(n, proyecto)
  if (!suyo) {
    suyo = { proyecto, seguidos: 0 }
    n.despertares.push(suyo)
  }
  f(suyo)
  return n
}

/** Se lo despertó por eso. */
export const desperto = (d: DatosEncargos, proyecto: string, m: Motivo): DatosEncargos =>
  conDespertar(d, proyecto, (x) => {
    if (m.terminaron.length) x.seguidos = 0
    else if (m.frenados.length || m.carpeta !== undefined) x.seguidos++
    if (m.carpeta !== undefined) x.carpeta = m.carpeta
    delete x.avisado
  })

/** Ya se le dijo al usuario que no se lo despierta más. */
export const avisadoDeQueSeDetuvo = (d: DatosEncargos, proyecto: string): DatosEncargos =>
  conDespertar(d, proyecto, (x) => {
    x.avisado = true
  })
export const estaAvisado = (d: DatosEncargos, proyecto: string): boolean =>
  despertarDe(d, proyecto)?.avisado === true

/** El usuario le escribió al chat: la cuenta empieza de nuevo. */
export function escribioAlChat(d: DatosEncargos, proyecto: string): DatosEncargos {
  if (!despertarDe(d, proyecto)) return d
  return conDespertar(d, proyecto, (x) => {
    x.seguidos = 0
    delete x.avisado
    delete x.detenido
  })
}

/** El usuario detuvo al chat: no se lo despierta hasta que le escriba, aunque Iridium se reabra. */
export const detuvoAlChat = (d: DatosEncargos, proyecto: string): DatosEncargos =>
  conDespertar(d, proyecto, (x) => {
    x.detenido = true
  })
export const estaDetenido = (d: DatosEncargos, proyecto: string): boolean =>
  despertarDe(d, proyecto)?.detenido === true

// ── Lo que se le dice ────────────────────────────────────────────────────────────────────────────────────────────

export const ENCABEZADO = 'Iridium te despierta: '
export const NO_LO_ESCRIBIO = 'Este mensaje no lo escribió el usuario'
/** Los títulos que arma el motor vienen en un solo renglón, sin los saltos de línea. */
const FIN_DEL_RESUMEN = /\n| (?=Este mensaje no lo escribió el usuario)/

const nombres = (es: readonly Encargo[]) => {
  const t = es.map((e) => `«${e.titulo.replace(/\s+/g, ' ')}»`)
  if (t.length > 4) return `${t.slice(0, 3).join(', ')} y ${t.length - 3} más`
  return t.length > 1 ? `${t.slice(0, -1).join(', ')} y ${t.at(-1)}` : (t[0] ?? '')
}

/** «Terminaron «A» y «B»; se frenó «C»», para la línea gris de la conversación. */
export function resumenDelMotivo(m: Motivo): string {
  const partes = [
    m.terminaron.length && `${m.terminaron.length === 1 ? 'terminó' : 'terminaron'} ${nombres(m.terminaron)}`,
    m.frenados.length && `${m.frenados.length === 1 ? 'se frenó' : 'se frenaron'} ${nombres(m.frenados)}`,
    m.carpeta !== undefined && 'la carpeta del proyecto quedó a su cargo',
    ...(m.cola ?? []),
  ].filter((x): x is string => !!x)
  return partes.join('; ')
}

/** El mensaje que lo despierta. El detalle de cada encargo va delante, con las novedades. */
export function mensajeParaDespertar(m: Motivo): string {
  return [
    `${ENCABEZADO}${resumenDelMotivo(m)}.`,
    `${NO_LO_ESCRIBIO}, que quizás no está. Haz esto y termina tu respuesta:`,
    ...(m.terminaron.length
      ? [
          '- Primero compara cada entrega con lo que le encargaste: lo que pediste y no está, lo que no anda o nadie volvió a ' +
            'mirar, los archivos de más. Si algo no cierra, míralo en su informe o en lo guardado en git; no lo pruebes ' +
            'todo de nuevo. Lo que haya que corregir va en otro encargo.',
        ]
      : []),
    '- Cuéntale en pocas líneas qué quedó hecho, en sus palabras, y qué quedó sin comprobar, y pon al día el `estado.md` general. Lo que tenga que ' +
      'probar o decidir él va como Q-n.',
    ...(m.cola
      ? [
          '- Lo de la cola ya pasó y el detalle va delante: cuéntaselo, y si la habías detenido para algo, hazlo y suéltala ' +
            'con `cola`.',
        ]
      : []),
    '- Si de lo que pidió falta algo, repártelo ahora con `encargo`. No empieces trabajo que no pidió.',
    ...(m.frenados.length
      ? [
          '- Lo frenado no sigue solo: mira por qué con `frentes_ver`. Si sabes corregirlo, cancélalo conservando lo ' +
            'hecho y deja otro encargo que diga qué salió mal; si no, déjaselo al usuario como Q-n con lo que se probó.',
        ]
      : []),
    ...(m.carpeta !== undefined
      ? [
          '- Tienes la carpeta del proyecto: ordena lo que quedó a medias, guárdalo en git y suéltala con `turno`.',
        ]
      : []),
  ].join('\n')
}

/** Lo que dice la línea gris de un mensaje que lo despertó (también al leer una conversación guardada); null si no es uno. */
export function leerDespertar(texto: string): string | null {
  if (!texto.startsWith(ENCABEZADO)) return null
  const linea = (texto.split(FIN_DEL_RESUMEN)[0] ?? '').slice(ENCABEZADO.length).replace(/\.$/, '')
  return `Iridium le contó a la IA: ${linea}`
}

/** El proyecto, para no despertarlo dos veces a la vez. */
export const claveDespertar = (proyecto: string) => `despertar:${clave(proyecto)}`
