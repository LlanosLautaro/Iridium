// T-478 (R-256) con la app abierta: tocar Esperar en el cartel de reiniciar no lo trae otra vez. Una IA que dejó algo de
// fondo ya no dice «Trabajando», pero reiniciar la corta: la ventana creía que no quedaba nadie, pedía reiniciar y el
// cartel volvía. Y el cartel solo sale cuando el usuario toca algo.
import { rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import type { ApiIridium } from '../../src/compartido/puente'
import { git, Mundo } from './t430-ayuda'

type Ventana = { iridium: ApiIridium }
let m: Mundo
const beta = () => join(m.raiz, 'Beta')
const barra = (win: Page) => win.locator('.actualizar-it')
const cartel = (win: Page) => win.getByRole('alertdialog')

test.beforeEach(async () => {
  m = new Mundo()
  // Sin encargos: los frentes se abren a mano. Sin framework, el control no le escribe a la IA al terminar su turno.
  await m.preparar({ porEncargos: [] })
  await rm(join(beta(), 'docs', 'README.md'))
  await writeFile(
    join(beta(), 'docs', 'scripts.md'),
    '# Scripts\n\n## Quedarse corriendo\nComo un servidor.\n**Ejecutar:** `ping -t 127.0.0.1`\n',
  )
  for (const f of ['armas', 'mapa'])
    await writeFile(
      join(beta(), 'docs', 'modulos', f, 'estado.md'),
      `# Estado del módulo: ${f}\n\n**Toca:** \`src/${f}/\`\n\n## Ruta\n- [ ] Lo que sigue (chico, sola)\n`,
    )
  git(beta(), 'add', '-A')
  git(beta(), 'commit', '-qm', 'sin framework')
})
test.afterEach(async () => {
  const como = test.info()
  if (como.status !== como.expectedStatus) await m.dejarRastro(como.outputDir)
  await m.limpiar()
})

/** Con los plazos de verdad (o `no`): en lo que dura la prueba, la versión no entra sola por su cuenta. */
const abrir = (solo = '', pasoMs = '2000') =>
  m.abrir({ IRIDIUM_ACTUALIZAR_SOLO: solo, IRIDIUM_FALSO_PASO_MS: pasoMs })

const seguir = (win: Page, ruta: string, texto: string) =>
  win.evaluate(
    ([r, t]) => void (window as unknown as Ventana).iridium.seguir(r as string, { texto: t as string }),
    [ruta, texto],
  )
const detener = (win: Page, ruta: string) =>
  win.evaluate((r) => (window as unknown as Ventana).iridium.detener(r), ruta)

async function frente(win: Page, nombre: string): Promise<string> {
  const copias = await win.evaluate(
    async ([p, f]) => {
      const { iridium } = window as unknown as Ventana
      const r = await iridium.empezarParalelo(p as string, f as string)
      if (r.tipo === 'error') throw new Error(r.mensaje)
      return iridium.paralelo(p as string)
    },
    [beta(), nombre],
  )
  return copias.find((c) => c.carpeta.toLowerCase().includes(nombre))?.carpeta as string
}

/** Cuenta cada vez que sale el cartel, aunque dure un instante, y mira si alguien trabajaba al final. */
async function vigilar(win: Page): Promise<{ veces: number; ocupada: boolean }> {
  const visto = { veces: 0, ocupada: false }
  await win.exposeFunction('anotarCartel', () => void visto.veces++)
  await win.exposeFunction('anotarOcupada', (si: boolean) => {
    visto.ocupada = si
  })
  await win.evaluate(() => {
    const w = window as unknown as { anotarCartel(): void; anotarOcupada(si: boolean): void }
    let habia = false
    let ocupada = false
    new MutationObserver(() => {
      const hay = document.querySelector('[role="alertdialog"]') !== null
      if (hay && !habia) w.anotarCartel()
      habia = hay
      const o = document.querySelector('.trabajando-barra') !== null
      if (o !== ocupada) w.anotarOcupada(o)
      ocupada = o
    }).observe(document.body, { childList: true, subtree: true })
  })
  return visto
}

const cerroSola = (app: ElectronApplication, timeout = 60_000) =>
  expect.poll(() => m.seCerro(app), { timeout }).toBe(true)

test('con frentes trabajando, Esperar cierra el cartel y no vuelve; reinicia cuando queda todo quieto', async () => {
  test.setTimeout(180_000)
  const { app, win } = await abrir()
  const armas = await frente(win, 'armas')
  const mapa = await frente(win, 'mapa')
  await m.versionLista('aaa1111')
  const actualizar = barra(win).getByRole('button', { name: 'Actualizar' })
  await expect(actualizar).toBeVisible({ timeout: 15_000 })
  const visto = await vigilar(win)
  await seguir(win, armas, 'Algo de fondo')
  await expect(win.locator('.trabajando-barra')).toContainText('trabajando')
  await actualizar.click()
  await expect(cartel(win)).toContainText('está trabajando')
  await cartel(win).screenshot({ path: 'test-results/t478-cartel.png' })
  await cartel(win).getByRole('button', { name: 'Esperar' }).click()
  await expect(cartel(win)).toHaveCount(0)

  // Terminó su turno y espera lo de fondo: reiniciar la cortaría. No se pregunta de nuevo; la barra dice qué espera.
  await expect(win.locator('.trabajando-barra')).toContainText('Ninguna IA está trabajando', {
    timeout: 30_000,
  })
  await win.waitForTimeout(1500)
  expect(visto.veces).toBe(1)
  await expect(barra(win)).toContainText('se reinicia solo: espera', { timeout: 10_000 })
  await win.locator('.estado-barra').screenshot({ path: 'test-results/t478-espera.png' })
  // Mientras esa termina, empieza otra.
  await seguir(win, mapa, 'Algo')
  await cerroSola(app)
  expect(visto).toEqual({ veces: 1, ocupada: false })
  expect(await m.registro()).not.toContain('Cerrar igual')
  await m.puesta('aaa1111')
})

test('con una consola abierta, Esperar la espera: no pregunta de nuevo ni la corta', async () => {
  test.setTimeout(120_000)
  const { app, win } = await abrir()
  await m.versionLista('aaa1111')
  await expect(barra(win).getByRole('button', { name: 'Actualizar' })).toBeVisible({ timeout: 15_000 })
  const visto = await vigilar(win)
  await win.locator('.tarjeta', { hasText: 'Beta' }).click()
  await win
    .getByRole('navigation', { name: 'Secciones del proyecto' })
    .getByRole('button', { name: 'Scripts' })
    .click()
  await win.getByRole('button', { name: 'Ejecutar «Quedarse corriendo»' }).click()
  await expect(win.locator('.senal-consolas')).toHaveText('1 corriendo', { timeout: 15_000 })
  await seguir(win, beta(), 'Algo')
  await expect(win.locator('.trabajando-barra')).toContainText('trabajando')
  await barra(win).getByRole('button', { name: 'Actualizar' }).click()
  await cartel(win).getByRole('button', { name: 'Esperar' }).click()
  await expect(win.locator('.trabajando-barra')).toHaveCount(0, { timeout: 30_000 })
  await win.waitForTimeout(5000)
  expect(visto.veces).toBe(1)
  expect(m.seCerro(app)).toBe(false)
  await expect(barra(win)).toContainText('espera que termine la consola')

  const id = await win.evaluate(async () => {
    const { iridium } = window as unknown as Ventana
    return (await iridium.consolas())[0]?.id as string
  })
  await win.evaluate((i) => (window as unknown as Ventana).iridium.cerrarConsola(i), id)
  await cerroSola(app, 20_000)
})

test('el cartel no sale solo: la versión que se pidió armar está lista con una IA trabajando y la espera', async () => {
  test.setTimeout(150_000)
  await writeFile(join(m.codigo, 'cambio.txt'), '1')
  git(m.codigo, 'add', 'cambio.txt')
  git(m.codigo, 'commit', '-qm', 'algo nuevo')
  const { app, win } = await abrir('no', '60000')
  const visto = await vigilar(win)
  await barra(win).getByRole('button', { name: 'Actualizar' }).click({ timeout: 20_000 })
  await expect(barra(win)).toContainText('Actualizando…')
  await seguir(win, beta(), 'Algo lento')
  await expect(win.locator('.trabajando-barra')).toContainText('trabajando')
  await m.versionLista(git(m.codigo, 'rev-parse', '--short', 'HEAD'))
  const espera = async () =>
    visto.veces > 0 || (await barra(win).innerText()).includes('espera que termine la IA de Beta')
  await expect.poll(espera, { timeout: 70_000 }).toBe(true)
  await win.waitForTimeout(3000)
  expect(visto.veces).toBe(0)
  expect(m.seCerro(app)).toBe(false)
  await detener(win, beta())
  await cerroSola(app, 20_000)
  expect(visto.veces).toBe(0)
})

test('después de Esperar, Actualizar vuelve a preguntar y Cancelar deja de esperar', async () => {
  test.setTimeout(120_000)
  const { app, win } = await abrir('', '60000')
  await m.versionLista('aaa1111')
  const actualizar = barra(win).getByRole('button', { name: 'Actualizar' })
  await expect(actualizar).toBeVisible({ timeout: 15_000 })
  await seguir(win, beta(), 'Algo lento')
  await expect(win.locator('.trabajando-barra')).toContainText('trabajando')
  await actualizar.click()
  await cartel(win).getByRole('button', { name: 'Esperar' }).click()
  await expect(barra(win)).toContainText('se reinicia solo: espera')
  await actualizar.click()
  await cartel(win).getByRole('button', { name: 'Cancelar' }).click()
  await expect(barra(win)).not.toContainText('se reinicia solo')
  await detener(win, beta())
  await expect(win.locator('.trabajando-barra')).toHaveCount(0)
  await win.waitForTimeout(5000)
  expect(m.seCerro(app)).toBe(false)
  await expect(cartel(win)).toHaveCount(0)
})
