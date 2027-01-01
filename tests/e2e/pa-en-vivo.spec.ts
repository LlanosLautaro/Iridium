// T-141 (frente Paridad) con la app abierta y el motor falso: mientras la IA trabaja, el grupo de herramientas en
// marcha dice qué hace en palabras («Corriendo las pruebas»), con la ruedita; sin la ruta ni el comando (R-145) y sin
// «· N antes» (Q-378). La línea «Trabajando» de abajo no se repite. Al terminar, el grupo dice lo de siempre.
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
    IRIDIUM_FALSO_PASO_MS: '700',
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

test('el grupo en marcha dice qué hace la IA, en palabras, y al terminar queda como siempre', async () => {
  const { app, win } = await abrir()
  const cuadro = win.getByLabel('Mensaje para la IA')
  await cuadro.fill('Probalo en vivo')
  await cuadro.press('Enter')

  const enVivo = win.locator('.herramientas.en-vivo')
  await expect(enVivo.locator('.que')).toHaveText('Leyendo')
  await expect(enVivo.locator('.cod')).toHaveCount(0)
  await expect(enVivo).toHaveAttribute('role', 'status')
  // Con el grupo en marcha, la línea «Trabajando» de abajo no aparece.
  await expect(win.locator('.hilo > .ahora')).toHaveCount(0)

  // Después de la nota, un grupo nuevo: edita, corre las pruebas y guarda en Git.
  await expect(enVivo.locator('.que')).toHaveText('Corriendo las pruebas', { timeout: 10_000 })
  await expect(enVivo).toHaveText('Corriendo las pruebas')
  await expect(enVivo.locator('.que')).toHaveText('Guardando en Git', { timeout: 10_000 })
  await expect(enVivo).toHaveText('Guardando en Git')
  await expect(enVivo.locator('button')).toHaveCount(0)
  await win.locator('.mensaje-ia').last().screenshot({ path: 'test-results/pa-en-vivo.png' })

  // Termina: no queda nada en marcha y el proceso plegado dice lo de siempre.
  await expect(win.getByText('Listo: dejé el estado al día.')).toBeVisible({ timeout: 10_000 })
  await expect(enVivo).toHaveCount(0)
  await win.locator('.proceso-cab').click()
  await expect(win.locator('.herramientas > button').last()).toHaveText('Usó 3 herramientas')
  await win.locator('.mensaje-ia').last().screenshot({ path: 'test-results/pa-en-vivo-terminado.png' })
  await app.close()
})
