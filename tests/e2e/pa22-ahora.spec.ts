// PA-I22 con la app abierta y el motor falso (En paralelo, parte 7; T-339, T-353): «Ahora» en Frentes, el encargo de un
// frente, Detener, Que siga, Frenar todo y el pie de la tarjeta en Inicio.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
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

async function abrir(pasoMs = '20000'): Promise<{ app: ElectronApplication; win: Page }> {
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

test('Ahora dice qué trabaja y qué espera; Detener, Que siga y Frenar todo', async () => {
  test.setTimeout(180_000)
  const { app, win } = await abrir()
  await prender(win)
  await dejar(app, 'armas')
  await dejar(app, 'mapa', { despuesDe: ['E-1'] })
  await irAFrentes(win)
  const ahora = win.getByRole('region', { name: 'Ahora' })
  await expect(ahora.getByRole('heading', { name: /Trabajando/ })).toBeVisible({ timeout: 40_000 })
  await expect(ahora).toContainText('Armas · trabaja en su copia')
  await expect(ahora).toContainText('Mapa · espera a que termine «Lo de armas»')
  await expect(ahora.getByText('Turnos')).toHaveCount(0)
  await expect(win.getByRole('tab', { name: 'Ahora' })).toContainText('1 trabaja · 1 por empezar')
  await win.screenshot({ path: 'test-results/pa22-ahora.png' })

  // El frente: su encargo, con sus partes, y entero.
  await win.getByRole('tab', { name: 'Armas', exact: true }).click()
  await expect(win.getByText('Su encargo de ahora')).toBeVisible()
  await expect(win.locator('.partes-encargo')).toContainText('Prepararlo en su copia')
  await win.getByRole('button', { name: 'Ver el encargo entero' }).click()
  await expect(win.locator('.datos-encargo')).toContainText('Abrirlo y probarlo')
  await win.screenshot({ path: 'test-results/pa22-frente.png' })
  await win.getByRole('tab', { name: 'Ahora' }).click()

  // Citar lo deja en el chat, sin mandarlo.
  await ahora.getByRole('button', { name: 'Citar «Lo de armas» en el chat' }).click()
  await expect(win.locator('.compositor .citado')).toContainText('Lo de armas')

  await ahora.getByRole('button', { name: 'Detener «Lo de armas»' }).click()
  await expect(ahora).toContainText('«Lo de armas» está detenido', { timeout: 20_000 })
  await expect(win.getByRole('tab', { name: 'Armas', exact: true })).toContainText(
    '«Lo de armas» está detenido',
  )
  await win.screenshot({ path: 'test-results/pa22-necesita.png' })
  await win.keyboard.press('Control+1')
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toContainText('Un encargo te necesita')
  await win.screenshot({ path: 'test-results/pa22-inicio.png' })
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await ahora.getByRole('button', { name: 'Que siga' }).click()
  await expect(ahora).toContainText('trabaja en su copia', { timeout: 20_000 })

  await expect(win.getByRole('button', { name: 'Continuar' })).toBeVisible()
  await win.getByRole('button', { name: 'Frenar todo' }).click()
  await expect(ahora.getByRole('heading', { name: /En cola, frenada/ })).toBeVisible({ timeout: 20_000 })
  await expect(ahora).toContainText('Armas · a medias')
  await expect(ahora).toContainText('Mapa · todavía no empezó')
  await expect(win.getByRole('button', { name: 'Continuar' })).toHaveCount(0)
  await expect(win.getByText('Frenaste los encargos')).toBeVisible()
  await win.screenshot({ path: 'test-results/pa22-frenado.png' })
  await win.getByRole('button', { name: 'Reanudar la cola' }).click()
  await expect(ahora).toContainText('Armas · trabaja en su copia', { timeout: 20_000 })
  await expect(win.getByRole('button', { name: 'Continuar' })).toBeVisible()
  await cerrar(win)
})

test('con la IA quieta y su programa corriendo, Frentes lo muestra (T-353)', async () => {
  test.setTimeout(120_000)
  const { app, win } = await abrir('50')
  await prender(win)
  await dejar(app, 'armas')
  type Guardado = { encargos: { copia?: string }[]; programas: object[] }
  const guardado = async () => (await leerJson('encargos.json')) as Guardado
  await expect.poll(async () => (await guardado()).encargos[0]?.copia, { timeout: 40_000 }).toBeTruthy()
  const copia = (await guardado()).encargos[0]?.copia as string
  void usar(app, copia, 'correr', { orden: 'ping -n 40 127.0.0.1', con: 'pruebas' }).catch(() => '')
  await expect.poll(async () => (await guardado()).programas.length, { timeout: 20_000 }).toBe(1)
  await irAFrentes(win)
  await win.waitForTimeout(8_000)
  const ahora = win.getByRole('region', { name: 'Ahora' })
  await expect(ahora.getByRole('heading', { name: /Corre un programa/ })).toBeVisible()
  await expect(ahora).toContainText(/Armas · Sus pruebas, hace .*: ping -n 40 127\.0\.0\.1/)
  // La orden entera, en los dos lugares que la nombran: el encargo que la corre y el turno.
  await expect(ahora.locator('[title="ping -n 40 127.0.0.1"]')).toHaveCount(2)
  await expect(ahora).toContainText('Las pruebas pesadas')
  await expect(
    win.getByRole('tab', { name: 'Armas', exact: true }).getByTitle(/^Corren sus pruebas hace/),
  ).toBeVisible()
  await win.screenshot({ path: 'test-results/pa22-programa.png' })
  await cerrar(win)
})

test('sin encargos, Frentes sigue como antes', async () => {
  const { win } = await abrir()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  await irAFrentes(win)
  await expect(win.getByRole('tab', { name: 'Armas', exact: true })).toBeVisible()
  await expect(win.getByRole('tab', { name: 'Ahora' })).toHaveCount(0)
  await expect(win.getByRole('button', { name: 'Frenar todo' })).toHaveCount(0)
})
