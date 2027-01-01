// OA-I4 con la app abierta (frente OpenAI): cuando Codex se queda sin uso o sin sesión, la conversación lo dice con el
// nombre de Codex y Claude sigue con su sesión; un modelo de Codex guardado sin Codex en la PC no deja al chat sin
// «/» ni lo manda a Codex. Con el motor falso y un Codex falso (IRIDIUM_FALSO_CODEX); el Codex falso falla a pedido
// con «agotado» o «sin sesión» en el mensaje, como el Claude falso.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, type Page, test } from '@playwright/test'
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

async function abrir(codex: string | null) {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '30',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  if (codex) env.IRIDIUM_FALSO_CODEX = codex
  else delete env.IRIDIUM_FALSO_CODEX
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

async function mandar(win: Page, texto: string) {
  const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
  await campo.fill(texto)
  await campo.press('Enter')
  await expect(win.locator('.barra-proyectos .proy.elegido')).toContainText('Error')
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await mkdir(join(raiz, 'Alfa', 'docs'), { recursive: true })
  await writeFile(join(raiz, 'Alfa', '.proyecto.json'), ficha)
  await writeFile(join(raiz, 'Alfa', 'docs', 'estado.md'), estado)
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await rm(raiz, { recursive: true, force: true, maxRetries: 5 })
  await rm(datos, { recursive: true, force: true, maxRetries: 5 })
})

test('sin uso o sin sesión, Codex lo dice con su nombre y Claude sigue con su sesión', async () => {
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  const { app, win } = await abrir('1')
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win.locator('.compositor').getByRole('button', { name: 'Opus' }).click()
  await win.getByRole('menuitemradio', { name: /GPT falso mini/ }).click()

  await mandar(win, 'Probá agotado')
  await expect(win.locator('[data-tipo="uso"]')).toContainText('Se agotó el uso de Codex')
  // El uso de Claude, abajo, no se toca.
  await expect(win.locator('.medidor-uso[data-nivel="agotada"]')).toHaveCount(0)
  await win.screenshot({ path: 'test-results/oa4-uso-agotado.png' })

  // Continuar la misma conversación de Codex, ahora sin sesión.
  await mandar(win, 'Probá sin sesión')
  await expect(win.getByText('Codex no tiene sesión con tu cuenta de ChatGPT')).toBeVisible()
  await expect(win.locator('[data-tipo="sin-sesion"]')).toHaveCount(0)
  await win.screenshot({ path: 'test-results/oa4-sin-sesion.png' })
  // No se acumula, y se va al mandar otro mensaje (R-223).
  await mandar(win, 'Otra vez sin sesión')
  await expect(win.getByText('Otra vez sin sesión')).not.toHaveCount(0)
  await expect(win.getByText('Codex no tiene sesión con tu cuenta de ChatGPT')).toHaveCount(1)
  const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
  await campo.fill('Ahora anda')
  await campo.press('Enter')
  await expect(win.locator('.barra-proyectos .proy.elegido')).toContainText('Terminada')
  await expect(win.getByText('Codex no tiene sesión con tu cuenta de ChatGPT')).toHaveCount(0)

  // Claude no perdió su sesión: el selector sigue con sus modelos y los de Codex.
  await win.locator('.compositor').getByRole('button', { name: 'GPT falso mini' }).click()
  await expect(win.getByRole('menuitemradio', { name: /Opus/ }).first()).toBeVisible()
  await app.close()
})

test('sin Codex en la PC, el modelo de Codex guardado no cuenta: hay «/» y trabaja Claude', async () => {
  const ruta = join(raiz, 'Alfa')
  await writeFile(
    join(datos, 'config.json'),
    JSON.stringify({
      version: 1,
      raiz,
      ajustesIa: { [ruta]: { modelo: 'codex:gpt-falso-mini', esfuerzo: 'low' } },
    }),
  )
  const { app, win } = await abrir(null)
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
  await expect(win.locator('.compositor').getByRole('button', { name: 'Opus' })).toBeVisible()
  await campo.fill('/')
  await expect(win.locator('#lista-comandos')).toBeVisible()
  await campo.fill('Hola')
  await campo.press('Enter')
  await expect(win.locator('.barra-proyectos .proy.elegido')).toContainText('Terminada')
  await expect(win.locator('.conversacion')).not.toContainText('con Codex')
  await app.close()
})
