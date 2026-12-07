// Lanzar un programa desde un hilo aparte (T-187). En Windows, lanzar un proceso traba al hilo que lo lanza hasta que
// el sistema termina de revisar el ejecutable: con uno grande y recién instalado (Claude Code pesa 400 MB y cambia con
// cada versión de Iridium) son varios segundos, y si lo lanza el proceso principal, Iridium no crea la ventana ni
// contesta nada mientras tanto. Desde un hilo, el que espera es el hilo; después de ese primer lanzamiento, los
// siguientes del mismo ejecutable son rápidos, también desde el proceso principal.
import { execFile } from 'node:child_process'
import { Worker } from 'node:worker_threads'

export interface LanzadoAparte {
  /** Se cumple cuando el sistema ya lanzó el proceso (o no pudo): desde acá, lanzar el mismo ejecutable es rápido. */
  lanzado: Promise<void>
  /** Lo que escribió al terminar; null si no se pudo lanzar o se pasó del tiempo. */
  salida: Promise<string | null>
}

export interface OpcionesAparte {
  env?: NodeJS.ProcessEnv
  /** Cuánto se lo espera, en ms (15 s si no se dice). */
  timeout?: number
}

/** El hilo: lanza el programa, avisa cuando el sistema lo lanzó y manda lo que escribió. */
const HILO = `
const { parentPort, workerData } = require('node:worker_threads')
const { execFile } = require('node:child_process')
const { exe, args, env, timeout } = workerData
try {
  const hijo = execFile(exe, args, { env, timeout, windowsHide: true }, (error, salida) =>
    parentPort.postMessage({ salida: error && !salida ? null : String(salida) }),
  )
  hijo.once('spawn', () => parentPort.postMessage({ lanzado: true }))
  hijo.once('error', () => parentPort.postMessage({ lanzado: true }))
} catch {
  parentPort.postMessage({ salida: null })
}
`

/** Corre `exe` con `args` desde un hilo aparte; si el hilo no arranca, desde acá, como antes. */
export function ejecutarAparte(exe: string, args: string[], opciones: OpcionesAparte = {}): LanzadoAparte {
  const env = opciones.env ?? process.env
  const timeout = opciones.timeout ?? 15_000
  let yaLanzado = () => {}
  const lanzado = new Promise<void>((listo) => {
    yaLanzado = listo
  })
  const salida = new Promise<string | null>((listo) => {
    const terminar = (texto: string | null) => {
      yaLanzado()
      listo(texto)
    }
    const aca = () =>
      execFile(exe, args, { env, timeout, windowsHide: true }, (error, texto) =>
        terminar(error && !texto ? null : String(texto)),
      )
    let hilo: Worker
    try {
      hilo = new Worker(HILO, { eval: true, workerData: { exe, args, env: { ...env }, timeout } })
    } catch {
      aca()
      return
    }
    let contesto = false
    hilo.on('message', (m: { lanzado?: true; salida?: string | null }) => {
      if (m.lanzado) return yaLanzado()
      contesto = true
      terminar(m.salida ?? null)
      void hilo.terminate()
    })
    // El hilo no arrancó o se cayó antes de contestar: se lanza desde acá.
    hilo.once('error', () => {
      if (contesto) return
      contesto = true
      aca()
    })
    hilo.once('exit', () => {
      if (!contesto) terminar(null)
    })
  })
  return { lanzado, salida }
}

/**
 * Lanza `exe --version` desde un hilo aparte y se cumple cuando el sistema ya lo lanzó: después, lanzarlo desde el
 * proceso principal no lo traba. Una vez por ejecutable.
 */
const calentados = new Map<string, Promise<void>>()
export function calentar(exe: string): Promise<void> {
  let c = calentados.get(exe)
  if (!c) {
    const env = { ...process.env }
    delete env.ELECTRON_RUN_AS_NODE
    c = ejecutarAparte(exe, ['--version'], { env }).lanzado
    calentados.set(exe, c)
  }
  return c
}
