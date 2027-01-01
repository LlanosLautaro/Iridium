// Prueba medida (E-161): abrir un modelo 3D en una página aislada y soltarla. Fuera de Iridium, con su mismo Electron.
// electron medir.cjs <uno|tres|vueltas> <pieza armada .js> <salida.json> <modelo.glb>... — ventanas fuera de la pantalla y sin foco.
const { app, BrowserWindow, ipcMain, protocol, session } = require('electron')
const { spawn } = require('node:child_process')
const { createReadStream, readFileSync, writeFileSync, statSync } = require('node:fs')
const { Readable } = require('node:stream')
const { join } = require('node:path')
// Qué parte: «uno», «tres» o «vueltas»; cada una arranca su propio Electron y entra en menos de un minuto.
// Con LIMPIO=1: suelta el modelo antes de cerrar, usa una sola sesión y lee el archivo por partes.
const LIMPIO = process.env.LIMPIO === '1'
const [parte, codigo, salida, ...modelos] = process.argv.slice(2)
app.setPath('userData', join(app.getPath('temp'), 'e161-medir'))
protocol.registerSchemesAsPrivileged([{ scheme: 'pieza', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }])
app.on('window-all-closed', () => {})
const CSP = "default-src 'none'; script-src pieza:; style-src 'unsafe-inline'; img-src pieza: blob: data:; connect-src pieza: blob:"
const dormir = (ms) => new Promise((r) => setTimeout(r, ms))
const mb = (kb) => Math.round(kb / 1024)
const memoria = () => {
  const m = app.getAppMetrics()
  const de = (f) => mb(m.filter(f).reduce((s, p) => s + p.memory.privateBytes, 0))
  return { total: de(() => true), placaProceso: de((p) => p.type === 'GPU'), paginas: de((p) => p.type === 'Tab'), procesos: m.length }
}
/** La memoria de video dedicada del proceso de la placa, del contador de Windows; una sola consola para todas las lecturas. */
const consola = spawn('powershell', ['-NoProfile', '-Command', '-'], { windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'] })
const video = () => new Promise((r) => {
  const pid = app.getAppMetrics().find((p) => p.type === 'GPU')?.pid
  consola.stdout.once('data', (o) => r(Math.round(Number(String(o).trim()) / 1048576)))
  consola.stdin.write(`[Console]::WriteLine((Get-CimInstance Win32_PerfFormattedData_GPUPerformanceCounters_GPUProcessMemory -Filter "Name LIKE 'pid_${pid}[_]%'" | Measure-Object DedicatedUsage -Sum).Sum)\n`)
})
let n = 0
let paso = 'abrir Electron'
const enPaso = (t) => { paso = t; console.error('»', t) }
async function abrir(datos, { mini = false, ancho = 1100, alto = 690 } = {}) {
  const t0 = performance.now()
  const s = session.fromPartition(LIMPIO ? 'pieza' : `pieza-${++n}`, { cache: false })
  if (LIMPIO && s.protocol.isProtocolHandled('pieza')) s.protocol.unhandle('pieza')
  s.protocol.handle('pieza', (p) => {
    const u = new URL(p.url), cab = { 'content-security-policy': CSP }
    if (u.pathname === '/') return new Response('<!doctype html><style>*{margin:0}canvas{display:block;width:100vw;height:100vh}</style><canvas></canvas><script src="./pieza.js"></script>', { headers: { ...cab, 'content-type': 'text/html' } })
    if (u.pathname === '/pieza.js') return new Response(readFileSync(codigo), { headers: { ...cab, 'content-type': 'text/javascript' } })
    const d = /^\/datos\/(\d+)$/.exec(u.pathname)
    return d && datos[d[1]] ? new Response(LIMPIO ? Readable.toWeb(createReadStream(datos[d[1]], { highWaterMark: 1 << 20 })) : readFileSync(datos[d[1]]), { headers: cab }) : new Response('', { status: 404 })
  })
  const v = new BrowserWindow({ show: false, x: -5000, y: 0, width: ancho, height: alto, frame: false, skipTaskbar: true, focusable: false, webPreferences: { sandbox: true, contextIsolation: true, session: s, preload: join(__dirname, 'preload.cjs'), backgroundThrottling: false } })
  v.webContents.on('console-message', (e) => console.error('página:', e.message))
  const listo = new Promise((r) => ipcMain.on('listo', function f(e, d) { if (e.sender.id === v.webContents.id) { ipcMain.off('listo', f); r(d) } }))
  v.loadURL(`pieza://x/?n=${datos.length}${mini ? '&mini=1' : ''}`)
  const d = await Promise.race([listo, dormir(12000).then(() => ({ error: 'pasaron 12 s' }))])
  if (d.error) { console.error('falló:', d.error); app.exit(3); await dormir(5000) }
  return { v, d, total: Math.round(performance.now() - t0 - (d.miniatura?.ms ?? 0)) }
}
const cerrar = async (v) => {
  if (LIMPIO) await v.webContents.executeJavaScript('window.soltar()')
  await new Promise((r) => { v.once('closed', r); v.destroy() })
}
app.whenReady().then(async () => {
  const r = { electron: process.versions.electron, casos: [] }
  const base = new BrowserWindow({ show: false, x: -5000, width: 1440, height: 900, focusable: false, skipTaskbar: true })
  await base.loadURL('data:text/html,<body style="background:black">')
  enPaso('una vez en vacío')
  // Una vez en vacío: arranca el proceso de la placa, como ya está en Iridium.
  await cerrar((await abrir([modelos.at(-1)])).v); await dormir(1500)
  const mbDe = (f) => +(statSync(f).size / 1e6).toFixed(1)
  const caso = async (nombre, datos) => {
    enPaso(nombre)
    const antes = memoria(), vAntes = await video()
    const a = await abrir(datos)
    const con = memoria(), vCon = await video()
    await cerrar(a.v); await dormir(1500)
    const despues = memoria(), vDespues = await video()
    console.log(nombre, a.total, 'ms')
    r.casos.push({ nombre, MB: datos.map(mbDe), hastaVerlo: a.total, ...a.d, antes, con, despues, video: { antes: vAntes, con: vCon, despues: vDespues } })
  }
  if (parte === 'uno') for (const m of modelos) await caso(`uno de ${mbDe(m)} MB`, [m])
  if (parte === 'tres') {
    const tres = modelos.slice(0, 3)
    await caso('tres en una página', tres)
    enPaso('tres en tres páginas')
    const antes = memoria(), t0 = performance.now()
    const p = await Promise.all(tres.map((m) => abrir([m], { ancho: 366 })))
    const total = Math.round(performance.now() - t0), con = memoria()
    await Promise.all(p.map((x) => cerrar(x.v))); await dormir(1500)
    r.casos.push({ nombre: 'tres en tres páginas', MB: tres.map(mbDe), hastaVerlo: total, cuadro: p.map((x) => x.d.cuadro), errores: p.map((x) => x.d.error).filter(Boolean), antes, con, despues: memoria() })
  }
  if (parte === 'vueltas') {
  // Abrir y cerrar 24 veces el mismo: si algo queda, se suma. Al final, 10 s quieto.
  const toma = async () => ({ ...memoria(), video: await video() })
  enPaso('abrir y cerrar 24 veces')
  const vueltas = [await toma()], tiempos = []
  for (let i = 0; i < 24; i++) { const a = await abrir([modelos[0]]); tiempos.push(a.total); await cerrar(a.v); if (i % 6 === 5) { await dormir(1000); vueltas.push(await toma()) } }
  enPaso('10 s quieto y la miniatura')
  await dormir(10000)
  r.veces = { limpio: LIMPIO, vueltas, quieto: await toma(), tiempos }
  const mi = await abrir([modelos[0]], { mini: true, ancho: 640, alto: 400 })
  if (mi.d.miniatura) { writeFileSync(salida.replace(/\.json$/, '.webp'), Buffer.from(mi.d.miniatura.png.split(',')[1], 'base64')); r.miniatura = { hasta: mi.total, guardar: mi.d.miniatura.ms, kb: mi.d.miniatura.kb } }
  }
  writeFileSync(salida, JSON.stringify(r, null, 1)); app.exit(0)
}).catch((e) => { console.error(e); app.exit(1) })
setTimeout(() => { console.error(`tope de 60 s, en el paso «${paso}»`); app.exit(2) }, 60000)
