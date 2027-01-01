// T-173: lo descartado se ve en Git › Guardado aparte, con cuándo y sus archivos; Recuperar lo vuelve a poner como
// cambio sin commit y Borrar, con confirmación (el foco empieza en Cancelar), lo quita.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let base: string
let raiz: string
let datos: string
let abierta: ElectronApplication | null = null

const ficha = JSON.stringify({
  version: 1,
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
  icono: null,
  archivado: false,
  reemplazadoPor: null,
})
const ESTADO =
  '# Estado\n\n## Hito actual\n7 — Construcción — en curso\n\n## Próximo paso\nArmar la galería.\n'

const git = (cwd: string, ...args: string[]) =>
  execFileSync(
    'git',
    ['-c', 'core.autocrlf=false', '-c', 'user.name=Prueba', '-c', 'user.email=p@x', ...args],
    { cwd, encoding: 'utf8' },
  ).trim()

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-t173-'))
  raiz = join(base, 'PROYECTOS')
  datos = join(base, 'datos')
  const alfa = join(raiz, 'Alfa')
  await mkdir(join(alfa, 'docs'), { recursive: true })
  await writeFile(join(alfa, '.proyecto.json'), ficha)
  await writeFile(join(alfa, 'docs', 'estado.md'), ESTADO)
  git(alfa, 'init', '-q', '-b', 'master')
  git(alfa, 'add', '.')
  git(alfa, 'commit', '-q', '--no-gpg-sign', '-m', 'Primero')
  // Dos cambios sin commit: uno estorba (estado.md) y el otro se queda (notas.md).
  await writeFile(join(alfa, 'docs', 'estado.md'), `${ESTADO}Algo que salió mal.\n`)
  await writeFile(join(alfa, 'notas.md'), 'a medio escribir\n')
  await mkdir(datos, { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})

test.afterEach(async () => {
  await cerrarAbiertas()
  try {
    abierta?.process().kill()
  } catch {
    // Ya estaba cerrada.
  }
  abierta = null
  await rm(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('ver, recuperar y borrar lo guardado aparte', async () => {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_VSCODE: 'falso',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abierta = app
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })

  const alfa = join(raiz, 'Alfa')
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Git' })
    .click()
  const g = win.locator('[data-seccion="git"]:not([hidden])')
  const cambios = g.locator('.git-grupo', { has: win.locator('h3', { hasText: 'Cambios' }) })
  const guardado = g.getByRole('region', { name: 'Guardado aparte' })
  await expect(cambios.locator('.git-nodo')).toHaveText([/estado\.md/, /notas\.md/])
  // Sin nada guardado, el grupo no está.
  await expect(guardado).toHaveCount(0)

  const descartar = async (nombre: string, ruta: string) => {
    const fila = cambios.locator('.git-fila', { hasText: nombre })
    await fila.hover()
    await fila.getByRole('button', { name: `Descartar los cambios de ${ruta}` }).click()
    await win.getByRole('alertdialog').getByRole('button', { name: 'Descartar', exact: true }).click()
    await expect(win.getByRole('alertdialog')).toHaveCount(0)
  }
  await descartar('estado.md', 'docs/estado.md')
  await expect(g.locator('.git-aviso')).toContainText('Lo de antes quedó en Guardado aparte')
  await expect(guardado).toContainText('Descartaste estado.md')
  await expect(guardado.locator('h3')).toContainText('1')

  // Al abrirlo, qué archivos tiene.
  await guardado.locator('.git-guardado-fila', { hasText: 'Descartaste estado.md' }).click()
  await expect(guardado.locator('.git-guardado-archivos li')).toHaveText([/estado\.md\s*docs/])
  await win.screenshot({ path: 'test-results/t173-guardado.png' })

  // Recuperar: vuelve como cambio sin commit y sale de la lista.
  const item = guardado.locator('.git-fila', { hasText: 'Descartaste estado.md' })
  await item.hover()
  await item.getByRole('button', { name: 'Recuperar: Descartaste estado.md' }).click()
  await expect(g.locator('.git-aviso')).toContainText('Recuperado: estado.md volvió como cambios sin commit.')
  await expect(cambios.locator('.git-nodo')).toHaveText([/estado\.md/, /notas\.md/])
  await expect(guardado).toHaveCount(0)
  expect((await readFile(join(alfa, 'docs', 'estado.md'), 'utf8')).replace(/\r\n/g, '\n')).toBe(
    `${ESTADO}Algo que salió mal.\n`,
  )
  expect(git(alfa, 'stash', 'list')).toBe('')

  // Borrar pide confirmar: Cancelar (con el foco) no toca nada; Borrar lo quita.
  await descartar('notas.md', 'notas.md')
  const otro = guardado.locator('.git-fila', { hasText: 'Descartaste notas.md' })
  await otro.hover()
  await otro.getByRole('button', { name: 'Borrar: Descartaste notas.md' }).click()
  const cuadro = win.getByRole('alertdialog', { name: '¿Borrar lo guardado aparte?' })
  await expect(cuadro).toContainText('«Descartaste notas.md», con 1 archivo. Después no se puede recuperar.')
  await expect(cuadro.getByRole('button', { name: 'Cancelar' })).toBeFocused()
  await win.screenshot({ path: 'test-results/t173-borrar.png' })
  await win.keyboard.press('Escape')
  await expect(cuadro).toHaveCount(0)
  expect(git(alfa, 'stash', 'list')).toContain('descartado notas.md')
  await otro.hover()
  await otro.getByRole('button', { name: 'Borrar: Descartaste notas.md' }).click()
  await cuadro.getByRole('button', { name: 'Borrar', exact: true }).click()
  await expect(cuadro).toHaveCount(0)
  await expect(guardado).toHaveCount(0)
  expect(git(alfa, 'stash', 'list')).toBe('')
  await app.close()
})
