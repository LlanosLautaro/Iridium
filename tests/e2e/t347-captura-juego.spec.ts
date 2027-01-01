// T-347 (D-413) con la app abierta: en un juego, Diseño muestra la captura del motor de una pantalla aprobada, deja ver
// la maqueta, dice cuál falta aprobar, se pone al día sola con su punto y se comenta con F8; una pregunta que la cita la
// muestra en la Bandeja. En una app con los mismos archivos nada cambia.
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { crc32, deflateSync } from 'node:zlib'
import { type ElectronApplication, expect, type Locator, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

const PUERTO = 47394
let base: string
let raiz: string
let app: ElectronApplication
let win: Page

/** Un PNG de 1600 × 900 de un color. */
function png(r: number, g: number, b: number): Buffer {
  const trozo = (tipo: string, datos: Buffer) => {
    const cuerpo = Buffer.concat([Buffer.from(tipo, 'latin1'), datos])
    const largo = Buffer.alloc(4)
    largo.writeUInt32BE(datos.length)
    const suma = Buffer.alloc(4)
    suma.writeUInt32BE(crc32(cuerpo))
    return Buffer.concat([largo, cuerpo, suma])
  }
  const cab = Buffer.alloc(13)
  cab.writeUInt32BE(1600, 0)
  cab.writeUInt32BE(900, 4)
  cab.set([8, 2, 0, 0, 0], 8)
  const fila = Buffer.concat([Buffer.from([0]), Buffer.alloc(4800, Buffer.from([r, g, b]))])
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    trozo('IHDR', cab),
    trozo('IDAT', deflateSync(Buffer.concat(Array(900).fill(fila)))),
    trozo('IEND', Buffer.alloc(0)),
  ])
}

const diseno = (p: string, ...r: string[]) => join(raiz, p, 'docs', 'diseno', ...r)
const mini = (archivo: string) => win.locator(`[data-seccion="diseno"] .di-mini[data-archivo="${archivo}"]`)

/** El color del centro de una imagen: cuál de los tres manda. */
const color = (img: Locator) =>
  img.evaluate((el: HTMLImageElement) => {
    const c = document.createElement('canvas')
    c.width = el.naturalWidth
    c.height = el.naturalHeight
    const x = c.getContext('2d') as CanvasRenderingContext2D
    x.drawImage(el, 0, 0)
    const [r = 0, g = 0, b = 0] = x.getImageData(c.width / 2, c.height / 2, 1, 1).data
    return r > 150 && g < 90
      ? 'rojo'
      : b > 150 && r < 90
        ? 'azul'
        : g > 150 && r < 90
          ? 'verde'
          : `${r},${g},${b}`
  })

function enLaGrande<T>(js: string): Promise<T> {
  return app.evaluate(async ({ webContents }, codigo) => {
    const w = webContents.getAllWebContents().find((x) => x.getType() === 'webview')
    if (!w) throw new Error('No hay webview')
    return w.executeJavaScript(codigo)
  }, js) as Promise<T>
}
type Evento = { type: string; keyCode?: string; x?: number; y?: number; button?: 'left'; clickCount?: number }
const enviar = (eventos: Evento[]) =>
  app.evaluate(({ webContents }, lista) => {
    const w = webContents.getAllWebContents().find((x) => x.getType() === 'webview')
    w?.focus()
    for (const e of lista) w?.sendInputEvent(e as Electron.MouseInputEvent & Electron.KeyboardInputEvent)
  }, eventos)
const tecla = (keyCode: string): Evento[] => [
  { type: 'keyDown', keyCode },
  { type: 'keyUp', keyCode },
]
const capa = (clase: string) =>
  `document.querySelector('iridium-revision')?.shadowRoot?.querySelector('${clase}')?.textContent ?? ''`

async function entrar(proyecto: string, seccion: string) {
  const inicio = win.locator('.tarjeta', { hasText: proyecto })
  if (!(await inicio.isVisible())) await win.keyboard.press('Control+Home').catch(() => {})
  await inicio.click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: seccion })
    .click()
}

test.beforeEach(async () => {
  await mkdir(join(process.cwd(), 'tests', 'e2e', '.tmp'), { recursive: true })
  base = await mkdtemp(join(process.cwd(), 'tests', 'e2e', '.tmp', 't347-'))
  raiz = join(base, 'PROYECTOS')
  const datos = join(base, 'datos')
  await mkdir(datos, { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  for (const [p, tipo] of [
    ['Alfa', 'juego'],
    ['Beta', undefined],
  ] as const) {
    await cp(join(process.cwd(), 'tests', 'muestras', 'diseno'), join(raiz, p), { recursive: true })
    await writeFile(
      join(raiz, p, '.proyecto.json'),
      JSON.stringify({
        version: 1,
        descripcion: 'Un proyecto',
        estado: 'en-desarrollo',
        ...(tipo ? { tipo } : {}),
      }),
    )
    await writeFile(
      join(raiz, p, 'docs', 'estado.md'),
      '# Estado del proyecto\n\n**Última actualización:** 2026-12-24\n\n## Preguntas abiertas\n- **Q-1 — ¿Apruebas la nota como está en el juego?**\n  Tipo: decisión\n  Decide: Si la pantalla queda así: `diseno/app-hoy/nota.png`.\n  Contexto: Ya está hecha en el motor.\n  Opciones:\n  A) Sí (recomendada: es igual) — manda la captura\n  B) No — se corrige en el juego\n\n## Próximo paso\nSeguir.\n',
    )
    await mkdir(diseno(p, 'app-hoy'))
    await writeFile(diseno(p, 'app-hoy', 'lista.png'), png(220, 20, 20))
    await writeFile(diseno(p, 'app-hoy', 'nota.png'), png(20, 20, 220))
  }
  await writeFile(diseno('Alfa', 'app-hoy', 'mapa.png'), png(20, 200, 20))
  const indice = diseno('Alfa', 'README.md')
  await writeFile(
    indice,
    `${(await readFile(indice, 'utf8')).trimEnd()}\n| Mapa | Cuenta | app-hoy/mapa.png | — |\n`,
  )
  const extension = join(base, 'extension')
  await cp(join(process.cwd(), 'out', 'extension'), extension, { recursive: true })
  const cambiar = async (archivo: string, a: string, b: string) =>
    writeFile(archivo, (await readFile(archivo, 'utf8')).replace(a, b))
  await cambiar(join(extension, 'js', 'sw.js'), 'const PUERTO = 47321', `const PUERTO = ${PUERTO}`)
  for (const n of ['selector', 'inyectado'])
    await cambiar(join(extension, 'js', `${n}.js`), 'mode: "closed"', 'mode: "open"')
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION_PUERTO: String(PUERTO),
    IRIDIUM_AYUDANTE: join(extension, 'electron', 'ayudante.mjs'),
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  app = await electron.launch({ args: ['.'], env })
  win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
})
test.afterEach(async () => {
  await cerrarAbiertas()
  await app?.close()
  await rm(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('en un juego manda la captura aprobada, se pasa a la maqueta y se pone al día sola', async () => {
  await entrar('Alfa', 'Diseño')
  const lista = mini('pantallas/lista.html')
  await expect(lista.locator('.di-que')).toHaveText('En el juego · 8 nov')
  await expect(lista.locator('img[data-captura]')).toBeVisible({ timeout: 10_000 })
  expect(await color(lista.locator('img[data-captura]'))).toBe('rojo')
  await expect(mini('pantallas/nota.html').locator('.di-que')).toHaveText('Captura sin aprobar')
  const nota = mini('pantallas/nota.html').locator('img[data-captura]')
  await expect(nota).toBeVisible({ timeout: 10_000 })
  expect(await color(nota)).not.toBe('azul')
  const mapa = mini('app-hoy/mapa.png').locator('img[data-captura]')
  await expect(mapa).toBeVisible({ timeout: 10_000 })
  expect(await color(mapa)).toBe('verde')
  await win.screenshot({ path: 'test-results/t347-lienzo.png' })

  // La grande: la captura entera, con su fecha; de ahí a la maqueta y de vuelta.
  await lista.click()
  const cab = win.locator('.di-grande-cab')
  await expect(cab).toContainText('Lista · 1 de 4 · captura del 8 nov')
  await expect
    .poll(() => enLaGrande<string>('document.images[0]?.src ?? ""').catch(() => ''))
    .toContain('lista.png')
  // Entra entera en el cuadro, sin barras para correrla.
  expect(
    await enLaGrande<boolean>(
      'document.images[0].getBoundingClientRect().width <= innerWidth + 1 && document.images[0].getBoundingClientRect().height <= innerHeight + 1',
    ),
  ).toBe(true)
  await win.screenshot({ path: 'test-results/t347-captura.png' })
  await cab.getByRole('button', { name: 'Maqueta', exact: true }).click()
  await expect.poll(() => enLaGrande<string>('document.title').catch(() => '')).toBe('Lista')
  await expect(cab).not.toContainText('captura del')
  await win.screenshot({ path: 'test-results/t347-maqueta.png' })
  await cab.getByRole('button', { name: 'En el juego' }).click()
  await expect(cab).toContainText('captura del 8 nov')

  // Las flechas: la que falta aprobar abre en su maqueta y ofrece la captura; la que es solo captura, no ofrece más.
  await win.getByRole('button', { name: 'Siguiente' }).click()
  await expect(cab).toContainText('Nota abierta · 2 de 4')
  await expect(cab).not.toContainText('captura del')
  await cab.getByRole('button', { name: 'En el juego' }).click()
  await expect(cab).toContainText('sin aprobar')
  await win.getByRole('button', { name: 'Siguiente' }).click()
  await win.getByRole('button', { name: 'Siguiente' }).click()
  await expect(cab).toContainText('Mapa · 4 de 4 · captura del')
  await expect(cab.getByRole('button', { name: 'Tres opciones' })).toHaveCount(0)
  await expect(cab.getByRole('button', { name: 'Maqueta', exact: true })).toHaveCount(0)
  await win.getByRole('button', { name: 'Siguiente' }).click()
  await expect(cab).toContainText('Lista · 1 de 4 · captura del 8 nov')
  await win.getByRole('button', { name: 'Volver', exact: true }).click()
  await expect(lista).toBeFocused()

  // La IA reemplaza la captura: la miniatura cambia sola y lleva el punto; mirarla lo saca.
  await writeFile(diseno('Alfa', 'app-hoy', 'lista.png'), png(20, 210, 20))
  await expect(lista.locator('.di-punto')).toBeVisible({ timeout: 10_000 })
  await expect.poll(() => color(lista.locator('img[data-captura]')), { timeout: 10_000 }).toBe('verde')
  await lista.click()
  await win.getByRole('button', { name: 'Volver', exact: true }).click()
  await expect(lista.locator('.di-punto')).toHaveCount(0)
})

test('una app con los mismos archivos sigue igual', async () => {
  await entrar('Beta', 'Diseño')
  await expect(mini('pantallas/lista.html').locator('.di-que')).toHaveText('En la app')
  await expect(mini('pantallas/nota.html').locator('.di-que')).toHaveText('Propuesta')
  const lista = mini('pantallas/lista.html').locator('img[data-captura]')
  await expect(lista).toBeVisible({ timeout: 10_000 })
  expect(await color(lista)).not.toBe('rojo')
  await mini('pantallas/lista.html').click()
  await expect(win.locator('.di-grande-cab')).toContainText('Lista · 1 de 3')
  await expect(win.locator('.di-grande-cab').getByRole('button', { name: 'En el juego' })).toHaveCount(0)
  // Una pregunta que nombra la captura tampoco la muestra (lo encontró el evaluador).
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Bandeja' })
    .click()
  await expect(win.getByText('¿Apruebas la nota como está en el juego?')).toBeVisible()
  await expect(win.locator('[data-maqueta]')).toHaveCount(0)
})

test('F8 sobre la captura deja el comentario en el juego, y una pregunta que la cita la muestra', async () => {
  await entrar('Alfa', 'Diseño')
  await mini('pantallas/lista.html').click()
  await expect
    .poll(() => enLaGrande<string>('document.images[0]?.src ?? ""').catch(() => ''))
    .toContain('lista.png')
  await expect
    .poll(
      async () => {
        await enviar(tecla('F8'))
        for (let i = 0; i < 15; i++) {
          const aviso = await enLaGrande<string>(capa('.aviso')).catch(() => '')
          if (aviso.includes('Comentando en')) return aviso
          await win.waitForTimeout(100)
        }
        if (await enLaGrande<boolean>("!!document.querySelector('iridium-revision')").catch(() => false))
          await enviar(tecla('F8'))
        return ''
      },
      { timeout: 25_000 },
    )
    .toContain('Comentando en Alfa')
  const c = await enLaGrande<{ x: number; y: number }>(
    '({ x: Math.round(innerWidth / 2), y: Math.round(innerHeight / 2) })',
  )
  await enviar([
    { type: 'mouseMove', ...c },
    { type: 'mouseDown', ...c, button: 'left', clickCount: 1 },
    { type: 'mouseUp', ...c, button: 'left', clickCount: 1 },
  ])
  await expect.poll(() => enLaGrande<string>(capa('.tarjeta')).catch(() => '')).toContain('Alfa')
  await enviar([...'más oscura'].map((k) => ({ type: 'char', keyCode: k })))
  await win.waitForTimeout(900)
  await win.screenshot({ path: 'test-results/t347-f8.png' })
  await enviar(tecla('Return'))
  const nota = join(raiz, 'Alfa', 'docs', 'revision', 'R-1.md')
  await expect.poll(() => readFile(nota, 'utf8').catch(() => ''), { timeout: 15_000 }).toContain('más oscura')
  expect(await readFile(nota, 'utf8')).toContain('**Maqueta:** `docs/diseno/app-hoy/lista.png`')

  const secciones = win.getByRole('navigation', { name: 'Secciones del proyecto' })
  await secciones.getByRole('button', { name: 'Revisión' }).click()
  await expect(win.getByText('la captura app-hoy/lista.png')).toBeVisible()
  await secciones.getByRole('button', { name: 'Bandeja' }).click()
  const citada = win.locator('[data-maqueta="app-hoy/nota.png"]')
  await expect(citada).toBeVisible()
  await expect(win.locator('.nombre-maqueta')).toHaveText('Nota abierta · en el juego')
  await expect(win.locator('.cab-citado .que').first()).toHaveText('1 captura')
  await win.waitForTimeout(500)
  await citada.scrollIntoViewIfNeeded()
  await win.screenshot({ path: 'test-results/t347-bandeja.png' })
  await citada.click()
  await win.getByRole('button', { name: 'Abrir en Diseño' }).click()
  await expect(win.locator('.di-grande-cab')).toContainText('Nota abierta · 2 de 4 · captura del')
})
