// En paralelo, parte 4, lo que se ve (T-189, PA-I9, PA-12) con la app abierta, el motor falso y un repositorio de
// verdad: Alfa tiene dos frentes con un paso `sola` que no tocan lo mismo. Con los dos trabajando (uno en la carpeta y
// otro en una copia), la tarjeta dice «▶ 2 avanzando solas · …», el selector marca la copia del avance con el robot y
// Frenar el avance detiene los dos; al terminar, el aviso al volver dice «en paralelo» en el renglón de la copia.
import { execFileSync } from 'node:child_process'

import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, type Page, test } from '@playwright/test'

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
  await Promise.all(abiertas.map((a) => a.close().catch(() => {})))
  abiertas = []
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

const tarjeta = (win: Page) => win.locator('.tarjeta', { hasText: 'Alfa' })

test('la tarjeta con dos avanzando solas y el aviso con «en paralelo» (PA-12)', async () => {
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz, avanceSolo: avance }))
  // Cada paso tarda 4 s: los dos se cruzan el tiempo de mirarlos.
  const { app, win } = await abrir({ IRIDIUM_AVANCE_SIN_USAR: '1', IRIDIUM_FALSO_PASO_MS: '4000' })
  await expect(tarjeta(win)).toBeVisible()
  // Sin tocar nada (estás afuera): la tarjeta cuenta los dos pasos del avance en una sola señal.
  const senal = tarjeta(win).locator('.avanzando')
  await expect(senal).toContainText('2 avanzando solas', { timeout: 20_000 })
  await expect(senal).toContainText('Ver las fotos')
  await expect(senal).toContainText('Sonar al terminar')
  await expect(senal).toHaveAttribute('title', /Avanzando solas:\n· .+\n· .+/)
  await expect(tarjeta(win)).toHaveAttribute('aria-label', /2 avanzando solas: /)
  // Ni «Trabajando» al lado ni «IA trabajando»: las dos son del avance.
  await expect(tarjeta(win).locator('.senales-t')).not.toContainText('rabajando')
  await win.screenshot({ path: 'test-results/pa9-dos-avanzando.png' })
  // Al terminar, la copia se cierra sola y el aviso al volver cuenta los dos, el de la copia «en paralelo».
  await expect
    .poll(async () => ((await leerJson('copias.json')).copias as unknown[]).length, { timeout: 60_000 })
    .toBe(0)
  const aviso = win.getByRole('status', { name: 'Lo que hizo Iridium mientras no estabas' })
  await expect(aviso).toBeVisible({ timeout: 20_000 })
  const renglones = aviso.locator('.renglones-arranque li')
  await expect(renglones.filter({ hasText: 'avanzó «Ver las fotos»' })).not.toContainText('en paralelo')
  await expect(renglones.filter({ hasText: 'avanzó «Sonar al terminar»' })).toContainText('en paralelo')
  await expect(aviso).not.toContainText('no se pudo juntar')
  await win.screenshot({ path: 'test-results/pa9-aviso.png' })
  await app.close()
})

test('el robot en el selector y Frenar el avance para todo el proyecto (PA-12, D-274 › 8)', async () => {
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz, avanceSolo: avance }))
  // Cada paso tarda 60 s: los frena la prueba.
  const { app, win } = await abrir({ IRIDIUM_AVANCE_SIN_USAR: '1', IRIDIUM_FALSO_PASO_MS: '60000' })
  await expect(tarjeta(win).locator('.avanzando')).toContainText('2 avanzando solas', { timeout: 20_000 })
  // Abrir Alfa no corta lo que avanza: el selector muestra la copia de Avisos con el robot.
  await tarjeta(win).click()
  const selector = win.locator('.selector-paralelo').first()
  await expect(selector).toBeVisible()
  await selector.locator('> button').click()
  const fila = win.getByRole('menuitemradio', { name: /En paralelo: .*del avance solo/ })
  await expect(fila).toBeVisible()
  await expect(fila.locator('.sola-paralelo')).toBeVisible()
  await expect(
    win.getByRole('menuitemradio', { name: /Chat del proyecto/ }).locator('.sola-paralelo'),
  ).toHaveCount(0)
  await win.screenshot({ path: 'test-results/pa9-selector.png' })
  await win.keyboard.press('Escape')
  // Frenar el avance, desde el menú de la tarjeta en Inicio, detiene los dos.
  await win.getByRole('button', { name: 'Inicio' }).first().click()
  await tarjeta(win).click({ button: 'right' })
  const frenar = win.getByRole('menuitem', { name: 'Frenar el avance' })
  await expect(frenar).toHaveAttribute('title', /Detiene los 2 pasos/)
  await frenar.click()
  await expect(tarjeta(win).locator('.avanzando')).toHaveCount(0, { timeout: 20_000 })
  await expect(tarjeta(win).locator('.senales-t')).not.toContainText('rabajando')
  await win.screenshot({ path: 'test-results/pa9-frenado.png' })
  await app.close()
})
