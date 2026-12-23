// La Revisión en una app Tauri (D-320): la app de prueba (`tests/tauri-prueba`, con las dos líneas del ayudante y una
// política de contenido estricta) se abre con WebView2 a la escucha de Playwright; F8 comenta un botón y el comentario
// llega al receptor con la carpeta de la app, y la captura se pide con el rectángulo en la pantalla.
// Compilar la app tarda minutos: corre solo con IRIDIUM_TAURI_EXE, la ruta del .exe armado (`cargo build` en
// `tests/tauri-prueba`).
import { type ChildProcess, spawn } from 'node:child_process'
import { cp, mkdir, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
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

/** Abre la app de prueba y se conecta a su ventana. */
async function abrir(entorno: Record<string, string> = {}): Promise<void> {
  app = spawn(EXE as string, [], {
    env: {
      ...process.env,
      IRIDIUM_EXTENSION: join(process.cwd(), 'out', 'extension'),
      IRIDIUM_REVISION_PUERTO: String(receptor.puerto),
      WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${PUERTO_CDP} --disable-features=CalculateNativeWinOcclusion`,
      ...entorno,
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
}

async function cerrar(): Promise<void> {
  await navegador?.close().catch(() => {})
  if (!app || app.exitCode !== null || app.signalCode !== null) return
  const salio = new Promise((listo) => app.once('exit', listo))
  app.kill()
  await salio
  // Su WebView2 termina después que ella: hasta que suelta el puerto, otra no puede abrirse ahí.
  await expect
    .poll(
      () =>
        fetch(`http://127.0.0.1:${PUERTO_CDP}/json/version`).then(
          () => true,
          () => false,
        ),
      { timeout: 20_000 },
    )
    .toBe(false)
}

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
  await abrir()
})

test.afterAll(async () => {
  await cerrar()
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
  // El rectángulo del botón, en la pantalla: la ventana está fuera de la vista (6000, 6000), para no ocupar la del usuario, y el botón más abajo y a la derecha.
  const r = capturas[0] as PedidoCaptura
  expect(r.w).toBeGreaterThan(20)
  expect(r.h).toBeGreaterThan(10)
  expect(r.x).toBeGreaterThan(40)
  expect(r.y).toBeGreaterThan(40)
  await ventana.waitForTimeout(500)
  await ventana.screenshot({ path: join(SALIDA, 'revision-tauri-guardado.png') })
})

// ---------- Una app con datos privados (T-319): sin captura, sin texto y apagada al abrir ----------

const CLAVE_COLA = 'iridium-revision:cola'
const cola = () =>
  ventana.evaluate((c) => JSON.parse(localStorage.getItem(c) ?? '[]') as PedidoComentario[], CLAVE_COLA)
const conF8 = (si: boolean) =>
  ventana.evaluate(
    (valor) =>
      (
        window as unknown as {
          __TAURI_INTERNALS__: { invoke(c: string, a: unknown): Promise<void> }
        }
      ).__TAURI_INTERNALS__.invoke('comentar_con_f8', { si: valor }),
    si,
  )
const comentando = () => ventana.locator('iridium-revision').count()

async function comentar(texto: string): Promise<void> {
  // Después de dejar uno se sigue en el modo comentar: otra F8 lo sacaría.
  if (!(await comentando())) await ventana.keyboard.press('F8')
  await expect.poll(comentando).toBe(1)
  await ventana.waitForTimeout(400)
  await ventana.locator('#guardar').click()
  await ventana.waitForTimeout(300)
  await ventana.keyboard.type(texto)
  await ventana.waitForTimeout(400)
  await ventana.keyboard.press('Enter')
}

test('apagada al abrir, F8 no hace nada; la app la prende y la apaga sin reiniciarse, también tras recargar', async () => {
  await cerrar()
  comentarios.length = 0
  capturas.length = 0
  estados.length = 0
  await abrir({ LUNA_PRIVADA: '1' })
  await ventana.bringToFront()
  await ventana.keyboard.press('F8')
  await ventana.waitForTimeout(500)
  expect(await comentando()).toBe(0)
  // Apagada, el lado de Rust tampoco le contesta a la página.
  expect(
    await ventana.evaluate(() =>
      fetch('http://iridium-revision.localhost/iridium/estado', { method: 'POST', body: '{}' }).then(
        (r) => r.status,
      ),
    ),
  ).toBe(403)
  expect(estados).toEqual([])

  await conF8(true)
  await ventana.keyboard.press('F8')
  await expect.poll(comentando).toBe(1)
  // Apagarla a mitad de un comentario sale del modo comentar.
  await conF8(false)
  await expect.poll(comentando).toBe(0)
  await conF8(true)
  await ventana.reload()
  await ventana.locator('#guardar').waitFor()
  await ventana.waitForTimeout(500)
  await ventana.keyboard.press('F8')
  await expect.poll(comentando).toBe(1)
  await ventana.keyboard.press('F8')
  await expect.poll(comentando).toBe(0)
})

test('el comentario llega sin captura ni texto, y no se pide ninguna captura', async () => {
  await comentar('sin datos')
  await expect.poll(() => comentarios.length, { timeout: 15_000 }).toBe(1)
  const c = comentarios[0] as PedidoComentario
  expect(c.texto).toBe('sin datos')
  expect(c.elemento.etiqueta).toBe('button')
  expect(c.elemento.texto).toBe('')
  expect(c.captura).toBeNull()
  // Aunque la página la pida a mano.
  expect(
    await ventana.evaluate(() =>
      fetch('http://iridium-revision.localhost/capturar?x=0&y=0&w=50&h=50').then((r) => r.json()),
    ),
  ).toEqual({ captura: null })
  expect(capturas).toEqual([])
})

test('con Iridium cerrado, la cola tampoco los guarda, ni los que habían quedado de antes', async () => {
  await receptor.cerrar()
  await ventana.waitForTimeout(1500)
  await comentar('en espera')
  await expect.poll(async () => (await cola()).length, { timeout: 15_000 }).toBe(1)
  const [enEspera] = await cola()
  expect(enEspera?.elemento.texto).toBe('')
  expect(enEspera?.captura).toBeNull()
  // Uno de la versión anterior de la app, con todo.
  await ventana.evaluate(
    ([clave, captura]) => {
      const c = JSON.parse(localStorage.getItem(clave as string) ?? '[]')
      c.push({ ...c[0], id: 'viejo', captura, elemento: { ...c[0].elemento, texto: 'Privado' } })
      localStorage.setItem(clave as string, JSON.stringify(c))
    },
    [CLAVE_COLA, PNG],
  )
  await ventana.reload()
  await ventana.locator('#guardar').waitFor()
  const despues = await cola()
  expect(despues.map((p) => [p.elemento.texto, p.captura])).toEqual([
    ['', null],
    ['', null],
  ])
  await ventana.evaluate((c) => localStorage.removeItem(c), CLAVE_COLA)
})

test('con un Iridium que no conoce las opciones, la Revisión no se mete en la app', async () => {
  await cerrar()
  const vieja = await mkdtemp(join(tmpdir(), 'iridium-t319-'))
  await cp(
    join(process.cwd(), 'out', 'extension', 'tauri', 'revision.js'),
    join(vieja, 'tauri', 'revision.js'),
  )
  await abrir({ LUNA_PRIVADA: '1', IRIDIUM_EXTENSION: vieja })
  expect(
    await ventana.evaluate(() => (window as unknown as { __iridiumRevision?: boolean }).__iridiumRevision),
  ).toBeUndefined()
  await cerrar()
  await rm(vieja, { recursive: true, force: true })
})
