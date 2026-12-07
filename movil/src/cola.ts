// En espera (frente Android, `diseno-tecnico.md` › Sin la PC y `ux.md` › Sin la PC): todo lo que se manda desde el
// celular (una respuesta, una idea con sus fotos) entra primero a esta cola, guardada en el celular, y sale en orden
// cuando la PC responde: enseguida si está, o al volver (al abrir la app, al reintentar o con lo que cambia). Cada envío
// lleva su identificador, así la PC no lo hace dos veces. Lo que la PC no acepta (ya lo contestaste en la PC, la IA ya
// lo procesó) queda en la cola con el porqué, hasta que lo descartes.

import { Preferences } from '@capacitor/preferences'
import type {
  PedidoIdea,
  PedidoRespuesta,
  ResultadoIdeaCelular,
  ResultadoRespuesta,
} from '@iridium/src/compartido/celular'
import { enviarIdea, enviarRespuesta, NoEmparejado, Rechazado, SinPc, type Vinculo } from './cliente'
import { contarError } from './errores'

const COLA = 'cola'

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
    })
  | (Comun & {
      tipo: 'idea'
      /** null: suelta, en las ideas del inicio. */
      proyecto: { id: string; nombre: string } | null
      /** La primera línea de lo escrito, para mostrarla. */
      titulo: string
      pedido: PedidoIdea
    })

export async function leerCola(): Promise<EnEspera[]> {
  const { value } = await Preferences.get({ key: COLA })
  if (!value) return []
  try {
    const c = JSON.parse(value) as unknown
    return Array.isArray(c) ? (c as EnEspera[]) : []
  } catch {
    return []
  }
}

const escribir = (c: EnEspera[]) => Preferences.set({ key: COLA, value: JSON.stringify(c) })

/** Una sola cosa a la vez cambia la cola: dos envíos seguidos no se pisan. */
let turno: Promise<unknown> = Promise.resolve()
function enTurno<T>(hacer: () => Promise<T>): Promise<T> {
  const ahora = turno.then(hacer, hacer)
  turno = ahora.catch(() => {})
  return ahora
}

export const agregarACola = (e: EnEspera) =>
  enTurno(async () => {
    const c = await leerCola()
    // Una respuesta nueva a la misma pregunta reemplaza a la que esperaba.
    const sin =
      e.tipo === 'respuesta'
        ? c.filter(
            (x) => !(x.tipo === 'respuesta' && x.proyecto.id === e.proyecto.id && x.codigo === e.codigo),
          )
        : c
    await escribir([...sin, e])
  })

export const descartar = (id: string) =>
  enTurno(async () => {
    await escribir((await leerCola()).filter((x) => x.id !== id))
  })

/** Lo que dice el celular cuando la PC no aceptó una respuesta o una idea. */
export function porQueNo(r: ResultadoRespuesta | ResultadoIdeaCelular): string | null {
  if (r.tipo === 'guardada' || r.tipo === 'anotada') return null
  switch (r.motivo) {
    case 'ya-respondida':
      return 'Ya la contestaste en la PC: quedó lo de la PC.'
    case 'ya-procesada':
      return 'La IA ya la procesó: no se cambió.'
    case 'no-esta':
      return 'mensaje' in r && r.mensaje
        ? `No se guardó: ${r.mensaje}.`
        : 'Ya no está entre las preguntas abiertas.'
    default:
      return `No se guardó: ${r.mensaje ?? 'la PC no pudo'}.`
  }
}

export type ResultadoCola = { tipo: 'vacia' } | { tipo: 'sin-pc'; quedan: number } | { tipo: 'enviada' }

/**
 * Manda lo que espera, en orden. Se corta en el primero que no llega (la PC no responde): lo que sigue espera con él.
 * Si la PC dice que este celular ya no está emparejado, lanza `NoEmparejado`.
 */
export const enviarCola = (v: Vinculo) =>
  enTurno(async (): Promise<ResultadoCola> => {
    const c = await leerCola()
    const pendientes = c.filter((x) => !x.problema)
    if (pendientes.length === 0) return { tipo: 'vacia' }
    let queda = [...c]
    try {
      for (const e of pendientes) {
        let problema: string | null
        try {
          const r =
            e.tipo === 'respuesta'
              ? await enviarRespuesta(v, e.proyecto.id, e.codigo, e.pedido)
              : await enviarIdea(v, e.pedido)
          problema = porQueNo(r)
        } catch (x) {
          if (x instanceof Rechazado) {
            problema = 'La PC no lo aceptó: quizá es de una versión vieja de la app.'
            void contarError(e.tipo === 'respuesta' ? 'mandar una respuesta' : 'mandar una idea', x)
          } else throw x
        }
        queda = problema
          ? queda.map((y) => (y.id === e.id ? { ...y, problema } : y))
          : queda.filter((y) => y.id !== e.id)
        await escribir(queda)
      }
      return { tipo: 'enviada' }
    } catch (x) {
      if (x instanceof SinPc) return { tipo: 'sin-pc', quedan: queda.filter((y) => !y.problema).length }
      if (x instanceof NoEmparejado) throw x
      return { tipo: 'sin-pc', quedan: queda.filter((y) => !y.problema).length }
    }
  })
