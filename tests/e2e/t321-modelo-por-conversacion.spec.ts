// T-321 con la app abierta: cada conversación recuerda su modelo. Volver a una desde el reloj, o con «Volver a la
// anterior», pone el suyo en el selector. Motor falso y Codex falso.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string
let app: ElectronApplication | null = null

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await mkdir(join(raiz, 'Alfa', 'docs'), { recursive: true })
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
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await app?.close().catch(() => {})
  app = null
  for (const c of [raiz, datos])
    await rm(c, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

async function abrir(): Promise<Page> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_CODEX: '1',
    IRIDIUM_FALSO_PASO_MS: '30',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  return win
}

const selector = (win: Page) => win.locator('.compositor .ajustes-ia')

async function elegirModelo(win: Page, nombre: RegExp) {
  await selector(win).getByRole('button').first().click()
  await win.getByRole('menuitemradio', { name: nombre }).click()
}

async function mandar(win: Page, texto: string) {
  const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
  await campo.fill(texto)
  await campo.press('Enter')
  await expect(win.locator('.hilo')).toContainText(texto)
  await expect(win.locator('.barra-proyectos .proy.elegido')).toContainText('Terminada')
}

test('volver a una conversación trae su modelo (T-321)', async () => {
  const win = await abrir()
  await elegirModelo(win, /^Haiku/)
  await mandar(win, 'Primera charla')
  await win.getByRole('button', { name: 'Nueva', exact: true }).first().click()
  await elegirModelo(win, /^Opus/)
  await mandar(win, 'Segunda charla')
  await expect(selector(win)).toContainText('Opus')

  // Desde el reloj, la primera vuelve con Haiku.
  await win.getByRole('button', { name: 'Conversaciones anteriores', exact: true }).click()
  await win
    .locator('.anteriores [role="menu"]')
    .getByRole('menuitem', { name: /Primera charla/ })
    .click()
  await expect(win.locator('.hilo')).toContainText('Primera charla')
  await expect(selector(win)).toContainText('Haiku')
  await win.screenshot({ path: 'test-results/t321-primera.png' })

  // Una nueva con un modelo de la otra IA, sin empezarla: «Volver a la anterior» deja Haiku.
  await elegirModelo(win, /GPT falso mini/)
  await expect(selector(win)).toContainText('GPT falso mini')
  await win.getByRole('button', { name: 'Volver a la anterior' }).click()
  await expect(win.locator('.hilo')).toContainText('Primera charla')
  await expect(selector(win)).toContainText('Haiku')
})

test('una de Codex se abre desde el reloj y sigue con el suyo, también lo elegido sin mandar nada (T-321)', async () => {
  const win = await abrir()
  await elegirModelo(win, /GPT falso mini/)
  await mandar(win, 'Charla con Codex')
  await expect(selector(win)).toContainText('Bajo')
  await selector(win).getByRole('button').nth(1).click()
  await win.getByRole('menuitemradio', { name: /^Alto/ }).click()
  await expect(selector(win)).toContainText('Alto')

  // Nueva y «Volver a la anterior» no le cambian nada.
  await win.getByRole('button', { name: 'Nueva', exact: true }).first().click()
  await expect(selector(win)).not.toContainText('GPT falso mini')
  await win.getByRole('button', { name: 'Volver a la anterior' }).click()
  await expect(selector(win)).toContainText('GPT falso mini')
  await expect(selector(win)).toContainText('Alto')

  // De una de Claude a la de Codex, desde el reloj.
  await win.getByRole('button', { name: 'Nueva', exact: true }).first().click()
  await elegirModelo(win, /^Haiku/)
  await mandar(win, 'Charla con Claude')
  await win.getByRole('button', { name: 'Conversaciones anteriores', exact: true }).click()
  await win
    .locator('.anteriores [role="menu"]')
    .getByRole('menuitem', { name: /Charla con Codex/ })
    .click()
  await expect(win.locator('.hilo')).toContainText('Charla con Codex')
  await expect(selector(win)).toContainText('GPT falso mini')
  await expect(selector(win)).toContainText('Alto')
  await mandar(win, 'Sigo con Codex')
  await expect(win.locator('.cab-conv .nombre-conv')).toContainText('con Codex')
})
