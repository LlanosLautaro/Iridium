// T-186 (R-152) con la app abierta y el motor falso: en el cuadro de cerrar con la IA trabajando, «Cerrar cuando
// termine» deja que la IA siga; un aviso dice cuántas faltan y, cuando termina, cuenta y cierra Iridium solo.
// «No cerrar» lo deshace. IRIDIUM_APAGAR_SEG acorta la cuenta (la misma que la de apagar la PC).
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, type Page, test } from '@playwright/test'

let raiz: string
let datos: string

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_FALSO_PASO_MS: '1500',
    IRIDIUM_APAGAR_SEG: '2',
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
  await mkdir(join(raiz, 'Alfa', 'docs'), { recursive: true })
  await writeFile(
    join(raiz, 'Alfa', 'docs', 'estado.md'),
    '# Estado\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n',
  )
})

test.afterEach(async () => {
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

async function pedirYCerrar(app: ElectronApplication, win: Page) {
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
  await campo.fill('Algo de a poco')
  await campo.press('Enter')
  await expect(win.locator('.barra-proyectos .proy', { hasText: 'Alfa' })).toContainText('Trabajando')
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]?.close())
  const dialogo = win.getByRole('alertdialog')
  await expect(dialogo.getByRole('button', { name: 'Cancelar' })).toBeFocused()
  await win.screenshot({ path: 'test-results/t186-cuadro.png' })
  await dialogo.getByRole('button', { name: 'Cerrar cuando termine' }).click()
  await expect(dialogo).toHaveCount(0)
}

test('Cerrar cuando termine deja trabajar a la IA y cierra Iridium solo al terminar', async () => {
  const { app, win } = await abrir()
  await pedirYCerrar(app, win)
  const aviso = win.getByRole('alert', { name: 'Iridium se va a cerrar' })
  await expect(aviso).toContainText('Iridium se cierra cuando termine la IA')
  await expect(aviso).toContainText('Falta 1 conversación')
  await expect(win.locator('.barra-proyectos .proy', { hasText: 'Alfa' })).toContainText('Trabajando')
  await win.screenshot({ path: 'test-results/t186-esperando.png' })

  const cerrada = app.waitForEvent('close', { timeout: 60_000 })
  await expect(aviso).toContainText('La IA terminó: Iridium se cierra en', { timeout: 40_000 })
  await win.screenshot({ path: 'test-results/t186-cuenta.png' })
  await cerrada
})

test('No cerrar lo deshace: la IA termina y Iridium sigue abierto', async () => {
  const { app, win } = await abrir()
  await pedirYCerrar(app, win)
  const aviso = win.getByRole('alert', { name: 'Iridium se va a cerrar' })
  await aviso.getByRole('button', { name: 'No cerrar' }).click()
  await expect(aviso).toHaveCount(0)
  await expect(win.locator('.barra-proyectos .proy', { hasText: 'Alfa' })).not.toContainText('Trabajando', {
    timeout: 40_000,
  })
  await win.waitForTimeout(3_000)
  await expect(win.getByRole('textbox', { name: 'Mensaje para la IA' })).toBeVisible()
  await app.close()
})
