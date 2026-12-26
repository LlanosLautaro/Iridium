// PA-I25 con la app abierta y el motor falso (En paralelo, PA-23, T-354, D-420): las pestañas del chat. Lo que falta
// leer, el orden, cerrar y que vuelva, lo que se recuerda al reabrir y los dos renglones.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  type ElectronApplication,
  _electron as electron,
  expect,
  type Locator,
  type Page,
  test,
} from '@playwright/test'
import { type ApiIridium, CANALES } from '../../src/compartido/puente'
import { AJUSTE_AVANCE_INICIAL } from '../../src/main/core/avance'

let raiz: string
let datos: string
let abiertas: ElectronApplication[] = []
const FRENTES = ['Armas', 'Sonido', 'Misiones y encargos', 'Comercio entre jugadores y facciones']
const claveDe = (f: string) => f.toLowerCase().replaceAll(' ', '-')
const ficha = JSON.stringify({
  version: 1,
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
  icono: null,
  archivado: false,
  reemplazadoPor: null,
})
const alfa = () => join(raiz, 'Alfa')
const git = (...args: string[]) => execFileSync('git', args, { cwd: alfa(), stdio: 'ignore' })

/** `vuelve`: al reabrir, Iridium entra solo al proyecto que estaba abierto. */
async function abrir(vuelve = false): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abiertas.push(app)
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  if (!vuelve) await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  return { app, win }
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(
    join(datos, 'config.json'),
    JSON.stringify({ version: 1, raiz, avanceSolo: { ...AJUSTE_AVANCE_INICIAL, aLaVez: 4 } }),
  )
  const filas = FRENTES.map(
    (f) => `| ${f} (\`modulos/${claveDe(f)}/estado.md\`) | sección | 7. Construcción | en curso |`,
  )
  const archivos: Record<string, string> = {
    '.proyecto.json': ficha,
    'docs/README.md': '# Docs\n\n**Framework:** 2099-01-01\n',
    'docs/estado.md': `# Estado del proyecto\n\n## Hito actual\n10 — Operación — en curso\n\n## Módulos\n| Frente | Tipo | Paso | Estado |\n|---|---|---|---|\n${filas.join('\n')}\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n`,
    'docs/trabajo.md': '# Trabajo\n',
    'docs/10-operacion.md': '# Operación\n',
    ...Object.fromEntries(
      FRENTES.map((f) => [
        `docs/modulos/${claveDe(f)}/estado.md`,
        `# Estado del módulo: ${f}\n\n**Toca:** \`src/${claveDe(f)}/\`\n\n## Ruta\n- [ ] Lo que sigue (chico)\n`,
      ]),
    ),
  }
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(join(alfa(), ruta, '..'), { recursive: true })
    await writeFile(join(alfa(), ruta), texto)
  }
  git('init', '-q', '-b', 'dev')
  git('config', 'user.email', 'prueba@ejemplo.com')
  git('config', 'user.name', 'Prueba')
  git('add', '-A')
  git('commit', '-qm', 'primero')
})

test.afterEach(async () => {
  // Con una IA trabajando, cerrar pregunta: se cierra igual.
  for (const a of abiertas)
    await a
      .firstWindow()
      .then((v) =>
        v.evaluate(() => void (window as unknown as { iridium: ApiIridium }).iridium.cerrarIgual()),
      )
      .catch(() => {})
  await Promise.all(abiertas.map((a) => a.close().catch(() => {})))
  abiertas = []
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

const empezar = async (win: Page, frente: string) => {
  const r = await win.evaluate(
    ([ruta, f]) =>
      (window as unknown as { iridium: ApiIridium }).iridium.empezarParalelo(ruta as string, f as string),
    [alfa(), claveDe(frente)],
  )
  expect(r.tipo === 'error' ? r.mensaje : r.tipo).toBe('ok')
}
const fila = (win: Page) => win.getByRole('tablist', { name: 'Con quién hablas' })
const tab = (en: Locator, nombre: string) => en.getByRole('tab', { name: new RegExp(`^${nombre}, `) })

test('sin leer, leída, cerrada y de vuelta; y se recuerda al reabrir', async () => {
  test.setTimeout(150_000)
  const { app, win } = await abrir()
  const pestanas = fila(win)
  await expect(pestanas).toHaveCount(0)
  await empezar(win, 'Armas')
  await expect(tab(pestanas, 'Armas')).toHaveAccessibleName('Armas, trabajando', { timeout: 20_000 })
  // Mientras trabaja no se puede cerrar.
  await expect(pestanas.getByRole('button', { name: 'Cerrar Armas' })).toHaveCount(0)
  await tab(pestanas, 'Armas').click({ button: 'right' })
  await expect(win.getByRole('menuitem', { name: 'Cerrar', exact: true })).toBeDisabled()
  await win.keyboard.press('Escape')
  await expect(tab(pestanas, 'Armas')).toHaveAccessibleName('Armas, sin leer', { timeout: 40_000 })

  // Con el mouse encima, las pestañas no se corren; al sacarlo, la que empezó después va primero.
  await tab(pestanas, 'Armas').hover()
  await empezar(win, 'Sonido')
  await expect(pestanas.locator('.nombre-pestana')).toHaveText(['Director', 'Armas', 'Sonido'], {
    timeout: 20_000,
  })
  await win.locator('.zona-principal').hover()
  await expect(pestanas.locator('.nombre-pestana')).toHaveText(['Director', 'Sonido', 'Armas'], {
    timeout: 20_000,
  })
  await expect(tab(pestanas, 'Sonido')).toHaveAccessibleName('Sonido, sin leer', { timeout: 40_000 })

  await tab(pestanas, 'Armas').click()
  await expect(tab(pestanas, 'Armas')).toHaveAccessibleName('Armas, leída')
  await pestanas.getByRole('button', { name: 'Cerrar Armas' }).click()
  await expect(pestanas.locator('.nombre-pestana')).toHaveText(['Director', 'Sonido'])
  await expect(tab(pestanas, 'Director')).toHaveAttribute('aria-selected', 'true')
  await win.waitForTimeout(500)
  await app.close()

  // Al reabrir: Armas sigue cerrada y Sonido, sin leer.
  const otra = await abrir(true)
  const despues = fila(otra.win)
  await expect(despues.locator('.nombre-pestana')).toHaveText(['Director', 'Sonido'], { timeout: 20_000 })
  await expect(tab(despues, 'Sonido')).toHaveAccessibleName('Sonido, sin leer')
  // Ver en Frentes, desde su menú.
  await tab(despues, 'Sonido').click({ button: 'right' })
  await otra.win.getByRole('menuitem', { name: 'Ver en Frentes' }).click()
  await expect(otra.win.locator('.frente-mapa h2')).toHaveText('Sonido')
  // Escribirle a la cerrada, desde Frentes, la trae de vuelta.
  await otra.win.getByRole('tablist', { name: 'Frentes' }).getByRole('tab', { name: 'Armas' }).click()
  await otra.win.getByRole('button', { name: 'Ver en paralelo' }).click()
  await expect(tab(despues, 'Armas')).toHaveAttribute('aria-selected', 'true')
  // Y se queda aunque se mire otra, hasta cerrarla.
  await tab(despues, 'Director').click()
  await expect(tab(despues, 'Director')).toHaveAttribute('aria-selected', 'true')
  await otra.win.waitForTimeout(300)
  await expect(tab(despues, 'Armas')).toHaveAccessibleName('Armas, leída')
  // Que el Director trabaje no corre a las demás.
  const donde = async () => (await tab(despues, 'Armas').boundingBox())?.x
  const antes = await donde()
  await otra.win.evaluate(
    (ruta) => void (window as unknown as { iridium: ApiIridium }).iridium.seguir(ruta, { texto: 'Hola' }),
    alfa(),
  )
  await expect(tab(despues, 'Director')).toHaveAccessibleName('Director, trabajando', { timeout: 20_000 })
  expect(await donde()).toBe(antes)
})

test('las que no entran pasan a otro renglón, y se cierran las leídas juntas', async () => {
  test.setTimeout(150_000)
  const { win } = await abrir()
  const pestanas = fila(win)
  for (const f of FRENTES) await empezar(win, f)
  await expect(pestanas.getByRole('tab')).toHaveCount(5, { timeout: 30_000 })
  await win.waitForTimeout(300)
  await win.screenshot({ path: 'test-results/pa25-trabajando.png' })
  const altos = async () =>
    new Set(await pestanas.getByRole('tab').evaluateAll((l) => l.map((x) => x.getBoundingClientRect().top)))
      .size
  // El nombre largo ocupa casi un renglón solo.
  expect(await altos()).toBeGreaterThanOrEqual(2)
  // Ningún nombre se corta, y ninguna se sale del panel.
  expect(
    await pestanas
      .locator('.nombre-pestana')
      .evaluateAll((l) => l.every((x) => x.scrollWidth <= x.clientWidth)),
  ).toBe(true)
  expect(await pestanas.evaluate((x) => x.scrollWidth <= x.clientWidth)).toBe(true)
  await expect(pestanas.getByRole('tab', { name: /, sin leer$/ })).toHaveCount(4, { timeout: 60_000 })
  await win.screenshot({ path: 'test-results/pa25-sin-leer.png' })
  for (const f of ['Armas', 'Sonido', 'Misiones y encargos']) {
    await tab(pestanas, f).click()
    await expect(tab(pestanas, f)).toHaveAccessibleName(`${f}, leída`)
  }
  await win.screenshot({ path: 'test-results/pa25-leidas.png' })
  await tab(pestanas, 'Comercio entre jugadores y facciones').click({ button: 'right' })
  await win.getByRole('menuitem', { name: 'Cerrar las leídas' }).click()
  // Quedan la que se está viendo y las que faltan leer.
  await expect(pestanas.getByRole('tab')).toHaveCount(3)
  await expect(tab(pestanas, 'Misiones y encargos')).toHaveAttribute('aria-selected', 'true')
})

test('un frente que cierra su copia deja su pestaña para leer; terminado a mano, no', async () => {
  test.setTimeout(150_000)
  const { win } = await abrir()
  const pestanas = fila(win)
  await empezar(win, 'Armas')
  await empezar(win, 'Sonido')
  await expect(pestanas.getByRole('tab', { name: /, sin leer$/ })).toHaveCount(2, { timeout: 60_000 })
  // La cierra Iridium, no el usuario: como al terminar un encargo.
  await win.evaluate(async (ruta) => {
    const api = (window as unknown as { iridium: ApiIridium }).iridium
    const c = (await api.paralelo(ruta)).find((x) => x.frente === 'armas')
    if (c) await api.terminarParalelo(ruta, c.carpeta, true)
  }, alfa())
  await win.waitForTimeout(500)
  await expect(tab(pestanas, 'Armas')).toHaveAccessibleName('Armas, sin leer')
  await tab(pestanas, 'Armas').click({ button: 'right' })
  await expect(win.getByRole('menuitem', { name: 'Terminar en paralelo' })).toHaveCount(0)
  await win.keyboard.press('Escape')
  await tab(pestanas, 'Armas').click()
  await expect(tab(pestanas, 'Armas')).toHaveAccessibleName('Armas, leída')
  await expect(win.getByRole('region', { name: 'Conversación abierta para leer' })).not.toHaveText('')
  await expect(win.getByText(/Armas ya terminó: esta conversación se lee/)).toBeVisible()
  await expect(win.getByText('No quedó ninguna conversación para leer.')).toHaveCount(0)
  await win.screenshot({ path: 'test-results/pa25-terminado.png' })
  await win.getByRole('button', { name: 'Ir al Director' }).click()
  await expect(tab(pestanas, 'Director')).toHaveAttribute('aria-selected', 'true')
  await pestanas.getByRole('button', { name: 'Cerrar Armas' }).click()
  await expect(tab(pestanas, 'Armas')).toHaveCount(0)

  // La que termina el usuario se va con su pestaña.
  await tab(pestanas, 'Sonido').click({ button: 'right' })
  await win.getByRole('menuitem', { name: 'Terminar en paralelo' }).click()
  await win
    .getByRole('alertdialog')
    .getByRole('button', { name: /^Terminar/ })
    .click()
  await expect(pestanas).toHaveCount(0, { timeout: 30_000 })
})

test('al cambiar de proyecto no quedan las pestañas del anterior, aunque leer tarde (R-232)', async () => {
  test.setTimeout(120_000)
  const beta = join(raiz, 'Beta')
  await mkdir(join(beta, 'docs'), { recursive: true })
  await writeFile(join(beta, '.proyecto.json'), ficha)
  await writeFile(join(beta, 'docs', 'estado.md'), '# Estado del proyecto\n')
  const { app, win } = await abrir()
  const pestanas = fila(win)
  await win.keyboard.press('Control+1')
  await win.locator('.tarjeta', { hasText: 'Beta' }).click()
  await win.locator('.barra-proyectos .proy', { hasText: 'Alfa' }).getByRole('tab').click()
  await empezar(win, 'Armas')
  await expect(tab(pestanas, 'Armas')).toBeVisible({ timeout: 20_000 })
  // Desde acá, leer las copias no termina nunca: lo que se ve es lo que ya se sabía.
  await app.evaluate(({ ipcMain }, canal) => {
    ipcMain.removeHandler(canal)
    ipcMain.handle(canal, () => new Promise(() => {}))
  }, CANALES.paralelo)
  const ir = (nombre: string) =>
    win.locator('.barra-proyectos .proy', { hasText: nombre }).getByRole('tab').click()
  await ir('Beta')
  await expect(pestanas).toHaveCount(0, { timeout: 3_000 })
  await ir('Alfa')
  await expect(tab(pestanas, 'Armas')).toBeVisible({ timeout: 3_000 })
})
