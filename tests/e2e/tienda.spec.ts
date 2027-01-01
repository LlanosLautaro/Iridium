// T-182 con la app abierta y la Tienda de muestra (`IRIDIUM_TIENDA_MUESTRA`, `modulos/tienda/ux.md` › TI-H1): el
// ícono Tienda y Ctrl+5 (sin catálogo no aparecen), la lista con la última publicada primero y «Instalada», la ficha
// con su versión, la tira de capturas y la ampliada con ← → y Esc, una app sin versiones, sin internet lo recordado, e
// Instalar (D-312) hasta «Instalada» con Abrir, en la ficha y con el aviso si te fuiste; «La armas en esta PC», y
// Publicar y Sacar desde Ajustes › Este proyecto con la vista previa y el repaso (el catálogo, un repo de git local).
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import { armarCarpetaClaude } from '../muestras/carpeta-claude'
import {
  armarGamma,
  armarTiendaMuestra,
  catalogoConGit,
  deltaPublica,
  disenoDeGamma,
  iridiumParaElCelular,
  zetaParaElCelular,
} from '../muestras/tienda'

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

async function abrir(
  conTienda = true,
  mas: Record<string, string> = {},
): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_CLAUDE: join(base, '.claude'),
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_LOCALAPPDATA: local,
    ...(conTienda ? { IRIDIUM_TIENDA_MUESTRA: muestra } : {}),
    ...mas,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  // Sin la muestra, tampoco el catálogo de `package.json`.
  if (conTienda) delete env.IRIDIUM_TIENDA
  else env.IRIDIUM_TIENDA = 'no'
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
  await cerrarAbiertas()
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
  const grande = win.getByRole('dialog', { name: 'Captura de Alfa, 1 de 3' })
  await expect(grande).toBeVisible()
  await expect(grande.locator('img')).toBeVisible()
  await win.keyboard.press('ArrowRight')
  await expect(win.getByRole('dialog', { name: 'Captura de Alfa, 2 de 3' })).toBeVisible()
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

/** Lo que deja el script de armar de una app de Android en `.iridium/apk/` (`recetas/apk-al-celular.md`). */
async function dejarApk(proyecto: string, version: string) {
  const carpeta = join(raiz, proyecto, '.iridium', 'apk')
  await mkdir(carpeta, { recursive: true })
  const archivo = `${proyecto}-${version}.apk`
  await writeFile(join(carpeta, archivo), Buffer.alloc(3 * 1024 * 1024, 7))
  await writeFile(
    join(carpeta, 'apk.json'),
    JSON.stringify({ paquete: `ar.${proyecto.toLowerCase()}.app`, version, codigo: 102, archivo }),
  )
}

test('Android: las apps de Android de tus proyectos, archivadas, también sin internet (T-252)', async () => {
  await mkdir(join(raiz, 'Gamma'), { recursive: true })
  await writeFile(join(raiz, 'Gamma', '.proyecto.json'), ficha)
  await dejarApk('Gamma', '0.1.2')
  await writeFile(join(muestra, 'sin-internet'), '')
  const { win } = await abrir()
  await irATienda(win)
  const tienda = win.getByRole('region', { name: 'Tienda' })
  // Sin internet el catálogo no se ve, pero lo de Android está en esta PC.
  await expect(tienda.getByRole('alert')).toContainText('sin internet')
  const android = tienda.getByRole('region', { name: 'Android' })
  await expect(android.getByRole('heading', { name: /Android/ })).toContainText('1')
  const fila = android.locator('.fila[data-android]')
  await expect(fila).toHaveCount(1)
  await expect(fila).toContainText('Gamma')
  await expect(fila).toContainText('Versión 0.1.2 · 3 MB · se instala desde el celular, en Apps')
  await expect(fila).toContainText('Archivada')

  // Con el catálogo de vuelta, Android va debajo de las apps de la Tienda.
  await rm(join(muestra, 'sin-internet'))
  await tienda.getByRole('button', { name: 'Reintentar' }).click()
  await expect(tienda.locator('.fila[data-app]')).toHaveCount(2)
  await expect(tienda.getByRole('heading', { name: /^Tienda/ })).toContainText('3')
  await expect(android.locator('.fila[data-android]')).toHaveCount(1)
  await win.screenshot({ path: 'test-results/tienda-android.png' })

  // Un clic abre el proyecto que la arma.
  await android.locator('.fila[data-android]').click()
  await expect(win.getByRole('region', { name: 'Tienda' })).toHaveCount(0)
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

test('«La armas en esta PC»: en la lista y en la ficha, sin Instalar', async () => {
  await mkdir(join(local, 'Alfa-versiones'), { recursive: true })
  const { win } = await abrir()
  await irATienda(win)
  const tienda = win.getByRole('region', { name: 'Tienda' })
  await expect(tienda.locator('.fila[data-app="alfa"]')).toContainText('La armas en esta PC')
  await tienda.locator('.fila[data-app="alfa"]').click()
  const alfa = win.getByRole('region', { name: 'Alfa en la Tienda' })
  await expect(alfa.locator('.version')).toContainText('Versión 1.3.0')
  await expect(alfa.getByText('La armas en esta PC')).toBeVisible()
  await expect(alfa.getByRole('button', { name: 'Instalar' })).toHaveCount(0)
  await expect(alfa.getByRole('button', { name: 'Abrir' })).toHaveCount(0)
})

/** Ajustes › Este proyecto en Gamma. */
async function ajustesDeGamma(win: Page) {
  await win.locator('.tarjeta', { hasText: 'Gamma' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Ajustes' })
    .click()
  return win.getByRole('dialog', { name: 'Este proyecto' })
}

test('Hacer pública una app de escritorio: la vista previa, el repaso limpio, Hacer pública y Volver a privada (T-237)', async () => {
  await catalogoConGit(muestra)
  await armarGamma(raiz, local, 'terceros')
  const { win } = await abrir()
  const ajustes = await ajustesDeGamma(win)
  await expect(ajustes.getByText('Privada: Gamma 2.0.0 está solo en esta PC y tu celular')).toBeVisible()
  await ajustes.getByRole('button', { name: 'Hacer pública' }).click()
  const ventana = win.getByRole('dialog', { name: 'Hacer pública Gamma' })
  await expect(ventana.getByLabel('Nombre')).toHaveValue('Gamma')
  await expect(ventana.getByLabel('Nombre')).toBeFocused()
  const vista = ventana.locator('.asi-se-ve')
  await expect(vista.locator('.version')).toHaveText('Versión 2.0.0 · 1 KB · la publica muestra')
  // El repaso: la ficha y el instalador limpios, lo de terceros solo avisa (plegado), las capturas sin nada.
  const repaso = ventana.getByRole('region', { name: 'Repaso de privacidad' })
  await expect(repaso.locator('[data-linea="instalador"]')).toContainText('sin nada')
  await expect(repaso.locator('[data-linea="terceros"]')).toContainText('avisa · la carpeta de otro usuario')
  await expect(repaso.locator('[data-linea="ficha"]')).toContainText('sin nada')
  await expect(repaso.locator('[data-linea="capturas"]')).toContainText('sin capturas')
  // Lo escrito se ve en la ficha de la derecha mientras se escribe.
  await ventana.getByLabel('Qué cambió').fill('Primera versión en la tienda.')
  await expect(vista.getByText('Primera versión en la tienda.')).toBeVisible()
  await expect(ventana.getByText('Se crea el repo público iridium-tienda-apps en tu GitHub')).toBeVisible()
  const publicar = ventana.getByRole('button', { name: 'Hacer pública', exact: true })
  await expect(publicar).toBeEnabled()
  await win.screenshot({ path: 'test-results/tienda-publicar.png' })
  await publicar.click()
  await expect(ventana).toHaveCount(0)
  await expect(win.getByRole('region', { name: 'Avisos de las sesiones' })).toContainText('Gamma es pública')
  await expect(ajustes.getByText(/^Pública desde el \d+ de \p{L}+.* · versión 2\.0\.0$/u)).toBeVisible()
  // Arriba: el instalador que armó esta PC y su latest.yml, en la versión de la app.
  const subidos = join(muestra, 'versiones', 'muestra', 'iridium-tienda-apps', 'gamma')
  expect(existsSync(join(subidos, 'Gamma-Setup-2.0.0.exe'))).toBe(true)
  expect(existsSync(join(subidos, 'latest.yml'))).toBe(true)
  const ficha = JSON.parse(await readFile(join(muestra, 'catalogo', 'apps', 'gamma', 'ficha.json'), 'utf8'))
  expect(ficha).toMatchObject({
    version: 2,
    id: 'gamma',
    nombre: 'Gamma',
    escritorio: { instalada: { carpeta: 'gamma', exe: 'Gamma.exe' } },
    ultima: { escritorio: '2.0.0' },
    cambios: 'Primera versión en la tienda.',
    publica: 'muestra',
  })
  await win.screenshot({ path: 'test-results/tienda-publicada.png' })

  // Volver a privada, con su confirmación.
  await ajustes.getByRole('button', { name: 'Volver a privada' }).click()
  const cuadro = win.getByRole('alertdialog', { name: '¿Volver Gamma a privada?' })
  await expect(cuadro.getByRole('button', { name: 'Cancelar' })).toBeFocused()
  await win.screenshot({ path: 'test-results/tienda-sacar.png' })
  await cuadro.getByRole('button', { name: 'Volver a privada', exact: true }).click()
  await expect(cuadro).toHaveCount(0)
  await expect(ajustes.getByRole('button', { name: 'Hacer pública' })).toBeVisible()
  expect(existsSync(join(muestra, 'catalogo', 'apps', 'gamma'))).toBe(false)
  expect(existsSync(subidos)).toBe(false)
})

test('Hacer pública con un repaso que frena: sin Hacer pública, con Pedir a la IA que lo saque', async () => {
  await catalogoConGit(muestra)
  await armarGamma(raiz, local, 'frena')
  const { win } = await abrir()
  const ajustes = await ajustesDeGamma(win)
  await ajustes.getByRole('button', { name: 'Hacer pública' }).click()
  const ventana = win.getByRole('dialog', { name: 'Hacer pública Gamma' })
  const repaso = ventana.getByRole('region', { name: 'Repaso de privacidad' })
  await expect(repaso.locator('[data-linea="instalador"]')).toContainText(
    'frena · la carpeta de tu usuario · 3 veces · resources/app.asar/out/main/index.js',
  )
  await expect(ventana.getByRole('button', { name: 'Hacer pública', exact: true })).toBeDisabled()
  await expect(
    ventana.getByText('Algo frena: hace falta sacarlo y armar una versión nueva de la app'),
  ).toBeVisible()
  await win.screenshot({ path: 'test-results/tienda-publicar-frena.png' })
  await ventana.getByRole('button', { name: 'Pedir a la IA que lo saque' }).click()
  await expect(ventana.getByText('Quedó citado en la conversación del proyecto.')).toBeVisible()
  // Esc cierra la ventana y deja Ajustes.
  await win.keyboard.press('Escape')
  await expect(ventana).toHaveCount(0)
  await expect(ajustes).toBeVisible()
  expect(existsSync(join(muestra, 'catalogo', 'apps', 'gamma'))).toBe(false)
})

test('la Tienda vacía: al dueño le dice dónde se publica la primera', async () => {
  // Un catálogo que todavía no existe se ve como la Tienda vacía; la cuenta de la muestra es la dueña.
  await rm(join(muestra, 'catalogo'), { recursive: true, force: true })
  await mkdir(join(muestra, 'catalogo'), { recursive: true })
  const { win } = await abrir()
  await irATienda(win)
  const tienda = win.getByRole('region', { name: 'Tienda' })
  await expect(tienda.getByText('Acá van las apps hechas con Iridium. Todavía no hay ninguna.')).toBeVisible()
  await expect(
    tienda.getByText('Publica una desde un proyecto: Ajustes › Este proyecto › En la tienda.'),
  ).toBeVisible()
  await win.screenshot({ path: 'test-results/tienda-vacia-dueno.png' })
})

test('una captura desde una maqueta de Diseño, y Poner al día desde el … de la ficha', async () => {
  await catalogoConGit(muestra)
  const gamma = await armarGamma(raiz, local, 'limpio')
  await disenoDeGamma(gamma)
  const { win } = await abrir()
  const ajustes = await ajustesDeGamma(win)
  await ajustes.getByRole('button', { name: 'Hacer pública' }).click()
  const ventana = win.getByRole('dialog', { name: 'Hacer pública Gamma' })
  await expect(ventana.locator('[data-linea="instalador"]')).toContainText('sin nada')
  // + Agregar: desde un archivo o desde una de las maquetas del índice (la que no tiene archivo no está).
  await ventana.getByRole('button', { name: 'Agregar' }).click()
  const menu = ventana.getByRole('menu')
  await expect(menu.getByRole('menuitem', { name: 'Desde un archivo…' })).toBeVisible()
  await expect(menu.getByText('Desde una maqueta de Diseño')).toBeVisible()
  await expect(menu.getByRole('menuitem', { name: /La lista/ })).toBeVisible()
  await expect(menu.getByRole('menuitem', { name: /El ajuste/ })).toHaveCount(0)
  await win.waitForTimeout(300) // que termine de aparecer, para la captura
  await win.screenshot({ path: 'test-results/tienda-captura-de-maqueta-menu.png' })
  await menu.getByRole('menuitem', { name: /La lista/ }).click()
  // La captura llega a la tira chica, al tamaño de la maqueta, y el repaso de las capturas vuelve a correr.
  const captura = ventana.locator('.tira-capturas.chica img')
  await expect(captura).toHaveCount(1, { timeout: 20_000 })
  expect(await captura.evaluate((i: HTMLImageElement) => [i.naturalWidth, i.naturalHeight])).toEqual([
    1440, 900,
  ])
  await expect(ventana.locator('.asi-se-ve .tira-capturas img')).toHaveCount(1)
  // Se agranda en el visor, encima de la ventana; Esc cierra solo el visor (T-402).
  const enLaVista = ventana.locator('.asi-se-ve .tira-capturas img')
  await enLaVista.click()
  const visor = win.locator('.visor')
  await expect(visor.locator('img')).toBeVisible()
  await win.keyboard.press('Tab')
  await expect(visor.getByRole('button', { name: 'Acercar' })).toBeFocused()
  await win.waitForTimeout(300)
  await win.screenshot({ path: 'test-results/t402-publicar.png' })
  await win.keyboard.press('Escape')
  await expect(visor).toHaveCount(0)
  await expect(ventana).toBeVisible()
  await expect(enLaVista).toBeFocused()
  await expect(ventana.locator('[data-linea="capturas"]')).not.toContainText('sin capturas', {
    timeout: 30_000,
  })
  await win.screenshot({ path: 'test-results/tienda-captura-de-maqueta.png' })
  const publicar = ventana.getByRole('button', { name: 'Hacer pública', exact: true })
  await expect(publicar).toBeEnabled({ timeout: 30_000 })
  await publicar.click()
  await expect(ventana).toHaveCount(0)
  expect(existsSync(join(muestra, 'catalogo', 'apps', 'gamma', 'captura-1.png'))).toBe(true)

  // Desde la Tienda: el … de la ficha de Gamma lleva a la vista previa en su proyecto.
  await ajustes.getByRole('button', { name: 'Cerrar' }).click()
  await expect(ajustes).toHaveCount(0)
  await win.getByRole('button', { name: 'Inicio' }).first().click()
  await irATienda(win)
  const tienda = win.getByRole('region', { name: 'Tienda' })
  await tienda.locator('.fila[data-app="gamma"]').click()
  const ficha = win.getByRole('region', { name: 'Gamma en la Tienda' })
  await ficha.getByRole('button', { name: 'Más' }).click()
  await win.waitForTimeout(300)
  await win.screenshot({ path: 'test-results/tienda-poner-al-dia-menu.png' })
  await ficha.getByRole('button', { name: 'Poner al día' }).click()
  const otraVez = win.getByRole('dialog', { name: 'Poner al día Gamma en la tienda' })
  await expect(otraVez).toBeVisible()
  await expect(otraVez.locator('.tira-capturas.chica img')).toHaveCount(1)
  await expect(win.getByRole('dialog', { name: 'Este proyecto' })).toBeVisible()
})

test('Hacer pública una app de Android, verla en la Tienda para el celular y volverla a privada (T-237, T-257)', async () => {
  await catalogoConGit(muestra)
  await mkdir(join(raiz, 'Epsilon'), { recursive: true })
  await writeFile(join(raiz, 'Epsilon', '.proyecto.json'), ficha)
  await dejarApk('Epsilon', '0.1.2')
  const { win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Epsilon' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Ajustes' })
    .click()
  const ajustes = win.getByRole('dialog', { name: 'Este proyecto' })
  await expect(ajustes.getByText('Privada: Epsilon 0.1.2 está solo en esta PC y tu celular')).toBeVisible()
  await ajustes.getByRole('button', { name: 'Hacer pública' }).click()

  const ventana = win.getByRole('dialog', { name: 'Hacer pública Epsilon' })
  const vista = ventana.locator('.asi-se-ve')
  await expect(vista.locator('.version')).toHaveText('Versión 0.1.2 · 3 MB · la publica muestra')
  await expect(vista.getByText('Se instala desde el celular')).toBeVisible()
  await expect(vista.getByText('No está firmada')).toHaveCount(0)
  const repaso = ventana.getByRole('region', { name: 'Repaso de privacidad' })
  await expect(repaso.locator('[data-linea="instalador"]')).toContainText('El APK 0.1.2')
  await expect(repaso.locator('[data-linea="instalador"]')).toContainText('sin nada')
  await expect(ventana.getByText('Se crea el repo público iridium-tienda-apps en tu GitHub')).toBeVisible()
  await win.screenshot({ path: 'test-results/tienda-hacer-publica.png' })
  await ventana.getByRole('button', { name: 'Hacer pública', exact: true }).click()
  await expect(ventana).toHaveCount(0)
  await expect(win.getByRole('region', { name: 'Avisos de las sesiones' })).toContainText(
    'Epsilon es pública',
  )
  await expect(ajustes.getByText(/^Pública desde el \d+ de \p{L}+.* · versión 0\.1\.2$/u)).toBeVisible()
  // Arriba: el APK y su android.json en la versión de la app; la ficha 2 en el catálogo.
  const subidos = join(muestra, 'versiones', 'muestra', 'iridium-tienda-apps', 'epsilon')
  expect(existsSync(join(subidos, 'Epsilon-0.1.2.apk'))).toBe(true)
  expect(existsSync(join(subidos, 'android.json'))).toBe(true)
  const fichaArriba = JSON.parse(
    await readFile(join(muestra, 'catalogo', 'apps', 'epsilon', 'ficha.json'), 'utf8'),
  )
  expect(fichaArriba).toMatchObject({
    version: 2,
    android: { paquete: 'ar.epsilon.app' },
    ultima: { android: '0.1.2' },
  })
  await win.screenshot({ path: 'test-results/tienda-publica-android.png' })

  // En la Tienda: para el celular, sin Instalar.
  await ajustes.getByRole('button', { name: 'Cerrar' }).click()
  await expect(ajustes).toHaveCount(0)
  await win.keyboard.press('Control+5')
  const tienda = win.getByRole('region', { name: 'Tienda' })
  const fila = tienda.locator('.fila[data-app]', { hasText: 'Epsilon' })
  await expect(fila).toContainText('Para el celular')
  await fila.click()
  const enFicha = win.getByRole('region', { name: 'Epsilon en la Tienda' })
  await expect(enFicha.getByText('Se instala desde el celular')).toBeVisible()
  await expect(enFicha.getByText(/^Versión 0\.1\.2 · 3 MB · la publica muestra$/)).toBeVisible()
  await expect(enFicha.getByRole('button', { name: 'Instalar' })).toHaveCount(0)
  // El aviso de Windows es del instalador de escritorio: una app del celular no lo lleva.
  await expect(enFicha.getByText('No está firmada')).toHaveCount(0)
  await win.screenshot({ path: 'test-results/tienda-ficha-android.png' })

  // Poner al día desde el … de la ficha encuentra el proyecto por su id de Android y abre su vista previa.
  await enFicha.getByRole('button', { name: 'Más' }).click()
  await win.getByRole('button', { name: 'Poner al día' }).click()
  const alDia = win.getByRole('dialog', { name: 'Poner al día Epsilon en la tienda' })
  await expect(alDia).toBeVisible()
  await alDia.getByRole('button', { name: 'Cancelar' }).click()

  // Volver a privada, con su confirmación.
  await ajustes.getByRole('button', { name: 'Volver a privada' }).click()
  const cuadro = win.getByRole('alertdialog', { name: '¿Volver Epsilon a privada?' })
  await expect(cuadro.getByRole('button', { name: 'Cancelar' })).toBeFocused()
  await cuadro.getByRole('button', { name: 'Volver a privada', exact: true }).click()
  await expect(cuadro).toHaveCount(0)
  await expect(ajustes.getByRole('button', { name: 'Hacer pública' })).toBeVisible()
  expect(existsSync(subidos)).toBe(false)
  expect(existsSync(join(muestra, 'catalogo', 'apps', 'epsilon'))).toBe(false)
})

test('en otra PC: Instalar una app pública de escritorio y Actualizarla cuando sale una nueva (T-237)', async () => {
  await deltaPublica(muestra, '1.0.0')
  const { win } = await abrir()
  await irATienda(win)
  const tienda = win.getByRole('region', { name: 'Tienda' })
  await tienda.locator('.fila[data-app="delta"]').click()
  const ficha = win.getByRole('region', { name: 'Delta en la Tienda' })
  await expect(
    ficha.getByText(/^Versión 1\.0\.0 · 14 de diciembre( de 2026)? · \d+ KB · la publica otra$/),
  ).toBeVisible()
  await ficha.getByRole('button', { name: 'Instalar' }).click()
  await expect(ficha.getByRole('button', { name: 'Abrir' })).toBeVisible({ timeout: 20_000 })
  await expect(ficha.getByText('Instalada', { exact: true })).toBeVisible()
  expect(await readFile(join(local, 'Programs', 'delta', 'Delta.exe'), 'utf8')).toBe('1.0.0')

  // Sale la 1.1.0: la lista dice Versión nueva y la ficha, Actualizar.
  await deltaPublica(muestra, '1.1.0')
  await ficha.getByRole('button', { name: 'Tienda' }).click()
  await win.getByRole('button', { name: 'Inicio' }).first().click()
  await irATienda(win)
  const fila = tienda.locator('.fila[data-app="delta"]')
  await expect(fila).toContainText('Versión nueva')
  await win.screenshot({ path: 'test-results/tienda-version-nueva.png' })
  await fila.click()
  await expect(ficha.getByText('Tienes la 1.0.0')).toBeVisible()
  await win.screenshot({ path: 'test-results/tienda-actualizar.png' })
  await ficha.getByRole('button', { name: 'Actualizar' }).click()
  await expect(ficha.getByText('Instalada', { exact: true })).toBeVisible({ timeout: 20_000 })
  await expect(ficha.getByRole('button', { name: 'Actualizar' })).toHaveCount(0)
  expect(await readFile(join(local, 'Programs', 'delta', 'Delta.exe'), 'utf8')).toBe('1.1.0')
})

test('en otra PC: Mandar al celular una app de Android, verla en Apps y Dejar de mandar (T-237)', async () => {
  const PUERTO = 47393
  const apk = await zetaParaElCelular(muestra, '0.3.0')
  const { win } = await abrir(true, { IRIDIUM_RED: 'falso', IRIDIUM_CELULAR_PUERTO: String(PUERTO) })
  await irATienda(win)
  const tienda = win.getByRole('region', { name: 'Tienda' })
  await tienda.locator('.fila[data-app="zeta"]').click()
  const ficha = win.getByRole('region', { name: 'Zeta en la Tienda' })
  // Sin celular emparejado, dice dónde se empareja.
  await expect(
    ficha.getByText('Se instala desde el celular: empareja el tuyo en Ajustes › Celular'),
  ).toBeVisible()
  await expect(ficha.getByRole('button', { name: 'Mandar al celular' })).toHaveCount(0)
  await win.screenshot({ path: 'test-results/tienda-mandar-sin-celular.png' })

  // Un celular de mentira se empareja con el código de Ajustes › Celular.
  await win.keyboard.press('Control+,')
  const ajustes = win.getByRole('dialog', { name: 'Celular' })
  await win.getByRole('dialog').getByRole('button', { name: 'Celular' }).click()
  await ajustes.getByRole('button', { name: 'Emparejar un celular' }).click()
  const codigo = await ajustes.locator('[data-codigo]').getAttribute('data-codigo')
  const delCelular = (ruta: string, o: RequestInit = {}) => fetch(`http://127.0.0.1:${PUERTO}${ruta}`, o)
  const emparejado = await delCelular('/api/emparejar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ codigo, nombre: 'Pixel de prueba' }),
  })
  expect(emparejado.status).toBe(200)
  const { clave } = (await emparejado.json()) as { clave: string }
  const conClave = { headers: { Authorization: `Bearer ${clave}` } }
  await expect(ajustes.getByText('Tu celular')).toBeVisible()
  await ajustes.getByRole('button', { name: 'Cerrar' }).click()
  await expect(ajustes).toHaveCount(0)

  // De vuelta en la ficha: Mandar al celular.
  await ficha.getByRole('button', { name: 'Tienda' }).click()
  await tienda.locator('.fila[data-app="zeta"]').click()
  await ficha.getByRole('button', { name: 'Mandar al celular' }).click()
  await expect(ficha.getByText('En Apps del celular · 0.3.0')).toBeVisible({ timeout: 20_000 })
  await expect(ficha.getByText('Se instala desde el celular')).toHaveCount(0)
  await win.screenshot({ path: 'test-results/tienda-mandada.png' })

  // El celular la ve en Apps y baja el APK entero, el mismo que se publicó.
  const { apps } = (await (await delCelular('/api/apps', conClave)).json()) as {
    apps: { id: string; nombre: string; version: string; sha256: string }[]
  }
  const zeta = apps.find((a) => a.nombre === 'Zeta')
  expect(zeta?.version).toBe('0.3.0')
  const bajado = await delCelular(`/api/apps/${zeta?.id}/apk`, conClave)
  expect(bajado.status).toBe(200)
  expect(Buffer.from(await bajado.arrayBuffer()).equals(apk)).toBe(true)

  // Al volver a abrir la ficha sigue mandada; Dejar de mandar la saca de Apps.
  await ficha.getByRole('button', { name: 'Tienda' }).click()
  await tienda.locator('.fila[data-app="zeta"]').click()
  await expect(ficha.getByText('En Apps del celular · 0.3.0')).toBeVisible()
  await ficha.getByRole('button', { name: 'Dejar de mandar' }).click()
  await expect(ficha.getByRole('button', { name: 'Mandar al celular' })).toBeVisible()
  const despues = (await (await delCelular('/api/apps', conClave)).json()) as { apps: { nombre: string }[] }
  expect(despues.apps.some((a) => a.nombre === 'Zeta')).toBe(false)
})

test('en otra PC: bajar la app de Iridium a un celular sin la app, con el QR de su ficha (T-282)', async () => {
  const PUERTO = 47394
  const apk = await iridiumParaElCelular(muestra, '0.16.0')
  const { win } = await abrir(true, { IRIDIUM_RED: 'falso', IRIDIUM_CELULAR_PUERTO: String(PUERTO) })
  await irATienda(win)
  const tienda = win.getByRole('region', { name: 'Tienda' })
  await tienda.locator('.fila[data-app="iridium"]').click()
  const ficha = win.getByRole('region', { name: 'Iridium en la Tienda' })
  // La de Iridium no se manda (se pone al día por su lado): sin celular, se baja con un QR.
  await expect(ficha.getByRole('button', { name: 'Mandar al celular' })).toHaveCount(0)
  await ficha.getByRole('button', { name: 'Bajar la app con un QR' }).click()
  // Esta PC no la arma: la baja de la Tienda, la comprueba y muestra el QR.
  await expect(ficha.getByRole('img', { name: 'Código para bajar la app con el celular' })).toBeVisible({
    timeout: 20_000,
  })
  await expect(ficha.getByText('Iridium 0.16.0 · 82 KB')).toBeVisible()
  await expect(ficha.getByText(/^Vence en (9:5\d|10:00)$/)).toBeVisible()
  const url = (await ficha.locator('.url-bajar').textContent()) ?? ''
  expect(url).toMatch(
    new RegExp(`^http://127\\.0\\.0\\.1:${PUERTO}/app/[0-9a-f]{16}/Iridium-0\\.16\\.0\\.apk$`),
  )
  await win.screenshot({ path: 'test-results/t282-tienda-qr.png' })
  // El navegador del celular baja el APK publicado, entero.
  const r = await fetch(url)
  expect(r.status).toBe(200)
  expect(Buffer.from(await r.arrayBuffer()).equals(apk)).toBe(true)
  // Listo: el QR deja de servir.
  await ficha.getByRole('button', { name: 'Listo' }).click()
  await expect(ficha.getByRole('button', { name: 'Bajar la app con un QR' })).toBeVisible()
  await expect(fetch(url)).rejects.toThrow()

  // Con el QR a la vista, se empareja un celular: la ficha deja de ofrecerlo sin salir de ella.
  await ficha.getByRole('button', { name: 'Bajar la app con un QR' }).click()
  await expect(ficha.getByRole('img', { name: 'Código para bajar la app con el celular' })).toBeVisible()
  const otra = (await ficha.locator('.url-bajar').textContent()) ?? ''
  await win.keyboard.press('Control+,')
  await win.getByRole('dialog').getByRole('button', { name: 'Celular' }).click()
  const ajustes = win.getByRole('dialog', { name: 'Celular' })
  await ajustes.getByRole('button', { name: 'Emparejar un celular' }).click()
  const codigo = await ajustes.locator('[data-codigo]').getAttribute('data-codigo')
  const emparejado = await fetch(`http://127.0.0.1:${PUERTO}/api/emparejar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ codigo, nombre: 'Pixel de prueba' }),
  })
  expect(emparejado.status).toBe(200)
  await expect(ajustes.getByText('Tu celular')).toBeVisible()
  await expect(ajustes.getByRole('button', { name: 'Bajar la app con un QR' })).toHaveCount(0)
  await ajustes.getByRole('button', { name: 'Cerrar' }).click()
  await expect(ficha.getByRole('button', { name: 'Bajar la app con un QR' })).toHaveCount(0)
  await expect(ficha.getByRole('img', { name: 'Código para bajar la app con el celular' })).toHaveCount(0)
  expect((await fetch(otra)).status).toBe(410)
})
