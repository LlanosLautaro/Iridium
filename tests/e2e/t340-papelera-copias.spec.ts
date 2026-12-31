// La papelera de las copias (T-340) con la app abierta y un repositorio de verdad: un modelo que git ignora, hecho en
// la copia de un frente, se ve en Git al terminarla, y sus archivos están enteros.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, test } from '@playwright/test'
import type { ApiIridium } from '../../src/compartido/puente'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string
let app: ElectronApplication | null = null
const alfa = () => join(raiz, 'Alfa')
const git = (...args: string[]) => execFileSync('git', args, { cwd: alfa(), windowsHide: true }).toString()

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  const archivos: Record<string, string> = {
    '.gitignore': 'node_modules/\n*.fbx\n',
    '.proyecto.json': JSON.stringify({ version: 1, estado: 'en-desarrollo', icono: null }),
    'docs/README.md': '# Docs\n\n**Framework:** 2026-12-03\n',
    'docs/estado.md':
      '# Estado del proyecto\n\n## Hito actual\n10 — Operación — en curso\n\n## Módulos\n| Frente | Tipo | Paso | Estado |\n|---|---|---|---|\n| Armas (`modulos/armas/estado.md`) | sección | 7. Construcción | en curso |\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir con las armas.\n',
    'docs/trabajo.md': '# Trabajo\n',
    'docs/decisiones.md': '# Decisiones\n',
    'docs/modulos/armas/estado.md':
      '# Estado del módulo: Armas\n\n**Última actualización:** 2026-12-03\n**Toca:** `src/armas/`\n\n## Ruta\n- [ ] El rifle (mediano)\n\n## Próximo paso\nEl rifle.\n',
  }
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(join(alfa(), ruta, '..'), { recursive: true })
    await writeFile(join(alfa(), ruta), texto)
  }
  git('init', '-q', '-b', 'master')
  git('config', 'user.name', 'Prueba')
  git('config', 'user.email', 'prueba@ejemplo.com')
  git('add', '.')
  git('commit', '-q', '--no-gpg-sign', '-m', 'Primero')
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await app?.close().catch(() => {})
  app = null
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('terminar una copia con un modelo ignorado lo deja en la papelera, y Git lo dice', async () => {
  test.setTimeout(120_000)
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_VSCODE: 'falso',
    // Una papelera de 100 bytes: se llena con un archivo.
    IRIDIUM_TOPE_PAPELERA: '100',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  const nav = win.getByRole('navigation', { name: 'Secciones del proyecto' })
  await nav.getByRole('button', { name: 'Frentes' }).click()
  const r = await win.evaluate(
    (ruta) => (window as unknown as { iridium: ApiIridium }).iridium.empezarParalelo(ruta, 'armas'),
    alfa(),
  )
  if (r.tipo !== 'ok') throw new Error(r.mensaje)
  await win.locator('.cab-frente').getByRole('button', { name: 'Ver en paralelo' }).click()
  const chat = win.getByRole('complementary', { name: 'Conversación' })
  await expect(chat.getByRole('button', { name: 'Continuar' })).toBeEnabled({ timeout: 60_000 })
  await mkdir(join(r.carpeta, 'arte'), { recursive: true })
  await writeFile(join(r.carpeta, 'arte/rifle.fbx'), 'un modelo')
  await mkdir(join(r.carpeta, 'node_modules/x'), { recursive: true })
  await writeFile(join(r.carpeta, 'node_modules/x/index.js'), 'x')

  const pestanas = chat.getByRole('tablist', { name: 'Con quién hablas' })
  await pestanas.getByRole('tab', { name: /^Armas, / }).click({ button: 'right' })
  await win.getByRole('menuitem', { name: 'Terminar en paralelo' }).click()
  const cuadro = win.getByRole('alertdialog')
  await expect(cuadro).toContainText('van un mes a la papelera')
  await cuadro.screenshot({ path: 'test-results/t340-cuadro.png' })
  // Llena con lo de otro proyecto, de esta semana: no se borra, dice por qué y ofrece abrirla.
  const otra = join(datos, 'papelera', 'beta-000000')
  await mkdir(join(otra, 'mapa-1'), { recursive: true })
  await writeFile(
    join(otra, 'mapa-1.json'),
    JSON.stringify({
      id: 'mapa-1',
      proyecto: join(raiz, 'Beta'),
      frente: 'mapa',
      cuando: Date.now() - 1000,
      vence: Date.now() + 1e9,
      archivos: 1,
      bytes: 100,
      nombres: ['a.fbx'],
    }),
  )
  await writeFile(join(otra, 'mapa-1', 'a.fbx'), 'm'.repeat(100))
  await cuadro.getByRole('button', { name: 'Terminar en paralelo' }).click()
  await expect(cuadro.getByRole('alert')).toContainText('La papelera está llena')
  await cuadro.getByRole('button', { name: 'Abrir la papelera' }).click()
  await expect(cuadro.getByRole('alert')).toContainText('La papelera está llena')
  await cuadro.screenshot({ path: 'test-results/t340-llena.png' })
  expect(existsSync(join(r.carpeta, 'arte/rifle.fbx'))).toBe(true)
  await rm(otra, { recursive: true })
  await cuadro.getByRole('button', { name: 'Terminar en paralelo' }).click()
  await expect(pestanas).toHaveCount(0, { timeout: 30_000 })
  expect(existsSync(r.carpeta)).toBe(false)

  await nav.getByRole('button', { name: /^Git/ }).click()
  const zona = win.locator('.git-paralelo')
  await expect(zona).toContainText('En la papelera, de Armas: rifle.fbx · 9 bytes · hasta el')
  await zona.screenshot({ path: 'test-results/t340-git.png' })
  await win.screenshot({ path: 'test-results/t340-ventana.png' })
  await zona.getByRole('button', { name: 'Abrir lo de Armas en la papelera' }).click()
  await expect(zona.getByRole('alert')).toHaveCount(0)

  const [proyecto = ''] = await readdir(join(datos, 'papelera'))
  const [id = ''] = await readdir(join(datos, 'papelera', proyecto))
  expect(await readFile(join(datos, 'papelera', proyecto, id, 'arte/rifle.fbx'), 'utf8')).toBe('un modelo')
  expect(existsSync(join(datos, 'papelera', proyecto, id, 'node_modules'))).toBe(false)
})
