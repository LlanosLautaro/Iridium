// En qué conversación sigue el chat de un proyecto, o la de un frente con un encargo, cuando
// Iridium lo despierta (En paralelo, parte 7; T-339, PA-I20,
// `modulos/paralelo/director.md` › 7. Los chats y la caché), y qué se le cuenta a la nueva. Sin disco ni motor.
import { leerAdjuntos } from '../../compartido/adjuntos'
import type { MensajeMotor } from '../motor/motor'
import { leerMensajeDelControl } from './control'
import { leerDespertar } from './director'
import { esDeEncargos } from './encargos-textos'
import { AVISO_DETENIDA, leerMensajeLoQueLlego, sinNovedades } from './sesiones'

/** Cuánto dura la caché de Claude si no lo dice, y qué parte se usa: medido, hasta los 55 minutos vale entera. */
const CACHE_MS = 60 * 60_000
const PARTE_SEGURA = 55 / 60
/** Con la caché viva, desde cuánto contexto conviene achicarla. */
export const PESADA = 200_000
/** Con la caché vencida, hasta cuánto cuesta menos releerla que empezar otra. */
export const LIVIANA = 100_000

export type DondeSigue = 'sigue' | 'resume' | 'nueva'

export interface EstadoDelChat {
  /** Los tokens que ocupa; null si no se sabe. */
  usados: number | null
  /** El último pedido al modelo; null si no se sabe. */
  ultimoPedido: number | null
  /** Cuánto dura su caché; null si no se sabe. */
  cacheMs: number | null
  codex: boolean
  /** El último turno se cortó: lo que ya probó está solo ahí. */
  aMedias: boolean
  /** Con la memoria completa (T-448): el usuario eligió que siga larga; con la caché viva no se la achica. */
  completa?: boolean
}

/**
 * Lo más barato para seguir. Si falta un dato, en la misma: cambiar de conversación sin motivo pierde lo hablado.
 * `frente`: la de un encargo. Vencida y pesada cambia siempre, vuelva por lo que vuelva (D-422): lo suyo está en su
 * copia. Con la caché viva, a mitad de una parte no se toca.
 */
export function dondeSigue(c: EstadoDelChat, ahora: number, frente?: { entrePartes: boolean }): DondeSigue {
  if (c.usados === null || c.ultimoPedido === null || (c.aMedias && !frente)) return 'sigue'
  const viva = ahora - c.ultimoPedido < (c.cacheMs ?? CACHE_MS) * PARTE_SEGURA
  if (!viva) return c.usados > LIVIANA ? 'nueva' : 'sigue'
  if (c.usados <= PESADA || c.completa || c.aMedias || frente?.entrePartes === false) return 'sigue'
  // Codex no tiene cómo resumir a pedido.
  return c.codex ? 'nueva' : 'resume'
}

const RESUMIR = '/compact Lo pide Iridium.'
/** El comando con que Iridium la achica antes de contarle lo que pasó. */
export const MENSAJE_RESUMIR =
  `${RESUMIR} Conserva lo que pidió el usuario y todavía falta, lo que decidió, y los encargos en marcha con lo que ` +
  'espera cada uno.'
export const MENSAJE_RESUMIR_FRENTE =
  `${RESUMIR} Conserva entero el encargo (qué lograr, cómo se comprueba, qué no tocar, los archivos y cómo se trabaja), ` +
  'lo que pidió el usuario, lo que ya quedó hecho, lo que se probó y no anduvo, y lo que falta.'
export const esResumirDeIridium = (texto: string): boolean => texto.startsWith(RESUMIR)

/** La línea de la conversación donde empieza la nueva. */
export const lineaDeNueva = (modelo: string | null): string =>
  `Desde aquí, la IA sigue en una conversación nueva${modelo ? ` con ${modelo}` : ''}: retomar la anterior gastaba más. ` +
  'Sabe lo último que se habló y en qué estaba.'

// ── Lo que se le cuenta a la nueva ───────────────────────────────────────────────────────────────────────────────

export interface Dicho {
  quien: 'usuario' | 'ia'
  texto: string
}

/** Cuántos mensajes del usuario se le pasan. */
export const MENSAJES_DEL_USUARIO = 4
const LARGO = { usuario: 1500, ia: 1200 }
/** De la IA de un frente va más: lo que probó y no anduvo puede estar solo ahí. */
const DE_UN_FRENTE = { respuestas: 6, largo: 3000 }

const recortar = (texto: string, largo: number) =>
  texto.length > largo ? `${texto.slice(0, largo).trimEnd()}… (sigue)` : texto

/** Lo que escribió el usuario de verdad; null si el mensaje es de Iridium. */
function loEscrito(crudo: string): string | null {
  let texto = sinNovedades(crudo)
  if (texto.startsWith(AVISO_DETENIDA)) texto = texto.slice(AVISO_DETENIDA.length).trim()
  if (
    leerDespertar(texto) !== null ||
    esResumirDeIridium(texto) ||
    leerMensajeLoQueLlego(texto) ||
    leerMensajeDelControl(texto) ||
    esDeEncargos(texto)
  )
    return null
  const { archivos, pegados, texto: escrito } = leerAdjuntos(texto)
  const partes = [
    escrito.trim(),
    ...pegados.map((p) => `(Pegó: ${recortar(p.texto, 400)})`),
    archivos.length ? `(Adjuntó: ${archivos.join(', ')})` : '',
  ].filter(Boolean)
  return partes.join('\n') || null
}

/** Lo que se dijeron: cada mensaje del usuario y la última respuesta de la IA antes del siguiente. */
export function loHablado(mensajes: readonly MensajeMotor[]): Dicho[] {
  const dichos: Dicho[] = []
  let respuesta: string | null = null
  const cerrar = () => {
    if (respuesta) dichos.push({ quien: 'ia', texto: respuesta })
    respuesta = null
  }
  for (const m of mensajes) {
    if (m.tipo === 'ia') respuesta = m.texto.trim() || respuesta
    if (m.tipo !== 'usuario') continue
    cerrar()
    const texto = loEscrito(m.texto) ?? (m.fotos?.length ? '(Mandó una foto)' : null)
    if (texto) dichos.push({ quien: 'usuario', texto })
  }
  cerrar()
  return dichos
}

export const delUsuario = (dichos: readonly Dicho[]): number =>
  dichos.filter((x) => x.quien === 'usuario').length

/** Desde el cuarto mensaje del usuario contando del final; de la IA, las últimas respuestas. */
function loUltimo(dichos: readonly Dicho[], cuantas: number): Dicho[] {
  let desde = dichos.length
  for (let vistos = 0; desde > 0 && vistos < MENSAJES_DEL_USUARIO; ) {
    desde--
    if (dichos[desde]?.quien === 'usuario') vistos++
  }
  const ultimos = dichos.slice(desde)
  let respuestas = ultimos.length - delUsuario(ultimos)
  return ultimos.filter((x) => x.quien === 'usuario' || respuestas-- <= cuantas)
}

/**
 * Lo que recibe una conversación nueva para seguir donde quedó la anterior, detrás del mensaje que la despierta.
 * `encargo`: el de un frente, entero; lo que hizo está en su copia.
 */
export function textoDelRelevo(dichos: readonly Dicho[], enMarcha: string | null, encargo?: string): string {
  const partes = [
    '## De dónde vienes\nEsta conversación sigue a otra que ya pesaba demasiado. El usuario las ve seguidas: no te ' +
      `presentes ni le expliques el cambio. ${
        encargo
          ? 'El encargo ya está empezado: antes de seguir, mira en git y en la copia qué quedó hecho, también lo que no está guardado, y lee el `estado.md` de tu frente.'
          : 'Lee `docs/estado.md` antes de seguir.'
      } Lo de abajo es lo que se habló, para que lo sepas: lo que ya está hecho no se hace de nuevo.`,
  ]
  if (encargo) partes.push(`## Tu encargo\n${encargo}`)
  const ultimos = loUltimo(dichos, encargo ? DE_UN_FRENTE.respuestas : 3)
  const largo = encargo ? { ...LARGO, ia: DE_UN_FRENTE.largo } : LARGO
  if (ultimos.length)
    partes.push(
      `## Lo último que hablaron\n${ultimos
        .map((x) => `${x.quien === 'usuario' ? 'El usuario' : 'Tú'}: ${recortar(x.texto, largo[x.quien])}`)
        .join('\n\n')}`,
    )
  if (enMarcha) partes.push(`## Los encargos\n${enMarcha}`)
  return partes.join('\n\n')
}
