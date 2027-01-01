// E-213 (T-441) con la app abierta, el motor falso y programas de verdad: la cola y la fila se ven y se ordenan en
// Frentes › Ahora con las reglas del Director, y lo que hace uno se ve en lo del otro.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import type { ApiIridium } from '../../src/compartido/puente'
import { AJUSTE_AVANCE_INICIAL } from '../../src/main/core/avance'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string
let alfa: string
const FRENTES = ['Armas', 'Sonido', 'Mapa', 'Misiones', 'Niebla', 'Orden', 'Plantas', 'Ruido']
/** Corre hasta que la prueba lo termina. */
const programa = () => `const { existsSync } = require('node:fs')
const hasta = Date.now() + 240_000
setInterval(() => {
  if (Date.now() > hasta || existsSync(${JSON.stringify(join(datos, 'terminar-'))} + process.argv[2]) || !existsSync(${JSON.stringify(datos)})) process.exit(0)
}, 100)
`

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  alfa = join(raiz, 'Alfa')
  const archivos: Record<string, string> = {
    '.proyecto.json': JSON.stringify({
      version: 1,
      descripcion: 'Un proyecto',
      estado: 'en-desarrollo',
      etiquetas: [],
      icono: null,
      archivado: false,
      reemplazadoPor: null,
    }),
    'largo.cjs': programa(),
    'docs/README.md': '# Docs\n\n**Framework:** 2099-01-01\n',
    'docs/trabajo.md': '# Trabajo\n',
    'docs/10-operacion.md': '# Operación\n',
    'docs/estado.md': `# Estado del proyecto\n\n## Hito actual\n10 — Operación — en curso\n\n## Módulos\n| Frente | Tipo | Paso | Estado |\n|---|---|---|---|\n${FRENTES.map((n) => `| ${n} (\`modulos/${n.toLowerCase()}/estado.md\`) | sección | 7. Construcción | en curso |`).join('\n')}\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n`,
    ...Object.fromEntries(
      FRENTES.map((n) => [
        `docs/modulos/${n.toLowerCase()}/estado.md`,
        `# Estado del módulo: ${n}\n\n**Toca:** \`src/${n}/\`\n\n## Ruta\n- [ ] Lo que sigue (chico)\n`,
      ]),
    ),
  }
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(join(alfa, ruta, '..'), { recursive: true })
    await writeFile(join(alfa, ruta), texto)
  }
  const git = (...a: string[]) => execFileSync('git', a, { cwd: alfa, stdio: 'ignore' })
  git('init', '-q', '-b', 'dev')
  git('config', 'user.name', 'a')
  git('config', 'user.email', 'a@a')
  git('add', '-A')
  git('commit', '-qm', 'primero')
  // Ruido, abierto a mano: una copia sin encargo.
  const ruido = join(datos, 'copias', 'alfa', 'ruido')
  git('worktree', 'add', '-q', '-b', 'paralelo/ruido', ruido, 'HEAD')
  const copia = {
    proyecto: alfa,
    frente: 'ruido',
    carpeta: ruido,
    rama: 'paralelo/ruido',
    base: 'dev',
    desde: Date.now(),
  }
  await writeFile(join(datos, 'copias.json'), JSON.stringify({ version: 1, copias: [copia], terminadas: [] }))
  await writeFile(
    join(datos, 'config.json'),
    JSON.stringify({
      version: 1,
      raiz,
      avanceSolo: { ...AJUSTE_AVANCE_INICIAL, aLaVez: 6 },
      porEncargos: [{ ruta: alfa, avance: false }],
    }),
  )
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await writeFile(join(datos, 'terminar-uno'), '').catch(() => {})
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_FALSO_PERIODO: 'cerrado',
    IRIDIUM_FALSO_PASO_MS: '400',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await win
    .locator('.tarjeta, .barra-proyectos .proy', { hasText: 'Alfa' })
    .first()
    .click({ timeout: 30_000 })
  await win.getByRole('button', { name: 'Frentes', exact: false }).first().click()
  await win.locator('.tarjeta-frente', { hasText: 'Ahora' }).click({ timeout: 30_000 })
  return { app, win }
}

async function usar(app: ElectronApplication, carpeta: string, name: string, args: object): Promise<string> {
  const c = await app.evaluate(
    (_e, r) =>
      (globalThis as { conexionIridium?: (r: string) => unknown }).conexionIridium?.(r) as {
        url: string
        llave: string
      },
    carpeta,
  )
  const r = await fetch(c.url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      authorization: `Bearer ${c.llave}`,
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
  })
  const { result } = (await r.json()) as { result: { content: { text: string }[] } | null }
  return result?.content[0]?.text ?? ''
}
type Guardado = { encargos: { id: string; frente: string; copia?: string; pide?: object }[] }
const suyo = async (frente: string) => {
  const g = await readFile(join(datos, 'encargos.json'), 'utf8').catch(() => '{"encargos":[]}')
  return (JSON.parse(g) as Guardado).encargos.find((e) => e.frente === frente)
}
const id = async (frente: string) => (await suyo(frente))?.id as string
const encargar = (app: ElectronApplication, frente: string, mas: object = {}) =>
  usar(app, alfa, 'encargo', {
    frente,
    titulo: `Lo de ${frente}`,
    lograr: 'Que ande',
    comprobar: 'Abrirlo',
    cambia: [`src/${frente}`],
    tamano: 'chico',
    ...mas,
  })
async function correr(app: ElectronApplication, frente: string, cual: string) {
  await encargar(app, frente)
  await expect.poll(async () => (await suyo(frente))?.copia, { timeout: 40_000 }).toBeTruthy()
  const copia = (await suyo(frente))?.copia as string
  void usar(app, copia, 'correr', { orden: `node largo.cjs ${cual}`, con: 'pruebas' }).catch(() => '')
}
async function aLaFila(app: ElectronApplication, frente: string) {
  await correr(app, frente, 'dos')
  await expect.poll(async () => !!(await suyo(frente))?.pide, { timeout: 20_000 }).toBe(true)
}

const ahora = (win: Page) => win.getByRole('region', { name: 'Ahora' })
const bloque = (win: Page, titulo: string) =>
  ahora(win)
    .locator('.bloque')
    .filter({ has: win.locator('.bloque-titulo', { hasText: titulo }) })
const titulos = (win: Page, titulo: string) => bloque(win, titulo).locator('.titulo-fila')
const lugares = (win: Page, titulo: string) => bloque(win, titulo).locator('.orden')
const renglon = (win: Page, titulo: string) =>
  ahora(win).locator('.fila-encargo', { hasText: titulo }).first()
const FILA = 'En la fila de las pruebas'
const CORRIDA = 'Unas pruebas que pidió la IA del proyecto'
const foto = (win: Page, n: string) => win.screenshot({ path: `test-results/e213-${n}.png` })

test('ordenar la fila y la cola con el teclado, empezar ya y soltar la cola', async () => {
  test.setTimeout(240_000)
  const { app, win } = await abrir()
  await correr(app, 'armas', 'uno')
  await expect(bloque(win, 'Corre un programa')).toContainText('Lo de armas', { timeout: 30_000 })
  await aLaFila(app, 'mapa')
  void usar(app, alfa, 'correr', { orden: 'node largo.cjs dos', con: 'pruebas' }).catch(() => '')
  // La corrida del chat, en su lugar: ningún número se salta (T-463).
  await expect(titulos(win, FILA)).toHaveText(['Lo de mapa', CORRIDA], { timeout: 20_000 })
  await aLaFila(app, 'misiones')
  await aLaFila(app, 'niebla')
  await expect(titulos(win, FILA)).toHaveText(['Lo de mapa', CORRIDA, 'Lo de misiones', 'Lo de niebla'], {
    timeout: 30_000,
  })
  await expect(lugares(win, FILA)).toHaveText(['1', '2', '3', '4'])

  // Con el tope lleno quedan en la cola, cada uno con lo que le falta.
  await encargar(app, 'orden')
  await encargar(app, 'plantas', { despuesDe: [await id('armas')] })
  await encargar(app, 'sonido', { como: 'mano' })
  await expect(titulos(win, 'Por empezar')).toHaveText(['Lo de orden', 'Lo de plantas', 'Lo de sonido'])
  await expect(renglon(win, 'Lo de orden')).toContainText('el tope es 3')
  await expect(renglon(win, 'Lo de plantas')).toContainText('espera a que termine «Lo de armas»')
  await expect(renglon(win, 'Lo de sonido')).toContainText('para empezar a mano')
  await foto(win, 'todo')

  // Con el teclado, dos veces seguidas sin perder el foco; en la punta no pasa nada.
  const antes = win.getByRole('button', { name: 'Pasar antes «Lo de niebla»' })
  await antes.focus()
  await win.keyboard.press('Enter')
  await expect(titulos(win, FILA)).toHaveText(['Lo de mapa', CORRIDA, 'Lo de niebla', 'Lo de misiones'])
  await expect(antes).toBeFocused()
  await win.keyboard.press('Enter')
  await expect(titulos(win, FILA)).toHaveText(['Lo de niebla', 'Lo de mapa', CORRIDA, 'Lo de misiones'])
  await expect(antes).toBeFocused()
  await expect(antes).toHaveAttribute('aria-disabled', 'true')
  await win.keyboard.press('Enter')
  await win.keyboard.press('Tab')
  const despues = win.getByRole('button', { name: 'Pasar después «Lo de niebla»' })
  await expect(despues).toBeFocused()
  await win.keyboard.press('Enter')
  await expect(titulos(win, FILA)).toHaveText(['Lo de mapa', CORRIDA, 'Lo de niebla', 'Lo de misiones'])
  await expect(despues).toBeFocused()
  await foto(win, 'teclado')
  await expect(lugares(win, FILA)).toHaveText(['1', '2', '3', '4'])

  // El Director ordena y se ve; lo que pone el usuario lo ve el Director.
  await usar(app, alfa, 'encargo', { accion: 'ordenar', fila: [await id('misiones'), await id('sonido')] })
  await expect(titulos(win, FILA)).toHaveText(['Lo de misiones', 'Lo de mapa', CORRIDA, 'Lo de niebla'])
  await expect(bloque(win, 'Turnos')).toContainText('Después, Misiones')
  await expect(titulos(win, 'Por empezar')).toHaveText(['Lo de sonido', 'Lo de orden', 'Lo de plantas'])
  await win.getByRole('button', { name: 'Pasar antes «Lo de plantas»' }).click()
  await expect(titulos(win, 'Por empezar')).toHaveText(['Lo de sonido', 'Lo de plantas', 'Lo de orden'])
  const dice = await usar(app, alfa, 'frentes_ver', {})
  expect(dice.indexOf('«Lo de plantas»')).toBeLessThan(dice.indexOf('«Lo de orden»'))

  // Empezar ya: uno que espera a otro no puede, lo dice y queda primero; con el tope lleno, arranca.
  await win.getByRole('button', { name: 'Empezar ya «Lo de plantas»' }).click()
  await expect(titulos(win, 'Por empezar')).toHaveText(['Lo de plantas', 'Lo de sonido', 'Lo de orden'])
  await expect(renglon(win, 'Lo de plantas')).toContainText(
    'todavía no puede arrancar, ni a la fuerza. Espera a que termine «Lo de armas». Queda primero y arranca apenas pueda',
  )
  await foto(win, 'no-puede')
  await win.getByRole('button', { name: 'Pasar a la cola «Lo de plantas»' }).click()
  await expect(titulos(win, 'Por empezar')).toHaveText(['Lo de sonido', 'Lo de plantas', 'Lo de orden'])
  await win.getByRole('button', { name: 'Empezar ya «Lo de orden»' }).click()
  await expect.poll(async () => (await suyo('orden'))?.copia, { timeout: 40_000 }).toBeTruthy()
  await expect(titulos(win, 'Por empezar')).toHaveText(['Lo de sonido', 'Lo de plantas'])

  // La cola detenida, entera y en parte.
  await usar(app, alfa, 'cola', { accion: 'detener', por: 'entra algo grande' })
  const aviso = ahora(win).locator('.cola-detenida')
  await expect(aviso).toContainText('La IA del proyecto detuvo la cola hace un momento')
  await expect(aviso).toContainText('Entra algo grande. Falta que termine: ')
  await expect(aviso).toContainText('lo que corre «Lo de armas»')
  await win.setViewportSize({ width: 1024, height: 700 })
  await foto(win, 'detenida-1024')
  await aviso.getByRole('button', { name: 'Soltar la cola' }).click()
  await expect(aviso).toHaveCount(0)
  expect(await usar(app, alfa, 'frentes_ver', {})).not.toContain('Detuviste la cola')
  await usar(app, alfa, 'cola', { accion: 'detener', encargos: [await id('mapa')], por: 'falta un dato' })
  await expect(renglon(win, 'Lo de mapa')).toContainText('la IA del proyecto lo detuvo: falta un dato')
  await foto(win, 'uno-detenido-1024')
  const desborda = await ahora(win).evaluate((x) => x.scrollWidth > x.clientWidth + 1)
  expect(desborda).toBe(false)
  await win.getByRole('button', { name: 'Soltar «Lo de mapa»' }).click()
  // Detenido con su programa corriendo: también dice por qué.
  await usar(app, alfa, 'cola', { accion: 'detener', encargos: [await id('armas')], por: 'cambia el plan' })
  await expect(renglon(win, 'Lo de armas')).toContainText('lo detuvo la IA del proyecto: cambia el plan')
  await win.getByRole('button', { name: 'Soltar «Lo de armas»' }).click()
  await expect(renglon(win, 'Lo de armas')).not.toContainText('lo detuvo')
  await expect(renglon(win, 'Lo de mapa')).not.toContainText('lo detuvo')

  // Al reabrir, el mismo orden.
  await cerrarAbiertas()
  const { win: otra } = await abrir()
  await expect(titulos(otra, 'Por empezar')).toHaveText(['Lo de sonido', 'Lo de plantas'], {
    timeout: 30_000,
  })
  await expect(titulos(otra, FILA)).toHaveText(['Lo de misiones', 'Lo de mapa', CORRIDA, 'Lo de niebla'], {
    timeout: 30_000,
  })
})

test('la IA de un frente abierto a mano sale en Trabajando y se va al apagarse', async () => {
  const { win } = await abrir()
  await expect(ahora(win)).toContainText('No hay nada trabajando ni en cola')
  await win.evaluate(
    (c) =>
      void (window as unknown as { iridium: ApiIridium }).iridium
        .seguir(c, { texto: 'subagente, evaluador, en vivo y hook' })
        .catch(() => {}),
    join(datos, 'copias', 'alfa', 'ruido'),
  )
  await expect(titulos(win, 'Trabajando')).toHaveText(['Ruido'], { timeout: 20_000 })
  await expect(bloque(win, 'Trabajando')).toContainText('abierto a mano, sin encargo')
  await expect(bloque(win, 'Trabajando').locator('svg.gira')).toHaveCount(1)
  await foto(win, 'a-mano')
  await expect(ahora(win)).toContainText('No hay nada trabajando ni en cola', { timeout: 40_000 })
})
