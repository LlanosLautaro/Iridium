// T-435 (E-181), con la app abierta: una idea anotada queda sola en git con su nota y sin lo ajeno; al cerrar Iridium no
// se pierde lo que faltaba guardar, y al volver a abrirlo se guarda.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, type Page, test } from '@playwright/test'

let base: string
let alfa: string
let datos: string
// Con su proceso desde que se abre: a una app ya cerrada no se le puede pedir.
const abiertas: { app: ElectronApplication; proceso: ReturnType<ElectronApplication['process']> }[] = []

const git = (...args: string[]) => execFileSync('git', ['-C', alfa, ...args], { encoding: 'utf8' }).trim()

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abiertas.push({ app, proceso: app.process() })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-t435-'))
  alfa = join(base, 'PROYECTOS', 'Alfa')
  datos = join(base, 'datos')
  await mkdir(join(alfa, 'docs'), { recursive: true })
  await mkdir(datos)
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz: join(base, 'PROYECTOS') }))
  await writeFile(join(alfa, 'docs/README.md'), '# Docs\n\n**Framework:** 2026-11-16\n')
  await writeFile(
    join(alfa, 'docs/estado.md'),
    '# Estado\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n',
  )
  await writeFile(
    join(alfa, 'docs/trabajo.md'),
    '# Trabajo\n\n## T-1 — Un sonido al terminar\nEstado: nueva · Idea: IA · Fecha: 2026-11-07\n',
  )
  git('init', '-q', '-b', 'dev')
  git('config', 'user.name', 'Prueba')
  git('config', 'user.email', 'p@x')
  git('config', 'core.autocrlf', 'false')
  git('add', '-A')
  git('commit', '-qm', 'Primero')
})

test.afterEach(async () => {
  // Por las buenas y, si en unos segundos no cierra, cortando su proceso con todo lo que abrió.
  for (const { app, proceso } of abiertas.splice(0)) {
    if (proceso.exitCode !== null || proceso.signalCode !== null) continue
    const cerro = await Promise.race([
      app.close().then(() => true),
      new Promise<boolean>((r) => setTimeout(() => r(false), 8_000)),
    ])
    if (cerro) continue
    try {
      execFileSync('taskkill', ['/PID', String(proceso.pid), '/T', '/F'], { stdio: 'ignore' })
    } catch {
      // Ya estaba cerrada.
    }
  }
  await rm(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('una idea queda sola en git, también si Iridium se cierra antes', async () => {
  test.setTimeout(150_000)
  const { app, win } = await abrir()
  await writeFile(join(alfa, 'notas.md'), 'a medio escribir\n')
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Ideas' })
    .click()
  const campo = win
    .locator('[data-seccion="ideas"]')
    .getByRole('textbox', { name: 'Anotar una idea o un enlace' })
  await campo.fill('Atajos para los filtros\nCon el teclado')
  await campo.press('Enter')
  await expect
    .poll(() => git('log', '-1', '--format=%s'), { timeout: 50_000, intervals: [1000] })
    .toBe('Ideas: T-2')
  expect(git('show', '--name-only', '--format=', 'HEAD').split('\n')).toEqual([
    'docs/ideas/T-2.md',
    'docs/trabajo.md',
  ])
  expect(git('status', '--porcelain')).toBe('?? notas.md')

  // Con lo de otro en el mismo archivo y otro programa usando git, no se puede; se cierra Iridium sin guardarlo.
  const trabajo = join(alfa, 'docs/trabajo.md')
  const candado = join(alfa, '.git/index.lock')
  await writeFile(trabajo, `${await readFile(trabajo, 'utf8')}\n## T-8 — De otro\nEstado: pendiente\n`)
  await writeFile(candado, '')
  await campo.fill('Otra idea')
  await campo.press('Enter')
  await expect.poll(() => readFile(trabajo, 'utf8')).toContain('T-9 — Otra idea')
  await app.close()
  expect(git('log', '-1', '--format=%s')).toBe('Ideas: T-2')
  expect(await readFile(join(datos, 'ideas-por-guardar.json'), 'utf8')).toContain('T-9')
  await rm(candado)

  await abrir()
  await expect
    .poll(() => git('log', '-1', '--format=%s'), { timeout: 60_000, intervals: [1000] })
    .toBe('Ideas: T-9')
  // Lo del otro sigue suelto y no entró.
  expect(git('show', 'HEAD:docs/trabajo.md')).not.toContain('T-8')
  expect(git('status', '--porcelain')).toBe('M docs/trabajo.md\n?? notas.md')
})
