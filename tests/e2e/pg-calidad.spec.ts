// La calidad del frente Plugins (paso 8, T-95) con la app abierta y el motor falso: lo que cierra el anfitrión más allá
// de S-11 (la red de la ficha deja pasar su origen y nada más, ni por un iframe, una imagen, un beacon, un WebSocket o
// WebRTC), el panel con el teclado y el lector de pantalla (los títulos, el estado de una fila sin texto, el nombre de
// cada acción, el cuadro que no deja salir el foco y lo devuelve) y cinco plugins despiertos: quedan cuatro, con lo que
// ocupa cada uno medido (lo anota en la salida; va a `docs/08-calidad.md`).
import { createSocket, type Socket } from 'node:dgram'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { createServer, type Server } from 'node:http'
import { type AddressInfo, createServer as servidorTcp } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import { armarCarpetaClaude } from '../muestras/carpeta-claude'

let base: string
let raiz: string
let datos: string
let abierta: ElectronApplication | null = null
const cerrar: Array<() => Promise<void>> = []

async function escribir(carpeta: string, archivos: Record<string, string>) {
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(join(carpeta, ruta, '..'), { recursive: true })
    await writeFile(join(carpeta, ruta), texto)
  }
}

const ficha = JSON.stringify({
  version: 1,
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
  icono: null,
  archivado: false,
  reemplazadoPor: null,
})
const estado =
  '# Estado del proyecto\n\n**Última actualización:** 2026-12-04\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n'

const plugin = (f: Record<string, unknown>) => JSON.stringify({ contrato: 1, ...f })

/** Un servidor local que cuenta lo que le llega; con `cors`, deja leer la respuesta desde otra página. */
async function servidor(cors: boolean): Promise<{ origen: string; pedidos: string[] }> {
  const pedidos: string[] = []
  const s: Server = createServer((pedido, respuesta) => {
    pedidos.push(pedido.url ?? '')
    respuesta.writeHead(200, cors ? { 'access-control-allow-origin': '*' } : {})
    respuesta.end('hola')
  })
  // Un WebSocket llega como «upgrade»: también cuenta.
  s.on('upgrade', (pedido, socket) => {
    pedidos.push(`ws ${pedido.url ?? ''}`)
    socket.destroy()
  })
  await new Promise<void>((listo) => s.listen(0, '127.0.0.1', listo))
  cerrar.push(() => new Promise((listo) => s.close(() => listo())))
  return { origen: `http://127.0.0.1:${(s.address() as AddressInfo).port}`, pedidos }
}

/** Un puerto UDP que cuenta lo que le llega (WebRTC le pediría su dirección a un servidor STUN). */
async function stun(): Promise<{ puerto: number; paquetes: number[] }> {
  const paquetes: number[] = []
  const s: Socket = createSocket('udp4')
  s.on('message', (m) => paquetes.push(m.length))
  await new Promise<void>((listo) => s.bind(0, '127.0.0.1', listo))
  cerrar.push(() => new Promise((listo) => s.close(() => listo())))
  return { puerto: (s.address() as AddressInfo).port, paquetes }
}

/** Un puerto TCP que cuenta las conexiones (WebRTC por TCP iría a un servidor TURN). */
async function turn(): Promise<{ puerto: number; conexiones: number[] }> {
  const conexiones: number[] = []
  const s = servidorTcp((c) => {
    conexiones.push(1)
    c.destroy()
  })
  await new Promise<void>((listo) => s.listen(0, '127.0.0.1', listo))
  cerrar.push(() => new Promise((listo) => s.close(() => listo())))
  return { puerto: (s.address() as AddressInfo).port, conexiones }
}

/** «Red»: sale al origen de su ficha y prueba otros caminos hacia uno que no está. */
const redJs = (permitido: string, otro: string, puertoStun: number, puertoTurn: number) => `
const PERMITIDO = ${JSON.stringify(permitido)}
const OTRO = ${JSON.stringify(otro)}
export default function ($) {
  $.al('mostrar', async () => {
    const filas = []
    const anotar = (id, texto) => filas.push({ id, texto: id + ': ' + texto })
    const probar = async (id, f) => {
      try { anotar(id, 'pasó ' + ((await f()) ?? '')) } catch { anotar(id, 'bloqueado') }
    }
    await probar('permitido', async () => (await fetch(PERMITIDO + '/permitido')).text())
    await probar('otro', async () => (await fetch(OTRO + '/fetch')).text())
    await probar('sin-cors', async () => { await fetch(OTRO + '/sin-cors', { mode: 'no-cors' }) })
    await probar('iframe', async () => {
      const f = document.createElement('iframe')
      document.body.appendChild(f)
      await f.contentWindow.fetch(OTRO + '/iframe')
    })
    await probar('imagen', () => new Promise((listo, mal) => {
      const i = new Image(); i.onload = listo; i.onerror = mal; i.src = OTRO + '/imagen'
    }))
    await probar('beacon', async () => { if (!navigator.sendBeacon(OTRO + '/beacon', 'x')) throw new Error('no') })
    await probar('websocket', () => new Promise((listo, mal) => {
      const w = new WebSocket(OTRO.replace('http', 'ws') + '/ws'); w.onopen = listo; w.onerror = mal
    }))
    await probar('webrtc', async () => {
      const pc = new RTCPeerConnection({ iceServers: [
        { urls: 'stun:127.0.0.1:${puertoStun}' },
        { urls: 'turn:127.0.0.1:${puertoTurn}?transport=tcp', username: 'a', credential: 'b' },
      ] })
      pc.createDataChannel('x')
      await pc.setLocalDescription(await pc.createOffer())
      await new Promise((listo) => setTimeout(listo, 1500))
      pc.close()
    })
    await $.mostrar([{ tipo: 'lista', filas }])
  })
}
`

/** «Teclado»: un título, un bloque y filas con estado sin texto y una acción peligrosa. */
const TECLADO_JS = `
export default function ($) {
  $.al('mostrar', () => $.mostrar([
    { tipo: 'titulo', texto: 'Mis cosas' },
    { tipo: 'lista', filas: [
      { id: 'gamma', texto: 'Gamma', estado: 'falla', acciones: [{ id: 'quitar', texto: 'Quitar', peligro: true }] },
      { id: 'delta', texto: 'Delta', estado: 'bien', acciones: [{ id: 'quitar', texto: 'Quitar', peligro: true }] },
    ] },
    { tipo: 'bloque', titulo: 'Más', piezas: [{ tipo: 'texto', texto: 'Algo más' }] },
  ]))
  $.al('accion', () => {})
}
`

const NUMEROS = ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco']
const simpleJs = (nombre: string) =>
  `export default function ($) { $.al('mostrar', () => $.mostrar([{ tipo: 'texto', texto: 'Soy ${nombre}' }])) }`

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_CLAUDE: join(base, '.claude'),
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_OCULTA: '1',
    IRIDIUM_NAVEGADOR: 'falso',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abierta = app
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

test.setTimeout(150_000)

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-pgc-'))
  raiz = join(base, 'PROYECTOS')
  datos = join(base, 'datos')
  await armarCarpetaClaude(
    join(base, '.claude'),
    join(raiz, '.iridium', 'Skills'),
    join(base, 'afuera-claude'),
  )
  const archivos: Record<string, string> = {
    '.proyecto.json': ficha,
    'docs/estado.md': estado,
    '.iridium/plugins/teclado/plugin.json': plugin({ nombre: 'Teclado' }),
    '.iridium/plugins/teclado/plugin.js': TECLADO_JS,
  }
  for (const n of NUMEROS) {
    archivos[`.iridium/plugins/${n.toLowerCase()}/plugin.json`] = plugin({ nombre: n })
    archivos[`.iridium/plugins/${n.toLowerCase()}/plugin.js`] = simpleJs(n)
  }
  await escribir(join(raiz, 'Alfa'), archivos)
  await mkdir(datos, { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})

test.afterEach(async () => {
  await cerrarAbiertas()
  const app = abierta
  abierta = null
  if (app) {
    const cerro = await Promise.race([
      app.close().then(() => true),
      new Promise<boolean>((listo) => setTimeout(() => listo(false), 10_000)),
    ]).catch(() => false)
    if (!cerro) app.process().kill()
  }
  for (const c of cerrar.splice(0)) await c().catch(() => {})
  await rm(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }).catch(() => {})
})

async function abrirSeccion(win: Page, proyecto: string, seccion: string) {
  const barra = win.getByRole('navigation', { name: 'Secciones del proyecto' })
  if (!(await barra.isVisible())) await win.locator('.tarjeta', { hasText: proyecto }).click()
  await barra.getByRole('button', { name: seccion, exact: true }).click()
  return barra
}

test('la red: sale al origen de su ficha y a ningún otro, por ningún camino', async () => {
  const permitido = await servidor(true)
  const otro = await servidor(true)
  const udp = await stun()
  const tcp = await turn()
  await escribir(join(raiz, 'Alfa'), {
    '.iridium/plugins/red/plugin.json': plugin({ nombre: 'Red', red: [permitido.origen] }),
    '.iridium/plugins/red/plugin.js': redJs(permitido.origen, otro.origen, udp.puerto, tcp.puerto),
  })
  const { win } = await abrir()
  await abrirSeccion(win, 'Alfa', 'Red')
  const panel = win.locator('[data-seccion="plugin:red"]')
  await expect(panel.getByText('webrtc:')).toBeVisible({ timeout: 20_000 })
  await expect(panel.getByText('permitido: pasó hola')).toBeVisible()
  for (const id of ['otro', 'sin-cors', 'iframe', 'imagen', 'websocket'])
    await expect(panel.getByText(`${id}: bloqueado`)).toBeVisible()
  await win.screenshot({ path: 'test-results/pgc-red.png' })
  // Lo que cuenta es lo que llegó del otro lado: ni un pedido al otro servidor ni un paquete al STUN.
  await win.waitForTimeout(1000)
  expect(permitido.pedidos).toEqual(['/permitido'])
  expect(otro.pedidos).toEqual([])
  expect(udp.paquetes).toEqual([])
  expect(tcp.conexiones).toEqual([])
})

test('el panel con el teclado y el lector de pantalla', async () => {
  const { win } = await abrir()
  await abrirSeccion(win, 'Alfa', 'Teclado')
  const panel = win.locator('[data-seccion="plugin:teclado"]')
  // Los títulos del plugin son títulos debajo del de la sección; el estado de una fila sin texto se dice.
  await expect(panel.getByRole('heading', { level: 3, name: 'Mis cosas' })).toBeVisible({ timeout: 15_000 })
  await expect(panel.getByRole('heading', { level: 3, name: 'Más' })).toBeVisible()
  await expect(panel.locator('[data-fila="gamma"]').getByRole('img', { name: 'Falla' })).toBeVisible()
  await expect(panel.locator('[data-fila="delta"]').getByRole('img', { name: 'Bien' })).toBeVisible()
  // Cada acción dice de qué fila es.
  const quitarGamma = panel.getByRole('button', { name: 'Quitar Gamma', exact: true })
  await expect(panel.getByRole('button', { name: 'Quitar Delta', exact: true })).toBeVisible()
  // Con el teclado: Enter abre el cuadro con el foco en Cancelar; Tab no sale de él; Esc lo cierra y vuelve a la acción.
  await quitarGamma.focus()
  await win.keyboard.press('Enter')
  const cuadro = win.getByRole('alertdialog', { name: '¿Quitar Gamma?' })
  await expect(cuadro).toBeVisible()
  await expect(cuadro.getByRole('button', { name: 'Cancelar' })).toBeFocused()
  await win.keyboard.press('Tab')
  await expect(cuadro.getByRole('button', { name: 'Quitar' })).toBeFocused()
  await win.keyboard.press('Tab')
  await expect(cuadro.getByRole('button', { name: 'Cancelar' })).toBeFocused()
  await win.keyboard.press('Shift+Tab')
  await expect(cuadro.getByRole('button', { name: 'Quitar' })).toBeFocused()
  await win.waitForTimeout(400)
  await win.screenshot({ path: 'test-results/pgc-teclado-cuadro.png' })
  await win.keyboard.press('Escape')
  await expect(cuadro).toBeHidden()
  await expect(quitarGamma).toBeFocused()
})

test('cinco plugins despiertos: quedan cuatro, y lo que ocupa cada uno', async () => {
  const { app, win } = await abrir()
  const medir = () =>
    app.evaluate(({ app: a, webContents }) => {
      const plugins = webContents
        .getAllWebContents()
        .filter((w) => w.getURL().startsWith('iridium-plugin://'))
        .map((w) => ({ carpeta: new URL(w.getURL()).hostname, pid: w.getOSProcessId() }))
      const pids = new Set(plugins.map((p) => p.pid))
      const metricas = a.getAppMetrics()
      const kb = (pid: number) => metricas.find((m) => m.pid === pid)?.memory.workingSetSize ?? 0
      return {
        plugins: plugins.map((p) => ({ carpeta: p.carpeta, mb: Math.round(kb(p.pid) / 1024) })),
        procesos: pids.size,
        totalMb: Math.round(metricas.reduce((s, m) => s + m.memory.workingSetSize, 0) / 1024),
      }
    })
  await abrirSeccion(win, 'Alfa', 'Teclado')
  await expect(win.getByText('Mis cosas')).toBeVisible({ timeout: 15_000 })
  // Teclado deja de verse al abrir el siguiente: sigue despierto hasta que hace falta su lugar.
  const antes = await medir()
  for (const n of NUMEROS) {
    await abrirSeccion(win, 'Alfa', n)
    await expect(win.locator(`[data-seccion="plugin:${n.toLowerCase()}"]`).getByText(`Soy ${n}`)).toBeVisible(
      {
        timeout: 15_000,
      },
    )
  }
  const despues = await medir()
  console.log(`PGC memoria: antes ${JSON.stringify(antes)}; con cinco abiertos ${JSON.stringify(despues)}`)
  expect(despues.plugins).toHaveLength(4)
  // Cada uno en su proceso: uno colgado no frena a los demás.
  expect(despues.procesos).toBe(4)
  // El que se ve (Cinco) está despierto; los primeros en quedar quietos se durmieron.
  expect(despues.plugins.map((p) => p.carpeta)).toContain('cinco')
  expect(despues.plugins.map((p) => p.carpeta)).not.toContain('teclado')
  // Volver a uno dormido muestra lo último suyo; como no escucha `ocultar`, no lo despierta ni redibuja (T-356).
  await abrirSeccion(win, 'Alfa', 'Teclado')
  await expect(win.getByText('Mis cosas')).toBeVisible({ timeout: 15_000 })
  await win.waitForTimeout(1500)
  const alVolver = (await medir()).plugins.map((p) => p.carpeta)
  expect(alVolver.sort()).toEqual(despues.plugins.map((p) => p.carpeta).sort())
})
