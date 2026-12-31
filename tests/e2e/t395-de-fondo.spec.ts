// Lo que una IA dejó de fondo se dice en todos lados (T-395), con la app abierta y el motor falso: termina su turno y su
// pestaña del chat dice qué espera; la del proyecto, la tarjeta, la barra de abajo y Frentes dicen «Esperando», sin el
// aviso de «terminó», y todo se va solo al terminar. Con otra IA escribiendo, manda «Trabajando».
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, type Page, test } from '@playwright/test'
import type { ApiIridium } from '../../src/compartido/puente'

let raiz: string
let datos: string
let abiertas: ElectronApplication[] = []

const TAREA = 'Pruebas con la app abierta (de prueba)'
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

**Última actualización:** 2099-01-01

## Hito actual
10 — Operación — en curso

## Módulos
| Frente | Tipo | Paso | Estado |
|---|---|---|---|
| Armas (\`modulos/armas/estado.md\`) | sección | 7. Construcción | en curso |

## Preguntas abiertas
(ninguna)

## Próximo paso
Seguir.
`
const alfa = () => join(raiz, 'Alfa')
const git = (...args: string[]) => execFileSync('git', args, { cwd: alfa(), stdio: 'ignore' })
/** Lo mismo en todos lados: su marca, su línea del chat y la barra. */
const DICE = /Corre lo que dejó de fondo hace .*Pruebas con la app abierta.*La IA vuelve sola cuando termine/
type Ventana = { iridium: ApiIridium }

async function abrir(pasoMs = '4000'): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_FALSO_PERIODO: 'cerrado',
    // Lo de fondo dura tres pasos: 12 segundos para mirar todos los lugares.
    IRIDIUM_FALSO_PASO_MS: pasoMs,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abiertas.push(app)
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await expect(tarjeta(win)).toBeVisible({ timeout: 30_000 })
  return { app, win }
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  const archivos: Record<string, string> = {
    '.proyecto.json': ficha,
    'docs/README.md': '# Docs\n\n**Framework:** 2099-01-01\n',
    'docs/estado.md': ESTADO,
    'docs/trabajo.md': '# Trabajo\n',
    'docs/10-operacion.md': '# Operación\n',
    'docs/modulos/armas/estado.md':
      '# Estado del módulo: Armas\n\n**Toca:** `src/armas/`\n\n## Ruta\n- [ ] Lo que sigue de Armas (chico, sola)\n',
  }
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(join(alfa(), ruta, '..'), { recursive: true })
    await writeFile(join(alfa(), ruta), texto)
  }
  git('init', '-b', 'dev')
  git('config', 'user.email', 'prueba@ejemplo.com')
  git('config', 'user.name', 'Prueba')
  git('add', '-A')
  git('commit', '-m', 'primero')
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})

test.afterEach(async () => {
  for (const a of abiertas) {
    await a
      .windows()[0]
      ?.evaluate(() => void (window as unknown as Ventana).iridium.cerrarIgual())
      .catch(() => {})
    await a.close().catch(() => {})
  }
  abiertas = []
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

const tarjeta = (win: Page) => win.locator('.tarjeta', { hasText: 'Alfa' })
const proyecto = (win: Page) => win.locator('.proy', { hasText: 'Alfa' })
const barra = (win: Page) => win.locator('.trabajando-barra')
const aviso = (win: Page) => win.locator('.aviso-flotante', { hasText: 'Alfa terminó' })
const chat = (win: Page, nombre: string) =>
  win.getByRole('tablist', { name: 'Con quién hablas' }).getByRole('tab', { name: nombre })
const seguir = (win: Page, ruta: string, texto: string) =>
  win.evaluate(
    ([r, t]) => void (window as unknown as Ventana).iridium.seguir(r as string, { texto: t as string }),
    [ruta, texto],
  )
async function empezarArmas(win: Page): Promise<string> {
  const r = await win.evaluate(
    (p) => (window as unknown as Ventana).iridium.empezarParalelo(p, 'armas'),
    alfa(),
  )
  expect(r.tipo === 'error' ? r.mensaje : r.tipo).toBe('ok')
  const copias = await win.evaluate((p) => (window as unknown as Ventana).iridium.paralelo(p), alfa())
  return copias[0]?.carpeta as string
}

/** Inicio: la tarjeta, la pestaña del proyecto y la barra de abajo dicen que espera, y qué. */
async function esperaEnInicio(win: Page, foto: string) {
  await expect(tarjeta(win)).toContainText('Corre lo que dejó de fondo', { timeout: 40_000 })
  await expect(tarjeta(win)).not.toContainText(/Trabajando|Terminada|Avanzando/)
  await expect(proyecto(win)).toContainText('Corre lo que dejó de fondo')
  await expect(proyecto(win).locator('svg.gira')).toHaveCount(0)
  await expect(proyecto(win)).not.toContainText(/Trabajando|Terminada/)
  await expect(barra(win).locator('> button')).toHaveText(/Nadie trabaja: 1 programa corriendo/)
  await barra(win).locator('> button').click()
  await expect(barra(win).getByRole('menuitem')).toContainText(DICE)
  await win.screenshot({ path: `test-results/t395-${foto}.png` })
  await win.keyboard.press('Escape')
  await expect(aviso(win)).toHaveCount(0)
}

test('lo que dejó de fondo un frente', async () => {
  test.setTimeout(150_000)
  const { win } = await abrir()
  const copia = await empezarArmas(win)
  await seguir(win, copia, 'Corré las pruebas de fondo')
  await esperaEnInicio(win, 'frente-inicio')
  await tarjeta(win).click()
  await expect(chat(win, 'Armas')).toHaveAttribute(
    'aria-label',
    /^Armas, corre lo que dejó de fondo hace .*, y tiene algo sin leer$/,
  )
  await chat(win, 'Armas').click()
  await expect(chat(win, 'Armas')).toHaveAttribute(
    'aria-label',
    /^Armas, corre lo que dejó de fondo hace .*cuando termine$/,
  )
  await expect(chat(win, 'Armas')).toHaveAttribute('title', DICE)
  await expect(win.locator('.hilo [data-espera="fondo"]')).toHaveText(DICE)
  await win.screenshot({ path: 'test-results/t395-frente-chat.png' })

  // Otra IA del proyecto escribe a la vez: manda «Trabajando».
  await seguir(win, alfa(), 'Hola')
  await expect(proyecto(win)).toContainText('Trabajando')
  await expect(proyecto(win)).not.toContainText('de fondo')
  await win.keyboard.press('Control+1')
  await expect(tarjeta(win)).toContainText('Trabajando')
  await expect(tarjeta(win)).not.toContainText('Corre lo que')

  // Al terminar todo, la espera se va sola.
  await expect(barra(win)).toHaveCount(0, { timeout: 60_000 })
  await expect(tarjeta(win)).not.toContainText(/Corre lo que|Trabajando/)
  await expect(proyecto(win)).not.toContainText(/Corre lo que|Trabajando/)
  await tarjeta(win).click()
  await expect(chat(win, 'Armas')).not.toHaveAttribute('aria-label', /de fondo/)
})

test('lo que dejó de fondo el Director: el aviso sale recién cuando termina de verdad', async () => {
  test.setTimeout(150_000)
  const { win } = await abrir()
  await empezarArmas(win)
  await seguir(win, alfa(), 'Corré las pruebas de fondo')
  await esperaEnInicio(win, 'director-inicio')
  await expect(aviso(win)).toBeVisible({ timeout: 40_000 })
  await expect(barra(win)).toHaveCount(0)
  await expect(tarjeta(win)).not.toContainText('Corre lo que')

  await seguir(win, alfa(), 'Corré las pruebas de fondo')
  await tarjeta(win).click()
  await expect(chat(win, 'Director')).toHaveAttribute(
    'aria-label',
    /^Director, corre lo que dejó de fondo hace /,
    { timeout: 40_000 },
  )
  await win.screenshot({ path: 'test-results/t395-director-chat.png' })
  await expect(chat(win, 'Director')).not.toHaveAttribute('aria-label', /de fondo/, { timeout: 40_000 })
})

test('en Frentes, el encargo que espera lo de fondo está en «Corre un programa»', async () => {
  test.setTimeout(150_000)
  // Leer un encargo le lleva a la IA de mentira muchos más pasos que un mensaje.
  const { app, win } = await abrir('2500')
  await tarjeta(win).click({ button: 'right' })
  await win.getByRole('menuitemcheckbox', { name: 'Trabaja por encargos (en prueba)' }).click()
  await expect(win.getByText(/Alfa trabaja por encargos/)).toBeVisible()
  // La IA de mentira deja algo de fondo si su mensaje lo dice: el encargo lo trae.
  const c = await app.evaluate(
    (_e, r) =>
      (globalThis as { conexionIridium?: (r: string) => unknown }).conexionIridium?.(r) as {
        url: string
        llave: string
      },
    alfa(),
  )
  await fetch(c.url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      authorization: `Bearer ${c.llave}`,
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: {
        name: 'encargo',
        arguments: {
          frente: 'armas',
          titulo: 'Lo de armas',
          lograr: 'Que las pruebas corran de fondo',
          comprobar: 'Abrirlo',
          cambia: ['src/armas'],
          tamano: 'chico',
        },
      },
    }),
  })
  await expect(proyecto(win).or(tarjeta(win)).first()).toBeVisible()
  await tarjeta(win).click()
  await win.getByRole('button', { name: 'Frentes', exact: false }).first().click()
  const ahora = win.getByRole('region', { name: 'Ahora' })
  await expect(ahora.getByRole('heading', { name: /^Trabajando/ })).toBeVisible({ timeout: 40_000 })
  await expect(ahora.getByRole('heading', { name: /^Corre un programa/ })).toBeVisible({ timeout: 90_000 })
  await expect(ahora.getByRole('heading', { name: /^Trabajando/ })).toHaveCount(0)
  await expect(ahora).toContainText(TAREA)
  await expect(
    win.locator('.tarjeta-frente', { hasText: 'Armas' }).locator('.marca-ia').first(),
  ).toHaveAttribute('title', DICE)
  await expect(proyecto(win)).toContainText('Corre lo que dejó de fondo')
  await win.screenshot({ path: 'test-results/t395-frentes.png' })
  // Al abrir el frente, lo que hace su encargo tampoco lleva la ruedita de trabajar.
  await win.locator('.tarjeta-frente', { hasText: 'Armas' }).click()
  const parte = win.locator('.partes-encargo li').first()
  await expect(parte).toHaveClass('espera')
  await expect(parte).toContainText('corre lo que dejó de fondo')
  await win.screenshot({ path: 'test-results/t395-frente-encargo.png' })
  await expect(proyecto(win)).not.toContainText('Corre lo que', { timeout: 40_000 })
})
