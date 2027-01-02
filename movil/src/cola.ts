// En espera (frente Android, `diseno-tecnico.md` › Sin la PC y `ux.md` › Sin la PC): todo lo que se manda desde el
// celular (una respuesta, una idea con sus fotos) entra primero a esta cola, guardada en el celular, y sale en orden
// cuando la PC responde: enseguida si está, o al volver (al abrir la app, al reintentar o con lo que cambia). Cada envío
// lleva su identificador, así la PC no lo hace dos veces. Lo que la PC no acepta (ya lo contestaste en la PC, la IA ya
// lo procesó) queda en la cola con el porqué, hasta que lo descartes.

import { Preferences } from '@capacitor/preferences'
import type {
  IdeaEntera,
  ResultadoDecidirIdea,
  ResultadoIdeaCelular,
  ResultadoRespuesta,
} from '@iridium/src/compartido/celular'
import {
  enviarDecision,
  enviarIdea,
  enviarRespuesta,
  NoEmparejado,
  Rechazado,
  SinPc,
  type Vinculo,
} from './cliente'
import type { EnEspera } from './en-espera'
import { contarError } from './errores'
import { conProblema, sumarDecision } from './idea-abierta'

const COLA = 'cola'

export type { DecisionEnEspera, EnEspera } from './en-espera'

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

const QUE_SE_MANDA: Record<EnEspera['tipo'], string> = {
  respuesta: 'mandar una respuesta',
  idea: 'mandar una idea',
  decision: 'decidir una idea',
}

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
    if (e.tipo === 'decision') return void (await escribir(sumarDecision(c, e)))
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
export function porQueNo(r: ResultadoRespuesta | ResultadoIdeaCelular | ResultadoDecidirIdea): string | null {
  if (r.tipo !== 'no') return null
  switch (r.motivo) {
    case 'cambio':
      return 'La idea cambió en la PC: quedó lo de la PC.'
    case 'ya-respondida':
      return 'Ya la contestaste en la PC: quedó lo de la PC.'
    case 'ya-procesada':
      return 'La IA ya la procesó: no se cambió.'
    case 'sin-contar':
      return 'No se guardó: ya hay un archivo de respuesta que no cuenta. Toca la pregunta para verlo; lo que escribiste sigue ahí.'
    case 'no-esta':
      return 'mensaje' in r && r.mensaje
        ? `No se guardó: ${r.mensaje}.`
        : 'Ya no está entre las preguntas abiertas.'
    default:
      return `No se guardó: ${r.mensaje ?? 'la PC no pudo'}.`
  }
}

/** Una idea como quedó en la PC después de decidirla o comentarla. */
export interface IdeaDecidida {
  lugar: string
  idea: IdeaEntera
}

/** `llegadas`: el código que le dio la PC a cada idea nueva, por el identificador de su envío (T-479). */
export type ResultadoCola = { ideas: IdeaDecidida[]; llegadas: Record<string, string> } & (
  | { tipo: 'vacia' }
  | { tipo: 'sin-pc'; quedan: number }
  | { tipo: 'enviada' }
)

/**
 * Manda lo que espera, en orden. Se corta en el primero que no llega (la PC no responde): lo que sigue espera con él.
 * Si la PC dice que este celular ya no está emparejado, lanza `NoEmparejado`.
 */
export const enviarCola = (v: Vinculo) =>
  enTurno(async (): Promise<ResultadoCola> => {
    const c = await leerCola()
    const pendientes = c.filter((x) => !x.problema)
    if (pendientes.length === 0) return { tipo: 'vacia', ideas: [], llegadas: {} }
    let queda = [...c]
    const ideas: IdeaDecidida[] = []
    const llegadas: Record<string, string> = {}
    try {
      for (const e of pendientes) {
        // El porqué de un rechazo que la PC no aceptó ya salió de la cola.
        if (!queda.some((y) => y.id === e.id)) continue
        let problema: string | null
        try {
          if (e.tipo === 'decision') {
            const r = await enviarDecision(v, e.lugar, e.codigo, e.pedido)
            if (r.idea) ideas.push({ lugar: e.lugar, idea: r.idea })
            problema = porQueNo(r)
          } else if (e.tipo === 'respuesta') {
            const r = await enviarRespuesta(v, e.proyecto.id, e.codigo, e.pedido)
            problema = porQueNo(r)
            if (r.tipo === 'no' && r.motivo === 'sin-contar')
              queda = queda.map((y) => (y.id === e.id ? { ...e, sinContar: true } : y))
          } else {
            const r = await enviarIdea(v, e.pedido)
            if (r.tipo === 'anotada') llegadas[e.id] = r.codigo
            problema = porQueNo(r)
          }
        } catch (x) {
          if (x instanceof Rechazado) {
            problema = 'La PC no lo aceptó: quizá es de una versión vieja de la app.'
            void contarError(QUE_SE_MANDA[e.tipo], x)
          } else throw x
        }
        queda = problema ? conProblema(queda, e.id, problema) : queda.filter((y) => y.id !== e.id)
        await escribir(queda)
      }
      return { tipo: 'enviada', ideas, llegadas }
    } catch (x) {
      if (x instanceof SinPc)
        return { tipo: 'sin-pc', quedan: queda.filter((y) => !y.problema).length, ideas, llegadas }
      if (x instanceof NoEmparejado) throw x
      return { tipo: 'sin-pc', quedan: queda.filter((y) => !y.problema).length, ideas, llegadas }
    }
  })
