// T-280 (Q-506) con la app abierta y el motor falso: el detalle de la cuenta del pie tiene su desglose también mientras
// la IA trabaja (el del turno anterior con lo nuevo en la conversación) y dice que el exacto llega al terminar.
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

test('el desglose se ve mientras la IA trabaja, desde el segundo turno (T-280)', async () => {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '400',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const evidencia = join('test-results', 't280')
  await mkdir(evidencia, { recursive: true })
  try {
    const win = await app.firstWindow()
    await win.setViewportSize({ width: 1440, height: 900 })
    await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
    const ctx = win.locator('.compositor .medidor-ctx')
    const detalle = win.locator('.detalle-ctx')
    const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
    const terminada = win.locator('.barra-proyectos .proy.elegido')
    // Primer turno: todavía no hay desglose anterior, se ve el total y lo dice.
    await campo.fill('Algo lento')
    await campo.press('Enter')
    await expect(ctx).toContainText('35k/200k')
    await ctx.click()
    await expect(detalle).toContainText('Mientras la IA trabaja se ve el total')
    await win.screenshot({ path: join(evidencia, '1-primer-turno-trabajando.png'), animations: 'disabled' })
    await win.keyboard.press('Escape')
    await expect(terminada).toContainText('Terminada', { timeout: 30_000 })
    await expect(ctx).toContainText('50k/200k')
    // Segundo turno: el desglose en vivo, con lo nuevo en la conversación.
    await campo.fill('Otra cosa lenta')
    await campo.press('Enter')
    await expect(ctx).toContainText('65k/200k')
    await ctx.click()
    await expect(detalle).toContainText('Instrucciones del sistema')
    await expect(detalle).toContainText('Mientras la IA trabaja es aproximado')
    await expect(detalle.locator('.desglose li', { hasText: 'La conversación' })).toContainText('45k')
    await win.screenshot({ path: join(evidencia, '2-segundo-turno-trabajando.png'), animations: 'disabled' })
    await win.keyboard.press('Escape')
    // Al terminar, el exacto y sin la nota del en vivo.
    await expect(terminada).toContainText('Terminada', { timeout: 30_000 })
    await expect(ctx).toContainText('80k/200k')
    await ctx.click()
    await expect(detalle).toContainText('Instrucciones del sistema')
    await expect(detalle).not.toContainText('Mientras la IA trabaja')
    await win.screenshot({ path: join(evidencia, '3-segundo-turno-terminado.png'), animations: 'disabled' })
  } finally {
    await app.close()
  }
})
