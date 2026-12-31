// El hilo que lee las tarjetas y corre el control (T-303; se le pide por `infra/hilo-proyectos.ts`). Sin Electron: solo
// el disco, `git` y las reglas. No recuerda nada entre pedidos, salvo las novedades del framework.
import { parentPort } from 'node:worker_threads'
import { controlarAca } from './app/control'
import { leerTarjetaAca } from './app/proyectos'
import type { DelHilo } from './infra/hilo'
import type { PedidoAlHilo, QueEnHilo } from './infra/hilo-proyectos'
import { carpetaFramework, fijarCarpetaFramework } from './infra/novedades-framework'

const TRABAJOS: Record<QueEnHilo, (...args: never[]) => Promise<unknown>> = {
  tarjeta: leerTarjetaAca,
  control: controlarAca,
}

parentPort?.on('message', async ({ id, dato }: { id: number; dato: PedidoAlHilo }) => {
  let r: DelHilo
  try {
    if (dato.framework !== carpetaFramework()) fijarCarpetaFramework(dato.framework)
    r = { id, ok: true, valor: await TRABAJOS[dato.que](...(dato.args as never[])) }
  } catch (e) {
    r = { id, ok: false, error: e instanceof Error ? e.message : String(e) }
  }
  parentPort?.postMessage(r)
})
