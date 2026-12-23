// Lo que solo se ve en un Android de verdad (frente Android): la app instalada desde su APK se empareja con la Iridium
// entera por el cifrado nativo, el gesto Atrás vuelve sin salir de la app, un enlace del chat abre el navegador del
// teléfono y una foto sacada con la cámara llega a la PC con la respuesta. Las capturas, en `test-results/telefono-*`.
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  type AndroidDevice,
  type ElectronApplication,
  _electron as electron,
  expect,
  type Page,
  test,
} from '@playwright/test'
import {
  abrir,
  adelante,
  apagar,
  captura,
  gestoAtras,
  instalar,
  PAQUETE,
  PC,
  prender,
  tocar,
} from '../../tools/telefono.ts'
import { escribirFrentes } from '../muestras/frentes-celular'
import { conectar } from './pagina'

const PUERTO = 47392
let raiz: string
let datos: string
let app: ElectronApplication
let win: Page
let telefono: AndroidDevice
let pagina: Page
let loPrendi = false

test.beforeAll(async () => {
  test.setTimeout(360_000)
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  const docs = join(raiz, 'Alfa', 'docs')
  await mkdir(join(docs, 'diseno', 'pantallas'), { recursive: true })
  await writeFile(
    join(docs, 'estado.md'),
    '# Estado\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n- **Q-1 — ¿La galería va así?**\n  Tipo: decisión\n  Decide: cómo se ve la galería (`diseno/pantallas/galeria.html`).\n  Opciones:\n  A) Así (recomendada: entra más) — sigo\n  B) De otra forma — la rehago\n\n## Próximo paso\nSeguir.\n',
  )
  await writeFile(
    join(docs, 'diseno', 'pantallas', 'galeria.html'),
    '<!doctype html><meta charset="utf-8"><title>Galería</title><body style="font:24px sans-serif"><h1>Galería</h1><p>Una grilla de fotos</p>',
  )
  await escribirFrentes(join(raiz, 'Beta'))
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_RED: 'falso',
    IRIDIUM_CELULAR_PUERTO: String(PUERTO),
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const [recien, abierta] = await Promise.all([prender(), electron.launch({ args: ['.'], env })])
  loPrendi = recien
  app = abierta
  win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  await instalar()
  ;({ telefono, pagina } = await conectar())
})

test.afterAll(async () => {
  await telefono?.close().catch(() => {})
  await app?.close()
  if (loPrendi) await apagar()
  for (const d of [raiz, datos])
    if (d) await rm(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test.describe.configure({ mode: 'serial' })

test('se empareja con la PC escribiendo el código, cifrado', async () => {
  await win.keyboard.press('Control+,')
  await win.getByRole('dialog').getByRole('button', { name: 'Celular' }).click()
  const ajustes = win.getByRole('dialog', { name: 'Celular' })
  await ajustes.getByRole('button', { name: 'Emparejar un celular' }).click()
  const codigo = (await ajustes.locator('[data-codigo]').getAttribute('data-codigo')) ?? ''
  await pagina.getByRole('button', { name: 'Escribir el código' }).click()
  await pagina.getByLabel('Código', { exact: true }).fill(codigo)
  await pagina.getByPlaceholder('192.168.1.34').fill(`${PC}:${PUERTO}`)
  await pagina.getByRole('button', { name: 'Emparejar', exact: true }).click()
  await expect(pagina.getByText('Alfa').first()).toBeVisible({ timeout: 20_000 })
  await ajustes.getByRole('button', { name: 'Cerrar', exact: true }).first().click()
  await captura('test-results/telefono-proyectos.png')
})

test('el gesto Atrás vuelve a la lista sin salir de la app', async () => {
  await pagina.getByText('Alfa').first().click()
  await expect(pagina.getByRole('button', { name: 'Volver' })).toBeVisible()
  await gestoAtras()
  await expect(pagina.getByRole('button', { name: 'Volver' })).toHaveCount(0)
  expect(await adelante()).toContain(PAQUETE)
})

test('el gesto Atrás vuelve del camino de un frente a la lista y a Pendientes', async () => {
  await pagina.getByText('Beta').first().click()
  await pagina.getByRole('button', { name: 'Ver los frentes' }).click()
  await expect(pagina.getByText('Frentes', { exact: true })).toBeVisible()
  await captura('test-results/telefono-frentes.png')
  await pagina.getByRole('button', { name: /^Galería/ }).click()
  await expect(pagina.getByRole('heading', { name: 'Camino' })).toBeVisible()
  await captura('test-results/telefono-camino.png')
  await gestoAtras()
  await expect(pagina.getByRole('button', { name: /^Galería/ })).toBeVisible()
  await gestoAtras()
  await expect(pagina.getByRole('button', { name: 'Ver los frentes' })).toBeVisible()
  expect(await adelante()).toContain(PAQUETE)
  await gestoAtras()
  await expect(pagina.getByRole('button', { name: 'Volver' })).toHaveCount(0)
})

test('el chat general: le escribe a la PC, y Atrás va del reloj al chat y a Proyectos', async () => {
  await pagina.getByRole('button', { name: /Chat general/ }).click()
  await expect(pagina.getByText('Cuéntame una idea')).toBeVisible()
  await captura('test-results/telefono-general.png')
  await pagina.getByLabel('Mensaje para la IA').fill('Una idea del celular')
  await pagina.getByRole('button', { name: 'Enviar' }).click()
  await expect(pagina.locator('.mensaje-yo')).toContainText('Una idea del celular')
  // La misma conversación, al lado de la grilla de la PC.
  await expect(win.getByText('Una idea del celular').first()).toBeVisible()
  await pagina.getByRole('button', { name: 'Conversaciones anteriores' }).click()
  await expect(pagina.getByText('Conversaciones', { exact: true })).toBeVisible()
  await gestoAtras()
  await expect(pagina.getByLabel('Mensaje para la IA')).toBeVisible()
  await gestoAtras()
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()
  expect(await adelante()).toContain(PAQUETE)
})

test('un enlace del chat abre el navegador del teléfono', async () => {
  await pagina.getByText('Alfa').first().click()
  await pagina.getByRole('button', { name: 'Chat' }).click()
  await pagina.getByLabel('Mensaje para la IA').fill('/mi-skill [la guía](https://ejemplo.org/guia)')
  await pagina.getByRole('button', { name: 'Enviar' }).click()
  const enlace = pagina.getByRole('link', { name: 'la guía' }).last()
  await expect(enlace).toBeVisible({ timeout: 30_000 })
  // Sin esperarlo: al abrirse el navegador, la página queda atrás y Playwright no ve terminar el toque.
  void enlace.click().catch(() => {})
  await expect.poll(adelante, { timeout: 20_000 }).not.toContain(PAQUETE)
  await captura('test-results/telefono-enlace.png')
  await abrir()
  await expect.poll(adelante).toContain(PAQUETE)
})

test('una foto de la cámara llega a la PC con la respuesta', async () => {
  while (await pagina.getByRole('button', { name: 'Volver' }).count()) {
    await gestoAtras()
    await pagina.waitForTimeout(500)
  }
  await pagina.getByRole('button', { name: /Bandeja/ }).click()
  await pagina.getByText('¿La galería va así?').click()
  await pagina.getByRole('radio').first().click()
  await pagina.getByRole('button', { name: 'Cámara' }).click()
  // La primera vez, Android pregunta si Iridium puede usar la cámara.
  await tocar(/permission_allow_foreground_only_button/)
  await expect.poll(adelante, { timeout: 20_000 }).toMatch(/camera/i)
  await captura('test-results/telefono-camara.png')
  await tocar(/shutter/i)
  await tocar(/done|confirm|aceptar|listo/i)
  await expect.poll(adelante, { timeout: 20_000 }).toContain(PAQUETE)
  await captura('test-results/telefono-respuesta.png')
  await pagina.getByRole('button', { name: /^(Enviar|Responder)/ }).click()
  const respuestas = join(raiz, 'Alfa', 'docs', 'respuestas')
  await expect
    .poll(() => readFile(join(respuestas, 'Q-1.md'), 'utf8').catch(() => ''), { timeout: 20_000 })
    .toContain('A)')
  expect(await readdir(join(respuestas, 'Q-1'))).toHaveLength(1)
})
