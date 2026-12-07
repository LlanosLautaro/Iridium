// El perfil del arranque (T-187): con IRIDIUM_PERFIL=<archivo>, graba en qué gasta el procesador el proceso principal
// desde que arranca y lo deja en ese archivo (.cpuprofile) a los IRIDIUM_PERFIL_SEG segundos (30 si no se dice); al
// lado, en `<archivo>.canales.json`, cada pedido de la ventana con cuándo llegó y cuánto tardó en contestarse. Solo
// para medir (`tools/medir-arranque.ts`): sin la variable no hace nada.
import { writeFile } from 'node:fs/promises'
import { Session } from 'node:inspector'
import { ipcMain } from 'electron'

/** Un pedido de la ventana: el canal, a los cuántos ms del arranque llegó y cuánto tardó (null, sin contestar). */
interface Pedido {
  canal: string
  a: number
  ms: number | null
}

export function grabarPerfilDelArranque(): void {
  const archivo = process.env.IRIDIUM_PERFIL
  if (!archivo) return
  const desde = performance.now()
  const pedidos: Pedido[] = []
  const registrar = ipcMain.handle.bind(ipcMain)
  ipcMain.handle = (canal, atender) =>
    registrar(canal, async (...args) => {
      const pedido: Pedido = { canal, a: Math.round(performance.now() - desde), ms: null }
      pedidos.push(pedido)
      try {
        return await atender(...args)
      } finally {
        pedido.ms = Math.round(performance.now() - desde - pedido.a)
      }
    })
  const sesion = new Session()
  sesion.connect()
  sesion.post('Profiler.enable', () => sesion.post('Profiler.start'))
  const fin = setTimeout(
    () => {
      void writeFile(`${archivo}.canales.json`, JSON.stringify(pedidos)).catch(() => {})
      sesion.post('Profiler.stop', (error, r) => {
        if (!error) void writeFile(archivo, JSON.stringify(r.profile)).catch(() => {})
        sesion.disconnect()
      })
    },
    (Number(process.env.IRIDIUM_PERFIL_SEG) || 30) * 1000,
  )
  fin.unref()
}
