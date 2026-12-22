import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { _electron as electron, expect, test } from '@playwright/test'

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
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('Resumir la conversación desde el detalle del contexto, sin perder lo escrito (T-309)', async () => {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '700',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  try {
    const win = await app.firstWindow()
    await win.setViewportSize({ width: 1440, height: 900 })
    await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
    const ctx = win.locator('.compositor .medidor-ctx')
    const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
    const boton = win.getByRole('menuitem', { name: 'Resumir la conversación' })
    await campo.fill('Hola')
    await campo.press('Enter')
    // Con la IA trabajando no se puede.
    await expect(ctx).toContainText('35k/200k')
    await ctx.click()
    await expect(boton).toBeDisabled()
    await expect(ctx).toContainText('50k/200k', { timeout: 30_000 })
    await expect(boton).toBeEnabled()
    await win.screenshot({ path: 'test-results/t309-detalle.png' })
    await win.keyboard.press('Escape')
    await campo.fill('Un borrador')
    await ctx.click()
    await boton.click()
    await expect(win.locator('.hilo .ahora')).toContainText('Resumiendo la conversación')
    await win.screenshot({ path: 'test-results/t309-resumiendo.png' })
    await expect(win.locator('.linea-aviso.resumida')).toContainText('Conversación resumida')
    await expect(ctx).toContainText('25k/200k')
    await expect(campo).toHaveValue('Un borrador')
    await win.screenshot({ path: 'test-results/t309-resumida.png' })
  } finally {
    await app.close()
  }
})
