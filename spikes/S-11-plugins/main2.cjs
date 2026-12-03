// S-11, segunda ronda: tres maneras de cerrarle el paso a un plugin.
const { app, utilityProcess, BrowserWindow, ipcMain, session } = require('electron')
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const aqui = __dirname
const proyecto = path.join(aqui, 'proyecto')
const dentro = path.join(proyecto, 'plugins', 'pruebas', 'plugin.json')
const fuera = path.join(aqui, 'fuera.txt')
const ms = (t0) => Math.round(performance.now() - t0)

app.whenReady().then(async () => {
  const s = {}
  // A. NODE_OPTIONS en el ambiente del proceso aparte.
  s.nodeOptions = await new Promise((r) => {
    const h = utilityProcess.fork(path.join(aqui, 'plugin.cjs'), [], { cwd: proyecto, env: { ...process.env, NODE_OPTIONS: `--permission --allow-fs-read=${proyecto}` }, stdio: 'pipe' })
    let err = ''; h.stderr.on('data', (d) => { err += d })
    h.on('message', (m) => { if (m.tipo === 'listo') h.postMessage({ tipo: 'probar', dentro, fuera }); if (m.tipo === 'probado') { r(m.resultado); h.kill() } })
    h.on('exit', (c) => r({ salio: c, err: err.slice(0, 200) }))
  })
  // B. El node de la PC con --permission.
  s.nodeDeLaPC = await new Promise((r) => {
    const t0 = performance.now()
    const h = spawn('node', ['--permission', `--allow-fs-read=${proyecto}`, `--allow-fs-read=${path.join(aqui, 'plugin-node.cjs')}`, path.join(aqui, 'plugin-node.cjs'), dentro, fuera], { cwd: proyecto })
    let out = '', err = ''; h.stdout.on('data', (d) => { out += d }); h.stderr.on('data', (d) => { err += d })
    h.on('close', () => { try { r({ ms: ms(t0), ...JSON.parse(out) }) } catch { r({ out, err: err.slice(0, 300) }) } })
  })
  // C. vm dentro del proceso aparte.
  s.vm = await new Promise((r) => { const h = utilityProcess.fork(path.join(aqui, 'plugin-vm.cjs')); h.on('message', (m) => { r(m); h.kill() }) })
  // D. Una página escondida con el sandbox de Chromium, una sesión propia sin red y el puente mínimo.
  const ses = session.fromPartition('plugin:pruebas')
  ses.webRequest.onBeforeRequest((d, cb) => cb({ cancel: !d.url.startsWith('file://') || !d.url.includes('ventana-plugin.html') }))
  ipcMain.handle('plugin:pedir', (_e, que, arg) => `Iridium contestó ${que} ${arg}`)
  const t0 = performance.now()
  s.ventana = await new Promise((r) => {
    ipcMain.once('plugin:listo', (_e, res) => r({ ms: ms(t0), ...res }))
    const v = new BrowserWindow({ show: false, webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, session: ses, preload: path.join(aqui, 'preload-plugin.cjs') } })
    v.loadFile(path.join(aqui, 'ventana-plugin.html'), { search: fuera.split(path.sep).join('/') })
    s._v = v
  })
  await new Promise((r) => setTimeout(r, 300))
  s.memoriaVentanaKB = app.getAppMetrics().filter((m) => m.type === 'Tab').map((m) => m.memory.workingSetSize)
  // Colgada: ¿se la frena?
  const v = s._v; delete s._v
  v.webContents.executeJavaScript('setTimeout(() => { for(;;){} }, 10); 1')
  await new Promise((r) => setTimeout(r, 300))
  const t1 = performance.now()
  s.ventanaColgada = await new Promise((r) => { v.webContents.once('render-process-gone', (_e, d) => r({ ms: ms(t1), motivo: d.reason })); v.webContents.forcefullyCrashRenderer() })
  fs.writeFileSync(path.join(aqui, 'salida-2.json'), JSON.stringify(s, null, 2))
  app.quit()
})
