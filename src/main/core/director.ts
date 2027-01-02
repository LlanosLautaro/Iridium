// Cuándo se despierta solo al chat de un proyecto que trabaja por encargos y qué se le dice (En paralelo, parte 7,
// etapa 4; T-339, D-416, `modulos/paralelo/director-tecnico.md`). Sin disco: `app/encargos.ts` lo hace.
import {
  clave,
  colaDetenida,
  corriendo,
  type DatosEncargos,
  type Encargo,
  ESPERA_LARGA_MS,
  estaFrenada,
  type Falla,
  MAXIMO_FALLAS,
  mismoFrente,
  mismoProyecto,
  parado,
  paraRetomar,
  sinContarAlChat,
  terminado,
  turnosDe,
} from './encargos'
import { esperaSinElUsuario } from './turno-usuario'

/** Con otros en marcha, cuánto se espera después de que uno se frena, para juntar varios en un solo aviso. */
export const ESPERA_FRENADO_MS = 2 * 60_000
/** Lo más que espera lo terminado a que terminen los demás: uno puede estar horas esperando un motor abierto. */
export const ESPERA_TERMINADOS_MS = 30 * 60_000
/** Cuántas veces seguidas se lo despierta sin que se haya cerrado ningún encargo. */
export const MAXIMO_DESPERTARES = 3
/** Cada cuánto se vuelve a decir de uno que sigue estancado (T-463), como los juntados frenados (E-185). */
export const RECORDAR_ESTANCADO_MS = 2 * 60 * 60_000

/** Un encargo que no avanza y nadie lo mira (T-463). */
export interface Estancado {
  encargo: Encargo
  /** Desde cuándo espera el mismo turno, si ya es mucho. */
  espera?: number
  /** Las corridas seguidas con error, si ya son dos. */
  fallas?: readonly Falla[]
}

export interface Motivo {
  terminaron: Encargo[]
  frenados: Encargo[]
  /** Desde cuándo tiene la carpeta en sus manos sin usarla, si todavía no se lo despertó por eso. */
  carpeta?: number
  /** Lo que pasó con la cola que detuvo él o con la versión que pidió (T-441), corto. */
  cola?: string[]
  /** Cómo terminó la corrida que pidió (T-463), corto. */
  corridas?: string[]
  /** Cómo salieron las pruebas completas, si hay algo que decidir (E-195), corto. */
  completas?: string[]
  estancados?: Estancado[]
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

/** Desde cuándo espera el mismo turno, si es más de una hora sin contar los ratos del usuario con la PC; null si no. */
export function esperaDeMas(d: DatosEncargos, e: Encargo, ahora: number): number | null {
  const desde = e.pide ? (e.pide.pidio ?? e.pide.desde) : null
  return desde !== null && esperaSinElUsuario(d, desde, ahora) >= ESPERA_LARGA_MS ? desde : null
}

/** Las corridas seguidas con error de uno en marcha, si ya son dos; null si no. */
export const fallaSeguido = (e: Encargo): readonly Falla[] | null =>
  e.estado === 'trabajando' && (e.fallas?.length ?? 0) >= MAXIMO_FALLAS ? (e.fallas ?? null) : null

const deCuando = (fallas: readonly Falla[]) => fallas.at(-1)?.cuando ?? 0

/** Los estancados de un proyecto que todavía no se le dijeron al chat, o que siguen igual `RECORDAR_ESTANCADO_MS` después. */
export function estancados(d: DatosEncargos, proyecto: string, ahora: number): Estancado[] {
  return d.encargos.flatMap((e) => {
    if (!mismoProyecto(e.proyecto, proyecto) || terminado(e) || parado(d, e)) return []
    const falta = (dicho: { de: number; cuando: number } | undefined, de: number) =>
      dicho?.de !== de || ahora - dicho.cuando >= RECORDAR_ESTANCADO_MS
    // Si ya se le prepara la carpeta, no espera más.
    const dando = turnosDe(d, { proyecto: e.proyecto, encargo: e.id }).some((t) => t.paso === 'dando')
    const espera = dando ? null : esperaDeMas(d, e, ahora)
    const fallas = fallaSeguido(e)
    const porEspera = espera !== null && falta(e.dicho?.espera, espera)
    const porFallas = fallas !== null && falta(e.dicho?.fallas, deCuando(fallas))
    if (!porEspera && !porFallas) return []
    return [{ encargo: e, ...(porEspera ? { espera } : {}), ...(porFallas ? { fallas } : {}) }]
  })
}

/** Por qué despertar ahora al chat de ese proyecto; null si no hay nada que decidir o conviene esperar. */
export function paraDespertar(d: DatosEncargos, proyecto: string, ahora: number): Motivo | null {
  const porContar = (d.porContar ?? []).filter((x) => mismoProyecto(x.proyecto, proyecto))
  const cola = porContar.filter((x) => !x.corrida && !x.completa).map((x) => x.corto)
  const corridas = porContar.filter((x) => x.corrida).map((x) => x.corto)
  const completas = porContar.filter((x) => x.completa).map((x) => x.corto)
  // Con la cola detenida no se lo despierta por lo de siempre: cuando queda quieta se le cuenta todo junto.
  if (colaDetenida(d, proyecto) && !porContar.length) return null
  const trabados = estancados(d, proyecto, ahora)
  const nuevos = sinContarAlChat(d, proyecto)
  const terminaron = nuevos.filter((e) => e.estado === 'hecho')
  const frenados = nuevos.filter((e) => e.estado === 'frenado' && e.frenadoPor !== 'usuario')
  const chat = { proyecto, encargo: 'chat' }
  const turno = corriendo(d, chat).length ? undefined : turnosDe(d, chat).find((t) => t.que === 'carpeta')
  const carpeta = turno && despertarDe(d, proyecto)?.carpeta !== turno.desde ? turno.desde : undefined
  const yaMismo = porContar.length > 0 || trabados.length > 0
  if (!terminaron.length && !frenados.length && carpeta === undefined && !yaMismo) return null

  const motivo: Motivo = {
    terminaron,
    frenados,
    ...(carpeta === undefined ? {} : { carpeta }),
    ...(cola.length ? { cola } : {}),
    ...(corridas.length ? { corridas } : {}),
    ...(completas.length ? { completas } : {}),
    ...(trabados.length ? { estancados: trabados } : {}),
  }
  if (yaMismo) return motivo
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

/**
 * Si ya se lo despertó demasiadas veces seguidas sin que se cerrara nada. Algo terminado lo vuelve a habilitar. Lo
 * estancado pasa igual: tiene su propio límite, y es justo cuando nada se cierra.
 */
export const seDetuvo = (d: DatosEncargos, proyecto: string, m: Motivo): boolean =>
  !m.terminaron.length &&
  !m.cola &&
  !m.corridas &&
  !m.completas &&
  !m.estancados &&
  (despertarDe(d, proyecto)?.seguidos ?? 0) >= MAXIMO_DESPERTARES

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

/** Se lo despertó por eso. Lo estancado y las corridas que pidió no cuentan como una vez más sin que nada se cierre. */
export function desperto(
  d: DatosEncargos,
  proyecto: string,
  m: Motivo,
  ahora: number = Date.now(),
): DatosEncargos {
  const deSiempre = m.terminaron.length > 0 || m.frenados.length > 0 || m.carpeta !== undefined
  const n = conDespertar(d, proyecto, (x) => {
    if (m.terminaron.length) x.seguidos = 0
    else if (deSiempre) x.seguidos++
    if (m.carpeta !== undefined) x.carpeta = m.carpeta
    if (deSiempre || m.cola) delete x.avisado
  })
  for (const { encargo, espera, fallas } of m.estancados ?? []) {
    const e = n.encargos.find((x) => x.id === encargo.id)
    if (!e) continue
    e.dicho = {
      ...e.dicho,
      ...(espera === undefined ? {} : { espera: { de: espera, cuando: ahora } }),
      ...(fallas ? { fallas: { de: deCuando(fallas), cuando: ahora } } : {}),
    }
  }
  return n
}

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
    m.estancados?.length &&
      `${m.estancados.length === 1 ? 'se estancó' : 'se estancaron'} ${nombres(m.estancados.map((x) => x.encargo))}`,
    ...(m.cola ?? []),
    ...(m.corridas ?? []),
    ...(m.completas ?? []),
  ].filter((x): x is string => !!x)
  return partes.join('; ')
}

/**
 * El mensaje que lo despierta. El detalle de cada encargo que terminó o se frenó va delante, con las novedades; el de los
 * estancados (`detalle`, un renglón por cada uno) va acá.
 */
export function mensajeParaDespertar(m: Motivo, detalle: readonly string[] = []): string {
  // Solo por algo que se trabó: no hay nada hecho que contar ni que repartir.
  const soloTrabado =
    !!m.estancados &&
    !m.terminaron.length &&
    !m.frenados.length &&
    m.carpeta === undefined &&
    !m.cola &&
    !m.completas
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
    ...(m.estancados
      ? [
          `- Esto no avanza:\n${detalle.map((x) => `  - ${x}`).join('\n')}`,
          '- Decide por cada uno, con `encargo`: si lo que espera ya no hace falta, `escribir` con `retirar: true`; si otros ' +
            'dependen de él, `ordenar` para que vaya primero; si su trabajo ya está en el proyecto, `cerrar`.' +
            (m.estancados.some((x) => x.fallas)
              ? ' Al de las corridas con error, mira antes por qué fallaron: `seguir` si vale repetir, o `escribir` con qué ' +
                'mirar o qué correr en su lugar. Si no dices nada, su próxima corrida espera 10 minutos y sigue sola.'
              : ''),
        ]
      : []),
    ...(m.corridas
      ? [
          '- Terminó la corrida que pediste: mira lo que escribió con `correr`, sin orden, y sigue con lo que ibas a hacer con ' +
            'ese resultado.',
        ]
      : []),
    ...(m.completas
      ? [
          '- Lo de las pruebas completas va delante: deja el encargo de lo que Iridium no pudo encargar. El arreglo va antes ' +
            'que lo demás de la cola: si hay otros esperando, ponlo primero con `encargo` y la acción ordenar.',
        ]
      : []),
    ...(soloTrabado
      ? [
          '- Cuéntale en pocas líneas qué se trabó, desde cuándo, por qué y qué hiciste. Lo que tenga que decidir él va como Q-n.',
        ]
      : []),
    ...(soloTrabado || (m.corridas && !m.cola && !m.completas && !m.terminaron.length && !m.frenados.length)
      ? []
      : [
          '- Cuéntale en pocas líneas qué quedó hecho, en sus palabras, y qué quedó sin comprobar, y pon al día el `estado.md` general. Lo que tenga que ' +
            'probar o decidir él va como Q-n.',
        ]),
    ...(m.cola
      ? [
          '- Lo de la cola ya pasó y el detalle va delante: cuéntaselo, y si la habías detenido para algo, hazlo y suéltala ' +
            'con `cola`.',
        ]
      : []),
    ...(soloTrabado
      ? []
      : [
          '- Si de lo que pidió falta algo, repártelo ahora con `encargo`. No empieces trabajo que no pidió.',
        ]),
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
