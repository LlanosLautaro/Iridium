// T-295 (D-374) con la app abierta y el motor falso: un pedido a Iridium que dejó la IA de otro proyecto (lo escribe
// `pedir_a_iridium` en `sueltas.md`; acá se escribe como lo deja). En Ideas del inicio se ve «Pedido de Alfa» con su
// ícono, el filtro «Pedidos» aparece recién cuando llega uno, abierto muestra su texto y se mueve a un proyecto sin
// el `De:`.
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import { armarCarpetaClaude } from '../muestras/carpeta-claude'

let base: string
let raiz: string
let claude: string
let datos: string
let iridium: string
let abierta: ElectronApplication | null = null

async function proyecto(nombre: string, archivos: Record<string, string>, donde = raiz) {
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(join(donde, nombre, ruta, '..'), { recursive: true })
    await writeFile(join(donde, nombre, ruta), texto)
  }
}
const ficha = (estado = 'en-desarrollo') =>
  JSON.stringify({
    version: 1,
    descripcion: 'Un proyecto',
    estado,
    etiquetas: [],
    icono: null,
    archivado: false,
    reemplazadoPor: null,
  })
const estado = '# Estado\n\n## Hito actual\n7 — Construcción\n\n## Preguntas abiertas\n(ninguna)\n'
const FRAMEWORK = '# Docs\n\n**Framework:** 2026-11-06\n'
const TRABAJO_ALFA = `# Trabajo

## T-1 — Un atajo para la grilla
Estado: nueva · Fecha: 2026-11-01

## T-2 — Respaldo en GitHub
Estado: pendiente · Fecha: 2026-11-04

## T-3 — Exportar el plan como imagen
Estado: nueva · Fecha: 2026-11-06
`

async function abrir(extra: Record<string, string> = {}): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_CLAUDE: claude,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '60',
    IRIDIUM_REVISION: 'no',
    ...extra,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abierta = app
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-ideas-'))
  raiz = join(base, 'PROYECTOS')
  claude = join(base, '.claude')
  datos = join(base, 'datos')
  iridium = join(raiz, '.iridium')
  await armarCarpetaClaude(claude, join(iridium, 'Skills'), join(base, 'afuera'))
  await proyecto('Skills', { '.proyecto.json': ficha(), 'CLAUDE.md': '# Skills\n' }, iridium)
  await proyecto('Ideas', { '.proyecto.json': ficha('idea'), 'CLAUDE.md': '# Ideas\n' }, iridium)
  await copyFile(join('tests', 'muestras', 'ideas.md'), join(iridium, 'Ideas', 'ideas.md'))
  await proyecto('Alfa', {
    '.proyecto.json': ficha(),
    'docs/estado.md': estado,
    'docs/README.md': FRAMEWORK,
    'docs/trabajo.md': TRABAJO_ALFA,
  })
  await proyecto('Delta', {
    '.proyecto.json': ficha(),
    'docs/estado.md': estado,
    'docs/README.md': FRAMEWORK,
    'docs/trabajo.md': '# Trabajo\n\n## T-1 — Modo oscuro\nEstado: nueva · Fecha: 2026-11-07\n',
  })
  await proyecto('Beta', { '.proyecto.json': ficha(), 'docs/estado.md': estado })
  await proyecto('Gamma', { '.proyecto.json': ficha(), 'docs/estado.md': estado })
  await mkdir(datos, { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})

test.afterEach(async () => {
  await cerrarAbiertas()
  try {
    abierta?.process().kill()
  } catch {
    // Ya estaba cerrada.
  }
  abierta = null
  await rm(base, { recursive: true, force: true, maxRetries: 5 })
})

const SUELTAS = `# Ideas sueltas

## T-1 — Avisar en el celular cuando la IA termina
Estado: nueva · Idea: usuario · Fecha: 2026-10-29
`
const PEDIDO = `
## T-2 — Los plugins pueden leer el portapapeles
Estado: nueva · Idea: pedido · Fecha: 2026-12-21 · De: Alfa
Alfa necesita pegar capturas desde su plugin, y hoy un plugin no puede leer el portapapeles de Windows.
`
const texto = async (...r: string[]) => (await readFile(join(...r), 'utf8')).replace(/\r\n/g, '\n')

test('un pedido de otro proyecto en Ideas, con su filtro, y Mover a un proyecto (D-374)', async () => {
  await writeFile(join(iridium, 'Ideas', 'sueltas.md'), SUELTAS)
  const { app, win } = await abrir()
  await expect(win.getByText('Gamma').first()).toBeVisible()
  await win.keyboard.press('Control+3')
  const ideas = win.getByRole('region', { name: 'Ideas' })
  await expect(ideas.locator('.idp-item', { hasText: 'Avisar en el celular' })).toBeVisible()
  // Sin pedidos, no hay filtro Pedidos.
  const filtro = ideas.getByRole('button', { name: /^Pedidos/ })
  await expect(filtro).toHaveCount(0)

  // Llega un pedido (como lo deja pedir_a_iridium): la lista se pone al día sola.
  await writeFile(join(iridium, 'Ideas', 'sueltas.md'), SUELTAS + PEDIDO)
  const fila = ideas.locator('.idp-item', { hasText: 'Los plugins pueden leer el portapapeles' })
  await expect(fila).toBeVisible()
  await expect(fila.locator('.detalle')).toHaveText('Pedido de Alfa')
  await expect(fila.getByRole('img', { name: 'Pedido de Alfa' })).toBeVisible()
  await expect(filtro).toHaveText('Pedidos 1')
  await win.screenshot({ path: 'test-results/t295-pedido.png' })

  // El filtro deja solo el pedido.
  await filtro.click()
  await expect(ideas.locator('.idp-item')).toHaveCount(1)
  await expect(ideas.locator('.idp-item')).toContainText('Los plugins pueden leer el portapapeles')

  // Abierto: su texto, Hablar de esta idea, Aprobar y Mover a un proyecto.
  await fila.locator('.idp-abrir').click()
  const cuerpo = ideas.locator('.cuerpo-fila')
  await expect(cuerpo).toContainText('hoy un plugin no puede leer el portapapeles')
  await expect(cuerpo.getByRole('button', { name: 'Aprobar' })).toBeVisible()
  await win.screenshot({ path: 'test-results/t295-pedido-abierto.png' })
  await cuerpo.getByRole('button', { name: 'Mover a un proyecto' }).click()
  await win
    .getByRole('menu', { name: 'Mover a un proyecto' })
    .getByRole('menuitem', { name: 'Delta' })
    .click()
  await expect(ideas.getByRole('status')).toContainText('Movida a Delta')
  await expect
    .poll(() => texto(raiz, 'Delta', 'docs', 'trabajo.md'))
    .toContain(
      '## T-2 — Los plugins pueden leer el portapapeles\nEstado: nueva · Idea: pedido · Fecha: 2026-12-21\n',
    )
  expect(await texto(iridium, 'Ideas', 'sueltas.md')).not.toContain('portapapeles')
  // Sin pedidos otra vez, el filtro se va y vuelve a Todo.
  await expect(filtro).toHaveCount(0)
  await app.close()
})
