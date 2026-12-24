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
  /** Si ya se leyó el archivo nuevo: desde ahí, volver a verlo como antes es que lo borraron o lo deshicieron (T-335). */
  leida: boolean
  /**
   * El usuario no había escrito nada y el archivo no cuenta como respuesta (T-337): sin este aviso la pregunta parecía
   * sin responder y Enviar lo pisaba. Se va solo si el archivo se borra o pasa a responderla.
   */
  soloArchivo?: boolean
}

/** Las que se están guardando ahora: si se leen antes de que termine, la respuesta nueva es la propia. */
export const enviando = new Set<string>()

/**
 * La huella del archivo que el usuario eligió dejar, o de la respuesta que mandó, por pregunta: una lectura que salió
 * antes de que se guardara la elección no vuelve a avisar de ese mismo archivo (T-335).
 */
export const decididas = new Map<string, string>()

/** Cómo estaba la pregunta, para que se quede así mientras el usuario elige. */
export const comoEsta = (p: PendienteVista): CambioAfuera['antes'] => ({
  estado: p.estado,
  paraProbar: p.paraProbar,
  provisional: p.provisional,
  huella: p.huella,
})

/** El aviso de un archivo que no cuenta, en una pregunta sin nada escrito: queda como si el archivo no estuviera. */
export const avisoDelArchivo = (p: PendienteVista): CambioAfuera => ({
  afuera: p,
  antes: { estado: 'sin-responder', paraProbar: false, provisional: false, huella: '' },
  comoProvisional: false,
  leida: true,
  soloArchivo: true,
})

/**
 * La huella con que se guarda lo escrito con ese aviso a la vista: al reabrir Iridium dice que el archivo ya estaba, y
 * no que alguien lo cambió después (T-337).
 */
export const huellaConAviso = (huella: string): string => `archivo:${huella}`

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
 * cuenta como respuesta (T-334), salvo que lo que cambió sea la pregunta o que la IA haya procesado la provisional. Y las
 * que quedaron a medias con otro archivo en el disco (T-335), aunque se haya escrito con Iridium cerrada. Sin nada
 * escrito, las que tienen un archivo que no cuenta (T-337).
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
    if (nuevos[k] || enviando.has(k) || decididas.get(k) === p.huella) continue
    const vieja = antes.find((x) => x.codigo === p.codigo)
    const b = borradores[k]
    // Un formulario vacío no espera nada, salvo que sea la corrección que borró todo (T-336).
    const corrige = p.escritoAntes ? p.escritoAntes.corrige : vieja?.estado === 'respondida'
    const nadaEscrito = !b || (!tieneAlgo(b) && !corrige)
    if (nadaEscrito && p.estado === 'sin-responder' && p.sinContar && !p.paraProbar) {
      nuevos[k] = avisoDelArchivo(p)
      continue
    }
    if (b && !tieneAlgo(b) && !corrige) continue
    if (p.escritoAntes) {
      const { huella } = p.escritoAntes
      if (p.sinContar && huella === huellaConAviso(p.huella)) {
        nuevos[k] = avisoDelArchivo(p)
        continue
      }
      nuevos[k] = {
        afuera: p,
        antes: { estado: corrige ? 'respondida' : 'a-medias', paraProbar: false, provisional: false, huella },
        comoProvisional: false,
        leida: true,
      }
      continue
    }
    if (!vieja || !b || p.huella === vieja.huella) continue
    if (!cuenta(p) && (!p.sinContar || p.paraProbar || p.pregunta !== vieja.pregunta)) continue
    nuevos[k] = { afuera: p, antes: comoEsta(vieja), comoProvisional: false, leida: true }
  }
  return nuevos
}

/**
 * Lo escrito, con lo que estaba solo en el disco: lo de las que acaban de avisar (el aviso lo tiene que cuidar) y las
 * correcciones sin enviar (T-336). Estas, solo la primera vez que se lee la pregunta: después manda lo que hay en
 * memoria, y una lectura que salió antes de Cancelar no la trae de vuelta.
 */
export function conLoDeAMedias(
  borradores: Record<string, Borrador>,
  cambios: Record<string, CambioAfuera>,
  ruta: string,
  antes: readonly PendienteVista[],
  ahora: readonly PendienteVista[],
): Record<string, Borrador> {
  const nuevos = { ...borradores }
  for (const p of ahora) {
    const k = claveBorrador(ruta, p.codigo)
    if (nuevos[k]) continue
    if (cambios[k] && p.escritoAntes) nuevos[k] = p.escritoAntes.borrador
    else if (p.correccion && !antes.some((x) => x.codigo === p.codigo)) nuevos[k] = p.correccion
  }
  return nuevos
}

/**
 * Con lo recién leído: la de afuera como quedó, y sin las preguntas que ya no están (la IA las procesó). El aviso de un
 * archivo que no contaba (T-337) se va si lo borraron o si ahora cuenta; con algo escrito, pasa a ser el de las dos.
 */
export function alDia(
  cambios: Record<string, CambioAfuera>,
  ruta: string,
  ps: readonly PendienteVista[],
  borradores: Record<string, Borrador> = {},
): Record<string, CambioAfuera> {
  const claves = Object.keys(cambios).filter((k) => k.startsWith(claveBorrador(ruta, '')))
  if (claves.length === 0) return cambios
  const nuevos = { ...cambios }
  for (const k of claves) {
    const p = ps.find((x) => claveBorrador(ruta, x.codigo) === k)
    const c = cambios[k]
    const b = borradores[k]
    if (!p || !c) delete nuevos[k]
    else if (c.soloArchivo && !(p.sinContar && !p.paraProbar)) {
      if (cuenta(p) && b && tieneAlgo(b)) nuevos[k] = { ...c, afuera: p, soloArchivo: false }
      else delete nuevos[k]
    } else if (cuenta(p) || c.leida || p.huella !== c.antes.huella)
      nuevos[k] = { ...c, afuera: p, leida: c.leida || p.huella !== c.antes.huella }
  }
  return nuevos
}
