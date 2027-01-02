// Actualizar (R-12, T-46, 04-ux.md › W-1 y F-7): un solo botón en la barra de estado junta «Armar» y «Reiniciar
// ahora». El estado sale de lo que ven las dos vigías (los cambios sin armar y la versión lista) y de si la IA del
// código de Iridium está trabajando (modulos/orden/diseno-tecnico.md › Actualizar).
import { fechaExacta } from './fechas'
import type { ActualizarSolo, PlazosEntrada, SinArmar, VersionNueva } from './puente'

export type EstadoActualizar =
  | { tipo: 'al-dia' }
  /** `lista`: ya hay una versión armada (o bajada de GitHub), Actualizar solo reinicia; si no, arma antes. */
  | { tipo: 'disponible'; lista: boolean; detalle: string }
  | { tipo: 'armando'; desde: number | null }
  | { tipo: 'fallo'; motivo: string }
  /** La IA de Iridium está trabajando: armar ahora tomaría su trabajo a mitad de camino. */
  | { tipo: 'bloqueado'; detalle: string }

export interface DatosActualizar {
  sinArmar: SinArmar | null
  version: VersionNueva | null
  /** La IA del proyecto del código de Iridium está trabajando. */
  iaTrabajando: boolean
}

export function estadoActualizar({ sinArmar, version, iaTrabajando }: DatosActualizar): EstadoActualizar {
  if (sinArmar?.armando) return { tipo: 'armando', desde: sinArmar.desde }
  const pendiente = sinArmar?.pendiente ?? null
  if (pendiente) {
    const detalle = `Trae «${pendiente.mensaje}» (${pendiente.commit}) y lo anterior que falte`
    if (iaTrabajando) return { tipo: 'bloqueado', detalle }
    if (sinArmar?.fallo) return { tipo: 'fallo', motivo: sinArmar.fallo.motivo }
    return { tipo: 'disponible', lista: false, detalle }
  }
  if (version) {
    const armada = `Trae «${version.mensaje}» (${version.commit}), armada el ${fechaExacta(Date.parse(version.fecha))}${version.sinGuardar ? ' con cambios sin commitear' : ''}`
    // Ya se intentó y no entró (Defecto 3): se dice, con el motivo; se reintenta al reiniciar o al cerrar.
    const noEntro = version.noEntro
      ? `. El ${fechaExacta(Date.parse(version.noEntro.fecha))} no entró: ${version.noEntro.motivo}`
      : ''
    return { tipo: 'disponible', lista: true, detalle: armada + noEntro }
  }
  return { tipo: 'al-dia' }
}

/** «1 min», «12 min», «menos de un minuto»: cuánto lleva armando. */
export function tiempoArmando(desde: number | null, ahora: number): string {
  if (desde === null) return ''
  const min = Math.floor((ahora - desde) / 60_000)
  return min < 1 ? 'menos de un minuto' : `${min} min`
}

/**
 * Actualizar solo (T-67): con los cambios commiteados y la IA de Iridium libre un rato, arma; con la versión lista,
 * reinicia cuando ninguna IA trabaja ni espera lo que dejó de fondo e Iridium lleva unos minutos sin usarse (Q-167: la
 * PC puede seguir en uso para otra cosa). El botón sigue para hacerlo ya. Las pruebas lo apagan
 * (`IRIDIUM_ACTUALIZAR_SOLO=no`) o lo aceleran (un número: la espera en ms, y reinicia sin esperar a que Iridium quede
 * sin usar).
 */
const MIN = 60_000
/** Los plazos de una versión lista (T-430). Todos menos `separacion` corren desde que la primera no entró. */
export const PLAZOS_ENTRADA: PlazosEntrada = {
  entra: 30 * MIN,
  avisa: 30 * MIN,
  suelta: 40 * MIN,
  descanso: 60 * MIN,
  separacion: 120 * MIN,
}
export const SOLO: ActualizarSolo = { esperaMs: MIN, quietoSeg: 180, plazos: PLAZOS_ENTRADA }

/** `x120`: todo ciento veinte veces más corto, también lo de no usar Iridium (las pruebas de los plazos). */
export function actualizarSolo(variable: string | undefined): ActualizarSolo | null {
  if (variable === 'no') return null
  const veces = Number(/^x(\d+)$/.exec(variable ?? '')?.[1] ?? 0)
  if (veces > 0) {
    const p = PLAZOS_ENTRADA
    return {
      esperaMs: SOLO.esperaMs / veces,
      quietoSeg: SOLO.quietoSeg / veces,
      plazos: {
        entra: p.entra / veces,
        avisa: p.avisa / veces,
        suelta: p.suelta / veces,
        descanso: p.descanso / veces,
        separacion: p.separacion / veces,
      },
    }
  }
  const ms = Number(variable)
  return variable && Number.isFinite(ms) && ms >= 0
    ? { esperaMs: ms, quietoSeg: 0, plazos: PLAZOS_ENTRADA }
    : SOLO
}

export interface DatosSolo {
  sinArmar: SinArmar | null
  version: VersionNueva | null
  /** La IA del código de Iridium trabaja o espera lo que dejó de fondo: sus cambios pueden estar a medias. */
  iaIridiumOcupada: boolean
  /** Algo se cortaría al reiniciar: una IA que trabaja o espera lo de fondo, una consola, una carpeta que se da. */
  algunaOcupada: boolean
  /** El commit que ya se armó solo y falló: no se reintenta hasta que haya otro. */
  fallido: string | null
  /** La versión lista ya esperó su plazo (T-430): lo que falte armar no la tapa. */
  entrando?: boolean
  /** Iridium se reinició solo hace poco: la versión lista espera. */
  separada?: boolean
}

/**
 * Qué toca hacer solo, si algo: `armar` (hay commits sin armar, sin cambios a medias, nada armándose y la IA de Iridium
 * libre, y no es lo que `pnpm volver` dejó afuera) o `reiniciar` (hay una versión lista que no falló al ponerse, nada
 * nuevo que se pueda armar y nada que se corte). Las esperas (que siga así un rato, que Iridium esté sin usar) las pone
 * quien llama.
 */
export function queHacerSolo(d: DatosSolo): 'armar' | 'reiniciar' | null {
  const s = d.sinArmar
  if (s?.armando) return null
  if (s?.pendiente && !d.entrando) {
    const commit = s.pendiente.commit
    // Lo que no se puede armar ahora tampoco tapa la que ya está lista (T-430).
    if (s.limpio && !d.iaIridiumOcupada && commit !== d.fallido && commit !== s.retenido) return 'armar'
  }
  // Una versión que ya no entró (Defecto 3) no se reintenta sola: reiniciaría cada vez que Iridium quede sin usar.
  if (d.version && !d.version.noEntro && !d.algunaOcupada && !d.separada) return 'reiniciar'
  return null
}

// ── El plazo de una versión lista (T-430, ajusta D-122) ──────────────────────────────────────────────────────────

/**
 * `libre`: entra si encuentra un hueco. `entrando`: esperó su plazo, y nada que Iridium empiece solo arranca hasta que
 * entre. `suelta`: ni así entró; todo sigue un rato y se vuelve a probar.
 */
export type FaseEntrada = 'libre' | 'entrando' | 'suelta'

export interface EstadoEntrada {
  /** Desde cuándo hay una versión lista sin entrar: la primera, aunque después se armen otras. */
  desde: number | null
  fase: FaseEntrada
  /** Cuándo empezó la fase. */
  cuando: number
  /** Desde cuándo no hay ni versión ni nada por armar; null si hay. */
  sinNada: number | null
}
export const SIN_ENTRADA: EstadoEntrada = { desde: null, fase: 'libre', cuando: 0, sinNada: null }

/** Entre que se termina de armar y se ve la versión pasan unos segundos sin nada a la vista: no es que se haya ido. */
const SE_FUE_MS = 60_000

/** Desde cuándo puede reiniciar solo: un rato después de la última vez. Una hora por venir (cambió el reloj) no vale. */
export const puedeDesde = (ultimo: number | null, ahora: number, p: PlazosEntrada): number =>
  ultimo !== null && ultimo <= ahora ? ultimo + p.separacion : 0

/** Cuándo se cumple el plazo de la que está lista. */
export const venceEn = (desde: number, ultimo: number | null, ahora: number, p: PlazosEntrada): number =>
  Math.max(desde + p.entra, puedeDesde(ultimo, ahora, p))

/**
 * El paso siguiente de la espera. No se pasa a `entrando` mientras se usa Iridium: no podría reiniciar igual, y los
 * encargos quedarían quietos en vano.
 */
export function seguirEntrada(
  antes: EstadoEntrada,
  d: {
    sinArmar: SinArmar | null
    version: VersionNueva | null
    /** El usuario usa Iridium o la usó recién. */
    usando: boolean
    ultimoReinicio: number | null
    ahora: number
  },
  p: PlazosEntrada,
): EstadoEntrada {
  const { ahora, version } = d
  // Una que ya no entró no se reintenta sola: no hay nada que esperar.
  if (version?.noEntro) return SIN_ENTRADA
  if (!version && !d.sinArmar?.armando && !d.sinArmar?.pendiente) {
    if (antes.desde === null) return SIN_ENTRADA
    const sinNada = antes.sinNada ?? ahora
    return ahora - sinNada >= SE_FUE_MS ? SIN_ENTRADA : { ...antes, sinNada }
  }
  const e: EstadoEntrada = { ...antes, sinNada: null }
  if (!version && e.desde === null) return SIN_ENTRADA
  const desde = e.desde ?? ahora
  const paso = (fase: FaseEntrada): EstadoEntrada => ({ desde, fase, cuando: ahora, sinNada: null })
  if (e.fase === 'entrando') return ahora - e.cuando >= p.suelta ? paso('suelta') : { ...e, desde }
  const vencio =
    e.fase === 'suelta' ? ahora - e.cuando >= p.descanso : ahora >= venceEn(desde, d.ultimoReinicio, ahora, p)
  return vencio && version && !d.usando ? paso('entrando') : { ...e, desde }
}

/** Algo que se cortaría al reiniciar, con el nombre que ve el usuario. */
export interface FaltaParaEntrar {
  que: 'ia' | 'fondo' | 'consola' | 'carpeta' | 'github' | 'armado'
  nombre: string
}

/** Lo que ve la ventana de la versión que espera. */
export interface EntradaVista {
  fase: FaseEntrada
  faltan: FaltaParaEntrar[]
  /** Se usa Iridium: no se le reinicia encima. */
  usando: boolean
  /** La pidió la IA de un proyecto (T-441): entra apenas pueda, sin esperar su plazo. */
  pedida?: true
  /** Lo más temprano que puede entrar sola, si todavía no puede. */
  desdeCuando: number | null
  /** Con `suelta`, cuándo se vuelve a probar. */
  reintenta: number | null
  /** Pasó una hora y no entró: sale el aviso. */
  aviso: boolean
  reiniciando: boolean
}

const QUE_FALTA: Record<FaltaParaEntrar['que'], (nombre: string) => string> = {
  ia: (n) => `que termine la IA de ${n}`,
  fondo: (n) => `que termine lo de fondo de la IA de ${n}`,
  consola: (n) => `que termine la consola «${n}»`,
  carpeta: (n) => `que quede lista la carpeta de ${n}`,
  github: (n) => `que ${n} termine de sincronizarse con GitHub`,
  armado: (n) => `que termine de armarse ${n}`,
}
export const textoFalta = (f: FaltaParaEntrar): string => QUE_FALTA[f.que](f.nombre)

const horaDe = (ms: number) => {
  const d = new Date(ms)
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
}
/** El rato sin usar Iridium que pide Actualizar solo, en palabras. */
const DEJAR_DE_USAR = 'que dejes de usar Iridium unos 3 minutos'
const DEJAR_DE_USAR_PEDIDA = 'que dejes de usar Iridium unos segundos'

/** Todo lo que falta, en palabras. */
export const loQueFalta = (v: Pick<EntradaVista, 'faltan' | 'usando' | 'pedida'>): string[] => [
  ...v.faltan.map(textoFalta),
  ...(v.usando ? [v.pedida ? DEJAR_DE_USAR_PEDIDA : DEJAR_DE_USAR] : []),
]

/** Lo que dice la barra de abajo al lado de Actualizar: corto a la vista, entero en el título. */
export function textoDeEntrada(v: EntradaVista): { corto: string; largo: string } | null {
  if (v.desdeCuando !== null) {
    const corto = `entra sola desde las ${horaDe(v.desdeCuando)}`
    return { corto, largo: `Iridium se reinició solo hace poco: la versión nueva ${corto}.` }
  }
  const falta = loQueFalta(v)
  const primera = falta[0]
  if (primera === undefined) return null
  const mas = falta.length > 1 ? ` y ${falta.length - 1} más` : ''
  const largo = `Para entrar sola, la versión nueva espera ${enumerar(falta)}.`
  if (v.fase === 'entrando')
    return {
      corto: `por entrar: espera ${primera}${mas}`,
      largo: `${largo} Mientras tanto, los encargos y el avance solo no empiezan nada nuevo: siguen después de reiniciar.`,
    }
  if (v.fase === 'suelta' && v.reintenta !== null)
    return {
      corto: `espera ${primera}${mas}`,
      largo: `${largo} Los encargos siguen trabajando; vuelve a probar a las ${horaDe(v.reintenta)}.`,
    }
  return { corto: `espera ${primera}${mas}`, largo }
}

const enumerar = (xs: readonly string[]): string =>
  xs.length < 2 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`

/** Después de «Esperar» (T-478): lo que falta que termine para reiniciarse solo. */
export interface EsperaReinicio {
  faltan: FaltaParaEntrar[]
}

/** Lo que dice la barra mientras Iridium espera para reiniciarse, como lo eligió el usuario. */
export function textoDeEspera(e: EsperaReinicio): { corto: string; largo: string } {
  const falta = e.faltan.map(textoFalta)
  const como = 'No pregunta de nuevo ni corta nada. Para no esperar más, toca Actualizar y después Cancelar.'
  if (falta[0] === undefined)
    return { corto: 'se reinicia solo en unos segundos', largo: `Iridium está por reiniciarse. ${como}` }
  const mas = falta.length > 1 ? ` y ${falta.length - 1} más` : ''
  return {
    corto: `se reinicia solo: espera ${falta[0]}${mas}`,
    largo: `Iridium se reinicia solo: espera ${enumerar(falta)}. ${como}`,
  }
}

/** El aviso de la hora: qué falta y qué se puede hacer. */
export function textoDelAvisoDeEntrada(v: EntradaVista): { titulo: string; que: string; hacer: string } {
  return {
    titulo: 'La versión nueva de Iridium no pudo entrar',
    que: `Falta ${enumerar(loQueFalta(v))}.`,
    hacer: v.faltan.some((f) => f.que === 'ia' || f.que === 'fondo' || f.que === 'consola')
      ? 'Entra sola cuando termine. Si la quieres ya, Actualizar ahora te pregunta antes de cortar algo.'
      : 'Entra sola apenas se pueda, o tócalo para ponerla ya.',
  }
}

/**
 * Si el avance solo espera a la actualización (T-178): con algo que Actualizar solo va a hacer (armar o reiniciar) o
 * armándose, no toma pasos nuevos; los que están en marcha terminan, Iridium se reinicia con la versión nueva y el avance
 * sigue al volver a abrir. Lo que Actualizar solo no haría (cambios sin commitear, un armado que falló, lo retenido, una
 * versión que no entró) no lo frena: si no, quedaría quieto para siempre.
 */
export function avanceEsperaActualizar(d: {
  sinArmar: SinArmar | null
  version: VersionNueva | null
  /** Iridium se reinició solo hace poco: la nueva no va a entrar todavía, esperarla sería en vano (T-430). */
  separada?: boolean
}): boolean {
  if (d.separada) return false
  if (d.sinArmar?.armando) return true
  const fallido = d.sinArmar?.fallo ? (d.sinArmar.pendiente?.commit ?? null) : null
  return queHacerSolo({ ...d, iaIridiumOcupada: false, algunaOcupada: false, fallido }) !== null
}

/** Cuánto se espera para volver a intentar publicar la misma versión (sin internet, GitHub caído). */
export const REINTENTO_PUBLICAR_MS = 6 * 60 * 60 * 1000

/** La última versión que se mandó a publicar sola, y cuándo. */
export interface IntentoPublicar {
  version: string
  fecha: number
  /** Se mandó con un `tools/publicar.ts` que deja cómo terminó (T-412): si no aparece, es que se cortó. */
  avisa?: boolean
  /** La versión que no salió y cuyo aviso ya se cerró: no se vuelve a mostrar. */
  visto?: string
}

/** Por qué no salió una versión. Nunca lleva lo encontrado ni dónde: eso queda en `release/publicar.log`. */
export const MOTIVOS_NO_SALIO = ['privado', 'internet', 'sesion', 'github', 'codigo', 'otro'] as const
export type MotivoNoSalio = (typeof MOTIVOS_NO_SALIO)[number]

export interface VersionQueNoSalio {
  version: string
  motivo: MotivoNoSalio
}

/** Cómo terminó la última publicación (T-412): lo deja `tools/publicar.ts` en `release/publicar-resultado.json`. */
export interface ResultadoPublicar {
  version: string
  fecha: number
  /** La que no salió: esta, o una de antes si esta todavía no se intentó. null: lo último salió. */
  noSalio: VersionQueNoSalio | null
}

/** Cuánto se espera a que termine una publicación antes de darla por cortada: arma y sube unos 220 MB. */
export const ESPERA_PUBLICAR_MS = 60 * 60 * 1000

/** La versión que no pudo salir y hay que avisar, una vez por versión; null si no hay nada que decir. */
export function avisoDeNoSalio(d: {
  intento: IntentoPublicar | null
  resultado: ResultadoPublicar | null
  ahora: number
}): VersionQueNoSalio | null {
  const { intento, resultado, ahora } = d
  const seCorto =
    intento?.avisa === true &&
    ahora - intento.fecha >= ESPERA_PUBLICAR_MS &&
    (resultado === null || resultado.fecha < intento.fecha)
  const v = seCorto ? { version: intento.version, motivo: 'otro' as const } : (resultado?.noSalio ?? null)
  return v && v.version !== intento?.visto ? v : null
}

/** Lo que dice el aviso: qué pasó y qué hacer. */
export function textoDeNoSalio(v: VersionQueNoSalio): { titulo: string; que: string; hacer: string } {
  const pedir = `Escribe en el chat de Iridium: «Mira por qué no salió la versión ${v.version}».`
  const solo = 'No tienes que hacer nada: Iridium vuelve a probar cuando lo abras más tarde.'
  const textos: Record<MotivoNoSalio, [string, string]> = {
    privado: [
      'Parece llevar algo privado tuyo, y no se subió para que no quede a la vista en internet.',
      pedir,
    ],
    internet: ['No hubo conexión con GitHub.', solo],
    sesion: ['GitHub no aceptó la sesión de esta PC.', pedir],
    github: ['GitHub contestó con un error.', solo],
    codigo: ['El código de esa versión todavía no está en GitHub.', pedir],
    otro: ['La publicación se cortó antes de terminar.', pedir],
  }
  const [que, hacer] = textos[v.motivo]
  return { titulo: `La versión ${v.version} no llegó a tus otras PC`, que, hacer }
}

/**
 * Publicar sola (T-132): la versión que está en uso se sube a GitHub para las copias instaladas, así lo publicado es
 * siempre lo que el usuario usa. No si se armó con cambios sin commitear (ningún commit la describe) o sin número; la
 * misma versión no se vuelve a mandar hasta un rato después (si ya está publicada, `tools/publicar.ts` no hace nada).
 */
export function debePublicar(d: DatosPublicar): boolean {
  return porQueNoPublicar(d) === null
}

export interface DatosPublicar {
  version: string
  commit: string
  sinGuardar: boolean
  ultimo: IntentoPublicar | null
  ahora: number
}

/** Por qué no se publica (va al registro del día: sin él, no publicar no deja rastro), o null si se publica. */
export function porQueNoPublicar(d: DatosPublicar): string | null {
  if (d.sinGuardar) return 'se armó con cambios sin commitear fuera de docs/'
  if (!/^[0-9a-f]{4,40}$/.test(d.commit)) return `el commit armado no es válido («${d.commit}»)`
  if (!/^\d+\.\d+\.\d+$/.test(d.version) || d.version === '0.1.0')
    return `la versión no tiene número (${d.version})`
  if (d.ultimo?.version === d.version && d.ahora - d.ultimo.fecha < REINTENTO_PUBLICAR_MS)
    return 'ya se mandó hace menos de seis horas'
  return null
}
