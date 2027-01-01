// T-433 con la app abierta y el motor falso (R-251, D-470): en la PC que publica la Biblioteca no sale «Hay una versión
// nueva» y la carpeta queda como está; en otra, sale como siempre. Bibliotecas de prueba y un GitHub de mentira.
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { armarPublicada, textoDeFicha } from '../../src/main/core/biblioteca-publicar'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import { GithubDeMentira } from '../github-de-mentira'

const FOTOS = 'test-results/t433'
let base: string
let carpeta: string
let semilla: string
let github: GithubDeMentira
const abiertas: ElectronApplication[] = []

const huella = (t: string) => createHash('sha256').update(t).digest('hex').slice(0, 32)
const entrada = (titulo: string, cuerpo: string) =>
  `# ${titulo}\n\n**Resumen:** una entrada de prueba. Todos.\n**Clase:** guía\n**Para:** app, herramienta, juego\n**Se aplica:** al probar.\n**Fuente:** propia (D-1)\n**Revisada:** 2026-12-02\n\n${cuerpo}\n\n## Dónde buscar más\n- Algo: https://ejemplo.com\n`
const VIENTO = 'juegos/zz-viento.md'
const LLUVIA = 'juegos/zz-lluvia.md'
const NIEVE = 'juegos/zz-nieve.md'
const UNA = {
  [VIENTO]: entrada('Viento', 'Todo sigue al mismo viento.'),
  [LLUVIA]: entrada('Lluvia', 'Moja lo que está a la vista.'),
}
const MIA = entrada('Viento', 'Todo sigue al mismo viento, también el humo.')
const DE_LA_APP = { ...UNA, [VIENTO]: entrada('Viento', 'Cada cosa con su viento.') }

async function sembrar(archivos: Record<string, string>, publicada: string) {
  await rm(semilla, { recursive: true, force: true })
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(dirname(join(semilla, ruta)), { recursive: true })
    await writeFile(join(semilla, ruta), texto)
  }
  const huellas = Object.fromEntries(Object.entries(archivos).map(([r, t]) => [r, huella(t)]))
  await writeFile(
    join(semilla, 'biblioteca.json'),
    JSON.stringify({ formato: 1, publicada, archivos: huellas }),
  )
}

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-t433-'))
  carpeta = join(base, 'PROYECTOS', '.iridium', 'Biblioteca')
  semilla = join(base, 'semilla')
  github = await new GithubDeMentira().abrir()
  for (const c of ['datos', '.claude', 'release', 'PROYECTOS/Alfa'])
    await mkdir(join(base, c), { recursive: true })
  await writeFile(
    join(base, 'PROYECTOS', 'Alfa', '.proyecto.json'),
    JSON.stringify({ version: 1, estado: 'en-desarrollo' }),
  )
  await writeFile(
    join(base, 'datos', 'config.json'),
    JSON.stringify({ version: 1, raiz: join(base, 'PROYECTOS') }),
  )
  await sembrar(UNA, '2026-12-20T10:00:00.000Z')
})
test.afterEach(async () => {
  await cerrarAbiertas()
  abiertas.length = 0
  await github.cerrar()
  await rm(base, { recursive: true, force: true, maxRetries: 5 })
})
async function cerrar() {
  for (const app of abiertas.splice(0)) await app.close().catch(() => {})
}

/** Abre Iridium en su sección Biblioteca; `publica`: es la PC donde se arma. */
async function abrir(publica: boolean): Promise<Page> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: join(base, 'datos'),
    IRIDIUM_CLAUDE: join(base, '.claude'),
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_SEMILLA: semilla,
    IRIDIUM_BIBLIOTECA_GITHUB: github.base,
    IRIDIUM_RELEASE: join(base, 'release'),
  } as Record<string, string>
  for (const v of ['ELECTRON_RUN_AS_NODE', 'IRIDIUM_BIBLIOTECA']) delete env[v]
  if (!publica) delete env.IRIDIUM_RELEASE
  const app = await electron.launch({ args: ['.'], env })
  abiertas.push(app)
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  await win.keyboard.press('Control+4')
  await expect(win.locator('.bi-fila').first()).toBeVisible()
  return win
}
const leer = (ruta: string) => readFile(join(carpeta, ruta), 'utf8')
const guardada = (ruta: string, texto: string) => leer(`.iridium/versiones/${ruta}/${huella(texto)}.md`)

/** Ni en la lista, ni en Cambios, ni al abrir la entrada. */
async function sinCartel(win: Page, foto: string) {
  await expect(win.getByRole('button', { name: 'Publicar', exact: true })).toBeVisible()
  await expect(win.locator('.bi-vista')).not.toContainText(/versión nueva/i)
  await win.screenshot({ path: `${FOTOS}/${foto}-lista.png` })
  await win.locator('.bi-fila', { hasText: 'Viento' }).click()
  await expect(win.locator('.bi-texto')).toContainText('también el humo')
  await expect(win.getByRole('tab', { name: 'Versión nueva' })).toHaveCount(0)
  await expect(win.locator('.bi-vista')).not.toContainText(/versión nueva/i)
  await win.screenshot({ path: `${FOTOS}/${foto}-entrada.png` })
  await win.keyboard.press('Escape')
  expect(await leer(VIENTO)).toBe(MIA)
}

test('en la PC que publica, nunca sale: ni con otra app, ni al reabrir, ni con otra publicada', async () => {
  test.setTimeout(180_000)
  await abrir(true)
  await cerrar()
  await writeFile(join(carpeta, VIENTO), MIA)
  await sembrar(
    { ...DE_LA_APP, [LLUVIA]: entrada('Lluvia', 'Otra lluvia.'), [NIEVE]: entrada('Nieve', 'Se junta.') },
    '2026-12-21T10:00:00.000Z',
  )
  let win = await abrir(true)
  // Lo que nunca estuvo entra; lo que ya estaba no se toca.
  await expect(win.locator('.bi-fila', { hasText: 'Nieve' })).toBeVisible()
  await sinCartel(win, '1-otra-app')
  expect(await leer(LLUVIA)).toBe(UNA[LLUVIA])
  await cerrar()
  win = await abrir(true)
  await sinCartel(win, '2-reabierta')

  // Llega otra publicada con la app abierta.
  await cerrar()
  const p = armarPublicada(
    new Map(Object.entries({ ...DE_LA_APP, 'juegos/zz-niebla.md': entrada('Niebla', 'Tapa lo lejano.') })),
    '2026-12-22T10:00:00.000Z',
  )
  github.poner('biblioteca.zip', p.zip)
  github.poner('biblioteca.json', textoDeFicha(p.ficha))
  win = await abrir(true)
  await expect(win.locator('.bi-fila', { hasText: 'Niebla' })).toBeVisible({ timeout: 15_000 })
  await sinCartel(win, '3-otra-publicada')

  // Sin la carpeta, se rehace con lo último publicado.
  await cerrar()
  await rm(carpeta, { recursive: true })
  win = await abrir(true)
  await expect(win.locator('.bi-fila', { hasText: 'Niebla' })).toBeVisible()
  expect(await leer(VIENTO)).toBe(DE_LA_APP[VIENTO])
})

test('en otra PC sale como siempre; en la que publica, la que esperaba deja de esperar y queda guardada', async () => {
  test.setTimeout(120_000)
  await abrir(false)
  await cerrar()
  await writeFile(join(carpeta, VIENTO), MIA)
  await sembrar(DE_LA_APP, '2026-12-21T10:00:00.000Z')
  let win = await abrir(false)
  await expect(win.getByRole('region', { name: 'Cambios' })).toContainText('Hay una versión nueva')
  await expect(win.locator('.bi-fila', { hasText: 'Viento' })).toContainText('versión nueva')
  await win.screenshot({ path: `${FOTOS}/4-otra-pc-lista.png` })
  await win.getByRole('button', { name: /^Elegir/ }).click()
  for (const b of ['Quedarme con la mía', 'Usar la nueva', 'Pedir que las junte'])
    await expect(win.getByRole('button', { name: b })).toBeVisible()
  await win.screenshot({ path: `${FOTOS}/5-otra-pc-elegir.png` })
  await cerrar()

  win = await abrir(true)
  await sinCartel(win, '6-ya-no-espera')
  await expect(leer(`.iridium/nuevas/${VIENTO}`)).rejects.toThrow()
  expect(await guardada(VIENTO, DE_LA_APP[VIENTO] ?? '')).toBe(DE_LA_APP[VIENTO])
})
