// T-166 y T-234 (frente Paridad, D-279) con la app abierta y el motor falso: una IA por vez usa la PC. Alfa la usa;
// Beta la pide y su conversación dice «Esperando la PC: la tiene Alfa»; Ajustes › Capacidades dice quién la tiene y
// quién espera. Cuando Alfa termina, Beta sigue sola y termina. También con Beta en Codex.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string
let inicio: string

const estado = '# Estado\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n'

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  inicio = await mkdtemp(join(tmpdir(), 'iridium-e2e-inicio-'))
  // Windows-MCP «instalado» (una muestra: el motor falso no lo corre) y la PC prendida.
  await mkdir(join(inicio, '.local', 'bin'), { recursive: true })
  await writeFile(join(inicio, '.local', 'bin', 'windows-mcp.exe'), '')
  await writeFile(
    join(datos, 'config.json'),
    JSON.stringify({ version: 1, raiz, capacidades: { navegador: false, pc: true, conectoresApagados: [] } }),
  )
  for (const n of ['Alfa', 'Beta']) {
    await mkdir(join(raiz, n, 'docs'), { recursive: true })
    await writeFile(join(raiz, n, 'docs', 'estado.md'), estado)
  }
})

test.afterEach(async () => {
  await cerrarAbiertas()
  for (const c of [raiz, datos, inicio])
    await rm(c, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

async function mandar(win: Page, proyecto: string, texto: string) {
  await win.locator('.tarjeta', { hasText: proyecto }).click()
  const cuadro = win.getByLabel('Mensaje para la IA')
  await cuadro.fill(texto)
  await cuadro.press('Enter')
}

test('la segunda espera su turno, se ve quién la tiene y sigue sola', async () => {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_VSCODE: 'falso',
    IRIDIUM_FALSO_PASO_MS: '150',
    IRIDIUM_PC_INICIO: inicio,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })

  // Alfa usa la PC un buen rato (lento: cada paso tarda diez veces más).
  await mandar(win, 'Alfa', 'usar la pc (lento)')
  const enVivo = win.locator('.herramientas.en-vivo')
  await expect(enVivo).toContainText('Usando la PC', { timeout: 15_000 })

  await win.keyboard.press('Control+1')
  await mandar(win, 'Beta', 'usar la pc')
  // Beta la pide y espera: su línea en vivo dice quién la tiene.
  await expect(win.locator('[data-espera-pc]')).toHaveText('Esperando la PC: la tiene Alfa', {
    timeout: 15_000,
  })
  await win.screenshot({ path: 'test-results/t166-esperando.png' })

  // En Ajustes › Capacidades, la fila de la PC dice quién la usa y quién espera.
  await win.keyboard.press('Control+,')
  await win.getByRole('dialog').getByRole('button', { name: 'Capacidades' }).click()
  const ajustes = win.getByRole('dialog', { name: 'Capacidades' })
  await expect(ajustes.locator('[data-turno-pc]')).toHaveText('La está usando Alfa · espera Beta')
  await win.screenshot({ path: 'test-results/t166-capacidades.png' })
  await win.keyboard.press('Escape')

  // Alfa termina su turno, suelta la PC y Beta sigue sola hasta terminar.
  await expect(win.locator('[data-espera-pc]')).toHaveCount(0, { timeout: 30_000 })
  await expect(win.locator('.compositor').getByRole('button', { name: 'Detener' })).toHaveCount(0, {
    timeout: 30_000,
  })
  await expect(win.getByText('Listo: dejé el estado al día.').last()).toBeVisible()
  await app.close()
})

// T-234: lo mismo con Codex, que pide el turno antes de anunciar la herramienta (su hook corre antes). Alfa (Claude)
// tiene la PC; Beta, con un modelo de Codex, la pide y su conversación dice que espera, aunque Codex todavía no dijo
// qué herramienta va a usar.
test('con Codex: la conversación dice que espera la PC y sigue sola', async () => {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_CODEX: '1',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_VSCODE: 'falso',
    IRIDIUM_FALSO_PASO_MS: '150',
    IRIDIUM_PC_INICIO: inicio,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })

  await mandar(win, 'Alfa', 'usar la pc (lento)')
  await expect(win.locator('.herramientas.en-vivo')).toContainText('Usando la PC', { timeout: 15_000 })

  await win.keyboard.press('Control+1')
  await win.locator('.tarjeta', { hasText: 'Beta' }).click()
  await win.locator('.compositor').getByRole('button', { name: 'Opus' }).click()
  await win.getByRole('menuitemradio', { name: /GPT falso mini/ }).click()
  const cuadro = win.getByLabel('Mensaje para la IA')
  await cuadro.fill('usar la pc')
  await cuadro.press('Enter')
  await expect(win.locator('.cab-conv .nombre-conv')).toContainText('con Codex', { timeout: 15_000 })
  await expect(win.locator('[data-espera-pc]')).toHaveText('Esperando la PC: la tiene Alfa', {
    timeout: 15_000,
  })
  await win.screenshot({ path: 'test-results/t234-codex-esperando.png' })

  await expect(win.locator('[data-espera-pc]')).toHaveCount(0, { timeout: 30_000 })
  await expect(win.locator('.compositor').getByRole('button', { name: 'Detener' })).toHaveCount(0, {
    timeout: 30_000,
  })
  await expect(win.getByText('Listo: dejé el estado al día.').last()).toBeVisible()
  await app.close()
})
