// `execFile` desde un hilo aparte que queda abierto (T-303). En Windows, lanzar un programa traba al hilo que lo lanza
// hasta que el sistema lo arranca: de 10 ms a cerca de un segundo con la PC ocupada. Iridium corre `git` muchas veces
// por minuto mientras trabajan varias IA, y desde el proceso principal cada una frenaba la rueda, los clics y los
// pedidos de los plugins. Acá espera el hilo. (`lanzar-aparte.ts` es para el primer lanzamiento de un ejecutable enorme.)
import { type ExecFileOptions, execFile } from 'node:child_process'
import { isMainThread, Worker } from 'node:worker_threads'
import { Hilo, HiloCaido } from './hilo'

const HILO = `
const { parentPort } = require('node:worker_threads')
const { execFile } = require('node:child_process')
parentPort.on('message', ({ id, dato }) => {
  const contestar = (e, texto, error) => parentPort.postMessage({ id, ok: true, valor: {
    e: e ? { message: e.message, code: e.code, killed: e.killed, signal: e.signal } : null,
    texto: String(texto ?? ''), error: String(error ?? ''),
  } })
  try { execFile(dato.programa, dato.args, dato.opciones, contestar) } catch (e) { contestar(e) }
})
`
const hilo = new Hilo(() => new Worker(HILO, { eval: true }))

type AlTerminar = (e: Error | null, texto: string, error: string) => void
/** Las opciones que se pueden mandar a otro hilo: sin `signal`. */
export type OpcionesPrograma = Omit<ExecFileOptions, 'signal' | 'encoding'> & { encoding?: 'utf8' }

/** Para medir (`perfil.ts`): se llama al pedir un programa y devuelve qué hacer cuando termina. */
export const observador: { alLanzar: ((programa: string, args: readonly string[]) => () => void) | null } = {
  alLanzar: null,
}

/**
 * Igual que `execFile` con texto, sin devolver el proceso. Si el hilo no arranca, lo lanza acá, como antes; si se cayó
 * con el programa ya pedido, falla: pudo haber corrido, y un `git commit` no se repite.
 */
export function execFileAparte(
  programa: string,
  args: string[],
  opciones: OpcionesPrograma,
  alTerminar: AlTerminar,
): void {
  const aca = () =>
    execFile(programa, args, { ...opciones, encoding: 'utf8' }, (e, t, error) => alTerminar(e, t, error))
  // Dentro de otro hilo no hay a quién frenar.
  if (!isMainThread) {
    aca()
    return
  }
  const terminado = observador.alLanzar?.(programa, args)
  hilo.pedir({ programa, args, opciones: { ...opciones, encoding: 'utf8' } }).then(
    (v) => {
      terminado?.()
      const r = v as { e: { message: string } | null; texto: string; error: string }
      alTerminar(r.e ? Object.assign(new Error(r.e.message), r.e) : null, r.texto, r.error)
    },
    (e: Error) => {
      terminado?.()
      if (e instanceof HiloCaido && !e.entregado) aca()
      else alTerminar(e, '', '')
    },
  )
}
