// El avance solo (frente Frentes, D-176, D-178; `modulos/frentes/diseno-tecnico.md`): sus ajustes y las reglas con
// que decide si toma un paso y cuál. Sin disco, motor ni temporizadores.
import type {
  AjusteAvance,
  AvanceApagado,
  TamanoPaso,
  UsoSuscripcion,
  VentanaUso,
} from '../../compartido/puente'
import { mensajePonerseAlDia, type NovedadFramework } from '../../compartido/skills'
import { MENSAJE_SEGUI } from './sesiones'

export const TAMANOS: readonly TamanoPaso[] = ['chico', 'mediano', 'grande']

/** Los límites de los números de Ajustes › Capacidades › Avance solo (FS-2). */
export const LIMITES_AVANCE = {
  minutosSinUsar: { minimo: 1, maximo: 240 },
  libre: { minimo: 0, maximo: 90 },
  semana: { minimo: 10, maximo: 100 },
  aLaVez: { minimo: 1, maximo: 4 },
  enjambre: { minimo: 1, maximo: 6 },
} as const

/** Apagado al principio; prendido, de entrada drena todo (D-176). */
export const AJUSTE_AVANCE_INICIAL: AjusteAvance = {
  prendido: false,
  horario: null,
  minutosSinUsar: 10,
  libre: 0,
  semana: 100,
  tamanos: [...TAMANOS],
  aLaVez: 2,
  soloSinUsar: false,
  frentesEnParalelo: true,
  nuevosApagados: false,
  modelo: null,
  enjambre: 4,
}

/**
 * Cómo decide el avance mientras dura un enjambre (T-197, D-284): lanzado a mano, no espera «Cuándo» (ni el interruptor,
 * ni el horario, ni los minutos sin usar) y va hasta su tope en vez de «A la vez». Lo demás no cambia: el uso que deja
 * libre, el tope de la semana, las reservas por tamaño, los tamaños que acepta (sin ninguno, todos) y el modelo.
 */
export function ajusteDelEnjambre(a: AjusteAvance): AjusteAvance {
  return {
    ...a,
    prendido: true,
    horario: null,
    soloSinUsar: false,
    aLaVez: a.enjambre,
    tamanos: a.tamanos.length > 0 ? a.tamanos : [...TAMANOS],
  }
}

export const NINGUNO_APAGADO: AvanceApagado = { proyectos: [], frentes: [] }

/** Si el frente `carpeta` del proyecto `ruta` está apagado, o lo está su proyecto (FS-3). */
export function apagado(a: AvanceApagado, ruta: string, carpeta?: string): boolean {
  if (a.proyectos.includes(ruta)) return true
  return carpeta !== undefined && a.frentes.some((f) => f.ruta === ruta && f.carpeta === carpeta)
}

/** Prende o apaga un frente: lo que guarda `config.json` (solo los apagados). */
export function conFrente(a: AvanceApagado, ruta: string, carpeta: string, prendido: boolean): AvanceApagado {
  const otros = a.frentes.filter((f) => !(f.ruta === ruta && f.carpeta === carpeta))
  return { ...a, frentes: prendido ? otros : [...otros, { ruta, carpeta }] }
}

/** Prende o apaga un proyecto entero. */
export function conProyecto(a: AvanceApagado, ruta: string, prendido: boolean): AvanceApagado {
  const otros = a.proyectos.filter((r) => r !== ruta)
  return { ...a, proyectos: prendido ? otros : [...otros, ruta] }
}

/** Un proyecto recién creado: apagado si Capacidades dice que los nuevos empiezan apagados (D-220). */
export function alCrearProyecto(a: AvanceApagado, ajuste: AjusteAvance, ruta: string): AvanceApagado {
  return ajuste.nuevosApagados ? conProyecto(a, ruta, false) : a
}

// Las reglas con que decide (D-178 › 3 y 4).

/**
 * Lo que tiene que quedar del período para cada tamaño (D-178 › 3): lo grande, con el período casi entero. Lo chico
 * gastó de 3 a 13 % (D-194): con menos de 10 libre, se queda sin uso a mitad de camino. Son los números sin medidas:
 * con lo medido, cada tamaño pide el doble de lo que más gastó (D-299).
 */
export const RESERVA_SIN_MEDIDAS: Reservas = { chico: 10, mediano: 40, grande: 70 }

/**
 * Lo que tiene que quedar libre del período para empezar un paso de cada tamaño, en %. Sin medidas,
 * `RESERVA_SIN_MEDIDAS`; con lo medido, el doble del máximo gastado (D-299, `core/tamanos.ts` › `reservasDe`).
 */
export type Reservas = Record<TamanoPaso, number>

/** Un paso que se tomó y sigue sin hacer no se vuelve a tomar en este tiempo: algo lo frenó (D-178 › 4). */
export const NO_REPETIR_MS = 12 * 3_600_000

/**
 * Cuánto del período de 5 horas puede usar (D-178 › 3): lo que queda (cerrado, todo: arrancar lo abre) menos lo que
 * deja libre. null si no se puede: el uso no se conoce, alguna ventana está agotada o la semana llegó a su tope.
 */
export function disponible(uso: UsoSuscripcion | null, ajuste: AjusteAvance, ahora: number): number | null {
  if (!uso) return null
  if (uso.cincoHoras?.agotada || uso.semana?.agotada) return null
  if ((uso.semana?.usado ?? 0) >= ajuste.semana) return null
  const libera = uso.cincoHoras?.libera
  const abierto = typeof libera === 'number' && libera > ahora
  const queda = abierto ? 100 - (uso.cincoHoras?.usado ?? 0) : 100
  return queda - ajuste.libre
}

/**
 * Cuánto del uso de Codex puede usar (OA-I2, D-244): su ventana principal (la del mes en la cuenta gratis, la de 5 horas
 * en las pagas) hace de período y de tope a la vez: lo que queda menos lo que deja libre, y nada si llegó al % de la
 * semana del ajuste. null si no se puede: sin uso conocido o agotada.
 */
export function disponibleCodex(uso: VentanaUso | null, ajuste: AjusteAvance, ahora: number): number | null {
  if (!uso || uso.agotada) return null
  const abierto = uso.libera === null || uso.libera > ahora
  const usado = abierto ? uso.usado : 0
  if (usado >= ajuste.semana) return null
  return 100 - usado - ajuste.libre
}

/** Si un paso de ese tamaño cabe en lo disponible y el ajuste acepta ese tamaño. */
export function cabe(
  tamano: TamanoPaso,
  libre: number,
  ajuste: AjusteAvance,
  reservas: Reservas = RESERVA_SIN_MEDIDAS,
): boolean {
  return ajuste.tamanos.includes(tamano) && libre > reservas[tamano]
}

const minutos = (hora: string): number => {
  const [h, m] = hora.split(':').map(Number)
  return (h ?? 0) * 60 + (m ?? 0)
}

/** Si `ahora` cae en el horario: siempre, o de una hora a otra (puede cruzar la medianoche: de 23:00 a 7:00). */
export function enHorario(ajuste: AjusteAvance, ahora: number): boolean {
  if (!ajuste.horario) return true
  const d = new Date(ahora)
  const ya = d.getHours() * 60 + d.getMinutes()
  const desde = minutos(ajuste.horario.desde)
  const hasta = minutos(ajuste.horario.hasta)
  if (desde === hasta) return true
  return desde < hasta ? ya >= desde && ya < hasta : ya >= desde || ya < hasta
}

/**
 * Las condiciones baratas, sin leer nada (D-178 › 2, D-229 › 2): prendido, en horario, menos pasos suyos en marcha que
 * «A la vez» y, si el uso ya se conoce, que alcance. Con «Solo cuando no uso Iridium», además, Iridium sin usar los
 * minutos elegidos y ninguna sesión del usuario trabajando (así, con 1 a la vez, es el avance solo de antes).
 */
export function puedeMirar(c: Condiciones): boolean {
  return porQueNoMira(c) === null
}

/** Lo que miran las condiciones baratas. */
export interface Condiciones {
  ajuste: AjusteAvance
  ahora: number
  segundosSinUsar: number
  /** Si no es null, reemplaza los minutos sin usar del ajuste (solo pruebas, `IRIDIUM_AVANCE_SIN_USAR`). */
  sinUsarS?: number | null
  /** Los pasos que tomó el avance y siguen trabajando. */
  enCursoSuyos: number
  /** Las demás sesiones trabajando: las que abrió el usuario (o el Arranque), sin las de los encargos (T-358). */
  trabajandoTuyas: number
  uso: UsoSuscripcion | null
}

/** Cuál de las condiciones baratas no se cumple (T-358); `lleno`, ya trabajan todos los que entran a la vez. */
export function porQueNoMira(
  c: Condiciones,
): 'apagado' | 'horario' | 'lleno' | 'usando' | 'tuyas' | 'sin-uso' | null {
  if (!c.ajuste.prendido || c.ajuste.tamanos.length === 0) return 'apagado'
  if (!enHorario(c.ajuste, c.ahora)) return 'horario'
  if (c.enCursoSuyos >= c.ajuste.aLaVez) return 'lleno'
  if (c.ajuste.soloSinUsar) {
    if (c.segundosSinUsar < (c.sinUsarS ?? c.ajuste.minutosSinUsar * 60)) return 'usando'
    if (c.trabajandoTuyas > 0) return 'tuyas'
  }
  if (c.uso) {
    const libre = disponible(c.uso, c.ajuste, c.ahora)
    if (libre === null || libre <= 0) return 'sin-uso'
  }
  return null
}

/** Lo más que espera a que entre una versión nueva de Iridium, sin ningún paso suyo trabajando (T-358). */
export const ESPERA_ACTUALIZAR_MS = 30 * 60_000
/** Si no entró, cuánto sigue trabajando antes de darle otra oportunidad. */
export const SIGUE_SIN_ACTUALIZAR_MS = 2 * 3_600_000

/** Desde cuándo espera la versión nueva, o hasta cuándo sigue sin esperarla; null sin ninguna en camino. */
export type EsperaVersion = { espera: number } | { sigueHasta: number } | null

/**
 * La espera por la actualización, con límite (T-178, T-358). Iridium se reinicia cuando no trabaja nadie, y con encargos
 * toda la noche eso no llega nunca. El reloj corre recién cuando terminan los pasos del avance; si en media hora no
 * entró, lo demora otra cosa: el avance sigue dos horas y vuelve a dejarle lugar.
 */
export function esperarVersion(
  antes: EsperaVersion,
  d: { enCamino: boolean; enCursoSuyos: number; ahora: number; porEntrar?: boolean },
): EsperaVersion {
  // Ya esperó su plazo (T-430): el avance se queda quieto, y el límite lo pone Actualizar.
  if (d.porEntrar) return antes && 'espera' in antes ? antes : { espera: d.ahora }
  if (!d.enCamino) return null
  if (antes && 'sigueHasta' in antes) return d.ahora < antes.sigueHasta ? antes : { espera: d.ahora }
  if (!antes || d.enCursoSuyos > 0) return { espera: d.ahora }
  return d.ahora - antes.espera < ESPERA_ACTUALIZAR_MS
    ? antes
    : { sigueHasta: d.ahora + SIGUE_SIN_ACTUALIZAR_MS }
}

/** El aviso al volver cuenta lo que pasó con Iridium sin usar esto o más (como `SIN_USAR_PARA_EL_AVISO_S`). */
const AUSENTE_HASTA_S = 5 * 60

/**
 * Si el usuario no estaba (PA-4, D-229 › 7): Iridium sin usar 5 minutos, o menos si así lo pide el avance solo (los
 * minutos sin usar del ajuste, o los segundos de las pruebas). Lo que el avance tomó porque no estaba, entra al aviso.
 */
export function ausente(segundosSinUsar: number, ajuste: AjusteAvance, sinUsarS?: number | null): boolean {
  return segundosSinUsar >= Math.min(AUSENTE_HASTA_S, sinUsarS ?? ajuste.minutosSinUsar * 60)
}

/**
 * Lo que reservan los pasos en marcha (D-229 › 3): lo que pide cada tamaño para empezar. Se le resta a lo disponible
 * antes de elegir otro; es conservador a propósito (el uso releído ya cuenta lo que gastaron hasta ahí).
 */
export function reservado(tamanos: readonly TamanoPaso[], reservas: Reservas = RESERVA_SIN_MEDIDAS): number {
  return tamanos.reduce((suma, t) => suma + reservas[t], 0)
}

/** Un paso marcado `sola` en la ruta de un frente, con lo que hace falta para elegirlo. */
export interface PasoSolo {
  ruta: string
  /** El nombre del proyecto. */
  proyecto: string
  frente: string
  carpeta: string
  texto: string
  tamano: TamanoPaso
  /** Desde 1, en `docs/modulos/<carpeta>/estado.md` (en `docs/trabajo.md`, los del Núcleo). */
  linea: number
  /** Su frente está en curso: va antes que los demás para lo mediano y lo grande. */
  enCurso: boolean
  /** Un `T-n` del Núcleo (D-193): sin frente, con su `Tamaño:` en `docs/trabajo.md`; la carpeta va vacía. */
  codigo?: string
  /** La fecha de `**Última actualización:**` del `estado.md` del frente (ms); null si no la tiene. */
  actualizado: number | null
  /** Va en una copia nueva del proyecto (D-274 › 1): lo pone la fila, no el que lee la ruta. */
  enCopia?: boolean
  /**
   * Va en la copia ya abierta de su frente, que está quieta (T-258, con el enjambre): la carpeta de esa copia. Lo pone
   * la fila; con él, `enCopia` también va.
   */
  copiaAbierta?: string
  /**
   * Un paso de la ruta del hito en curso (T-165, D-278): la carpeta va vacía (toca los documentos de todos, como el
   * Núcleo) y `texto` lleva «(hito 4)» para la tarjeta; `paso` es el texto de la ruta, sin eso.
   */
  hito?: { numero: number; nombre: string; documento: string; paso: string }
  /**
   * Lo que se le pide a la IA en lugar de «sigue con…» (T-285): juntar una copia del avance que chocó con el proyecto.
   * Va con `copiaAbierta`.
   */
  pedido?: string
}

// Dónde va cada paso (En paralelo, parte 4, D-274 › 1 y 2).

/**
 * El lugar libre de un proyecto para el avance solo:
 * - `carpeta`: la carpeta del proyecto, como siempre; con `soloFrentes`, porque una copia trabaja, solo un paso de un
 *   frente que dice qué toca (la Bandeja, ponerse al día, la revisión y el Núcleo tocan lo de todos y esperan);
 * - `copia`: una copia nueva, porque en la carpeta trabaja un paso del avance del frente `ocupa`: solo un paso de otro
 *   frente que dice qué toca y no choca con él; con el enjambre, también en el proyecto que usás (`ocupa` vacío: la
 *   carpeta es tuya y no se toca);
 * - null: nada (el proyecto que usás, tu chat en la carpeta, un paso del avance que no es de un frente, el interruptor
 *   apagado con la carpeta ocupada).
 */
export type LugarLibre = { donde: 'carpeta'; soloFrentes: boolean } | { donde: 'copia'; ocupa: string } | null

export function lugarDe(p: {
  /** El usuario lo tocó en Iridium hace menos de 10 minutos (D-229 › 4). */
  usado: boolean
  /** Quién trabaja en la carpeta del proyecto: nadie, una sesión tuya o un paso del avance (con la carpeta de su frente, o null). */
  carpeta: 'libre' | 'tuya' | { avance: string | null }
  /** La IA de alguna copia del proyecto está trabajando. */
  copiaTrabajando: boolean
  /** El interruptor Frentes en paralelo (D-274 › 7). */
  frentesEnParalelo: boolean
  /**
   * Hay un enjambre lanzado (D-287): el proyecto que usás o donde trabaja tu chat no se toca en su carpeta, pero sus
   * frentes van en copias aparte (con Frentes en paralelo prendido).
   */
  enjambre?: boolean
}): LugarLibre {
  if (p.usado || p.carpeta === 'tuya')
    return p.enjambre && p.frentesEnParalelo ? { donde: 'copia', ocupa: '' } : null
  if (p.carpeta === 'libre') return { donde: 'carpeta', soloFrentes: p.copiaTrabajando }
  if (!p.frentesEnParalelo || !p.carpeta.avance) return null
  return { donde: 'copia', ocupa: p.carpeta.avance }
}

/** Un frente como lo mira el avance para saber si choca (los del mapa, D-233). */
export interface FrenteDelAvance {
  clave: string
  toca: readonly string[] | null
  choques: readonly { clave: string }[]
}

/**
 * Si un paso entra en el lugar libre de su proyecto. `fuera`, los frentes con copia abierta o que chocan con una
 * (`frentesFueraDelAvance`); `frentes`, los del mapa (sin ellos, ningún paso va con una copia trabajando ni en una copia);
 * `puede`, si su frente puede abrir una copia (git, cambios sin commit, el tope: `puedeIrEnParalelo`).
 */
export function vaEnLugar(
  lugar: LugarLibre,
  carpeta: string,
  fuera: ReadonlySet<string>,
  frentes: readonly FrenteDelAvance[] | null,
  puede: (frente: string) => boolean = () => true,
): boolean {
  if (!lugar) return false
  if (carpeta && fuera.has(carpeta)) return false
  if (lugar.donde === 'carpeta' && !lugar.soloFrentes) return true
  // Lo demás, solo un frente que dice qué toca.
  const f = carpeta ? frentes?.find((x) => x.clave === carpeta) : undefined
  if (!f?.toca) return false
  if (lugar.donde === 'carpeta') return true
  if (carpeta === lugar.ocupa || f.choques.some((c) => c.clave === lugar.ocupa)) return false
  return puede(carpeta)
}

/** Un proyecto con respuestas del usuario sin procesar (la misma lectura del Arranque, `candidatosDe`). */
export interface RespuestasSolas {
  ruta: string
  nombre: string
  preguntas: string[]
  /** La respuesta más vieja (ms). */
  desde: number
}

/**
 * Lo que un proyecto tiene para revisar (D-193): sus ideas `nueva` sin evaluar, los pasos sin tamaño de los frentes que
 * no están en pausa ni hechos (cuántos por frente) y los `T-n` del Núcleo pendientes sin tamaño.
 */
export interface RevisionSola {
  ruta: string
  nombre: string
  ideas: string[]
  /** Las ideas `nueva` ya evaluadas que no dicen si conviene aprobarlas (D-383). */
  sinRecomendacion?: string[]
  /**
   * Las ideas con un comentario del usuario sin responder (R-218). `cuantos`: los comentarios y respuestas que tiene,
   * para que uno nuevo en la misma idea se vuelva a mandar.
   */
  comentadas?: { codigo: string; cuantos: number }[]
  /** Los pasos sin tamaño de cada frente: cuántos y su texto (el texto, para recordar cuáles ya se revisaron). */
  pasos: { frente: string; cuantos: number; textos?: string[] }[]
  nucleo: string[]
  /** Los frentes que no están en pausa ni hechos y no tienen nada por hacer en su ruta. */
  sinPasos: string[]
  /** El trabajo aprobado de un frente que su ruta no nombra: la IA lo ubica en la ruta, con su tamaño. */
  sinLugar: { frente: string; codigos: string[] }[]
  /** El hito en curso (1 a 9) cuyo documento no tiene `## Ruta` (T-165): «4 — UX (`docs/04-ux.md`)». */
  hitoSinRuta?: string | null
  /** Los pasos `depende` de un frente que esperaban un hito que ya llegó (T-165): la IA les saca el `depende`. */
  llegaron?: { frente: string; textos: string[] }[]
  /**
   * Los frentes quietos: les queda algo, nada va solo y ninguna pregunta te espera. `texto`: lo que sigue; `vez`: el
   * período en que se miran, para volver a mirarlos aunque ya se hayan revisado (lo que esperan puede haber pasado).
   */
  quietos?: { frente: string; texto: string; vez: number }[]
}

/** Cada cuánto se vuelve a mirar un frente quieto. */
export const MIRAR_QUIETOS_CADA_MS = 7 * 24 * 3_600_000

/** Un proyecto con novedades del framework sin aplicar (T-188): el avance solo lo pone al día como un paso más. */
export interface AlDiaSolo {
  ruta: string
  nombre: string
  /** Las novedades que le tocan, del más viejo al más nuevo (las de la tarjeta). */
  novedades: NovedadFramework[]
}

export type Eleccion =
  | { tipo: 'bandeja'; candidato: RespuestasSolas }
  | { tipo: 'al-dia'; alDia: AlDiaSolo }
  | { tipo: 'revision'; revision: RevisionSola }
  | { tipo: 'paso'; paso: PasoSolo }

/** El texto con que se anota ponerse al día en `arranques.json` y se ve en la tarjeta y en el aviso al volver. */
export const TEXTO_AL_DIA = 'Ponerse al día con el framework'

/**
 * Lo que cuesta ponerse al día (T-188): de una a tres novedades, chico (cada una pide un ajuste acotado: una línea, un
 * campo, una regla); más, mediano.
 */
export const tamanoAlDia = (a: AlDiaSolo): TamanoPaso => (a.novedades.length <= 3 ? 'chico' : 'mediano')

/** El texto con que se anota la revisión en `arranques.json` y se ve en el aviso al volver. */
export const TEXTO_REVISION = 'Revisar las ideas y los frentes'

/** Una revisión por proyecto y por día, como mucho (D-193). */
export const REVISAR_CADA_MS = 24 * 3_600_000

/** Si hay algo para revisar: los frentes sin pasos solos no la piden (si la IA no pudo sumarles, se repetiría cada día). */
export const hayQueRevisar = (r: RevisionSola): boolean =>
  r.ideas.length > 0 ||
  (r.sinRecomendacion?.length ?? 0) > 0 ||
  (r.comentadas?.length ?? 0) > 0 ||
  r.pasos.length > 0 ||
  r.nucleo.length > 0 ||
  r.sinLugar.length > 0 ||
  !!r.hitoSinRuta ||
  (r.llegaron?.length ?? 0) > 0 ||
  (r.quietos?.length ?? 0) > 0

/**
 * Las claves de lo que una revisión manda a mirar (Q-419): cada idea, cada trabajo del Núcleo, cada paso sin tamaño,
 * cada trabajo sin lugar y cada frente sin pasos. Iridium las anota al tomarla y no las vuelve a mandar.
 */
export function clavesDeRevision(r: RevisionSola): string[] {
  return [
    ...r.ideas.map((c) => `idea|${c}`),
    ...(r.sinRecomendacion ?? []).map((c) => `recomendar|${c}`),
    ...(r.comentadas ?? []).map((c) => `comentario|${c.codigo}|${c.cuantos}`),
    ...r.nucleo.map((c) => `nucleo|${c}`),
    ...r.pasos.flatMap((p) => (p.textos ?? []).map((t) => `paso|${p.frente}|${t}`)),
    ...r.sinLugar.flatMap((f) => f.codigos.map((c) => `lugar|${f.frente}|${c}`)),
    ...r.sinPasos.map((f) => `sin-pasos|${f}`),
    ...(r.hitoSinRuta ? [`hito-sin-ruta|${r.hitoSinRuta}`] : []),
    ...(r.llegaron ?? []).flatMap((f) => f.textos.map((t) => `llego|${f.frente}|${t}`)),
    ...(r.quietos ?? []).map((f) => `quieto|${f.frente}|${f.texto}|${f.vez}`),
  ]
}

/**
 * Lo que queda por revisar de un proyecto sacando lo que ya se revisó (Q-419): si la IA no pudo resolver algo (un paso
 * que necesita al usuario, una idea que dejó sin tamaño), no se le vuelve a mandar en cada revisión ni en cada enjambre.
 * Un paso sin texto conocido (de antes) cuenta como nuevo.
 */
export function sinRevisar(r: RevisionSola, revisados: ReadonlySet<string>): RevisionSola {
  const nuevo = (k: string) => !revisados.has(k)
  return {
    ...r,
    ideas: r.ideas.filter((c) => nuevo(`idea|${c}`)),
    ...(r.sinRecomendacion
      ? { sinRecomendacion: r.sinRecomendacion.filter((c) => nuevo(`recomendar|${c}`)) }
      : {}),
    ...(r.comentadas
      ? { comentadas: r.comentadas.filter((c) => nuevo(`comentario|${c.codigo}|${c.cuantos}`)) }
      : {}),
    nucleo: r.nucleo.filter((c) => nuevo(`nucleo|${c}`)),
    pasos: r.pasos.flatMap((p) => {
      if (!p.textos) return [p]
      const textos = p.textos.filter((t) => nuevo(`paso|${p.frente}|${t}`))
      return textos.length ? [{ ...p, cuantos: textos.length, textos }] : []
    }),
    sinLugar: r.sinLugar.flatMap((f) => {
      const codigos = f.codigos.filter((c) => nuevo(`lugar|${f.frente}|${c}`))
      return codigos.length ? [{ ...f, codigos }] : []
    }),
    sinPasos: r.sinPasos.filter((f) => nuevo(`sin-pasos|${f}`)),
    hitoSinRuta: r.hitoSinRuta && nuevo(`hito-sin-ruta|${r.hitoSinRuta}`) ? r.hitoSinRuta : null,
    llegaron: (r.llegaron ?? []).flatMap((f) => {
      const textos = f.textos.filter((t) => nuevo(`llego|${f.frente}|${t}`))
      return textos.length ? [{ ...f, textos }] : []
    }),
    quietos: (r.quietos ?? []).filter((f) => nuevo(`quieto|${f.frente}|${f.texto}|${f.vez}`)),
  }
}

/**
 * La clave con que se recuerda lo que se tomó, para no repetirlo en 12 horas: el paso por su texto (la línea cambia
 * al editar la ruta); las respuestas, por cuáles son (si el usuario responde otra, es trabajo nuevo).
 */
export function clave(
  ruta: string,
  paso: { carpeta: string; texto: string } | null | undefined,
  preguntas: readonly string[],
): string {
  return paso ? `${ruta}|${paso.carpeta}|${paso.texto}` : `${ruta}|bandeja|${[...preguntas].sort().join(',')}`
}

/** La clave de la revisión de un proyecto: la de un paso sin carpeta con `TEXTO_REVISION`. */
export const claveRevision = (ruta: string): string => clave(ruta, { carpeta: '', texto: TEXTO_REVISION }, [])

/** La de ponerse al día (T-188): un paso sin carpeta con `TEXTO_AL_DIA`; no se repite en 12 horas, como un paso. */
export const claveAlDia = (ruta: string): string => clave(ruta, { carpeta: '', texto: TEXTO_AL_DIA }, [])

export function claveDe(e: Eleccion): string {
  return e.tipo === 'bandeja'
    ? clave(e.candidato.ruta, null, e.candidato.preguntas)
    : e.tipo === 'al-dia'
      ? claveAlDia(e.alDia.ruta)
      : e.tipo === 'revision'
        ? claveRevision(e.revision.ruta)
        : clave(e.paso.ruta, e.paso, [])
}

/**
 * Qué toma (D-176, D-178 › 4, D-193, T-188), en orden: las respuestas de la Bandeja (como un paso chico), la que espera
 * hace más; después ponerse al día con el framework (chico o mediano, según cuántas novedades); después la revisión de un proyecto con algo para revisar (también chica); después el paso chico del frente que
 * hace más que no se toca; después el primer paso que cabe, del frente en curso primero y de los demás (y del Núcleo)
 * después. Lo apagado y lo en pausa ya vienen sacados; `tomados`, las claves de lo que se tomó hace menos de 12 horas
 * (las revisiones, de un día).
 */
export function elegirPaso(
  bandeja: readonly RespuestasSolas[],
  pasos: readonly PasoSolo[],
  libre: number | ((ruta: string) => number),
  ajuste: AjusteAvance,
  tomados: ReadonlySet<string>,
  revisiones: readonly RevisionSola[] = [],
  alDia: readonly AlDiaSolo[] = [],
  reservas: Reservas | ((ruta: string) => Reservas) = RESERVA_SIN_MEDIDAS,
): Eleccion | null {
  // Lo libre puede ser de cada proyecto: los que van con Codex miran el uso de Codex (OA-I2, D-244).
  const libreDe = typeof libre === 'number' ? () => libre : libre
  // Lo que pide libre cada tamaño también: lo medido es del período de Claude (D-299).
  const reservasDe = typeof reservas === 'function' ? reservas : () => reservas
  const entra = (t: TamanoPaso, ruta: string) => cabe(t, libreDe(ruta), ajuste, reservasDe(ruta))
  const nuevo = (e: Eleccion) => !tomados.has(claveDe(e))
  const chicoCabe = (ruta: string) => entra('chico', ruta)
  const respuestas = [...bandeja]
    .filter((c) => chicoCabe(c.ruta))
    .sort((a, b) => a.desde - b.desde || a.nombre.localeCompare(b.nombre, 'es'))
    .map((candidato): Eleccion => ({ tipo: 'bandeja', candidato }))
    .find(nuevo)
  if (respuestas) return respuestas
  // Antes que la revisión y los pasos: una novedad sin aplicar puede cambiar cómo se escriben (D-273).
  const ponerse = alDia
    .filter((a) => a.novedades.length > 0 && entra(tamanoAlDia(a), a.ruta))
    .map((a): Eleccion => ({ tipo: 'al-dia', alDia: a }))
    .find(nuevo)
  if (ponerse) return ponerse
  const revision = revisiones
    .filter((r) => hayQueRevisar(r) && chicoCabe(r.ruta))
    .map((revision): Eleccion => ({ tipo: 'revision', revision }))
    .find(nuevo)
  if (revision) return revision
  const viejo = (p: PasoSolo) => p.actualizado ?? Number.NEGATIVE_INFINITY
  // Estable: a igual fecha, el orden de los proyectos y de la ruta.
  const chico = pasos
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => p.tamano === 'chico' && chicoCabe(p.ruta))
    .sort((a, b) => viejo(a.p) - viejo(b.p) || a.i - b.i)
    .map(({ p }): Eleccion => ({ tipo: 'paso', paso: p }))
    .find(nuevo)
  if (chico) return chico
  return (
    [...pasos.filter((p) => p.enCurso), ...pasos.filter((p) => !p.enCurso)]
      .filter((p) => entra(p.tamano, p.ruta))
      .map((paso): Eleccion => ({ tipo: 'paso', paso }))
      .find(nuevo) ?? null
  )
}

/** El primer mensaje de la conversación (FS-4): nombra el paso, su frente y dónde está; las respuestas, como el Arranque. */
export function textoDe(e: Eleccion): string {
  if (e.tipo === 'bandeja') return MENSAJE_SEGUI
  if (e.tipo === 'al-dia') return `Avance solo: ${mensajePonerseAlDia(e.alDia.novedades)}`
  if (e.tipo === 'revision') {
    const r = e.revision
    const partes = [
      r.ideas.length ? `ideas nuevas sin evaluar: ${r.ideas.join(', ')}` : null,
      r.sinRecomendacion?.length
        ? `ideas evaluadas sin su recomendación (aprobar o rechazar): ${r.sinRecomendacion.join(', ')}`
        : null,
      r.comentadas?.length
        ? `ideas con un comentario del usuario sin responder: ${r.comentadas.map((c) => c.codigo).join(', ')}`
        : null,
      r.pasos.length
        ? `pasos sin tamaño en ${r.pasos.map((p) => `${p.frente} (${p.cuantos})`).join(', ')}`
        : null,
      r.nucleo.length ? `trabajos del Núcleo sin tamaño: ${r.nucleo.join(', ')}` : null,
      r.sinPasos.length ? `frentes sin nada por hacer en su ruta: ${r.sinPasos.join(', ')}` : null,
      r.sinLugar.length
        ? `trabajo aprobado sin lugar en la ruta de su frente: ${r.sinLugar.map((f) => `${f.frente} (${f.codigos.join(', ')})`).join(', ')}`
        : null,
      r.hitoSinRuta ? `el hito en curso no tiene ruta: ${r.hitoSinRuta}` : null,
      r.llegaron?.length
        ? `pasos de un frente que esperaban un hito que ya llegó: ${r.llegaron.map((f) => `${f.frente} (${f.textos.map((t) => `«${t}»`).join(', ')})`).join(', ')}`
        : null,
      r.quietos?.length
        ? `frentes quietos, sin nada que vaya solo ni una pregunta abierta (mira si lo que esperan ya pasó): ${r.quietos.map((f) => `${f.frente} («${f.texto}»)`).join(', ')}`
        : null,
    ].filter(Boolean)
    return `Avance solo: revisión. Revisa, sin hacer el trabajo, ${partes.join('; ')}.`
  }
  const p = e.paso
  if (p.pedido) return `Avance solo: ${p.pedido}`
  if (p.hito)
    return (
      `Avance solo: sigue con «${p.hito.paso}» del hito ${p.hito.numero} — ${p.hito.nombre} ` +
      `(\`${p.hito.documento}\`, línea ${p.linea}, ${p.tamano}).`
    )
  if (p.codigo)
    return `Avance solo: sigue con ${p.codigo} «${p.texto}» del Núcleo (\`docs/trabajo.md\`, ${p.tamano}).`
  return (
    `Avance solo: sigue con «${p.texto}» del frente ${p.frente} ` +
    `(\`docs/modulos/${p.carpeta}/estado.md\`, línea ${p.linea}, ${p.tamano}).`
  )
}
