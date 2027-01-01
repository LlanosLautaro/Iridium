// T-436 (E-185) con la app abierta y el motor falso (Frentes): un juntado frenado por algo sin guardar en git se avisa en Windows
// y en el celular, se ve frenado en Frentes con encargo y sin él, y se va solo al guardarlo.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, type Page, test } from '@playwright/test'
import type { ApiIridium } from '../../src/compartido/puente'

/** Un puerto que no choca con el de la app de uso diario (47322) ni con las otras pruebas del celular. */
const PUERTO = 47485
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

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_FALSO_PERIODO: 'cerrado',
    // Las IA de mentira siguen trabajando mientras la prueba usa sus herramientas.
    IRIDIUM_FALSO_PASO_MS: '50',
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
  for (const nombre of ['Alfa', 'Beta']) {
    const en = join(raiz, nombre)
    git(en, 'init', '-b', 'dev')
    git(en, 'config', 'user.email', 'prueba@ejemplo.com')
    git(en, 'config', 'user.name', 'Prueba')
    git(en, 'add', '-A')
    git(en, 'commit', '-m', 'primero')
  }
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

type Aviso = { titulo: string; texto: string }
const avisosDe = (app: ElectronApplication) =>
  app.evaluate(() => (globalThis as { avisosDeWindows?: Aviso[] }).avisosDeWindows ?? [])
const delCelular = (ruta: string, o: RequestInit = {}) => fetch(`http://127.0.0.1:${PUERTO}${ruta}`, o)

/** El freno empezó hace esos minutos: la app no tiene cómo adelantar el reloj. */
async function envejecer(minutos: number) {
  const d = (await leerJson('copias.json')) as { copias: { freno?: { desde: number } }[] }
  for (const c of d.copias) if (c.freno) c.freno.desde -= minutos * 60_000
  await writeFile(join(datos, 'copias.json'), JSON.stringify(d))
}

test('un juntado frenado se avisa, se ve en Frentes con encargo y sin él, y se va al guardar el archivo', async () => {
  test.setTimeout(240_000)
  const [alfa, beta] = [join(raiz, 'Alfa'), join(raiz, 'Beta')]
  // Beta no trabaja por encargos: su frente Mapa tiene una copia abierta con algo por juntar.
  const suelta = join(datos, 'copias', 'beta', 'mapa')
  git(beta, 'worktree', 'add', '-b', 'paralelo/mapa', suelta)
  await writeFile(join(suelta, 'docs', 'trabajo.md'), '# Trabajo\n\nLo del frente\n')
  git(suelta, 'commit', '-am', 'lo del frente')
  await writeFile(join(beta, 'docs', 'trabajo.md'), '# Trabajo\n\nSin guardar\n')
  await writeFile(
    join(datos, 'copias.json'),
    JSON.stringify({
      version: 1,
      copias: [
        {
          proyecto: beta,
          frente: 'mapa',
          carpeta: suelta,
          rama: 'paralelo/mapa',
          base: 'dev',
          desde: Date.now(),
          freno: {
            desde: Date.now() - 20 * 60_000,
            tipo: 'proyecto',
            motivo: 'x',
            archivos: ['docs/trabajo.md'],
          },
        },
      ],
      terminadas: [],
    }),
  )

  let { app, win } = await abrir()
  await prender(win)
  await expect
    .poll(async () => (await avisosDe(app)).map((a) => a.titulo), { timeout: 100_000 })
    .toEqual(['El frente mapa de Beta no se puede juntar'])
  await win.locator('.tarjeta', { hasText: 'Beta' }).click()
  await win.getByRole('button', { name: 'Frentes', exact: false }).first().click()
  await expect(win.getByRole('tab', { name: 'Mapa', exact: true })).toContainText(
    'Frenado: no se puede juntar',
  )
  await win.screenshot({ path: 'test-results/e185-sin-encargo.png' })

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
    ((await (await delCelular('/api/avisos', { headers })).json()) as { avisos: Aviso[] }).avisos
  await ajustes.getByRole('button', { name: 'Cerrar', exact: true }).first().click()

  await dejar(app, 'armas', { cambia: ['docs/trabajo.md'] })
  await dejar(app, 'mapa', { despuesDe: ['E-1'] })
  type Guardado = { encargos: { copia?: string }[] }
  const copiaDe = async () => ((await leerJson('encargos.json')) as Guardado).encargos[0]?.copia
  await expect.poll(copiaDe, { timeout: 40_000 }).toBeTruthy()
  const copia = (await copiaDe()) as string
  await writeFile(join(copia, 'docs', 'trabajo.md'), '# Trabajo\n\nLo del encargo\n')
  git(copia, 'commit', '-am', 'lo del encargo')
  await writeFile(join(alfa, 'docs', 'trabajo.md'), '# Trabajo\n\nSin guardar\n')
  expect(await usar(app, copia, 'turno', { accion: 'pedir' })).toContain('Todavía no')
  expect(await avisosDe(app)).toHaveLength(1)
  await cerrar(win)
  await app.close().catch(() => {})

  // Al reabrir, los dos se avisan una vez.
  await envejecer(20)
  ;({ app, win } = await abrir())
  await expect
    .poll(async () => (await avisosDe(app)).map((a) => a.titulo).sort(), { timeout: 100_000 })
    .toEqual(['2 encargos de Alfa no se pueden juntar', 'El frente mapa de Beta no se puede juntar'])
  expect((await alCelular()).map((a) => a.titulo).sort()).toEqual([
    'Alfa te espera en la PC',
    'Beta te espera en la PC',
  ])
  await irAFrentes(win)
  const ahora = win.getByRole('region', { name: 'Ahora' })
  await expect(ahora).toContainText('2 encargos no se pueden juntar', { timeout: 40_000 })
  await expect(ahora).toContainText('docs/trabajo.md')
  await expect(ahora).toContainText('Frenados')
  await win.screenshot({ path: 'test-results/e185-encargos.png' })

  // Iridium no tocó nada; guardado el archivo, el freno se va solo de los tres lados.
  expect(await readFile(join(alfa, 'docs', 'trabajo.md'), 'utf8')).toContain('Sin guardar')
  git(alfa, 'checkout', '--', 'docs/trabajo.md')
  git(beta, 'checkout', '--', 'docs/trabajo.md')
  await expect.poll(async () => (await alCelular()).length, { timeout: 100_000 }).toBe(0)
  await expect(ahora).not.toContainText('no se pueden juntar', { timeout: 40_000 })
  expect(await avisosDe(app)).toHaveLength(2)
  await win.screenshot({ path: 'test-results/e185-resuelto.png' })
  await cerrar(win)
})
