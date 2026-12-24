// La respuesta que cambió fuera de Iridium mientras el usuario mandaba la suya (F-3, T-332): el aviso vive en el estado
// de la ventana, no en la tarjeta. Al leerse el archivo nuevo la pregunta cambia de grupo y su tarjeta se arma de nuevo:
// adentro de ella, el aviso se iba solo a los pocos segundos.
import type { PendienteVista } from '../../../compartido/puente'
import { type Borrador, tieneAlgo } from '../../../compartido/respuestas'

export interface CambioAfuera {
  /** Lo que dice la respuesta de afuera, como se leyó la última vez. */
  afuera: PendienteVista
  /** Cómo estaba la pregunta al enviar: así se queda en su lugar, con su formulario, hasta que el usuario elige. */
  antes: Pick<PendienteVista, 'estado' | 'paraProbar' | 'provisional' | 'huella'>
  /** Si lo que se mandaba era «Aprobar provisionalmente». */
  comoProvisional: boolean
}

/** Las que se están guardando ahora: si se leen antes de que termine, la respuesta nueva es la propia. */
export const enviando = new Set<string>()

/** Cómo estaba la pregunta, para que se quede así mientras el usuario elige. */
export const comoEsta = (p: PendienteVista): CambioAfuera['antes'] => ({
  estado: p.estado,
  paraProbar: p.paraProbar,
  provisional: p.provisional,
  huella: p.huella,
})

/** La clave de lo escrito en una pregunta, y de su cambio afuera. */
export function claveBorrador(ruta: string, codigo: string): string {
  return `${ruta}|${codigo}`
}

/** Si lo de afuera responde la pregunta; si no, se muestra el archivo tal cual y lo escrito no se suelta (T-334). */
export const cuenta = (afuera: PendienteVista): boolean => afuera.estado === 'respondida'

/** Por qué lo de afuera no cuenta como respuesta, para el aviso. */
export function porQueNoCuenta({ sinContar, paraProbar }: PendienteVista): string {
  if (!sinContar) return 'El archivo de la respuesta ya no está.'
  if (sinContar.deOtra)
    return 'No cuenta como respuesta: el título del archivo no coincide con esta pregunta. Dice:'
  if (sinContar.texto.trim() === '') return 'No cuenta como respuesta: el archivo está vacío.'
  if (paraProbar) return 'La IA ya procesó tu aprobación provisional. El archivo dice:'
  return 'No cuenta como respuesta: al archivo le falta lo que se contesta. Dice:'
}

/** Las preguntas con las que esperan una elección como estaban al enviar, aunque el archivo ya se haya leído. */
export function comoEstaban(
  ruta: string,
  ps: readonly PendienteVista[],
  cambios: Record<string, CambioAfuera>,
): PendienteVista[] {
  return ps.map((p) => {
    const c = cambios[claveBorrador(ruta, p.codigo)]
    return c ? { ...p, ...c.antes } : p
  })
}

/**
 * Suma las que alguien respondió afuera mientras el usuario tenía algo escrito y sin enviar: el aviso sale al leerlas,
 * sin esperar a Enviar, que las pisaría (la pregunta recién leída ya trae la huella nueva). También si lo de afuera no
 * cuenta como respuesta (T-334), salvo que lo que cambió sea la pregunta o que la IA haya procesado la provisional.
 */
export function respondidasAfuera(
  cambios: Record<string, CambioAfuera>,
  ruta: string,
  antes: readonly PendienteVista[],
  ahora: readonly PendienteVista[],
  borradores: Record<string, Borrador>,
): Record<string, CambioAfuera> {
  const nuevos = { ...cambios }
  for (const p of ahora) {
    const k = claveBorrador(ruta, p.codigo)
    const vieja = antes.find((x) => x.codigo === p.codigo)
    // Lo que quedó a medias antes de reabrir Iridium no está en memoria: si no, Enviar pisaría el archivo (T-334).
    const b = borradores[k] ?? (vieja?.estado === 'a-medias' && !cuenta(p) ? vieja.borrador : undefined)
    if (!vieja || !b || !tieneAlgo(b) || nuevos[k] || enviando.has(k)) continue
    if (p.huella === vieja.huella) continue
    if (!cuenta(p) && (!p.sinContar || p.paraProbar || p.pregunta !== vieja.pregunta)) continue
    nuevos[k] = { afuera: p, antes: comoEsta(vieja), comoProvisional: false }
  }
  return nuevos
}

/** Lo escrito, con lo que estaba solo a medias en el disco de las que acaban de avisar: el aviso lo tiene que cuidar. */
export function conLoDeAMedias(
  borradores: Record<string, Borrador>,
  cambios: Record<string, CambioAfuera>,
  ruta: string,
  antes: readonly PendienteVista[],
): Record<string, Borrador> {
  const faltan = antes
    .map((p) => [claveBorrador(ruta, p.codigo), p] as const)
    .filter(([k, p]) => cambios[k] && !borradores[k] && p.estado === 'a-medias')
  if (faltan.length === 0) return borradores
  return { ...borradores, ...Object.fromEntries(faltan.map(([k, p]) => [k, p.borrador])) }
}

/** Con lo recién leído: la de afuera como quedó, y sin las preguntas que ya no están (la IA las procesó). */
export function alDia(
  cambios: Record<string, CambioAfuera>,
  ruta: string,
  ps: readonly PendienteVista[],
): Record<string, CambioAfuera> {
  const claves = Object.keys(cambios).filter((k) => k.startsWith(claveBorrador(ruta, '')))
  if (claves.length === 0) return cambios
  const nuevos = { ...cambios }
  for (const k of claves) {
    const p = ps.find((x) => claveBorrador(ruta, x.codigo) === k)
    const c = cambios[k]
    if (!p || !c) delete nuevos[k]
    else if (cuenta(p) || p.huella !== c.antes.huella) nuevos[k] = { ...c, afuera: p }
  }
  return nuevos
}
