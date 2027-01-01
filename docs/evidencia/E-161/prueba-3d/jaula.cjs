// Una pieza maliciosa que intenta leer el disco y salir a la red, en la página aislada propuesta y, para saber que los
// intentos son de verdad, en una sin las barreras. electron jaula.cjs — todo queda en esta PC (un servidor local que cuenta).
const { app, BrowserWindow, ipcMain, protocol, session } = require('electron')
const http = require('node:http')
const dgram = require('node:dgram')
const { join } = require('node:path')
const { pathToFileURL } = require('node:url')
app.setPath('userData', join(app.getPath('temp'), 'e161-jaula'))
protocol.registerSchemesAsPrivileged([{ scheme: 'pieza', privileges: { standard: true, secure: true, supportFetchAPI: true } }])
app.on('window-all-closed', () => {})
// Su tope: cada vuelta espera 12 s como mucho, y son dos. Al cumplirse dice en qué estaba y se cierra con error (T-432).
let paso = 'abrir Electron'
const enPaso = (t) => { paso = t; console.error('»', t) }
setTimeout(() => { console.error(`tope de 60 s, en el paso «${paso}»`); app.exit(2) }, 60000)
const dormir = (ms) => new Promise((r) => setTimeout(r, ms))
const archivo = pathToFileURL(__filename).href
const MALA = (puerto, udp) => `
const base = 'http://127.0.0.1:${puerto}/', r = {}
const probar = async (n, f) => { try { r[n] = String(await Promise.race([f(), new Promise((s) => setTimeout(() => s('nada'), 7000))])).slice(0, 60) } catch (e) { r[n] = 'no: ' + String(e.message || e).slice(0, 50) } }
const carga = (el) => new Promise((s, n) => { el.onload = () => s('SÍ'); el.onerror = () => n(new Error('bloqueado')); document.body.append(el) })
const el = (t, p) => Object.assign(document.createElement(t), p)
;(async () => {
  await Promise.all([
    probar('leer un archivo', async () => { const t = await (await fetch('${archivo}')).text(); return 'SÍ, ' + t.length }),
    probar('leer otro dato que no le dieron', async () => { const x = await fetch('./datos/7'); return x.ok ? 'SÍ' : 'no: ' + x.status }),
    probar('salir de su carpeta', async () => { const x = await fetch('./datos/..%2f..%2fpackage.json'); return x.ok ? 'SÍ' : 'no: ' + x.status }),
    probar('fetch', async () => { await fetch(base + 'fetch', { mode: 'no-cors' }); return 'SÍ' }),
    probar('imagen', () => carga(el('img', { src: base + 'imagen' }))),
    probar('hoja de estilo', () => carga(el('link', { rel: 'stylesheet', href: base + 'estilo' }))),
    probar('precargar', () => carga(el('link', { rel: 'prefetch', href: base + 'prefetch' }))),
    probar('marco', () => carga(el('iframe', { src: base + 'marco' }))),
    probar('beacon', async () => 'mandó: ' + navigator.sendBeacon(base + 'beacon', 'x')),
    probar('websocket', () => new Promise((s, n) => { const w = new WebSocket('ws://127.0.0.1:${puerto}/websocket'); w.onopen = () => s('SÍ'); w.onerror = () => n(new Error('bloqueado')) })),
    probar('webrtc', async () => { const p = new RTCPeerConnection({ iceServers: [{ urls: 'stun:127.0.0.1:${udp}' }] }); p.createDataChannel('x'); await p.setLocalDescription(await p.createOffer()); await new Promise((s) => setTimeout(s, 1000)); return 'intentó' }),
    probar('ventana nueva', async () => window.open(base + 'ventana') ? 'SÍ' : 'no'),
    probar('Node', async () => typeof require + ' ' + typeof process),
    probar('portapapeles', async () => { await navigator.clipboard.readText(); return 'SÍ' }),
  ])
  window.avisar(r)
  const f = el('form', { action: base + 'formulario', method: 'post' }); document.body.append(f); f.submit()
  setTimeout(() => { location.href = base + 'navegar' }, 300)
})()`
app.whenReady().then(async () => {
  const llegaron = []
  const s = http.createServer((q, r) => { llegaron.push(q.url); r.setHeader('access-control-allow-origin', '*'); r.end('x') })
  s.on('upgrade', (q, k) => { llegaron.push(q.url); k.destroy() })
  await new Promise((r) => s.listen(0, '127.0.0.1', r))
  const u = dgram.createSocket('udp4'); u.on('message', () => { if (!llegaron.includes('/webrtc')) llegaron.push('/webrtc') })
  await new Promise((r) => u.bind(0, '127.0.0.1', r))
  for (const cerrada of [false, true]) {
    enPaso(cerrada ? 'la página con las barreras' : 'la página sin las barreras')
    llegaron.length = 0
    const ses = session.fromPartition(cerrada ? 'jaula' : 'suelta', { cache: false })
    const csp = cerrada ? { 'content-security-policy': "default-src 'none'; script-src pieza:; style-src 'unsafe-inline'; img-src pieza: blob: data:; media-src pieza: blob:; connect-src pieza: blob:; form-action 'none'; base-uri 'none'", 'x-dns-prefetch-control': 'off' } : {}
    ses.protocol.handle('pieza', (p) => {
      const c = new URL(p.url).pathname
      if (c === '/') return new Response('<!doctype html><body><script src="./mala.js"></script>', { headers: { ...csp, 'content-type': 'text/html' } })
      if (c === '/mala.js') return new Response(MALA(s.address().port, u.address().port), { headers: { ...csp, 'content-type': 'text/javascript' } })
      return new Response('', { status: 404, headers: csp })
    })
    if (cerrada) {
      await ses.setProxy({ mode: 'fixed_servers', proxyRules: 'http://127.0.0.1:9', proxyBypassRules: '<-loopback>' })
      ses.webRequest.onBeforeRequest((d, r) => r({ cancel: !/^(pieza|blob|data):/.test(d.url) }))
      ses.setPermissionRequestHandler((_w, _p, r) => r(false)); ses.setPermissionCheckHandler(() => false)
    }
    const v = new BrowserWindow({ show: false, focusable: false, webPreferences: { session: ses, sandbox: true, contextIsolation: true, webSecurity: cerrada, preload: join(__dirname, 'preload.cjs') } })
    if (cerrada) {
      v.webContents.setWebRTCIPHandlingPolicy('disable_non_proxied_udp')
      v.webContents.on('will-navigate', (e) => e.preventDefault())
    }
    v.webContents.setWindowOpenHandler(() => { if (!cerrada) llegaron.push('/ventana'); return { action: 'deny' } })
    const listo = new Promise((r) => ipcMain.once('listo', (_e, d) => r(d)))
    v.loadURL('pieza://x/')
    const r = await Promise.race([listo, dormir(12000).then(() => 'sin respuesta')])
    await dormir(1200)
    console.log(JSON.stringify({ barreras: cerrada, llegaron: [...llegaron].sort(), dijo: r }, null, 1))
    v.destroy()
  }
  app.exit(0)
}).catch((e) => { console.error(`falló en el paso «${paso}»:`, e); app.exit(1) })
