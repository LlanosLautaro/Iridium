// T-382 con la app abierta y el motor falso (En paralelo, D-439): un encargo frenado porque su copia de antes no entra en
// la papelera. Frentes › Ahora dice qué pasa y qué borrar, Inicio avisa, y al hacer lugar sigue solo.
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

async function abrir(pasoMs = '50'): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_FALSO_PERIODO: 'cerrado',
    // Las IA de mentira siguen trabajando mientras la prueba usa sus herramientas.
    IRIDIUM_FALSO_PASO_MS: pasoMs,
    // Una papelera de 100 bytes: se llena con un archivo.
    IRIDIUM_TOPE_PAPELERA: '100',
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
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win.getByRole('button', { name: 'Frentes', exact: false }).first().click()
}

test('un encargo frenado por la papelera llena dice qué pasa y qué hacer, y al hacer lugar sigue solo', async () => {
  test.setTimeout(180_000)
  const { app, win } = await abrir()
  const alfa = join(raiz, 'Alfa')
  await writeFile(join(alfa, '.gitignore'), 'arte/\n')
  git(alfa, 'add', '-A')
  git(alfa, 'commit', '-m', 'sin el arte')
  await mkdir(join(alfa, 'arte'), { recursive: true })
  await writeFile(join(alfa, 'arte', 'arma.fbx'), 'a'.repeat(60))
  await prender(win)
  await dejar(app, 'armas', { cambia: ['src/armas', 'arte'] })
  type Guardado = { encargos: { copia?: string; pide?: { papelera?: object } }[] }
  const guardado = async () => (await leerJson('encargos.json')) as Guardado
  await expect.poll(async () => (await guardado()).encargos[0]?.copia, { timeout: 40_000 }).toBeTruthy()
  const copia = (await guardado()).encargos[0]?.copia as string

  // La papelera ya tiene algo de esta semana.
  const suya = join(datos, 'papelera', copia.split(/[\\/]/).at(-2) as string)
  const id = 'mapa-E-7-20261226-213000-120'
  await mkdir(join(suya, id), { recursive: true })
  await writeFile(join(suya, id, 'mapa.umap'), 'm'.repeat(90))
  const cuando = Date.now() - 2 * 24 * 60 * 60_000
  await writeFile(
    join(suya, `${id}.json`),
    JSON.stringify({
      id,
      proyecto: alfa,
      frente: 'mapa',
      cuando,
      vence: cuando + 30 * 24 * 60 * 60_000,
      archivos: 1,
      bytes: 90,
      nombres: ['mapa.umap'],
      antes: 'E-7',
    }),
  )
  expect(await usar(app, copia, 'turno', { accion: 'pedir' })).toContain('papelera de Iridium está llena')

  await irAFrentes(win)
  const ahora = win.getByRole('region', { name: 'Ahora' })
  await expect(ahora).toContainText('Un encargo está frenado porque la papelera de Iridium está llena', {
    timeout: 40_000,
  })
  await expect(ahora).toContainText(id)
  await expect(ahora).toContainText('Armas · frenado porque la papelera de Iridium está llena', {
    timeout: 40_000,
  })
  await ahora.getByRole('button', { name: 'Abrir la papelera' }).click()
  await expect(ahora.getByRole('alert')).toHaveCount(0)
  await win.screenshot({ path: 'test-results/t382-ahora.png' })
  await win.keyboard.press('Control+1')
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toContainText('1 te necesita')
  await win.screenshot({ path: 'test-results/t382-inicio.png' })

  // Se borra la que dice, y la entrega entra con su copia de antes.
  await rm(join(suya, id), { recursive: true })
  const copias = async () =>
    (await readdir(suya)).filter((n) => n.startsWith('armas-E-1') && !/\.(?:json|a-medias)$/.test(n))
  await expect.poll(copias, { timeout: 100_000 }).toHaveLength(1)
  expect(await readFile(join(suya, (await copias())[0] as string, 'arte', 'arma.fbx'), 'utf8')).toBe(
    'a'.repeat(60),
  )
  await cerrar(win)
})
