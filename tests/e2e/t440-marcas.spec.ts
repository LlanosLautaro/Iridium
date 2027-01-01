// Una marca por estado, la misma en todos lados (T-440, T-439, D-479; maqueta `esperas`), con la app abierta y el motor
// falso en dos proyectos: una IA encendida, un programa corriendo, tres en la fila y uno sin empezar. Lo único que gira
// es la encendida.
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
let abiertas: ElectronApplication[] = []
type Ventana = { iridium: ApiIridium }

const FRENTES = ['Armas', 'Sonido', 'Mapa', 'Misiones', 'Niebla', 'Orden']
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

**Última actualización:** 2099-01-01

## Hito actual
10 — Operación — en curso

## Módulos
| Frente | Tipo | Paso | Estado |
|---|---|---|---|
${FRENTES.map((n) => `| ${n} (\`modulos/${n.toLowerCase()}/estado.md\`) | sección | 7. Construcción | en curso |`).join('\n')}

## Preguntas abiertas
(ninguna)

## Próximo paso
Seguir.
`
const senal = (n: string) => join(datos, `terminar-${n}`)
/** Corre hasta que la prueba lo termina, para que no dependa de lo cargada que esté la PC (T-442). */
const programa = () => `const { existsSync } = require('node:fs')
const hasta = Date.now() + 180_000
setInterval(() => {
  if (Date.now() > hasta || existsSync(${JSON.stringify(join(datos, 'terminar-'))} + process.argv[2]) || !existsSync(${JSON.stringify(datos)})) process.exit(0)
}, 100)
`
const git = (en: string, ...args: string[]) => execFileSync('git', args, { cwd: en, stdio: 'ignore' })

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  for (const nombre of ['Alfa', 'Beta']) {
    const en = join(raiz, nombre)
    const archivos: Record<string, string> = {
      '.proyecto.json': ficha,
      'docs/README.md': '# Docs\n\n**Framework:** 2099-01-01\n',
      'docs/estado.md': ESTADO,
      'docs/trabajo.md': '# Trabajo\n',
      'docs/10-operacion.md': '# Operación\n',
      'largo.cjs': programa(),
      ...Object.fromEntries(
        FRENTES.map((n) => [
          `docs/modulos/${n.toLowerCase()}/estado.md`,
          `# Estado del módulo: ${n}\n\n**Toca:** \`src/${n}/\`\n\n## Ruta\n- [ ] Lo que sigue de ${n} (chico, sola)\n`,
        ]),
      ),
    }
    for (const [ruta, texto] of Object.entries(archivos)) {
      await mkdir(join(en, ruta, '..'), { recursive: true })
      await writeFile(join(en, ruta), texto)
    }
    git(en, 'init', '-b', 'dev')
    git(en, 'config', 'user.email', 'prueba@ejemplo.com')
    git(en, 'config', 'user.name', 'Prueba')
    git(en, 'add', '-A')
    git(en, 'commit', '-m', 'primero')
  }
  await writeFile(
    join(datos, 'config.json'),
    JSON.stringify({
      version: 1,
      raiz,
      avanceSolo: { ...AJUSTE_AVANCE_INICIAL, aLaVez: 4 },
      porEncargos: ['Alfa', 'Beta'].map((n) => ({ ruta: join(raiz, n), avance: false })),
    }),
  )
})

test.afterEach(async () => {
  await cerrarAbiertas()
  abiertas = []
  for (const n of ['uno', 'dos']) await writeFile(senal(n), '')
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
    IRIDIUM_FALSO_PASO_MS: '1200',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abiertas.push(app)
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  return { app, win }
}

async function usar(app: ElectronApplication, carpeta: string, name: string, args: object) {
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
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name, arguments: args },
    }),
  })
  return JSON.stringify(await r.json())
}
type Guardado = {
  encargos: { id: string; proyecto: string; frente: string; copia?: string; pide?: object }[]
  programas: { termino?: number }[]
}
const guardado = async () => JSON.parse(await readFile(join(datos, 'encargos.json'), 'utf8')) as Guardado
const suyo = async (proyecto: string, frente: string) =>
  (await guardado()).encargos.find((e) => e.proyecto.endsWith(proyecto) && e.frente === frente)
const encargar = (app: ElectronApplication, proyecto: string, frente: string, mas: object = {}) =>
  usar(app, join(raiz, proyecto), 'encargo', {
    frente,
    titulo: `Lo de ${frente}`,
    lograr: 'Que ande',
    comprobar: 'Abrirlo',
    cambia: [`src/${frente}`],
    tamano: 'chico',
    ...mas,
  })
async function empezado(app: ElectronApplication, proyecto: string, frente: string): Promise<string> {
  await encargar(app, proyecto, frente)
  await expect.poll(async () => (await suyo(proyecto, frente))?.copia, { timeout: 40_000 }).toBeTruthy()
  return (await suyo(proyecto, frente))?.copia as string
}
const correr = (app: ElectronApplication, copia: string, cual: string) =>
  usar(app, copia, 'correr', { orden: `node largo.cjs ${cual}`, con: 'pruebas' }).catch(() => '')
/** Un frente que pide las pruebas y queda en la fila. */
async function aLaFila(app: ElectronApplication, proyecto: string, frente: string) {
  const copia = await empezado(app, proyecto, frente)
  void correr(app, copia, 'dos')
  await expect.poll(async () => !!(await suyo(proyecto, frente))?.pide, { timeout: 20_000 }).toBe(true)
}
const programas = async () => (await guardado()).programas.filter((p) => !p.termino).length

const robot = (win: Page) => win.locator('.robot-barra > button')
const programasBarra = (win: Page) => win.locator('.programas-barra > button')
const filaBarra = (win: Page) => win.locator('.fila-barra > button')
const proy = (win: Page, n: string) => win.locator('.barra-proyectos .proy', { hasText: n })
const tarjeta = (win: Page, n: string) => win.locator('.tarjeta', { hasText: n })
const pestana = (win: Page, n: string) =>
  win.getByRole('tablist', { name: 'Con quién hablas' }).getByRole('tab', { name: new RegExp(`^${n}, `) })
const enLista = (win: Page, n: string) => win.locator(`.tarjeta-frente[data-clave="${n.toLowerCase()}"]`)
const boton = (win: Page) => win.locator('.menu-fila > button')
const FILA = (n: number) =>
  `${n}.º en la fila de las pruebas. La IA está apagada y vuelve sola cuando le toque`
const foto = (win: Page, n: string) => win.screenshot({ path: `test-results/t440-${n}.png` })

test('una encendida, un programa, tres en la fila y uno sin empezar: gira solo la encendida', async () => {
  test.setTimeout(240_000)
  const { app, win } = await abrir()
  // La misma orden ya corrió una vez, corta: se sabe cuánto suele tardar.
  await writeFile(senal('uno'), '')
  const sonido = await empezado(app, 'Alfa', 'sonido')
  await correr(app, sonido, 'uno')
  await rm(senal('uno'))
  const contesto = correr(app, sonido, 'uno')
  await expect.poll(programas, { timeout: 20_000 }).toBe(1)
  for (const f of ['mapa', 'misiones', 'niebla']) await aLaFila(app, 'Alfa', f)
  const de = (await suyo('Alfa', 'sonido'))?.id
  await encargar(app, 'Alfa', 'orden', { despuesDe: [de] })
  // Las de mentira terminan su turno; después, en Beta, una que sigue encendida mientras se mira.
  await expect(robot(win)).toHaveText('0 Ninguna IA está trabajando', { timeout: 60_000 })
  await expect(filaBarra(win)).toHaveText(/^3 en la fila/)
  await expect(robot(win).locator('.senal.verde')).toHaveCount(0)
  await expect(
    win.locator('.barra-proyectos svg.gira, .tarjeta svg.gira, .estado-barra svg.gira'),
  ).toHaveCount(0)
  await foto(win, 'nadie-trabaja')
  const beta = join(raiz, 'Beta')
  // Le escribe varias veces: lo que no entra en un turno queda en la cola y sigue con lo próximo.
  const escribir = () =>
    win.evaluate(
      (r) => void (window as unknown as Ventana).iridium.seguir(r, { texto: 'Probalo en vivo' }),
      beta,
    )
  await escribir()
  await expect(proy(win, 'Beta')).toContainText('Trabajando')

  // Inicio: las dos tarjetas, las dos pestañas y el robot.
  await expect(robot(win)).toHaveText('1 1 IA trabajando')
  await expect(robot(win).locator('.senal.verde')).toHaveText('1')
  await expect(programasBarra(win)).toHaveText('1 1 programa corriendo')
  await expect(filaBarra(win)).toHaveText(/^3 en la fila/)
  await expect(win.locator('.trabajando-barra .senal.verde')).toHaveCount(1)
  await expect(proy(win, 'Beta').locator('svg.gira')).toHaveCount(1)
  await expect(tarjeta(win, 'Beta').locator('svg.gira')).toHaveCount(1)
  for (const l of [proy(win, 'Alfa'), tarjeta(win, 'Alfa')]) {
    await expect(l).toContainText('Corren sus pruebas')
    await expect(l.locator('svg.gira')).toHaveCount(0)
    await expect(l.locator('.senal.verde')).toHaveCount(0)
  }
  // Con un programa, la fila y lo que falta empezar se leen enteros: nada queda fuera de la tarjeta.
  await expect(tarjeta(win, 'Alfa')).toContainText('1 por empezar')
  const cortado = await tarjeta(win, 'Alfa')
    .locator('.senales-t')
    .evaluate((l) => [l, ...l.children].some((x) => x.scrollWidth > x.clientWidth + 1))
  expect(cortado).toBe(false)
  await foto(win, 'inicio')
  await robot(win).click()
  const menu = win.locator('.trabajando-barra').getByRole('menu')
  // La lista del robot, solo las encendidas; los programas y la fila, cada uno en la suya (R-254).
  for (const [abre, titulo, quienes, giran] of [
    [robot, 'Trabajando1', ['Director'], 1],
    [programasBarra, 'Corre un programa1', ['Sonido'], 0],
    [filaBarra, 'En la fila de las pruebas3', ['Mapa', 'Misiones', 'Niebla'], 0],
  ] as const) {
    if (abre !== robot) await abre(win).click()
    await expect(menu.locator('.titulo-menu')).toHaveText([titulo])
    await expect(menu.locator('.titulo-fila')).toHaveText([...quienes])
    await expect(menu.locator('svg.gira')).toHaveCount(giran)
    await foto(win, `barra-${titulo.split(' ')[0]}`)
    await win.keyboard.press('Escape')
  }

  // El chat de Alfa: el programa en su pestaña, los de la fila en el botón, en orden.
  await escribir()
  await tarjeta(win, 'Alfa').click()
  await expect(pestana(win, 'Sonido')).toHaveAttribute(
    'title',
    /^Corren sus pruebas hace .*; suelen tardar .*\. La IA está apagada y vuelve sola/,
  )
  for (const n of ['Mapa', 'Misiones', 'Niebla']) await expect(pestana(win, n)).toHaveCount(0)
  await expect(boton(win)).toHaveText('En la fila 3')
  await expect(win.locator('.pestanas-chat svg.gira')).toHaveCount(0)
  await boton(win).click()
  const lista = win.locator('.menu-fila').getByRole('menuitem')
  await expect(lista.locator('.titulo-fila')).toHaveText(['Mapa', 'Misiones', 'Niebla'])
  await expect(lista.locator('.marca-ia')).toHaveText(['1.º', '2.º', '3.º'])
  await foto(win, 'fila')
  await lista.nth(1).click()
  await expect(pestana(win, 'Misiones')).toHaveAttribute('aria-selected', 'true')
  await expect(pestana(win, 'Misiones').locator('.marca-chat')).toHaveText('2.º')
  await expect(win.locator('.hilo [data-espera="fila"]')).toHaveText(`${FILA(2)}.`)
  await expect(boton(win)).toHaveText('En la fila 3')
  await foto(win, 'chat-fila')
  await pestana(win, 'Sonido').click()
  await expect(pestana(win, 'Misiones')).toHaveCount(0)
  await expect(win.locator('.hilo [data-espera="programa"]')).toHaveText(/^Corren sus pruebas hace .*\.$/)

  // Frentes: la marca de cada uno en la lista y los cuatro bloques de Ahora.
  await win.getByRole('button', { name: 'Frentes', exact: false }).first().click()
  await enLista(win, 'Sonido').waitFor()
  await expect(enLista(win, 'Sonido').locator('.marca-ia[data-estado="programa"]')).toHaveCount(1)
  for (const [i, n] of ['Mapa', 'Misiones', 'Niebla'].entries()) {
    await expect(enLista(win, n).locator('.marca-ia')).toHaveText(`${i + 1}.º`)
    await expect(enLista(win, n).locator('.marca-ia')).toHaveAttribute('title', FILA(i + 1))
  }
  await expect(enLista(win, 'Orden').locator('.marca-ia')).toHaveCount(0)
  await win.getByRole('tab', { name: 'Ahora' }).click()
  const ahora = win.getByRole('region', { name: 'Ahora' })
  const bloque = (n: string) => ahora.getByRole('heading', { name: n })
  for (const n of ['Corre un programa 1', 'En la fila de las pruebas 3', 'Por empezar 1'])
    await expect(bloque(n)).toBeVisible()
  await expect(ahora.getByRole('progressbar', { name: 'De lo que suele tardar' })).toHaveCount(1)
  await expect(ahora).toContainText('Su IA está apagada. Vuelve sola cuando le toca.')
  await expect(ahora).toContainText(/Mapa · pidió las pruebas a las \d+:\d\d/)
  await expect(ahora.locator('svg.gira')).toHaveCount(0)
  await foto(win, 'frentes')

  // Termina el programa: le toca al primero, que sale del botón y pasa a su pestaña.
  await contesto
  await writeFile(senal('uno'), '')
  await expect(boton(win)).toHaveText('En la fila 2', { timeout: 60_000 })
  await expect(pestana(win, 'Mapa')).toHaveCount(1)
  await boton(win).click()
  await expect(lista.locator('.titulo-fila')).toHaveText(['Misiones', 'Niebla'])
  await expect(lista.locator('.marca-ia')).toHaveText(['1.º', '2.º'])
  await foto(win, 'le-toco')
})

test('sin nadie trabajando y con fila, nada gira ni está en verde', async () => {
  test.setTimeout(180_000)
  const { app, win } = await abrir()
  // Las pruebas van de a una por proyecto (D-486): para que Beta solo tenga fila, la suya es la de la carpeta.
  await usar(app, join(raiz, 'Beta'), 'turno', { accion: 'pedir' })
  for (const f of ['mapa', 'misiones']) {
    await usar(app, await empezado(app, 'Beta', f), 'turno', { accion: 'pedir' })
    await expect.poll(async () => !!(await suyo('Beta', f))?.pide, { timeout: 20_000 }).toBe(true)
  }
  await expect(robot(win)).toHaveText('0 Ninguna IA está trabajando', { timeout: 60_000 })
  await expect(filaBarra(win)).toHaveText(/^2 en la fila/)
  // Beta solo tiene fila: el reloj quieto y cuántos.
  await expect(proy(win, 'Beta').locator('.senal')).toHaveText(/2 en la fila/)
  await expect(tarjeta(win, 'Beta')).toContainText('2 en la fila')
  await expect(win.locator('.barra-proyectos .senal.verde, .tarjeta .senal.verde')).toHaveCount(0)
  await expect(robot(win).locator('.senal.verde')).toHaveCount(0)
  await expect(
    win.locator('.barra-proyectos svg.gira, .tarjeta svg.gira, .estado-barra svg.gira'),
  ).toHaveCount(0)
  await foto(win, 'solo-fila-inicio')
  await tarjeta(win, 'Beta').click()
  await win.getByRole('button', { name: 'Frentes', exact: false }).first().click()
  await win.getByRole('tab', { name: 'Ahora' }).click()
  await expect(boton(win)).toHaveText('En la fila 2')
  await expect(win.locator('main svg.gira, .pestanas-chat svg.gira')).toHaveCount(0)
  await expect(win.locator('.marca-ia.trabaja')).toHaveCount(0)
  await foto(win, 'solo-fila-frentes')
})
