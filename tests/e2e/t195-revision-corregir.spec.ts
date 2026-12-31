// T-195 (R-155, R-156) con la app abierta: en la sección Revisión, la nota de un comentario se corrige en su detalle y un
// comentario se elimina, con confirmación, desde la fila o el detalle; va a la papelera (en la prueba, IRIDIUM_PAPELERA)
// con su captura, y el número no se reusa.
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string
let papelera: string

const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

const comentario = (n: number, texto: string) =>
  [
    `# R-${n} — ${texto}`,
    `<!-- id: id-${n}-abcdefgh -->`,
    '',
    '**Estado:** abierto',
    '**Página:** http://localhost:5173/',
    '**Elemento:** `button` · texto «Guardar»',
    `**Captura:** ![R-${n}](R-${n}.png)`,
    '',
    '## Comentario',
    texto,
    '',
    '## Historia',
    '- 2026-12-05 06:51 — dejado',
    '',
  ].join('\n')

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_PAPELERA: papelera,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

const carpeta = () => join(raiz, 'Alfa', 'docs', 'revision')

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  papelera = join(datos, 'papelera')
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await mkdir(carpeta(), { recursive: true })
  await writeFile(
    join(raiz, 'Alfa', 'docs', 'estado.md'),
    '# Estado\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n',
  )
  for (const [n, t] of [
    [1, 'el título queda pegado'],
    [2, 'que tenga una X'],
  ] as const) {
    await writeFile(join(carpeta(), `R-${n}.md`), comentario(n, t))
    await writeFile(join(carpeta(), `R-${n}.png`), Buffer.from(PNG, 'base64'))
  }
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

async function irARevision(win: Page) {
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: /^Revisión/ })
    .click()
  await expect(win.locator('.rv-fila')).toHaveCount(2)
}

test('Corregir la nota en el detalle: se guarda en el archivo y la historia lo dice', async () => {
  const { app, win } = await abrir()
  await irARevision(win)
  await win.locator('.rv-fila', { hasText: 'que tenga una X' }).locator('.rv-abrir').click()
  await win.getByRole('button', { name: 'Corregir' }).click()
  const area = win.getByRole('textbox', { name: 'La nota de R-2' })
  await expect(area).toBeFocused()
  await expect(area).toHaveValue('que tenga una X')
  await area.fill('que tenga una X: «Cerrar al terminar ✕»')
  await win.screenshot({ path: 'test-results/t195-corregir.png' })
  await area.press('Control+Enter')
  await expect(win.locator('.rv-comentario')).toHaveText('que tenga una X: «Cerrar al terminar ✕»')
  await expect(win.locator('.rv-historia')).toContainText('corregido por el usuario')
  const texto = await readFile(join(carpeta(), 'R-2.md'), 'utf8')
  expect(texto).toContain('# R-2 — que tenga una X: «Cerrar al terminar ✕»')
  expect(texto).toContain('## Comentario\nque tenga una X: «Cerrar al terminar ✕»\n')

  // Vaciar la nota no se puede guardar; Esc cancela.
  await win.getByRole('button', { name: 'Corregir' }).click()
  await area.fill('  ')
  await expect(win.getByRole('button', { name: 'Guardar' })).toBeDisabled()
  await area.press('Escape')
  await expect(win.locator('.rv-comentario')).toHaveText('que tenga una X: «Cerrar al terminar ✕»')
  await app.close()
})

test('Eliminar desde la fila pide confirmación y lo manda a la papelera con su captura', async () => {
  const { app, win } = await abrir()
  await irARevision(win)
  const fila = win.locator('.rv-fila', { hasText: 'el título queda pegado' })
  await fila.getByRole('button', { name: 'Eliminar' }).click()
  const cuadro = win.getByRole('alertdialog', { name: '¿Eliminar R-1?' })
  await expect(cuadro.getByRole('button', { name: 'Cancelar' })).toBeFocused()
  await win.screenshot({ path: 'test-results/t195-confirmar.png' })
  // Enter con el foco en Cancelar no elimina nada.
  await win.keyboard.press('Enter')
  await expect(cuadro).toHaveCount(0)
  await expect(win.locator('.rv-fila')).toHaveCount(2)

  await fila.getByRole('button', { name: 'Eliminar' }).click()
  await cuadro.getByRole('button', { name: 'Eliminar' }).click()
  await expect(win.locator('.rv-fila')).toHaveCount(1)
  expect((await readdir(carpeta())).filter((n) => n.startsWith('R-1'))).toEqual([])
  expect((await readdir(papelera)).map((n) => n.replace(/^\d+-/, '')).sort()).toEqual(['R-1.md', 'R-1.png'])
  await app.close()
})

test('Eliminar desde el detalle vuelve a la lista y el número del último no se reusa', async () => {
  const { app, win } = await abrir()
  await irARevision(win)
  await win.locator('.rv-fila', { hasText: 'que tenga una X' }).locator('.rv-abrir').click()
  await win.locator('.rv-acciones').getByRole('button', { name: 'Eliminar' }).click()
  await win.getByRole('alertdialog').getByRole('button', { name: 'Eliminar' }).click()
  await expect(win.locator('.rv-detalle')).toHaveCount(0)
  await expect(win.locator('.rv-fila')).toHaveCount(1)
  expect((await readFile(join(carpeta(), '.ultimo'), 'utf8')).trim()).toBe('2')
  await win.screenshot({ path: 'test-results/t195-despues.png' })
  await app.close()
})
