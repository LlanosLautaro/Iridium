// En paralelo, parte 3, la ventana (T-157, PA-I5, PA-6 a PA-9) con la app abierta, el motor falso y un repositorio de
// verdad: en Frentes, Ver en paralelo (empezar a mano se quitó, R-159; acá la copia se empieza por el puente), las pestañas del chat con el Director y
// el frente (PA-23), Ver en paralelo, Terminar en paralelo y la copia
// borrada a mano con Quitar.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Locator, type Page, test } from '@playwright/test'
import type { ApiIridium } from '../../src/compartido/puente'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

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

## Progreso de hitos
| # | Hito | Estado | Documento |
|---|---|---|---|
| 10 | Operación | en curso | \`10-operacion.md\` |

## Módulos
| Frente | Tipo | Paso | Estado |
|---|---|---|---|
| Galería (\`modulos/galeria/estado.md\`) | sección | 7. Construcción | en curso |
| Avisos (\`modulos/avisos/estado.md\`) | sección | 7. Construcción | en curso |
| Notas (\`modulos/notas/estado.md\`) | sección | 7. Construcción | en curso |

## Preguntas abiertas
(ninguna)

## Próximo paso
Seguir con la Galería.
`

const modulo = (nombre: string, fecha: string, toca: string | null) =>
  [
    `# Estado del módulo: ${nombre}`,
    '',
    `**Última actualización:** ${fecha}`,
    ...(toca === null ? [] : [`**Toca:** ${toca}`]),
    '',
    '## Ruta',
    '- [ ] Lo que sigue (mediano)',
    '',
    '## Próximo paso',
    'Lo que sigue.',
    '',
  ].join('\n')

const git = (...args: string[]) =>
  execFileSync('git', args, {
    cwd: join(raiz, 'Alfa'),
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: 'Prueba',
      GIT_AUTHOR_EMAIL: 'prueba@ejemplo.com',
      GIT_COMMITTER_NAME: 'Prueba',
      GIT_COMMITTER_EMAIL: 'prueba@ejemplo.com',
    },
  }).toString()

async function abrir(extra: Record<string, string> = {}): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    ...extra,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abiertas.push(app)
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  const archivos: Record<string, string> = {
    '.proyecto.json': ficha,
    'docs/README.md': '# Docs\n\n**Framework:** 2026-12-03\n',
    'docs/estado.md': ESTADO,
    'docs/trabajo.md': '# Trabajo\n',
    'docs/decisiones.md': '# Decisiones\n',
    'docs/10-operacion.md': '# Operación\n',
    'docs/modulos/galeria/estado.md': modulo('Galería', '2026-12-03', '`src/galeria/` · `src/core/`'),
    'docs/modulos/avisos/estado.md': modulo('Avisos', '2026-12-02', '`src/avisos/` · `src/core/`'),
    'docs/modulos/notas/estado.md': modulo('Notas', '2026-12-01', null),
    'src/galeria/index.ts': 'export {}\n',
  }
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(join(raiz, 'Alfa', ruta, '..'), { recursive: true })
    await writeFile(join(raiz, 'Alfa', ruta), texto)
  }
  git('init', '-q', '-b', 'master')
  git('add', '.')
  git('commit', '-q', '--no-gpg-sign', '-m', 'Primero')
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await Promise.all(abiertas.map((a) => a.close().catch(() => {})))
  abiertas = []
  // La copia es un worktree del repositorio: se borra con él.
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

const galeriaDe = (pestanas: Locator) => pestanas.getByRole('tab', { name: /^Galería, / })
const directorDe = (pestanas: Locator) => pestanas.getByRole('tab', { name: /^Director, / })

async function irAFrentes(win: Page) {
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Frentes' })
    .click()
  return win.locator('[data-seccion="mapa"]')
}

/**
 * Empieza Galería en paralelo como lo hace el avance solo (el botón a mano se quitó, R-159) y abre su conversación con
 * Ver en paralelo, desde la cabecera del frente.
 */
async function galeriaEnParalelo(win: Page, cab: ReturnType<Page['locator']>) {
  const r = await win.evaluate(
    (ruta) => (window as unknown as { iridium: ApiIridium }).iridium.empezarParalelo(ruta, 'galeria'),
    join(raiz, 'Alfa'),
  )
  expect(r.tipo).toBe('ok')
  await cab.getByRole('button', { name: 'Ver en paralelo' }).click()
}

test('un frente en paralelo: empezar, ir y volver entre conversaciones y terminar (PA-6, PA-7, PA-9)', async () => {
  const { win } = await abrir()
  const tablero = await irAFrentes(win)
  const columna = tablero.getByRole('tablist', { name: 'Frentes' })
  const cab = tablero.locator('.frente-mapa .cab-frente')
  const chat = win.getByRole('complementary', { name: 'Conversación' })
  const pestanas = chat.getByRole('tablist', { name: 'Con quién hablas' })

  // Sin frentes en paralelo, las pestañas no están.
  await expect(tablero.locator('.frente-mapa h2')).toHaveText('Galería')
  await expect(pestanas).toHaveCount(0)
  // Empezar a mano no se ofrece (R-159): lo hace el avance solo.
  await expect(cab.getByRole('button', { name: 'Trabajar en paralelo' })).toHaveCount(0)
  await expect(cab.getByRole('button', { name: 'Ver en paralelo' })).toHaveCount(0)

  // Galería en paralelo: la copia y su conversación a la derecha, con la IA del frente trabajando.
  await galeriaEnParalelo(win, cab)
  await expect(galeriaDe(pestanas)).toHaveAttribute('aria-selected', 'true', { timeout: 20_000 })
  await expect(chat.getByRole('textbox', { name: 'Mensaje para la IA' })).toHaveAttribute(
    'placeholder',
    /^(Escribe a Galería…|Suma algo)/,
  )
  await expect(chat.locator('.hilo')).toContainText(
    'En paralelo: sigue con el Próximo paso del frente galeria',
    {
      timeout: 20_000,
    },
  )
  await expect(cab.getByRole('button', { name: 'Ver en paralelo' })).toBeVisible()
  // La sesión de la copia no suma una pestaña arriba: es del mismo proyecto.
  await expect(win.getByRole('tablist', { name: 'Proyectos abiertos' }).getByRole('tab')).toHaveCount(1)
  await tablero.screenshot({ path: 'test-results/pa5-frentes.png' })

  // La copia, fuera del proyecto, con su rama; el proyecto sigue en la suya.
  const copias = JSON.parse(await readFile(join(datos, 'copias.json'), 'utf8')) as {
    copias: { carpeta: string; frente: string }[]
  }
  const carpeta = copias.copias[0]?.carpeta ?? ''
  expect(existsSync(carpeta)).toBe(true)
  expect(git('branch', '--show-current').trim()).toBe('master')

  // Avisos no trabaja en paralelo: no tiene Ver en paralelo.
  await columna.getByRole('tab', { name: 'Avisos', exact: true }).click()
  await expect(cab.getByRole('button', { name: 'Ver en paralelo' })).toHaveCount(0)

  // Las pestañas: el Director y el frente; se va y se vuelve sin cortar nada.
  await expect(pestanas.locator('.nombre-pestana')).toHaveText(['Director', 'Galería'])
  await win.screenshot({ path: 'test-results/pa5-pestanas.png' })
  await directorDe(pestanas).click()
  await expect(directorDe(pestanas)).toHaveAttribute('aria-selected', 'true')
  // Con las pestañas arriba, el título se ve y Nueva y Continuar siguen a la derecha (R-171).
  const cabecera = chat.locator('.cab-conv')
  const caja = await cabecera.boundingBox()
  const continuar = await cabecera.getByRole('button', { name: 'Continuar' }).boundingBox()
  await expect(chat.locator('.nombre-conv b')).toBeVisible()
  expect((caja?.x ?? 0) + (caja?.width ?? 0) - ((continuar?.x ?? 0) + (continuar?.width ?? 0))).toBeLessThan(
    24,
  )
  await cabecera.screenshot({ path: 'test-results/r171-cabecera.png' })

  // Ver en paralelo, desde Frentes, vuelve a la del frente.
  await columna.getByRole('tab', { name: 'Galería', exact: true }).click()
  await cab.getByRole('button', { name: 'Ver en paralelo' }).click()
  await expect(galeriaDe(pestanas)).toHaveAttribute('aria-selected', 'true')

  // Terminar en paralelo: con la IA quieta y nada sin juntar, borra la copia y vuelve al chat del proyecto.
  await expect(chat.getByRole('button', { name: 'Continuar' })).toBeEnabled({ timeout: 30_000 })
  await galeriaDe(pestanas).click({ button: 'right' })
  await win.getByRole('menuitem', { name: 'Terminar en paralelo' }).click()
  const cuadro = win.getByRole('alertdialog')
  await expect(cuadro).toContainText('Está todo juntado con el proyecto')
  await expect(cuadro.getByRole('button', { name: 'Cancelar' })).toBeFocused()
  await cuadro.getByRole('button', { name: 'Terminar en paralelo' }).click()
  await expect(cuadro).toHaveCount(0, { timeout: 20_000 })
  await expect(pestanas).toHaveCount(0)
  await expect(chat.locator('.nombre-conv')).not.toContainText('En paralelo')
  expect(existsSync(carpeta)).toBe(false)
  await expect(cab.getByRole('button', { name: 'Ver en paralelo' })).toHaveCount(0)

  // El reloj del Director no muestra la del frente (R-238): se lee en su pestaña, que se abre desde Frentes.
  await chat.getByRole('button', { name: 'Conversaciones anteriores' }).click()
  await expect(win.getByRole('heading', { name: /^Conversaciones/ })).toBeVisible()
  await expect(win.locator('.anteriores')).not.toContainText('sigue con el Próximo paso del frente galeria')
  await win.keyboard.press('Escape')
  await cab.getByRole('button', { name: 'Leer su conversación' }).click()
  await expect(galeriaDe(pestanas)).toHaveAttribute('aria-selected', 'true')
  await expect(chat.locator('.hilo')).toContainText(
    'En paralelo: sigue con el Próximo paso del frente galeria',
  )
  await expect(chat.locator('.chat-terminado')).toContainText('se lee, no se sigue')
  await win.screenshot({ path: 'test-results/pa5-anteriores.png' })
})

test('una copia borrada a mano se ve en gris y se quita (Estados › Copia que falta)', async () => {
  const { win } = await abrir()
  const tablero = await irAFrentes(win)
  const cab = tablero.locator('.frente-mapa .cab-frente')
  const chat = win.getByRole('complementary', { name: 'Conversación' })
  const pestanas = chat.getByRole('tablist', { name: 'Con quién hablas' })

  await galeriaEnParalelo(win, cab)
  await expect(galeriaDe(pestanas)).toHaveAttribute('aria-selected', 'true', { timeout: 20_000 })
  await expect(chat.getByRole('button', { name: 'Continuar' })).toBeEnabled({ timeout: 30_000 })
  const copias = JSON.parse(await readFile(join(datos, 'copias.json'), 'utf8')) as {
    copias: { carpeta: string }[]
  }
  const carpeta = copias.copias[0]?.carpeta ?? ''
  await rm(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })

  // Al tocar su pestaña se vuelve a mirar: lo dice, y su conversación, con el aviso y Quitar.
  await galeriaDe(pestanas).click()
  await expect(pestanas.getByRole('tab', { name: 'Galería, la copia ya no está' })).toBeVisible()
  const aviso = chat.locator('.aviso-copia')
  await expect(aviso).toContainText('La copia ya no está')
  await aviso.getByRole('button', { name: 'Quitar' }).click()
  await expect(pestanas).toHaveCount(0)
  await expect(cab.getByRole('button', { name: 'Ver en paralelo' })).toHaveCount(0)
})

test('la ruedita de Trabajando en la fila de los frentes donde trabaja una IA (T-181, R-147)', async () => {
  test.setTimeout(150_000)
  const { win } = await abrir()
  const tablero = await irAFrentes(win)
  const columna = tablero.getByRole('tablist', { name: 'Frentes' })
  const cab = tablero.locator('.frente-mapa .cab-frente')
  const chat = win.getByRole('complementary', { name: 'Conversación' })
  const pestanas = chat.getByRole('tablist', { name: 'Con quién hablas' })
  const ruedita = (nombre: string) =>
    columna.getByRole('tab', { name: nombre, exact: true }).locator('.marca-ia.trabaja')

  // Nadie trabaja: ninguna fila la tiene.
  await expect(columna.locator('.marca-ia.trabaja')).toHaveCount(0)

  // Galería en paralelo: su copia trabaja, su fila gira.
  await galeriaEnParalelo(win, cab)
  await expect(galeriaDe(pestanas)).toHaveAttribute('aria-selected', 'true', { timeout: 20_000 })
  await expect(ruedita('Galería')).toBeVisible()
  await expect(ruedita('Galería')).toHaveAttribute('title', 'La IA está trabajando')

  // El chat del proyecto, en Avisos: cuando la IA lee el estado de ese frente, también gira.
  await directorDe(pestanas).click()
  const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
  await campo.fill('Algo lento: seguí con el frente avisos')
  await campo.press('Enter')
  await expect(ruedita('Avisos')).toBeVisible({ timeout: 20_000 })
  await expect(ruedita('Notas')).toHaveCount(0)
  // El lector de pantalla también lo oye.
  await expect(columna.getByRole('tab', { name: 'Avisos', exact: true })).toHaveAccessibleDescription(
    /una IA trabaja en él/,
  )
  await tablero.locator('.columna-frentes').screenshot({ path: 'test-results/t181-ruedita.png' })

  // Al terminar (con lo que corrige del control), se va.
  await expect(chat.getByRole('button', { name: 'Continuar' })).toBeEnabled({ timeout: 60_000 })
  await expect(columna.locator('.marca-ia.trabaja')).toHaveCount(0)
})

test('Inicio cuenta las IA del proyecto: el chat y su frente en paralelo, «2 trabajando» (PA-I6)', async () => {
  test.setTimeout(180_000)
  // Turnos largos: las dos IA siguen trabajando mientras se mira Inicio.
  const { win } = await abrir({ IRIDIUM_FALSO_PASO_MS: '3000' })
  const tablero = await irAFrentes(win)
  const cab = tablero.locator('.frente-mapa .cab-frente')
  const chat = win.getByRole('complementary', { name: 'Conversación' })
  const pestanas = chat.getByRole('tablist', { name: 'Con quién hablas' })

  await galeriaEnParalelo(win, cab)
  await expect(galeriaDe(pestanas)).toHaveAttribute('aria-selected', 'true', { timeout: 20_000 })
  await directorDe(pestanas).click()
  const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
  await campo.fill('Mirá el estado del proyecto')
  await campo.press('Enter')

  await win.getByRole('button', { name: 'Inicio' }).first().click()
  const tarjeta = win.getByRole('region', { name: 'Proyectos' }).locator('.tarjeta', { hasText: 'Alfa' })
  await expect(tarjeta.locator('.senales-t')).toHaveText(/2 trabajando/, { timeout: 20_000 })
  // Una sola señal: el «Trabajando» del chat del proyecto no se repite.
  await expect(tarjeta.locator('.senales-t .senal')).toHaveCount(1)
  await expect(tarjeta).toHaveAccessibleName(/2 trabajando/)
  await tarjeta.screenshot({ path: 'test-results/pa6-dos-trabajando.png' })
  // Al terminar las dos, la señal se va (y la app cierra sin preguntar por sesiones trabajando).
  await expect(tarjeta.locator('.senales-t .senal.verde')).toHaveCount(0, { timeout: 100_000 })
})

test('con el teclado: Ver en paralelo, las pestañas con las flechas y Supr, y «El frente está hecho» (PA-7, PA-9, calidad)', async () => {
  test.setTimeout(120_000)
  const { win } = await abrir()
  const tablero = await irAFrentes(win)
  const cab = tablero.locator('.frente-mapa .cab-frente')
  const chat = win.getByRole('complementary', { name: 'Conversación' })
  const pestanas = chat.getByRole('tablist', { name: 'Con quién hablas' })

  // Ver en paralelo con Enter.
  await win.evaluate(
    (ruta) => (window as unknown as { iridium: ApiIridium }).iridium.empezarParalelo(ruta, 'galeria'),
    join(raiz, 'Alfa'),
  )
  await cab.getByRole('button', { name: 'Ver en paralelo' }).focus()
  await win.keyboard.press('Enter')
  await expect(galeriaDe(pestanas)).toHaveAttribute('aria-selected', 'true', { timeout: 20_000 })
  // Que la IA del frente termine su primer turno (el punto deja de ser verde).
  await expect(chat.getByRole('button', { name: 'Continuar' })).toBeEnabled({ timeout: 60_000 })

  // Las flechas pasan de una a otra con el foco; el lector oye nombre y estado.
  await galeriaDe(pestanas).focus()
  await expect(galeriaDe(pestanas)).toHaveAccessibleName('Galería, leída')
  await win.keyboard.press('ArrowLeft')
  await expect(directorDe(pestanas)).toBeFocused()
  await expect(directorDe(pestanas)).toHaveAttribute('aria-selected', 'true')
  // Supr no cierra al Director; en un frente leído, cierra su pestaña, y Ver en paralelo la trae de vuelta.
  await win.keyboard.press('Delete')
  await win.keyboard.press('ArrowRight')
  await expect(galeriaDe(pestanas)).toBeFocused()
  await win.keyboard.press('Delete')
  await expect(pestanas).toHaveCount(0)
  await cab.getByRole('button', { name: 'Ver en paralelo' }).click()
  await expect(galeriaDe(pestanas)).toHaveAttribute('aria-selected', 'true')

  // El frente quedó hecho en el proyecto (lo juntó su copia): su conversación ofrece terminar, sin hacerlo sola.
  const estado = join(raiz, 'Alfa', 'docs/modulos/galeria/estado.md')
  await writeFile(
    estado,
    (await readFile(estado, 'utf8')).replace('- [ ] Lo que sigue', '- [x] Lo que sigue'),
  )
  git('commit', '-qam', 'galeria: hecho', '--no-gpg-sign')
  await galeriaDe(pestanas).click()
  const hecho = chat.locator('.aviso-copia')
  await expect(hecho).toContainText('El frente está hecho: puedes terminar en paralelo.', { timeout: 10_000 })
  await expect(hecho).toHaveAttribute('role', 'status')
  await hecho.screenshot({ path: 'test-results/pa6-frente-hecho.png' })
  await hecho.getByRole('button', { name: 'Terminar en paralelo' }).click()
  const cuadro = win.getByRole('alertdialog')
  await expect(cuadro.getByRole('button', { name: 'Cancelar' })).toBeFocused()
  await cuadro.getByRole('button', { name: 'Terminar en paralelo' }).click()
  await expect(pestanas).toHaveCount(0, { timeout: 20_000 })
})
