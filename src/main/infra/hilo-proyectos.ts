// Leer las tarjetas y correr el control en un hilo aparte (T-303): recorrer los documentos de un proyecto grande y
// revisarlos ocupaba al proceso principal 100 ms o más por proyecto, cada vez que una IA escribía un documento. El que
// trabaja es `main/hilo-proyectos.ts`; este lado solo le pide. Sin hilo (las pruebas, o si se cae) se hace acá.
import { Worker } from 'node:worker_threads'
import { Hilo, HiloCaido } from './hilo'
import { carpetaFramework } from './novedades-framework'

/** Lo que se le puede pedir. */
export type QueEnHilo = 'tarjeta' | 'control'
export interface PedidoAlHilo {
  que: QueEnHilo
  args: unknown[]
  /** La carpeta del framework, que fija el arranque en el proceso principal: el hilo no la conoce. */
  framework: string | null
}

let hilo: Hilo | null = null
let registrar: (texto: string) => void = () => {}

/** El arranque dice dónde está el hilo armado (`out/main/hilo-proyectos.js`); null, sin hilo. */
export function fijarHiloProyectos(archivo: string | null, alCaer: (texto: string) => void = () => {}): void {
  hilo = archivo === null ? null : new Hilo(() => new Worker(archivo))
  registrar = alCaer
}

/** Lo pide al hilo; si no hay o se cayó, corre `aca`. Un error del trabajo mismo llega como siempre. */
export async function enHilo<T>(que: QueEnHilo, args: unknown[], aca: () => Promise<T>): Promise<T> {
  if (!hilo) return aca()
  try {
    return (await hilo.pedir({ que, args, framework: carpetaFramework() } satisfies PedidoAlHilo)) as T
  } catch (e) {
    if (!(e instanceof HiloCaido)) throw e
    registrar(`Proyectos: el hilo aparte se cayó (${e.message}); se lee desde el proceso principal`)
    return aca()
  }
}
