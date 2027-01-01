// OA-I3 con la app abierta (frente OpenAI, D-245): en una conversación de Codex no hay comandos con «/»; el uso de
// Codex se pone al día al terminar su turno; en Ajustes › Capacidades, la fila de Codex, sus conectores aparte (Conectar
// y apagar) e iniciar sesión con ChatGPT. Con el motor falso y un Codex falso (IRIDIUM_FALSO_CODEX).
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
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

async function abrir(codex = '1') {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_CODEX: codex,
    IRIDIUM_FALSO_PASO_MS: '30',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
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
  await expect(win.locator('.barra-proyectos .proy.elegido')).toContainText('Terminada')
}

async function abrirCapacidades(win: Page) {
  await win.keyboard.press('Control+,')
  await win.getByRole('dialog').getByRole('button', { name: 'Capacidades' }).click()
  return win.getByRole('dialog', { name: 'Capacidades' })
}

const leerConfig = async () => JSON.parse(await readFile(join(datos, 'config.json'), 'utf8'))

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
  await rm(raiz, { recursive: true, force: true, maxRetries: 5 })
  await rm(datos, { recursive: true, force: true, maxRetries: 5 })
})

test('con Codex no hay «/», lo que empieza con «/» va como texto y su uso se pone al día', async () => {
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })

  // Con Claude, «/» abre la lista de comandos.
  await campo.fill('/')
  await expect(win.locator('#lista-comandos')).toBeVisible()
  await campo.fill('')

  // Con un modelo de Codex elegido (conversación nueva), ni la lista ni «Comandos» en el +.
  await win.locator('.compositor').getByRole('button', { name: 'Opus' }).click()
  await expect(win.locator('.titulo-menu', { hasText: 'OpenAI · Codex' })).toContainText('usaste el 3 %')
  await win.getByRole('menuitemradio', { name: /GPT falso mini/ }).click()
  await campo.fill('/model')
  await expect(win.locator('#lista-comandos')).toHaveCount(0)
  await win.locator('.compositor').getByRole('button', { name: 'Agregar archivos o fotos' }).click()
  await expect(win.getByRole('menuitem', { name: /Comandos/ })).toHaveCount(0)
  await win.keyboard.press('Escape')
  await win.screenshot({ path: 'test-results/oa3-sin-comandos.png' })

  // «/model» no es un comando escondido para Codex: sale como texto y Codex trabaja.
  await mandar(win, '/model gpt')
  await expect(win.locator('.cab-conv .nombre-conv')).toContainText('con Codex')
  await expect(win.locator('.conversacion')).toContainText('Listo: dejé el estado al día.')

  // El uso de Codex se leyó de nuevo al terminar el turno: el falso suma 2 puntos.
  await win.locator('.compositor').getByRole('button', { name: 'GPT falso mini' }).click()
  await expect(win.locator('.titulo-menu', { hasText: 'OpenAI · Codex' })).toContainText('usaste el 5 %')
  await app.close()
})

test('Ajustes › Capacidades: la fila de Codex y sus conectores, que se conectan y se apagan solo en Iridium', async () => {
  const { app, win } = await abrir()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  const ajustes = await abrirCapacidades(win)
  await expect(ajustes.locator('[data-codex="con-sesion"]')).toContainText('Plan free · usaste el 3 %')
  await expect(ajustes.getByRole('heading', { name: 'Conectores de Codex' })).toBeVisible()
  const notion = ajustes.locator('[data-conector="codex:notion"]')
  await expect(notion).toContainText('falta iniciar sesión')
  await expect(notion).toContainText('agregado en Codex')
  await expect(ajustes.locator('[data-conector="codex:github"]')).toContainText('conectado')
  // La PC y el navegador dicen que valen también para Codex.
  await expect(ajustes.locator('[data-pc]')).toContainText('Con Codex, usa la PC con lo suyo')
  await ajustes.locator('[data-codex]').scrollIntoViewIfNeeded()
  await win.screenshot({ path: 'test-results/oa3-capacidades.png' })

  await ajustes.getByRole('button', { name: 'Conectar Notion' }).click()
  await expect(notion).toContainText('conectado')

  await ajustes.getByRole('switch', { name: 'Usar Github' }).click()
  await expect(ajustes.locator('[data-conector="codex:github"]')).toContainText('apagado')
  await expect
    .poll(async () => (await leerConfig()).capacidades?.conectoresApagados)
    .toEqual(['codex:github'])
  await app.close()
})

test('sin sesión en Codex: Iniciar sesión con ChatGPT desde Capacidades, y aparecen sus modelos', async () => {
  const { app, win } = await abrir('sin-sesion')
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win.locator('.compositor').getByRole('button', { name: 'Opus' }).click()
  await expect(win.locator('.titulo-menu', { hasText: 'OpenAI' })).toHaveCount(0)
  await win.keyboard.press('Escape')

  const ajustes = await abrirCapacidades(win)
  const fila = ajustes.locator('[data-codex]')
  await expect(fila).toHaveAttribute('data-codex', 'sin-sesion')
  await expect(fila).toContainText('Falta iniciar sesión')
  await fila.scrollIntoViewIfNeeded()
  await win.screenshot({ path: 'test-results/oa3-sin-sesion.png' })
  await ajustes.getByRole('button', { name: 'Iniciar sesión con ChatGPT' }).click()
  await expect(fila).toHaveAttribute('data-codex', 'con-sesion')
  await expect(fila).toContainText('Plan free')
  await ajustes.getByRole('button', { name: 'Cerrar' }).click()

  await win.locator('.compositor').getByRole('button', { name: 'Opus' }).click()
  await expect(win.locator('.titulo-menu', { hasText: 'OpenAI · Codex' })).toBeVisible()
  await app.close()
})

test('Ajustes › IA: la cuenta de Codex como la de Claude, con Iniciar sesión y después Cambiar de cuenta', async () => {
  const { app, win } = await abrir('sin-sesion')
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win.keyboard.press('Control+,')
  await win.getByRole('dialog').getByRole('button', { name: 'IA', exact: true }).click()
  const cuenta = win.locator('.cuenta-codex')
  await expect(cuenta).toHaveAttribute('data-codex', 'sin-sesion')
  await expect(cuenta).toContainText('Sin sesión: sus modelos no aparecen en el chat')
  await win.screenshot({ path: 'test-results/oa3-ajustes-ia-codex-sin-sesion.png' })
  await cuenta.getByRole('button', { name: 'Iniciar sesión' }).click()
  await expect(cuenta).toHaveAttribute('data-codex', 'con-sesion', { timeout: 10_000 })
  await expect(cuenta).toContainText('Sesión iniciada · Plan free')
  await expect(cuenta.getByRole('button', { name: 'Cambiar de cuenta' })).toBeVisible()
  await win.screenshot({ path: 'test-results/oa3-ajustes-ia-codex-con-sesion.png' })
  await app.close()
})

test('Ajustes › IA: sin Codex en la PC, la cuenta lo dice y no ofrece entrar', async () => {
  const { app, win } = await abrir('')
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win.keyboard.press('Control+,')
  await win.getByRole('dialog').getByRole('button', { name: 'IA', exact: true }).click()
  const cuenta = win.locator('.cuenta-codex')
  await expect(cuenta).toHaveAttribute('data-codex', 'sin-codex')
  await expect(cuenta).toContainText('Codex viene con Iridium (no hay que instalar nada), pero no respondió')
  await expect(cuenta.getByRole('button')).toHaveCount(0)
  await app.close()
})
