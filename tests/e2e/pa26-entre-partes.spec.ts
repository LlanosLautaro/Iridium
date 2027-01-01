// PA-I26 con la app abierta y el motor falso (En paralelo, parte 7; T-339): cuando un frente recibe la carpeta que
// esperaba, Iridium sigue en su conversación, la resume o abre otra según lo que cueste. Con la caché vencida, también si
// vuelve porque terminó un programa (PA-I27, D-422).
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import { alCerrar } from '../ayuda-cierre'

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

**Última actualización:** 2026-12-25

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
  `# Estado del módulo: ${n}\n\n**Toca:** nada fuera de su carpeta\n\n## Ruta\n- [ ] Lo que sigue de ${n} (chico, sola)\n`
const git = (en: string, ...args: string[]) =>
  execFileSync('git', args, { cwd: en, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()

async function abrir(mas: Record<string, string>): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_FALSO_PERIODO: 'cerrado',
    // Las IA de mentira siguen trabajando mientras la prueba usa sus herramientas.
    IRIDIUM_FALSO_PASO_MS: '1000',
    ...mas,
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

/** Un encargo en el frente Armas, que empieza a trabajar. */
async function empezar(mas: Record<string, string>) {
  const { app, win } = await abrir(mas)
  const alfa = join(raiz, 'Alfa')
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  await (await menu(win, 'Alfa')).click()
  await expect(win.getByText(/Alfa trabaja por encargos/)).toBeVisible()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await usar(app, alfa, 'encargo', {
    frente: 'armas',
    titulo: 'La pistola',
    lograr: 'Que dispare',
    comprobar: 'Abrirlo',
    cambia: ['src/armas'],
    tamano: 'chico',
  })
  const encargo = async () =>
    (await leerJson('encargos.json')).encargos[0] as { estado: string; copia: string; chat?: string }
  await expect.poll(async () => (await encargo()).estado, { timeout: 40_000 }).toBe('trabajando')
  return { app, win, alfa, encargo, copia: (await encargo()).copia }
}

/** El chat del proyecto tiene la carpeta; el frente la pide, espera, y la recibe cuando el chat la suelta. */
async function entrar(mas: Record<string, string>) {
  const { app, win, alfa, encargo, copia } = await empezar(mas)
  expect(await usar(app, alfa, 'turno', { accion: 'pedir' })).toContain('Tienes la carpeta')
  expect(await usar(app, copia, 'turno', { accion: 'pedir' })).toContain('Todavía no')
  const pestana = win
    .getByRole('tablist', { name: 'Con quién hablas' })
    .getByRole('tab', { name: /^Armas, / })
  await pestana.click()
  const listo = win.getByText('Listo: dejé el estado al día.')
  await expect(listo).toHaveCount(1, { timeout: 30_000 })
  await expect(win.getByRole('button', { name: 'Detener' })).toHaveCount(0, { timeout: 20_000 })
  await win.waitForTimeout(1500)
  const antes = (await encargo()).chat
  await usar(app, alfa, 'turno', { accion: 'soltar' })
  await expect(win.locator('.linea-aviso', { hasText: 'ya puede entrar a la carpeta' })).toHaveCount(1, {
    timeout: 40_000,
  })
  return { app, win, copia, encargo, antes, listo }
}

/** El frente suelta la carpeta y cierra. Si algo siguiera trabajando, al cerrar la app pregunta y la prueba se cuelga. */
async function terminarlo(app: ElectronApplication, win: Page, copia: string) {
  expect(await usar(app, copia, 'turno', { accion: 'soltar' })).not.toContain('No ')
  expect(await usar(app, copia, 'encargo_cerrar', alCerrar('Quedó'))).toContain('Encargo cerrado')
  // Terminado, su pestaña la muestra entera.
  await expect(win.getByText(/Armas ya terminó: esta conversación se lee/)).toBeVisible({ timeout: 60_000 })
  await win.screenshot({ path: 'test-results/pa26-terminado.png' })
  // Al terminar despierta al chat del proyecto: que acabe, o al cerrar pregunta.
  await win.getByRole('button', { name: 'Ir al Director' }).click()
  await expect(win.locator('.linea-aviso', { hasText: 'terminó «La pistola»' })).toHaveCount(1, {
    timeout: 60_000,
  })
  await expect(win.getByRole('button', { name: 'Detener' })).toHaveCount(0, { timeout: 30_000 })
  await win.waitForTimeout(1000)
}

test('vencida y pesada: el frente sigue en otra conversación y su encargo termina', async () => {
  test.setTimeout(150_000)
  const { app, win, copia, encargo, antes } = await entrar({
    IRIDIUM_FALSO_CONTEXTO: '150000',
    IRIDIUM_FALSO_CACHE_MS: '1000',
  })
  const nueva = win.locator('.linea-aviso.nueva')
  await expect(nueva).toContainText('la IA sigue en una conversación nueva con ')
  // Lo de antes sigue a la vista, y el aviso no aparece como escrito por el usuario.
  await expect(win.locator('.turno.usuario')).toHaveCount(0)
  // El encargo es una línea de Iridium que se despliega (T-360).
  const linea = win.getByRole('button', { name: 'Iridium le dio a la IA el encargo «La pistola»' })
  await expect(linea).toHaveAttribute('aria-expanded', 'false')
  await expect(win.getByText('Que dispare')).toHaveCount(0)
  await linea.focus()
  await linea.press('Enter')
  await expect(linea).toHaveAttribute('aria-expanded', 'true')
  await expect(win.getByRole('heading', { name: 'Qué lograr' })).toBeVisible()
  await linea.scrollIntoViewIfNeeded()
  await win.screenshot({ path: 'test-results/t360-encargo.png' })
  await linea.click()
  await expect(win.getByText('Que dispare')).toHaveCount(0)
  await expect.poll(async () => (await encargo()).chat, { timeout: 20_000 }).not.toBe(antes)
  await win.screenshot({ path: 'test-results/pa26-nueva.png' })
  await terminarlo(app, win, copia)
})

test('viva y muy pesada: la resume y sigue en la misma', async () => {
  test.setTimeout(150_000)
  const { app, win, copia, encargo, antes, listo } = await entrar({ IRIDIUM_FALSO_CONTEXTO: '250000' })
  await expect(win.locator('.linea-aviso.resumida')).toHaveCount(1)
  await expect(win.locator('.linea-aviso.nueva')).toHaveCount(0)
  await expect(win.getByText('/compact')).toHaveCount(0)
  expect((await encargo()).chat).toBe(antes)
  await win.screenshot({ path: 'test-results/pa26-resumida.png' })
  await expect(listo).toHaveCount(2, { timeout: 30_000 })
  await terminarlo(app, win, copia)
})

test('vencida y pesada, al terminar un programa: también sigue en otra', async () => {
  test.setTimeout(180_000)
  const { app, win, copia, encargo } = await empezar({
    IRIDIUM_FALSO_CONTEXTO: '150000',
    IRIDIUM_FALSO_CACHE_MS: '1000',
  })
  await win
    .getByRole('tablist', { name: 'Con quién hablas' })
    .getByRole('tab', { name: /^Armas, / })
    .click()
  // Tarda más de lo que la herramienta lo espera: al terminar, hay que despertar al frente.
  void usar(app, copia, 'correr', { orden: 'ping -n 50 127.0.0.1', con: 'pruebas' }).catch(() => '')
  await expect(win.getByText('Listo: dejé el estado al día.')).toHaveCount(1, { timeout: 30_000 })
  const antes = (await encargo()).chat
  expect(antes).toBeTruthy()
  await expect(win.locator('.linea-aviso.nueva')).toContainText(
    'la IA sigue en una conversación nueva con ',
    {
      timeout: 90_000,
    },
  )
  await expect(
    win.locator('.linea-aviso', { hasText: 'Iridium le contó a la IA: terminó «ping' }),
  ).toHaveCount(1)
  await expect.poll(async () => (await encargo()).chat, { timeout: 20_000 }).not.toBe(antes)
  await win.screenshot({ path: 'test-results/pa27-programa.png' })
  // Lo cierra mientras trabaja: si contesta sin cerrarlo, Iridium le insiste y al final lo frena.
  expect(await usar(app, copia, 'encargo_cerrar', alCerrar('Quedó'))).toContain('Encargo cerrado')
  await expect(win.getByText(/Armas ya terminó: esta conversación se lee/)).toBeVisible({ timeout: 60_000 })
  await win.getByRole('button', { name: 'Ir al Director' }).click()
  await expect(win.locator('.linea-aviso', { hasText: 'terminó «La pistola»' })).toHaveCount(1, {
    timeout: 60_000,
  })
  await expect(win.getByRole('button', { name: 'Detener' })).toHaveCount(0, { timeout: 30_000 })
  await win.waitForTimeout(1000)
})
