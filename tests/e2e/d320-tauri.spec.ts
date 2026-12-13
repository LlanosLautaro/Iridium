// La Revisión en una app Tauri (D-320): la app de prueba (`tests/tauri-prueba`, con las dos líneas del ayudante y una
// política de contenido estricta) se abre con WebView2 a la escucha de Playwright; F8 comenta un botón y el comentario
// llega al receptor con la carpeta de la app, y la captura se pide con el rectángulo en la pantalla.
// Compilar la app tarda minutos: corre solo con IRIDIUM_TAURI_EXE, la ruta del .exe armado (`cargo build` en
// `tests/tauri-prueba`).
import { type ChildProcess, spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { type Browser, chromium, expect, type Page, test } from '@playwright/test'
import { type PedidoCaptura, type PedidoComentario, VERSION_EXTENSION } from '../../src/compartido/revision'
import { arrancarReceptor, type Receptor } from '../../src/main/infra/revision/receptor'

const EXE = process.env.IRIDIUM_TAURI_EXE
const SALIDA = join(process.cwd(), 'tools', 'salida')
const PUERTO_CDP = 9347
// Un PNG de 1×1: lo que «saca» de la pantalla este Iridium de prueba.
const PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='

test.skip(!EXE, 'sin IRIDIUM_TAURI_EXE: la app Tauri de prueba no está armada')
test.describe.configure({ mode: 'serial' })

let receptor: Receptor
let app: ChildProcess
let navegador: Browser
let ventana: Page
const comentarios: PedidoComentario[] = []
const capturas: PedidoCaptura[] = []
const estados: { direccion: string; carpeta?: string }[] = []

test.beforeAll(async () => {
  await mkdir(SALIDA, { recursive: true })
  receptor = await arrancarReceptor(
    {
      estado: async (direccion, _v, carpeta) => {
        estados.push(carpeta === undefined ? { direccion } : { direccion, carpeta })
        return { version: VERSION_EXTENSION, proyecto: 'Luna', proyectos: ['Luna'] }
      },
      comentario: async (p) => {
        comentarios.push(p)
        return { tipo: 'guardado', codigo: 'R-1', proyecto: 'Luna', envio: null }
      },
      direccion: async () => {},
      captura: async (r) => {
        capturas.push(r)
        return { captura: PNG }
      },
    },
    { puerto: 0 },
  )
  app = spawn(EXE as string, [], {
    env: {
      ...process.env,
      IRIDIUM_EXTENSION: join(process.cwd(), 'out', 'extension'),
      IRIDIUM_REVISION_PUERTO: String(receptor.puerto),
      WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${PUERTO_CDP}`,
    },
    stdio: 'ignore',
  })
  await expect
    .poll(
      async () => {
        try {
          navegador = await chromium.connectOverCDP(`http://127.0.0.1:${PUERTO_CDP}`)
          return true
        } catch {
          return false
        }
      },
      { timeout: 30_000 },
    )
    .toBe(true)
  await expect
    .poll(() => navegador.contexts()[0]?.pages().length ?? 0, { timeout: 20_000 })
    .toBeGreaterThan(0)
  ventana = navegador.contexts()[0]?.pages()[0] as Page
  await ventana.locator('#guardar').waitFor()
})

test.afterAll(async () => {
  await navegador?.close().catch(() => {})
  app?.kill()
  await receptor?.cerrar()
})

test('el ayudante mete el selector en la página, aun con una política de contenido estricta', async () => {
  expect(
    await ventana.evaluate(() => (window as unknown as { __iridiumRevision?: boolean }).__iridiumRevision),
  ).toBe(true)
  // El `chrome` de WebView2 sigue (Tauri habla por él) y suma lo que usa el selector.
  expect(
    await ventana.evaluate(() => {
      const c = (window as unknown as { chrome?: { webview?: unknown; runtime?: unknown } }).chrome
      return [typeof c?.webview, typeof c?.runtime]
    }),
  ).toEqual(['object', 'object'])
})

test('F8 comenta el botón: llega con la carpeta de la app y la captura, sin que el clic llegue a la app', async () => {
  await ventana.bringToFront()
  await ventana.locator('h1').click()
  await ventana.keyboard.press('F8')
  await expect.poll(() => estados.length, { timeout: 10_000 }).toBeGreaterThan(0)
  expect(estados[0]?.carpeta).toMatch(/tauri-prueba$/)
  await ventana.waitForTimeout(400)
  await ventana.locator('#guardar').click()
  await ventana.waitForTimeout(300)
  await ventana.keyboard.type('el botón queda muy pegado al texto')
  await ventana.waitForTimeout(600)
  await ventana.screenshot({ path: join(SALIDA, 'revision-tauri.png') })
  await ventana.keyboard.press('Enter')
  await expect.poll(() => comentarios.length, { timeout: 15_000 }).toBe(1)
  const c = comentarios[0] as PedidoComentario
  expect(c.texto).toBe('el botón queda muy pegado al texto')
  expect(c.elemento.etiqueta).toBe('button')
  expect(c.elemento.texto).toBe('Guardar')
  expect(c.carpeta).toMatch(/tauri-prueba$/)
  expect(c.url).toMatch(/^https?:\/\/tauri\.localhost\//)
  expect(c.captura).toBe(PNG)
  // El rectángulo del botón, en la pantalla: la ventana está en (40, 40) y el botón más abajo y a la derecha.
  const r = capturas[0] as PedidoCaptura
  expect(r.w).toBeGreaterThan(20)
  expect(r.h).toBeGreaterThan(10)
  expect(r.x).toBeGreaterThan(40)
  expect(r.y).toBeGreaterThan(40)
  await ventana.waitForTimeout(500)
  await ventana.screenshot({ path: join(SALIDA, 'revision-tauri-guardado.png') })
})
