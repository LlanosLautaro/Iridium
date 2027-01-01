// MS-I1 (frente Mascotas) con la app abierta y el motor falso: Ajustes › Apariencia › Mascota ofrece Ninguna y las
// cuatro de Iridium; elegir Brote la pone en la línea de lo que hace la IA, en lugar de la ruedita, y cambia de
// animación con cada paso; al terminar con una pregunta queda sola en Te espera; sin pregunta festeja y se duerme;
// con «menos movimiento» la dirección lleva `quieta`; Ninguna vuelve a la ruedita.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

test.use({ actionTimeout: 15_000 })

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
  '# Estado\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nHacer la grilla.\n'

async function abrir(extra: Record<string, string> = {}): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '900',
    IRIDIUM_VSCODE: 'falso',
    ...extra,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  return { app, win }
}

const leerConfig = async () => JSON.parse(await readFile(join(datos, 'config.json'), 'utf8'))

/** Que la imagen se haya dibujado de verdad desde `mascota://` (no un ícono roto). */
const dibujada = (win: Page, selector: string) =>
  win.evaluate((s) => {
    const img = document.querySelector<HTMLImageElement>(s)
    return img ? img.complete && img.naturalWidth > 0 : false
  }, selector)

async function elegir(win: Page, nombre: string) {
  await win.keyboard.press('Control+,')
  await win.getByRole('dialog').getByRole('button', { name: 'Apariencia' }).click()
  const grupo = win.getByRole('radiogroup', { name: 'Mascota' })
  await grupo.getByRole('radio', { name: nombre }).click()
  await expect(grupo.getByRole('radio', { name: nombre })).toHaveAttribute('aria-checked', 'true')
  return grupo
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
  for (const c of [raiz, datos]) await rm(c, { recursive: true, force: true, maxRetries: 5 })
})

test('Ajustes ofrece Ninguna y las cuatro de Iridium; al pasar el mouse recorre sus animaciones', async () => {
  const { app, win } = await abrir()
  await win.keyboard.press('Control+,')
  await win.getByRole('dialog').getByRole('button', { name: 'Apariencia' }).click()
  const grupo = win.getByRole('radiogroup', { name: 'Mascota' })
  await expect(grupo.getByRole('radio')).toHaveText([/Ninguna/, /Brote/, /Chispa/, /Nube/, /Tecla/])
  await expect(grupo.getByRole('radio', { name: 'Ninguna' })).toHaveAttribute('aria-checked', 'true')
  await expect.poll(() => dibujada(win, '[data-mascota="brote"] img.mascota')).toBe(true)
  const brote = grupo.getByRole('radio', { name: 'Brote' })
  await expect(brote.locator('img')).toHaveAttribute('data-animacion', 'dormida')
  await brote.hover()
  await expect(brote.locator('.anim')).toHaveText('Pensando')
  await expect(brote.locator('.anim')).toHaveText('Leyendo', { timeout: 3000 })
  await expect(brote.locator('img')).toHaveAttribute(
    'src',
    /^mascota:\/\/iridium\/brote\.svg\?t=cian#leyendo$/,
  )
  await win
    .locator('.ajuste', { has: win.locator('#ajuste-mascota') })
    .screenshot({ path: 'test-results/ms1-ajustes.png' })
  // Las flechas pasan de una a otra y la eligen.
  await grupo.getByRole('radio', { name: 'Ninguna' }).focus()
  await win.keyboard.press('ArrowRight')
  await expect(brote).toHaveAttribute('aria-checked', 'true')
  await expect(brote).toBeFocused()
  await expect.poll(async () => (await leerConfig()).mascota).toEqual({ de: 'iridium', id: 'brote' })
  await app.close()
})

test('elegida, va en la línea de lo que hace la IA, cambia con cada paso y al terminar queda sola', async () => {
  test.setTimeout(120_000)
  const { app, win } = await abrir({ IRIDIUM_FALSO_PREGUNTA: '1' })
  await elegir(win, 'Brote')
  await win.keyboard.press('Escape')

  // Conversación vacía: dormida debajo de Continuar.
  const sola = win.locator('.hilo > .linea-mascota.sola')
  await expect(sola).toHaveAttribute('data-mascota-sola', 'dormida')

  const cuadro = win.getByLabel('Mensaje para la IA')
  await cuadro.fill('Probalo en vivo')
  await cuadro.press('Enter')
  const enVivo = win.locator('.herramientas.en-vivo')
  await expect(enVivo.locator('img.mascota')).toHaveAttribute('data-animacion', 'leyendo')
  // En lugar de la ruedita: ninguna ruedita girando en la línea.
  await expect(enVivo.locator('svg')).toHaveCount(0)
  await expect(enVivo.locator('.que')).toHaveText('Leyendo')
  await expect.poll(() => dibujada(win, '.herramientas.en-vivo img.mascota')).toBe(true)
  await win.locator('.mensaje-ia').last().screenshot({ path: 'test-results/ms1-leyendo.png' })
  await expect(enVivo.locator('img.mascota')).toHaveAttribute('data-animacion', 'probando', {
    timeout: 10_000,
  })
  await win.locator('.mensaje-ia').last().screenshot({ path: 'test-results/ms1-probando.png' })
  await expect(enVivo.locator('img.mascota')).toHaveAttribute('data-animacion', 'festeja', {
    timeout: 10_000,
  })

  // Terminó dejando una pregunta: Te espera, sola debajo de la respuesta.
  await expect(win.getByText('Listo: dejé el estado al día.')).toBeVisible({ timeout: 15_000 })
  await expect(sola).toHaveAttribute('data-mascota-sola', 'espera', { timeout: 10_000 })
  await expect(sola.locator('img')).toHaveAttribute('src', /#espera$/)
  await win.locator('.hilo').screenshot({ path: 'test-results/ms1-te-espera.png' })

  // Ninguna: vuelve la ruedita y no queda la mascota sola.
  await elegir(win, 'Ninguna')
  await win.keyboard.press('Escape')
  await expect(sola).toHaveCount(0)
  await cuadro.fill('Otra vez en vivo')
  await cuadro.press('Enter')
  await expect(enVivo.locator('svg')).toHaveCount(1)
  await expect(enVivo.locator('img.mascota')).toHaveCount(0)
  // Que termine antes de cerrar (con la IA trabajando, cerrar pregunta).
  await expect(win.getByText('Listo: dejé el estado al día.')).toHaveCount(2, { timeout: 20_000 })
  await app.close()
})

test('sin pregunta, festeja unos segundos y se duerme', async () => {
  const { app, win } = await abrir({ IRIDIUM_FALSO_PASO_MS: '300' })
  await elegir(win, 'Nube')
  await win.keyboard.press('Escape')
  const cuadro = win.getByLabel('Mensaje para la IA')
  await cuadro.fill('Hola')
  await cuadro.press('Enter')
  const sola = win.locator('.hilo > .linea-mascota.sola')
  await expect(sola).toHaveAttribute('data-mascota-sola', 'festeja', { timeout: 15_000 })
  await win.locator('.hilo').screenshot({ path: 'test-results/ms1-festeja.png' })
  await expect(sola).toHaveAttribute('data-mascota-sola', 'dormida', { timeout: 6000 })
  await app.close()
})

test('esperando lo que dejó de fondo, la mascota va en la consola, con su ícono quieto (R-213, T-440)', async () => {
  const { app, win } = await abrir({ IRIDIUM_FALSO_PASO_MS: '300' })
  await elegir(win, 'Brote')
  await win.keyboard.press('Escape')
  const cuadro = win.getByLabel('Mensaje para la IA')
  await cuadro.fill('Corré las pruebas de fondo')
  await cuadro.press('Enter')
  const espera = win.locator('.ahora.esperando')
  await expect(espera).toContainText('Corre lo que dejó de fondo')
  await expect(espera.locator('img.mascota')).toHaveAttribute('data-animacion', 'consola')
  await expect(espera.locator('svg.gira')).toHaveCount(0)
  // No queda además la mascota sola debajo: una sola mascota a la vez.
  await expect(win.locator('.hilo > .linea-mascota.sola')).toHaveCount(0)
  await win.locator('.hilo').screenshot({ path: 'test-results/r213-esperando-fondo.png' })
  await expect(win.locator('.hilo')).toContainText('Terminaron las pruebas de fondo', { timeout: 15_000 })
  await app.close()
})

test('con menos movimiento, la dirección lleva quieta', async () => {
  const { app, win } = await abrir()
  await win.emulateMedia({ reducedMotion: 'reduce' })
  await elegir(win, 'Tecla')
  await win.keyboard.press('Escape')
  const img = win.locator('.hilo > .linea-mascota.sola img')
  await expect(img).toHaveAttribute('src', /quieta=1#dormida$/)
  await expect.poll(() => dibujada(win, '.hilo > .linea-mascota.sola img')).toBe(true)
  await app.close()
})
