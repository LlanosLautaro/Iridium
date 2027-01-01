// I-5: Git del proyecto (H-16), con un repositorio de verdad en una carpeta temporal y el motor falso. Para mirar:
// la rama, lo sin guardar, el historial, los archivos de un commit y su antes y después al abrir uno. Lo que cambia el
// repositorio: crearlo y publicarlo en GitHub (D-081, acá con el GitHub falso), y Commit y subir y Sincronizar (D-159).
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Locator, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string

async function escribir(ruta: string, texto: string) {
  await mkdir(join(raiz, ruta, '..'), { recursive: true })
  await writeFile(join(raiz, ruta), texto)
}

const git = (proyecto: string, ...args: string[]) =>
  execFileSync(
    'git',
    ['-c', 'core.autocrlf=false', '-c', 'user.name=Lautaro', '-c', 'user.email=l@x', ...args],
    { cwd: join(raiz, proyecto), encoding: 'utf8' },
  )

const ficha = JSON.stringify({
  version: 1,
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
  icono: null,
  archivado: false,
  reemplazadoPor: null,
})

const ESTADO = `# Estado

## Hito actual
7 — Construcción — I-2 (galería), en curso

## Próximo paso
Terminar I-2.
`

async function abrir(mas: Record<string, string> = {}): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    ...mas,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_GITHUB: 'falso',
    IRIDIUM_VSCODE: 'falso',
    GIT_AUTHOR_NAME: 'Lautaro',
    GIT_AUTHOR_EMAIL: 'l@x',
    GIT_COMMITTER_NAME: 'Lautaro',
    GIT_COMMITTER_EMAIL: 'l@x',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

async function irAGit(win: Page, proyecto: string) {
  await win.locator('.tarjeta', { hasText: proyecto }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Git' })
    .click()
  return win.locator('[data-seccion="git"]:not([hidden])')
}

/** El historial arranca plegado (R-94): lo abre. */
async function abrirHistorial(g: Locator) {
  await g.locator('.git-grupo', { hasText: 'Historial' }).locator('h3 button').click()
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await escribir('Alfa/.proyecto.json', ficha)
  await escribir('Alfa/docs/estado.md', ESTADO)
  await escribir('Alfa/src/galeria.ts', 'export const columnas = 3\nexport const margen = 8\n')
  git('Alfa', 'init', '-q', '-b', 'master')
  git('Alfa', 'add', '.')
  git('Alfa', 'commit', '-q', '--no-gpg-sign', '-m', 'I-1: importar fotos')
  await escribir(
    'Alfa/src/galeria.ts',
    'export const columnas = 4\nexport const margen = 8\nexport const gap = 12\n',
  )
  await escribir(
    'Alfa/docs/decisiones.md',
    '# Decisiones\n\n## D-12 — Grilla de cuatro columnas\nSe lee mejor.\n',
  )
  git('Alfa', 'add', '.')
  git(
    'Alfa',
    'commit',
    '-q',
    '--no-gpg-sign',
    '-m',
    'I-2: la galería en cuatro columnas (D-12)',
    '-m',
    'Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>',
  )
  // Lo que la IA dejó sin guardar.
  await escribir('Alfa/docs/estado.md', ESTADO.replace('Terminar I-2.', 'Probar I-2 con el usuario.'))
  await escribir('Alfa/src/etiquetas.ts', 'export const etiquetas: string[] = []\n')
  await escribir('Beta/.proyecto.json', ficha)
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('Git: la rama, lo sin guardar, el historial y el antes y después de un archivo (H-16)', async () => {
  const { app, win } = await abrir()
  const g = await irAGit(win, 'Alfa')

  // La rama, que está solo en la PC, y las secciones Cambios e Historial (Q-75, como VS Code).
  await expect(g.locator('.git-rama')).toContainText('master')
  await expect(g.locator('.git-remoto')).toContainText('Solo en esta PC')
  const seccion = (t: string) => g.locator('.git-grupo', { has: win.locator('h3', { hasText: t }) })
  await expect(seccion('Cambios').locator('h3')).toContainText('2')
  await expect(seccion('Cambios').locator('.git-nodo')).toHaveText([
    /estado\.md\s*docs\s*M/,
    /etiquetas\.ts\s*src\s*A/,
  ])
  // El historial, plegado y al pie del panel (R-94).
  const historial = seccion('Historial')
  await expect(historial.locator('h3 button')).toHaveAttribute('aria-expanded', 'false')
  await expect(historial.locator('h3')).toContainText('2')
  const panel = await g.locator('.git-panel').boundingBox()
  const pie = await historial.boundingBox()
  expect(
    Math.abs((panel?.y ?? 0) + (panel?.height ?? 0) - ((pie?.y ?? 0) + (pie?.height ?? 0))),
  ).toBeLessThan(2)
  await win.screenshot({ path: 'test-results/r94-historial-plegado.png' })
  const commits = g.locator('.git-panel .git-commit')
  await expect(commits).toHaveCount(0)
  await abrirHistorial(g)
  await expect(commits).toHaveCount(2)
  await expect(commits.nth(0)).toContainText('I-2: la galería en cuatro columnas (D-12)')
  await expect(commits.nth(0)).toHaveAttribute('title', /2 archivos/)
  await expect(commits.nth(0)).not.toContainText('sin subir')
  await expect(commits.nth(1)).toContainText('I-1: importar fotos')
  // De entrada, el visor está cerrado: los archivos están a la izquierda (R-95, R-97).
  await expect(g.locator('.git-detalle')).toHaveCount(0)
  await expect(g.locator('.git-dif')).toHaveCount(0)

  // Un archivo elegido en el panel muestra su antes y después a la derecha.
  await seccion('Cambios').locator('.git-nodo', { hasText: 'estado.md' }).click()
  await expect(g.locator('.git-detalle h3')).toHaveText('estado.md')
  await expect(g.locator('.git-detalle .git-meta')).toContainText('Sin guardar')
  await expect(g.locator('.git-dif .quitada')).toContainText('Terminar I-2.')
  await expect(g.locator('.git-dif .agregada')).toContainText('Probar I-2 con el usuario.')
  await expect(g.locator('.git-dif .quitada .signo')).toHaveText('−')
  await expect(g.locator('.git-dif .agregada .signo')).toHaveText('+')
  await seccion('Cambios').locator('.git-nodo', { hasText: 'etiquetas.ts' }).click()
  await expect(g.locator('.git-detalle h3')).toHaveText('etiquetas.ts')
  await expect(g.locator('.git-dif .agregada')).toHaveCount(1)
  await expect(seccion('Cambios').locator('.git-nodo.elegido')).toContainText('etiquetas.ts')
  await win.screenshot({ path: 'test-results/i5-sin-guardar.png' })

  // Las secciones se pliegan y se despliegan.
  await seccion('Cambios').locator('h3 button').click()
  await expect(seccion('Cambios').locator('.git-nodo')).toHaveCount(0)
  await expect(seccion('Cambios').locator('h3 button')).toHaveAttribute('aria-expanded', 'false')
  await seccion('Cambios').locator('h3 button').click()
  await expect(seccion('Cambios').locator('.git-nodo')).toHaveCount(2)

  // Un commit se abre en el Historial con sus archivos (R-95); uno elegido, su antes y después a la derecha.
  await commits.nth(0).click()
  await expect(commits.nth(0)).toHaveAttribute('aria-expanded', 'true')
  const delCommit = historial.locator('.git-commit-archivos .git-nodo')
  await expect(delCommit).toHaveCount(2)
  await delCommit.filter({ hasText: 'galeria.ts' }).click()
  await expect(g.locator('.git-detalle h3')).toHaveText('galeria.ts')
  await expect(g.locator('.git-detalle .git-meta')).toContainText('I-2: la galería en cuatro columnas (D-12)')
  await expect(g.locator('.git-detalle .git-numeros')).toContainText('+2')
  await expect(g.locator('.git-detalle .git-numeros')).toContainText('−1')
  await expect(g.locator('.git-dif .quitada')).toHaveText(/export const columnas = 3/)
  await expect(g.locator('.git-dif .agregada').first()).toContainText('export const columnas = 4')
  await win.screenshot({ path: 'test-results/i5-commit.png' })

  // El archivo sin guardar elegido que pasa a un commit cierra el visor (R-97).
  await seccion('Cambios').locator('.git-nodo', { hasText: 'estado.md' }).click()
  await expect(g.locator('.git-detalle h3')).toHaveText('estado.md')

  // Nada deshace ni descarta: lo que cambia el repositorio es Publicar en GitHub (D-081) y Commit (D-159).
  const botones = await g.locator('button').allTextContents()
  for (const b of botones) expect(b).not.toMatch(/revertir|descartar|deshacer|push|pull/i)
  await expect(g.locator('.git-mensaje').getByRole('button')).toHaveText('Commit')

  // Un commit nuevo hecho afuera (la IA guardando) aparece solo, sin salir de la sección.
  git('Alfa', 'add', '.')
  git('Alfa', 'commit', '-q', '--no-gpg-sign', '-m', 'I-2: estado al día')
  await expect(commits.first()).toContainText('I-2: estado al día', { timeout: 10_000 })
  await expect(seccion('Cambios').locator('h3')).toContainText('0')
  await expect(seccion('Cambios')).toContainText('Nada sin guardar: todo está en commits.')
  await expect(g.locator('.git-detalle')).toHaveCount(0)
  await win.screenshot({ path: 'test-results/r97-visor-cerrado.png' })
  await app.close()
})

test('Archivos: las letras de Git en el árbol y Abrir en VS Code (DI-I3, tanda 12)', async () => {
  const { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Archivos' })
    .click()
  const a = win.locator('[data-seccion="archivos"]')
  const arbol = a.getByRole('navigation', { name: 'Archivos de Alfa' })
  await expect(arbol.locator('.bloque-titulo')).toHaveText('Alfa')
  await expect(a.locator('.recuadro.vacio')).toContainText('Elige un archivo del árbol')
  await arbol.getByRole('button', { name: 'src' }).click()
  await expect(arbol.getByRole('button', { name: 'src' })).toHaveAttribute('aria-expanded', 'true')
  // Lo nuevo con A en verde, lo modificado con M; lo guardado, sin letra.
  await expect(arbol.getByRole('button', { name: /etiquetas\.ts/ }).locator('.marca')).toHaveText('A')
  await expect(arbol.getByRole('button', { name: /galeria\.ts/ }).locator('.marca')).toHaveCount(0)
  const verde = await arbol
    .getByRole('button', { name: /etiquetas\.ts/ })
    .locator('.marca')
    .evaluate((m) => getComputedStyle(m).color)
  expect(verde).toBe('rgb(115, 201, 145)')
  await arbol.getByRole('button', { name: 'docs' }).click()
  await expect(arbol.getByRole('button', { name: /estado\.md/ }).locator('.marca')).toHaveText('M')
  await expect(arbol.getByRole('button', { name: /estado\.md/ })).toHaveAttribute('title', /Modificado/)

  // Elegido: la ruta en la cabecera (con cuántas líneas al pasar el mouse) y Abrir en VS Code, sin error.
  await arbol.getByRole('button', { name: /etiquetas\.ts/ }).click()
  await expect(a.locator('.archivos-ruta')).toHaveText('src/etiquetas.ts')
  await expect(a.locator('.archivos-ruta')).toHaveAttribute('title', '1 línea · TypeScript · solo lectura')
  await expect(arbol.getByRole('button', { name: /etiquetas\.ts/ })).toHaveClass(/elegido/)
  await a.getByRole('button', { name: 'Abrir en VS Code' }).click()
  await expect(a.locator('.recuadro.error')).toHaveCount(0)
  await win.screenshot({ path: 'test-results/di3-t12-archivos.png' })
  await app.close()
})

test('Git: un repositorio en GitHub lo dice y marca los commits sin subir (Q-75)', async () => {
  // Un «GitHub» de mentira: un repositorio en otra carpeta, con la dirección cambiada a la de GitHub después de subir.
  const nube = await mkdtemp(join(tmpdir(), 'iridium-e2e-nube-'))
  try {
    execFileSync('git', ['init', '-q', '--bare', nube])
    git('Alfa', 'remote', 'add', 'origin', nube)
    git('Alfa', 'push', '-q', '-u', 'origin', 'master')
    git('Alfa', 'remote', 'set-url', 'origin', 'https://github.com/LlanosLautaro/Alfa.git')
    git('Alfa', 'add', '.')
    git('Alfa', 'commit', '-q', '--no-gpg-sign', '-m', 'I-2: estado al día')
    const { app, win } = await abrir()
    const g = await irAGit(win, 'Alfa')
    await expect(g.locator('.git-remoto')).toContainText('En GitHub · LlanosLautaro/Alfa')
    await expect(g.locator('.git-remoto')).toContainText('1 commit sin subir')
    await expect(g.locator('.git-remoto a')).toHaveAttribute('href', 'https://github.com/LlanosLautaro/Alfa')
    await abrirHistorial(g)
    const commits = g.locator('.git-panel .git-commit')
    await expect(commits.nth(0)).toContainText('sin subir')
    await expect(commits.nth(1)).not.toContainText('sin subir')
    await win.screenshot({ path: 'test-results/i5-github.png' })
    await app.close()
  } finally {
    await rm(nube, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  }
})

test('Git: un proyecto sin repositorio lo dice', async () => {
  const { app, win } = await abrir()
  const g = await irAGit(win, 'Beta')
  await expect(g).toContainText('Este proyecto no usa git')
  await win.screenshot({ path: 'test-results/i5-sin-git.png' })
  await app.close()
})

test('Git: crear el repositorio y publicarlo en GitHub (D-081)', async () => {
  await escribir('Beta/src/main.ts', 'export const x = 1\n')
  await escribir('Beta/.env', 'CLAVE=secreta\n')
  const { app, win } = await abrir()
  const g = await irAGit(win, 'Beta')
  await g.getByRole('button', { name: 'Inicializar repositorio' }).click()
  await abrirHistorial(g)
  await expect(g.locator('.git-panel .git-commit').first()).toContainText('Primer commit')
  await expect(g.locator('.git-aviso')).toContainText('.env')
  await expect(g.locator('.git-remoto')).toContainText('Solo en esta PC')
  await win.screenshot({ path: 'test-results/d081-inicializado.png' })

  await g.getByRole('button', { name: 'Publicar en GitHub' }).click()
  const d = win.getByRole('dialog', { name: 'Publicar en GitHub' })
  await expect(d).toContainText('Con la cuenta prueba')
  await expect(d.getByRole('textbox', { name: 'Nombre' })).toHaveValue('Beta')
  await expect(d.getByRole('radio', { name: /Privado/ })).toBeChecked()
  await win.screenshot({ path: 'test-results/d081-publicar.png' })
  // Un nombre con espacios no se puede publicar.
  await d.getByRole('textbox', { name: 'Nombre' }).fill('mi beta')
  await expect(d.getByRole('button', { name: 'Publicar' })).toBeDisabled()
  await d.getByRole('textbox', { name: 'Nombre' }).fill('Beta')
  await d.getByRole('radio', { name: /Público/ }).check()
  await d.getByRole('button', { name: 'Publicar' }).click()
  await expect(d).toBeHidden()
  await expect(g.locator('.git-remoto')).toContainText('En GitHub · prueba/Beta')
  // Al día no se dice (R-96).
  await expect(g.locator('.git-remoto')).not.toContainText('Al día')
  await win.screenshot({ path: 'test-results/d081-publicado.png' })
  await app.close()
})

test('Git: trae solo lo de la otra PC al entrar, y Commit y subir (D-159)', async () => {
  // El remoto es un repositorio en otra carpeta; «la otra PC», un clon que sube un commit antes de abrir Iridium.
  const nube = await mkdtemp(join(tmpdir(), 'iridium-e2e-nube-'))
  const otra = await mkdtemp(join(tmpdir(), 'iridium-e2e-otra-'))
  const enOtra = (...args: string[]) =>
    execFileSync('git', ['-c', 'user.name=Otra', '-c', 'user.email=o@x', ...args], {
      cwd: otra,
      encoding: 'utf8',
    })
  try {
    execFileSync('git', ['init', '-q', '--bare', '-b', 'master', nube])
    git('Alfa', 'remote', 'add', 'origin', nube)
    git('Alfa', 'push', '-q', '-u', 'origin', 'master')
    execFileSync('git', ['clone', '-q', nube, otra])
    await writeFile(join(otra, 'docs', 'trabajo.md'), '# Trabajo\n')
    enOtra('add', '.')
    enOtra('commit', '-q', '--no-gpg-sign', '-m', 'Desde la otra PC')
    enOtra('push', '-q')

    const { app, win } = await abrir()
    const g = await irAGit(win, 'Alfa')
    await abrirHistorial(g)
    // Al entrar al proyecto lo trajo solo, sin tocar lo que estaba sin guardar.
    await expect(g.locator('.git-panel .git-commit').first()).toContainText('Desde la otra PC')
    await expect(g.locator('.git-remoto')).toContainText('Trajo 1 commit')
    await expect(g.locator('.git-panel .git-nodo')).toHaveCount(2)

    const caja = g.locator('.git-mensaje')
    await expect(caja.getByRole('textbox', { name: 'Mensaje del commit' })).toHaveAttribute(
      'placeholder',
      'Cambios en estado.md y etiquetas.ts',
    )
    await win.screenshot({ path: 'test-results/d159-commit.png' })
    await caja.getByRole('button', { name: 'Commit y subir' }).click()
    await expect(g.locator('.git-aviso')).toContainText('Commit hecho. Sincronizado: subió 1 commit.')
    await expect(g.locator('.git-panel .git-commit').first()).toContainText(
      'Cambios en estado.md y etiquetas.ts',
    )
    // Sin cambios, el cuadro del mensaje se va y queda el botón grande, Sincronizar (T-152).
    await expect(g.getByRole('textbox', { name: 'Mensaje del commit' })).toHaveCount(0)
    await expect(g.locator('.git-remoto')).not.toContainText('Al día')
    expect(
      execFileSync('git', ['log', '-1', '--format=%s', 'master'], { cwd: nube, encoding: 'utf8' }).trim(),
    ).toBe('Cambios en estado.md y etiquetas.ts')

    // Sincronizar, ya al día: no hay aviso, alcanza con «Revisado recién» (R-96).
    await g.getByRole('button', { name: /^Sincronizar/ }).click()
    await expect(g.getByRole('button', { name: /^Sincronizar/ })).toBeEnabled()
    await expect(g.locator('.git-aviso')).toHaveCount(0)
    await expect(g.locator('.git-remoto')).toContainText('Revisado recién')
    await win.screenshot({ path: 'test-results/d159-subido.png' })
    await app.close()
  } finally {
    await rm(nube, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
    await rm(otra, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  }
})

test('Git como VS Code: el botón grande es Commit o Sincronizar ↑, y la pestaña cuenta y gira (T-152)', async () => {
  const nube = await mkdtemp(join(tmpdir(), 'iridium-e2e-nube-'))
  try {
    execFileSync('git', ['init', '-q', '--bare', '-b', 'master', nube])
    git('Alfa', 'remote', 'add', 'origin', nube)
    git('Alfa', 'push', '-q', '-u', 'origin', 'master')
    // Traer tarda 3 s: se llega a ver la pestaña girando mientras Iridium mira GitHub al entrar.
    const { app, win } = await abrir({ IRIDIUM_TRAER_MS: '3000' })
    const g = await irAGit(win, 'Alfa')
    const pestana = win.getByRole('navigation', { name: 'Secciones del proyecto' }).getByRole('button', {
      name: /^Git/,
    })
    await expect(pestana.locator('.gira-act')).toBeVisible()
    await expect(pestana).toHaveAccessibleName('Git, 2 cambios sin guardar')
    await expect(pestana.locator('.cifra-act')).toHaveText('2')
    await expect(pestana.locator('.gira-act')).toHaveCount(0, { timeout: 15_000 })

    // Con cambios: el mensaje y el botón grande, Commit y subir, con Sincronizar chico al lado.
    const caja = g.locator('.git-mensaje')
    await expect(caja.locator('.git-boton-grande')).toHaveText('Commit y subir')
    await expect(caja.locator('.git-boton-grande')).toHaveClass(/principal/)
    await expect(caja.getByRole('button', { name: 'Sincronizar' })).toBeVisible()
    await expect(g.locator('.git-grupo', { hasText: 'Cambios' }).locator('.cuenta')).toHaveText('2')
    await win.screenshot({ path: 'test-results/t152-commit.png' })

    // La IA hace su commit y no lo sube: el botón grande pasa a Sincronizar ↑1, en el acento, y la pestaña sin número.
    git('Alfa', 'add', '.')
    git('Alfa', 'commit', '-q', '--no-gpg-sign', '-m', 'I-2: lo de la IA')
    const grande = g.locator('.git-mensaje .git-boton-grande')
    await expect(grande).toHaveText('Sincronizar ↑1', { timeout: 15_000 })
    await expect(grande).toHaveClass(/principal/)
    await expect(g.getByRole('textbox', { name: 'Mensaje del commit' })).toHaveCount(0)
    await expect(pestana.locator('.cifra-act')).toHaveCount(0, { timeout: 15_000 })
    await expect(pestana).toHaveAttribute('title', /para sincronizar: ↑1/)
    await win.screenshot({ path: 'test-results/t152-sincronizar.png' })

    // Sincronizar lo sube: queda Sincronizar a secas, sin el acento.
    await grande.click()
    await expect(grande).toHaveText('Sincronizar')
    await expect(grande).not.toHaveClass(/principal/)
    expect(
      execFileSync('git', ['log', '-1', '--format=%s', 'master'], { cwd: nube, encoding: 'utf8' }).trim(),
    ).toBe('I-2: lo de la IA')
    await win.screenshot({ path: 'test-results/t152-al-dia.png' })
    await app.close()
  } finally {
    await rm(nube, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  }
})

test('Git se sincroniza solo: Ajustes › Git, el commit sube solo y si chocan la pestaña lo avisa (T-153)', async () => {
  const nube = await mkdtemp(join(tmpdir(), 'iridium-e2e-nube-'))
  const otra = await mkdtemp(join(tmpdir(), 'iridium-e2e-otra-'))
  const enLaNube = () =>
    execFileSync('git', ['log', '-1', '--format=%s', 'master'], { cwd: nube, encoding: 'utf8' }).trim()
  try {
    execFileSync('git', ['init', '-q', '--bare', '-b', 'master', nube])
    git('Alfa', 'remote', 'add', 'origin', nube)
    git('Alfa', 'push', '-q', '-u', 'origin', 'master')
    const { app, win } = await abrir()
    await irAGit(win, 'Alfa')
    const pestana = win.getByRole('navigation', { name: 'Secciones del proyecto' }).getByRole('button', {
      name: /^Git/,
    })
    await expect(pestana.locator('.gira-act')).toHaveCount(0, { timeout: 15_000 })

    // La IA hace su commit: con la sincronización prendida (lo de entrada) sube sola. Acá se la apaga y se la
    // vuelve a prender, que la hace mirar ya, en lugar de esperar el fin de un turno.
    git('Alfa', 'add', '.')
    git('Alfa', 'commit', '-q', '--no-gpg-sign', '-m', 'I-3: lo de esta PC')
    await win
      .getByRole('navigation', { name: 'Secciones del proyecto' })
      .getByRole('button', { name: 'Ajustes' })
      .click()
    await win.getByRole('dialog').getByRole('button', { name: 'Git' }).click()
    const dialogo = win.getByRole('dialog', { name: 'Git' })
    const fila = dialogo.locator('.sincronia-proyecto', { hasText: 'Alfa' })
    const interruptor = fila.getByRole('switch', { name: 'Alfa' })
    await expect(interruptor).toBeChecked()
    await expect(dialogo.locator('.sincronia-proyecto', { hasText: 'Beta' })).toHaveCount(0)
    await interruptor.uncheck()
    await expect(fila).toContainText('Apagada')
    await expect(fila).toContainText('juntar y subir, con Sincronizar')
    await win.screenshot({ path: 'test-results/t153-apagada.png' })
    // `mirarYa` no repite lo mirado hace menos de 5 s, y al proyecto recién se entró.
    await win.waitForTimeout(5_500)
    await interruptor.check()
    await expect.poll(enLaNube, { timeout: 15_000 }).toBe('I-3: lo de esta PC')
    await expect(fila).toContainText('Subió 1 commit recién', { timeout: 20_000 })
    await win.screenshot({ path: 'test-results/t153-ajustes.png' })

    // La otra PC y esta cambiaron la misma línea: no se toca nada y la pestaña Git lo avisa en naranja.
    execFileSync('git', ['clone', '-q', nube, otra])
    const enOtra = (...args: string[]) =>
      execFileSync('git', ['-c', 'user.name=Otra', '-c', 'user.email=o@x', ...args], {
        cwd: otra,
        encoding: 'utf8',
      })
    await writeFile(join(otra, 'src', 'galeria.ts'), 'export const columnas = 5\n')
    enOtra('commit', '-q', '-am', 'Desde la otra PC')
    enOtra('push', '-q')
    await escribir('Alfa/src/galeria.ts', 'export const columnas = 6\n')
    git('Alfa', 'commit', '-q', '--no-gpg-sign', '-am', 'I-4: seis columnas')
    const antes = git('Alfa', 'rev-parse', 'HEAD')
    // `mirarYa` no repite lo mirado hace menos de 5 s.
    await win.waitForTimeout(5_500)
    await interruptor.uncheck()
    await interruptor.check()
    await expect(fila.locator('.ambar')).toContainText('mismas líneas', { timeout: 20_000 })
    expect(git('Alfa', 'rev-parse', 'HEAD')).toBe(antes)
    expect(enLaNube()).toBe('Desde la otra PC')
    await win.screenshot({ path: 'test-results/t153-choca-ajustes.png' })
    await win.keyboard.press('Escape')
    await expect(pestana.locator('.punto.ambar')).toBeVisible({ timeout: 15_000 })
    await expect(pestana).toHaveAttribute('title', /mismas líneas/)
    await win.screenshot({ path: 'test-results/t153-choca.png' })
    await app.close()
  } finally {
    await rm(nube, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
    await rm(otra, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  }
})

test('Git: Quedarme con lo de la nube descarta lo de esta PC, con confirmación y respaldo (T-171)', async () => {
  const nube = await mkdtemp(join(tmpdir(), 'iridium-e2e-nube-'))
  const otra = await mkdtemp(join(tmpdir(), 'iridium-e2e-otra-'))
  try {
    execFileSync('git', ['init', '-q', '--bare', '-b', 'master', nube])
    git('Alfa', 'remote', 'add', 'origin', nube)
    git('Alfa', 'push', '-q', '-u', 'origin', 'master')
    // La otra PC y esta cambiaron la misma línea; esta además tiene cambios sin guardar (los del beforeEach).
    execFileSync('git', ['clone', '-q', nube, otra])
    await writeFile(join(otra, 'src', 'galeria.ts'), 'export const columnas = 5\n')
    execFileSync(
      'git',
      ['-c', 'user.name=Otra', '-c', 'user.email=o@x', 'commit', '-q', '-am', 'Desde la otra PC'],
      {
        cwd: otra,
      },
    )
    execFileSync('git', ['push', '-q'], { cwd: otra })
    await escribir('Alfa/src/galeria.ts', 'export const columnas = 6\n')
    git('Alfa', 'commit', '-q', '--no-gpg-sign', '-m', 'I-4: seis columnas', '--', 'src/galeria.ts')

    const { app, win } = await abrir()
    const g = await irAGit(win, 'Alfa')
    const boton = g.getByRole('button', { name: 'Quedarme con lo de la nube' })
    await expect(g.locator('.git-remoto')).toContainText('mismas líneas', { timeout: 20_000 })
    await expect(boton).toBeEnabled()
    await win.screenshot({ path: 'test-results/t171-boton.png' })

    // Cancelar no toca nada.
    await boton.click()
    const cuadro = win.getByRole('alertdialog', { name: '¿Quedarte con lo de la nube?' })
    await expect(cuadro).toContainText('1 commit sin subir y 2 archivos cambiados sin commit')
    await expect(cuadro.getByRole('button', { name: 'Cancelar' })).toBeFocused()
    await win.screenshot({ path: 'test-results/t171-confirmar.png' })
    await cuadro.getByRole('button', { name: 'Cancelar' }).click()
    await expect(cuadro).toHaveCount(0)
    expect(git('Alfa', 'log', '-1', '--format=%s').trim()).toBe('I-4: seis columnas')

    await boton.click()
    await win.getByRole('alertdialog').getByRole('button', { name: 'Descartar lo de esta PC' }).click()
    await expect(g.locator('.git-aviso')).toContainText('Quedó igual que el remoto (trajo 1 commit).')
    await expect(g.locator('.git-aviso')).toContainText('quedaron en Guardado aparte')
    await expect(boton).toHaveCount(0)
    await expect(g.locator('.git-nada').first()).toContainText('Nada sin guardar')
    expect(git('Alfa', 'rev-parse', 'HEAD')).toBe(
      execFileSync('git', ['rev-parse', 'master'], { cwd: nube, encoding: 'utf8' }),
    )
    expect(git('Alfa', 'stash', 'list')).toContain('Iridium: respaldo')
    // T-173: lo de esta PC se ve en Guardado aparte.
    await expect(g.getByRole('region', { name: 'Guardado aparte' })).toContainText(
      'Antes de quedarte con lo de la nube',
    )
    await win.screenshot({ path: 'test-results/t171-listo.png' })
    await app.close()
  } finally {
    await rm(nube, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
    await rm(otra, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  }
})

test('Git: Elegir archivo por archivo deja en cada uno el de esta PC o el de la nube, y sube (T-174)', async () => {
  const nube = await mkdtemp(join(tmpdir(), 'iridium-e2e-nube-'))
  const otra = await mkdtemp(join(tmpdir(), 'iridium-e2e-otra-'))
  try {
    execFileSync('git', ['init', '-q', '--bare', '-b', 'master', nube])
    git('Alfa', 'remote', 'add', 'origin', nube)
    git('Alfa', 'push', '-q', '-u', 'origin', 'master')
    // La otra PC cambió la galería y el estado; esta, la galería en un commit y el estado sin commit (el beforeEach).
    execFileSync('git', ['clone', '-q', nube, otra])
    await writeFile(join(otra, 'src', 'galeria.ts'), 'export const columnas = 5\n')
    await writeFile(join(otra, 'docs', 'estado.md'), 'El estado de la otra PC\n')
    execFileSync(
      'git',
      ['-c', 'user.name=Otra', '-c', 'user.email=o@x', 'commit', '-q', '-am', 'Desde la otra PC'],
      { cwd: otra },
    )
    execFileSync('git', ['push', '-q'], { cwd: otra })
    await escribir('Alfa/src/galeria.ts', 'export const columnas = 6\n')
    git('Alfa', 'commit', '-q', '--no-gpg-sign', '-m', 'I-4: seis columnas', '--', 'src/galeria.ts')

    const { app, win } = await abrir()
    const g = await irAGit(win, 'Alfa')
    await expect(g.locator('.git-remoto')).toContainText('mismas líneas', { timeout: 20_000 })
    const boton = g.getByRole('button', { name: 'Elegir archivo por archivo' })
    await expect(boton).toBeEnabled()
    await win.screenshot({ path: 'test-results/t174-boton.png' })

    await boton.click()
    const cuadro = win.getByRole('dialog', { name: 'Elegir archivo por archivo' })
    const galeria = cuadro.getByRole('group', { name: /galeria\.ts/ })
    const estado = cuadro.getByRole('group', { name: /estado\.md/ })
    await expect(galeria).toBeVisible({ timeout: 20_000 })
    await expect(cuadro.getByRole('group')).toHaveCount(2)
    await expect(galeria).toContainText('«I-4: seis columnas»')
    await expect(galeria).toContainText('«Desde la otra PC»')
    await expect(estado).toContainText('Cambiado acá, sin commit')
    await expect(cuadro).toContainText('Tus 2 cambios sin commit entran en un commit')
    const juntar = cuadro.getByRole('button', { name: 'Juntar y subir' })
    await expect(juntar).toBeDisabled()
    await expect(cuadro.getByRole('button', { name: 'Cancelar' })).toBeFocused()
    await galeria.getByRole('radio', { name: /El de esta PC/ }).check()
    await expect(juntar).toBeDisabled()
    await estado.getByRole('radio', { name: /El de la nube/ }).check()
    await expect(juntar).toBeEnabled()
    await win.screenshot({ path: 'test-results/t174-elegir.png' })

    await juntar.click()
    await expect(cuadro).toHaveCount(0, { timeout: 20_000 })
    await expect(g.locator('.git-aviso')).toContainText(
      'Juntado: 1 archivo con lo de esta PC y 1 archivo con lo de la nube. Subido.',
    )
    await expect(boton).toHaveCount(0)
    const enLaNube = (archivo: string) =>
      execFileSync('git', ['show', `master:${archivo}`], { cwd: nube, encoding: 'utf8' }).replace(
        /\r\n/g,
        '\n',
      )
    expect(enLaNube('src/galeria.ts')).toBe('export const columnas = 6\n')
    expect(enLaNube('docs/estado.md')).toBe('El estado de la otra PC\n')
    // Lo que no chocaba (el archivo nuevo sin commit) también se juntó y subió.
    expect(enLaNube('src/etiquetas.ts')).toContain('etiquetas')
    expect(git('Alfa', 'rev-parse', 'HEAD')).toBe(
      execFileSync('git', ['rev-parse', 'master'], { cwd: nube, encoding: 'utf8' }),
    )
    await win.screenshot({ path: 'test-results/t174-listo.png' })
    await app.close()
  } finally {
    await rm(nube, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
    await rm(otra, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  }
})
