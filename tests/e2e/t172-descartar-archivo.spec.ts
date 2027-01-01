// T-172: en Git › Cambios, al pasar el mouse por un archivo aparece Descartar; con confirmación (el foco empieza en
// Cancelar), ese archivo vuelve al último commit y los demás cambios quedan como estaban.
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
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-t172-'))
  raiz = join(base, 'PROYECTOS')
  datos = join(base, 'datos')
  const alfa = join(raiz, 'Alfa')
  await mkdir(join(alfa, 'docs'), { recursive: true })
  await writeFile(join(alfa, '.proyecto.json'), ficha)
  await writeFile(join(alfa, 'docs', 'estado.md'), ESTADO)
  git(alfa, 'init', '-q', '-b', 'master')
  // En el repo y no solo en `git()` (T-221): Iridium corre git con lo de la PC; con core.autocrlf=true el descartado
  // volvía con CRLF y esta prueba, sin conversión, a veces lo veía modificado al volver a comparar el contenido.
  git(alfa, 'config', 'core.autocrlf', 'false')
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

test('descartar un archivo lo vuelve al último commit y deja los demás', async () => {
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
  await expect(cambios.locator('.git-nodo')).toHaveText([/estado\.md/, /notas\.md/])

  // Al pasar el mouse por la fila aparece el botón.
  const fila = cambios.locator('.git-fila', { hasText: 'estado.md' })
  const boton = fila.getByRole('button', { name: 'Descartar los cambios de docs/estado.md' })
  await expect(boton).toHaveCSS('opacity', '0')
  await fila.hover()
  await expect(boton).toHaveCSS('opacity', '1')
  await win.screenshot({ path: 'test-results/t172-boton.png' })

  // Cancelar no toca nada; el foco empieza ahí (Enter no descarta).
  await boton.click()
  const cuadro = win.getByRole('alertdialog', { name: '¿Descartar los cambios de estado.md?' })
  await expect(cuadro).toContainText(
    'Vuelve a como está en el último commit. Los demás archivos no se tocan.',
  )
  await expect(cuadro.getByRole('button', { name: 'Cancelar' })).toBeFocused()
  await win.screenshot({ path: 'test-results/t172-confirmar.png' })
  await win.keyboard.press('Escape')
  await expect(cuadro).toHaveCount(0)
  expect(git(alfa, 'status', '--porcelain')).toBe('M docs/estado.md\n?? notas.md')

  await fila.hover()
  await boton.click()
  await cuadro.getByRole('button', { name: 'Descartar', exact: true }).click()
  await expect(cuadro).toHaveCount(0)
  await expect(g.locator('.git-aviso')).toContainText('estado.md volvió a como está en el último commit')
  await expect(cambios.locator('.git-nodo')).toHaveText([/notas\.md/])
  expect((await readFile(join(alfa, 'docs', 'estado.md'), 'utf8')).replace(/\r\n/g, '\n')).toBe(ESTADO)
  expect(git(alfa, 'status', '--porcelain')).toBe('?? notas.md')
  expect(git(alfa, 'stash', 'list')).toContain('Iridium: descartado docs/estado.md')
  await win.screenshot({ path: 'test-results/t172-descartado.png' })
  await app.close()
})
