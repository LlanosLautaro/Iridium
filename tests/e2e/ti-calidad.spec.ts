// Calidad del frente Tienda (paso 8) con la app abierta, el motor falso y la Tienda de muestra: muchas apps con textos al
// máximo, las imágenes que no llegaron o que cambiaron, el teclado en la ficha y en Publicar, el foco que no se roba, el
// orden de las capturas, el contraste y cuánto tarda en abrir.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  type ElectronApplication,
  _electron as electron,
  expect,
  type Locator,
  type Page,
  test,
} from '@playwright/test'
import { armarCarpetaClaude } from '../muestras/carpeta-claude'
import { armarGamma, armarTiendaMuestra, catalogoConGit, FICHA_ALFA, png } from '../muestras/tienda'

test.use({ actionTimeout: 15_000 })

let base: string
let raiz: string
let datos: string
let muestra: string
let local: string
let abierta: ElectronApplication | null = null

async function abrir(): Promise<Page> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_CLAUDE: join(base, '.claude'),
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_LOCALAPPDATA: local,
    IRIDIUM_TIENDA_MUESTRA: muestra,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  delete env.IRIDIUM_TIENDA
  abierta = await electron.launch({ args: ['.'], env })
  const win = await abierta.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return win
}

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-ti-calidad-'))
  raiz = join(base, 'PROYECTOS')
  datos = join(base, 'datos')
  muestra = join(base, 'muestra')
  local = join(base, 'local')
  await armarCarpetaClaude(join(base, '.claude'), join(raiz, '.iridium', 'Skills'), join(base, 'afuera'))
  await mkdir(join(raiz, 'Alfa'), { recursive: true })
  await writeFile(
    join(raiz, 'Alfa', '.proyecto.json'),
    JSON.stringify({
      version: 1,
      descripcion: 'Un proyecto',
      estado: 'en-desarrollo',
      etiquetas: [],
      icono: null,
      archivado: false,
      reemplazadoPor: null,
    }),
  )
  await armarTiendaMuestra(muestra)
  await mkdir(local, { recursive: true })
  await mkdir(datos, { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})

test.afterEach(async () => {
  await abierta?.close().catch(() => {})
  abierta = null
  await rm(base, { recursive: true, force: true, maxRetries: 5 }).catch(() => {})
})

const barra = (win: Page) => win.getByRole('navigation', { name: 'Secciones' })
const laTienda = (win: Page) => win.getByRole('region', { name: 'Tienda', exact: true })

async function irATienda(win: Page) {
  await expect(barra(win).getByRole('button', { name: /^Tienda/ })).toBeVisible()
  await win.keyboard.press('Control+5')
  await expect(laTienda(win)).toBeVisible()
}

/** Sale de la Tienda y vuelve a entrar: la lee de nuevo. */
async function volverAEntrar(win: Page) {
  await barra(win)
    .getByRole('button', { name: /^Proyectos/ })
    .click()
  await barra(win)
    .getByRole('button', { name: /^Tienda/ })
    .click()
}

async function abrirAlfa(win: Page): Promise<Locator> {
  await laTienda(win).locator('.fila[data-app="alfa"]').click()
  const alfa = win.getByRole('region', { name: 'Alfa en la Tienda' })
  await expect(alfa.locator('.version')).toContainText('Versión 1.3.0')
  return alfa
}

async function ajustesDeGamma(win: Page): Promise<Locator> {
  await win.locator('.tarjeta', { hasText: 'Gamma' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Ajustes' })
    .click()
  return win.getByRole('dialog', { name: 'Este proyecto' })
}

/** Dónde está el foco: en body, el teclado quedó en el aire. */
const enElAire = (win: Page) => win.evaluate(() => document.activeElement === document.body)

/** Recorre con Tab y dice qué controles se tocaron fuera de `ventana` o sin que se vea el foco. */
async function recorrer(win: Page, ventana: Locator, veces: number, tecla = 'Tab') {
  const mal: string[] = []
  for (let i = 0; i < veces; i++) {
    await win.keyboard.press(tecla)
    const que = await ventana.evaluate((v) => {
      const e = document.activeElement as HTMLElement
      const nombre = `${e.tagName} ${e.getAttribute('aria-label') ?? e.textContent?.trim().slice(0, 30) ?? ''}`
      if (!v.contains(e)) return `afuera: ${nombre}`
      const cs = getComputedStyle(e)
      const contorno = cs.outlineStyle !== 'none' && Number.parseFloat(cs.outlineWidth) > 0
      // Un campo muestra el foco con su borde.
      const campo = e.matches('input, textarea')
      return contorno || campo || cs.boxShadow !== 'none' ? null : `no se ve: ${nombre}`
    })
    if (que) mal.push(que)
  }
  return [...new Set(mal)]
}

/** Los textos de `vista` con menos contraste que WCAG AA (4,5:1) contra su fondo real; lo apagado no cuenta. */
const textosBajos = (vista: Locator) =>
  vista.evaluate((el) => {
    const lienzo = document.createElement('canvas')
    lienzo.width = lienzo.height = 1
    const ctx = lienzo.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D
    const rgba = (c: string): number[] => {
      ctx.clearRect(0, 0, 1, 1)
      ctx.fillStyle = '#000'
      ctx.fillStyle = c
      ctx.fillRect(0, 0, 1, 1)
      const d = ctx.getImageData(0, 0, 1, 1).data
      return [d[0] ?? 0, d[1] ?? 0, d[2] ?? 0, (d[3] ?? 0) / 255]
    }
    const sobre = (a: number[], b: number[]) =>
      [0, 1, 2].map((i) => (a[i] ?? 0) * (a[3] ?? 1) + (b[i] ?? 0) * (1 - (a[3] ?? 1)))
    const lum = (c: number[]) => {
      const f = (v = 0) => {
        const s = v / 255
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
      }
      return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2])
    }
    const fondo = (desde: Element) => {
      const capas: number[][] = []
      for (let e: Element | null = desde; e; e = e.parentElement) {
        const c = rgba(getComputedStyle(e).backgroundColor)
        if ((c[3] ?? 0) > 0) capas.push(c)
        if ((c[3] ?? 0) >= 1) break
      }
      let b = [0, 0, 0]
      for (const c of capas.reverse()) b = sobre(c, b)
      return b
    }
    const bajos: string[] = []
    let medidos = 0
    const caminante = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    for (let n = caminante.nextNode(); n; n = caminante.nextNode()) {
      const t = n.textContent?.trim()
      const padre = n.parentElement
      if (!t || !padre || padre.closest('svg, .solo-lector, :disabled')) continue
      const b = fondo(padre)
      const [x, y] = [lum(sobre(rgba(getComputedStyle(padre).color), b)), lum(b)]
      const r = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
      medidos++
      if (r < 4.5) bajos.push(`${t.slice(0, 40)}: ${r.toFixed(2)}`)
    }
    return { medidos, bajos: [...new Set(bajos)] }
  })

/** Lo que se sale del ancho de `vista` (sin contar lo que se desplaza a propósito, la tira de capturas). */
const seSalen = (vista: Locator) =>
  vista.evaluate((v) => {
    const borde = v.getBoundingClientRect().right + 1
    return [...v.querySelectorAll<HTMLElement>('*')]
      .filter((e) => !e.closest('.tira-capturas') && e.getBoundingClientRect().right > borde)
      .map((e) => `${e.tagName}.${e.className}`)
      .slice(0, 5)
  })

test('sesenta apps con textos al máximo, una rota en el medio y la ventana angosta', async () => {
  const catalogo = join(muestra, 'catalogo')
  const indice = JSON.parse(await readFile(join(catalogo, 'catalogo.json'), 'utf8'))
  const larga = {
    ...FICHA_ALFA,
    id: 'larga',
    nombre: 'N'.repeat(60),
    descripcion: 'd'.repeat(300),
    cambios: 'c'.repeat(2000),
  }
  await mkdir(join(catalogo, 'apps', 'larga'), { recursive: true })
  await writeFile(join(catalogo, 'apps', 'larga', 'ficha.json'), JSON.stringify(larga))
  indice.apps.push({ ...larga, capturas: 3 })
  indice.apps.push({ version: 1, id: '../afuera', nombre: 'Rota' }, null, 7)
  for (let n = 1; n <= 57; n++)
    indice.apps.push({
      ...larga,
      id: `app-${n}`,
      nombre: `App ${n}`,
      descripcion: 'x '.repeat(150),
      capturas: 3,
    })
  await writeFile(join(catalogo, 'catalogo.json'), JSON.stringify(indice))
  const win = await abrir()
  await expect(barra(win).getByRole('button', { name: /^Tienda/ })).toBeVisible()
  const t0 = Date.now()
  await win.keyboard.press('Control+5')
  await expect(laTienda(win).locator('.fila[data-app]')).toHaveCount(60)
  const tardo = Date.now() - t0
  console.log(`la Tienda con 60 apps abrió en ${tardo} ms`)
  expect(tardo).toBeLessThan(2_000)
  expect(await seSalen(laTienda(win))).toEqual([])
  for (const ancho of [1440, 1000]) {
    await win.setViewportSize({ width: ancho, height: 800 })
    expect(await seSalen(laTienda(win))).toEqual([])
  }
  await win.screenshot({ path: 'test-results/tic-lista-larga.png' })
  const t1 = Date.now()
  await laTienda(win).locator('.fila[data-app="larga"]').click()
  const ficha = win.getByRole('region', { name: `${larga.nombre} en la Tienda` })
  await expect(ficha.locator('.version')).toContainText('Versión 1.3.0')
  console.log(`la ficha abrió en ${Date.now() - t1} ms`)
  expect(await seSalen(ficha)).toEqual([])
  // El nombre conserva un ancho legible al lado de los botones.
  expect((await ficha.locator('.cab-app .textos').boundingBox())?.width ?? 0).toBeGreaterThan(160)
  await win.screenshot({ path: 'test-results/tic-ficha-larga.png' })
})

test('las imágenes que no llegaron sin internet se ven al volver, sin cerrar Iridium', async () => {
  const apps = join(muestra, 'catalogo', 'apps', 'alfa')
  const icono = await readFile(join(apps, 'icono.svg'))
  await rm(join(apps, 'icono.svg'))
  const win = await abrir()
  await irATienda(win)
  const fila = laTienda(win).locator('.fila[data-app="alfa"]')
  await expect(fila.locator('.icono-app')).toHaveText('A')
  await writeFile(join(apps, 'icono.svg'), icono)
  await volverAEntrar(win)
  await expect(fila.locator('.icono-app img')).toBeVisible()
})

test('el dueño cambia una captura: quien ya la vio ve la nueva al volver a entrar', async () => {
  const win = await abrir()
  await irATienda(win)
  const alfa = await abrirAlfa(win)
  const primera = alfa.locator('.tira-capturas .captura img').first()
  await expect(primera).toBeVisible()
  const antes = await primera.getAttribute('src')
  const catalogo = join(muestra, 'catalogo')
  await writeFile(join(catalogo, 'apps', 'alfa', 'captura-1.png'), png(320, 200, 240, 200))
  const indice = JSON.parse(await readFile(join(catalogo, 'catalogo.json'), 'utf8'))
  await writeFile(
    join(catalogo, 'catalogo.json'),
    JSON.stringify({ ...indice, actualizado: '2026-12-20T10:00' }),
  )
  await win.keyboard.press('Escape')
  await volverAEntrar(win)
  await abrirAlfa(win)
  await expect(primera).toBeVisible()
  expect(await primera.getAttribute('src')).not.toBe(antes)
})

test('el teclado en la ficha: Esc en el menú, la captura ampliada e Instalar', async () => {
  const win = await abrir()
  await irATienda(win)
  const alfa = await abrirAlfa(win)
  await expect(alfa.locator('.tira-capturas img')).toHaveCount(3)
  expect(await recorrer(win, alfa, 5)).toEqual([])

  // Esc con el menú abierto cierra el menú, no la ficha.
  const mas = alfa.getByRole('button', { name: 'Más' })
  await mas.focus()
  await win.keyboard.press('Enter')
  await expect(alfa.getByRole('menu')).toBeVisible()
  // La opción con el foco lleva su contorno, no solo otro fondo.
  expect(await win.evaluate(() => getComputedStyle(document.activeElement as Element).outlineStyle)).not.toBe(
    'none',
  )
  await win.keyboard.press('Escape')
  await expect(alfa.getByRole('menu')).toHaveCount(0)
  await expect(mas).toBeFocused()
  await expect(alfa).toBeVisible()

  // También si un clic en el borde del menú dejó el foco en ningún lado.
  await mas.click()
  const alto = (await alfa.getByRole('menu').boundingBox())?.height ?? 0
  await alfa.getByRole('menu').click({ position: { x: 2, y: alto / 2 } })
  expect(await enElAire(win)).toBe(true)
  await win.keyboard.press('Escape')
  await expect(alfa.getByRole('menu')).toHaveCount(0)
  await expect(alfa).toBeVisible()

  // La ampliada: Tab no sale de ella.
  await alfa.locator('.captura').nth(1).click()
  const grande = win.getByRole('dialog', { name: /^Captura/ })
  await expect(grande).toBeVisible()
  expect(await recorrer(win, grande, 6)).toEqual([])
  expect(await recorrer(win, grande, 6, 'Shift+Tab')).toEqual([])
  await win.keyboard.press('Escape')
  await expect(alfa.locator('.captura').nth(1)).toBeFocused()

  // Con el foco en ningún lado, Esc también vuelve.
  await alfa.locator('.cab-app h1').click()
  await win.keyboard.press('Escape')
  await expect(laTienda(win)).toBeVisible()
  await abrirAlfa(win)

  // Instalar: el botón se va, pero el teclado no queda en el aire y Esc sigue volviendo.
  await alfa.getByRole('button', { name: 'Instalar' }).click()
  await expect(alfa.locator('.progreso')).toBeVisible()
  expect(await enElAire(win)).toBe(false)
  await win.keyboard.press('Escape')
  await expect(laTienda(win)).toBeVisible()
})

test('al terminar de instalar, el foco no se va de donde lo pusiste', async () => {
  const win = await abrir()
  await irATienda(win)
  const alfa = await abrirAlfa(win)
  const otro = barra(win).getByRole('button', { name: /^Biblioteca/ })
  await alfa.getByRole('button', { name: 'Instalar' }).click()
  await otro.focus()
  await expect(alfa.getByRole('button', { name: 'Abrir' })).toBeVisible()
  await expect(otro).toBeFocused()
})

test('con el foco en Cancelar, al pasar a Instalando… el teclado no queda en el aire', async () => {
  const win = await abrir()
  await irATienda(win)
  const alfa = await abrirAlfa(win)
  // La muestra baja al instante: los pasos llegan por el mismo aviso que usa el proceso principal.
  const paso = (e: object) =>
    abierta?.evaluate(({ BrowserWindow }, x) => {
      for (const v of BrowserWindow.getAllWindows()) v.webContents.send('tienda:instalando', x)
    }, e)
  await paso({ id: 'alfa', estado: 'bajando', porcentaje: 40 })
  await alfa.getByRole('button', { name: 'Cancelar' }).focus()
  await paso({ id: 'alfa', estado: 'instalando' })
  await expect(alfa.locator('.progreso')).toHaveText('Instalando…')
  await expect(alfa.getByRole('button', { name: 'Tienda' })).toBeFocused()
  await win.keyboard.press('Escape')
  await expect(laTienda(win)).toBeVisible()
})

test('Publicar con el teclado: Tab adentro, Esc en Agregar, lo escrito se guarda y el foco vuelve', async () => {
  await catalogoConGit(muestra)
  await armarGamma(raiz, local, 'terceros')
  const win = await abrir()
  const ajustes = await ajustesDeGamma(win)
  const hacerPublica = ajustes.getByRole('button', { name: 'Hacer pública' })
  await hacerPublica.click()
  const ventana = win.getByRole('dialog', { name: 'Hacer pública Gamma' })
  await expect(ventana.getByRole('button', { name: 'Hacer pública', exact: true })).toBeEnabled()
  await expect(ventana.getByLabel('Nombre')).toBeFocused()
  expect(await recorrer(win, ventana, 14)).toEqual([])
  expect(await recorrer(win, ventana, 14, 'Shift+Tab')).toEqual([])
  const medida = await textosBajos(ventana)
  expect(medida.medidos).toBeGreaterThan(20)
  expect(medida.bajos).toEqual([])
  await win.screenshot({ path: 'test-results/tic-publicar.png' })

  // Esc con Agregar abierto cierra solo el menú.
  await ventana.getByRole('button', { name: 'Agregar' }).click()
  await expect(ventana.getByRole('menu')).toBeVisible()
  await win.keyboard.press('Escape')
  await expect(ventana.getByRole('menu')).toHaveCount(0)
  await expect(ventana).toBeVisible()

  // Lo escrito justo antes de cerrar queda.
  await ventana.getByLabel('Descripción').fill('Recién escrita')
  await win.keyboard.press('Escape')
  await expect(ventana).toHaveCount(0)
  await expect(ajustes).toBeVisible()
  await expect(hacerPublica).toBeFocused()
  await hacerPublica.click()
  await expect(ventana.getByLabel('Descripción')).toHaveValue('Recién escrita')

  // Publicada y vuelta a privada: el foco sigue en Ajustes.
  await ventana.getByRole('button', { name: 'Hacer pública', exact: true }).click()
  await expect(ventana).toHaveCount(0, { timeout: 20_000 }) // sube con git
  const privada = ajustes.getByRole('button', { name: 'Volver a privada' })
  await expect(privada).toBeVisible()
  await expect.poll(() => enElAire(win)).toBe(false)
  await privada.click()
  const cuadro = win.getByRole('alertdialog')
  await expect(cuadro.getByRole('button', { name: 'Cancelar' })).toBeFocused()
  expect(await recorrer(win, cuadro, 4)).toEqual([])
  expect((await textosBajos(cuadro)).bajos).toEqual([])
  await win.keyboard.press('Escape')
  await expect(cuadro).toHaveCount(0)
  await expect(privada).toBeFocused()
  await win.keyboard.press('Escape')
  await expect(ajustes).toHaveCount(0)
})

test('las capturas de Publicar se ordenan arrastrando hasta el final y con el teclado', async () => {
  await catalogoConGit(muestra)
  await armarGamma(raiz, local, 'limpio')
  const win = await abrir()
  const ajustes = await ajustesDeGamma(win)
  await ajustes.getByRole('button', { name: 'Hacer pública' }).click()
  const ventana = win.getByRole('dialog', { name: 'Hacer pública Gamma' })
  await expect(ventana.getByLabel('Nombre')).toBeFocused()
  // Tres capturas desde un archivo, con el cuadro de Windows contestado.
  for (const [i, claro] of [90, 150, 230].entries()) {
    const archivo = join(base, `c${i}.png`)
    await writeFile(archivo, png(320, 200, claro, 30))
    await abierta?.evaluate(({ dialog }, ruta) => {
      dialog.showOpenDialog = (async () => ({ canceled: false, filePaths: [ruta] })) as never
    }, archivo)
    await ventana.getByRole('button', { name: 'Agregar' }).click()
    await ventana.getByRole('menuitem', { name: /Desde un archivo/ }).click()
    await expect(ventana.locator('.tira-capturas.chica img')).toHaveCount(i + 1)
  }
  const orden = () =>
    ventana.locator('.tira-capturas.chica img').evaluateAll((l) => l.map((x) => (x as HTMLImageElement).src))
  const [a, b, c] = await orden()
  const capturas = ventana.locator('.tira-capturas.chica .captura')
  await capturas.nth(0).dragTo(capturas.nth(2))
  await expect.poll(orden).toEqual([b, c, a])
  await capturas.nth(2).dragTo(capturas.nth(0))
  await expect.poll(orden).toEqual([a, b, c])
  // Con seis no entran todas: al arrastrar contra el borde, la tira se desplaza (sin el encaje, que la frenaba).
  await expect(ventana.locator('.tira-capturas.chica')).toHaveCSS('scroll-snap-type', 'none')
  // Con el teclado: en la ✕ de una captura, → la pasa después y el foco va con ella.
  await ventana.getByRole('button', { name: 'Sacar la captura 1' }).focus()
  await win.keyboard.press('ArrowRight')
  await expect.poll(orden).toEqual([b, a, c])
  await expect(ventana.getByRole('button', { name: 'Sacar la captura 2' })).toBeFocused()
  await win.keyboard.press('ArrowLeft')
  await expect.poll(orden).toEqual([a, b, c])
  await win.keyboard.press('Enter')
  await expect.poll(orden).toEqual([b, c])
  expect(await enElAire(win)).toBe(false)
})

test('el contraste de la lista y de la ficha', async () => {
  const win = await abrir()
  await irATienda(win)
  await expect(laTienda(win).locator('.fila[data-app]')).toHaveCount(2)
  const lista = await textosBajos(laTienda(win))
  expect(lista.bajos).toEqual([])
  const alfa = await abrirAlfa(win)
  const enFicha = await textosBajos(alfa)
  expect(enFicha.bajos).toEqual([])
  console.log(`contraste: ${lista.medidos} textos en la lista y ${enFicha.medidos} en la ficha`)
})
