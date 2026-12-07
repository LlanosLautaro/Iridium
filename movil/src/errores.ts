// El celular le cuenta sus errores a la PC (frente Android, T-226): lo que falla en la app (una versión que no se
// pudo bajar, algo que la PC no aceptó, una pantalla que se rompió) queda guardado en el celular y sale hacia la PC en
// cuanto responde (`POST /api/errores`), que lo anota en su registro del día: así la IA lo lee sin pedir capturas. Va
// el motivo y el detalle técnico, nunca lo escrito en una respuesta o una idea. Guarda los últimos 20 como mucho.

import { Preferences } from '@capacitor/preferences'
import { MAXIMO_ERROR_DETALLE, MAXIMO_ERROR_MENSAJE, type PedidoError } from '@iridium/src/compartido/celular'
import { enviarError, NoEmparejado, nuevoIdPedido, Rechazado, SinPc, type Vinculo } from './cliente'

const ERRORES = 'errores'
const MAXIMO_GUARDADOS = 20

/** La versión instalada: la pone `Actualizar.version()` al abrir (en el navegador, la de `package.json`). */
let version: string = typeof __VERSION_APP__ === 'string' ? __VERSION_APP__ : ''
export const usarVersion = (v: string) => {
  version = v
}

/** Con quién está emparejado ahora: sin vínculo, los errores esperan guardados. */
let vinculo: Vinculo | null = null
export const usarVinculo = (v: Vinculo | null) => {
  vinculo = v
}

export async function leerErrores(): Promise<PedidoError[]> {
  const { value } = await Preferences.get({ key: ERRORES })
  if (!value) return []
  try {
    const c = JSON.parse(value) as unknown
    return Array.isArray(c) ? (c as PedidoError[]) : []
  } catch {
    return []
  }
}

const escribir = (c: PedidoError[]) => Preferences.set({ key: ERRORES, value: JSON.stringify(c) })

/** Un cambio a la vez: dos errores seguidos no se pisan. */
let turno: Promise<unknown> = Promise.resolve()
function enTurno<T>(hacer: () => Promise<T>): Promise<T> {
  const ahora = turno.then(hacer)
  turno = ahora.catch(() => {})
  return ahora
}

/** El motivo y el detalle de lo que llegó: un `Error` con su pila, o lo que sea, como texto. */
function partes(e: unknown): { mensaje: string; detalle?: string } {
  if (e instanceof Error) {
    const codigo = (e as { code?: unknown }).code
    const mensaje = `${e.name !== 'Error' ? `${e.name}: ` : ''}${e.message}${typeof codigo === 'string' ? ` (${codigo})` : ''}`
    return e.stack ? { mensaje, detalle: e.stack } : { mensaje }
  }
  if (typeof e === 'string') return { mensaje: e }
  try {
    return { mensaje: JSON.stringify(e) ?? String(e) }
  } catch {
    return { mensaje: String(e) }
  }
}

/**
 * Anota un error y, si hay PC, lo manda. `donde`: la parte de la app («bajar la versión», «pantalla»…). `detalle`,
 * además del que trae el error (lo que dijo el complemento de Android, la pila de componentes).
 */
export function contarError(donde: string, e: unknown, detalle?: string): Promise<void> {
  const p = partes(e)
  const todo = [p.detalle, detalle].filter((x): x is string => !!x?.trim()).join('\n')
  const error: PedidoError = {
    pedido: nuevoIdPedido(),
    cuando: new Date().toISOString(),
    donde: donde.slice(0, 60) || 'app',
    version: version.slice(0, 20),
    mensaje: p.mensaje.slice(0, MAXIMO_ERROR_MENSAJE),
    ...(todo ? { detalle: todo.slice(0, MAXIMO_ERROR_DETALLE) } : {}),
  }
  return enTurno(async () => {
    const c = await leerErrores()
    await escribir([...c, error].slice(-MAXIMO_GUARDADOS))
  })
    .then(() => (vinculo ? mandarErrores(vinculo) : undefined))
    .catch(() => {
      // Contar un error nunca rompe nada más.
    })
}

/**
 * Manda a la PC los errores guardados, en orden. Sin la PC, esperan; si la PC no los acepta (una Iridium de antes de
 * T-226 no conoce el pedido), se descartan: reintentar no lo cambia.
 */
export const mandarErrores = (v: Vinculo) =>
  enTurno(async (): Promise<void> => {
    let queda = await leerErrores()
    if (queda.length === 0) return
    try {
      for (const e of [...queda]) {
        await enviarError(v, e)
        queda = queda.filter((x) => x.pedido !== e.pedido)
        await escribir(queda)
      }
    } catch (x) {
      if (x instanceof Rechazado) await escribir([])
      else if (!(x instanceof SinPc) && !(x instanceof NoEmparejado)) throw x
    }
  }).catch(() => {})

/** Lo que se escapa de todo lo demás: un error sin atrapar o una promesa rechazada que nadie esperaba. */
export function escucharErroresSueltos(): void {
  window.addEventListener('error', (ev) => {
    void contarError(
      'sin atrapar',
      ev.error ?? ev.message,
      ev.filename ? `${ev.filename}:${ev.lineno}:${ev.colno}` : undefined,
    )
  })
  window.addEventListener('unhandledrejection', (ev) => void contarError('promesa sin atrapar', ev.reason))
}
