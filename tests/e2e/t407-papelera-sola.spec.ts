// T-407 con la app abierta y el motor falso (Frentes): la papelera llena frena un encargo y a los que esperan detrás, y se
// ve como frenado; al abrir Iridium y alcanzar borrando lo viejo, sigue solo y Frentes dice qué se borró, también después.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import type { ApiIridium } from '../../src/compartido/puente'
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
  await cerrarAbiertas()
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

test('frena y lo dice con cuántos; cuando alcanza, borra lo más viejo, sigue solo y queda dicho', async () => {
  test.setTimeout(180_000)
  const alfa = join(raiz, 'Alfa')
  await writeFile(join(alfa, '.gitignore'), 'arte/\n')
  git(alfa, 'add', '-A')
  git(alfa, 'commit', '-m', 'sin el arte')
  await mkdir(join(alfa, 'arte'), { recursive: true })
  await writeFile(join(alfa, 'arte', 'arma.fbx'), 'a'.repeat(30))
  let { app, win } = await abrir('100')
  await prender(win)
  await dejar(app, 'armas', { cambia: ['src/armas', 'arte'] })
  await dejar(app, 'mapa', { despuesDe: ['E-1'] })
  type Guardado = { encargos: { copia?: string; pide?: object }[] }
  const primero = async () => ((await leerJson('encargos.json')) as Guardado).encargos[0]
  await expect.poll(async () => (await primero())?.copia, { timeout: 40_000 }).toBeTruthy()
  const copia = (await primero())?.copia as string

  // Cuatro copias de antes, de esta semana: solo la más vieja no está entre las tres últimas.
  const suya = join(datos, 'papelera', copia.split(/[\\/]/).at(-2) as string)
  const ids: string[] = []
  for (const d of [5, 4, 3, 2]) {
    const cuando = Date.now() - d * 24 * 60 * 60_000
    const id = `mapa-E-7${d}-202612${30 - d}-213000-120`
    await mkdir(join(suya, id), { recursive: true })
    await writeFile(join(suya, id, 'mapa.umap'), `${d}`.repeat(25))
    const ficha = { id, proyecto: alfa, frente: 'mapa', cuando, vence: cuando + 30 * 24 * 60 * 60_000 }
    await writeFile(
      join(suya, `${id}.json`),
      JSON.stringify({ ...ficha, archivos: 1, bytes: 25, nombres: ['mapa.umap'], antes: `E-7${d}` }),
    )
    ids.push(id)
  }
  expect(await usar(app, copia, 'turno', { accion: 'pedir' })).toContain('frenado porque la papelera')
  expect(await usar(app, alfa, 'frentes_ver')).toMatch(/- E-1 [^\n]*: frenado porque la papelera/)

  await irAFrentes(win)
  let ahora = win.getByRole('region', { name: 'Ahora' })
  await expect(ahora).toContainText('2 encargos están frenados porque la papelera de Iridium está llena', {
    timeout: 40_000,
  })
  await expect(ahora).toContainText('Uno espera lugar y otro espera detrás.')
  await expect(ahora.getByRole('heading', { name: 'Frenados 1' })).toBeVisible()
  await expect(ahora.getByRole('heading', { name: /Trabajando/ })).toHaveCount(0)
  // Cerca del tope dice quién ocupa más (T-431), pero todavía no borró nada.
  await expect(ahora.getByText(/Se borr(?:ó|aron)/)).toHaveCount(0)
  await expect(win.getByRole('tab', { name: /^Armas/ }).first()).toContainText('Frenado: Lo de armas')
  await win.screenshot({ path: 'test-results/t407-frenado.png' })
  expect((await readdir(suya)).filter((n) => !n.endsWith('.json'))).toHaveLength(4)
  await cerrar(win)
  await app.close().catch(() => {})

  // Con lugar para que alcance borrando la más vieja: al abrir, sin tocar nada.
  ;({ app, win } = await abrir('110'))
  await expect.poll(async () => (await primero())?.pide, { timeout: 100_000 }).toBeUndefined()
  const quedan = (await readdir(suya)).filter((n) => !n.endsWith('.json'))
  expect(ids.map((i) => quedan.includes(i))).toEqual([false, true, true, true])
  expect(quedan.filter((n) => n.startsWith('armas-E-1'))).toHaveLength(1)

  const seBorro = async () => {
    await irAFrentes(win)
    ahora = win.getByRole('region', { name: 'Ahora' })
    await expect(ahora).toContainText('Se borró una copia vieja', { timeout: 40_000 })
    await expect(ahora).toContainText('liberó 25 bytes, para el encargo E-1 de Alfa')
    await ahora.getByRole('button', { name: 'Ver cuál' }).click()
    await expect(ahora).toContainText(ids[0] as string)
  }
  await seBorro()
  await win.screenshot({ path: 'test-results/t407-borradas.png' })
  await cerrar(win)
  await app.close().catch(() => {})
  ;({ app, win } = await abrir('110'))
  await seBorro()
  await cerrar(win)
})
