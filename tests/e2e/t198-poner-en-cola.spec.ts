// T-198 (frente Paridad): «Poner en cola» como opción al escribir. Con la IA trabajando, al escribir aparece la casilla
// arriba del cuadro; sin tocarla pasa lo elegido en Ajustes › IA (de entrada, sale en el momento y se suma al turno) y
// tocándola, lo otro. Igual con Claude y con Codex (los dos falsos).
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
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

const MODELOS = { claude: 'claude-falso', codex: 'codex:gpt-falso-mini' } as const

async function preparar(ia: keyof typeof MODELOS, conIaTrabajando?: 'ahora' | 'cola'): Promise<void> {
  const config = {
    version: 1,
    raiz,
    ajustesIa: { [join(raiz, 'Alfa')]: { modelo: MODELOS[ia], esfuerzo: null } },
    ...(conIaTrabajando ? { conIaTrabajando } : {}),
  }
  await writeFile(join(datos, 'config.json'), JSON.stringify(config))
}

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_CODEX: '1',
    IRIDIUM_FALSO_PASO_MS: '150',
    IRIDIUM_VSCODE: 'falso',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  return { app, win }
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await mkdir(join(raiz, 'Alfa', 'docs'), { recursive: true })
  await writeFile(join(raiz, 'Alfa', '.proyecto.json'), ficha)
  await writeFile(join(raiz, 'Alfa', 'docs', 'estado.md'), estado)
})

test.afterEach(async () => {
  await cerrarAbiertas()
  for (const c of [raiz, datos]) await rm(c, { recursive: true, force: true, maxRetries: 5 })
})

const detener = (win: Page) => win.locator('.compositor').getByRole('button', { name: 'Detener' })
const mios = (win: Page, texto: string) => win.locator('.turno.usuario', { hasText: texto })
const casilla = (win: Page) => win.locator('.compositor').getByRole('checkbox', { name: 'Poner en cola' })

async function ponerATrabajar(win: Page, texto: string): Promise<void> {
  const cuadro = win.getByLabel('Mensaje para la IA')
  await cuadro.fill(`${texto} (lento)`)
  await cuadro.press('Enter')
  await expect(detener(win)).toBeVisible()
}

async function cerrar(app: ElectronApplication, win: Page): Promise<void> {
  await expect(detener(win)).toHaveCount(0, { timeout: 30_000 })
  await app.close()
}

for (const ia of ['claude', 'codex'] as const) {
  test(`de entrada sale en el momento; con la casilla, queda en cola (${ia}, T-198)`, async () => {
    await preparar(ia)
    const { app, win } = await abrir()
    const cuadro = win.getByLabel('Mensaje para la IA')
    await ponerATrabajar(win, 'Primero')
    await expect(cuadro).toHaveAttribute('placeholder', 'Suma algo a lo que está haciendo…')
    // Sin escribir, no está la casilla; al escribir aparece, sin marcar.
    await expect(casilla(win)).toHaveCount(0)
    await cuadro.fill('Ya mismo')
    await expect(casilla(win)).not.toBeChecked()
    await expect(win.locator('.opcion-cola')).toContainText('sale ahora: se suma a lo que hace')
    await win.screenshot({ path: `test-results/t198-opcion-${ia}.png` })
    await cuadro.press('Enter')
    // Entró en el turno: el mensaje está y la IA sigue trabajando, sin cola.
    await expect(mios(win, 'Ya mismo')).toHaveCount(1)
    await expect(detener(win)).toBeVisible()
    await expect(win.getByRole('region', { name: 'Mensajes en cola' })).toHaveCount(0)

    // Con la casilla marcada, queda en cola y sale al terminar; después, la casilla vuelve a estar sin marcar.
    await cuadro.fill('Para después')
    await casilla(win).check()
    await expect(win.locator('.opcion-cola')).toContainText('sale cuando la IA termine')
    await win.locator('.compositor').getByRole('button', { name: 'Poner en cola' }).click()
    const cola = win.getByRole('region', { name: 'Mensajes en cola' })
    await expect(cola.locator('li')).toHaveCount(1)
    await expect(mios(win, 'Para después')).toHaveCount(0)
    await cuadro.fill('Otro')
    await expect(casilla(win)).not.toBeChecked()
    await cuadro.fill('')
    await expect(mios(win, 'Para después')).toHaveCount(1, { timeout: 20_000 })
    await expect(cola).toHaveCount(0)
    await cerrar(app, win)
  })
}

test('con «Queda en cola» en Ajustes, la casilla viene marcada y destildada sale ya (T-198)', async () => {
  await preparar('claude', 'cola')
  const { app, win } = await abrir()
  const cuadro = win.getByLabel('Mensaje para la IA')
  await ponerATrabajar(win, 'Primero')
  await cuadro.fill('Ahora sí')
  await expect(casilla(win)).toBeChecked()
  await casilla(win).uncheck()
  await cuadro.press('Enter')
  await expect(mios(win, 'Ahora sí')).toHaveCount(1)
  await expect(win.getByRole('region', { name: 'Mensajes en cola' })).toHaveCount(0)
  await cerrar(app, win)
})

test('Ajustes › IA elige qué pasa sin tocar la casilla (T-198)', async () => {
  await preparar('claude')
  const { app, win } = await abrir()
  await win.keyboard.press('Control+,')
  await win.getByRole('dialog').getByRole('button', { name: 'IA', exact: true }).click()
  const grupo = win.getByRole('radiogroup', { name: 'Mensajes con la IA trabajando' })
  await expect(grupo.getByRole('radio', { name: /Sale en el momento/ })).toBeChecked()
  await grupo.getByRole('radio', { name: /Queda en cola/ }).check()
  await expect
    .poll(async () => JSON.parse(await readFile(join(datos, 'config.json'), 'utf8')).conIaTrabajando)
    .toBe('cola')
  await grupo.scrollIntoViewIfNeeded()
  await win.screenshot({ path: 'test-results/t198-ajuste.png' })
  await app.close()
})
