// T-222 con la app abierta y el motor falso: una pregunta muestra a la vista lo que ya cita (D-332), sin formato nuevo.
// Las maquetas de Diseño, vivas y en chico, con su nombre del índice; un clic la agranda viva sobre la Bandeja, con
// ← → entre las que cita y «Abrir en Diseño». Un diagrama y un dibujo en texto de las secciones citadas, en su cuadro.
// Un sitio, con su vista previa (la del sitio de prueba, sin internet).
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
- **Q-4 — ¿La tienda va como está en su UX?**
  Tipo: decisión
  Decide: si la tienda queda como en las maquetas; frena la construcción.
  Contexto: se ve en \`diseno/pantallas/tienda.html\` y \`diseno/pantallas/ficha.html\`. El recorrido, en \`04-ux.md\` › F-12; la pantalla, en W-4.
  Opciones:
  A) Así (recomendada: ya la probaste) — sigo con la construcción
  B) Otra — la rehago
- **Q-5 — Instala el programa**
  Tipo: tarea
  Contexto: se baja de https://programa.ejemplo.com/bajar.
  - [ ] Lo instalé

## Próximo paso
Seguir.
`

const UX = `# UX

### F-12 — Volver
\`\`\`mermaid
flowchart LR
  A[Abres] --> B{Avanzó solo}
  B --> C[El aviso]
\`\`\`

### W-4 — El aviso
\`\`\`
┌──────────────────────┐
│ Mientras no estabas  │
└──────────────────────┘
\`\`\`
`

const maqueta = (titulo: string) =>
  `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${titulo}</title><link rel="stylesheet" href="../tokens.css"></head><body style="background: var(--fondo); color: var(--texto); font: 48px sans-serif"><h1 id="titulo">${titulo}</h1></body></html>`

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
  await mkdir(join(docs, 'diseno', 'pantallas'), { recursive: true })
  await writeFile(join(raiz, 'Alfa', '.proyecto.json'), ficha)
  await writeFile(
    join(docs, 'README.md'),
    '# Docs\n\n**Framework:** 2026-12-09 · Las decisiones dicen qué se decide y qué cambia\n',
  )
  await writeFile(join(docs, 'estado.md'), ESTADO)
  await writeFile(join(docs, '04-ux.md'), UX)
  await writeFile(join(docs, '10-operacion.md'), '# Operación\n')
  await writeFile(
    join(docs, 'diseno', 'README.md'),
    '# Diseño\n\n## Pantallas\n| Pantalla | Sección | Archivo | En la app |\n|---|---|---|---|\n| La tienda | Tienda | `pantallas/tienda.html` | — |\n| La ficha de una app | Tienda | `pantallas/ficha.html` | — |\n',
  )
  await writeFile(
    join(docs, 'diseno', 'tokens.css'),
    ':root {\n  --fondo: #101010; /* el fondo */\n  --texto: #f0f0f0; /* el texto */\n}\n',
  )
  await writeFile(join(docs, 'diseno', 'pantallas', 'tienda.html'), maqueta('Maqueta de la tienda'))
  await writeFile(join(docs, 'diseno', 'pantallas', 'ficha.html'), maqueta('Maqueta de la ficha'))
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await Promise.all(abiertas.map((a) => a.close().catch(() => {})))
  abiertas = []
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('la pregunta muestra a la vista las maquetas, el diagrama, el dibujo y el sitio que cita (T-222)', async () => {
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: /^Bandeja de entrada/ })
    .click()
  const q4 = win.locator('[data-q="Q-4"]').first()

  // Las dos maquetas, vivas y con su nombre del índice, sin abrir los detalles.
  const citado = q4.locator('.citado-q')
  await expect(citado.locator('.cab-citado').first()).toContainText('2 maquetas')
  await expect(citado.locator('.nombre-maqueta')).toHaveText(['La tienda', 'La ficha de una app'])
  await expect(
    q4.frameLocator('[data-maqueta="pantallas/tienda.html"] iframe').locator('#titulo'),
  ).toHaveText('Maqueta de la tienda')

  // El diagrama dibujado y el dibujo en texto, cada uno con su cita y «Ver entero».
  const dibujos = citado.locator('.dibujo-citado')
  await expect(dibujos).toHaveCount(2)
  await expect(dibujos.nth(0).locator('.cab-citado')).toContainText('Diagrama')
  await expect(dibujos.nth(0).locator('svg').first()).toBeVisible()
  await expect(dibujos.nth(1).locator('.cab-citado')).toContainText('Dibujo')
  await expect(dibujos.nth(1).locator('pre')).toContainText('Mientras no estabas')

  // El sitio de la otra pregunta, con la vista previa del sitio de prueba.
  const sitio = win.locator('[data-q="Q-5"]').first().locator('.sitio-citado')
  await expect(sitio.locator('.vista-titulo')).toHaveText('La página de programa.ejemplo.com')
  await expect(sitio.locator('.vista-sitio')).toHaveText('programa.ejemplo.com')
  await expect(sitio.locator('img')).toBeVisible()
  await q4.scrollIntoViewIfNeeded()
  await win.screenshot({ path: 'test-results/t222-lo-citado.png' })
  await sitio.scrollIntoViewIfNeeded()
  await win.screenshot({ path: 'test-results/t222-sitio.png' })

  // Un clic agranda la maqueta viva; → pasa a la otra; «Abrir en Diseño» la abre en Diseño.
  await q4.getByRole('button', { name: 'Agrandar la maqueta La tienda' }).click()
  const grande = win.getByRole('dialog', { name: 'La tienda' })
  await expect(grande).toBeVisible()
  await expect(grande.frameLocator('iframe').locator('#titulo')).toHaveText('Maqueta de la tienda')
  await expect(grande).toContainText('1 de 2')
  // Que termine de entrar (la animación del velo) antes de la captura.
  await win.waitForTimeout(500)
  await win.screenshot({ path: 'test-results/t222-maqueta-grande.png' })
  // R-221: una franja a cada lado, de todo el alto de la maqueta, sin taparla y dentro de la ventana (también angosta).
  for (const width of [1440, 1024]) {
    await win.setViewportSize({ width, height: 900 })
    const caja = async (l: ReturnType<typeof grande.locator>) => {
      const c = await l.boundingBox()
      if (!c) throw new Error('no se ve')
      return c
    }
    const imagen = await caja(grande.locator('.zoom'))
    const antes = await caja(grande.getByRole('button', { name: 'Anterior' }))
    const despues = await caja(grande.getByRole('button', { name: 'Siguiente' }))
    for (const f of [antes, despues]) {
      expect(Math.abs(f.height - imagen.height)).toBeLessThan(2)
      expect(f.width).toBeLessThan(60)
    }
    expect(antes.x).toBeGreaterThanOrEqual(0)
    expect(antes.x + antes.width).toBeLessThanOrEqual(imagen.x)
    expect(despues.x).toBeGreaterThanOrEqual(imagen.x + imagen.width)
    expect(despues.x + despues.width).toBeLessThanOrEqual(width)
    await win.screenshot({ path: `test-results/r221-${width}.png` })
  }
  await win.setViewportSize({ width: 1440, height: 900 })
  await grande.getByRole('button', { name: 'Siguiente' }).click()
  const otra = win.getByRole('dialog', { name: 'La ficha de una app' })
  await expect(otra.frameLocator('iframe').locator('#titulo')).toHaveText('Maqueta de la ficha')
  // En la última, un clic de más en la franja no la cierra.
  const franja = await otra.getByRole('button', { name: 'Siguiente' }).boundingBox()
  if (franja) await win.mouse.click(franja.x + 10, franja.y + 100)
  await expect(otra).toBeVisible()
  // La maqueta se puede tocar, y aun con el teclado en ella, Esc cierra el visor (T-402).
  await otra.frameLocator('iframe').locator('#titulo').click()
  await expect(otra).toBeVisible()
  // El Esc de Playwright va directo a la página de la maqueta; este entra a la ventana, como el del teclado.
  const ventana = await app.browserWindow(win)
  await ventana.evaluate((v) => {
    v.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'Escape' })
    v.webContents.sendInputEvent({ type: 'keyUp', keyCode: 'Escape' })
  })
  await expect(otra).toHaveCount(0)
  await q4.getByRole('button', { name: 'Agrandar la maqueta La ficha de una app' }).click()
  await win.getByRole('button', { name: 'Abrir en Diseño' }).click()
  await expect(win.getByRole('dialog', { name: 'La ficha de una app' })).toHaveCount(0)
  await expect(win.locator('.di-grande-t')).toHaveText(/La ficha de una app/)
})
