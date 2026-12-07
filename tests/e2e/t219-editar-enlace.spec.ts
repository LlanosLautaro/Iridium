// T-219 (frente Ideas), con la app abierta, el motor falso y el sitio de prueba (`IRIDIUM_VISTA_PREVIA=falsa`): un
// enlace para revisar se edita desde su menú (clic derecho › Editar): se despliega con su título y lo que escribiste;
// Enter guarda y cierra, y la vista previa guardada en su nota no cambia.
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { _electron as electron, expect, test } from '@playwright/test'

let raiz: string
let datos: string

const ESTADO = `# Estado del proyecto

**Última actualización:** 2026-12-06

## Hito actual
7 — Construcción — en curso

## Preguntas abiertas
(ninguna)

## Próximo paso
Seguir.
`

const TRABAJO = `# Trabajo

## T-1 — Una pizarra para dibujar
Estado: nueva · Idea: usuario · Fecha: 2026-12-06
`

async function escribir(ruta: string, texto: string) {
  await mkdir(join(raiz, ruta, '..'), { recursive: true })
  await writeFile(join(raiz, ruta), texto)
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await escribir('Alfa/docs/estado.md', ESTADO)
  await escribir('Alfa/docs/README.md', '# Docs\n\n**Framework:** 2026-11-16\n')
  await escribir('Alfa/docs/trabajo.md', TRABAJO)
  await escribir('Alfa/docs/ideas/T-1.md', 'Algo como tldraw.\n')
})

test.afterEach(async () => {
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('Editar un enlace desde su menú cambia su título y lo que escribiste, y la vista previa queda (T-219)', async () => {
  await escribir(
    'Alfa/docs/trabajo.md',
    `${TRABAJO}
## T-2 — tldraw/tldraw
Estado: nueva · Idea: enlace · Fecha: 2026-11-16 · Enlace: https://github.com/tldraw/tldraw
Evaluada el 2026-11-26: leerlo y proponer qué copiar es chico.
una pizarra para ver si copiamos ideas
`,
  )
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_VISTA_PREVIA: 'falsa',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  try {
    const win = await app.firstWindow()
    await win.setViewportSize({ width: 1440, height: 900 })
    await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
    await win
      .getByRole('navigation', { name: 'Secciones del proyecto' })
      .getByRole('button', { name: 'Ideas' })
      .click()
    const ideas = win.locator('[data-seccion="ideas"]')
    const fila = ideas.locator('.idp-item[data-codigo="T-2"]')
    await expect(fila.locator('.titulo-fila')).toHaveText('La página de github.com')
    const nota = join(raiz, 'Alfa/docs/ideas/T-2.md')
    await expect.poll(() => readFile(nota, 'utf8').catch(() => '')).toMatch(/^> \[La página/)
    const notaAntes = await readFile(nota, 'utf8')

    // Clic derecho › Editar: se despliega con el título que se ve y lo que escribiste (sin lo de la IA).
    await fila.getByRole('button').first().click({ button: 'right' })
    await win.getByRole('menuitem', { name: 'Editar' }).click()
    const campo = ideas.getByRole('textbox', { name: /^Enlace La página de github\.com/ })
    await expect(campo).toBeFocused()
    await expect(campo).toHaveValue('La página de github.com\nuna pizarra para ver si copiamos ideas')

    await campo.fill('La pizarra de tldraw')
    await win.keyboard.press('Control+Enter')
    await win.keyboard.type('Para copiar el zoom')
    await expect(campo).toHaveValue('La pizarra de tldraw\nPara copiar el zoom')
    await win.screenshot({ path: 'test-results/t219-editar-enlace.png' })

    // Enter guarda y cierra; el renglón muestra lo nuevo, con su imagen.
    await win.keyboard.press('Enter')
    await expect(campo).toBeHidden()
    await expect(fila.locator('.titulo-fila')).toHaveText('La pizarra de tldraw')
    await expect(fila.locator('.detalle')).toHaveText('github.com · Para copiar el zoom')
    await expect(fila.locator('img.idp-miniatura')).toBeVisible()
    const trabajo = await readFile(join(raiz, 'Alfa/docs/trabajo.md'), 'utf8')
    expect(trabajo).toContain(`## T-2 — La pizarra de tldraw
Estado: nueva · Idea: enlace · Fecha: 2026-11-16 · Enlace: https://github.com/tldraw/tldraw
Para copiar el zoom

Evaluada el 2026-11-26: leerlo y proponer qué copiar es chico.`)
    expect(await readFile(nota, 'utf8')).toBe(notaAntes)
    await win.screenshot({ path: 'test-results/t219-enlace-editado.png' })

    // Un clic fuera del enlace que se edita lo guarda y lo cierra (R-181); un clic adentro no.
    await fila.getByRole('button').first().click({ button: 'right' })
    await win.getByRole('menuitem', { name: 'Editar' }).click()
    const otraVez = ideas.getByRole('textbox', { name: /^Enlace La pizarra de tldraw/ })
    await otraVez.fill('La pizarra de tldraw\nPara copiar el zoom y las flechas')
    await otraVez.click()
    await expect(otraVez).toBeVisible()
    await win.locator('.cab-conv').click({ position: { x: 5, y: 5 } })
    await expect(otraVez).toBeHidden()
    await expect(fila.locator('.detalle')).toHaveText('github.com · Para copiar el zoom y las flechas')

    // Un clic en el renglón lo sigue abriendo en el navegador, no lo edita.
    await fila.getByRole('button').first().click()
    await expect(ideas.getByRole('textbox', { name: /^Enlace / })).toHaveCount(0)
    await expect
      .poll(() => app.evaluate(() => (globalThis as { enlacesAfuera?: string[] }).enlacesAfuera ?? []))
      .toEqual(['https://github.com/tldraw/tldraw'])
  } finally {
    await app.close()
  }
})
