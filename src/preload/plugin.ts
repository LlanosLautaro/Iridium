// El puente de la página de un plugin (frente Plugins, PG-I2; `modulos/plugins/diseno-tecnico.md` › Despertar › 3): lo
// único que la página ve de Iridium. Con el sandbox: sin Node, solo `contextBridge` e `ipcRenderer`. El arranque que
// sirve el anfitrión arma `$` con esto; cada pedido lo revisa el proceso principal contra la ficha aprobada.
import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('iridiumPlugin', {
  pedir: (pedido: unknown) => ipcRenderer.invoke('plugin:pedir', pedido),
  listo: () => ipcRenderer.send('plugin:listo'),
  fallo: (motivo: unknown) => ipcRenderer.send('plugin:fallo', String(motivo).slice(0, 4000)),
  terminado: (id: number, error: string | null) => ipcRenderer.send('plugin:terminado', id, error),
  alEvento: (f: (id: number, e: unknown) => void) => {
    ipcRenderer.on('plugin:evento', (_e, id: number, evento: unknown) => f(id, evento))
  },
})
