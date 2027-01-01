// T-300 con la app abierta (D-387): F8 sobre la vista propia de un plugin y sobre un panel de piezas. El comentario llega
// al proyecto del plugin con el plugin, el elemento y la captura; el plugin no puede prender el modo comentar ni usar su
// puente; y en Revisión el comentario abre la sección del plugin.
import { cp, mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

const PUERTO = 47396
let base: string
let raiz: string
let app: ElectronApplication
let win: Page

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
  '# Estado del proyecto\n\n**Última actualización:** 2026-12-22\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n'

const PIZARRA = `
window.toques = 0
for (const t of ['pointerdown', 'mousedown', 'click']) window.addEventListener(t, () => { window.toques++ }, true)
export default function ($) {
  $.al('mostrar', () => {
    document.body.innerHTML = '<h3 class="bloque-titulo">Compra</h3><div class="filas con-lineas">' +
      ['Elegir', 'Pagar', 'Recibir'].map((t, i) => '<div class="fila" data-ref="nodo-' + (i + 1) + '"><span class="titulo-fila">' + t + '</span></div>').join('') + '</div>'
    document.body.onclick = () => { window.toques++ }
  })
}`
const LISTA = `
export default function ($) {
  $.al('mostrar', () => $.mostrar([{ tipo: 'lista', filas: [{ id: 'caso-7', texto: 'Suma dos números' }] }]))
}`

type Evento = { type: string; keyCode?: string; x?: number; y?: number; button?: 'left'; clickCount?: number }

/** Teclas y clics de verdad en la vista propia. */
const enviar = (eventos: Evento[]) =>
  app.evaluate(({ webContents }, lista) => {
    const w = webContents.getAllWebContents().find((x) => x.getType() === 'webview')
    w?.focus()
    for (const e of lista) w?.sendInputEvent(e as Electron.MouseInputEvent & Electron.KeyboardInputEvent)
  }, eventos)
const tecla = (keyCode: string) =>
  enviar([
    { type: 'keyDown', keyCode },
    { type: 'keyUp', keyCode },
  ])
/** En el mundo de la página del plugin (lo que ve su código). */
const enVista = <T>(js: string): Promise<T> =>
  app.evaluate(async ({ webContents }, codigo) => {
    const w = webContents.getAllWebContents().find((x) => x.getType() === 'webview')
    return w && !w.isLoading() ? w.executeJavaScript(codigo) : null
  }, js) as Promise<T>
const capa = (clase: string) =>
  enVista<string>(
    `document.querySelector('iridium-revision')?.shadowRoot?.querySelector('${clase}')?.textContent ?? ''`,
  )
const comentando = () => enVista<boolean>(`!!document.querySelector('iridium-revision')`)

async function seccion(nombre: string) {
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: nombre })
    .click()
}

test.setTimeout(150_000)

test.beforeAll(async () => {
  await mkdir(join(process.cwd(), 'tests', 'e2e', '.tmp'), { recursive: true })
  base = await mkdtemp(join(process.cwd(), 'tests', 'e2e', '.tmp', 't300-'))
  raiz = join(base, 'PROYECTOS')
  const datos = join(base, 'datos')
  const alfa = join(raiz, 'Alfa')
  for (const [ruta, texto] of Object.entries({
    '.proyecto.json': ficha,
    'docs/estado.md': estado,
    '.iridium/plugins/pizarra/plugin.json': JSON.stringify({
      contrato: 1,
      nombre: 'Pizarra',
      vista: 'propia',
    }),
    '.iridium/plugins/pizarra/plugin.js': PIZARRA,
    '.iridium/plugins/casos/plugin.json': JSON.stringify({ contrato: 1, nombre: 'Casos' }),
    '.iridium/plugins/casos/plugin.js': LISTA,
  })) {
    await mkdir(join(alfa, ruta, '..'), { recursive: true })
    await writeFile(join(alfa, ruta), texto)
  }
  await mkdir(datos, { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  // La extensión ya copiada en los datos, con la capa abierta para leerla y el puerto de la prueba.
  const extension = join(datos, 'extension')
  await cp(join(process.cwd(), 'out', 'extension'), extension, { recursive: true })
  for (const [n, de, a] of [
    ['sw', 'const PUERTO = 47321', `const PUERTO = ${PUERTO}`],
    ['selector', 'mode: "closed"', 'mode: "open"'],
    ['inyectado', 'mode: "closed"', 'mode: "open"'],
  ] as const) {
    const archivo = join(extension, 'js', `${n}.js`)
    const antes = await readFile(archivo, 'utf8')
    expect(antes).toContain(de)
    await writeFile(archivo, antes.replace(de, a))
  }
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_OCULTA: '1',
    IRIDIUM_REVISION_PUERTO: String(PUERTO),
    IRIDIUM_AYUDANTE: join(extension, 'electron', 'ayudante.mjs'),
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  app = await electron.launch({ args: ['.'], env })
  win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
})

test.afterAll(async () => {
  await cerrarAbiertas()
  await app?.close()
  await rm(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

const revision = () => join(raiz, 'Alfa', 'docs', 'revision')

test('F8 en la vista propia de un plugin deja el comentario en su proyecto, con el elemento', async () => {
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await seccion('Pizarra')
  await expect
    .poll(() => enVista<number>(`document.querySelectorAll('[data-ref]').length`), { timeout: 20_000 })
    .toBe(3)

  // El código del plugin no ve el puente ni puede prender el modo con una tecla inventada.
  expect(await enVista<string>(`typeof iridiumPuente + ' ' + typeof iridiumAlternar`)).toBe(
    'undefined undefined',
  )
  await enVista(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F8' })), true`)
  await win.waitForTimeout(300)
  expect(await comentando()).toBe(false)

  const boton = win.locator('[data-seccion="plugin:pizarra"]').getByRole('button', { name: /^Coment/ })
  await boton.click()
  await expect(boton).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(() => capa('.aviso')).toContain('Comentando en Alfa')

  const r = await enVista<{ x: number; y: number }>(
    `(() => { const r = document.querySelector('[data-ref="nodo-2"] .titulo-fila').getBoundingClientRect(); return { x: Math.round(r.x + 8), y: Math.round(r.y + r.height / 2) } })()`,
  )
  await enviar([
    { type: 'mouseMove', ...r },
    { type: 'mouseDown', ...r, button: 'left', clickCount: 1 },
    { type: 'mouseUp', ...r, button: 'left', clickCount: 1 },
  ])
  await expect.poll(() => capa('.tarjeta')).toContain('Alfa')
  // El clic eligió: al plugin no le llegó.
  expect(await enVista<number>('window.toques')).toBe(0)
  await enviar([...'pagar va al final'].map((c) => ({ type: 'char', keyCode: c })))
  await win.waitForTimeout(500)
  await win.screenshot({ path: 'test-results/t300-vista-propia.png' })
  await tecla('Return')
  await expect.poll(() => capa('.tarjeta'), { timeout: 15_000 }).toContain('Guardado en Alfa')

  const md = await readFile(join(revision(), 'R-1.md'), 'utf8')
  expect(md).toContain('**Plugin:** `pizarra`')
  expect(md).toContain('ref `nodo-2`')
  expect(md).toContain('pagar va al final')
  expect((await stat(join(revision(), 'R-1.png'))).size).toBeGreaterThan(300)

  // Esc sale, F8 vuelve a prender y a apagar; el botón lo sigue.
  await expect.poll(() => capa('.tarjeta')).toBe('')
  await tecla('Escape')
  await expect(boton).toHaveAttribute('aria-pressed', 'false')
  await tecla('F8')
  await expect(boton).toHaveAttribute('aria-pressed', 'true')
  // Con el modo prendido, una tecla o un clic inventados por el plugin no lo apagan ni abren la tarjeta.
  await enVista(
    `window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })), document.querySelector('[data-ref="nodo-1"]').click(), true`,
  )
  await win.waitForTimeout(400)
  expect(await comentando()).toBe(true)
  expect(await capa('.tarjeta')).toBe('')
  await tecla('F8')
  await expect(boton).toHaveAttribute('aria-pressed', 'false')
  expect(await comentando()).toBe(false)
})

test('F8 en un panel de piezas: va al proyecto del plugin, con la fila', async () => {
  await seccion('Casos')
  const panel = win.locator('[data-seccion="plugin:casos"]')
  await expect(panel.getByText('Suma dos números')).toBeVisible({ timeout: 20_000 })
  const capaIridium = win.locator('iridium-revision')
  // La extensión puede tardar en entrar en la ventana: se toca hasta que aparece.
  await expect
    .poll(
      async () => {
        if (await capaIridium.count()) return true
        await panel.getByRole('button', { name: 'Comentar' }).click()
        await win.waitForTimeout(600)
        return (await capaIridium.count()) > 0
      },
      { timeout: 25_000 },
    )
    .toBe(true)
  // Ya se sabe de quién es: el aviso no pregunta por la app.
  await expect(capaIridium.locator('.aviso')).toContainText('Comentando en Alfa')
  await panel.getByText('Suma dos números').click()
  const tarjeta = capaIridium.locator('.tarjeta')
  await expect(tarjeta).toContainText('Alfa')
  await expect(tarjeta).not.toContainText('¿De qué proyecto')
  await expect(tarjeta.locator('.que')).toHaveText('caso-7 › span')
  await tarjeta.locator('textarea').fill('dime cuánto tarda')
  await win.screenshot({ path: 'test-results/t300-piezas.png' })
  await tarjeta.locator('textarea').press('Enter')
  await expect(tarjeta).toContainText('Guardado en Alfa', { timeout: 15_000 })
  const md = await readFile(join(revision(), 'R-2.md'), 'utf8')
  expect(md).toContain('**Plugin:** `casos`')
  expect(md).toContain('ref `caso-7`')
  await expect(tarjeta).toBeHidden()
  await win.keyboard.press('Escape')
  await expect(capaIridium).toHaveCount(0)
})

test('en Revisión, el comentario dice el plugin y abre su sección', async () => {
  await seccion('Revisión')
  const fila = win.locator('.rv-fila', { hasText: 'pagar va al final' })
  await expect(fila).toContainText('el plugin pizarra')
  await fila.locator('.rv-abrir').click()
  await win.waitForTimeout(400)
  await win.screenshot({ path: 'test-results/t300-revision.png' })
  await win.getByRole('button', { name: 'el plugin pizarra' }).click()
  await expect(win.locator('[data-seccion="plugin:pizarra"]')).toBeVisible()
})
