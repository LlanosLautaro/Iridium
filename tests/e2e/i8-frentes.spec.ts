// I-8 con la app abierta y el motor falso: los frentes (D-063) en el Mapa y en Pendientes, y Aprobar provisionalmente una prueba (T-164).
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import { abrirPregunta } from './pregunta'

let raiz: string
let datos: string

async function proyecto(nombre: string, archivos: Record<string, string>) {
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(join(raiz, nombre, ruta, '..'), { recursive: true })
    await writeFile(join(raiz, nombre, ruta), texto)
  }
}
const ficha = JSON.stringify({
  version: 1,
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
  icono: null,
  archivado: false,
  reemplazadoPor: null,
})

const ESTADO = `# Estado

## Hito actual
7 — Construcción — I-8 en curso

## Progreso de hitos
| # | Hito | Estado | Documento |
|---|---|---|---|
| 6 | UI | completo | |
| 7 | Construcción | en curso | \`07-construccion.md\` |

## Preguntas abiertas
- **Q-3 — ¿Funciona la galería?**
  Tipo: prueba
  1. Abre la galería.
  2. Las miniaturas se ven.

## Próximo paso
Terminar I-8.
`

const SKILLS = `# Estado del módulo: Skills

## Progreso
| Paso | Estado | Documento |
|---|---|---|
| 1. Propuesta | completo | \`propuesta.md\` |
| 2. Definición | en curso | \`definicion.md\` |
| 3. UX | pendiente | \`ux.md\` |

## En qué estamos ahora
Definiendo qué se ve de cada skill.

## Preguntas abiertas
- **Q-4 — ¿Qué entra en el MVP de Skills?**
  Tipo: decisión · frena
  Opciones: A) Solo verlas · B) Verlas y editarlas

## Próximo paso
Cerrar la definición con Q-4.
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
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await proyecto('Alfa', {
    '.proyecto.json': ficha,
    'docs/estado.md': ESTADO,
    'docs/07-construccion.md':
      '# Construcción\n\n| ID | Objetivo | Estado |\n|---|---|---|\n| I-8 | Frentes | en curso |\n\n### I-8 — Frentes\nEso.\n',
    'docs/modulos/skills/estado.md': SKILLS,
    'docs/modulos/skills/propuesta.md': '# Propuesta\n\nVer las skills.\n',
  })
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('el Mapa antes del hito 10 con un frente abierto: «Hitos» primero y el frente después (MA-5, MA-9)', async () => {
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Frentes' })
    .click()
  const mapa = win.locator('[data-seccion="mapa"]')
  const barra = mapa.getByRole('tablist', { name: 'Frentes' })
  // Skills no está en ninguna tabla, pero tiene su carpeta: es un frente. Con un frente, el Núcleo (D-181).
  await expect(barra.getByRole('tab').locator('.titulo-fila')).toHaveText(['Hitos', 'Skills', 'Núcleo'])
  await expect(barra.getByRole('tab', { name: 'Hitos' })).toHaveAttribute('aria-selected', 'true')
  await expect(mapa.locator('.camino .tramo.foco .nombre-tramo')).toHaveText('Construcción')
  await expect(mapa.locator('.camino .tramo.rama .nombre-tramo')).toHaveText(['Frentes'])

  // El frente, sin ruta: los pasos del método con la línea gris (MA-9).
  await barra.getByRole('tab', { name: 'Skills' }).click()
  const frente = mapa.getByRole('region', { name: 'Skills' })
  await expect(frente.locator('.estado-frente')).toHaveText('En curso')
  await expect(frente).toContainText(
    'Todavía sin ruta: la IA la escribe la próxima vez que trabaje en este frente.',
  )
  await expect(frente.locator('.camino .nombre-tramo')).toHaveText(['1. Propuesta', '2. Definición', '3. UX'])
  await expect(frente.locator('.camino .tramo.foco .nombre-tramo')).toHaveText('2. Definición')
  await win.screenshot({ path: 'test-results/i8-mapa-frente.png' })

  // Con el foco en la barra, las flechas pasan de una pestaña a otra.
  await barra.getByRole('tab', { name: 'Skills' }).press('ArrowLeft')
  await expect(barra.getByRole('tab', { name: 'Hitos' })).toHaveAttribute('aria-selected', 'true')
  await expect(barra.getByRole('tab', { name: 'Hitos' })).toBeFocused()
  await barra.getByRole('tab', { name: 'Hitos' }).press('ArrowRight')

  // El nombre del frente lleva a su estado.md en Docs; un paso, a su documento.
  await frente.getByRole('button', { name: 'Skills' }).click()
  const docs = win.locator('[data-seccion="docs"]')
  await expect(docs.locator('.docs-ruta')).toHaveText('modulos/skills/estado.md')
  await expect(docs).toContainText('Definiendo qué se ve de cada skill.')
  await docs.getByRole('button', { name: 'Atrás' }).click()
  // Al volver, el Mapa sigue en la pestaña que se dejó (D-145).
  await expect(barra.getByRole('tab', { name: 'Skills' })).toHaveAttribute('aria-selected', 'true')
  await frente.getByRole('button', { name: '1. Propuesta' }).click()
  await expect(docs.locator('.docs-ruta')).toHaveText('modulos/skills/propuesta.md')
  await app.close()
})

test('Pendientes dice de qué frente es cada pregunta, y Aprobar provisionalmente deja la prueba para probar con el uso (C-62, T-164)', async () => {
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  const q4 = win.locator('.resumen .pregunta[data-q="Q-4"]')
  const q3 = win.locator('.resumen .pregunta[data-q="Q-3"]')
  await abrirPregunta(q4)
  await abrirPregunta(q3)
  await expect(q4.locator('.frente-pregunta')).toHaveText('Skills')
  await expect(q3.locator('.frente-pregunta')).toHaveCount(0)
  // Solo las pruebas se aprueban provisionalmente.
  await expect(q4.getByRole('button', { name: 'Aprobar provisionalmente' })).toHaveCount(0)
  await q3.getByRole('checkbox').first().check()
  await win.screenshot({ path: 'test-results/i8-pendientes.png' })

  await q3.getByRole('button', { name: 'Aprobar provisionalmente' }).click()
  await expect(q3.locator('.cab-q')).toContainText('Aprobada provisionalmente, sin procesar')
  await abrirPregunta(q3)
  await expect(q3.locator('.resumen-q')).toContainText('Aprobada provisionalmente:')
  const respuesta = join(raiz, 'Alfa', 'docs', 'respuestas', 'Q-3.md')
  const texto = await readFile(respuesta, 'utf8')
  expect(texto).toContain('**Opción:** Aprobada provisionalmente: sigue como si anduviera todo')
  expect(texto).toContain('- [x] Abre la galería.')
  // Aprobar provisionalmente marca todo como bien, también lo que no se tildó (R-143).
  expect(texto).toContain('- [x] Las miniaturas se ven.')
  await win.screenshot({ path: 'test-results/i8-provisional.png' })

  // La IA la procesa: la prueba sigue abierta con `provisional` y pasa al final, plegada, sin contar (D-230).
  await writeFile(respuesta, `${texto}\n> Procesada el 2026-12-02 → provisional\n`)
  const estado = join(raiz, 'Alfa', 'docs', 'estado.md')
  await writeFile(
    estado,
    (await readFile(estado, 'utf8')).replace('Tipo: prueba\n', 'Tipo: prueba · provisional\n'),
  )
  const aProbar = win.locator('.resumen details.para-probar')
  await expect(aProbar.locator('summary')).toContainText('Para probar con el uso 1')
  await expect(aProbar).not.toHaveAttribute('open', '')
  await aProbar.locator('summary').click()
  const q3b = aProbar.locator('.pregunta[data-q="Q-3"]')
  await expect(q3b.locator('.cab-q')).toContainText('Aprobada provisionalmente')
  await win.screenshot({ path: 'test-results/i8-para-probar.png' })
  await app.close()
})

test('Enter en la nota de una casilla suelta el foco sin enviar (R-138); corrigiendo, sigue Aprobar provisionalmente (Q-356)', async () => {
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  const q3 = win.locator('.resumen .pregunta[data-q="Q-3"]')
  await abrirPregunta(q3)
  await q3.getByRole('checkbox').first().check()
  const nota = q3.getByRole('textbox', { name: 'Nota de: Abre la galería.' })
  await nota.fill('Tarda un poco')
  await nota.press('Enter')
  await expect(nota).not.toBeFocused()
  await expect(nota).toHaveValue('Tarda un poco')
  await expect(q3.locator('.cab-q')).not.toContainText('sin procesar')
  const respuesta = join(raiz, 'Alfa', 'docs', 'respuestas', 'Q-3.md')
  await expect(readFile(respuesta, 'utf8')).rejects.toThrow()

  // Enviada y vuelta a abrir para corregir: el botón sigue y reemplaza la respuesta por la provisional.
  await q3.getByRole('button', { name: 'Enviar' }).click()
  await expect(q3.locator('.cab-q')).toContainText('Respondida, sin procesar')
  await abrirPregunta(q3)
  await q3.getByRole('button', { name: 'Corregir' }).click()
  await expect(q3.locator('.cab-q')).toContainText('Corrigiendo, sin enviar')
  await win.screenshot({ path: 'test-results/r138-corrigiendo.png' })
  await q3.getByRole('button', { name: 'Aprobar provisionalmente' }).click()
  await expect(q3.locator('.cab-q')).toContainText('Aprobada provisionalmente, sin procesar')
  expect(await readFile(respuesta, 'utf8')).toContain('**Opción:** Aprobada provisionalmente')
  await app.close()
})
