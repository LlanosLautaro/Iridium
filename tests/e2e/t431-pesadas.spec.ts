// T-431 con la app abierta y el motor falso (Frentes): Iridium le dice a la IA qué carpeta pesada se copia antes de cada
// turno, pasarla a `arma` deja de copiarla, y Frentes › Ahora dice qué encargo ocupa más cerca del tope.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, type Page, test } from '@playwright/test'
import type { ApiIridium } from '../../src/compartido/puente'

/** Un puerto que no choca con el de la app de uso diario (47322) ni con las otras pruebas del celular. */
const PUERTO = 47431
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

## Módulos
| Frente | Tipo | Paso | Estado |
|---|---|---|---|
| Armas (\`modulos/armas/estado.md\`) | sección | 7. Construcción | en curso |
| Mapa (\`modulos/mapa/estado.md\`) | sección | 7. Construcción | en curso |

## Preguntas abiertas
(ninguna)

## Próximo paso
Seguir.
`
const frente = (n: string) =>
  `# Estado del módulo: ${n}\n\n## Ruta\n- [ ] Lo que sigue de ${n} (chico, sola)\n`
const git = (en: string, ...args: string[]) =>
  execFileSync('git', args, { cwd: en, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()

async function abrir(tope: string): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_FALSO_PERIODO: 'cerrado',
    // Las IA de mentira siguen trabajando mientras la prueba usa sus herramientas.
    IRIDIUM_FALSO_PASO_MS: '50',
    IRIDIUM_TOPE_PAPELERA: tope,
    // Abrir la carpeta no abre el Explorador.
    IRIDIUM_VSCODE: 'falso',
    IRIDIUM_RED: 'falso',
    IRIDIUM_CELULAR_PUERTO: String(PUERTO),
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abiertas.push(app)
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

const leerJson = async (archivo: string) => JSON.parse(await readFile(join(datos, archivo), 'utf8'))

/** Le habla al conector como la IA de esa carpeta. */
async function conector(app: ElectronApplication, carpeta: string, method: string, params: object) {
  const c = await app.evaluate(
    (_e, r) =>
      (globalThis as { conexionIridium?: (r: string) => unknown }).conexionIridium?.(r) as {
        url: string
        llave: string
      },
    carpeta,
  )
  const r = await fetch(c.url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      authorization: `Bearer ${c.llave}`,
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  })
  return ((await r.json()) as { result: unknown }).result
}
async function usar(app: ElectronApplication, carpeta: string, name: string, args: object = {}) {
  const r = (await conector(app, carpeta, 'tools/call', { name, arguments: args })) as {
    content: { text: string }[]
  } | null
  return r?.content[0]?.text ?? ''
}
test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  for (const nombre of ['Alfa', 'Beta']) {
    const archivos: Record<string, string> = {
      '.proyecto.json': ficha,
      'docs/README.md': '# Docs\n\n**Framework:** 2099-01-01\n',
      'docs/estado.md': ESTADO,
      'docs/trabajo.md': '# Trabajo\n',
      'docs/10-operacion.md': '# Operación\n',
      'docs/modulos/armas/estado.md': frente('Armas'),
      'docs/modulos/mapa/estado.md': frente('Mapa'),
    }
    for (const [ruta, texto] of Object.entries(archivos)) {
      await mkdir(join(raiz, nombre, ruta, '..'), { recursive: true })
      await writeFile(join(raiz, nombre, ruta), texto)
    }
  }
  const alfa = join(raiz, 'Alfa')
  git(alfa, 'init', '-b', 'dev')
  git(alfa, 'config', 'user.email', 'prueba@ejemplo.com')
  git(alfa, 'config', 'user.name', 'Prueba')
  git(alfa, 'add', '-A')
  git(alfa, 'commit', '-m', 'primero')
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})

test.afterEach(async () => {
  await Promise.all(abiertas.map((a) => a.close().catch(() => {})))
  abiertas = []
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

const menu = async (win: Page, nombre: string) => {
  await win.locator('.tarjeta', { hasText: nombre }).click({ button: 'right' })
  return win.getByRole('menuitemcheckbox', { name: 'Trabaja por encargos (en prueba)' })
}

const dejar = (app: ElectronApplication, frente: string, mas: object = {}) =>
  usar(app, join(raiz, 'Alfa'), 'encargo', {
    frente,
    titulo: `Lo de ${frente}`,
    lograr: 'Que se sienta bien al jugar',
    comprobar: 'Abrirlo y probarlo',
    noTocar: 'La linterna',
    cambia: [`src/${frente}`],
    tamano: 'chico',
    ...mas,
  })
const cerrar = (win: Page) =>
  win
    .evaluate(() => void (window as unknown as { iridium: ApiIridium }).iridium.cerrarIgual())
    .catch(() => {})
const prender = async (win: Page) => {
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  await (await menu(win, 'Alfa')).click()
  await expect(win.getByText(/Alfa trabaja por encargos/)).toBeVisible()
}
const irAFrentes = async (win: Page) => {
  // Al reabrir puede volver directo al proyecto.
  await win.getByRole('button', { name: 'Inicio', exact: true }).click()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win.getByRole('button', { name: 'Frentes', exact: false }).first().click()
}

test('la carpeta pesada se avisa, pasada a `arma` no se copia más, y Ahora dice quién ocupa más', async () => {
  test.setTimeout(150_000)
  const alfa = join(raiz, 'Alfa')
  await writeFile(join(alfa, '.gitignore'), 'versiones/\n')
  git(alfa, 'add', '-A')
  git(alfa, 'commit', '-m', 'sin las versiones')
  await mkdir(join(alfa, 'versiones'), { recursive: true })
  await writeFile(join(alfa, 'versiones', 'juego.exe'), 'a'.repeat(9000))
  const { app, win } = await abrir('10000')
  await prender(win)
  expect(await dejar(app, 'armas', { cambia: ['src/armas', 'versiones'] })).toContain('`versiones` (8,8 KB)')
  const copiaDe = async () => (await leerJson('encargos.json')).encargos[0]?.copia as string | undefined
  await expect.poll(copiaDe, { timeout: 40_000 }).toBeTruthy()
  const copia = (await copiaDe()) as string

  expect(await usar(app, copia, 'turno', { accion: 'pedir' })).toContain('`versiones` (8,8 KB)')
  await usar(app, copia, 'turno', { accion: 'soltar' })
  await irAFrentes(win)
  const mas = win.getByRole('region', { name: 'Ahora' }).locator('.ocupa-mas')
  await expect(mas).toContainText('El que más ocupa: «Lo de armas» (E-1)', { timeout: 40_000 })
  await expect(mas).toContainText('8,8 KB en una copia')
  await win.screenshot({ path: 'test-results/t431-ocupa-mas.png' })

  expect(await usar(app, alfa, 'encargo', { accion: 'cambiar', id: 'E-1', arma: ['versiones'] })).toContain(
    'Desde el próximo turno',
  )
  expect(await usar(app, copia, 'turno', { accion: 'pedir' })).toContain('Tienes la carpeta')
  await usar(app, copia, 'turno', { accion: 'soltar' })
  // La segunda copia de antes quedó vacía: ocupa, y se cuenta, solo la primera.
  const suya = join(datos, 'papelera', copia.split(/[\\/]/).at(-2) as string)
  const fichas = (await readdir(suya)).filter((n) => n.endsWith('.json'))
  const pesos = await Promise.all(
    fichas.map(async (n) => JSON.parse(await readFile(join(suya, n), 'utf8')).bytes),
  )
  expect(pesos.sort()).toEqual([0, 9000])
  await win.waitForTimeout(1_000)
  await expect(mas).toContainText('8,8 KB en una copia')
  await cerrar(win)
})
