// T-228 con la app abierta: en una PC sin sesión de Claude Code se puede iniciar sesión en Codex desde Ajustes › IA,
// aparecen sus modelos en el chat y una conversación nueva trabaja con Codex, sin pedir la sesión de Claude.
// Con el motor falso sin sesión (IRIDIUM_FALSO_ESTADO) y un Codex falso sin cuenta (IRIDIUM_FALSO_CODEX).
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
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

test('sin sesión de Claude: se inicia sesión en Codex desde Ajustes › IA y se chatea con Codex', async () => {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_ESTADO: 'sin-sesion',
    IRIDIUM_FALSO_CODEX: 'sin-sesion',
    IRIDIUM_FALSO_PASO_MS: '30',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()

  // Claude sin sesión; la cuenta de Codex igual se ve, con su botón, y dice que no hay nada que instalar.
  await win.keyboard.press('Control+,')
  await win.getByRole('dialog').getByRole('button', { name: 'IA', exact: true }).click()
  await expect(win.locator('.cuenta-claude')).toHaveAttribute('data-motor', 'sin-sesion')
  const cuenta = win.locator('.cuenta-codex')
  await expect(cuenta).toHaveAttribute('data-codex', 'sin-sesion')
  await expect(cuenta).toContainText('Codex ya viene con Iridium, no hay que instalar nada')
  await win.screenshot({ path: 'test-results/t228-ajustes-sin-claude.png' })
  await cuenta.getByRole('button', { name: 'Iniciar sesión' }).click()
  await expect(cuenta).toHaveAttribute('data-codex', 'con-sesion', { timeout: 10_000 })
  await expect(cuenta).toContainText('Sesión iniciada · Plan free')
  await expect(win.locator('.cuenta-claude')).toHaveAttribute('data-motor', 'sin-sesion')
  await win.screenshot({ path: 'test-results/t228-ajustes-codex-con-sesion.png' })
  await win.getByRole('dialog').getByRole('button', { name: 'Cerrar' }).click()

  // El selector del chat ofrece el modelo de Codex, ya elegido, y el mensaje sale con Codex.
  await expect(win.locator('.compositor').getByRole('button', { name: 'GPT falso mini' })).toBeVisible()
  const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
  await campo.fill('Hola')
  await campo.press('Enter')
  await expect(win.locator('.barra-proyectos .proy.elegido')).toContainText('Terminada')
  await expect(win.locator('[data-tipo="sin-sesion"]')).toHaveCount(0)
  await expect(win.locator('.cab-conv .nombre-conv')).toContainText('con Codex')
  await win.screenshot({ path: 'test-results/t228-chat-con-codex.png' })
  await app.close()
})
