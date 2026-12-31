// PA-I20 con la app abierta y el motor falso (En paralelo, parte 7, etapa 4; T-339): al despertar al chat del proyecto,
// Iridium sigue en su conversación, la resume o abre otra según lo que cueste.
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

/** Le escribes, deja un encargo, el encargo termina e Iridium despierta al chat. */
async function despertarlo(mas: Record<string, string>) {
  const { app, win } = await abrir(mas)
  const alfa = join(raiz, 'Alfa')
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  await (await menu(win, 'Alfa')).click()
  await expect(win.getByText(/Alfa trabaja por encargos/)).toBeVisible()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win.evaluate(
    (r) =>
      (
        globalThis as unknown as { iridium: { seguir(ruta: string, p: { texto: string }): Promise<void> } }
      ).iridium.seguir(r, { texto: 'Haz la pistola' }),
    alfa,
  )
  await expect(win.locator('.turno.usuario')).toHaveCount(1)
  await expect(win.getByText('Listo: dejé el estado al día.')).toBeVisible({ timeout: 30_000 })
  await expect(win.getByRole('button', { name: 'Detener' })).toHaveCount(0, { timeout: 20_000 })
  await win.waitForTimeout(1500)
  await usar(app, alfa, 'encargo', {
    frente: 'armas',
    titulo: 'La pistola',
    lograr: 'Que ande',
    comprobar: 'Abrirlo',
    cambia: ['src/armas'],
    tamano: 'chico',
  })
  const encargo = async () =>
    (await leerJson('encargos.json')).encargos[0] as { estado: string; copia: string }
  await expect.poll(async () => (await encargo()).estado, { timeout: 40_000 }).toBe('trabajando')
  expect(await usar(app, (await encargo()).copia, 'encargo_cerrar', alCerrar('Quedó'))).toContain(
    'Encargo cerrado',
  )
  await expect(win.locator('.linea-aviso', { hasText: 'Iridium le contó a la IA' })).toHaveCount(1, {
    timeout: 60_000,
  })
  await expect(win.getByText('Listo: dejé el estado al día.')).toHaveCount(2, { timeout: 60_000 })
  // Terminó de verdad: si no, al cerrar la app pregunta y la prueba se cuelga.
  await expect(win.getByRole('button', { name: 'Detener' })).toHaveCount(0, { timeout: 20_000 })
  await win.waitForTimeout(1000)
  // Lo que le escribiste antes sigue a la vista, y nada interno aparece como tuyo.
  await expect(win.locator('.turno.usuario')).toHaveCount(1)
  const deAlfa = Object.values(
    (await leerJson('sesiones.json')).conversaciones as Record<string, { ruta: string }>,
  ).filter((x) => x.ruta === alfa).length
  return { win, deAlfa }
}

test('vencida y pesada: sigue en una conversación nueva y se ve una línea que lo dice', async () => {
  test.setTimeout(150_000)
  const { win, deAlfa } = await despertarlo({
    IRIDIUM_FALSO_CONTEXTO: '150000',
    IRIDIUM_FALSO_CACHE_MS: '1000',
  })
  await expect(win.locator('.linea-aviso.nueva')).toContainText('la IA sigue en una conversación nueva con ')
  expect(deAlfa).toBe(2)
  await win.screenshot({ path: 'test-results/pa20-nueva.png' })
})

test('viva y muy pesada: la resume y sigue en la misma', async () => {
  test.setTimeout(150_000)
  const { win, deAlfa } = await despertarlo({ IRIDIUM_FALSO_CONTEXTO: '250000' })
  await expect(win.locator('.linea-aviso.resumida')).toHaveCount(1)
  await expect(win.locator('.linea-aviso.nueva')).toHaveCount(0)
  await expect(win.getByText('/compact')).toHaveCount(0)
  expect(deAlfa).toBe(1)
  await win.screenshot({ path: 'test-results/pa20-resumida.png' })
})
