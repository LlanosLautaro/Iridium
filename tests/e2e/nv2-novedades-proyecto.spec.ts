// Las novedades de un proyecto (frente Novedades, NV-I2, D-251, D-253) con la app abierta: la sección Novedades
// debajo de Diseño, con el punto del acento mientras haya algo sin ver. Lo del avance solo (con el robot) y lo de la
// otra PC salen resaltados; lo de tu chat en esta PC entra visto. Un cambio se abre con su mensaje y Ver en Git. Al
// abrir la sección queda visto: la próxima vez, sin punto. Un proyecto sin git no tiene la sección.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { _electron as electron, expect, type Page, test } from '@playwright/test'

let raiz: string
let datos: string
let otra: string

const ENV_GIT = {
  GIT_AUTHOR_NAME: 'Prueba',
  GIT_AUTHOR_EMAIL: 'p@x',
  GIT_COMMITTER_NAME: 'Prueba',
  GIT_COMMITTER_EMAIL: 'p@x',
}
const git = (cwd: string, ...args: string[]) =>
  execFileSync('git', args, { cwd, encoding: 'utf8', env: { ...process.env, ...ENV_GIT } }).trim()
async function commitear(cwd: string, archivo: string, mensaje: string): Promise<string> {
  await mkdir(join(cwd, archivo, '..'), { recursive: true })
  await writeFile(join(cwd, archivo), mensaje)
  git(cwd, 'add', '-A')
  git(cwd, 'commit', '-q', '-m', mensaje)
  return git(cwd, 'rev-parse', 'HEAD')
}

async function abrir(enElInicio = true) {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  if (enElInicio) await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  return { app, win }
}

const botonNovedades = (win: Page) => win.locator('.actividad').getByRole('button', { name: /^Novedades/ })

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  otra = await mkdtemp(join(tmpdir(), 'iridium-e2e-otra-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  // Beta, sin git: sin la sección.
  await mkdir(join(raiz, 'Beta', 'docs'), { recursive: true })
  await writeFile(join(raiz, 'Beta', 'docs', 'estado.md'), '# Estado\n\n## Próximo paso\nSeguir.\n')
})

test.afterEach(async () => {
  for (const c of [raiz, datos, otra])
    await rm(c, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('lo del avance solo y lo de la otra PC, resaltado; al abrir queda visto', async () => {
  // Alfa con un remoto: la otra PC es otro clon del mismo remoto.
  const remoto = join(otra, 'remoto.git')
  const alfa = join(raiz, 'Alfa')
  const notebook = join(otra, 'notebook')
  git(otra, 'init', '-q', '--bare', '-b', 'main', remoto)
  git(otra, 'clone', '-q', remoto, notebook)
  const visto = await commitear(notebook, 'docs/estado.md', '# Estado\n\n## Próximo paso\nSeguir.\n')
  git(notebook, 'push', '-q', 'origin', 'main')
  git(raiz, 'clone', '-q', remoto, alfa)
  // Tu chat, acá; el avance solo, acá (anotado como suyo); la otra PC, por un avance rápido.
  await commitear(alfa, 'src/a.ts', 'Compartir: el botón de compartir.')
  const sola = await commitear(alfa, 'src/b.ts', 'Demo: la propuesta de la demo, con Q-12.')
  git(alfa, 'push', '-q', 'origin', 'main')
  git(notebook, 'pull', '-q', 'origin', 'main')
  await commitear(notebook, 'src/c.ts', 'OpenAI: Codex sin «/».')
  await commitear(notebook, 'docs/respuestas/Q-12.md', '# Q-12 — Respuesta')
  git(notebook, 'push', '-q', 'origin', 'main')
  git(alfa, 'fetch', '-q', 'origin')
  git(alfa, 'merge', '-q', '--ff-only', 'origin/main')
  const fecha = Number(git(alfa, 'log', '-1', '--format=%ct', visto)) * 1000
  await writeFile(
    join(datos, 'novedades-proyectos.json'),
    JSON.stringify({
      version: 1,
      proyectos: { [alfa.toLowerCase()]: { visto: { commit: visto, fecha }, sola: [sola] } },
    }),
  )

  let { app, win } = await abrir()
  // Beta (sin git) no tiene Novedades.
  await win.locator('.tarjeta', { hasText: 'Beta' }).click()
  await expect(win.locator('.actividad').getByRole('button', { name: 'Diseño' })).toBeVisible()
  await expect(botonNovedades(win)).toHaveCount(0)

  await win.getByRole('button', { name: 'Inicio' }).first().click()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await expect(botonNovedades(win)).toHaveAttribute('aria-label', 'Novedades, 2 sin ver')
  await expect(botonNovedades(win).locator('.punto.acento')).toBeVisible()
  await win.screenshot({ path: 'test-results/nv2-punto-barra.png' })

  await botonNovedades(win).click()
  const seccion = win.locator('.seccion-vista[data-seccion="novedades"]')
  await expect(seccion.locator('.cabecera h1')).toHaveText('Novedades2 sin ver')
  // Cuatro cambios (la respuesta no): el de la otra PC y el del avance solo, resaltados; el de tu chat, no.
  await expect(seccion.locator('.cambio')).toHaveCount(4)
  await expect(seccion.locator('.cambio.sin-ver')).toHaveCount(2)
  const deOtra = seccion.locator('.cambio', { hasText: 'Codex sin' })
  await expect(deOtra).toHaveClass(/sin-ver/)
  await expect(deOtra.locator('.meta')).toContainText('Otra PC')
  const delAvance = seccion.locator('.cambio', { hasText: 'La propuesta de la demo' })
  await expect(delAvance).toHaveClass(/sin-ver/)
  await expect(delAvance.locator('.meta')).toContainText('sola')
  await expect(delAvance.locator('.meta .ic')).toBeVisible()
  await expect(delAvance.locator('.frente')).toHaveText('Demo')
  await expect(seccion.locator('.cambio', { hasText: 'El botón de compartir' })).not.toHaveClass(/sin-ver/)
  await expect(seccion.locator('.bloque-titulo').first()).toHaveText('Hoy')
  // Mientras se mira, el punto de la barra se va, pero la lista sigue resaltada.
  await expect(botonNovedades(win).locator('.punto')).toHaveCount(0)

  // Se abre con el mensaje entero, la pregunta como enlace y Ver en Git.
  await delAvance.click()
  const cuerpo = seccion.locator('.cuerpo-cambio')
  await expect(cuerpo).toContainText('la propuesta de la demo')
  await expect(cuerpo.getByRole('button', { name: 'Ver en Git' })).toBeVisible()
  await win.screenshot({ path: 'test-results/nv2-novedades.png' })
  await cuerpo.getByRole('button', { name: 'Ver en Git' }).click()
  await expect(win.locator('.seccion-vista[data-seccion="git"]')).toBeVisible()

  // La próxima vez, todo visto.
  await app.close()
  // Vuelve a abrir en Alfa, donde se dejó.
  ;({ app, win } = await abrir(false))
  await expect(botonNovedades(win)).toHaveAttribute('aria-label', 'Novedades')
  await botonNovedades(win).click()
  await expect(win.locator('.seccion-vista[data-seccion="novedades"] .cambio.sin-ver')).toHaveCount(0)
  await app.close()
})
