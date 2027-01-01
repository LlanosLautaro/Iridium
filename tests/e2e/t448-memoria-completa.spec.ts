// T-448 (D-481): «Memoria completa» en el detalle del contexto, con la app abierta y el motor falso.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, type Page, test } from '@playwright/test'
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

async function abrir(mas: Record<string, string> = {}): Promise<Page> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '60',
    IRIDIUM_FALSO_MEMORIA: '1',
    IRIDIUM_REVISION: 'no',
    ...mas,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const win = await (await electron.launch({ args: ['.'], env })).firstWindow()
  await win.setViewportSize({ width: 1440, height: 1000 })
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  return win
}
const ctx = (win: Page) => win.locator('.compositor .medidor-ctx')
const interruptor = (win: Page) => win.getByRole('checkbox', { name: /Resumir recién cerca de 1 millón/ })
async function elegirModelo(win: Page, cual: RegExp) {
  await win.locator('.ajustes-ia .elegir-ia').first().getByRole('button').click()
  await win.getByRole('menuitemradio', { name: cual }).first().click()
}
async function mandar(win: Page, texto: string, cuenta: string) {
  const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
  await campo.fill(texto)
  await campo.press('Enter')
  await expect(ctx(win)).toContainText(cuenta, { timeout: 20_000 })
  await expect(win.getByRole('button', { name: 'Detener' })).toHaveCount(0)
}

test('Se prende por conversación, pasa de 400 mil y al apagarla avisa', async () => {
  const win = await abrir({ IRIDIUM_FALSO_CONTEXTO: '350000' })
  await mandar(win, 'Una', '380k/400k')
  await expect(win.locator('.contexto-alto')).toBeVisible()
  await ctx(win).click()
  await expect(interruptor(win)).not.toBeChecked()
  await interruptor(win).click()
  await expect(ctx(win)).toContainText('380k/1M')
  await expect(interruptor(win)).toBeChecked()
  await expect(win.locator('.contexto-alto')).toHaveCount(0)
  await win.screenshot({ path: 'test-results/t448-prendida.png' })
  await win.keyboard.press('Escape')
  await mandar(win, 'Dos', '410k/1M')
  await mandar(win, 'Tres', '440k/1M')
  await expect(win.locator('.linea-aviso.resumida')).toHaveCount(0)

  // Con un modelo que no llega a más, la cuenta y el aviso son los suyos; al volver, los de la completa.
  await elegirModelo(win, /Haiku/)
  await expect(ctx(win)).toContainText('440k/400k')
  await ctx(win).click()
  await expect(interruptor(win)).toHaveCount(0)
  await expect(win.locator('.memoria-pasada')).toContainText('se resume en el próximo mensaje')
  await win.keyboard.press('Escape')
  await elegirModelo(win, /Opus/)
  await expect(ctx(win)).toContainText('440k/1M')

  await ctx(win).click()
  await interruptor(win).click()
  await expect(win.locator('.memoria-pasada')).toContainText('se resume en el próximo mensaje')
  await expect(ctx(win)).toContainText('440k/400k')
  await win.screenshot({ path: 'test-results/t448-pasada.png' })
  await win.keyboard.press('Escape')
  await mandar(win, 'Cuatro', '55k/400k')
  await expect(win.locator('.linea-aviso.resumida')).toHaveCount(1)
})

test('Una nueva la trae apagada, y con Haiku no sale', async () => {
  const win = await abrir()
  await mandar(win, 'Una', '50k/400k')
  await ctx(win).click()
  await interruptor(win).click()
  await expect(ctx(win)).toContainText('50k/1M')
  await win.keyboard.press('Escape')
  await win.getByRole('button', { name: 'Nueva', exact: true }).first().click()
  await mandar(win, 'Otra', '50k/400k')
  await ctx(win).click()
  await expect(interruptor(win)).not.toBeChecked()
  await win.keyboard.press('Escape')
  await elegirModelo(win, /Haiku/)
  await ctx(win).click()
  await expect(win.getByRole('menuitem', { name: 'Resumir la conversación' })).toBeVisible()
  await expect(interruptor(win)).toHaveCount(0)
})
