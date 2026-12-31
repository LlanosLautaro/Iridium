// T-186 (R-152) con la app abierta y el motor falso: en el cuadro de cerrar con la IA trabajando, «Cerrar cuando
// termine» deja que la IA siga; un aviso dice cuántas faltan y, cuando termina, cuenta y cierra Iridium solo.
// «No cerrar» lo deshace. T-192: lo mismo desde el botón de apagar de la conversación, que ofrece Apagar la PC o
// Cerrar Iridium; armado antes de escribir el pedido, espera a que la IA trabaje y termine. IRIDIUM_APAGAR_SEG acorta la cuenta (la misma que la de apagar la PC).
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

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
  await cerrarAbiertas()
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
  // T-194: mientras espera no hay aviso; lo dice el botón «Cerrar al terminar ✕».
  const aviso = win.getByRole('alert', { name: 'Iridium se va a cerrar' })
  await expect(win.getByRole('button', { name: 'Cerrar al terminar' })).toBeVisible()
  await expect(aviso).toHaveCount(0)
  await expect(win.locator('.barra-proyectos .proy', { hasText: 'Alfa' })).toContainText('Trabajando')
  await win.screenshot({ path: 'test-results/t186-esperando.png' })

  const cerrada = app.waitForEvent('close', { timeout: 60_000 })
  await expect(aviso).toContainText('La IA terminó: Iridium se cierra en', { timeout: 40_000 })
  await win.screenshot({ path: 'test-results/t186-cuenta.png' })
  await cerrada
})

test('La ✕ de «Cerrar al terminar» lo deshace: la IA termina y Iridium sigue abierto', async () => {
  const { app, win } = await abrir()
  await pedirYCerrar(app, win)
  await win.getByRole('button', { name: 'Cerrar al terminar' }).click()
  await expect(win.getByRole('button', { name: 'Cerrar al terminar' })).toHaveCount(0)
  const aviso = win.getByRole('alert', { name: 'Iridium se va a cerrar' })
  await expect(win.locator('.barra-proyectos .proy', { hasText: 'Alfa' })).not.toContainText('Trabajando', {
    timeout: 40_000,
  })
  await win.waitForTimeout(3_000)
  await expect(aviso).toHaveCount(0)
  await expect(win.getByRole('textbox', { name: 'Mensaje para la IA' })).toBeVisible()
  await app.close()
})

test('T-192: el botón de apagar ofrece Cerrar Iridium; armado antes del pedido, cierra cuando la IA termina', async () => {
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  // El ajuste que muestra el botón (Ajustes › Notificaciones).
  await win.keyboard.press('Control+,')
  await win.getByRole('dialog').getByRole('button', { name: 'Notificaciones' }).click()
  await win
    .getByRole('dialog', { name: 'Notificaciones' })
    .getByRole('switch', { name: 'Mostrar el botón de apagar la PC' })
    .click()
  await expect
    .poll(async () => JSON.parse(await readFile(join(datos, 'config.json'), 'utf8')).botonApagar)
    .toBe(true)
  await win.keyboard.press('Escape')

  await win.getByRole('button', { name: 'Al terminar la IA' }).click()
  await expect(win.getByRole('menuitem', { name: /Apagar la PC/ })).toBeVisible()
  await win.waitForTimeout(400) // la entrada del menú
  await win.screenshot({ path: 'test-results/t192-opciones.png' })
  await win.getByRole('menuitem', { name: /Cerrar Iridium/ }).click()
  const armado = win.getByRole('button', { name: 'Cerrar al terminar' })
  await expect(armado).toHaveAttribute('aria-pressed', 'true')
  const aviso = win.getByRole('alert', { name: 'Iridium se va a cerrar' })
  await expect(aviso).toHaveCount(0)
  await win.screenshot({ path: 'test-results/t192-armado.png' })

  // Con la IA quieta no cuenta: espera el pedido.
  await win.waitForTimeout(3_000)
  await expect(aviso).toHaveCount(0)
  const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
  await campo.fill('Algo corto')
  await campo.press('Enter')
  const cerrada = app.waitForEvent('close', { timeout: 60_000 })
  await expect(aviso).toContainText('La IA terminó: Iridium se cierra en', { timeout: 40_000 })
  await cerrada
})

test('T-192: tocar «Cerrar al terminar ✕» lo desarma', async () => {
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win.keyboard.press('Control+,')
  await win.getByRole('dialog').getByRole('button', { name: 'Notificaciones' }).click()
  await win
    .getByRole('dialog', { name: 'Notificaciones' })
    .getByRole('switch', { name: 'Mostrar el botón de apagar la PC' })
    .click()
  await win.keyboard.press('Escape')
  await win.getByRole('button', { name: 'Al terminar la IA' }).click()
  await win.getByRole('menuitem', { name: /Cerrar Iridium/ }).click()
  await win.screenshot({ path: 'test-results/t194-boton.png' })
  await win.getByRole('button', { name: 'Cerrar al terminar' }).click()
  await expect(win.getByRole('alert', { name: 'Iridium se va a cerrar' })).toHaveCount(0)
  await expect(win.getByRole('button', { name: 'Al terminar la IA' })).toBeVisible()
  await app.close()
})
