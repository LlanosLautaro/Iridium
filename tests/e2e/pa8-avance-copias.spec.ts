// En paralelo, parte 4, el motor (T-189, PA-I8, PA-10 y PA-11) con la app abierta, el motor falso y un repositorio de
// verdad: Alfa tiene dos frentes con un paso `sola` que no tocan lo mismo. El avance solo toma uno en la carpeta del
// proyecto y, a la mirada siguiente, el otro en una copia aparte (un `git worktree` en los datos de Iridium, anotada
// del avance); cuando terminan, lo de la copia queda en el proyecto y la copia se borra sola.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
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

## Módulos
| Frente | Tipo | Paso | Estado |
|---|---|---|---|
| Galería (\`modulos/galeria/estado.md\`) | sección | 7. Construcción | en curso |
| Avisos (\`modulos/avisos/estado.md\`) | sección | 7. Construcción | en curso |

## Preguntas abiertas
(ninguna)

## Próximo paso
Seguir con la Galería.
`

const modulo = (nombre: string, fecha: string, toca: string, paso: string) =>
  [
    `# Estado del módulo: ${nombre}`,
    '',
    `**Última actualización:** ${fecha}`,
    `**Toca:** ${toca}`,
    '',
    '## Ruta',
    `- [ ] ${paso} (chico, sola)`,
    '',
    '## Próximo paso',
    `${paso}.`,
    '',
  ].join('\n')

const avance = {
  prendido: true,
  horario: null,
  minutosSinUsar: 10,
  libre: 0,
  semana: 100,
  tamanos: ['chico', 'mediano', 'grande'],
  aLaVez: 2,
}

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
    IRIDIUM_FALSO_PERIODO: 'cerrado',
    ...extra,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abiertas.push(app)
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

const leerJson = async (archivo: string) => JSON.parse(await readFile(join(datos, archivo), 'utf8'))

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  const archivos: Record<string, string> = {
    '.proyecto.json': ficha,
    'docs/README.md': '# Docs\n\n**Framework:** 2099-01-01\n',
    'docs/estado.md': ESTADO,
    'docs/trabajo.md': '# Trabajo\n',
    'docs/decisiones.md': '# Decisiones\n',
    'docs/10-operacion.md': '# Operación\n',
    'docs/modulos/galeria/estado.md': modulo('Galería', '2026-12-01', '`src/galeria/`', 'Ver las fotos'),
    'docs/modulos/avisos/estado.md': modulo('Avisos', '2026-12-02', '`src/avisos/`', 'Sonar al terminar'),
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
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

type Momento = { momento: string; paso?: { carpeta: string }; copia?: string; resultado: string }

test('dos frentes de Alfa a la vez: uno en la carpeta y otro en una copia que se borra sola (PA-10, PA-11)', async () => {
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz, avanceSolo: avance }))
  // Cada paso del motor falso tarda 1,5 s: las dos sesiones se cruzan.
  const { app, win } = await abrir({ IRIDIUM_AVANCE_SIN_USAR: '1', IRIDIUM_FALSO_PASO_MS: '1500' })
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  // Las dos, anotadas: Galería (la más vieja) en la carpeta y Avisos en una copia.
  await expect
    .poll(
      async () =>
        ((await leerJson('arranques.json').catch(() => ({ momentos: [] }))).momentos as Momento[]).length,
      {
        timeout: 20_000,
      },
    )
    .toBe(2)
  const momentos = (await leerJson('arranques.json')).momentos as Momento[]
  expect(momentos.map((m) => [m.paso?.carpeta, m.resultado, m.copia ? 'copia' : 'carpeta'])).toEqual([
    ['galeria', 'arranco', 'carpeta'],
    ['avisos', 'arranco', 'copia'],
  ])
  const copia = momentos[1]?.copia ?? ''
  expect(copia.startsWith(datos)).toBe(true)
  const copias = (await leerJson('copias.json')).copias as { frente: string; porAvance?: boolean }[]
  expect(copias).toEqual([expect.objectContaining({ frente: 'avisos', porAvance: true })])
  // Mientras trabajan, la tarjeta de Alfa cuenta las dos (la de la copia, por su proyecto).
  await win.screenshot({ path: 'test-results/pa8-dos-en-alfa.png' })
  // Al terminar las dos, la copia se junta y se borra sola, y queda en las terminadas.
  await expect
    .poll(async () => ((await leerJson('copias.json')).copias as unknown[]).length, { timeout: 60_000 })
    .toBe(0)
  expect(existsSync(copia)).toBe(false)
  const terminadas = (await leerJson('copias.json')).terminadas as { frente: string }[]
  expect(terminadas.map((t) => t.frente)).toEqual(['avisos'])
  // La rama de la copia ya no está; el proyecto sigue en su rama.
  expect(git('branch', '--list', 'paralelo/*').trim()).toBe('')
  expect(git('rev-parse', '--abbrev-ref', 'HEAD').trim()).toBe('master')
  await app.close()
})

test('con Frentes en paralelo apagado, un paso por proyecto como antes', async () => {
  await writeFile(
    join(datos, 'config.json'),
    JSON.stringify({ version: 1, raiz, avanceSolo: { ...avance, frentesEnParalelo: false } }),
  )
  const { app, win } = await abrir({ IRIDIUM_AVANCE_SIN_USAR: '1', IRIDIUM_FALSO_PASO_MS: '1500' })
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  await expect
    .poll(
      async () =>
        ((await leerJson('arranques.json').catch(() => ({ momentos: [] }))).momentos as Momento[]).length,
      {
        timeout: 20_000,
      },
    )
    .toBeGreaterThanOrEqual(1)
  // Las dos, una después de la otra y las dos en la carpeta: Avisos empieza recién cuando terminó Galería.
  type ConTermino = Momento & { cuando: number; termino?: number }
  await expect
    .poll(
      async () =>
        ((await leerJson('arranques.json')).momentos as ConTermino[]).filter((m) => m.termino).length,
      { timeout: 60_000 },
    )
    .toBe(2)
  const momentos = (await leerJson('arranques.json')).momentos as ConTermino[]
  expect(momentos.map((m) => [m.paso?.carpeta, m.copia ?? 'carpeta'])).toEqual([
    ['galeria', 'carpeta'],
    ['avisos', 'carpeta'],
  ])
  expect(momentos[1]?.cuando).toBeGreaterThanOrEqual(momentos[0]?.termino ?? Number.POSITIVE_INFINITY)
  expect(existsSync(join(datos, 'copias.json'))).toBe(false)
  await app.close()
})
