// PA-I19 con la app abierta y el motor falso (En paralelo, parte 7, etapa 4; T-339, D-416): al terminar los encargos,
// Iridium despierta al chat del proyecto una sola vez, y en la conversación se ve como su línea, no como un mensaje.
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
    IRIDIUM_FALSO_PASO_MS: '2000',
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

test('con todos los encargos terminados, la IA del proyecto empieza sola y se ve la línea de Iridium', async () => {
  test.setTimeout(150_000)
  const { app, win } = await abrir()
  const alfa = join(raiz, 'Alfa')
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  await (await menu(win, 'Alfa')).click()
  await expect(win.getByText(/Alfa trabaja por encargos/)).toBeVisible()
  for (const f of ['armas', 'mapa'])
    await usar(app, alfa, 'encargo', {
      frente: f,
      titulo: `Lo de ${f}`,
      lograr: 'Que ande',
      comprobar: 'Abrirlo',
      cambia: [`src/${f}`],
      tamano: 'chico',
    })
  const encargos = async () =>
    (await leerJson('encargos.json')).encargos as { estado: string; copia: string; juntado?: number }[]
  await expect
    .poll(async () => (await encargos()).map((e) => e.estado), { timeout: 40_000 })
    .toEqual(['trabajando', 'trabajando'])
  const [c1, c2] = (await encargos()).map((e) => e.copia) as [string, string]
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  const linea = win.locator('.linea-aviso', { hasText: 'Iridium le contó a la IA' })

  // Con el otro todavía en marcha, no se la molesta.
  expect(await usar(app, c1, 'encargo_cerrar', alCerrar('La pistola'))).toContain('Encargo cerrado')
  await expect.poll(async () => (await encargos())[0]?.juntado, { timeout: 40_000 }).toBeTruthy()
  await win.waitForTimeout(2000)
  await expect(linea).toHaveCount(0)

  expect(await usar(app, c2, 'encargo_cerrar', alCerrar('La plaza'))).toContain('Encargo cerrado')
  await expect(linea).toHaveText('Iridium le contó a la IA: terminaron «Lo de armas» y «Lo de mapa»', {
    timeout: 60_000,
  })
  await expect(win.locator('.turno.usuario')).toHaveCount(0)
  await win.screenshot({ path: 'test-results/pa19-desperto.png' })
  await expect
    .poll(async () => (await leerJson('encargos.json')).despertares, { timeout: 20_000 })
    .toMatchObject([{ seguidos: 0 }])
  // Cuenta y termina; con todo contado, no vuelve a empezar.
  await expect(win.getByRole('button', { name: 'Detener' })).toHaveCount(0, { timeout: 60_000 })
  await win.waitForTimeout(3000)
  await expect(linea).toHaveCount(1)
  await expect(win.locator('.turno.ia').filter({ has: linea })).toHaveCount(0)
  await win.screenshot({ path: 'test-results/pa19-conto.png' })
})
