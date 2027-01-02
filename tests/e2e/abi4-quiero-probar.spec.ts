// «Quiero probar» con la app abierta (T-472, AB-I4, `modulos/abrir/turno-usuario.md`): dos proyectos corren programas de
// mentira, que terminan cuando la prueba lo dice. Los tiempos del turno van 60 veces más rápido: 10 minutos son 10 segundos.
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import type { ApiIridium } from '../../src/compartido/puente'
import { Mundo } from './t430-ayuda'

const RAPIDO = { IRIDIUM_TURNO_RAPIDO: '60', IRIDIUM_ACTUALIZAR_SOLO: 'no' }
/** Deja dicho que empezó y termina cuando aparece su archivo, o solo a los dos minutos. */
const PROGRAMA = `const fs = require('node:fs')
const [, , nombre] = process.argv
const en = (fin) => require('node:path').join(__dirname, nombre + fin)
fs.writeFileSync(en('.empezo'), String(process.pid))
const desde = Date.now()
const r = setInterval(() => {
  if (fs.existsSync(en('.termina')) || Date.now() - desde > 120000) { console.log('listo'); clearInterval(r) }
}, 100)
`

let m: Mundo
let beta: string
test.beforeEach(async () => {
  m = new Mundo()
  await m.preparar()
  beta = join(m.raiz, 'Beta')
  const config = JSON.parse(await readFile(join(m.datos, 'config.json'), 'utf8'))
  config.porEncargos = [m.alfa, beta].map((ruta) => ({ ruta, avance: false }))
  await writeFile(join(m.datos, 'config.json'), JSON.stringify(config))
  await writeFile(join(m.datos, 'programa.cjs'), PROGRAMA)
})
test.afterEach(async ({ browserName: _ }, info) => {
  if (info.status !== info.expectedStatus) await m.dejarRastro(info.outputDir)
  for (const n of ['uno', 'dos', 'tres', 'cuatro', 'cinco']) await termina(n).catch(() => {})
  await m.limpiar()
})

const termina = (n: string) => writeFile(join(m.datos, `${n}.termina`), '')
const empezo = (n: string) => existsSync(join(m.datos, `${n}.empezo`))
const correr = (app: ElectronApplication, copia: string, n: string) =>
  m.usar(app, copia, 'correr', { orden: `node "${join(m.datos, 'programa.cjs')}" ${n}`, con: 'pruebas' })
const dejar = async (app: ElectronApplication, proyecto: string, frente: string, titulo: string) => {
  const dicho = await m.usar(app, proyecto, 'encargo', {
    frente,
    titulo,
    lograr: 'Que ande',
    comprobar: 'Abrirlo',
    cambia: [`src/${frente}`],
    tamano: 'chico',
  })
  return m.copiaDe(/E-\d+/.exec(dicho)?.[0] as string)
}
const avisos = (app: ElectronApplication) =>
  app.evaluate(
    () =>
      (globalThis as { avisosDeWindows?: { titulo: string; botones?: string[] }[] }).avisosDeWindows ?? [],
  )
const boton = (win: Page) => win.locator('.tu-boton')
const panel = (win: Page) => win.getByRole('dialog', { name: 'Tu turno con la PC' })
const aviso = (win: Page) => win.locator('[data-aviso-turno]')
const foto = async (win: Page, nombre: string) => {
  const en = process.env.ABI4_FOTOS
  if (!en) return
  await mkdir(en, { recursive: true })
  // Que termine de entrar el panel o el aviso.
  await win.waitForTimeout(400)
  await win.screenshot({ path: join(en, `${nombre}.png`) })
}
/** Con un encargo en marcha, Iridium pregunta antes de cerrarse: se cierra igual. */
const cerrar = async ({ app, win }: { app: ElectronApplication; win: Page }) => {
  const cerro = app.waitForEvent('close')
  await win
    .evaluate(() => (window as unknown as { iridium: ApiIridium }).iridium.cerrarIgual())
    .catch(() => {})
  await cerro
}
/** Una corrida de ayer: así la app sabe cuánto suele tardar. */
const conCorridaDeAntes = async (proyecto: string, n: string, minutos: number) => {
  const archivo = join(m.datos, 'encargos.json')
  const d = JSON.parse(await readFile(archivo, 'utf8').catch(() => '{"version":1,"proximo":1}'))
  const nacio = Date.now() - 86_400_000
  d.programas = [
    ...(d.programas ?? []),
    {
      pid: 1,
      nacio,
      hijos: [],
      orden: `node "${join(m.datos, 'programa.cjs')}" ${n}`,
      carpeta: proyecto,
      proyecto,
      encargo: 'E-0',
      turno: 'pruebas',
      salida: 'x.log',
      ordenTermino: nacio + minutos * 60_000,
      termino: nacio + minutos * 60_000,
      codigo: 0,
    },
  ]
  for (const k of ['encargos', 'turnos', 'pedidosChat', 'despertares']) d[k] ??= []
  await writeFile(archivo, JSON.stringify(d))
}
/** Nada cortado ni encimado: cada cosa de la barra y del panel entra entera en la ventana. */
const entra = async (win: Page, cual: string) => {
  const { width, height } = win.viewportSize() ?? { width: 0, height: 0 }
  const c = await win.locator(cual).first().boundingBox()
  expect(c, cual).not.toBeNull()
  if (!c) return
  expect(c.x, cual).toBeGreaterThanOrEqual(0)
  expect(c.y, cual).toBeGreaterThanOrEqual(0)
  expect(c.x + c.width, cual).toBeLessThanOrEqual(width)
  expect(c.y + c.height, cual).toBeLessThanOrEqual(height)
  const corta = await win
    .locator(cual)
    .first()
    .evaluate((x) => x.scrollWidth > x.clientWidth + 1)
  expect(corta, `${cual} cortado`).toBe(false)
}

test('pedirla con dos proyectos corriendo: no empieza nada más, avisa al liberarse y la fila sigue en su orden', async () => {
  test.setTimeout(150_000)
  await conCorridaDeAntes(m.alfa, 'uno', 20)
  await conCorridaDeAntes(beta, 'dos', 6)
  const { app, win } = await m.abrir(RAPIDO)
  await expect(boton(win)).toHaveText('Quiero probar')
  // Cada uno corre apenas tiene su copia: una IA de mentira que no pide nada queda frenada enseguida.
  const c1 = await dejar(app, m.alfa, 'armas', 'Las armas de mano')
  await correr(app, c1, 'uno')
  await correr(app, await dejar(app, beta, 'mapa', 'El mapa del bosque'), 'dos')
  await expect.poll(() => empezo('uno') && empezo('dos'), { timeout: 20_000 }).toBe(true)
  await expect(boton(win)).toHaveText('Quiero probar · te toca en unos 20 min')
  await boton(win).click()
  await expect(panel(win)).toContainText('La PC está ocupada')
  await expect(panel(win)).toContainText('Las armas de mano')
  await expect(panel(win)).toContainText('Alfa · faltan unos 20 min')
  await expect(panel(win)).toContainText('El mapa del bosque')
  await expect(panel(win)).toContainText('Beta · faltan unos 6 min')
  await foto(win, '1-ocupada')

  // Con la PC pedida, otras dos de los dos proyectos: ninguna empieza.
  await panel(win).getByRole('button', { name: 'Quiero probar' }).click()
  await expect(boton(win)).toHaveText('Te toca en unos 20 min')
  await expect(panel(win).getByRole('button', { name: 'Dejar de esperar' })).toBeVisible()
  await foto(win, '2-espera')
  const c3 = await dejar(app, m.alfa, 'mapa', 'Las calles')
  expect(await correr(app, c3, 'tres')).toContain('a que el usuario termine de probar')
  await correr(app, await dejar(app, beta, 'armas', 'El arco'), 'cuatro')
  await win.keyboard.press('Escape')
  await expect(panel(win)).toHaveCount(0)
  await expect(boton(win)).toBeFocused()

  await termina('dos')
  await win.waitForTimeout(2_000)
  expect(empezo('cuatro')).toBe(false)
  await expect(boton(win)).toContainText('Te toca')
  await termina('uno')
  await expect(boton(win)).toContainText('Tu turno', { timeout: 30_000 })
  await expect(aviso(win)).toContainText('La PC es tuya')
  expect((await avisos(app)).filter((a) => a.titulo === 'La PC es tuya')).toHaveLength(1)
  await foto(win, '3-te-toca')
  // La carpeta se sigue dando.
  expect(await m.usar(app, c1, 'turno', { accion: 'pedir' })).toContain('Tienes la carpeta')
  await win.waitForTimeout(2_000)
  expect(['tres', 'cuatro'].filter(empezo)).toEqual([])
  await m.usar(app, c1, 'turno', { accion: 'soltar' })

  await aviso(win).getByRole('button', { name: 'Soltar la PC' }).click()
  await expect(boton(win)).toContainText('Quiero probar')
  for (const n of ['tres', 'cuatro']) {
    await expect.poll(() => empezo(n), { timeout: 30_000 }).toBe(true)
    await termina(n)
  }
})

test('la pregunta por el olvido: sale en los tres lugares, seguir la conserva y sin respuesta se suelta', async () => {
  test.setTimeout(150_000)
  const { app, win } = await m.abrir(RAPIDO)
  const copia = await dejar(app, m.alfa, 'armas', 'Las armas de mano')
  await boton(win).click()
  await panel(win).getByRole('button', { name: 'Quiero probar' }).click()
  await expect(boton(win)).toHaveText('Tu turno')
  await expect(panel(win)).toContainText('La PC es tuya')
  await win.keyboard.press('Escape')
  // Sin nadie en la fila no pregunta.
  await win.waitForTimeout(12_000)
  await expect(boton(win)).toHaveText(/^Tu turno/)
  await correr(app, copia, 'uno')
  await expect(boton(win)).toHaveText('¿Sigues probando?', { timeout: 15_000 })
  await expect(aviso(win)).toContainText('1 encargo espera la PC')
  expect((await avisos(app)).at(-1)).toMatchObject({
    titulo: '¿Sigues probando?',
    botones: ['Sigo probando', 'Soltar la PC'],
  })
  await foto(win, '4-pregunta')
  await aviso(win).getByRole('button', { name: 'Sigo probando' }).click()
  await expect(boton(win)).toHaveText(/^Tu turno/)
  // A los 30 vuelve a preguntar; sin respuesta en 10 se suelta, lo dice y corre lo que esperaba.
  await expect(boton(win)).toHaveText('¿Sigues probando?', { timeout: 45_000 })
  expect(empezo('uno')).toBe(false)
  await expect(aviso(win)).toContainText('Se soltó la PC', { timeout: 20_000 })
  await foto(win, '5-se-solto')
  await expect.poll(() => empezo('uno'), { timeout: 20_000 }).toBe(true)
})

test('cerrar y abrir Iridium conserva el turno, y también el lugar de quien esperaba', async () => {
  test.setTimeout(150_000)
  // Sin apurar: con los tiempos cortos, las dos horas de espera pasarían mientras abre.
  const normal = { IRIDIUM_ACTUALIZAR_SOLO: 'no' }
  const uno = await m.abrir(normal)
  const copia = await dejar(uno.app, m.alfa, 'armas', 'Las armas de mano')
  await boton(uno.win).click()
  await panel(uno.win).getByRole('button', { name: 'Quiero probar' }).click()
  await expect(boton(uno.win)).toHaveText('Tu turno')
  await correr(uno.app, copia, 'uno')
  await cerrar(uno)

  const dos = await m.abrir(normal)
  await expect(boton(dos.win)).toHaveText(/^Tu turno/)
  await dos.win.waitForTimeout(3_000)
  expect(empezo('uno')).toBe(false)
  await boton(dos.win).click()
  await panel(dos.win).getByRole('button', { name: 'Soltar la PC' }).click()
  await expect.poll(() => empezo('uno'), { timeout: 30_000 }).toBe(true)
  await expect(boton(dos.win)).toContainText('no se sabe cuánto falta')
  await panel(dos.win).getByRole('button', { name: 'Quiero probar' }).click()
  await expect(boton(dos.win)).toHaveText('Te toca cuando termine')
  await cerrar(dos)

  const tres = await m.abrir(normal)
  await expect(boton(tres.win)).toHaveText('Te toca cuando termine')
  await termina('uno')
  await expect(boton(tres.win)).toContainText('Tu turno', { timeout: 40_000 })
})

test('está primero en la barra en todas las secciones y entra entero a los dos tamaños', async () => {
  await conCorridaDeAntes(m.alfa, 'uno', 20)
  const { app, win } = await m.abrir(RAPIDO)
  await correr(app, await dejar(app, m.alfa, 'armas', 'Las armas de mano, con un título bien largo'), 'uno')
  await expect(boton(win)).toContainText('te toca en')
  for (const [ancho, alto] of [
    [1440, 900],
    [1024, 700],
  ] as const) {
    await win.setViewportSize({ width: ancho, height: alto })
    await boton(win).click()
    await entra(win, '.tu-boton')
    await entra(win, '.tu-panel')
    await foto(win, `6-${ancho}`)
    await win.keyboard.press('Escape')
  }
  for (const seccion of ['Ideas', 'Biblioteca', 'Ajustes']) {
    await win.getByRole('button', { name: seccion, exact: true }).first().click()
    await expect(boton(win)).toBeVisible()
    expect(await win.locator('.estado-barra > *').first().getAttribute('class')).toBe('tu-turno')
  }
})
