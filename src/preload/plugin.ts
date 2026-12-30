// El puente de la página de un plugin (frente Plugins, PG-I2; `modulos/plugins/diseno-tecnico.md` › Despertar › 3): lo
// único que la página ve de Iridium. Con el sandbox: sin Node, solo `contextBridge` e `ipcRenderer`. El arranque que
// sirve el anfitrión arma `$` con esto; cada pedido lo revisa el proceso principal contra la ficha aprobada.
import { contextBridge, ipcRenderer, webFrame } from 'electron'
import { MUNDO_COMENTAR, OIR_PRIMERO } from '../compartido/mundo-comentar'

contextBridge.exposeInMainWorld('iridiumPlugin', {
  pedir: (pedido: unknown) => ipcRenderer.invoke('plugin:pedir', pedido),
  listo: () => ipcRenderer.send('plugin:listo'),
  fallo: (motivo: unknown) => ipcRenderer.send('plugin:fallo', String(motivo).slice(0, 4000)),
  terminado: (id: number, error: string | null, ver: string | null) =>
    ipcRenderer.send('plugin:terminado', id, error, ver),
  alEvento: (f: (id: number, e: unknown) => void) => {
    ipcRenderer.on('plugin:evento', (_e, id: number, evento: unknown) => f(id, evento))
  },
})

// Comentar un elemento con F8 (D-387): el puente del selector de la Revisión, en un mundo aislado que el código del
// plugin no ve ni puede usar. El proceso principal le contesta solo a la vista propia que está en su sección.
try {
  webFrame.setIsolatedWorldInfo(MUNDO_COMENTAR, {
    name: 'Iridium · Revisión',
    securityOrigin: window.location.origin,
    csp: "default-src 'none'; style-src 'unsafe-inline'; font-src data: blob:",
  })
  contextBridge.exposeInIsolatedWorld(MUNDO_COMENTAR, 'iridiumPuente', {
    pedir: (p: unknown) => ipcRenderer.invoke('plugin-comentar:pedir', p),
    leer: (clave: string) => ipcRenderer.invoke('plugin-comentar:leer', clave),
    guardar: (datos: unknown) => ipcRenderer.invoke('plugin-comentar:guardar', datos),
    borrar: (clave: string) => ipcRenderer.invoke('plugin-comentar:borrar', clave),
    fuente: (archivo: string) => ipcRenderer.invoke('plugin-comentar:fuente', archivo),
  })
  void webFrame.executeJavaScriptInIsolatedWorld(MUNDO_COMENTAR, [{ code: OIR_PRIMERO }])
} catch {
  // Sin el puente no se comenta; el plugin sigue como si nada.
}
