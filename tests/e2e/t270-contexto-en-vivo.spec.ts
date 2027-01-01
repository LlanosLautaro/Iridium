// T-270 (R-205) con la app abierta y el motor falso: la cuenta de tokens se ve y sube mientras la IA trabaja, en el
// pie del cuadro al lado del modelo y Detener, sin esperar a que termine el turno.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await mkdir(join(raiz, 'Alfa', 'docs'), { recursive: true })
  await writeFile(
    join(raiz, 'Alfa', '.proyecto.json'),
    JSON.stringify({
      version: 1,
      descripcion: 'Un proyecto',
      estado: 'en-desarrollo',
      etiquetas: [],
      icono: null,
    }),
  )
  await writeFile(
    join(raiz, 'Alfa', 'docs', 'estado.md'),
    '# Estado\n\n## Hito actual\n7 — Construcción\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nHacer la grilla.\n',
  )
})
test.afterEach(async () => {
  await cerrarAbiertas()
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('la cuenta de tokens aparece con la primera respuesta y queda la del final al terminar (T-270)', async () => {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '150',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  try {
    const win = await app.firstWindow()
    await win.setViewportSize({ width: 1440, height: 900 })
    await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
    const ctx = win.locator('.compositor .medidor-ctx')
    // Una conversación nueva: todavía no hay cuenta.
    await expect(ctx).toHaveCount(0)
    const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
    await campo.fill('Algo lento')
    await campo.press('Enter')
    const detener = win.locator('.compositor').getByRole('button', { name: 'Detener' })
    // Mientras trabaja (Detener a la vista), la cuenta ya está: lo usado en la primera respuesta.
    await expect(ctx).toContainText('35k/200k')
    await expect(detener).toBeVisible()
    await win.locator('.compositor').screenshot({ path: 'test-results/t270-en-vivo.png' })
    // Al terminar, la del final, con su desglose.
    await expect(win.locator('.barra-proyectos .proy.elegido')).toContainText('Terminada', {
      timeout: 30_000,
    })
    await expect(ctx).toContainText('50k/200k')
    await ctx.click()
    await expect(win.locator('.detalle-ctx')).toContainText('Instrucciones del sistema')
    await win.locator('.compositor').screenshot({ path: 'test-results/t270-al-terminar.png' })
  } finally {
    await app.close()
  }
})
