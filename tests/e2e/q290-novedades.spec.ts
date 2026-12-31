// Las novedades de Iridium (Q-290, D-192; desde NV-I1, D-251 y D-253) con la app abierta: ya no hay aviso flotante.
// Con algo sin ver, el punto del acento va en el ⚙ y en la pestaña Acerca de, que muestra lo que trajo cada versión
// abierta en esta PC con lo no visto resaltado; al salir de Acerca de queda visto. La primera vez en una PC, nada.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string

async function abrir() {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_NOVEDADES: 'si',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  return { app, win }
}

/** Los commits que lleva la app armada (`out/`, los que cambian algo fuera de `docs/`), del más nuevo al más viejo. */
const commits = () =>
  execFileSync('git', ['log', '-5', '--format=%h%x1f%ct%x1f%B%x1e', '--', '.', ':(exclude)docs'], {
    encoding: 'utf8',
  })
    .split('\x1e')
    .map((r) => r.trim().split('\x1f'))
    .filter((c) => c.length === 3)

const botonAjustes = (win: Page) => win.locator('.actividad .boton-ajustes')

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await mkdir(join(raiz, 'Alfa', 'docs'), { recursive: true })
  await writeFile(join(raiz, 'Alfa', 'docs', 'estado.md'), '# Estado\n\n## Próximo paso\nSeguir.\n')
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('lo nuevo va en Acerca de con el punto en Ajustes; al salir queda visto', async () => {
  const [, , , [visto = '', fecha = '0'] = []] = commits()
  await writeFile(
    join(datos, 'novedades.json'),
    JSON.stringify({ version: 1, commit: visto, fecha: Number(fecha) * 1000 }),
  )
  let { app, win } = await abrir()
  // Ni el aviso flotante de antes ni ningún otro.
  await expect(win.getByRole('status', { name: 'Lo nuevo de Iridium' })).toHaveCount(0)
  await expect(botonAjustes(win).locator('.punto.acento')).toBeVisible()
  await expect(botonAjustes(win)).toHaveAttribute('aria-label', 'Ajustes, novedades de Iridium sin ver')
  await win.screenshot({ path: 'test-results/nv1-punto-ajustes.png' })

  // El ⚙ con algo sin ver abre directo en Acerca de.
  await botonAjustes(win).click()
  const ventana = win.getByRole('dialog', { name: 'Acerca de' })
  await expect(ventana.getByRole('button', { name: 'Acerca de' }).locator('.punto.acento')).toBeVisible()
  const novedades = ventana.getByRole('region', { name: 'Novedades de Iridium' })
  await expect(novedades.locator('.bloque-titulo')).toHaveText('Novedades 3 sin ver')
  // La versión de ahora, abierta, con los tres commits posteriores al visto resaltados, el más nuevo primero.
  const version = novedades.locator('.version').first()
  await expect(version.locator('.cab-version')).toHaveAttribute('aria-expanded', 'true')
  await expect(version.locator('.cab-version b')).toHaveText(/^\d+\.\d+\.\d+$/)
  await expect(version.locator('.cambio.sin-ver')).toHaveCount(3)
  const [primero] = commits()
  await expect(version.locator('.cambio').first()).toHaveAttribute('title', primero?.[2]?.trim() ?? '')
  await win.screenshot({ path: 'test-results/nv1-acerca-de.png' })

  // Plegar y desplegar la versión.
  await version.locator('.cab-version').click()
  await expect(version.locator('.cambio')).toHaveCount(0)
  await version.locator('.cab-version').click()
  await expect(version.locator('.cambio.sin-ver')).toHaveCount(3)

  // Al salir (otra pestaña), queda visto: el punto se va y al volver nada sale resaltado.
  await ventana.getByRole('button', { name: 'Perfil' }).click()
  await expect(botonAjustes(win).locator('.punto')).toHaveCount(0)
  await expect
    .poll(async () => JSON.parse(await readFile(join(datos, 'novedades.json'), 'utf8')).commit)
    .toBe(primero?.[0])
  await win.getByRole('dialog').getByRole('button', { name: 'Acerca de' }).click()
  await expect(novedades.locator('.cambio.sin-ver')).toHaveCount(0)
  await expect(novedades.locator('.bloque-titulo')).toHaveText('Novedades')
  await app.close()

  ;({ app, win } = await abrir())
  await win.waitForTimeout(1000)
  await expect(botonAjustes(win).locator('.punto')).toHaveCount(0)
  await app.close()
})

test('la primera vez en una PC no hay nada sin ver y queda anotada', async () => {
  const { app, win } = await abrir()
  await win.waitForTimeout(1000)
  await expect(botonAjustes(win).locator('.punto')).toHaveCount(0)
  const guardado = JSON.parse(await readFile(join(datos, 'novedades.json'), 'utf8'))
  expect(guardado.commit).toBe(commits()[0]?.[0])
  expect(guardado.version).toBe(2)
  expect(guardado.versiones).toHaveLength(1)
  await app.close()
})
