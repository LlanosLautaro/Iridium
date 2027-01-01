// T-156 (frente Paridad) con la app abierta y el motor falso: cuando la IA le pasa una tarea a un subagente, la
// conversación lo muestra como un bloque propio con la tarea, cómo va (pasos, tiempo y tokens) y su último paso
// mientras trabaja; al terminar dice cuánto tardó y gastó, y desplegado muestra lo que hizo. Al reabrir, en
// `pa-subagentes.test.ts` (el motor falso no guarda entre aperturas).
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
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
  await cerrarAbiertas()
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

test('el evaluador habla con su burbuja como la de la IA, entre lo que la IA dice antes y después (D-358, T-281)', async () => {
  const { app, win } = await abrir()
  const cuadro = win.getByLabel('Mensaje para la IA')
  await cuadro.fill('Pasale los criterios al evaluador')
  await cuadro.press('Enter')

  const ev = win.locator('.mensaje-evaluador')
  await expect(ev).toHaveAttribute('aria-label', 'Evaluador de Claude')
  await expect(ev.locator('.quien')).toContainText('Evaluador de Claude')
  // Mientras trabaja: lo que dijo, la ruedita con el comando en marcha y cuánto lleva.
  await expect(ev.locator('.nota-ia').first()).toHaveText(
    'Abro la app con el motor falso y recorro la galería con los criterios.',
  )
  await expect(ev.getByRole('status')).toContainText('Ejecutópnpm e2e galeria.spec.ts')
  await expect(ev.locator('.cuanto')).toHaveText('20 s · 9 mil tokens')
  await win.locator('.panel-conversacion, .conversacion-panel, main').first().screenshot({
    path: 'test-results/t277-evaluador-trabajando.png',
  })

  // Termina: lo que fue diciendo y sus comandos, en orden; su respuesta en la letra de la conversación y cuánto
  // tardó y gastó.
  await expect(ev.locator('.respuesta-ev strong')).toHaveText('2 de 3', { timeout: 10_000 })
  await expect(ev.locator('.respuesta-ev li')).toHaveCount(3)
  await expect(ev.locator('.cuanto')).toHaveText('3 min · 41 mil tokens')
  await expect(ev.getByRole('status')).toHaveCount(0)
  await expect(ev.locator('.nota-ia')).toHaveText([
    'Abro la app con el motor falso y recorro la galería con los criterios.',
    'Arrastrar anda. Con el teclado no se mueve: lo anoto y escribo el informe.',
  ])
  await expect(ev.locator('.pasos-ev')).toHaveText([
    'Ejecutópnpm e2e galeria.spec.ts',
    'Escribiódocs/evidencia/GA-I3.md',
  ])
  // Lo de adentro, en orden: lo que dijo, su comando, lo que dijo y su comando, y la respuesta al final.
  await expect(ev.locator(':scope > :is(.nota-ia, .pasos-ev, .respuesta-ev)')).toHaveCount(5)

  // La IA habla antes y después, cada vez en su burbuja; el evaluador no queda como un bloque de subagente.
  await expect(win.getByText('Listo: dejé el estado al día.')).toBeVisible({ timeout: 10_000 })
  const antes = win.locator('.mensaje-ia', { hasText: 'Le paso los criterios al evaluador.' })
  await expect(antes).toHaveCount(1)
  await expect(antes.locator('.mensaje-evaluador')).toHaveCount(0)
  await expect(win.locator('.mensaje-ia', { hasText: 'Listo: dejé el estado al día.' })).toHaveCount(1)
  await expect(win.locator('.agente-ia')).toHaveCount(0)
  await ev.screenshot({ path: 'test-results/t277-evaluador-burbuja.png' })
  await win.screenshot({ path: 'test-results/t277-evaluador-conversacion.png' })
  await app.close()
})
