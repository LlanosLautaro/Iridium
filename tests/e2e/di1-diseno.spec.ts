// DI-I1 con la app abierta y el motor falso: la sección Diseño (DS-11 a DS-13) sobre la muestra `tests/muestras/diseno`
// — el lienzo con las maquetas vivas y agrupadas, la rota con su motivo, el redibujo con su punto, la grande con un
// enlace a otra maqueta, las flechas y Esc, que nada salga a la red, Sistema y Pedírselo a la IA sin `docs/diseno/`, que queda citado (D-196).
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let base: string
let raiz: string
let datos: string
let abierta: ElectronApplication | null = null
let servidor: Server
let pedidosAfuera: string[] = []
let puerto = 0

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
  '# Estado del proyecto\n\n**Última actualización:** 2026-11-08\n\n## Hito actual\n6 — UI — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n'

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '60',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abierta = app
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

/** Corre algo en la página de la maqueta grande (el `webview`), desde el proceso principal. */
function enLaGrande<T>(app: ElectronApplication, js: string): Promise<T> {
  return app.evaluate(async ({ webContents }, codigo) => {
    const w = webContents.getAllWebContents().find((x) => x.getType() === 'webview')
    if (!w) throw new Error('No hay webview')
    return w.executeJavaScript(codigo)
  }, js) as Promise<T>
}

async function entrarADiseno(win: Page, proyecto: string) {
  await win.locator('.tarjeta', { hasText: proyecto }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Diseño' })
    .click()
  return win.locator('[data-seccion="diseno"]')
}

test.beforeAll(async () => {
  servidor = createServer((req, res) => {
    pedidosAfuera.push(req.url ?? '')
    res.end('ok')
  })
  await new Promise<void>((ok) => servidor.listen(0, '127.0.0.1', ok))
  puerto = (servidor.address() as AddressInfo).port
})
test.afterAll(() => servidor.close())

test.beforeEach(async () => {
  pedidosAfuera = []
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-di1-'))
  raiz = join(base, 'PROYECTOS')
  datos = join(base, 'datos')
  // Alfa: la muestra, con una maqueta más que intenta salir a la red de tres formas.
  await cp(join(import.meta.dirname, '..', 'muestras', 'diseno'), join(raiz, 'Alfa'), { recursive: true })
  await writeFile(join(raiz, 'Alfa', '.proyecto.json'), ficha)
  await writeFile(join(raiz, 'Alfa', 'docs', 'estado.md'), estado)
  const afuera = `http://127.0.0.1:${puerto}`
  await writeFile(
    join(raiz, 'Alfa', 'docs', 'diseno', 'pantallas', 'red.html'),
    `<!doctype html><html><head><meta charset="utf-8"><title>Red</title><link rel="stylesheet" href="../tokens.css">
<link rel="stylesheet" href="${afuera}/hoja.css"></head><body><img src="${afuera}/imagen.png" alt="">
<script>fetch('${afuera}/fetch').catch(() => {}); document.title = 'Red cargada'</script></body></html>`,
  )
  const indice = join(raiz, 'Alfa', 'docs', 'diseno', 'README.md')
  await writeFile(indice, `${await readFile(indice, 'utf8')}| Red | Cuenta | pantallas/red.html | — |\n`)
  // Beta sigue el framework pero no tiene diseño.
  await mkdir(join(raiz, 'Beta', 'docs'), { recursive: true })
  await writeFile(join(raiz, 'Beta', '.proyecto.json'), ficha)
  await writeFile(join(raiz, 'Beta', 'docs', 'estado.md'), estado)
  await writeFile(join(raiz, 'Beta', 'docs', 'README.md'), '# Docs\n\n**Framework:** 2026-11-08\n')
  await mkdir(datos, { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})

test.afterEach(async () => {
  await cerrarAbiertas()
  try {
    abierta?.process().kill()
  } catch {
    // Ya estaba cerrada.
  }
  abierta = null
  await rm(base, { recursive: true, force: true, maxRetries: 5 })
})

test('el lienzo: las maquetas por sección, como capturas que se ponen al día solas, la rota con su motivo y el redibujo con su punto (DS-3)', async () => {
  const { app, win } = await abrir()
  const diseno = await entrarADiseno(win, 'Alfa')
  await expect(diseno.locator('.di-grupo-t')).toHaveText(['Notas 2', 'Cuenta 2'])
  await expect(diseno.locator('.di-mini .di-nombre')).toHaveText(['Lista', 'Nota abierta', 'Ajustes', 'Red'])
  // La rota no carga: muestra el motivo en su lugar.
  await expect(diseno.locator('.di-mini[data-archivo="pantallas/ajustes.html"] .di-motivo')).toHaveText(
    'Falta ../piezas-que-falta.css',
  )
  // Las demás, como captura (T-170): Iridium las dibuja con los tokens del proyecto (el fondo negro) y guarda la imagen.
  const captura = (archivo: string) => diseno.locator(`.di-mini[data-archivo="${archivo}"] img[data-captura]`)
  await expect(captura('pantallas/lista.html')).toBeVisible({ timeout: 10_000 })
  expect(await pixel(captura('pantallas/lista.html'))).toEqual({ ancho: 800, oscuro: true })
  // También la que pide cosas a la red: se dibuja sin que le llegue nada (la política de contenido; abajo, el servidor).
  await expect(captura('pantallas/red.html')).toBeVisible({ timeout: 10_000 })
  await win.screenshot({ path: 'test-results/di1-lienzo.png' })

  // Con el teclado, el lienzo es una sola parada: Tab entra a una miniatura y las flechas, Inicio y Fin recorren
  // (paso 8 de Diseño); Tab vuelve a la última que tuvo el foco.
  const minis = diseno.locator('.di-mini')
  await expect(minis.and(win.locator('[tabindex="0"]'))).toHaveCount(1)
  await minis.first().focus()
  await win.keyboard.press('ArrowRight')
  await expect(minis.nth(1)).toBeFocused()
  await win.keyboard.press('End')
  await expect(minis.nth(3)).toBeFocused()
  await win.keyboard.press('Home')
  await expect(minis.first()).toBeFocused()
  await win.keyboard.press('ArrowRight')
  await expect(minis.and(win.locator('[tabindex="0"]'))).toHaveAttribute(
    'data-archivo',
    'pantallas/nota.html',
  )
  await win.keyboard.press('Tab')
  await expect(minis.nth(1)).not.toBeFocused()
  expect(await win.evaluate(() => document.activeElement?.classList.contains('di-mini'))).toBe(false)

  // La IA cambia una maqueta: se redibuja sola y queda con el punto hasta que se mira.
  const archivo = join(raiz, 'Alfa', 'docs', 'diseno', 'pantallas', 'lista.html')
  await writeFile(
    archivo,
    (await readFile(archivo, 'utf8')).replace(
      '<title>Lista</title>',
      '<title>Lista nueva</title><style>html, body { background: #fff }</style>',
    ),
  )
  const mini = diseno.locator('.di-mini[data-archivo="pantallas/lista.html"]')
  const antes = await captura('pantallas/lista.html').getAttribute('src')
  await expect(mini.locator('.di-punto')).toBeVisible({ timeout: 10_000 })
  // La captura se vuelve a sacar sola.
  await expect
    .poll(() => captura('pantallas/lista.html').getAttribute('src'), { timeout: 10_000 })
    .not.toBe(antes)
  expect(await pixel(captura('pantallas/lista.html'))).toEqual({ ancho: 800, oscuro: false })
  await expect(diseno.locator('.di-punto')).toHaveCount(1)
  await win.screenshot({ path: 'test-results/di1-punto.png' })
  expect(pedidosAfuera).toEqual([])
  await app.close()

  // Con Iridium abierto de nuevo, las miniaturas son las capturas guardadas: ninguna maqueta se carga viva.
  // (Se vuelve a abrir en el proyecto de antes, D-060.)
  const otra = await abrir()
  await otra.win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Diseño' })
    .click()
  const d2 = otra.win.locator('[data-seccion="diseno"]')
  await expect(d2.locator('.di-mini img[data-captura]')).toHaveCount(3, { timeout: 5000 })
  await otra.win.waitForTimeout(500)
  expect(otra.win.frames().filter((f) => f.url().startsWith('maqueta:'))).toEqual([])
  await otra.app.close()
})

/** El ancho natural de una captura y si su rincón de abajo a la derecha es oscuro (el fondo de los tokens). */
function pixel(img: ReturnType<Page['locator']>) {
  return img.evaluate(async (i: HTMLImageElement) => {
    await i.decode()
    const c = document.createElement('canvas')
    c.width = i.naturalWidth
    c.height = i.naturalHeight
    const x = c.getContext('2d') as CanvasRenderingContext2D
    x.drawImage(i, 0, 0)
    const [r = 255, g = 255, b = 255] = x.getImageData(c.width - 20, c.height - 20, 1, 1).data
    return { ancho: i.naturalWidth, oscuro: r < 24 && g < 24 && b < 24 }
  })
}

test('las secciones (T-293): la lista a la izquierda salta y despliega, el título pliega y se recuerda, y cada miniatura dice si está en la app', async () => {
  const { app, win } = await abrir()
  const diseno = await entrarADiseno(win, 'Alfa')
  const lista = diseno.getByRole('navigation', { name: 'Secciones de Pantallas' })
  await expect(lista.getByRole('button')).toHaveText(['Notas2', 'Cuenta2'])
  await expect(lista.locator('.pestana.elegida')).toHaveText('Notas2')
  // La marca de cada miniatura: «En la app» la que tiene fecha, «Propuesta» las demás.
  await expect(diseno.locator('.di-mini[data-archivo="pantallas/lista.html"] .di-que')).toHaveText(
    'En la app',
  )
  await expect(diseno.locator('.di-mini[data-archivo="pantallas/nota.html"] .di-que')).toHaveText('Propuesta')
  await win.screenshot({ path: 'test-results/t293-secciones.png' })

  // El título pliega: sus miniaturas se van y el teclado salta a las que se ven.
  const notas = diseno.locator('.di-grupo', { has: win.locator('.di-grupo-t', { hasText: 'Notas' }) })
  await notas.getByRole('button', { name: /Notas/ }).click({ timeout: 5000 })
  await expect(notas.getByRole('button', { name: /Notas/ })).toHaveAttribute('aria-expanded', 'false')
  await expect(notas.locator('.di-mini')).toHaveCount(0)
  await expect(diseno.locator('.di-mini').and(win.locator('[tabindex="0"]'))).toHaveAttribute(
    'data-archivo',
    'pantallas/ajustes.html',
  )
  await win.screenshot({ path: 'test-results/t293-plegada.png' })

  // Se recuerda al volver a la sección.
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Revisión' })
    .click({ timeout: 5000 })
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Diseño' })
    .click({ timeout: 5000 })
  await expect(notas.locator('.di-mini')).toHaveCount(0)

  // Tocar una sección plegada en la lista la despliega.
  await lista.getByRole('button', { name: /Notas/ }).click({ timeout: 5000 })
  await expect(notas.locator('.di-mini')).toHaveCount(2)
  await win.screenshot({ path: 'test-results/t293-desplegada.png' })
  await app.close()
})

test('la grande: se usa, un enlace lleva a otra maqueta, las flechas y Esc; nada sale a la red (DS-4, DS-12)', async () => {
  const { app, win } = await abrir()
  const diseno = await entrarADiseno(win, 'Alfa')
  await diseno.locator('.di-mini[data-archivo="pantallas/lista.html"]').click()
  const titulo = diseno.locator('.di-grande-t')
  await expect(titulo).toHaveText('Lista · 1 de 4')
  await expect.poll(() => enLaGrande<string>(app, 'document.title').catch(() => '')).toBe('Lista')
  // Viva: el enlace de la maqueta pasa a otra pantalla y la cabecera la sigue.
  await enLaGrande(app, "document.getElementById('abrir').click()")
  await expect(titulo).toHaveText('Nota abierta · 2 de 4')
  await expect.poll(() => enLaGrande<string>(app, 'document.title').catch(() => '')).toBe('Nota abierta')
  // Un clic de la maqueta anda.
  expect(
    await enLaGrande<string>(
      app,
      "document.getElementById('marcar').click(), document.getElementById('marcar').textContent",
    ),
  ).toBe('Hecha')
  await win.screenshot({ path: 'test-results/di1-grande.png' })
  // La flecha de la derecha pasa a la siguiente (la rota se saltea en el webview: no carga, pero se muestra).
  await diseno.getByRole('button', { name: 'Siguiente' }).click()
  await expect(titulo).toHaveText('Ajustes · 3 de 4')
  await diseno.getByRole('button', { name: 'Siguiente' }).click()
  await expect(titulo).toHaveText('Red · 4 de 4')
  await expect.poll(() => enLaGrande<string>(app, 'document.title').catch(() => '')).toBe('Red cargada')
  // Las flechas del teclado también, con el foco en Iridium (R-24).
  await win.keyboard.press('ArrowLeft')
  await expect(titulo).toHaveText('Ajustes · 3 de 4')
  await win.keyboard.press('ArrowRight')
  await expect(titulo).toHaveText('Red · 4 de 4')
  expect(pedidosAfuera).toEqual([])
  // Esc desde adentro de la maqueta vuelve al lienzo.
  await app.evaluate(({ webContents }) => {
    const w = webContents.getAllWebContents().find((x) => x.getType() === 'webview')
    w?.focus()
    w?.sendInputEvent({ type: 'keyDown', keyCode: 'Escape' })
    w?.sendInputEvent({ type: 'keyUp', keyCode: 'Escape' })
  })
  await expect(diseno.locator('.di-lienzo')).toBeVisible()
  await expect(diseno.locator('.di-mini[data-archivo="pantallas/red.html"]')).toBeFocused()
  await app.close()
})

test('el botón «atrás» del mouse y Alt+← vuelven al lienzo, también desde adentro de la maqueta (R-189)', async () => {
  const { app, win } = await abrir()
  const diseno = await entrarADiseno(win, 'Alfa')
  const lienzo = diseno.locator('.di-lienzo')
  const titulo = diseno.locator('.di-grande-t')
  const mini = diseno.locator('.di-mini[data-archivo="pantallas/lista.html"]')
  // Adentro de la maqueta: el clic no llega a Iridium, lo avisa la maqueta.
  await mini.click()
  await expect(titulo).toHaveText('Lista · 1 de 4')
  await expect
    .poll(() => enLaGrande<boolean>(app, 'window.__iridiumAtras === true').catch(() => false))
    .toBe(true)
  await enLaGrande(
    app,
    "dispatchEvent(new MouseEvent('mousedown', { button: 3 })), dispatchEvent(new MouseEvent('mouseup', { button: 3 }))",
  )
  await expect(lienzo).toBeVisible()
  // Sigue en Diseño: no volvió a la sección de antes.
  await expect(mini).toBeVisible()
  // En la cabecera, afuera de la maqueta.
  await mini.click()
  await expect(titulo).toHaveText('Lista · 1 de 4')
  await titulo.dispatchEvent('mousedown', { button: 3 })
  await titulo.dispatchEvent('mouseup', { button: 3 })
  await expect(lienzo).toBeVisible()
  await expect(mini).toBeVisible()
  // Alt+← también.
  await mini.click()
  await expect(titulo).toHaveText('Lista · 1 de 4')
  await win.keyboard.press('Alt+ArrowLeft')
  await expect(lienzo).toBeVisible()
  await expect(mini).toBeVisible()
  await app.close()
})

test('Sistema: los colores, la letra, los tamaños y las piezas vivas (DS-13)', async () => {
  const { app, win } = await abrir()
  const diseno = await entrarADiseno(win, 'Alfa')
  await diseno.getByRole('button', { name: 'Sistema' }).click()
  const colores = diseno.getByRole('region', { name: 'Colores' })
  await expect(colores.locator('.di-token-n')).toHaveText([
    'fondo',
    'superficie',
    'texto',
    'texto-2',
    'borde',
  ])
  await expect(colores.locator('.di-token').first().locator('.di-muestra')).toHaveCSS(
    'background-color',
    'rgb(0, 0, 0)',
  )
  await expect(diseno.getByRole('region', { name: 'Letra', exact: true })).toContainText('Aa Iridium')
  // La muestra de la letra ocupa su lugar (se veía con ancho cero).
  expect(await diseno.locator('.di-letra').evaluate((e) => e.getBoundingClientRect().width)).toBeGreaterThan(
    40,
  )
  await expect(diseno.getByRole('region', { name: 'Tamaños de letra' }).locator('.di-token')).toHaveCount(3)
  // Un estilo de texto se dibuja con su peso y su tamaño, con los tokens del proyecto (T-61).
  const estilo = diseno.getByRole('region', { name: 'Estilos de texto' }).locator('.di-estilo')
  await expect(estilo).toHaveCSS('font-weight', '600')
  await expect(estilo).toHaveCSS('font-size', '22px')
  await diseno
    .getByRole('region', { name: 'Estilos de texto' })
    .screenshot({ path: 'test-results/t61-estilos.png' })
  // Las medidas fijas: un alto en su tamaño real y un ancho como barra (T-63).
  const medidas = diseno.getByRole('region', { name: 'Medidas fijas' })
  await expect(medidas.locator('.di-token-n')).toHaveText(['alto-control', 'ancho-panel'])
  await expect(medidas.locator('.di-alto')).toHaveCSS('height', '32px')
  expect(await medidas.locator('.di-ancho').evaluate((e) => e.getBoundingClientRect().width)).toBeGreaterThan(
    40,
  )
  await medidas.screenshot({ path: 'test-results/t63-medidas.png' })
  // Las fichas de las piezas, por grupo y con los tokens que usan (T-62).
  const piezas = diseno.getByRole('region', { name: 'Piezas' })
  await expect(piezas.locator('.di-ficha')).toHaveCount(3)
  const accion = piezas.getByRole('region', { name: 'Acciones' }).locator('.di-ficha')
  await expect(accion.locator('.di-ficha-n')).toHaveText('BotónPZ-1')
  await expect(accion.locator('.di-ficha-e')).toHaveText('Estadosnormal · al pasar')
  await expect(accion.locator('.di-ficha-t')).toContainText('superficie')
  await expect(accion.locator('.di-ficha-t')).toContainText('alto-control')
  await expect(piezas.locator('.di-ficha-t .roto')).toHaveCount(0)
  await piezas.locator('.di-fichas').screenshot({ path: 'test-results/t62-fichas.png' })
  // Las miniaturas cargan al verse: Piezas queda abajo del todo (como captura, T-170).
  await piezas.scrollIntoViewIfNeeded()
  await expect(diseno.locator('.di-marco img[data-captura$="piezas.html"]')).toBeVisible({ timeout: 10_000 })
  await win.screenshot({ path: 'test-results/di1-sistema.png' })
  await app.close()
})

test('sin docs/diseno/: el recuadro y Pedírselo a la IA, que queda citado en la conversación (DS-1, D-196)', async () => {
  const { app, win } = await abrir()
  const diseno = await entrarADiseno(win, 'Beta')
  const recuadro = diseno.locator('.di-falta')
  await expect(recuadro).toContainText('Este proyecto todavía no tiene su diseño')
  await recuadro.getByRole('button', { name: 'Pedírselo a la IA' }).click()
  const cita = win.locator('.compositor .citado')
  await expect(cita).toContainText('Diseño Armar el diseño')
  await expect(diseno.getByRole('status')).toContainText('quedó citado en la conversación')
  await expect(win.locator('.hilo .turno')).toHaveCount(0)
  await win.screenshot({ path: 'test-results/di1-pedir.png' })
  await win.getByRole('textbox', { name: 'Mensaje para la IA' }).press('Enter')
  // Q-310: lo citado va en el hilo como una ficha corta; la IA recibe el pedido entero.
  await expect(win.locator('.hilo .turno.usuario .ficha.citado')).toHaveText('Diseño Armar el diseño', {
    timeout: 10_000,
  })
  // Cerrar con la IA trabajando pregunta (F-6): se espera a que termine su turno.
  await expect(win.getByRole('button', { name: 'Detener' })).toHaveCount(0, { timeout: 20_000 })
  await app.close()
})
