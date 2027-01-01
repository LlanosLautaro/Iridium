// T-256 (frente Paridad, R-200): mientras la IA trabaja, otra conversación del proyecto se abre para leer desde el
// reloj, sin cortar ni cambiar la que trabaja: «Volver a la que trabaja» la trae de nuevo, y cuando la IA termina se
// puede seguir la que se lee.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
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

async function abrir(pasoMs = 150): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: String(pasoMs),
    IRIDIUM_VSCODE: 'falso',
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
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await mkdir(join(raiz, 'Alfa', 'docs'), { recursive: true })
  await writeFile(join(raiz, 'Alfa', '.proyecto.json'), ficha)
  await writeFile(join(raiz, 'Alfa', 'docs', 'estado.md'), estado)
})

test.afterEach(async () => {
  await cerrarAbiertas()
  for (const c of [raiz, datos]) await rm(c, { recursive: true, force: true, maxRetries: 5 })
})

/** Manda un mensaje lento, para tener a la IA trabajando un rato. */
async function ponerATrabajar(win: Page, texto: string): Promise<void> {
  const cuadro = win.getByLabel('Mensaje para la IA')
  await cuadro.fill(`${texto} (lento)`)
  await cuadro.press('Enter')
  await expect(win.locator('.compositor').getByRole('button', { name: 'Detener' })).toBeVisible()
}

/** Cierra Iridium cuando la IA terminó: con un turno en marcha, cerrar pregunta antes (F-6). */
async function cerrar(app: ElectronApplication, win: Page): Promise<void> {
  await expect(win.locator('.compositor').getByRole('button', { name: 'Detener' })).toHaveCount(0, {
    timeout: 30_000,
  })
  await app.close()
}

const titulo = (win: Page) => win.locator('.cab-conv .nombre-conv b')

test('con la IA trabajando, otra se lee y se vuelve a la que trabaja; al terminar, se puede seguir esa (T-256)', async () => {
  const { app, win } = await abrir()
  const cuadro = win.getByLabel('Mensaje para la IA')
  await cuadro.fill('Primera charla')
  await cuadro.press('Enter')
  await expect(win.locator('.compositor').getByRole('button', { name: 'Detener' })).toHaveCount(0, {
    timeout: 30_000,
  })
  await win.getByRole('button', { name: 'Nueva', exact: true }).click()
  await ponerATrabajar(win, 'La que trabaja')
  await expect(titulo(win)).toContainText('La que trabaja')

  // El reloj deja abrir la otra mientras trabaja: se ve su charla, «Solo lectura» y el aviso en lugar del cuadro.
  await win.getByRole('button', { name: 'Conversaciones anteriores', exact: true }).click()
  const lista = win.locator('.anteriores [role="menu"]')
  const vieja = lista.getByRole('menuitem', { name: /Primera charla/ })
  await expect(vieja).toBeEnabled()
  await vieja.click()
  await expect(titulo(win)).toHaveText('Primera charla')
  await expect(win.locator('.cab-conv .nombre-conv span')).toContainText('Solo lectura')
  await expect(win.locator('.hilo.leyendo')).toContainText('Primera charla')
  await expect(win.locator('.hilo.leyendo')).not.toContainText('La que trabaja')
  await expect(win.locator('.compositor')).toBeHidden()
  const aviso = win.locator('.leyendo-otra')
  await expect(aviso).toContainText('la IA sigue trabajando')
  await win.screenshot({ path: 'test-results/t256-leyendo.png' })

  // En el reloj, la que se lee dice «leyendo» y la que trabaja, «trabajando ahora».
  await win.getByRole('button', { name: 'Conversaciones anteriores', exact: true }).click()
  await expect(lista.getByRole('menuitem', { name: /Primera charla/ })).toContainText('leyendo')
  await expect(lista.getByRole('menuitem', { name: /La que trabaja/ })).toContainText('trabajando ahora')
  await win.keyboard.press('Escape')

  // Volver a la que trabaja: sigue ahí, trabajando, con lo que se había escrito.
  await aviso.getByRole('button', { name: 'Volver a la que trabaja' }).click()
  await expect(titulo(win)).toContainText('La que trabaja')
  await expect(win.locator('.compositor').getByRole('button', { name: 'Detener' })).toBeVisible()
  await expect(win.locator('.hilo')).not.toContainText('Primera charla')

  // De nuevo a leer la otra; cuando la IA termina, el aviso ofrece seguirla.
  await win.getByRole('button', { name: 'Conversaciones anteriores', exact: true }).click()
  await lista.getByRole('menuitem', { name: /Primera charla/ }).click()
  await expect(aviso).toContainText('La IA ya terminó', { timeout: 30_000 })
  await win.screenshot({ path: 'test-results/t256-termino.png' })
  await aviso.getByRole('button', { name: 'Seguir esta' }).click()
  await expect(aviso).toHaveCount(0)
  await expect(titulo(win)).toHaveText('Primera charla')
  await expect(win.locator('.cab-conv .nombre-conv span')).not.toContainText('Solo lectura')
  await cuadro.fill('Sigo en la primera')
  await cuadro.press('Enter')
  await expect(win.locator('.hilo')).toContainText('Sigo en la primera')
  await expect(win.locator('.hilo')).toContainText('Primera charla')
  await cerrar(app, win)
})

test('mientras la IA espera lo que dejó de fondo, otra se lee sin cortarlo y la IA retoma sola (T-272)', async () => {
  // Pasos lentos: lo de fondo dura tres, unos 6 s, para leer la otra mientras espera.
  const { app, win } = await abrir(2000)
  const cuadro = win.getByLabel('Mensaje para la IA')
  await cuadro.fill('Primera charla')
  await cuadro.press('Enter')
  await expect(win.locator('.compositor').getByRole('button', { name: 'Detener' })).toHaveCount(0, {
    timeout: 30_000,
  })
  await win.getByRole('button', { name: 'Nueva', exact: true }).click()
  await cuadro.fill('Corré las pruebas de fondo')
  await cuadro.press('Enter')
  await expect(win.locator('.hilo')).toContainText('Esperando lo que dejó de fondo', { timeout: 30_000 })

  // El reloj la abre para leer, como con la IA trabajando: no la elige ni corta lo de fondo.
  await win.getByRole('button', { name: 'Conversaciones anteriores', exact: true }).click()
  const lista = win.locator('.anteriores [role="menu"]')
  await lista.getByRole('menuitem', { name: /Primera charla/ }).click()
  await expect(titulo(win)).toHaveText('Primera charla')
  await expect(win.locator('.cab-conv .nombre-conv span')).toContainText('Solo lectura')
  const aviso = win.locator('.leyendo-otra')
  await expect(aviso).toContainText('espera lo que dejó de fondo')
  await expect(aviso.getByRole('button', { name: 'Seguir esta' })).toHaveCount(0)
  await win.screenshot({ path: 'test-results/t272-leyendo-con-fondo.png' })

  // Termina lo de fondo y la IA retoma sola en la suya; recién ahí se puede seguir la que se lee.
  await expect(aviso).toContainText('La IA ya terminó', { timeout: 30_000 })
  await aviso.getByRole('button', { name: 'Volver a la otra' }).click()
  await expect(titulo(win)).toContainText('Corré las pruebas de fondo')
  await expect(win.locator('.hilo')).toContainText('Terminaron las pruebas de fondo')
  await cerrar(app, win)
})
