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
 * sin esperar a Enviar, que las pisaría (la pregunta recién leída ya trae la huella nueva).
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
    const b = borradores[k]
    const vieja = antes.find((x) => x.codigo === p.codigo)
    if (!vieja || !b || !tieneAlgo(b) || nuevos[k] || enviando.has(k)) continue
    if (p.estado !== 'respondida' || p.huella === vieja.huella) continue
    nuevos[k] = { afuera: p, antes: comoEsta(vieja), comoProvisional: false }
  }
  return nuevos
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
    else if (p.estado === 'respondida') nuevos[k] = { ...c, afuera: p }
  }
  return nuevos
}
