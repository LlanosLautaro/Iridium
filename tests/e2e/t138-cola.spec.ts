// T-138 (frente Paridad): los mensajes en cola, con el motor falso. Lo que se escribe con la IA trabajando no entra en
// su turno: queda arriba del cuadro y sale solo cuando termina; Mandar ahora lo suma al turno, Editar lo vuelve al
// cuadro, la ✕ lo quita y, si la detenés, queda «sin mandar» hasta que lo mandes.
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

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '150',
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
  // Con «Queda en cola» elegido en Ajustes (T-198): sin tocar la casilla, Enter la pone en cola.
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz, conIaTrabajando: 'cola' }))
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

const mios = (win: Page, texto: string) => win.locator('.turno.usuario', { hasText: texto })

test('lo escrito mientras trabaja queda en cola y sale solo al terminar; la ✕ lo quita (T-138)', async () => {
  const { app, win } = await abrir()
  const cuadro = win.getByLabel('Mensaje para la IA')
  await ponerATrabajar(win, 'Primero')
  await expect(cuadro).toHaveAttribute('placeholder', 'Escribe lo que sigue: sale cuando la IA termine…')
  await cuadro.fill('Segundo pedido')
  await cuadro.press('Enter')
  await cuadro.fill('Tercero, que me arrepiento')
  await cuadro.press('Enter')
  const cola = win.getByRole('region', { name: 'Mensajes en cola' })
  await expect(cola).toContainText('En cola: sale cuando la IA termine')
  await expect(cola.locator('li')).toHaveCount(2)
  await expect(cuadro).toHaveValue('')
  // No entró en el turno: no hay mensaje tuyo con ese texto.
  await expect(mios(win, 'Segundo pedido')).toHaveCount(0)
  await win.screenshot({ path: 'test-results/t138-en-cola.png' })

  await cola.getByRole('button', { name: 'Quitar de la cola: Tercero, que me arrepiento' }).click()
  await expect(cola.locator('li')).toHaveCount(1)

  // Al terminar el turno, sale solo y la cola se va.
  await expect(mios(win, 'Segundo pedido')).toHaveCount(1, { timeout: 20_000 })
  await expect(cola).toHaveCount(0)
  await expect(mios(win, 'Tercero')).toHaveCount(0)
  await win.screenshot({ path: 'test-results/t138-salio.png' })
  await cerrar(app, win)
})

test('Mandar ahora lo suma al turno y Editar lo vuelve al cuadro (T-138)', async () => {
  const { app, win } = await abrir()
  const cuadro = win.getByLabel('Mensaje para la IA')
  await ponerATrabajar(win, 'Primero')
  const cola = win.getByRole('region', { name: 'Mensajes en cola' })

  await cuadro.fill('Ya mismo')
  await cuadro.press('Enter')
  await cola.getByRole('button', { name: 'Mandar ahora' }).click()
  await expect(mios(win, 'Ya mismo')).toHaveCount(1)
  await expect(cola).toHaveCount(0)
  // Sigue trabajando: entró en el mismo turno.
  await expect(win.locator('.compositor').getByRole('button', { name: 'Detener' })).toBeVisible()

  await cuadro.fill('Para cambiar')
  await cuadro.press('Enter')
  await cuadro.fill('Lo que estaba')
  await cola.getByRole('button', { name: 'Editar' }).click()
  await expect(cuadro).toHaveValue('Lo que estaba\n\nPara cambiar')
  await expect(cola).toHaveCount(0)
  await cerrar(app, win)
})

test('si la detenés, lo de la cola queda sin mandar hasta que lo mandes (T-138)', async () => {
  const { app, win } = await abrir()
  const cuadro = win.getByLabel('Mensaje para la IA')
  await ponerATrabajar(win, 'Primero')
  await cuadro.fill('Después de esto')
  await cuadro.press('Enter')
  await win.locator('.compositor').getByRole('button', { name: 'Detener' }).click()
  const cola = win.getByRole('region', { name: 'Mensajes en cola' })
  await expect(cola).toContainText('Sin mandar: detuviste a la IA')
  await expect(mios(win, 'Después de esto')).toHaveCount(0)
  await win.screenshot({ path: 'test-results/t138-sin-mandar.png' })
  await cola.getByRole('button', { name: 'Mandar', exact: true }).click()
  await expect(mios(win, 'Después de esto')).toHaveCount(1)
  await expect(cola).toHaveCount(0)
  await cerrar(app, win)
})
