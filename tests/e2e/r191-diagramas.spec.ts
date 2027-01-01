// R-191: los diagramas de Mermaid se ven dibujados. Un documento con uno marcado ```mermaid, uno sin marcar que
// empieza como diagrama («flowchart TD») y uno mal escrito, que queda como código. Con el motor falso.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string

async function escribir(ruta: string, texto: string) {
  await mkdir(join(raiz, ruta, '..'), { recursive: true })
  await writeFile(join(raiz, ruta), texto)
}

const ESTADO = `# Estado

## Hito actual
7 — Construcción — en curso

## Cómo llega un archivo

\`\`\`mermaid
flowchart TD
  A[Llega un archivo] --> C{¿Existe uno idéntico?}
  C -->|no| N[Entra como nuevo]
  C -->|sí| D[Se descarta la copia]
\`\`\`

## Sin marcar

\`\`\`
flowchart LR
  X[Pendiente] --> Y[Hecho]
\`\`\`

## Mal escrito

\`\`\`mermaid
flowchart TD
  A[sin cerrar -->
\`\`\`

## Próximo paso
Seguir.
`

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-r191-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-r191-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await escribir(
    'Alfa/.proyecto.json',
    JSON.stringify({
      version: 1,
      descripcion: 'Un proyecto',
      estado: 'en-desarrollo',
      etiquetas: [],
      icono: null,
      archivado: false,
      reemplazadoPor: null,
    }),
  )
  await escribir('Alfa/docs/estado.md', ESTADO)
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await rm(raiz, { recursive: true, force: true, maxRetries: 5 })
  await rm(datos, { recursive: true, force: true, maxRetries: 5 })
})

test('un bloque de Mermaid se ve dibujado; uno mal escrito queda como código (R-191)', async () => {
  const env = { ...process.env, IRIDIUM_DATOS: datos, IRIDIUM_MOTOR: 'falso' } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Docs' })
    .click()
  const docs = win.locator('[data-seccion="docs"]')
  const dibujos = docs.locator('figure.diagrama svg')
  await expect(dibujos).toHaveCount(2, { timeout: 15_000 })
  await expect(dibujos.first()).toContainText('¿Existe uno idéntico?')
  await expect(dibujos.nth(1)).toContainText('Pendiente')
  // El código de los dibujados no se ve; el mal escrito, sí.
  await expect(docs.locator('pre[data-diagrama="listo"] > code').first()).toBeHidden()
  await expect(docs.locator('pre[data-diagrama="roto"] > code')).toBeVisible()
  await dibujos.first().scrollIntoViewIfNeeded()
  await win.screenshot({ path: 'test-results/r191-diagramas.png' })
  await app.close()
})
