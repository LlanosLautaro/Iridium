// T-430 con la app abierta: una IA que no termina no deja entrar la versión. Los encargos no empiezan nada, sale el aviso
// que la nombra y, si sigue, se sueltan un rato; cuando termina, Iridium se reinicia y todo sigue.
import { rm } from 'node:fs/promises'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import type { ApiIridium } from '../../src/compartido/puente'
import { Mundo } from './t430-ayuda'

let m: Mundo
test.beforeEach(async () => {
  m = new Mundo()
  await m.preparar()
})
test.afterEach(async () => {
  const como = test.info()
  if (como.status !== como.expectedStatus) await m.dejarRastro(como.outputDir)
  await m.limpiar()
})

test('por entrar, los encargos en cola no empiezan; al terminar la IA se reinicia y siguen', async () => {
  test.setTimeout(150_000)
  const { app, win } = await m.abrir({ IRIDIUM_FALSO_PASO_MS: '60000' })
  await m.escribirle(win, 'Beta')
  await m.versionLista('aaa1111')
  const barra = win.locator('.actualizar-it')
  await expect(barra).toContainText('espera que termine la IA de Beta', { timeout: 12_000 })
  await expect(barra).toContainText('por entrar: espera que termine la IA de Beta', { timeout: 40_000 })
  await win.locator('.estado-barra').screenshot({ path: 'test-results/t430-por-entrar.png' })

  expect(await m.dejar(app, 'armas')).toContain('Espera a que entre la versión nueva de Iridium')
  expect(await m.dejar(app, 'mapa')).toContain('Espera a que entre la versión nueva de Iridium')
  await win.waitForTimeout(4000)
  expect((await m.guardado()).encargos.map((e) => e.estado)).toEqual(['cola', 'cola'])

  // La IA termina (acá, detenida): entra sin preguntar.
  await win.evaluate(
    (r) => (window as unknown as { iridium: ApiIridium }).iridium.detener(r),
    `${m.raiz}\\Beta`,
  )
  await expect.poll(() => m.seCerro(app), { timeout: 30_000 }).toBe(true)
  expect((await m.guardado()).encargos.map((e) => e.estado)).toEqual(['cola', 'cola'])
  await m.puesta('aaa1111')

  await m.abrir()
  await m.copiaDe('E-1')
  await m.copiaDe('E-2')
})

test('si la IA no termina, sale el aviso con Actualizar ahora y después los encargos se sueltan', async () => {
  test.setTimeout(150_000)
  const { app, win } = await m.abrir({ IRIDIUM_FALSO_PASO_MS: '60000' })
  await m.escribirle(win, 'Beta')
  await m.versionLista('aaa1111')
  const barra = win.locator('.actualizar-it')
  await expect(barra).toContainText('por entrar:', { timeout: 45_000 })
  await m.dejar(app, 'armas')

  const aviso = win.locator('[data-aviso-entrada]')
  await expect(aviso).toContainText('La versión nueva de Iridium no pudo entrar', { timeout: 40_000 })
  await expect(aviso).toContainText('Falta que termine la IA de Beta')
  await aviso.screenshot({ path: 'test-results/t430-aviso.png' })
  expect((await m.encargo('E-1'))?.estado).toBe('cola')
  // Actualizar ahora pregunta antes de cortarla; Cancelar deja todo como estaba.
  await aviso.getByRole('button', { name: 'Actualizar ahora' }).click()
  const dialogo = win.getByRole('alertdialog')
  await expect(dialogo).toContainText('Beta está trabajando')
  await dialogo.getByRole('button', { name: 'Cancelar' }).click()
  await expect(aviso).toHaveCount(0)

  // Se sueltan: el que esperaba empieza, y la barra dice cuándo vuelve a probar.
  await m.copiaDe('E-1')
  expect(m.seCerro(app)).toBe(false)
  await expect(barra.locator('.motivo.espera')).toHaveAttribute('title', /vuelve a probar a las \d+:\d\d/)
})

test('la barra nombra de quién es lo que quedó de fondo, sin cortarlo', async () => {
  test.setTimeout(120_000)
  // Sin framework, el control no le escribe al terminar el turno: un mensaje corta lo de fondo del motor falso.
  await rm(join(m.raiz, 'Beta', 'docs', 'README.md'))
  // Lo de fondo dura tres pasos y empieza después del turno: el plazo, 30 segundos, se cumple mientras corre.
  const { win } = await m.abrir({ IRIDIUM_FALSO_PASO_MS: '6000', IRIDIUM_ACTUALIZAR_SOLO: 'x60' })
  await m.escribirle(win, 'Beta', 'Algo de fondo')
  await m.versionLista('aaa1111')
  const espera = win.locator('.actualizar-it .motivo.espera')
  await expect(espera).toHaveText('por entrar: espera que termine lo de fondo de la IA de Beta', {
    timeout: 80_000,
  })
  await win.setViewportSize({ width: 1100, height: 800 })
  expect(await espera.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true)
  await win.locator('.estado-barra').screenshot({ path: 'test-results/t430-de-fondo.png' })
})
