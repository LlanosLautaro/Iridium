// R-I2 de la Revisión (modulos/revision/diseno-tecnico.md › Pruebas): Edge con la extensión sobre una app de prueba e
// Iridium con datos aparte y el motor falso. Enviar ahora sin sesión y con el proyecto abierto (el mensaje entra a la
// conversación como tarjeta); la sección Revisión con su contador, la lista, el detalle, el enlace a Archivos en la
// línea; la IA lo cierra y pasa a Hechos; se reabre con una nota; un proyecto Electron sin la línea.
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import {
  type BrowserContext,
  chromium,
  type ElectronApplication,
  expect,
  type Page,
  test,
} from '@playwright/test'
import react from '@vitejs/plugin-react'
import { createServer, type ViteDevServer } from 'vite'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

const PUERTO = 47391
const PUERTO_APP = 5293
const SALIDA = join(process.cwd(), 'tools', 'salida')

let base: string
let raiz: string
let datos: string
let vite: ViteDevServer
let navegador: BrowserContext
let pagina: Page
let iridium: ElectronApplication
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

const capa = () => pagina.locator('iridium-revision')
const tarjeta = () => capa().locator('.tarjeta')
const revisionAlfa = () => join(raiz, 'Alfa', 'docs', 'revision')
const seccion = () => win.locator('[data-seccion="revision"]')
const botonRevision = () =>
  win.getByRole('navigation', { name: 'Secciones del proyecto' }).getByRole('button', { name: /^Revisión/ })

/** Comenta el botón de la app; `enviar` usa Ctrl+Enter (Enviar ahora). */
async function comentar(texto: string, enviar: boolean): Promise<void> {
  await pagina.keyboard.press('F8')
  await pagina.click('#objetivo')
  await expect(tarjeta().locator('textarea')).toBeFocused()
  await pagina.keyboard.type(texto)
  // Como una persona: la pista de React tiene que estar lista.
  await pagina.waitForTimeout(700)
  await pagina.keyboard.press(enviar ? 'Control+Enter' : 'Enter')
}

test.beforeAll(async () => {
  await mkdir(join(process.cwd(), 'tests', 'e2e', '.tmp'), { recursive: true })
  base = await mkdtemp(join(process.cwd(), 'tests', 'e2e', '.tmp', 'r2-'))
  raiz = join(base, 'PROYECTOS')
  datos = join(base, 'datos')
  await mkdir(datos, { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  const alfa = join(raiz, 'Alfa')
  await cp(join(process.cwd(), 'tests', 'e2e', 'app-revision'), alfa, { recursive: true })
  await writeFile(join(alfa, '.proyecto.json'), ficha)
  await mkdir(join(alfa, 'docs'), { recursive: true })
  await writeFile(
    join(alfa, 'docs', 'estado.md'),
    '# Estado\n\n## Hito actual\n7 — Construcción\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n',
  )
  // Un proyecto Electron que todavía no carga la línea de la Revisión.
  const gamma = join(raiz, 'Gamma')
  await mkdir(join(gamma, 'src'), { recursive: true })
  await writeFile(join(gamma, '.proyecto.json'), ficha)
  await writeFile(join(gamma, 'package.json'), JSON.stringify({ devDependencies: { electron: '44.0.0' } }))
  await writeFile(join(gamma, 'src', 'main.ts'), "import { app } from 'electron'\n")
  // Sigue el framework: una carpeta simple no tiene Revisión (D-095).
  await mkdir(join(gamma, 'docs'), { recursive: true })
  await writeFile(
    join(gamma, 'docs', 'estado.md'),
    '# Estado\n\n## Hito actual\n7 — Construcción\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n',
  )

  const extension = join(base, 'extension')
  await cp(join(process.cwd(), 'out', 'extension'), extension, { recursive: true })
  const sw = join(extension, 'js', 'sw.js')
  await writeFile(
    sw,
    (await readFile(sw, 'utf8')).replace('const PUERTO = 47321', `const PUERTO = ${PUERTO}`),
  )
  const sel = join(extension, 'js', 'selector.js')
  await writeFile(sel, (await readFile(sel, 'utf8')).replace(`mode: "closed"`, `mode: "open"`))

  vite = await createServer({
    configFile: false,
    root: alfa,
    plugins: [react()],
    server: { port: PUERTO_APP, strictPort: true },
    logLevel: 'warn',
  })
  await vite.listen()

  navegador = await chromium.launchPersistentContext('', {
    channel: 'msedge',
    headless: true,
    viewport: { width: 1280, height: 800 },
    args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`],
  })
  pagina = navegador.pages()[0] ?? (await navegador.newPage())

  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '150',
    IRIDIUM_REVISION_PUERTO: String(PUERTO),
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  iridium = await electron.launch({ args: ['.'], env })
  win = await iridium.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await expect
    .poll(async () => (await fetch(`http://127.0.0.1:${PUERTO}/estado`).catch(() => null))?.status ?? 0, {
      timeout: 15_000,
    })
    .toBe(403)

  await pagina.goto(`http://localhost:${PUERTO_APP}/`)
  await expect(pagina.locator('#objetivo')).toBeVisible()
  await pagina.waitForTimeout(400)
})

test.afterAll(async () => {
  await cerrarAbiertas()
  await iridium?.close()
  await navegador?.close()
  await vite?.close()
  await rm(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('Enviar ahora sin el proyecto abierto en Iridium: queda guardado y la tarjeta lo dice', async () => {
  await comentar('el botón queda muy pegado al título; separalo', true)
  await expect(tarjeta()).toContainText('Guardado como R-1')
  await expect(tarjeta()).toContainText('No hay una sesión abierta en Alfa')
  await pagina.screenshot({ path: join(SALIDA, 'revision-r2-sin-sesion.png') })
  const md = await readFile(join(revisionAlfa(), 'R-1.md'), 'utf8')
  expect(md).not.toContain('enviado a la sesión')
  await pagina.keyboard.press('Escape')
  await pagina.keyboard.press('F8')
  await expect(capa()).toHaveCount(0)
})

test('Revisión en Iridium: el contador en gris, la lista con la captura y el detalle', async () => {
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await expect(botonRevision()).toHaveAttribute('aria-label', /^Revisión, 1 abierto/)
  await expect(botonRevision().locator('.punto')).not.toHaveClass(/ambar/)
  await botonRevision().click()
  const fila = seccion().locator('.rv-fila', { hasText: 'R-1' })
  await expect(fila).toContainText('el botón queda muy pegado')
  await expect(fila).toContainText('Tarjeta.jsx:')
  await expect(fila.locator('.cap img')).toBeVisible()
  await expect(seccion().getByRole('group', { name: 'Grupo' })).toContainText('Nuevos 1')
  await expect(seccion().locator('.rv-ayuda')).toHaveAttribute('aria-label', /conectada por última vez hoy/)
  await win.screenshot({ path: join(SALIDA, 'revision-r2-lista.png') })

  await fila.locator('.rv-abrir').click()
  await expect(seccion().locator('.rv-barra')).toContainText('R-1')
  await expect(seccion().locator('.rv-barra')).toContainText('nuevo')
  await expect(seccion().locator('.rv-historia li')).toHaveCount(1)
  await expect(seccion().locator('.rv-historia')).toContainText('dejado')
  await win.screenshot({ path: join(SALIDA, 'revision-r2-detalle.png') })

  // El archivo y la línea abren Archivos con esa línea marcada; Atrás vuelve al comentario.
  await seccion().locator('.enlace-archivo').click()
  const archivos = win.locator('[data-seccion="archivos"]')
  await expect(archivos.locator('.archivos-ruta')).toHaveText('src/Tarjeta.jsx')
  await expect(archivos.locator('.visor-codigo .marcada')).toContainText('<button')
  await win.screenshot({ path: join(SALIDA, 'revision-r2-archivo.png') })
  await archivos.getByRole('button', { name: 'Atrás' }).click()
  await expect(seccion().locator('.rv-barra')).toContainText('R-1')
})

test('Enviar ahora desde la app con el proyecto abierto: entra a la conversación como tarjeta', async () => {
  await comentar('el título tiene que ir en negrita', true)
  await expect(tarjeta()).toContainText('Enviado a la sesión de Alfa')
  await pagina.screenshot({ path: join(SALIDA, 'revision-r2-enviado.png') })
  await expect(tarjeta()).toHaveCount(0, { timeout: 3000 })
  await pagina.keyboard.press('F8')

  const com = win.locator('.hilo .msg-com')
  await expect(com).toHaveCount(1)
  await expect(com.locator('.cab')).toContainText('Comentario R-2')
  await expect(com.locator('.cab')).toContainText('Tarjeta.jsx:')
  await expect(com).toContainText('el título tiene que ir en negrita')
  await expect(com.locator('.cap img')).toBeVisible()
  const md = await readFile(join(revisionAlfa(), 'R-2.md'), 'utf8')
  expect(md).toMatch(/— enviado a la sesión/)
  // La IA (falsa) terminó su turno.
  await expect(win.locator('.barra-proyectos .proy', { hasText: 'Alfa' })).not.toContainText('Trabajando', {
    timeout: 15_000,
  })
  await expect(botonRevision()).toHaveAttribute('aria-label', /^Revisión, 2 abierto/)
  await win.screenshot({ path: join(SALIDA, 'revision-r2-conversacion.png') })

  // Tocar la tarjeta abre el comentario en Revisión.
  await com.click()
  await expect(seccion().locator('.rv-barra')).toContainText('R-2')
  await expect(seccion().locator('.rv-historia')).toContainText('enviado a la sesión')
})

test('Mandar a la IA desde Revisión, la IA lo cierra y pasa a Hechos; se reabre con una nota', async () => {
  // Atrás vuelve un paso: de R-2 (abierto desde la conversación) a R-1, que se miraba antes.
  await seccion().getByRole('button', { name: 'Atrás' }).click()
  await expect(seccion().locator('.rv-barra .rv-codigo')).toHaveText('R-1')
  // R-101: queda citado arriba del campo, sin enviar, y el botón sigue ahí; sale con lo escrito, como tarjeta.
  const citas = win.locator('.compositor .citado')
  await seccion().getByRole('button', { name: 'Mandar a la IA' }).click()
  await expect(citas).toHaveCount(1)
  await expect(citas).toContainText('Comentario R-1 ·')
  await expect(win.locator('.hilo .msg-com')).toHaveCount(1)
  await expect(seccion().getByRole('button', { name: 'Mandar a la IA' })).toBeVisible()
  await win.screenshot({ path: join(SALIDA, 'revision-r101-citado.png') })
  const mensaje = win.getByRole('textbox', { name: 'Mensaje para la IA' })
  await mensaje.fill('Fijate también en el celular')
  await mensaje.press('Enter')
  await expect(win.locator('.hilo .msg-com')).toHaveCount(2)
  await expect(win.locator('.hilo')).toContainText('Fijate también en el celular')
  await expect(citas).toHaveCount(0)
  expect(await readFile(join(revisionAlfa(), 'R-1.md'), 'utf8')).not.toContain('enviado a la sesión')
  await expect(win.locator('.barra-proyectos .proy', { hasText: 'Alfa' })).not.toContainText('Trabajando', {
    timeout: 15_000,
  })

  // La IA lo cierra en el archivo, como le pide la instrucción.
  const r1 = join(revisionAlfa(), 'R-1.md')
  const md = await readFile(r1, 'utf8')
  await writeFile(
    r1,
    `${md
      .replace('**Estado:** abierto', '**Estado:** cerrado')
      .trimEnd()}\n- 2026-10-29 15:05 — cerrado por la IA: separó el título con 12 px\n`,
  )
  await expect(seccion().locator('.rv-barra')).toContainText('hecho')
  await expect(seccion().locator('.rv-historia li.cerro')).toContainText('separó el título con 12 px')
  await expect(botonRevision()).toHaveAttribute('aria-label', /^Revisión, 1 abierto/)

  await seccion().getByRole('button', { name: 'Atrás' }).click()
  await seccion()
    .getByRole('button', { name: /^Hechos/ })
    .click()
  const cerrado = seccion().locator('.rv-fila', { hasText: 'R-1' })
  await expect(cerrado.locator('.rv-hizo')).toContainText('separó el título con 12 px')
  await win.screenshot({ path: join(SALIDA, 'revision-r2-cerrados.png') })

  await cerrado.locator('.rv-abrir').click()
  await seccion().getByRole('button', { name: 'Reabrir' }).click()
  await seccion().locator('.rv-reabrir textarea').fill('en el celular sigue chico')
  await win.screenshot({ path: join(SALIDA, 'revision-r2-reabrir.png') })
  await seccion().locator('.rv-reabrir').getByRole('button', { name: 'Reabrir' }).click()
  await expect(seccion().locator('.rv-barra')).toContainText('nuevo')
  await expect(seccion().locator('.rv-historia')).toContainText('reabierto: en el celular sigue chico')
  await expect(botonRevision()).toHaveAttribute('aria-label', /^Revisión, 2 abierto/)
  expect(await readFile(r1, 'utf8')).toMatch(
    /\*\*Estado:\*\* abierto[\s\S]*— reabierto: en el celular sigue chico/,
  )
  await seccion().getByRole('button', { name: 'Atrás' }).click()
  await seccion()
    .getByRole('button', { name: /^Nuevos/ })
    .click()
  await expect(seccion().locator('.rv-fila', { hasText: 'R-1' }).locator('.rv-reabierto')).toContainText(
    'reabierto',
  )
})

test('R-9: lo que la IA deja para después queda en Anotados, no en Hechos ni entre los abiertos', async () => {
  const r1 = join(revisionAlfa(), 'R-1.md')
  const md = await readFile(r1, 'utf8')
  await writeFile(
    r1,
    `${md
      .replace('**Estado:** abierto', '**Estado:** anotado')
      .trimEnd()}\n- 2026-10-29 16:00 — anotado por la IA: \`10-operacion.md\` › Backlog (Should)\n`,
  )
  await expect(botonRevision()).toHaveAttribute('aria-label', /^Revisión, 1 abierto/)
  await seccion()
    .getByRole('button', { name: /^Anotados/ })
    .click()
  const anotado = seccion().locator('.rv-fila', { hasText: 'R-1' })
  await expect(anotado.locator('.rv-hizo.anotado')).toContainText('Backlog (Should)')
  await expect(seccion().getByRole('button', { name: /^Hechos/ })).toContainText('0')
  await win.screenshot({ path: join(SALIDA, 'revision-r9-anotados.png') })
  await anotado.locator('.rv-abrir').click()
  await expect(seccion().locator('.rv-barra')).toContainText('anotado')
  await expect(seccion().getByRole('button', { name: 'Mandar a la IA' })).toBeVisible()
  await seccion().getByRole('button', { name: 'Atrás' }).click()
})

test('un proyecto Electron sin la línea: Revisión lo dice y Pedírselo a la IA escribe el pedido sin enviarlo', async () => {
  await win.getByRole('button', { name: /^Inicio/ }).click()
  await win.locator('.tarjeta', { hasText: 'Gamma' }).click()
  await botonRevision().click()
  await expect(seccion().locator('.rv-vacia strong')).toHaveText('Sin comentarios')
  await expect(seccion().locator('.rv-electron')).toContainText('Esta app es Electron')
  await seccion().getByRole('button', { name: 'Pedírselo a la IA' }).click()
  const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
  await expect(campo).toHaveValue(/Agrega al proceso principal de la app la línea de la Revisión de Iridium/)
  await expect(campo).toBeFocused()
  await win.screenshot({ path: join(SALIDA, 'revision-r2-electron.png') })
  // No se envió: no hay conversación ni sesión trabajando.
  await expect(win.locator('.hilo .turno')).toHaveCount(0)
})
