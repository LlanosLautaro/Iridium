// T-75 con la app abierta y el motor falso (D-134, D-298; maquetas diseno/pantallas/ajustes-tema*.html): hacer el
// tema abre su conversación en la carpeta Tema; lo que se guarda en `tema.css` se ve en el momento; lo que no se lee
// queda como en el negro con su aviso; el interruptor lo apaga y lo prende; el pedido a la IA queda citado.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string

async function abrir() {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

const leerConfig = async () => JSON.parse(await readFile(join(datos, 'config.json'), 'utf8'))
const token = (win: Page, nombre: string) =>
  win.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), nombre)

async function apariencia(win: Page) {
  await win.keyboard.press('Control+,')
  await win.getByRole('dialog').getByRole('button', { name: 'Apariencia' }).click()
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await mkdir(join(raiz, 'Alfa'), { recursive: true })
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('hacer el tema, verlo al guardar, el aviso de contraste y el interruptor (T-75)', async () => {
  const { app, win } = await abrir()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  await apariencia(win)
  const dialogo = win.getByRole('dialog')
  await expect(dialogo.locator('[data-tema-propio="sin"]')).toBeVisible()
  await win.screenshot({ path: 'test-results/t075-sin-tema.png' })

  // Hacer mi tema: se crea la carpeta Tema con su guía y se abre su conversación.
  await dialogo.getByRole('button', { name: 'Hacer mi tema con la IA' }).click()
  await expect(win.getByRole('dialog')).toHaveCount(0)
  await expect(win.locator('.zona-principal')).toHaveAttribute('aria-label', 'Tema')
  // Es una carpeta de Iridium, como Skills: sin el recuadro para pasarla al framework y con su propio saludo.
  await expect(win.getByText('Esta carpeta no sigue el framework')).toHaveCount(0)
  await expect(win.getByText('Cuéntame cómo quieres tu tema')).toBeVisible()
  const carpeta = join(raiz, '.iridium', 'Tema')
  expect(await readFile(join(carpeta, 'GUIA.md'), 'utf8')).toContain('`--fondo`')
  await expect.poll(async () => (await leerConfig()).temaPropio).toBe(true)

  // La IA guarda el tema: se ve sin reiniciar; el gris de apoyo que no se lee queda como en el negro.
  await writeFile(
    join(carpeta, 'tema.css'),
    ':root {\n  --fondo: #10141a;\n  --elevado: #161c24;\n  --acento: #ff7ab6;\n  --texto-3: #2b2b2b;\n}\n',
  )
  await expect.poll(() => token(win, '--fondo')).toBe('#10141a')
  expect(await token(win, '--texto-3')).toBe('#8a8a8a')
  await expect.poll(() => token(win, '--acento')).toBe('#ff7ab6')

  await apariencia(win)
  const fila = win.getByRole('dialog').locator('[data-tema-propio="prendido"]')
  await expect(fila.getByRole('switch', { name: 'Usar mi tema' })).toBeChecked()
  await expect(fila).toContainText('cambia 4 colores')
  await expect(fila.getByRole('note')).toContainText('2 colores no se leen bien')
  await expect(
    win.getByRole('group', { name: 'Acento' }).getByRole('button', { name: 'Violeta' }),
  ).toBeDisabled()
  await win.screenshot({ path: 'test-results/t075-tema-aviso.png' })

  // Apagado: vuelve el negro y el tema queda guardado.
  await fila.getByRole('switch', { name: 'Usar mi tema' }).click()
  const apagada = win.getByRole('dialog').locator('[data-tema-propio="apagado"]')
  await expect(apagada).toBeVisible()
  await expect.poll(() => token(win, '--fondo')).toBe('#000000')
  await expect.poll(async () => (await leerConfig()).temaPropio).toBe(false)
  await expect(
    win.getByRole('group', { name: 'Acento' }).getByRole('button', { name: 'Violeta' }),
  ).toBeEnabled()
  expect(await readFile(join(carpeta, 'tema.css'), 'utf8')).toContain('#10141a')
  await win.screenshot({ path: 'test-results/t075-tema-apagado.png' })

  // Prendido otra vez, el pedido a la IA queda citado en la conversación del tema (D-196), sin mandarse.
  await apagada.getByRole('switch', { name: 'Usar mi tema' }).click()
  await expect.poll(() => token(win, '--fondo')).toBe('#10141a')
  await win.getByRole('dialog').getByRole('button', { name: 'Pedirle a la IA que lo arregle' }).click()
  await expect(win.getByRole('dialog')).toHaveCount(0)
  await expect(win.locator('.zona-principal')).toHaveAttribute('aria-label', 'Tema')
  await expect(win.getByText('Colores que no se leen')).toBeVisible()
  await win.screenshot({ path: 'test-results/t075-tema-pedido.png' })
  await app.close()

  // Al volver a abrir Iridium, el tema sigue prendido.
  const otra = await abrir()
  await expect.poll(() => token(otra.win, '--fondo')).toBe('#10141a')
  await otra.app.close()
})
