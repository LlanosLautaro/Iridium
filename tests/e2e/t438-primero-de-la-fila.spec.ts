// El primero de la fila no pierde las pruebas mientras Iridium le prepara la carpeta (T-438), con la app abierta, el motor
// falso, git y programas de verdad. Las herramientas se usan por el conector, como las usa la IA.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, type Page, test } from '@playwright/test'
import type { ApiIridium } from '../../src/compartido/puente'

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
| Sonido (\`modulos/sonido/estado.md\`) | sección | 7. Construcción | en curso |
| Mapa (\`modulos/mapa/estado.md\`) | sección | 7. Construcción | en curso |

## Preguntas abiertas
(ninguna)

## Próximo paso
Seguir.
`
const GUIONES = {
  // Corre hasta que la prueba la suelta, con un tope.
  'larga.cjs':
    "const { existsSync } = require('node:fs'); setInterval(() => existsSync('suelta.txt') && process.exit(0), 100); setTimeout(() => process.exit(1), 120000)",
  'uno.cjs': "setTimeout(() => console.log('uno'), 1500)",
  'dos.cjs': "setTimeout(() => console.log('dos'), 1500)",
}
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
      'docs/modulos/sonido/estado.md': frente('Sonido'),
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
  for (const [ruta, texto] of Object.entries(GUIONES)) await writeFile(join(alfa, ruta), texto)
  await writeFile(join(alfa, '.gitignore'), 'suelta.txt\n')
  git(alfa, 'add', '-A')
  git(alfa, 'commit', '-m', 'primero')
  await writeFile(
    join(datos, 'config.json'),
    JSON.stringify({ version: 1, raiz, mascota: { de: 'iridium', id: 'brote' } }),
  )
})

test.afterEach(async () => {
  // Sin la pregunta de cierre: si una prueba falla con algo en marcha, no se queda esperándola.
  await Promise.all(
    abiertas.map(async (a) => {
      const w = a.windows()[0]
      if (w) await cerrar(w)
      await a.close().catch(() => {})
    }),
  )
  abiertas = []
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

const menu = async (win: Page, nombre: string) => {
  await win.locator('.tarjeta', { hasText: nombre }).click({ button: 'right' })
  return win.getByRole('menuitemcheckbox', { name: 'Trabaja por encargos (en prueba)' })
}

type Guardado = {
  encargos: { id: string; copia?: string; estado: string; frenadoPor?: string }[]
  programas: { orden: string; termino?: number; codigo?: number; colgado?: string; encargo: string }[]
  turnos: { que: string; encargo: string }[]
}
const guardado = async () => (await leerJson('encargos.json')) as Guardado
const alfa = () => join(raiz, 'Alfa')
const cerrar = (win: Page) =>
  win
    .evaluate(() => void (window as unknown as { iridium: ApiIridium }).iridium.cerrarIgual())
    .catch(() => {})

async function prender(win: Page) {
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  await (await menu(win, 'Alfa')).click()
  await expect(win.getByText(/Alfa trabaja por encargos/)).toBeVisible()
}
async function dejar(app: ElectronApplication, frente: string, id: string): Promise<string> {
  await usar(app, alfa(), 'encargo', {
    frente,
    titulo: `Lo de ${frente}`,
    lograr: 'Que ande',
    comprobar: 'Abrirlo',
    cambia: [`src/${frente}`],
    tamano: 'chico',
  })
  const suya = async () => (await guardado()).encargos.find((e) => e.id === id)?.copia
  await expect.poll(suya, { timeout: 40_000 }).toBeTruthy()
  return (await suya()) as string
}
const ordenes = async () => (await guardado()).programas.map((p) => p.orden)

test('el que pidió primero la carpeta y las pruebas las recibe juntas, aunque otro espere solo las pruebas', async () => {
  test.setTimeout(180_000)
  const { app, win } = await abrir()
  await prender(win)
  const correr = (carpeta: string, orden: string, mas: object = {}) =>
    usar(app, carpeta, 'correr', { orden, con: 'pruebas', ...mas })
  // Cada uno pide apenas empieza: un frente que termina su turno sin pedir ni cerrar nada se frena y ya no puede pedir.
  const sonido = await dejar(app, 'sonido', 'E-1')
  void correr(sonido, 'node larga.cjs').catch(() => '')
  await expect.poll(ordenes, { timeout: 30_000 }).toEqual(['node larga.cjs'])
  const armas = await dejar(app, 'armas', 'E-2')
  expect(await correr(armas, 'node uno.cjs', { carpeta: true })).toContain('Todavía no')
  const mapa = await dejar(app, 'mapa', 'E-3')
  expect(await correr(mapa, 'node dos.cjs')).toContain('Todavía no')
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win.getByRole('button', { name: 'Frentes', exact: false }).first().click()
  const ahora = win.getByRole('region', { name: 'Ahora' })
  await expect(ahora).toContainText('las tiene «Lo de sonido»')
  await ahora.screenshot({ path: 'test-results/t438-esperan.png' })

  // Se liberan las pruebas y, mientras prepara la carpeta, Iridium vuelve a mirar una y otra vez.
  await writeFile(join(sonido, 'suelta.txt'), '')
  await expect
    .poll(
      async () => {
        await usar(app, alfa(), 'frentes_ver')
        return (await ordenes()).length
      },
      { timeout: 90_000, intervals: [20] },
    )
    .toBeGreaterThan(1)
  expect((await ordenes())[1]).toBe('node uno.cjs')
  await ahora.screenshot({ path: 'test-results/t438-corre-el-primero.png' })
  await expect.poll(ordenes, { timeout: 60_000 }).toEqual(['node larga.cjs', 'node uno.cjs', 'node dos.cjs'])
  await expect.poll(async () => (await guardado()).turnos, { timeout: 60_000 }).toEqual([])
  await cerrar(win)
})
