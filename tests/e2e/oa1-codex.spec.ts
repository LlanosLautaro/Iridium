// OA-I1 con la app abierta (frente OpenAI): el selector de modelo con Claude y Codex separados, una conversación con
// Codex que se ve como tal y que, al elegir la otra IA en medio de una conversación, empieza una nueva (D-241). Con
// el motor falso y un Codex falso (IRIDIUM_FALSO_CODEX=1).
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string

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
  '# Estado\n\n## Hito actual\n7 — Construcción\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nHacer la grilla.\n'

async function abrir(codex = '1') {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_CODEX: codex,
    IRIDIUM_FALSO_PASO_MS: '30',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

async function mandar(win: Page, texto: string) {
  const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
  await campo.fill(texto)
  await campo.press('Enter')
  await expect(win.locator('.barra-proyectos .proy.elegido')).toContainText('Terminada')
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await mkdir(join(raiz, 'Alfa', 'docs'), { recursive: true })
  await writeFile(join(raiz, 'Alfa', '.proyecto.json'), ficha)
  await writeFile(join(raiz, 'Alfa', 'docs', 'estado.md'), estado)
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await rm(raiz, { recursive: true, force: true, maxRetries: 5 })
  await rm(datos, { recursive: true, force: true, maxRetries: 5 })
})

test('elegir Codex en el selector, chatear con él y volver a Claude con una conversación nueva (D-241)', async () => {
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await mandar(win, 'Hola Claude')
  await expect(win.locator('.cab-conv .nombre-conv')).not.toContainText('con Codex')

  // El selector separa Claude de OpenAI, con el plan y el uso de la cuenta de ChatGPT.
  await win.locator('.compositor').getByRole('button', { name: 'Opus' }).click()
  await expect(win.locator('.titulo-menu', { hasText: 'OpenAI · Codex' })).toContainText(
    'Plan free · usaste el 3 %',
  )
  await win.screenshot({ path: 'test-results/oa1-selector.png' })
  const mini = win.getByRole('menuitemradio', { name: /GPT falso mini/ })
  await expect(mini).toHaveAttribute('title', 'Es otra IA: empieza una conversación nueva')
  await mini.click()

  // Elegir la otra IA abre una conversación nueva, con el esfuerzo más bajo (D-242).
  await expect(win.locator('.cab-conv .nombre-conv')).toContainText('Conversación nueva')
  await expect(win.locator('.compositor .ajustes-ia')).toContainText('GPT falso mini')
  await expect(win.locator('.compositor .ajustes-ia')).toContainText('Bajo')
  await mandar(win, 'Hola Codex')
  await expect(win.locator('.cab-conv .nombre-conv')).toContainText('con Codex')
  await win.screenshot({ path: 'test-results/oa1-conversacion-codex.png' })
  const config = JSON.parse(await readFile(join(datos, 'config.json'), 'utf8'))
  expect(config.ajustesIa[join(raiz, 'Alfa')]).toEqual({ modelo: 'codex:gpt-falso-mini', esfuerzo: 'low' })

  // Volver a un modelo de Claude también empieza otra: la de Codex sigue con Codex.
  await win.locator('.compositor').getByRole('button', { name: 'GPT falso mini' }).click()
  await win.getByRole('menuitemradio', { name: /^Opus/ }).click()
  await expect(win.locator('.cab-conv .nombre-conv')).toContainText('Conversación nueva')
  await mandar(win, 'Hola de nuevo, Claude')
  await expect(win.locator('.cab-conv .nombre-conv')).not.toContainText('con Codex')
  await app.close()
})

test('sin cuenta de ChatGPT el selector es el de siempre', async () => {
  const { app, win } = await abrir('0')
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win.locator('.compositor').getByRole('button', { name: 'Opus' }).click()
  await expect(win.locator('.titulo-menu', { hasText: 'Modelo de esta conversación' })).toBeVisible()
  await expect(win.locator('.titulo-menu', { hasText: 'OpenAI' })).toHaveCount(0)
  await app.close()
})
