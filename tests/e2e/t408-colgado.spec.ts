// Una corrida de pruebas colgada se corta sola (T-408), con la app abierta, el motor falso y programas de verdad: los
// tiempos van 120 veces más cortos. Las herramientas se usan por el conector, como las usa la IA.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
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
| Mapa (\`modulos/mapa/estado.md\`) | sección | 7. Construcción | en curso |

## Preguntas abiertas
(ninguna)

## Próximo paso
Seguir.
`
const GUIONES = {
  'gira.cjs': "require('node:fs').writeFileSync('gira.pid', String(process.pid)); for (;;) {}",
  'medio.cjs':
    "require('node:child_process').spawn('node', ['gira.cjs'], { detached: true, stdio: 'ignore', windowsHide: true }).unref()",
  'cuelga.cjs':
    "require('node:child_process').spawnSync('node', ['medio.cjs'], { windowsHide: true }); require('node:fs').writeFileSync('resto.txt', 'esperando la segunda app'); setInterval(() => {}, 1000)",
  'lento.cjs':
    "let n = 0; const r = setInterval(() => { require('node:fs').appendFileSync('lento.txt', 'paso ' + ++n + '\\n'); if (n === 38) clearInterval(r) }, 1000)",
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
    // Los 20 minutos sin escribir nada, en 10 segundos.
    IRIDIUM_COLGADO_RAPIDO: '120',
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
  // El que se cuelga: manda lo suyo a otro archivo y espera para siempre a un hijo que gasta procesador, con el que lo
  // abrió ya muerto. El lento: escribe solo en su archivo, y termina.
  for (const [ruta, texto] of Object.entries(GUIONES)) await writeFile(join(alfa, ruta), texto)
  await writeFile(join(alfa, '.gitignore'), 'resto.txt\nlento.txt\ngira.pid\n')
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
const conPruebas = async () => (await guardado()).turnos.find((t) => t.que === 'pruebas')?.encargo ?? null
const vive = (pid: number) => {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}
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
const corre = (app: ElectronApplication, carpeta: string, orden: string) =>
  void usar(app, carpeta, 'correr', { orden, con: 'pruebas' }).catch(() => '')
const pidDe = async (copia: string) => {
  await expect.poll(() => existsSync(join(copia, 'gira.pid')), { timeout: 30_000 }).toBe(true)
  return Number(await readFile(join(copia, 'gira.pid'), 'utf8'))
}

test('una corrida colgada se corta entera, pasa la que sigue y, si se cuelga otra vez, queda frenada', async () => {
  test.setTimeout(300_000)
  const { app, win } = await abrir()
  await prender(win)
  const armas = await dejar(app, 'armas', 'E-1')
  const mapa = await dejar(app, 'mapa', 'E-2')
  corre(app, armas, 'node cuelga.cjs')
  await expect.poll(conPruebas, { timeout: 30_000 }).toBe('E-1')
  corre(app, mapa, 'node lento.cjs')
  const pid = await pidDe(armas)
  expect(vive(pid)).toBe(true)

  // Frentes y la herramienta dicen desde cuándo corre.
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win.getByRole('button', { name: 'Frentes', exact: false }).first().click()
  const ahora = win.getByRole('region', { name: 'Ahora' })
  const turno = ahora.locator('.fila', { hasText: 'Las pruebas pesadas' })
  await expect(turno).toContainText(/corre hace (un momento|\d+ min), desde las \d+:\d\d: node cuelga\.cjs/)
  await ahora.screenshot({ path: 'test-results/t408-corre.png' })
  expect(await usar(app, alfa(), 'frentes_ver')).toMatch(
    /Las pruebas pesadas: E-1 «Lo de armas», corre «node cuelga\.cjs» desde hace (un momento|\d+ min) \(/,
  )

  // Se corta con todo, y pasa el que esperaba.
  await expect.poll(conPruebas, { timeout: 120_000 }).toBe('E-2')
  expect(vive(pid)).toBe(false)
  const p = (await guardado()).programas.find((x) => x.encargo === 'E-1')
  expect(p?.colgado).toMatch(/sin escribir nada/)
  await win.getByRole('tablist', { name: 'Con quién hablas' }).getByRole('tab', { name: 'Armas' }).click()
  await expect(win.locator('.hilo')).toContainText('que estaba colgado', { timeout: 30_000 })
  await win.locator('aside.chat').screenshot({ path: 'test-results/t408-se-lo-dice.png' })

  // Se cuelga otra vez, detrás del lento, que solo escribe en su archivo y termina bien.
  corre(app, armas, 'node cuelga.cjs')
  const lento = async () => (await guardado()).programas.find((x) => x.encargo === 'E-2')
  await expect.poll(async () => (await lento())?.termino, { timeout: 90_000 }).toBeTruthy()
  expect(await lento()).toMatchObject({ codigo: 0 })
  expect((await lento())?.colgado).toBeUndefined()
  const e1 = async () => (await guardado()).encargos.find((e) => e.id === 'E-1')
  await expect.poll(async () => (await e1())?.frenadoPor, { timeout: 120_000 }).toBe('colgado')
  expect(vive(await pidDe(armas))).toBe(false)
  await expect(ahora).toContainText('«Lo de armas» se colgó dos veces')
  await ahora.screenshot({ path: 'test-results/t408-dos-veces.png' })
  await cerrar(win)
})

test('una que ya estaba colgada se corta al volver a abrir Iridium', async () => {
  test.setTimeout(240_000)
  const uno = await abrir()
  await prender(uno.win)
  const armas = await dejar(uno.app, 'armas', 'E-1')
  corre(uno.app, armas, 'node cuelga.cjs')
  const pid = await pidDe(armas)
  await expect.poll(conPruebas, { timeout: 30_000 }).toBe('E-1')
  await cerrar(uno.win)
  await uno.app.close().catch(() => {})
  expect(vive(pid)).toBe(true)

  const dos = await abrir()
  await expect.poll(conPruebas, { timeout: 120_000 }).toBe(null)
  expect(vive(pid)).toBe(false)
  expect((await guardado()).programas[0]?.colgado).toBeTruthy()
  await cerrar(dos.win)
})
