// S-15 (frente Mascotas, paso 3): ¿cómo se anima un SVG liviano con sus diez estados, se cambia al instante
// y se muestra seguro el que escribe la IA? Prototipo descartable. Correr desde la raíz del repo:
//   node_modules/.bin/electron spikes/S-15-mascotas/main.mjs
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { join, dirname, normalize, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { app, BrowserWindow, protocol } from 'electron'

const AQUI = dirname(fileURLToPath(import.meta.url))
const PURIFY = join(AQUI, '..', '..', 'node_modules', '.pnpm', 'dompurify@3.5.1', 'node_modules', 'dompurify', 'dist', 'purify.js')
const ESTADOS = ['pensando', 'leyendo', 'escribiendo', 'consola', 'probando', 'afuera', 'delegando', 'festeja', 'espera', 'dormida']
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms))
const r = {}

// Un servidor que cuenta lo que el SVG malo intenta pedir.
const pedidos = []
const servidor = createServer((req, res) => { pedidos.push(req.url); res.end('') })
await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok))
const PUERTO = servidor.address().port

protocol.registerSchemesAsPrivileged([{ scheme: 'spike', privileges: { standard: true, supportFetchAPI: true } }])
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion')
app.setPath('userData', join(process.env.TEMP, 's15-mascotas-' + process.pid))

const PAGINA = `<!doctype html><html><head><meta charset="utf-8">
<style>body{margin:0;background:#000} img,.inline{width:128px;height:128px;display:block;float:left}</style>
<script src="spike://x/purify.js"></script></head><body><div id="caja"></div></body></html>`

app.whenReady().then(async () => {
  protocol.handle('spike', async (req) => {
    const p = decodeURIComponent(new URL(req.url).pathname)
    if (p === '/pagina.html') return new Response(PAGINA, { headers: { 'content-type': 'text/html' } })
    if (p === '/purify.js') return new Response(await readFile(PURIFY), { headers: { 'content-type': 'text/javascript' } })
    const ruta = normalize(join(AQUI, p))
    if (!ruta.startsWith(AQUI)) return new Response('no', { status: 403 })
    let cuerpo = await readFile(ruta, 'utf8')
    cuerpo = cuerpo.replaceAll('PUERTO', String(PUERTO))
    // Los colores del tema: Iridium agrega sus tokens al servir (dentro de un <img> no se ven los de la página).
    if (new URL(req.url).searchParams.has('tema')) cuerpo = cuerpo.replace(/<\/svg>\s*$/, '<style>svg{--acento:rgb(30,200,50)}</style></svg>')
    // Menos movimiento: Iridium sirve la pose quieta agregando una regla al final del dibujo.
    if (new URL(req.url).searchParams.has('quieta')) cuerpo = cuerpo.replace(/<\/svg>\s*$/, '<style>*{animation:none!important;transition:none!important}</style></svg>')
    return new Response(cuerpo, { headers: { 'content-type': extname(ruta) === '.svg' ? 'image/svg+xml' : 'text/plain' } })
  })
  const w = new BrowserWindow({ x: -20000, y: -20000, width: 1400, height: 400, show: true, skipTaskbar: true,
    webPreferences: { contextIsolation: true, sandbox: true, backgroundThrottling: false } })
  await w.loadURL('spike://x/pagina.html')
  const js = (c) => w.webContents.executeJavaScript(c)

  // Lee el color del marcador (arriba a la izquierda) de la mascota número i.
  async function marcador(i = 0) {
    const img = await w.webContents.capturePage({ x: i * 128, y: 0, width: 128, height: 128 })
    const esc = img.getSize().width / 128
    const bmp = img.toBitmap(); const x = Math.round(16 * esc), y = Math.round(16 * esc)
    const o = (y * img.getSize().width + x) * 4
    return `rgb(${bmp[o + 2]},${bmp[o + 1]},${bmp[o]})`
  }
  // ¿Se mueve? Dos capturas de la zona del ojo, 300 ms entre una y otra.
  async function semueve(i = 0) {
    const a = (await w.webContents.capturePage({ x: i * 128, y: 50, width: 128, height: 30 })).toBitmap()
    await esperar(300)
    const b = (await w.webContents.capturePage({ x: i * 128, y: 50, width: 128, height: 30 })).toBitmap()
    return !a.equals(b)
  }
  const esperado = (e) => `rgb(${10 + 20 * ESTADOS.indexOf(e)},200,50)`

  // 1) Un archivo con los diez estados; el que se ve sale del fragmento (#leyendo) en un <img>.
  await js(`document.getElementById('caja').innerHTML = '<img id="m">'; 0`)
  r.fragmentos = {}; r.cambioMs = []
  for (const e of [...ESTADOS, '']) {
    const ms = await js(`(async () => { const m = document.getElementById('m'); const t = performance.now();
      m.src = 'spike://x/mascota.svg' + ${JSON.stringify(e ? '#' + e : '')}; await m.decode();
      await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok))); return performance.now() - t })()`)
    r.cambioMs.push(Math.round(ms * 10) / 10)
    const c = await marcador(0)
    r.fragmentos[e || '(sin fragmento)'] = c === esperado(e || 'dormida') ? 'bien' : 'mal: ' + c
  }
  r.seMueveEnImg = await semueve(0)

  // 2) Las diez a la vez (la vista previa de Crear la mía).
  await js(`document.getElementById('caja').innerHTML = ${JSON.stringify(ESTADOS)}.map(e => '<img src="spike://x/mascota.svg#' + e + '">').join(''); Promise.all([...document.images].map(i => i.decode()))`)
  await esperar(200)
  r.diezALaVez = []
  for (let i = 0; i < 10; i++) r.diezALaVez.push((await marcador(i)) === esperado(ESTADOS[i]) ? 'bien' : 'mal')

  // 3) Cuánto pesa animada: CPU de la ventana y la GPU, 5 s sin mascota, con una y con diez.
  async function cpu() {
    app.getAppMetrics(); await esperar(5000)
    return Math.round(app.getAppMetrics().reduce((s, m) => s + m.cpu.percentCPUUsage, 0) * 10) / 10
  }
  r.cpuDiez = await cpu()
  await js(`document.getElementById('caja').innerHTML = '<img src="spike://x/mascota.svg#leyendo">'; 0`)
  r.cpuUna = await cpu()
  await js(`document.getElementById('caja').innerHTML = ''; 0`)
  r.cpuNinguna = await cpu()

  // 4) Menos movimiento: Windows lo pasa como prefers-reduced-motion; ¿lo respeta el SVG dentro de un <img>?
  await js(`document.getElementById('caja').innerHTML = '<img src="spike://x/mascota.svg#leyendo">'; document.images[0].decode()`)
  await esperar(200)
  w.webContents.debugger.attach('1.3')
  await w.webContents.debugger.sendCommand('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await esperar(300)
  r.paginaVeReducido = await js(`matchMedia('(prefers-reduced-motion: reduce)').matches`)
  r.seMueveConMenosMovimiento = await semueve(0)
  // Y si la guía no lo cumple: Iridium muestra una pose quieta (el <img> en pausa no existe; se dibuja una vez en un canvas).
  await w.webContents.debugger.sendCommand('Emulation.setEmulatedMedia', { features: [] })
  await js(`document.getElementById('caja').innerHTML = '<img src="spike://x/mascota.svg?quieta#leyendo">'; document.images[0].decode()`)
  await esperar(200)
  r.quietaServida = { seMueve: await semueve(0), marcador: (await marcador(0)) === esperado('leyendo') ? 'bien' : 'mal' }

  // 4b) Los colores del tema: la página define --acento; ¿lo ve el <img>? ¿y si Iridium lo agrega al servir?
  await js(`document.documentElement.style.setProperty('--acento', 'rgb(30,200,50)'); document.getElementById('caja').innerHTML = '<img src="spike://x/tema.svg"><img src="spike://x/tema.svg?tema">'; Promise.all([...document.images].map(i => i.decode()))`)
  await esperar(200)
  r.tema = { delaPagina: await marcador(0), servido: await marcador(1) }

  // 5) El SVG malo como <img> (la página sin política de contenido, el peor caso).
  pedidos.length = 0
  await js(`document.getElementById('caja').innerHTML = '<img src="spike://x/mala.svg#leyendo">'; document.images[0].decode().catch(e => 'error')`)
  await esperar(1500)
  r.malaComoImg = { pedidos: [...pedidos], marcador: await marcador(0) }

  // 6) El SVG malo limpiado con DOMPurify y puesto en la página (inline).
  pedidos.length = 0
  r.malaLimpia = await js(`(async () => {
    const t = await (await fetch('spike://x/mala.svg')).text()
    const limpio = DOMPurify.sanitize(t, { USE_PROFILES: { svg: true, svgFilters: true } })
    document.getElementById('caja').innerHTML = '<div class="inline">' + limpio + '</div>'
    return { quedan: ['script','onload','@import','image','foreignObject','iframe','<a','url(http'].filter(s => limpio.includes(s)), largo: limpio.length }
  })()`)
  await esperar(1500)
  r.malaLimpia.pedidos = [...pedidos]

  console.log(JSON.stringify(r, null, 2))
  servidor.close(); app.quit()
})
