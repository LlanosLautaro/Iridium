// Un hilo de Node que atiende pedidos de a uno por mensaje (T-303). El proceso principal reparte los clics, la rueda y
// los pedidos de los plugins: lo que lo ocupa los hace esperar a todos. Lo que pesa va a un hilo de estos.
import type { Worker } from 'node:worker_threads'

/** El hilo no arrancó o se cayó: quien pidió puede hacerlo por su cuenta. */
export class HiloCaido extends Error {
  constructor(
    motivo: string,
    /** El pedido llegó a salir: pudo haberse hecho, entero o a medias. */
    readonly entregado: boolean,
  ) {
    super(motivo)
  }
}

/** Lo que contesta el hilo a cada pedido. */
export type DelHilo = { id: number; ok: true; valor: unknown } | { id: number; ok: false; error: string }

interface Pendiente {
  listo(valor: unknown): void
  fallo(e: Error): void
}

export class Hilo {
  private hilo: Worker | null = null
  private pendientes = new Map<number, Pendiente>()
  private siguiente = 1

  /** `crear` lo arranca: la primera vez que hace falta, y de nuevo si se cayó. */
  constructor(private readonly crear: () => Worker) {}

  pedir(dato: unknown): Promise<unknown> {
    return new Promise((listo, fallo) => {
      let hilo: Worker
      const id = this.siguiente++
      try {
        hilo = this.hilo ?? this.arrancar()
        hilo.postMessage({ id, dato })
      } catch (e) {
        fallo(new HiloCaido(e instanceof Error ? e.message : String(e), false))
        return
      }
      this.pendientes.set(id, { listo, fallo })
      // Con algo pendiente, el proceso lo espera; sin nada, el hilo no lo mantiene abierto.
      hilo.ref()
    })
  }

  private arrancar(): Worker {
    const hilo = this.crear()
    this.hilo = hilo
    hilo.on('message', (m: DelHilo) => {
      const p = this.pendientes.get(m.id)
      if (!p) return
      this.pendientes.delete(m.id)
      if (this.pendientes.size === 0) hilo.unref()
      if (m.ok) p.listo(m.valor)
      else p.fallo(new Error(m.error))
    })
    const caido = (motivo: string) => {
      if (this.hilo !== hilo) return
      this.hilo = null
      const todos = [...this.pendientes.values()]
      this.pendientes.clear()
      for (const p of todos) p.fallo(new HiloCaido(motivo, true))
    }
    hilo.on('error', (e) => caido(e instanceof Error ? e.message : String(e)))
    hilo.on('exit', (codigo) => caido(`terminó con el código ${codigo}`))
    return hilo
  }
}
