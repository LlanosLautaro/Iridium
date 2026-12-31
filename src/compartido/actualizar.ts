// Actualizar (R-12, T-46, 04-ux.md › W-1 y F-7): un solo botón en la barra de estado junta «Armar» y «Reiniciar
// ahora». El estado sale de lo que ven las dos vigías (los cambios sin armar y la versión lista) y de si la IA del
// código de Iridium está trabajando (modulos/orden/diseno-tecnico.md › Actualizar).
import { fechaExacta } from './fechas'
import type { ActualizarSolo, SinArmar, VersionNueva } from './puente'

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
export const SOLO: ActualizarSolo = { esperaMs: 60_000, quietoSeg: 180 }

export function actualizarSolo(variable: string | undefined): ActualizarSolo | null {
  if (variable === 'no') return null
  const ms = Number(variable)
  return variable && Number.isFinite(ms) && ms >= 0 ? { esperaMs: ms, quietoSeg: 0 } : SOLO
}

export interface DatosSolo {
  sinArmar: SinArmar | null
  version: VersionNueva | null
  /** La IA del código de Iridium trabaja o espera lo que dejó de fondo: sus cambios pueden estar a medias. */
  iaIridiumOcupada: boolean
  /** Alguna IA trabaja o espera lo de fondo: reiniciar la cortaría. */
  algunaOcupada: boolean
  /** El commit que ya se armó solo y falló: no se reintenta hasta que haya otro. */
  fallido: string | null
}

/**
 * Qué toca hacer solo, si algo: `armar` (hay commits sin armar, sin cambios a medias, nada armándose y la IA de Iridium
 * libre, y no es lo que `pnpm volver` dejó afuera) o `reiniciar` (hay una versión lista que no falló al ponerse, nada nuevo por armar y ninguna IA ocupada). Las esperas (que siga así un
 * rato, que Iridium esté sin usar) las pone quien llama.
 */
export function queHacerSolo(d: DatosSolo): 'armar' | 'reiniciar' | null {
  const s = d.sinArmar
  if (s?.armando) return null
  if (s?.pendiente) {
    const commit = s.pendiente.commit
    if (!s.limpio || d.iaIridiumOcupada || commit === d.fallido || commit === s.retenido) return null
    return 'armar'
  }
  // Una versión que ya no entró (Defecto 3) no se reintenta sola: reiniciaría cada vez que Iridium quede sin usar.
  if (d.version && !d.version.noEntro && !d.algunaOcupada) return 'reiniciar'
  return null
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
}): boolean {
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
