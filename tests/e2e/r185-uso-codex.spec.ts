// R-185 y R-186 con la app abierta (frente OpenAI): con Codex, la barra de abajo muestra su uso al lado del de Claude,
// cada grupo con el nombre de su IA, y el detalle trae sus ventanas; y si Claude no tiene sesión pero Codex sí, la
// señal de Claude va en gris, sin alarma. Con el motor falso y el Codex falso (IRIDIUM_FALSO_CODEX).
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string

async function abrir(extra: Record<string, string>) {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '30',
    IRIDIUM_REVISION: 'no',
    ...extra,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await rm(raiz, { recursive: true, force: true, maxRetries: 5 })
  await rm(datos, { recursive: true, force: true, maxRetries: 5 })
})

test('con Codex, la barra muestra el uso de Claude y el de Codex, y el detalle los dos', async () => {
  const { app, win } = await abrir({ IRIDIUM_FALSO_CODEX: '1' })
  const claude = win.locator('.estado-barra .grupo-uso[data-ia="claude"]')
  const codex = win.locator('.estado-barra .grupo-uso[data-ia="codex"]')
  await expect(claude).toContainText('Claude')
  await expect(claude.locator('.medidor-uso')).toHaveCount(2)
  await expect(codex).toContainText('Codex')
  await expect(codex.locator('.medidor-uso')).toHaveCount(2)
  await expect(codex).toContainText('5 h')
  await expect(codex).toContainText('Semana')
  await expect(codex).toContainText('20')
  await win.locator('.estado-barra .uso > button').click()
  const detalle = win.locator('.detalle-uso')
  await expect(detalle).toContainText('Uso de Claude')
  await expect(detalle).toContainText('Uso de Codex · plan free')
  // Las dos de Claude, la cuota propia de un modelo (R-242, solo en el detalle) y las dos de Codex.
  await expect(detalle.locator('.ventana-uso')).toHaveCount(5)
  await expect(detalle).toContainText('Semana, solo Fable')
  await expect(win.locator('.estado-barra .uso > button')).not.toContainText('Fable')
  await win.screenshot({
    path: 'test-results/r185-uso-codex.png',
    clip: { x: 900, y: 300, width: 540, height: 600 },
  })
  await app.close()
})

test('sin Codex, la barra sigue como antes, sin nombres', async () => {
  const { app, win } = await abrir({})
  await expect(win.locator('.estado-barra .medidor-uso')).toHaveCount(2)
  await expect(win.locator('.estado-barra .grupo-uso[data-ia="codex"]')).toHaveCount(0)
  await expect(win.locator('.estado-barra .ia-uso')).toHaveCount(0)
  await app.close()
})

test('Claude sin sesión y Codex con sesión: la señal de Claude va en gris y el uso de Codex se ve', async () => {
  const { app, win } = await abrir({ IRIDIUM_FALSO_CODEX: '1', IRIDIUM_FALSO_ESTADO: 'sin-sesion' })
  const senal = win.locator('.estado-barra .it.claude .senal')
  await expect(senal).toContainText('Claude sin sesión')
  await expect(senal).not.toHaveClass(/rojo/)
  await expect(win.locator('.estado-barra .grupo-uso[data-ia="codex"] .medidor-uso')).toHaveCount(2)
  await win.screenshot({
    path: 'test-results/r186-claude-gris.png',
    clip: { x: 0, y: 860, width: 1440, height: 40 },
  })
  await app.close()
})

test('Claude sin sesión y sin Codex: la señal sigue en rojo', async () => {
  const { app, win } = await abrir({ IRIDIUM_FALSO_ESTADO: 'sin-sesion' })
  await expect(win.locator('.estado-barra .it.claude .senal')).toHaveClass(/rojo/)
  await app.close()
})
