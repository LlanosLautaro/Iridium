// T-156 (frente Paridad) con la app abierta y el motor falso: cuando la IA le pasa una tarea a un subagente, la
// conversación lo muestra como un bloque propio con la tarea, cómo va (pasos, tiempo y tokens) y su último paso
// mientras trabaja; al terminar dice cuánto tardó y gastó, y desplegado muestra lo que hizo. Al reabrir, en
// `pa-subagentes.test.ts` (el motor falso no guarda entre aperturas).
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, type Page, test } from '@playwright/test'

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
  for (const c of [raiz, datos]) await rm(c, { recursive: true, force: true, maxRetries: 5 })
})

test('un subagente es un bloque propio: cómo va mientras trabaja, cuánto gastó al terminar y lo que hizo', async () => {
  const { app, win } = await abrir()
  const cuadro = win.getByLabel('Mensaje para la IA')
  await cuadro.fill('Revisá los documentos con un subagente')
  await cuadro.press('Enter')

  const agente = win.locator('.agente-ia')
  await expect(agente).toContainText('Le pidió a un agente · Explorar')
  await expect(agente).toContainText('Revisar los documentos')
  // Mientras trabaja: la ruedita, lo que lleva y su último paso.
  await expect(agente.locator('.estado-agente')).toHaveText('Trabajando · 2 s · 1 paso · 3 mil tokens')
  await expect(agente.locator('.ultimo')).toHaveText('Leyódocs/estado.md')
  await expect(agente).toHaveAttribute('data-estado', 'trabajando')
  await agente.screenshot({ path: 'test-results/pa-subagente-trabajando.png' })

  // Termina: cuánto tardó y gastó; el último paso ya no está.
  await expect(agente.locator('.estado-agente')).toHaveText('Terminó en 5 s · 2 pasos · 13 mil tokens', {
    timeout: 10_000,
  })
  await expect(agente.locator('.ultimo')).toHaveCount(0)
  // El turno terminó: el proceso se pliega; abierto, el bloque sigue ahí y se despliega con lo que hizo.
  await expect(win.getByText('Listo: dejé el estado al día.')).toBeVisible({ timeout: 10_000 })
  await win.locator('.proceso-cab').click()
  await agente.getByRole('button', { name: /Le pidió a un agente/ }).click()
  await expect(agente.locator('li')).toHaveText(['Leyódocs/estado.md', 'Buscósubagente'])
  await win.screenshot({ path: 'test-results/pa-subagente-terminado.png' })

  await app.close()
})
