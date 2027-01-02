// T-169 con la app abierta y el motor falso: una pregunta que cita un script de `docs/scripts.md` (`scripts.md` ›
// Saludar) lo muestra como un botón a la vista, sin abrir los detalles, que lo corre en la consola de adentro como
// Scripts; una cita a una sección de scripts.md que no es un script queda como cita, sin botón.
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
- **Q-4 — Probá el saludo**
  Tipo: prueba
  Contexto: con la versión nueva (\`scripts.md\` › Saludar). Lo de antes está en \`scripts.md\` › Notas.
  - [ ] Saluda
- **Q-5 — Elegí el color**
  Tipo: decisión
  Opciones: A) Verde · B) Gris

## Próximo paso
Seguir.
`

const SCRIPTS = `# Scripts

## Saludar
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

test('un script citado en una pregunta es un botón que lo corre, como en Scripts (T-169)', async () => {
  const { win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: /^Bandeja de entrada/ })
    .click()
  const q4 = win.locator('[data-q="Q-4"]').first()
  // A la vista sin abrir los detalles; la sección de scripts.md que no es un script no tiene botón.
  const boton = q4.getByRole('button', { name: 'Saludar' })
  await expect(boton).toBeVisible()
  await expect(boton).toHaveAttribute(
    'title',
    'Corre «echo hola-desde-la-pregunta» en una ventana de consola',
  )
  await expect(q4.locator('.script-q')).toHaveCount(1)
  // La otra pregunta no cita scripts: sin botones.
  await expect(win.locator('[data-q="Q-5"]').first().locator('.script-q')).toHaveCount(0)
  await win.screenshot({ path: 'test-results/t169-script-en-pregunta.png' })

  await boton.click()
  const panel = win.getByRole('region', { name: 'Consolas' })
  await expect(panel).toBeVisible()
  await expect(panel.getByRole('tab', { name: /Saludar/ })).toBeVisible()
  await expect(panel.locator('.pantalla-consola')).toContainText('hola-desde-la-pregunta')
  await win.screenshot({ path: 'test-results/t169-script-corrido.png' })
  await panel.getByRole('button', { name: 'Cerrar Saludar' }).click()
  await expect(panel).toHaveCount(0)

  // El contexto de una prueba va a la vista, con sus dos citas como enlaces (T-401).
  await expect(q4.getByRole('button', { name: /Mostrar detalles/ })).toHaveCount(0)
  await expect(q4.locator('.contexto a[data-ancla=""]')).toHaveCount(2)
  await expect(q4.locator('.contexto')).toContainText('Saludar). Lo de antes está en scripts.md › Notas')
})
