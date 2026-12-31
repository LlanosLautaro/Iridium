const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('avisar', (d) => ipcRenderer.send('listo', d))
