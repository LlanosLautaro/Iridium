// T-429 con la app abierta y el motor falso (Frentes): un encargo abierto que entregó nueve veces no llena la papelera él
// solo, y el aviso de que está frenado sale en Windows con la ventana abierta o minimizada, otra vez al reabrir Iridium, y
// llega al celular. Los avisos de Windows se anotan en vez de mostrarse (`avisosDeWindows`).
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import type { ApiIridium } from '../../src/compartido/puente'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

/** Un puerto que no choca con el de la app de uso diario (47322) ni con las otras pruebas del celular. */
const PUERTO = 47429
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

type Aviso = { titulo: string; texto: string }
const avisosDe = (app: ElectronApplication) =>
  app.evaluate(() => (globalThis as { avisosDeWindows?: Aviso[] }).avisosDeWindows ?? [])
const delCelular = (ruta: string, o: RequestInit = {}) => fetch(`http://127.0.0.1:${PUERTO}${ruta}`, o)

test('el freno se avisa en Windows y en el celular, también minimizada y al reabrir; con lugar, se van solo las del medio', async () => {
  test.setTimeout(240_000)
  const alfa = join(raiz, 'Alfa')
  await writeFile(join(alfa, '.gitignore'), 'arte/\n')
  git(alfa, 'add', '-A')
  git(alfa, 'commit', '-m', 'sin el arte')
  await mkdir(join(alfa, 'arte'), { recursive: true })
  await writeFile(join(alfa, 'arte', 'arma.fbx'), 'a'.repeat(30))
  let { app, win } = await abrir('90')
  await prender(win)
  await win.keyboard.press('Control+,')
  await win.getByRole('dialog').getByRole('button', { name: 'Celular' }).click()
  const ajustes = win.getByRole('dialog', { name: 'Celular' })
  await ajustes.getByRole('button', { name: 'Emparejar un celular' }).click()
  const codigo = await ajustes.locator('[data-codigo]').getAttribute('data-codigo')
  const par = await delCelular('/api/emparejar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ codigo, nombre: 'Pixel de prueba' }),
  })
  const headers = { Authorization: `Bearer ${((await par.json()) as { clave: string }).clave}` }
  const alCelular = async () =>
    ((await (await delCelular('/api/avisos', { headers })).json()) as { avisos: ({ id: string } & Aviso)[] })
      .avisos
  await ajustes.getByRole('button', { name: 'Cerrar', exact: true }).first().click()

  await dejar(app, 'armas', { cambia: ['src/armas', 'arte'] })
  await dejar(app, 'mapa', { despuesDe: ['E-1'] })
  type Guardado = { encargos: { copia?: string; pide?: { papelera?: object } }[] }
  const primero = async () => ((await leerJson('encargos.json')) as Guardado).encargos[0]
  await expect.poll(async () => (await primero())?.copia, { timeout: 40_000 }).toBeTruthy()
  const copia = (await primero())?.copia as string

  // Nueve copias de antes del mismo encargo, que sigue abierto: ocupan 90, más de la mitad de los 110 de después.
  const suya = join(datos, 'papelera', copia.split(/[\\/]/).at(-2) as string)
  const ids: string[] = []
  for (let i = 1; i <= 9; i++) {
    const cuando = Date.now() - (10 - i) * 60 * 60_000
    const id = `armas-E-1-20261230-0${i}0000-120`
    await mkdir(join(suya, id), { recursive: true })
    await writeFile(join(suya, id, 'juego.exe'), `${i}`.repeat(10))
    const ficha = { id, proyecto: alfa, frente: 'armas', cuando, vence: cuando + 30 * 24 * 60 * 60_000 }
    await writeFile(
      join(suya, `${id}.json`),
      JSON.stringify({ ...ficha, archivos: 1, bytes: 10, nombres: ['juego.exe'], antes: 'E-1' }),
    )
    ids.push(id)
  }
  const quedan = async () => {
    const hay = await readdir(suya)
    return ids.map((i) => hay.includes(i))
  }
  await cerrar(win)
  await app.close().catch(() => {})

  // Ni sacando las cinco del medio entra: quedan 40 y con 30 más pasa de 60.
  ;({ app, win } = await abrir('60'))
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  expect(await avisosDe(app)).toEqual([])
  expect(await usar(app, copia, 'turno', { accion: 'pedir' })).toContain('frenado porque la papelera')
  await expect.poll(async () => (await avisosDe(app)).length).toBe(1)
  expect((await avisosDe(app))[0]).toMatchObject({
    titulo: 'La papelera de Iridium frena 2 encargos de Alfa',
    texto: expect.stringContaining('en Frentes › Ahora dice qué puedes hacer'),
  })
  const enElCelular = await alCelular()
  expect(enElCelular).toMatchObject([
    { titulo: 'Alfa te espera en la PC', texto: expect.stringContaining('frena 2 encargos de Alfa') },
  ])
  // Pedir de nuevo no lo repite, ni en Windows ni en el celular.
  await usar(app, copia, 'turno', { accion: 'pedir' })
  await usar(app, copia, 'turno', { accion: 'pedir' })
  expect(await avisosDe(app)).toHaveLength(1)
  expect(await alCelular()).toEqual(enElCelular)
  expect(await quedan()).toEqual(ids.map(() => true))
  await irAFrentes(win)
  const ahora = win.getByRole('region', { name: 'Ahora' })
  await expect(ahora).toContainText('la primera y las 2 últimas de cada encargo abierto', { timeout: 40_000 })
  await win.screenshot({ path: 'test-results/t429-frenado.png' })
  await cerrar(win)
  await app.close().catch(() => {})

  // Se reabre con el encargo ya frenado y la ventana minimizada: se avisa otra vez, sin que nadie pida nada.
  ;({ app, win } = await abrir('60'))
  const minimizada = await app.evaluate(({ BrowserWindow }) => {
    const v = BrowserWindow.getAllWindows()[0]
    v?.minimize()
    return v?.isMinimized()
  })
  expect(minimizada).toBe(true)
  await expect.poll(async () => (await avisosDe(app)).length, { timeout: 100_000 }).toBe(1)
  const otra = await alCelular()
  expect(otra).toHaveLength(1)
  expect(otra[0]?.id).not.toBe(enElCelular[0]?.id)
  expect(await quedan()).toEqual(ids.map(() => true))
  await cerrar(win)
  await app.close().catch(() => {})

  // Con lugar para que alcance: se borran solo las dos más viejas del medio, y no hay nada que avisar.
  ;({ app, win } = await abrir('100'))
  await expect.poll(async () => (await primero())?.pide, { timeout: 100_000 }).toBeUndefined()
  expect(await quedan()).toEqual([true, false, false, true, true, true, true, true, true])
  expect(await avisosDe(app)).toEqual([])
  await irAFrentes(win)
  await expect(win.getByRole('region', { name: 'Ahora' })).toContainText('Se borraron 2 copias viejas', {
    timeout: 40_000,
  })
  await win.screenshot({ path: 'test-results/t429-borradas.png' })
  await cerrar(win)
})
