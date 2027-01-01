// T-400 con la app abierta y el motor falso: cada forma en que la IA nombra un script de `docs/scripts.md` muestra su
// botón en la pregunta y lo corre; una frase parecida o un nombre que no existe, no.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string
let abiertas: ElectronApplication[] = []

const ficha = JSON.stringify({
  version: 1,
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
  icono: null,
  archivado: false,
  reemplazadoPor: null,
})

const ESTADO = `# Estado del proyecto

## Hito actual
10 — Operación — en curso

## Progreso de hitos
| # | Hito | Estado | Documento |
|---|---|---|---|
| 10 | Operación | en curso | \`10-operacion.md\` |

## Preguntas abiertas
- **Q-1 — El nombre antes del archivo**
  Tipo: prueba
  Contexto: corre «Saludar a todos» (\`scripts.md\`).
  - [ ] Saluda
- **Q-2 — Scripts y el archivo después**
  Tipo: prueba
  Contexto: está en Scripts › Saludar a todos (\`docs/scripts.md\`).
  - [ ] Saluda
- **Q-3 — Scripts, sin nombrar el archivo**
  Tipo: prueba
  Contexto: ábrelo.
  - [ ] Con Scripts › «saludar a todos», saluda
- **Q-4 — El archivo y el nombre entre comillas**
  Tipo: prueba
  Contexto: con \`scripts.md\` › «Saludar a todos».
  - [ ] Saluda
- **Q-5 — Una frase parecida**
  Tipo: prueba
  Contexto: hay que saludar a todos los que entran; ver Scripts › Saludar a todos los nuevos y Scripts › Saludar.
  - [ ] Se entiende

## Próximo paso
Seguir.
`

const SCRIPTS = `# Scripts

## Saludar a todos
Dice hola en la consola.
**Ejecutar:** \`echo hola-desde-la-pregunta\`

## Notas
Sin nada para ejecutar.
`

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abiertas.push(app)
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await mkdir(join(raiz, 'Alfa', 'docs'), { recursive: true })
  await writeFile(join(raiz, 'Alfa', '.proyecto.json'), ficha)
  await writeFile(join(raiz, 'Alfa', 'docs', 'README.md'), '# Docs\n\n**Framework:** 2026-11-17\n')
  await writeFile(join(raiz, 'Alfa', 'docs', 'estado.md'), ESTADO)
  await writeFile(join(raiz, 'Alfa', 'docs', 'scripts.md'), SCRIPTS)
  await writeFile(join(raiz, 'Alfa', 'docs', '10-operacion.md'), '# Operación\n')
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await Promise.all(abiertas.map((a) => a.close().catch(() => {})))
  abiertas = []
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('un script nombrado de cada forma tiene su botón, que lo corre (T-400)', async () => {
  const { win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: /^Bandeja de entrada/ })
    .click()
  for (const n of [1, 2, 3, 4]) {
    const q = win.locator(`[data-q="Q-${n}"]`).first()
    await expect(q.locator('.script-q')).toHaveCount(1)
    const boton = q.getByRole('button', { name: 'Saludar a todos' })
    await expect(boton).toBeVisible()
    await q.screenshot({ path: `test-results/t400-forma-${n}.png` })
    await boton.click()
    const panel = win.getByRole('region', { name: 'Consolas' })
    await expect(panel.locator('.pantalla-consola')).toContainText('hola-desde-la-pregunta')
    if (n === 1) await win.screenshot({ path: 'test-results/t400-corrido.png' })
    await panel.getByRole('button', { name: 'Cerrar Saludar a todos' }).click()
    await expect(panel).toHaveCount(0)
  }
  const q5 = win.locator('[data-q="Q-5"]').first()
  await expect(q5).toBeVisible()
  await expect(q5.locator('.script-q')).toHaveCount(0)
  await q5.screenshot({ path: 'test-results/t400-frase-parecida.png' })
})
