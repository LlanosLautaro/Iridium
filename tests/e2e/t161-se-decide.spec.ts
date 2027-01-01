// T-161 con la app abierta y el motor falso (frente Preguntas, R-119): una pregunta para aprobar muestra lo que se
// aprueba. La sección que cita `Decide:` va entera debajo de «Qué se decide», en su forma: el texto, su tabla y su
// diagrama dibujado; hasta una altura, con «Mostrar todo» y «Abrir en Docs». Lo que el usuario ya eligió (la D-n)
// sigue en una línea, en los detalles. Una decisión sin documento en `Decide:` se ve como antes.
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
2 — Definición y alcance — en curso

## Progreso de hitos
| # | Hito | Estado | Documento |
|---|---|---|---|
| 2 | Definición y alcance | en curso | \`02-definicion.md\` |

## Preguntas abiertas
- **Q-6 — ¿La primera versión de Alfa trae importar tarjetas?**
  Tipo: decisión · frena
  Decide: si va el alcance de \`02-definicion.md\` › Alcance del MVP: lo nuevo es importar tarjetas de otro programa, como Must. Lo demás ya lo elegiste (D-1). Frena la investigación.
  Contexto: lo armé con tus respuestas del hito; el perfil está en \`perfil-proyecto.md\`.
  Opciones:
  A) Va así (recomendada: lo demás no cambia) — sigo con la investigación de los formatos de importar
  B) Importar espera — la primera versión sale una iteración antes; las fichas se escriben a mano
- **Q-7 — ¿La lista se ordena por fecha o por nombre?**
  Tipo: decisión
  Decide: cómo se ordena la lista al abrirla.
  Opciones:
  A) Por fecha (recomendada: lo último arriba) — sigo
  B) Por nombre — lo cambio

## Próximo paso
Seguir.
`

const filas = Array.from(
  { length: 14 },
  (_, i) => `| Función ${i + 1} | ${i < 5 ? 'Must' : 'Should'} | Lo que hace la función ${i + 1} |`,
).join('\n')

const DEFINICION = `# Definición y alcance

## Alcance del MVP
Alfa guarda tarjetas de estudio y las repasa cuando toca.

| Función | Prioridad | Qué hace |
|---|---|---|
| Importar tarjetas | Must | Trae las tarjetas de otro programa |
${filas}

\`\`\`mermaid
flowchart LR
  A[Importar] --> B[Repasar]
  B --> C[Ver el avance]
\`\`\`

Lo que queda afuera: compartir mazos.

## Riesgos
Que el formato de importar cambie.
`

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_VISTA_PREVIA: 'falsa',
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
  const docs = join(raiz, 'Alfa', 'docs')
  await mkdir(docs, { recursive: true })
  await writeFile(join(raiz, 'Alfa', '.proyecto.json'), ficha)
  await writeFile(
    join(docs, 'README.md'),
    '# Docs\n\n**Framework:** 2026-12-09 · Las decisiones dicen qué se decide y qué cambia\n',
  )
  await writeFile(join(docs, 'estado.md'), ESTADO)
  await writeFile(join(docs, '02-definicion.md'), DEFINICION)
  await writeFile(join(docs, 'perfil-proyecto.md'), '# Perfil\n\nPersonal.\n')
  await writeFile(join(docs, 'decisiones.md'), '# Decisiones\n\n## D-1 — Tarjetas con repaso\nTexto.\n')
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await Promise.all(abiertas.map((a) => a.close().catch(() => {})))
  abiertas = []
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('la aprobación muestra entero lo que se aprueba: el texto, la tabla y el diagrama (T-161)', async () => {
  const { win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: /^Bandeja de entrada/ })
    .click()
  const q6 = win.locator('[data-q="Q-6"]').first()

  // Debajo de «Qué se decide», sin abrir nada: el título de la sección, su cita y el texto en su forma.
  const se = q6.locator('.se-decide')
  await expect(se.locator('.cab-citado .que')).toHaveText('Alcance del MVP')
  await expect(se.locator('.cab-citado code')).toHaveText('02-definicion.md')
  const cuadro = se.locator('.cuadro-se-decide')
  await expect(cuadro).toContainText('Alfa guarda tarjetas de estudio')
  await expect(cuadro.locator('table')).toBeVisible()
  await expect(cuadro.locator('td', { hasText: 'Importar tarjetas' })).toBeVisible()
  // Lo de otra sección no entra.
  await expect(cuadro).not.toContainText('Que el formato de importar cambie')
  // La D-n sigue en lo citado de los detalles, plegada; el diagrama no se repite abajo.
  await expect(q6.locator('.dibujo-citado')).toHaveCount(0)
  await expect(q6.locator('.detalles')).toHaveCount(0)

  // Es largo: llega hasta una altura, con «Mostrar todo».
  await expect(cuadro).toHaveClass(/cerrado/)
  const cerrado = await cuadro.evaluate((e) => e.clientHeight)
  await q6.scrollIntoViewIfNeeded()
  await win.screenshot({ path: 'test-results/t161-se-decide.png' })
  await se.getByRole('button', { name: 'Mostrar todo' }).click()
  await expect(cuadro).toHaveClass(/abierto/)
  expect(await cuadro.evaluate((e) => e.clientHeight)).toBeGreaterThan(cerrado)
  // El diagrama, dibujado como en Docs, al final de la sección.
  await expect(cuadro.locator('svg').first()).toBeVisible()
  await expect(cuadro).toContainText('Lo que queda afuera: compartir mazos.')
  await cuadro.locator('svg').first().scrollIntoViewIfNeeded()
  await win.screenshot({ path: 'test-results/t161-se-decide-entero.png' })
  await se.getByRole('button', { name: 'Mostrar menos' }).click()
  await expect(cuadro).toHaveClass(/cerrado/)

  // Una decisión sin documento en Decide se ve como antes.
  await expect(win.locator('[data-q="Q-7"]').first().locator('.se-decide')).toHaveCount(0)

  // «Abrir en Docs» lleva a la sección.
  await se.getByRole('button', { name: 'Abrir en Docs' }).click()
  await expect(win.getByRole('heading', { name: 'Alcance del MVP' }).first()).toBeVisible()
})
