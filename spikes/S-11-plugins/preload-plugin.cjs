// Lo único que ve el plugin: $ por el puente, sin Node.
const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('iridiumPlugin', { pedir: (que, arg) => ipcRenderer.invoke('plugin:pedir', que, arg), listo: (r) => ipcRenderer.send('plugin:listo', r) })
