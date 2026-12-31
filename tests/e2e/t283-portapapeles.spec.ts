// T-283 con la app abierta y el motor falso: lo que un plugin puede pedir en su ficha, `portapapeles` y `navegador`, en
// la página de verdad de su vista propia. Lee lo copiado solo con su sección a la vista (montada y escondida, no), sus
// relojes no se frenan con Iridium minimizado, y abre una dirección en el navegador. El portapapeles es el de mentira
// (`IRIDIUM_PORTAPAPELES=falso`): la prueba no toca el de la PC. Salió de la prueba del plugin «Enlaces», que hoy es la
// sección Enlaces (T-297).
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import { armarCarpetaClaude } from '../muestras/carpeta-claude'

let base: string
let raiz: string
let datos: string
let abierta: ElectronApplication | null = null

const ficha = JSON.stringify({
  version: 1,
  nombre: 'Alfa',
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
  icono: null,
  archivado: false,
  reemplazadoPor: null,
})
const estado =
  '# Estado del proyecto\n\n**Última actualización:** 2026-12-17\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n'

/** Mira lo copiado cada 300 ms y anota lo que cambia; «Escondido» cuando Iridium no se lo da. */
const COPIAS_JS = `export default function ($) {
  document.body.innerHTML = '<ul id="lista"></ul><p id="estado"></p><button id="abrir">Abrir</button>'
  let ultimo = null
  document.getElementById('abrir').onclick = () => $.abrir(ultimo)
  setInterval(async () => {
    const estado = document.getElementById('estado')
    try {
      const texto = await $.portapapeles()
      estado.textContent = 'A la vista'
      if (!texto || texto === ultimo) return
      ultimo = texto
      const li = document.createElement('li')
      li.textContent = texto
      document.getElementById('lista').append(li)
    } catch {
      estado.textContent = 'Escondido'
    }
  }, 300)
}`

test.setTimeout(150_000)

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-t283-'))
  raiz = join(base, 'PROYECTOS')
  datos = join(base, 'datos')
  await armarCarpetaClaude(
    join(base, '.claude'),
    join(raiz, '.iridium', 'Skills'),
    join(base, 'afuera-claude'),
  )
  const alfa = join(raiz, 'Alfa')
  await mkdir(join(alfa, 'docs'), { recursive: true })
  await writeFile(join(alfa, '.proyecto.json'), ficha)
  await writeFile(join(alfa, 'docs', 'estado.md'), estado)
  const plugin = join(alfa, '.iridium', 'plugins', 'copias')
  await mkdir(plugin, { recursive: true })
  await writeFile(
    join(plugin, 'plugin.json'),
    JSON.stringify({ contrato: 1, nombre: 'Copias', vista: 'propia', portapapeles: true, navegador: true }),
  )
  await writeFile(join(plugin, 'plugin.js'), COPIAS_JS)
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
  await rm(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }).catch(() => {})
})

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_CLAUDE: join(base, '.claude'),
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_OCULTA: '1',
    IRIDIUM_NAVEGADOR: 'falso',
    IRIDIUM_PORTAPAPELES: 'falso',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abierta = app
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

const copiar = (app: ElectronApplication, texto: string) =>
  app.evaluate((_e, t) => {
    ;(globalThis as { portapapeles?: string }).portapapeles = t
  }, texto)

const abiertos = (app: ElectronApplication) =>
  app.evaluate(() => (globalThis as { enlacesAfuera?: string[] }).enlacesAfuera ?? [])

/** Corre algo en la página de la vista propia de «Copias»; null si no está. */
function enLaVista(app: ElectronApplication, js: string): Promise<unknown> {
  return app.evaluate(async ({ webContents }, codigo) => {
    const wc = webContents
      .getAllWebContents()
      .find((w) => w.getType() === 'webview' && w.getURL().startsWith('iridium-plugin://copias/'))
    if (!wc || wc.isDestroyed() || wc.isLoading()) return null
    return wc.executeJavaScript(codigo, true).catch(() => null)
  }, js)
}

const LISTA = `[...document.querySelectorAll('#lista li')].map((l) => l.textContent)`
const ESTADO = `document.getElementById('estado')?.textContent ?? null`

async function irA(win: Page, seccion: string) {
  const barra = win.getByRole('navigation', { name: 'Secciones del proyecto' })
  await barra.getByRole('button', { name: seccion, exact: true }).click()
}

test('un plugin lee lo copiado solo con su sección a la vista, también minimizado, y abre el navegador (T-283)', async () => {
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await irA(win, 'Copias')
  await expect.poll(() => enLaVista(app, ESTADO), { timeout: 20_000 }).toBe('A la vista')
  await copiar(app, 'https://ejemplo.org/a')
  await expect.poll(() => enLaVista(app, LISTA), { timeout: 10_000 }).toEqual(['https://ejemplo.org/a'])

  await enLaVista(app, `document.getElementById('abrir').click(), true`)
  await expect.poll(() => abiertos(app)).toEqual(['https://ejemplo.org/a'])

  // Con otra sección a la vista, la página sigue viva pero Iridium no le da lo copiado.
  await irA(win, 'Scripts')
  await expect.poll(() => enLaVista(app, ESTADO), { timeout: 10_000 }).toBe('Escondido')
  await copiar(app, 'https://escondido.org/no')
  await win.waitForTimeout(1500)
  expect(await enLaVista(app, LISTA)).toEqual(['https://ejemplo.org/a'])
  await copiar(app, 'https://ejemplo.org/a')
  await irA(win, 'Copias')
  await expect.poll(() => enLaVista(app, ESTADO), { timeout: 10_000 }).toBe('A la vista')

  // Con Iridium minimizado (copiando desde el navegador), sus relojes no se frenan.
  expect(
    await app.evaluate(({ webContents }) =>
      webContents
        .getAllWebContents()
        .filter((w) => w.getType() === 'webview')
        .map((w) => w.getBackgroundThrottling()),
    ),
  ).toEqual([false])
  await app.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()
      .find((w) => w.isVisible())
      ?.minimize(),
  )
  await win.waitForTimeout(1000)
  await copiar(app, 'https://minimizado.org/si')
  await expect
    .poll(() => enLaVista(app, LISTA), { timeout: 10_000 })
    .toEqual(['https://ejemplo.org/a', 'https://minimizado.org/si'])
})
