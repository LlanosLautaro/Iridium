// T-341 con la app abierta: si Codex no contesta, Iridium lo dice, no cambia lo elegido por Claude y Reintentar lo trae
// de vuelta; y si Claude pierde la sesión, se sigue con Codex desde el mismo aviso.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

/** Codex como IA preferida: es lo que no tiene que cambiar solo. */
const PREFERIDA = {
  ia: 'codex',
  claude: { modelo: null, esfuerzo: null },
  codex: { modelo: 'codex:gpt-falso-mini', esfuerzo: 'low' },
}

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
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz, iaPreferida: PREFERIDA }))
  await mkdir(join(raiz, 'Alfa', 'docs'), { recursive: true })
  await writeFile(join(raiz, 'Alfa', '.proyecto.json'), ficha)
  await writeFile(join(raiz, 'Alfa', 'docs', 'estado.md'), estado)
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await rm(raiz, { recursive: true, force: true, maxRetries: 5 })
  await rm(datos, { recursive: true, force: true, maxRetries: 5 })
})

async function abrir(codex: string, preferida: 'claude' | 'codex') {
  await writeFile(
    join(datos, 'config.json'),
    JSON.stringify({ version: 1, raiz, iaPreferida: { ...PREFERIDA, ia: preferida } }),
  )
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
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  return { app, win }
}

test('Codex no contesta: se dice, el chat sigue en Codex y Reintentar lo trae de vuelta', async () => {
  const { app, win } = await abrir('no-contesta', 'codex')
  // El selector muestra el elegido, no uno de Claude.
  await expect(win.locator('.elegir-ia').first()).toContainText('gpt-falso-mini')
  await win.keyboard.press('Control+,')
  const ajustes = win.getByRole('dialog')
  await ajustes.getByRole('button', { name: 'IA', exact: true }).click()
  const cuenta = win.locator('.cuenta-codex')
  await expect(cuenta).toHaveAttribute('data-codex', 'falla')
  await expect(cuenta).toContainText('Codex no contesta')
  await expect(win.locator('.ia-preferida')).toContainText('no se cambia a Claude')
  await win.screenshot({ path: 'test-results/t341-no-contesta.png' })
  // Las dos primeras veces falla; después vuelve.
  await expect(async () => {
    const boton = cuenta.getByRole('button', { name: 'Reintentar' })
    if (await boton.isVisible()) await boton.click()
    await expect(cuenta).toHaveAttribute('data-codex', 'con-sesion', { timeout: 500 })
  }).toPass({ timeout: 10_000 })
  await expect(cuenta.getByRole('button', { name: 'Reintentar' })).toHaveCount(0)
  await win.screenshot({ path: 'test-results/t341-volvio.png' })
  await ajustes.getByRole('button', { name: 'Cerrar' }).click()

  const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
  await campo.fill('Hola')
  await campo.press('Enter')
  await expect(win.locator('.barra-proyectos .proy.elegido')).toContainText('Terminada')
  await expect(win.locator('.cab-conv .nombre-conv')).toContainText('con Codex')
  await app.close()
})

test('Claude pierde la sesión: Seguir con Codex abre una nueva con lo que se escribió', async () => {
  const { app, win } = await abrir('1', 'claude')
  const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
  // El motor falso termina «sin sesión» con ese texto, con las dos IA: alcanza para ver a quién le llega.
  await campo.fill('Probá sin sesión')
  await campo.press('Enter')
  const falla = win.locator('.falla-ia')
  await expect(falla).toContainText('Claude Code no tiene sesión iniciada')
  await win.screenshot({ path: 'test-results/t341-seguir-con-codex.png' })
  await falla.getByRole('button', { name: 'Seguir con Codex' }).click()
  await expect(win.locator('.cab-conv .nombre-conv')).toContainText('con Codex')
  await expect(win.locator('.hilo')).toContainText('Probá sin sesión')
  await expect(win.locator('.hilo')).toContainText('Ajustes › IA › Cuenta de Codex')
  await expect(falla).toHaveCount(0)
  await win.screenshot({ path: 'test-results/t341-en-codex.png' })
  await app.close()
})
