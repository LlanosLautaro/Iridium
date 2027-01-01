// T-229 con la app abierta (R-184): en Ajustes › IA, «Con qué empieza» elige la IA preferida y el modelo preferido de
// cada una; lo elegido en el chat de Alfa vale para su conversación y Nueva vuelve al preferido. Elegir en el chat un
// modelo de la otra IA abre una conversación nueva con ese modelo, no con el preferido. Motor falso y Codex falso.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string
let abiertas: ElectronApplication[] = []

const ficha = JSON.stringify({
  version: 1,
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
  icono: null,
  archivado: false,
  reemplazadoPor: null,
})

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_CODEX: '1',
    IRIDIUM_FALSO_PASO_MS: '30',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abiertas.push(app)
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

const leerConfig = async () => JSON.parse(await readFile(join(datos, 'config.json'), 'utf8'))

async function mandar(win: Page, texto: string) {
  const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
  await campo.fill(texto)
  await campo.press('Enter')
  await expect(win.locator('.barra-proyectos .proy.elegido')).toContainText('Terminada')
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await mkdir(join(raiz, 'Alfa', 'docs'), { recursive: true })
  await writeFile(join(raiz, 'Alfa', '.proyecto.json'), ficha)
  await writeFile(
    join(datos, 'config.json'),
    // En el chat de Alfa se había elegido Haiku para una tarea.
    JSON.stringify({
      version: 1,
      raiz,
      ajustesIa: { [join(raiz, 'Alfa')]: { modelo: 'haiku', esfuerzo: null } },
    }),
  )
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await Promise.all(abiertas.map((a) => a.close().catch(() => {})))
  abiertas = []
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('el preferido se elige en Ajustes › IA y Nueva vuelve a él (T-229)', async () => {
  const { app, win } = await abrir()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()

  // Ajustes › IA: Claude preferido, con Opus en Alto; Codex con su modelo.
  await win.keyboard.press('Control+,')
  const dialogo = win.getByRole('dialog')
  await dialogo.getByRole('button', { name: 'IA', exact: true }).click()
  const bloque = dialogo.locator('.ia-preferida')
  await expect(bloque).toContainText('Con qué empieza')
  await bloque.getByRole('combobox', { name: 'Modelo preferido de Claude' }).selectOption({ label: 'Opus' })
  await bloque.getByRole('combobox', { name: 'Esfuerzo preferido de Claude' }).selectOption({ label: 'Alto' })
  await expect
    .poll(async () => (await leerConfig()).iaPreferida)
    .toMatchObject({ ia: 'claude', claude: { modelo: 'opus', esfuerzo: 'high' } })
  await bloque.scrollIntoViewIfNeeded()
  await win.screenshot({ path: 'test-results/t229-ajustes.png' })
  await win.keyboard.press('Escape')

  // En Alfa el chat sigue con Haiku (lo elegido para esa conversación); Nueva vuelve a Opus en Alto.
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  const selector = win.locator('.compositor .ajustes-ia')
  await expect(selector).toContainText('Haiku')
  await mandar(win, 'Hola')
  await win.getByRole('button', { name: 'Nueva', exact: true }).first().click()
  await expect(selector).toContainText('Opus')
  await expect(selector).toContainText('Alto')
  await expect.poll(async () => (await leerConfig()).ajustesIa[join(raiz, 'Alfa')]).toBeUndefined()
  await win.screenshot({ path: 'test-results/t229-nueva.png' })

  // Elegir en el chat un modelo de Codex abre una conversación nueva con él, no con el preferido.
  await selector.getByRole('button', { name: 'Opus' }).click()
  await win.getByRole('menuitemradio', { name: /GPT falso mini/ }).click()
  await expect(selector).toContainText('GPT falso mini')
  await expect
    .poll(async () => (await leerConfig()).ajustesIa[join(raiz, 'Alfa')]?.modelo)
    .toBe('codex:gpt-falso-mini')
  await app.close()
})

test('con Codex preferido, una conversación nueva empieza con su modelo', async () => {
  const { app, win } = await abrir()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  await win.keyboard.press('Control+,')
  const dialogo = win.getByRole('dialog')
  await dialogo.getByRole('button', { name: 'IA', exact: true }).click()
  await dialogo.locator('.ia-preferida').getByRole('radio', { name: 'Codex' }).check()
  await expect
    .poll(async () => (await leerConfig()).iaPreferida)
    .toMatchObject({ ia: 'codex', codex: { modelo: 'codex:gpt-falso-mini', esfuerzo: 'low' } })
  await win.keyboard.press('Escape')
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await mandar(win, 'Hola')
  await win.getByRole('button', { name: 'Nueva', exact: true }).first().click()
  await expect(win.locator('.compositor .ajustes-ia')).toContainText('GPT falso mini')
  await mandar(win, 'Hola, Codex')
  await expect(win.locator('.cab-conv .nombre-conv')).toContainText('con Codex')
  await app.close()
})
