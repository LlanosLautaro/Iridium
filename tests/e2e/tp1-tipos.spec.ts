// TP-I1 con la app abierta y el motor falso (frente Tipos de proyecto, D-221): elegir el tipo en Nuevo proyecto,
// verlo en la tarjeta, cambiarlo desde el menú con el aviso que cita el pedido a la IA, y el hito 9 en Frentes.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, type Page, test } from '@playwright/test'

const SALIDA = join(process.cwd(), 'tools', 'salida')
let raiz: string
let datos: string

async function escribir(relativa: string, texto: string) {
  await mkdir(join(raiz, relativa, '..'), { recursive: true })
  await writeFile(join(raiz, relativa), texto)
}
const ficha = (estado: string, extra: Record<string, unknown> = {}) =>
  JSON.stringify({
    version: 1,
    descripcion: 'Una de prueba',
    estado,
    etiquetas: [],
    icono: null,
    archivado: false,
    reemplazadoPor: null,
    ...extra,
  })
const leerFicha = async (nombre: string) =>
  JSON.parse(await readFile(join(raiz, nombre, '.proyecto.json'), 'utf8')) as Record<string, unknown>
const estado = (hito: string) =>
  [
    '# Estado',
    '',
    '## Hito actual',
    hito,
    '',
    '## Progreso de hitos',
    '| # | Hito | Estado | Documento |',
    '|---|---|---|---|',
    '| 8 | Pruebas y calidad | hecho | `08-calidad.md` |',
    '| 9 | Lanzamiento | en curso | `09-lanzamiento.md` |',
    '| 10 | Operación | pendiente | `10-operacion.md` |',
    '',
    '## Preguntas abiertas',
    '(ninguna)',
    '',
    '## Próximo paso',
    'Seguir.',
    '',
  ].join('\n')

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_VSCODE: 'falso',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-tp1-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-tp1-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await escribir('Alfa/.proyecto.json', ficha('en-uso'))
  await escribir('Alfa/docs/README.md', '# Docs\n\n**Framework:** 2026-11-29\n')
  await escribir('Alfa/docs/estado.md', estado('9 — Lanzamiento — en curso'))
  await mkdir(join(raiz, 'Gamma'))
})

test.afterEach(async () => {
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('Nuevo proyecto ofrece el tipo; una herramienta lo dice en la tarjeta (TP-H1, TP-H2)', async () => {
  const { app, win } = await abrir()
  await win.getByRole('button', { name: 'Nuevo proyecto' }).click()
  const cuadro = win.getByRole('dialog', { name: 'Nuevo proyecto' })
  const tipos = cuadro.getByRole('radiogroup', { name: 'Tipo' })
  await expect(tipos.getByRole('radio')).toHaveCount(3)
  await expect(tipos.getByRole('radio', { name: /^App/ })).toBeChecked()
  await expect(tipos).toContainText('La usás solo vos, para una tarea tuya.')
  await cuadro.getByRole('textbox', { name: 'Nombre' }).fill('Delta')
  // Con las flechas del teclado, como cualquier elección; Enter crea.
  await tipos.getByRole('radio', { name: /^App/ }).focus()
  await win.keyboard.press('ArrowDown')
  await expect(tipos.getByRole('radio', { name: /^Herramienta personal/ })).toBeChecked()
  await win.screenshot({ path: join(SALIDA, 'tp1-nuevo.png') })
  await win.keyboard.press('Enter')
  await expect(cuadro).toHaveCount(0)
  expect(await leerFicha('Delta')).toMatchObject({ estado: 'idea', tipo: 'herramienta' })

  await win.getByRole('button', { name: 'Inicio' }).first().click()
  const delta = win.locator('.tarjeta', { hasText: 'Delta' })
  await expect(delta.locator('.estado-t')).toHaveText('idea · herramienta')
  // Una app no agrega nada.
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' }).locator('.estado-t')).toHaveText('en uso')
  await win.screenshot({ path: join(SALIDA, 'tp1-tarjetas.png') })
  await app.close()
})

test('el menú cambia el tipo, avisa y cita el pedido; el hito 9 se llama según el tipo (TP-H3, TP-H4)', async () => {
  const { app, win } = await abrir()
  const alfa = win.locator('.tarjeta', { hasText: 'Alfa' })
  await alfa.click({ button: 'right' })
  const menu = win.getByRole('menu', { name: 'Acciones de Alfa' })
  await expect(menu.getByRole('menuitemradio', { name: 'App' })).toHaveAttribute('aria-checked', 'true')
  await win.screenshot({ path: join(SALIDA, 'tp1-menu.png') })
  await menu.getByRole('menuitemradio', { name: 'Herramienta personal' }).click()
  await expect(alfa.locator('.estado-t')).toHaveText('en uso · herramienta')
  await expect.poll(async () => (await leerFicha('Alfa')).tipo).toBe('herramienta')

  // Ya pasó los hitos que cambian: el aviso ofrece pedírselo a la IA, que queda citado sin mandarse (D-196).
  const aviso = win.locator('.aviso-accion')
  await expect(aviso).toContainText('Alfa ahora es una herramienta personal. Sus hitos 1, 2, 9 y 10 cambian.')
  await win.screenshot({ path: join(SALIDA, 'tp1-aviso.png') })
  await aviso.getByRole('button', { name: 'Pedírselo a la IA' }).click()
  await expect(win.locator('.zona-principal')).toHaveAttribute('aria-label', 'Alfa')
  const cita = win.locator('.compositor .citado')
  await expect(cita).toHaveCount(1)
  await expect(cita).toContainText('Pasó a herramienta')
  await expect(win.locator('.hilo .turno')).toHaveCount(0)

  // En Frentes, antes del hito 10, el 9 de una herramienta es «Ponerla en uso», aunque la tabla diga Lanzamiento.
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Frentes' })
    .click()
  const mapa = win.locator('[data-seccion="mapa"]')
  await expect(mapa).toContainText('Ponerla en uso')
  await expect(mapa).not.toContainText('Lanzamiento')
  await win.screenshot({ path: join(SALIDA, 'tp1-frentes.png') })

  // Volver a app lo deshace: el campo sale de la ficha.
  await win.getByRole('button', { name: 'Inicio' }).first().click()
  await alfa.click({ button: 'right' })
  await menu.getByRole('menuitemradio', { name: 'App' }).click()
  await expect(alfa.locator('.estado-t')).toHaveText('en uso')
  await expect.poll(async () => leerFicha('Alfa')).not.toHaveProperty('tipo')
  await app.close()
})

test('una carpeta simple no tiene el grupo Tipo (TP-H3)', async () => {
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Gamma' }).click({ button: 'right' })
  const menu = win.getByRole('menu', { name: 'Acciones de Gamma' })
  await expect(menu).toBeVisible()
  await expect(menu.getByRole('menuitemradio', { name: 'Juego' })).toHaveCount(0)
  await app.close()
})
