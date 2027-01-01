// El chat dice que espera un programa (T-391, R-244, R-245), con la app abierta y el motor falso: una IA lanza un programa
// largo con `correr` y termina su turno; su chat, su mascota, las pestañas, la tarjeta, la barra de abajo y Frentes dicen
// lo mismo que su marca (T-440), y todo se va solo al terminar. También el que espera su turno. Las herramientas se usan por el conector.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import type { ApiIridium } from '../../src/compartido/puente'
import { AJUSTE_AVANCE_INICIAL } from '../../src/main/core/avance'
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
// Con la fecha acá y «Toca» en los frentes, el control no marca nada: si le devolviera algo a la IA, contestaría otra
// vez (T-409).
const ESTADO = `# Estado del proyecto

**Última actualización:** 2099-01-01

## Hito actual
10 — Operación — en curso

## Módulos
| Frente | Tipo | Paso | Estado |
|---|---|---|---|
| Armas (\`modulos/armas/estado.md\`) | sección | 7. Construcción | en curso |
| Mapa (\`modulos/mapa/estado.md\`) | sección | 7. Construcción | en curso |

## Preguntas abiertas
(ninguna)

## Próximo paso
Seguir.
`
const frente = (n: string) =>
  `# Estado del módulo: ${n}\n\n**Toca:** \`src/${n}/\`\n\n## Ruta\n- [ ] Lo que sigue de ${n} (chico, sola)\n`
/**
 * El programa largo de las pruebas: corre hasta que la prueba lo termina (T-442). Con un tiempo fijo, en una PC cargada
 * terminaba antes de que se lo mirara. Si la prueba se corta, se va solo.
 */
const LARGO = 'node largo.cjs'
const senal = () => join(datos, 'terminar-el-largo')
const programaLargo = () => `const { existsSync } = require('node:fs')
const hasta = Date.now() + 180_000
setInterval(() => {
  if (Date.now() > hasta || existsSync(${JSON.stringify(senal())}) || !existsSync(${JSON.stringify(datos)})) process.exit(0)
}, 100)
`
/** Lo que contesta `correr` al que lanzó el largo. */
let contesto: Promise<unknown> = Promise.resolve()
/**
 * Lo termina cuando `correr` ya contestó «sigue»: mientras espera (40 s), el final lo dice la herramienta y no el chat.
 */
const terminaElLargo = async () => {
  await contesto
  await writeFile(senal(), '')
}
const git = (en: string, ...args: string[]) =>
  execFileSync('git', args, { cwd: en, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()

/**
 * `pasoMs`: lo que tarda cada paso de la IA de mentira. Un encargo que responde dos veces sin pedir ni cerrar nada se
 * frena y ya no puede pedir: con pasos de 50 ms, a veces se frenaba antes de que la prueba pidiera por él (T-404).
 */
async function abrir(pasoMs = '600'): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_FALSO_PERIODO: 'cerrado',
    // Las IA de mentira siguen trabajando mientras la prueba usa sus herramientas.
    IRIDIUM_FALSO_PASO_MS: pasoMs,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abiertas.push(app)
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

const leerJson = async (archivo: string) => JSON.parse(await readFile(join(datos, archivo), 'utf8'))

/** Le habla al conector como la IA de esa carpeta. */
async function conector(app: ElectronApplication, carpeta: string, method: string, params: object) {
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
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  })
  return ((await r.json()) as { result: unknown }).result
}
async function usar(app: ElectronApplication, carpeta: string, name: string, args: object = {}) {
  const r = (await conector(app, carpeta, 'tools/call', { name, arguments: args })) as {
    content: { text: string }[]
  } | null
  return r?.content[0]?.text ?? ''
}
async function crearProyectos(...nombres: string[]) {
  for (const nombre of nombres) {
    const archivos: Record<string, string> = {
      '.proyecto.json': ficha,
      'docs/README.md': '# Docs\n\n**Framework:** 2099-01-01\n',
      'docs/estado.md': ESTADO,
      'docs/trabajo.md': '# Trabajo\n',
      'docs/10-operacion.md': '# Operación\n',
      'docs/modulos/armas/estado.md': frente('Armas'),
      'docs/modulos/mapa/estado.md': frente('Mapa'),
      'largo.cjs': programaLargo(),
    }
    for (const [ruta, texto] of Object.entries(archivos)) {
      await mkdir(join(raiz, nombre, ruta, '..'), { recursive: true })
      await writeFile(join(raiz, nombre, ruta), texto)
    }
  }
  for (const nombre of nombres) {
    const en = join(raiz, nombre)
    git(en, 'init', '-b', 'dev')
    git(en, 'config', 'user.email', 'prueba@ejemplo.com')
    git(en, 'config', 'user.name', 'Prueba')
    git(en, 'add', '-A')
    git(en, 'commit', '-m', 'primero')
  }
}
test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await crearProyectos('Alfa', 'Beta')
  await writeFile(
    join(datos, 'config.json'),
    JSON.stringify({ version: 1, raiz, mascota: { de: 'iridium', id: 'brote' } }),
  )
})

test.afterEach(async () => {
  await cerrarAbiertas()
  // Si una prueba falla con el programa corriendo, su carpeta quedaría tomada: esto lo termina.
  await writeFile(senal(), '')
  abiertas = []
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

const menu = async (win: Page, nombre: string) => {
  await win.locator('.tarjeta', { hasText: nombre }).click({ button: 'right' })
  return win.getByRole('menuitemcheckbox', { name: 'Trabaja por encargos (en prueba)' })
}

type Guardado = {
  encargos: { copia?: string; titulo: string; proyecto: string }[]
  programas: { termino?: number }[]
}
const guardado = async () => (await leerJson('encargos.json')) as Guardado
const alfa = () => join(raiz, 'Alfa')

/** Prende los encargos en un proyecto. */
async function prender(win: Page, nombre = 'Alfa') {
  await expect(win.locator('.tarjeta', { hasText: nombre })).toBeVisible({ timeout: 30_000 })
  await (await menu(win, nombre)).click()
  await expect(win.getByText(new RegExp(`${nombre} trabaja por encargos`))).toBeVisible()
}

/** Deja un encargo y espera su copia y que su IA de mentira termine el turno. */
async function dejar(app: ElectronApplication, frente: string, proyecto = alfa()): Promise<string> {
  await usar(app, proyecto, 'encargo', {
    frente,
    titulo: `Lo de ${frente}`,
    lograr: 'Que ande',
    comprobar: 'Abrirlo',
    cambia: [`src/${frente}`],
    tamano: 'chico',
  })
  const suya = async () =>
    (await guardado()).encargos.find(
      (e) => e.titulo === `Lo de ${frente}` && basename(e.proyecto) === basename(proyecto),
    )?.copia
  await expect.poll(suya, { timeout: 40_000, intervals: [50] }).toBeTruthy()
  return (await suya()) as string
}
const corre = (app: ElectronApplication, carpeta: string, orden: string) => {
  const r = usar(app, carpeta, 'correr', { orden, con: 'pruebas' }).catch(() => '')
  if (orden === LARGO) contesto = r
}

const linea = (win: Page) => win.locator('.hilo [data-espera]')
const pestana = (win: Page, nombre: string) =>
  win.getByRole('tablist', { name: 'Con quién hablas' }).getByRole('tab', { name: nombre })
/** Abre un frente en Frentes: las partes de su encargo. */
async function partesDe(win: Page, nombre: string) {
  await win.getByRole('button', { name: 'Frentes', exact: false }).first().click()
  await win.locator('.tarjeta-frente', { hasText: nombre }).click()
  return win.locator('.partes-encargo')
}
const cerrar = (win: Page) =>
  win
    .evaluate(() => void (window as unknown as { iridium: ApiIridium }).iridium.cerrarIgual())
    .catch(() => {})

test('el chat del frente dice qué espera, con mascota y sin ella, y todos los lugares lo mismo', async () => {
  test.setTimeout(150_000)
  const { app, win } = await abrir()
  await prender(win)
  const copia = await dejar(app, 'armas')
  corre(app, copia, LARGO)
  await expect.poll(async () => (await guardado()).programas.length, { timeout: 20_000 }).toBe(1)

  // Inicio: la tarjeta, la pestaña del proyecto y la barra.
  const tarjeta = win.locator('.tarjeta', { hasText: 'Alfa' })
  await expect(tarjeta).toContainText('Corren sus pruebas', { timeout: 20_000 })
  await expect(tarjeta).not.toContainText(/Trabajando|Avanzando/)
  const proy = win.locator('.proy', { hasText: 'Alfa' })
  await expect(proy).toContainText('Corren sus pruebas')
  await expect(proy).not.toContainText('Trabajando')
  await expect(win.locator('.robot-barra')).toContainText('Ninguna IA está trabajando')
  await win.locator('.programas-barra > button').click()
  await expect(win.getByRole('menuitem', { name: /Armas/ })).toContainText(
    /Corren sus pruebas hace .*\. La IA está apagada y vuelve sola/,
  )
  await win.screenshot({ path: 'test-results/t391-inicio.png' })
  await win.keyboard.press('Escape')

  // El chat del proyecto no lo muestra como suyo; el del frente, sí.
  await tarjeta.click()
  await expect(pestana(win, 'Armas')).toHaveAttribute('aria-label', /^Armas, corren sus pruebas hace/)
  await expect(linea(win)).toHaveCount(0)
  await expect(win.locator('.hilo > .linea-mascota.sola')).toHaveCount(1)
  await win.locator('aside.chat').screenshot({ path: 'test-results/t391-director-sin-nada.png' })
  await pestana(win, 'Armas').click()
  await expect(linea(win)).toHaveText(/^Corren sus pruebas hace .*\. La IA está apagada y vuelve sola\.$/)
  // La orden entera, al pasar el mouse.
  await expect(linea(win)).toHaveAttribute('title', LARGO)
  await expect(linea(win).locator('img.mascota')).toHaveAttribute('data-animacion', 'consola')
  await expect(win.locator('.hilo > .linea-mascota.sola')).toHaveCount(0)
  await expect(pestana(win, 'Armas')).toHaveAttribute('aria-label', /corren sus pruebas hace/)
  await win.locator('aside.chat').screenshot({ path: 'test-results/t391-frente-mascota.png' })

  // Al salir y volver sigue; sin mascota, solo su ícono, quieto.
  await win.keyboard.press('Control+1')
  await win.evaluate(() =>
    (window as unknown as { iridium: ApiIridium }).iridium.guardarPreferencias({ mascota: null }),
  )
  await win.reload()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await pestana(win, 'Armas').click()
  await expect(linea(win)).toContainText('Corren sus pruebas hace')
  await expect(linea(win).locator('svg')).toHaveCount(1)
  await expect(linea(win).locator('svg.gira')).toHaveCount(0)
  await expect(linea(win).locator('img')).toHaveCount(0)
  await win.locator('aside.chat').screenshot({ path: 'test-results/t391-frente-sin-mascota.png' })

  // Frentes, en su bloque.
  await win.getByRole('button', { name: 'Frentes', exact: false }).first().click()
  await expect(
    win.getByRole('region', { name: 'Ahora' }).getByRole('heading', { name: /Corre un programa/ }),
  ).toBeVisible()

  // Al terminar, la línea se va y la IA sigue sola.
  await terminaElLargo()
  await expect.poll(async () => (await guardado()).programas[0]?.termino, { timeout: 60_000 }).toBeTruthy()
  await expect(linea(win)).toHaveCount(0, { timeout: 15_000 })
  await expect(win.locator('.hilo')).toContainText('terminó', { timeout: 20_000 })
  await cerrar(win)
})

test('la pestaña del chat que corre un programa lleva el ícono quieto de la del proyecto, y la que trabaja gira en verde (T-394, T-440)', async () => {
  test.setTimeout(150_000)
  const { app, win } = await abrir('1200')
  await prender(win)
  const copia = await dejar(app, 'armas')
  corre(app, copia, LARGO)
  await expect.poll(async () => (await guardado()).programas.length, { timeout: 20_000 }).toBe(1)
  const proy = win.locator('.proy', { hasText: 'Alfa' })
  await expect(proy).toContainText('Corren sus pruebas', { timeout: 40_000 })
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  // Con algo sin leer lleva el mismo ícono, sin la × (T-399); al abrirla queda leída.
  await expect(pestana(win, 'Armas')).toHaveAttribute(
    'aria-label',
    /corren sus pruebas .*, y tiene algo sin leer$/,
  )
  await expect(pestana(win, 'Armas').locator('.marca-chat svg')).toHaveCount(1)
  await expect(pestana(win, 'Armas').locator('.marca-chat')).toHaveText(/recién|min/)
  await expect(win.getByRole('button', { name: 'Cerrar Armas' })).toHaveCount(0)
  await pestana(win, 'Armas').click()
  await expect(pestana(win, 'Armas')).not.toHaveAttribute('aria-label', /sin leer/)
  await expect(pestana(win, 'Armas')).toHaveAttribute('aria-label', /corren sus pruebas hace/)
  const icono = (l: ReturnType<Page['locator']>) =>
    l.evaluate((svg) => {
      const { color, animationName, animationDuration } = getComputedStyle(svg)
      return { dibujo: svg.innerHTML, color, animationName, animationDuration }
    })
  const marca = (nombre: string) => icono(pestana(win, nombre).locator('.marca-chat svg'))
  const delProyecto = await icono(proy.locator('.senal svg'))
  expect(delProyecto.animationName).toBe('none')
  expect(await marca('Armas')).toEqual(delProyecto)

  // El Director trabaja a la vez: el mismo ícono, en verde, como la pestaña del proyecto al trabajar.
  await pestana(win, 'Director').click()
  const cuadro = win.getByLabel('Mensaje para la IA')
  await cuadro.fill('Probalo en vivo')
  await cuadro.press('Enter')
  await expect(pestana(win, 'Director')).toHaveAttribute('aria-label', /trabajando/)
  await expect(proy).toContainText('Trabajando')
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    await win.emulateMedia({ reducedMotion })
    expect(await marca('Armas')).toEqual(delProyecto)
    const trabaja = await marca('Director')
    expect(trabaja).toEqual(await icono(proy.locator('.senal.verde svg')))
    expect(trabaja.color).not.toBe(delProyecto.color)
    await win.locator('.pestanas-chat').screenshot({ path: `test-results/t394-${reducedMotion}.png` })
  }
  await cerrar(win)
})

test('trabajar y esperar se ven aunque haya algo sin leer, y el punto llega al terminar (T-399, R-247)', async () => {
  test.setTimeout(240_000)
  const FRENTES = ['Armas', 'Mapa', 'Sonido', 'Misiones']
  for (const n of FRENTES) {
    await mkdir(join(alfa(), 'docs/modulos', n.toLowerCase()), { recursive: true })
    await writeFile(join(alfa(), 'docs/modulos', n.toLowerCase(), 'estado.md'), frente(n))
  }
  const filas = FRENTES.map(
    (n) => `| ${n} (\`modulos/${n.toLowerCase()}/estado.md\`) | sección | 7. Construcción | en curso |`,
  )
  await writeFile(
    join(alfa(), 'docs/estado.md'),
    ESTADO.replace(/\| Armas[\s\S]*?en curso \|\n\| Mapa.*\n/, `${filas.join('\n')}\n`),
  )
  git(alfa(), 'add', '-A')
  git(alfa(), 'commit', '-m', 'cuatro frentes')
  await writeFile(
    join(datos, 'config.json'),
    JSON.stringify({ version: 1, raiz, avanceSolo: { ...AJUSTE_AVANCE_INICIAL, aLaVez: 4 } }),
  )
  // Lo de fondo dura tres pasos. Con la fecha en el estado, el control no marca nada: su pedido cortaría lo de fondo.
  const { win } = await abrir('4000')
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  const copias: Record<string, string> = {}
  for (const n of FRENTES) {
    const r = await win.evaluate(
      ([p, f]) =>
        (window as unknown as { iridium: ApiIridium }).iridium.empezarParalelo(p as string, f as string),
      [alfa(), n.toLowerCase()],
    )
    expect(r.tipo === 'error' ? r.mensaje : r.tipo).toBe('ok')
  }
  for (const c of await win.evaluate(
    (p) => (window as unknown as { iridium: ApiIridium }).iridium.paralelo(p),
    alfa(),
  ))
    copias[c.nombre] = c.carpeta
  const seguir = (n: string, texto: string) =>
    win.evaluate(
      ([r, t]) =>
        void (window as unknown as { iridium: ApiIridium }).iridium.seguir(r as string, {
          texto: t as string,
        }),
      [copias[n] as string, texto],
    )
  const marca = (n: string) => pestana(win, n).locator('.marca-chat')
  const cierra = (n: string) => win.getByRole('button', { name: `Cerrar ${n}` })
  // Las cuatro terminan su primer turno sin que se miren; Misiones se lee.
  for (const n of FRENTES)
    await expect(pestana(win, n)).toHaveAttribute('aria-label', `${n}, sin leer`, { timeout: 60_000 })
  await pestana(win, 'Misiones').click()
  await pestana(win, 'Director').click()

  // Mapa deja algo de fondo y Armas vuelve a trabajar, las dos con algo sin leer.
  await seguir('Mapa', 'Corré las pruebas de fondo')
  await expect(pestana(win, 'Mapa')).toHaveAttribute(
    'aria-label',
    /^Mapa, corre lo que dejó de fondo .*, y tiene algo sin leer$/,
    { timeout: 60_000 },
  )
  await seguir('Armas', 'Hola')
  await expect(pestana(win, 'Armas')).toHaveAttribute(
    'aria-label',
    'Armas, trabajando, y tiene algo sin leer',
  )
  await expect(marca('Armas').locator('.marca-ia.trabaja svg.gira')).toHaveCount(1)
  await expect(marca('Mapa').locator('svg')).toHaveCount(1)
  await expect(marca('Mapa').locator('svg.gira')).toHaveCount(0)
  await expect(marca('Mapa').locator('.punto')).toHaveCount(0)
  await expect(marca('Sonido').locator('.punto')).toHaveCount(1)
  await expect(marca('Misiones')).toHaveCount(0)
  await win.locator('.pestanas-chat').screenshot({ path: 'test-results/t399-las-cuatro.png' })
  await win.screenshot({ path: 'test-results/t399-ventana.png' })
  // La que espera con algo sin leer no se pierde; la leída sí se puede cerrar.
  await expect(cierra('Mapa')).toHaveCount(0)
  await expect(cierra('Misiones')).toHaveCount(1)

  // Leída mientras trabaja, al salir no vuelve a decir que falta leerla.
  await pestana(win, 'Armas').click()
  await expect(pestana(win, 'Armas')).toHaveAttribute('aria-label', 'Armas, trabajando')
  await pestana(win, 'Director').click()
  await expect(pestana(win, 'Director')).toHaveAttribute('aria-selected', 'true')
  await expect(pestana(win, 'Armas')).toHaveAttribute('aria-label', 'Armas, trabajando')

  // Al terminar lo que esperaba, aparece el punto solo.
  await expect(marca('Mapa').locator('.punto')).toHaveCount(1, { timeout: 60_000 })
  await expect(pestana(win, 'Mapa')).toHaveAttribute('aria-label', 'Mapa, sin leer')
  await win.locator('.pestanas-chat').screenshot({ path: 'test-results/t399-termino.png' })
  await cerrar(win)
})

test('al abrir su frente, el encargo que corre un programa lleva su ícono quieto, y la ruedita al volver a trabajar (T-396, T-440)', async () => {
  test.setTimeout(150_000)
  // Cada paso de la IA de mentira se alcanza a ver.
  const { app, win } = await abrir('1200')
  await prender(win)
  const copia = await dejar(app, 'armas')
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  const partes = await partesDe(win, 'Armas')
  const parte = partes.locator('li').first()
  const detalle = win.locator('.mapa-int')

  // Lanza el programa con la IA todavía escribiendo: trabaja.
  corre(app, copia, LARGO)
  await expect.poll(async () => (await guardado()).programas.length, { timeout: 20_000 }).toBe(1)
  await expect(parte).toHaveClass('anda')
  await expect(parte.locator('svg.gira')).toHaveCount(1)
  await detalle.screenshot({ path: 'test-results/t396-escribe.png' })

  // Termina su turno y solo queda el programa: espera.
  await expect(parte).toHaveClass('espera', { timeout: 40_000 })
  await expect(parte).toContainText('Prepararlo en su copia, espera')
  await expect(parte).toContainText('corren sus pruebas hace')
  await expect(partes.locator('svg.gira')).toHaveCount(0)
  await detalle.screenshot({ path: 'test-results/t396-programa.png' })
  expect((await guardado()).programas[0]?.termino).toBeFalsy()

  // Termina el programa y su IA sigue: vuelve la ruedita, sola.
  await terminaElLargo()
  await expect(parte).toHaveClass('anda', { timeout: 60_000 })
  await expect(parte.locator('svg.gira')).toHaveCount(1)
  await detalle.screenshot({ path: 'test-results/t396-termino.png' })
  await cerrar(win)
})

test('el que está en la fila dice su lugar y cuál, desde el botón «En la fila»', async () => {
  test.setTimeout(120_000)
  const { app, win } = await abrir()
  await prender(win)
  const armas = await dejar(app, 'armas')
  corre(app, armas, LARGO)
  await expect.poll(async () => (await guardado()).programas.length, { timeout: 20_000 }).toBe(1)
  const mapa = await dejar(app, 'mapa')
  corre(app, mapa, 'ping -n 3 127.0.0.1')
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  // Sin pestaña: está en el botón, y desde ahí se abre. Antes, su IA termina lo que dice: hasta ahí, trabaja.
  await expect(pestana(win, 'Mapa')).toHaveCount(0, { timeout: 40_000 })
  await abrirDeLaFila(win, 'Mapa')
  await expect(pestana(win, 'Mapa')).toHaveAttribute('aria-selected', 'true')
  await expect(linea(win)).toHaveText(
    '1.º en la fila de las pruebas. La IA está apagada y vuelve sola cuando le toque.',
    { timeout: 20_000 },
  )
  await win.locator('aside.chat').screenshot({ path: 'test-results/t391-turno.png' })
  // Al abrir su frente, el de la fila y el del programa llevan su ícono quieto (T-396).
  for (const nombre of ['Mapa', 'Armas']) {
    const partes = await partesDe(win, nombre)
    await expect(partes.locator('li').first()).toHaveClass('espera')
    await expect(partes.locator('svg.gira')).toHaveCount(0)
    await win.locator('.mapa-int').screenshot({ path: `test-results/t396-turno-${nombre}.png` })
  }
  await cerrar(win)
})

/** Abre el chat de uno que está en la fila, desde su botón. */
async function abrirDeLaFila(win: Page, nombre: string) {
  await win.locator('.menu-fila > button').click()
  await win.locator('.menu-fila').getByRole('menuitem', { name: nombre }).click()
}

/** Una pregunta sin responder en Alfa: la pestaña la cuenta si nada trabaja ni espera. */
async function conPregunta() {
  await writeFile(
    join(alfa(), 'docs/estado.md'),
    ESTADO.replace('(ninguna)', '### Q-1 — ¿Rojo o azul?\n**Tipo:** consulta\n¿Cuál prefieres?'),
  )
  git(alfa(), 'commit', '-am', 'una pregunta')
}

/** La pestaña del proyecto, la tarjeta y la barra de abajo dicen que Mapa está en esa fila, y nada gira ahí. */
async function todosEsperan(win: Page, que: string, captura: string) {
  const tarjeta = win.locator('.tarjeta', { hasText: 'Alfa' })
  const proy = win.locator('.proy', { hasText: 'Alfa' })
  // Al recibir la carpeta, el chat del proyecto trabaja un momento.
  await expect(proy.locator('.senal')).toHaveAttribute('title', new RegExp(`Mapa: 1\\.º en la fila ${que}`), {
    timeout: 40_000,
  })
  await expect(proy.locator('.senal')).toHaveText(/1 en la fila/)
  await expect(proy.locator('svg.gira')).toHaveCount(0)
  // Una sola vez: el pie de los encargos no lo repite.
  await expect(tarjeta.getByText('1 en la fila')).toHaveCount(1)
  await expect(tarjeta.locator('svg.gira')).toHaveCount(0)
  await expect(win.locator('.fila-barra')).toContainText('1 en la fila')
  await win.locator('.fila-barra > button').click()
  await expect(win.getByRole('menuitem', { name: /Mapa/ })).toContainText(`1.º en la fila ${que}`)
  await win.screenshot({ path: `test-results/${captura}.png` })
  await win.keyboard.press('Escape')
}

test('la pestaña del proyecto, la tarjeta y la barra dicen que un frente espera la carpeta (T-404)', async () => {
  test.setTimeout(150_000)
  await conPregunta()
  const { app, win } = await abrir()
  await prender(win)
  // El chat primero: un frente que termina su turno sin pedir ni cerrar nada se frena y ya no puede pedir.
  await usar(app, alfa(), 'turno', { accion: 'pedir' })
  const mapa = await dejar(app, 'mapa')
  expect(await usar(app, mapa, 'turno', { accion: 'pedir' })).toContain('la tiene')
  const proy = win.locator('.proy', { hasText: 'Alfa' })
  const que = 'de la carpeta'
  await todosEsperan(win, que, 't404-carpeta')
  // Con las palabras de su pestaña del chat.
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await abrirDeLaFila(win, 'Mapa')
  await expect(pestana(win, 'Mapa')).toHaveAttribute('aria-label', new RegExp(`en la fila ${que}`))
  // Llega el turno: deja de decirlo solo.
  await usar(app, alfa(), 'turno', { accion: 'soltar' })
  await expect(proy).not.toContainText('en la fila', { timeout: 30_000 })
  await win.screenshot({ path: 'test-results/t404-llego.png' })
  await cerrar(win)
})

test('un frente que espera las pruebas que tienen otros dos proyectos también se dice (T-404, D-486)', async () => {
  test.setTimeout(180_000)
  await crearProyectos('Gama')
  await conPregunta()
  const { app, win } = await abrir()
  await prender(win)
  for (const n of ['Beta', 'Gama']) await prender(win, n)
  // Con dos proyectos corriendo las suyas se llena el tope (D-486). Mapa al último: si su IA responde dos veces sin pedir ni cerrar nada, su encargo se frena y ya no puede pedir.
  for (const [i, n] of ['Beta', 'Gama'].entries()) {
    corre(app, await dejar(app, 'armas', join(raiz, n)), LARGO)
    await expect.poll(async () => (await guardado()).programas.length, { timeout: 20_000 }).toBe(i + 1)
  }
  const mapa = await dejar(app, 'mapa')
  corre(app, mapa, 'ping -n 3 127.0.0.1')
  await todosEsperan(win, 'de las pruebas', 't404-pruebas')
  // Le toca, corre lo suyo y queda la pregunta.
  await writeFile(senal(), '')
  const proy = win.locator('.proy', { hasText: 'Alfa' })
  await expect(proy.locator('[title*="en la fila"]')).toHaveCount(0, { timeout: 60_000 })
  await expect(proy).not.toContainText(/en la fila|Corren|Trabajando/, { timeout: 60_000 })
  await cerrar(win)
})

test('el programa del chat del proyecto se dice en su chat y no en el de un frente', async () => {
  test.setTimeout(120_000)
  const { app, win } = await abrir()
  await prender(win)
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  const cuadro = win.getByLabel('Mensaje para la IA')
  // Largo, para que haya algo que tapar.
  await cuadro.fill(`Probalo en vivo${'\nUn renglón más.'.repeat(10)}`)
  await cuadro.press('Enter')
  await expect(win.getByText('Listo: dejé el estado al día.')).toBeVisible({ timeout: 20_000 })
  await win.setViewportSize({ width: 1440, height: 560 })
  await usar(app, alfa(), 'turno', { accion: 'pedir' })
  corre(app, alfa(), LARGO)
  await expect(linea(win)).toHaveText(/^Corren sus pruebas hace .*\. La IA está apagada y vuelve sola\.$/, {
    timeout: 20_000,
  })
  await expect(linea(win).locator('img.mascota')).toHaveAttribute('data-animacion', 'consola')
  await expect(win.locator('.proy', { hasText: 'Alfa' })).toContainText('Corren sus pruebas')
  await win.locator('aside.chat').screenshot({ path: 'test-results/t391-director.png' })
  await win.keyboard.press('Control+1')
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toContainText('Corren sus pruebas')
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await expect(linea(win)).toHaveCount(1)
  // Al volver se ve entera: la franja de «Pedir informe», que llega después, no la deja tapada.
  await expect(win.getByRole('button', { name: /Pedir informe/ })).toBeVisible()
  const falta = () =>
    win.locator('.hilo').evaluate((h) => Math.round(h.scrollHeight - h.scrollTop - h.clientHeight))
  await win.waitForTimeout(500)
  expect(await win.locator('.hilo').evaluate((h) => h.scrollHeight > h.clientHeight)).toBe(true)
  expect(await falta()).toBeLessThanOrEqual(1)
  // Tampoco si algo lo achica justo cuando baja solo: antes contaba como que el usuario había subido (T-409).
  await win.locator('.hilo').evaluate(async (h) => {
    // Fuera del dibujo de un cuadro, como lo que llega de verdad: el aviso de que se desplazó sale antes que el del tamaño.
    const cuadro = () =>
      new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30))))
    h.scrollTop -= 10
    await cuadro()
    const franja = document.createElement('div')
    franja.id = 'franja-de-prueba'
    franja.style.cssText = 'flex: none; height: 95px'
    h.scrollTop += 10
    h.before(franja)
    await cuadro()
  })
  expect(await falta()).toBeLessThanOrEqual(1)
  // Si subió el usuario, queda donde lo dejó.
  await win.locator('.hilo').evaluate(async (h) => {
    const cuadro = () =>
      new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30))))
    h.scrollTop -= 60
    await cuadro()
    const franja = document.getElementById('franja-de-prueba')
    if (franja) franja.style.height = '115px'
    await cuadro()
  })
  expect(await falta()).toBeGreaterThan(60)
  await win.locator('.hilo').evaluate((h) => {
    h.scrollTop = h.scrollHeight
  })
  await terminaElLargo()
  // Termina: la línea se va y Iridium despierta a la IA, que tiene la carpeta.
  await expect(linea(win)).toHaveCount(0, { timeout: 40_000 })
  await expect(win.locator('.hilo')).toContainText('la carpeta del proyecto quedó a su cargo', {
    timeout: 40_000,
  })
  await cerrar(win)
})
