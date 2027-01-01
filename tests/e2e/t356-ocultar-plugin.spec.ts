// T-356 con la app abierta y el motor falso: a un plugin con vista propia le llega `ocultar` cuando su sección deja de
// verse (su página sigue viva) y `mostrar` al volver, uno cada vez; el que no escucha `ocultar` anda como siempre.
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

/** Cuenta sus cuadros y anota lo que le llega. Con `avisos`, frena al ocultarse. */
const cuadros = (avisos: boolean, titulo = 'Cuadros') => `
export default function ($) {
  document.body.innerHTML = '<h3 class="bloque-titulo">${titulo}</h3><canvas width="300" height="150"></canvas><p id="n">0</p><input id="nota">'
  window.cuadros = 0
  window.llego = []
  let pedido = 0
  const c = document.querySelector('canvas').getContext('2d')
  const cuadro = () => {
    pedido = requestAnimationFrame(cuadro)
    window.cuadros++
    c.fillStyle = getComputedStyle(document.body).backgroundColor
    c.fillRect(0, 0, 300, 150)
    c.fillStyle = 'white'
    c.fillRect((window.cuadros * 2) % 280, 60, 20, 20)
    document.getElementById('n').textContent = window.cuadros
  }
  $.al('mostrar', (e) => {
    window.llego.push(e && e.vuelve ? 'vuelve' : 'mostrar')
    if (!pedido) cuadro()
  })
  ${avisos ? "$.al('ocultar', () => { window.llego.push('ocultar'); cancelAnimationFrame(pedido); pedido = 0 })" : ''}
}`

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

/** Corre algo en la página de la vista propia de un plugin (el `webview` de su sección); null si no está. */
function enLaVista(app: ElectronApplication, carpeta: string, js: string): Promise<unknown> {
  return app.evaluate(
    async ({ webContents }, [c, codigo]) => {
      const wc = webContents
        .getAllWebContents()
        .find((w) => w.getType() === 'webview' && w.getURL().startsWith(`iridium-plugin://${c}/`))
      if (!wc || wc.isDestroyed() || wc.isLoading()) return null
      return wc.executeJavaScript(codigo, true).catch(() => null)
    },
    [carpeta, js] as const,
  )
}

test.setTimeout(150_000)

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-t356-'))
  raiz = join(base, 'PROYECTOS')
  datos = join(base, 'datos')
  await armarCarpetaClaude(
    join(base, '.claude'),
    join(raiz, '.iridium', 'Skills'),
    join(base, 'afuera-claude'),
  )
  await escribir(join(raiz, 'Alfa'), {
    '.proyecto.json': ficha,
    'docs/estado.md': estado,
    '.iridium/plugins/tres/plugin.json': JSON.stringify({ contrato: 1, nombre: 'Tres', vista: 'propia' }),
    '.iridium/plugins/tres/plugin.js': cuadros(true),
    '.iridium/plugins/viejo/plugin.json': JSON.stringify({ contrato: 1, nombre: 'Viejo', vista: 'propia' }),
    '.iridium/plugins/viejo/plugin.js': cuadros(false),
  })
  await escribir(join(raiz, 'Beta'), { '.proyecto.json': ficha, 'docs/estado.md': estado })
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

const irA = (win: Page, seccion: string) =>
  win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: seccion, exact: true })
    .click()

/** Cuántos cuadros dibujó en un segundo; null si su página no está. */
async function porSegundo(app: ElectronApplication, win: Page, carpeta: string): Promise<number | null> {
  const antes = await enLaVista(app, carpeta, 'window.cuadros')
  await win.waitForTimeout(1000)
  const despues = await enLaVista(app, carpeta, 'window.cuadros')
  return typeof antes === 'number' && typeof despues === 'number' ? despues - antes : null
}

const llego = (app: ElectronApplication, carpeta: string) => enLaVista(app, carpeta, 'window.llego')

test('al cambiar de sección le llega un aviso, frena, y al volver sigue; otro proyecto cierra su página (T-356)', async () => {
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await irA(win, 'Tres')
  await expect.poll(() => llego(app, 'tres'), { timeout: 20_000 }).toEqual(['mostrar'])
  expect(await porSegundo(app, win, 'tres')).toBeGreaterThan(5)
  await enLaVista(app, 'tres', `document.getElementById('nota').value = 'sigue', true`)

  for (const vueltas of [1, 2]) {
    const antes = [
      'mostrar',
      ...Array(vueltas - 1)
        .fill(['ocultar', 'vuelve'])
        .flat(),
    ]
    await irA(win, 'Scripts')
    await expect.poll(() => llego(app, 'tres')).toEqual([...antes, 'ocultar'])
    expect(await porSegundo(app, win, 'tres')).toBe(0)
    await irA(win, 'Tres')
    await expect.poll(() => llego(app, 'tres')).toEqual([...antes, 'ocultar', 'vuelve'])
    expect(await porSegundo(app, win, 'tres')).toBeGreaterThan(5)
    expect(await llego(app, 'tres')).toHaveLength(antes.length + 2)
  }
  expect(await enLaVista(app, 'tres', `document.getElementById('nota').value`)).toBe('sigue')

  // Con la ventana minimizada no hay aviso: Iridium no lo cuenta como ocultarse.
  const ventana = (que: 'minimize' | 'restore') =>
    app.evaluate(({ BrowserWindow }, q) => {
      const v = BrowserWindow.getAllWindows().find((w) => w.webContents.getURL().includes('index.html'))
      v?.[q]()
      return v?.isMinimized()
    }, que)
  expect(await ventana('minimize')).toBe(true)
  await win.waitForTimeout(500)
  // Chromium baja solo los cuadros de una ventana minimizada (medido: 1 por segundo); la guía lo dice.
  expect(await porSegundo(app, win, 'tres')).toBeLessThan(5)
  expect(await llego(app, 'tres')).toHaveLength(5)
  await ventana('restore')

  // Inicio cierra su página (nada sigue dibujando); al volver carga de nuevo, con un solo `mostrar`.
  await win.getByRole('button', { name: 'Inicio', exact: true }).first().click()
  await expect.poll(() => llego(app, 'tres')).toBeNull()
  await win.locator('.tarjeta', { hasText: 'Beta' }).click()
  await win.waitForTimeout(500)
  expect(await llego(app, 'tres')).toBeNull()
  await win.getByRole('button', { name: 'Inicio', exact: true }).first().click()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await expect.poll(() => llego(app, 'tres'), { timeout: 20_000 }).toEqual(['mostrar'])
  expect(await porSegundo(app, win, 'tres')).toBeGreaterThan(5)
  expect(await llego(app, 'tres')).toEqual(['mostrar'])

  // Si se vuelve al proyecto por otra sección, la suya se monta escondida: carga, pero no queda dibujando.
  await irA(win, 'Scripts')
  await win.getByRole('button', { name: 'Inicio', exact: true }).first().click()
  await expect.poll(() => llego(app, 'tres')).toBeNull()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await expect.poll(() => llego(app, 'tres'), { timeout: 20_000 }).toEqual(['mostrar', 'ocultar'])
  expect(await porSegundo(app, win, 'tres')).toBe(0)
})

test('uno que no escucha «ocultar» sigue como antes, y uno que cambia oculto no queda dibujando (T-356)', async () => {
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await irA(win, 'Viejo')
  await expect.poll(() => llego(app, 'viejo'), { timeout: 20_000 }).toEqual(['mostrar'])
  await enLaVista(app, 'viejo', `document.getElementById('nota').value = 'mío', true`)
  await irA(win, 'Tres')
  await expect.poll(() => llego(app, 'tres'), { timeout: 20_000 }).toEqual(['mostrar'])
  // Lo que cuesta no escucharlo: sigue dibujando escondido.
  expect(await porSegundo(app, win, 'viejo')).toBeGreaterThan(5)
  await irA(win, 'Viejo')
  await win.waitForTimeout(800)
  expect(await llego(app, 'viejo')).toEqual(['mostrar'])
  expect(await enLaVista(app, 'viejo', `document.getElementById('nota').value`)).toBe('mío')
  await expect(win.locator('.error-plugin')).toHaveCount(0)

  // Su código cambia con la sección oculta: carga lo nuevo y queda quieto hasta que se ve.
  await expect.poll(() => llego(app, 'tres')).toEqual(['mostrar', 'ocultar'])
  await writeFile(join(raiz, 'Alfa', '.iridium', 'plugins', 'tres', 'plugin.js'), cuadros(true, 'Nuevo'))
  await expect
    .poll(() => enLaVista(app, 'tres', `document.querySelector('h3')?.textContent`), { timeout: 20_000 })
    .toBe('Nuevo')
  await expect.poll(() => llego(app, 'tres')).toEqual(['mostrar', 'ocultar'])
  expect(await porSegundo(app, win, 'tres')).toBe(0)
  await irA(win, 'Tres')
  await expect.poll(() => llego(app, 'tres')).toEqual(['mostrar', 'ocultar', 'vuelve'])
  // El tiempo de carga (5 s) de una página que ya se cerró no aparece como un error.
  await win.waitForTimeout(6000)
  await expect(win.locator('.error-plugin')).toHaveCount(0)
  expect(await porSegundo(app, win, 'tres')).toBeGreaterThan(5)
})
