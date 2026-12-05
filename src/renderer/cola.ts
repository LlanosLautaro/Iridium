import type { AdjuntoPedido } from '../compartido/adjuntos'
import type { CambioConversacion, FichaSesion, PedidoSeguir } from '../compartido/puente'

/**
 * Los mensajes en cola (T-138, Paridad): lo que se escribe con la IA trabajando no se mete en su turno, espera a que
 * termine y sale solo, en orden. Mientras tanto se puede mandar ya (se suma a lo que está haciendo, como antes),
 * volver al cuadro para editarlo o quitar. Viven en la ventana, por carpeta de conversación; se pierden al cerrar
 * Iridium (`modulos/paridad/diseno-tecnico.md` › Mensajes en cola).
 */
export interface EnCola {
  id: string
  /** El mensaje tal como sale: lo escrito con lo citado y, si va, «Sobre la skill…». */
  texto: string
  adjuntos: AdjuntoPedido[]
}

/** Cómo terminó el turno, visto desde la ventana; `null` si el cambio no cierra un turno. */
export type FinDeTurno = 'ok' | 'detenida' | 'error'

export interface ColaConversacion {
  mensajes: EnCola[]
  /** El turno se cortó (Detener o una falla): lo de la cola no salió y espera que lo mandes o lo quites. */
  sinMandar: Exclude<FinDeTurno, 'ok'> | null
}

/**
 * Si el cambio cierra el turno de la IA: la ficha estaba «trabajando» y ya no. El control corre con la ficha todavía
 * trabajando, así que la cola sale después de su corrección. Detener deja el aviso «Detuviste a la IA».
 */
export function finDeTurno(antes: FichaSesion | null, cambio: CambioConversacion): FinDeTurno | null {
  if (antes?.estado !== 'trabajando' || cambio.ficha?.estado === 'trabajando') return null
  if (cambio.ficha?.estado === 'error') return 'error'
  if (cambio.entradas.some((e) => e.tipo === 'aviso' && e.clase === 'detenida')) return 'detenida'
  return 'ok'
}

/** El pedido con que sale un mensaje de la cola: solo con adjuntos, sin texto (PA-2). */
export function pedidoDe(m: EnCola): PedidoSeguir {
  return { texto: m.texto, ...(m.adjuntos.length ? { adjuntos: m.adjuntos } : {}) }
}

/** Lo que vuelve al cuadro con Editar: debajo de lo que ya había escrito, separado por una línea en blanco. */
export function textoAlEditar(escrito: string, m: EnCola): string {
  return escrito.trim() ? `${escrito.replace(/\s+$/, '')}\n\n${m.texto}` : m.texto
}

/** La primera línea del mensaje, para su renglón; solo con adjuntos, cuántos lleva. */
export function resumenDe(m: EnCola): string {
  const linea = m.texto.trim().split('\n')[0]?.trim() ?? ''
  if (linea) return linea
  const n = m.adjuntos.length
  return n === 1 ? '1 adjunto' : `${n} adjuntos`
}
