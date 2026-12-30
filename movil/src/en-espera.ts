// Lo que puede esperar en la cola del celular (`cola.ts`): una respuesta, una idea nueva o lo decidido en una idea.
import type { PedidoDecidirIdea, PedidoIdea, PedidoRespuesta } from '../../src/compartido/celular'

interface Comun {
  /** El mismo que el del pedido. */
  id: string
  /** Cuándo se mandó (ms). */
  cuando: number
  /** Por qué la PC no lo aceptó; sin esto, sigue esperando. */
  problema?: string
}

export type EnEspera =
  | (Comun & {
      tipo: 'respuesta'
      proyecto: { id: string; nombre: string }
      codigo: string
      /** El título de la pregunta, para mostrarlo. */
      pregunta: string
      tipoPregunta: string
      pedido: PedidoRespuesta
      /** La PC no la guardó porque hay un archivo que no cuenta (T-338): se abre con lo escrito, para verlo y elegir. */
      sinContar?: true
    })
  | (Comun & {
      tipo: 'idea'
      /** null: suelta, en las ideas del inicio. */
      proyecto: { id: string; nombre: string } | null
      /** La primera línea de lo escrito, para mostrarla. */
      titulo: string
      pedido: PedidoIdea
    })
  | DecisionEnEspera

/** Aprobar, rechazar o comentar una idea (T-320). */
export type DecisionEnEspera = Comun & {
  tipo: 'decision'
  /** El proyecto, o `sueltas`. */
  lugar: string
  codigo: string
  /** El título de la idea, para mostrarlo. */
  titulo: string
  pedido: PedidoDecidirIdea
  /** Lo escrito como porqué de un rechazo que la PC no aceptó: se muestra, para no perderlo. */
  porQue?: string
}
