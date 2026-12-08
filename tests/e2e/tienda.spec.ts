// T-182 con la app abierta y la Tienda de muestra (`IRIDIUM_TIENDA_MUESTRA`, `modulos/tienda/ux.md` › TI-H1): el
// ícono Tienda y Ctrl+5 (sin catálogo no aparecen), la lista con la última publicada primero y «Instalada», la ficha
// con su versión, la tira de capturas y la ampliada con ← → y Esc, una app sin versiones, sin internet lo recordado, e
// Instalar (D-312) hasta «Instalada» con Abrir, en la ficha y con el aviso si te fuiste.
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, type Page, test } from '@playwright/test'
import { armarCarpetaClaude } from '../muestras/carpeta-claude'
import { armarTiendaMuestra } from '../muestras/tienda'

let base: string
let raiz: string
let datos: string
let muestra: string
let local: string
let abierta: ElectronApplication | null = null

const ficha = JSON.stringify({
  version: 1,
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
  icono: null,
  archivado: false,
  reemplazadoPor: null,
})

async function abrir(conTienda = true): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_CLAUDE: join(base, '.claude'),
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_LOCALAPPDATA: local,
    ...(conTienda ? { IRIDIUM_TIENDA_MUESTRA: muestra } : {}),
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  delete env.IRIDIUM_TIENDA
  const app = await electron.launch({ args: ['.'], env })
  abierta = app
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-tienda-'))
  raiz = join(base, 'PROYECTOS')
  datos = join(base, 'datos')
  muestra = join(base, 'muestra')
  local = join(base, 'local')
  const iridium = join(raiz, '.iridium')
  await armarCarpetaClaude(join(base, '.claude'), join(iridium, 'Skills'), join(base, 'afuera'))
  await mkdir(join(raiz, 'Alfa'), { recursive: true })
  await writeFile(join(raiz, 'Alfa', '.proyecto.json'), ficha)
  await armarTiendaMuestra(muestra)
  await mkdir(join(local, 'Programs', 'Alfa'), { recursive: true })
  await writeFile(join(local, 'Programs', 'Alfa', 'Alfa.exe'), '')
  await mkdir(datos, { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})

test.afterEach(async () => {
  await abierta?.close().catch(() => {})
  abierta = null
  await rm(base, { recursive: true, force: true, maxRetries: 5 }).catch(() => {})
})

const barra = (win: Page) => win.getByRole('navigation', { name: 'Secciones' })

/** Ctrl+5, cuando la barra ya sabe que hay Tienda. */
async function irATienda(win: Page) {
  await expect(barra(win).getByRole('button', { name: /^Tienda/ })).toBeVisible()
  await win.keyboard.press('Control+5')
}

test('sin catálogo, la Tienda no aparece ni se abre con Ctrl+5', async () => {
  const { win } = await abrir(false)
  await expect(barra(win).getByRole('button', { name: /^Proyectos/ })).toBeVisible()
  await expect(barra(win).getByRole('button', { name: /^Biblioteca/ })).toBeVisible()
  await expect(barra(win).getByRole('button', { name: /^Tienda/ })).toHaveCount(0)
  await win.keyboard.press('Control+5')
  await expect(win.getByRole('region', { name: 'Tienda' })).toHaveCount(0)
})

test('la lista, la ficha con su versión y las capturas, y una app sin versiones', async () => {
  const { win } = await abrir()
  await irATienda(win)
  const tienda = win.getByRole('region', { name: 'Tienda' })
  await expect(tienda.getByRole('heading', { name: /Tienda/ })).toContainText('2')
  const filas = tienda.locator('.fila[data-app]')
  await expect(filas).toHaveCount(2)
  // La última publicada primero: Beta (5 dic) antes que Alfa (2 dic).
  await expect(filas.nth(0)).toContainText('Beta')
  await expect(filas.nth(1)).toContainText('Alfa')
  await expect(filas.nth(1)).toContainText('Instalada')
  await expect(filas.nth(1).locator('.icono-app img')).toBeVisible()
  await expect(filas.nth(0).locator('.icono-app')).toHaveText('B')
  await win.screenshot({ path: 'test-results/tienda-lista.png' })

  await filas.nth(1).click()
  const alfa = win.getByRole('region', { name: 'Alfa en la Tienda' })
  await expect(alfa.getByRole('heading', { name: 'Alfa' })).toBeVisible()
  await expect(alfa.locator('.version')).toHaveText(
    /^Versión 1\.3\.0 · 2 de diciembre( de 2026)? · 84 MB · la publica muestra$/,
  )
  await expect(alfa.getByText('Instalada', { exact: true })).toBeVisible()
  await expect(alfa.getByText('Ahora agrupa por lugar aunque la foto no tenga fecha.')).toBeVisible()
  await expect(alfa.getByText('No está firmada')).toBeVisible()
  const capturas = alfa.locator('.tira-capturas .captura')
  await expect(capturas).toHaveCount(3)
  await expect(capturas.locator('img')).toHaveCount(3)
  await win.screenshot({ path: 'test-results/tienda-ficha.png' })

  // La ampliada: ← → pasan, Esc la cierra sin salir de la ficha.
  await capturas.nth(0).click()
  const grande = win.getByRole('dialog', { name: /Captura 1 de 3 de Alfa/ })
  await expect(grande).toBeVisible()
  await expect(grande.locator('img')).toBeVisible()
  await win.keyboard.press('ArrowRight')
  await expect(win.getByRole('dialog', { name: /Captura 2 de 3 de Alfa/ })).toBeVisible()
  await win.screenshot({ path: 'test-results/tienda-captura.png' })
  await win.keyboard.press('Escape')
  await expect(win.getByRole('dialog')).toHaveCount(0)
  await expect(alfa).toBeVisible()

  // Esc vuelve a la lista con el foco en la app que se cerró.
  await win.keyboard.press('Escape')
  await expect(tienda.locator('.fila[data-app="alfa"]')).toBeFocused()

  await tienda.locator('.fila[data-app="beta"]').click()
  const beta = win.getByRole('region', { name: 'Beta en la Tienda' })
  await expect(beta.getByText('No se encontró la última versión de Beta')).toBeVisible()
  await expect(beta.locator('.version')).toHaveText('la publica muestra')
  await expect(beta.locator('.tira-capturas')).toHaveCount(0)
  await beta.getByRole('button', { name: 'Tienda' }).click()
  await expect(tienda).toBeVisible()
})

test('sin internet, lo último que viste, y lo dice', async () => {
  const { win } = await abrir()
  await irATienda(win)
  const tienda = win.getByRole('region', { name: 'Tienda' })
  await expect(tienda.locator('.fila[data-app]')).toHaveCount(2)
  await writeFile(join(muestra, 'sin-internet'), '')
  await barra(win)
    .getByRole('button', { name: /^Proyectos/ })
    .click()
  await barra(win)
    .getByRole('button', { name: /^Tienda/ })
    .click()
  await expect(tienda.locator('.fila[data-app]')).toHaveCount(2)
  await expect(tienda.getByRole('status')).toHaveText(/^Sin internet: lo que viste el \d+ de \p{L}+/u)
  await win.screenshot({ path: 'test-results/tienda-sin-internet.png' })
})

test('sin internet y sin nada visto, el aviso con Reintentar', async () => {
  await writeFile(join(muestra, 'sin-internet'), '')
  const { win } = await abrir()
  await irATienda(win)
  const tienda = win.getByRole('region', { name: 'Tienda' })
  await expect(tienda.getByRole('alert')).toContainText('No se pudo ver la Tienda: sin internet')
  await rm(join(muestra, 'sin-internet'))
  await tienda.getByRole('button', { name: 'Reintentar' }).click()
  await expect(tienda.locator('.fila[data-app]')).toHaveCount(2)
})

test('Instalar: en qué va, Instalada y Abrir', async () => {
  const exe = join(local, 'Programs', 'Alfa', 'Alfa.exe')
  await rm(exe)
  const { win } = await abrir()
  await irATienda(win)
  const tienda = win.getByRole('region', { name: 'Tienda' })
  await expect(tienda.locator('.fila[data-app="alfa"]')).not.toContainText('Instalada')
  await tienda.locator('.fila[data-app="alfa"]').click()
  const alfa = win.getByRole('region', { name: 'Alfa en la Tienda' })
  const instalar = alfa.getByRole('button', { name: 'Instalar' })
  await expect(instalar).toBeVisible()
  await win.screenshot({ path: 'test-results/tienda-instalar.png' })
  await instalar.click()
  // El instalador de muestra tarda un poco en «correr»: se ve Instalando… en lugar del botón.
  await expect(alfa.locator('.progreso')).toHaveText('Instalando…')
  await expect(instalar).toHaveCount(0)
  await win.screenshot({ path: 'test-results/tienda-instalando.png' })
  await expect(alfa.getByText('Instalada', { exact: true })).toBeVisible()
  const abrirApp = alfa.getByRole('button', { name: 'Abrir' })
  await expect(abrirApp).toBeFocused()
  expect(existsSync(exe)).toBe(true)
  await win.screenshot({ path: 'test-results/tienda-instalada.png' })
  await abrirApp.click()
  await expect.poll(() => readFile(join(muestra, 'abierta.txt'), 'utf8').catch(() => '')).toBe(exe)
  // Mirando la ficha, no hace falta el aviso; en la lista, Alfa ya dice Instalada.
  await expect(win.getByRole('region', { name: 'Avisos de las sesiones' })).toHaveCount(0)
  await win.keyboard.press('Escape')
  await expect(tienda.locator('.fila[data-app="alfa"]')).toContainText('Instalada')
})

test('Instalar sigue si te vas de la ficha, y avisa al terminar', async () => {
  await rm(join(local, 'Programs', 'Alfa', 'Alfa.exe'))
  const { win } = await abrir()
  await irATienda(win)
  const tienda = win.getByRole('region', { name: 'Tienda' })
  await tienda.locator('.fila[data-app="alfa"]').click()
  const alfa = win.getByRole('region', { name: 'Alfa en la Tienda' })
  await alfa.getByRole('button', { name: 'Instalar' }).click()
  await alfa.getByRole('button', { name: 'Tienda' }).click()
  const aviso = win.getByRole('region', { name: 'Avisos de las sesiones' })
  await expect(aviso).toContainText('Alfa quedó instalada')
  await win.screenshot({ path: 'test-results/tienda-aviso-instalada.png' })
  await aviso.getByRole('button', { name: 'Abrir' }).click()
  await expect(aviso).toHaveCount(0)
  await expect
    .poll(() => readFile(join(muestra, 'abierta.txt'), 'utf8').catch(() => ''))
    .toBe(join(local, 'Programs', 'Alfa', 'Alfa.exe'))
})
