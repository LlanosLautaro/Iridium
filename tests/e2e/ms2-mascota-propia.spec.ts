// MS-I2 (frente Mascotas) con la app abierta y el motor falso: Crear la mía abre la carpeta nueva con su vista previa
// vacía y su conversación; cada vez que se guarda `mascota.svg` la vista previa lo muestra (con el hueco de la que
// falta); uno con algo que no es dibujo muestra el aviso y deja citado el pedido; Usar esta mascota la pone en el chat;
// en Ajustes aparece como «tuya», con Editar con la IA y Borrar (con su confirmación en la fila), que vuelve a Ninguna.
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

test.use({ actionTimeout: 15_000 })

let raiz: string
let datos: string
let papelera: string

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
  '# Estado\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nHacer la grilla.\n'

/** Pancho: la Nube de Iridium con otro nombre y sin Delegando. */
const pancho = async (extra = '') => {
  const nube = await readFile(join('docs', 'diseno', 'pantallas', 'mascota-nube.svg'), 'utf8')
  const sinDelegando = nube.replace(
    /<g class="estado" id="delegando"[\s\S]*?<\/g>\s*(?=<g class="estado")/,
    '',
  )
  return sinDelegando
    .replace('<title>Nube</title>', '<title>Pancho</title>')
    .replace('</svg>', `${extra}</svg>`)
}

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_VSCODE: 'falso',
    IRIDIUM_PAPELERA: papelera,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  return { app, win }
}

const leerConfig = async () => JSON.parse(await readFile(join(datos, 'config.json'), 'utf8'))

const dibujada = (win: Page, selector: string) =>
  win.evaluate((s) => {
    const img = document.querySelector<HTMLImageElement>(s)
    return img ? img.complete && img.naturalWidth > 0 : false
  }, selector)

async function apariencia(win: Page) {
  await win.keyboard.press('Control+,')
  await win.getByRole('dialog').getByRole('button', { name: 'Apariencia' }).click()
  return win.getByRole('radiogroup', { name: 'Mascota' })
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  papelera = await mkdtemp(join(tmpdir(), 'iridium-e2e-papelera-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await mkdir(join(raiz, 'Alfa', 'docs'), { recursive: true })
  await writeFile(join(raiz, 'Alfa', '.proyecto.json'), ficha)
  await writeFile(join(raiz, 'Alfa', 'docs', 'estado.md'), estado)
})

test.afterEach(async () => {
  await cerrarAbiertas()
  for (const c of [raiz, datos, papelera]) await rm(c, { recursive: true, force: true, maxRetries: 5 })
})

test('Crear la mía: la vista previa vacía, el dibujo al guardarlo, el aviso, Usar, Editar y Borrar', async () => {
  test.setTimeout(120_000)
  const { app, win } = await abrir()
  const carpeta = join(raiz, '.iridium', 'Mascotas', 'Mascota 1')

  // 1. Crear la mía abre la carpeta nueva: solo Mascota y Archivos, la vista previa vacía y el saludo.
  const grupo = await apariencia(win)
  await win.getByRole('button', { name: 'Crear la mía' }).click()
  await expect(win.getByRole('dialog')).toHaveCount(0)
  const secciones = win.getByRole('navigation', { name: 'Secciones del proyecto' })
  for (const otra of ['Novedades', 'Git', 'Scripts', 'Bandeja de entrada', 'Docs'])
    await expect(secciones.getByRole('button', { name: otra, exact: true })).toHaveCount(0)
  await expect(secciones.getByRole('button', { name: 'Mascota' })).toHaveAttribute('aria-current', 'page')
  await expect(secciones.getByRole('button', { name: 'Archivos' })).toBeVisible()
  await expect(win.getByText('Todavía no hay dibujo. Cuéntale a la IA cómo la quieres')).toBeVisible()
  await expect(win.locator('.cabecera').getByRole('button', { name: 'Usar esta mascota' })).toBeDisabled()
  // Sin dibujo, la conversación no ofrece usarla (Q-511).
  await expect(win.locator('[data-usar-mascota]')).toHaveCount(0)
  await expect(
    win.getByText('Cuéntame cómo quieres tu mascota: qué es, cómo se mueve y cómo se llama.'),
  ).toBeVisible()
  await expect(win.locator('.barra-proyectos')).toContainText('Mascota nueva')
  expect(await readFile(join(carpeta, 'GUIA.md'), 'utf8')).toContain('# Guía de la mascota')
  await win.locator('.trabajo.proyecto').screenshot({ path: 'test-results/ms2-vacia.png' })

  // 2. La IA guarda el dibujo: las diez a la vista (Delegando, el hueco) y la pestaña con su nombre.
  await writeFile(join(carpeta, 'mascota.svg'), await pancho())
  const cuadros = win.locator('.animaciones-mascota .animacion-mascota')
  await expect(cuadros).toHaveCount(10, { timeout: 10_000 })
  await expect(cuadros.filter({ hasText: 'Delegando' })).toContainText('Falta: se ve Pensando')
  await expect(win.locator('.barra-proyectos')).toContainText('Pancho')
  await expect
    .poll(() => dibujada(win, '.animacion-mascota[data-animacion="festeja"] img.mascota'))
    .toBe(true)
  await expect.poll(() => dibujada(win, '.en-chat img.mascota')).toBe(true)
  await cuadros.filter({ hasText: 'Festeja' }).click()
  await expect(win.locator('.en-chat img.mascota')).toHaveAttribute('src', /#festeja$/)
  await win.locator('.trabajo.proyecto').screenshot({ path: 'test-results/ms2-con-dibujo.png' })

  // 3. Con algo que no es dibujo: el aviso, sin mostrarlo, y el pedido citado en su conversación.
  await writeFile(join(carpeta, 'mascota.svg'), await pancho('<script>fetch("https://ejemplo.com")</script>'))
  await expect(win.getByText('Pancho trae algo que no es dibujo')).toBeVisible({ timeout: 10_000 })
  await expect(cuadros).toHaveCount(0)
  await expect(win.locator('.cabecera').getByRole('button', { name: 'Usar esta mascota' })).toBeDisabled()
  await expect(win.locator('[data-usar-mascota]')).toHaveCount(0)
  await win.getByRole('button', { name: 'Pedirle a la IA que lo saque' }).click()
  await expect(win.locator('.citado', { hasText: 'Sacar lo que no es dibujo' })).toBeVisible()
  await win.locator('.trabajo.proyecto').screenshot({ path: 'test-results/ms2-aviso.png' })

  // 4. Limpio otra vez: al pie de su conversación se puede usar ahí mismo (Q-511); la elige y el botón de arriba pasa
  // a ser la señal.
  await writeFile(join(carpeta, 'mascota.svg'), await pancho())
  await expect(cuadros).toHaveCount(10, { timeout: 10_000 })
  const enConversacion = win.locator('[data-usar-mascota]')
  await expect(enConversacion).toContainText('Pancho ya se puede usar en el chat.')
  await win.locator('.trabajo.proyecto').screenshot({ path: 'test-results/q511-usar-desde-chat.png' })
  await enConversacion.getByRole('button', { name: 'Usar esta mascota' }).click()
  await expect(win.getByText('En uso en el chat')).toBeVisible()
  await expect(enConversacion).toHaveCount(0)
  await expect.poll(async () => (await leerConfig()).mascota).toEqual({ de: 'propia', id: 'Mascota 1' })

  // 5. En Ajustes, Pancho «tuya» elegida, con Editar con la IA y Borrar.
  await apariencia(win)
  const tuya = grupo.getByRole('radio', { name: 'Pancho' })
  await expect(tuya).toHaveAttribute('aria-checked', 'true')
  await expect(tuya.locator('.anim')).toHaveText('tuya')
  await expect.poll(() => dibujada(win, '[data-mascota="Mascota 1"] img.mascota')).toBe(true)
  await expect(win.getByRole('button', { name: 'Editar con la IA' })).toBeVisible()
  await win
    .locator('.ajuste', { has: win.locator('#ajuste-mascota') })
    .screenshot({ path: 'test-results/ms2-ajustes.png' })
  await win.getByRole('button', { name: 'Borrar', exact: true }).click()
  await expect(win.getByText('¿Borrar a Pancho? Se borran su dibujo y su conversación.')).toBeVisible()
  await win
    .locator('.ajuste', { has: win.locator('#ajuste-mascota') })
    .screenshot({ path: 'test-results/ms2-borrar.png' })
  await win.getByRole('button', { name: 'Borrar a Pancho' }).click()
  await expect(grupo.getByRole('radio', { name: 'Pancho' })).toHaveCount(0)
  await expect(grupo.getByRole('radio', { name: 'Ninguna' })).toHaveAttribute('aria-checked', 'true')
  await expect.poll(async () => (await leerConfig()).mascota).toBeNull()
  expect((await readdir(join(raiz, '.iridium', 'Mascotas'))).filter((n) => !n.startsWith('.'))).toEqual([])
  expect((await readdir(papelera)).some((n) => n.endsWith('Mascota 1'))).toBe(true)
  // Escape sigue cerrando Ajustes después de borrar, aunque el foco haya quedado afuera de la ventana (T-329).
  await win.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  await win.keyboard.press('Escape')
  await expect(win.getByRole('dialog')).toHaveCount(0)
  await apariencia(win)
  // Su pestaña se cerró, y una nueva empieza con la conversación vacía (no hereda la de la borrada).
  await expect(win.locator('.barra-proyectos')).not.toContainText('Pancho')
  await win.getByRole('button', { name: 'Crear la mía' }).click()
  await expect(win.getByText('Todavía no hay dibujo. Cuéntale a la IA cómo la quieres')).toBeVisible()
  await expect(
    win.getByText('Cuéntame cómo quieres tu mascota: qué es, cómo se mueve y cómo se llama.'),
  ).toBeVisible()
  expect((await readdir(join(raiz, '.iridium', 'Mascotas'))).filter((n) => !n.startsWith('.'))).toEqual([
    'Mascota 2',
  ])
  await app.close()
})

test('Editar con la IA abre la carpeta de la tuya; una rota se marca sin elegirla, con su aviso', async () => {
  test.setTimeout(90_000)
  const carpeta = join(raiz, '.iridium', 'Mascotas', 'Mascota 1')
  await mkdir(carpeta, { recursive: true })
  await writeFile(join(carpeta, 'mascota.svg'), await pancho('<image href="https://ejemplo.com/a.png"/>'))
  const { app, win } = await abrir()
  const grupo = await apariencia(win)
  const rota = grupo.getByRole('radio', { name: 'Pancho' })
  await expect(rota.locator('.anim')).toHaveText('no se muestra')
  await rota.click()
  await expect(rota).toHaveAttribute('aria-checked', 'true')
  await expect(win.getByText(/trae algo que no es dibujo: una imagen de afuera/)).toBeVisible()
  await expect.poll(async () => (await leerConfig()).mascota ?? null).toBeNull()
  await win
    .locator('.ajuste', { has: win.locator('#ajuste-mascota') })
    .screenshot({ path: 'test-results/ms2-rota.png' })
  await win.getByRole('button', { name: 'Editar con la IA' }).click()
  await expect(win.getByRole('dialog')).toHaveCount(0)
  await expect(win.getByText('Pancho trae algo que no es dibujo')).toBeVisible()
  await app.close()
})
