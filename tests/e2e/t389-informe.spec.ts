// T-389 con la app abierta y el motor falso: el botón del informe de avance, lo que queda anotado al terminar la respuesta,
// pedirlo escribiendo (la herramienta del conector), detenerlo, y leer uno anterior.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string
let alfa: string
let abiertas: ElectronApplication[] = []

const git = (...args: string[]) =>
  execFileSync('git', args, { cwd: alfa, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
const commit = (que: string) => git('commit', '--allow-empty', '-m', que)

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_FALSO_PASO_MS: '700',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abiertas.push(app)
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

/** La lista, pedida con la herramienta como lo haría la IA de esa carpeta. */
async function herramienta(app: ElectronApplication): Promise<string> {
  const c = await app.evaluate(
    (_e, r) =>
      (globalThis as { conexionIridium?: (r: string) => unknown }).conexionIridium?.(r) as {
        url: string
        llave: string
      },
    alfa,
  )
  const r = await fetch(c.url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${c.llave}` },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name: 'informe_avance', arguments: {} },
    }),
  })
  return ((await r.json()) as { result: { content: { text: string }[] } }).result.content[0]?.text ?? ''
}
const guardados = async (): Promise<{ lista: string; respuesta: string }[]> => {
  const t = await readFile(join(datos, 'informes.json'), 'utf8').catch(() => null)
  return t ? ((Object.values(JSON.parse(t).proyectos)[0] as { informes: [] })?.informes ?? []) : []
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  for (const nombre of ['Alfa', 'Beta']) {
    await mkdir(join(raiz, nombre, 'docs'), { recursive: true })
    await writeFile(join(raiz, nombre, 'docs', 'README.md'), '# Docs\n\n**Framework:** 2099-01-01\n')
    await writeFile(
      join(raiz, nombre, 'docs', 'estado.md'),
      '# Estado\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n',
    )
    await writeFile(join(raiz, nombre, 'docs', 'trabajo.md'), '# Trabajo\n')
  }
  alfa = join(raiz, 'Alfa')
  git('init', '-b', 'dev')
  git('config', 'user.email', 'prueba@ejemplo.com')
  git('config', 'user.name', 'Prueba')
  git('add', '-A')
  commit('commit cero')
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})
test.afterEach(async () => {
  await cerrarAbiertas()
  await Promise.all(abiertas.map((a) => a.close().catch(() => {})))
  abiertas = []
  for (const c of [raiz, datos])
    await rm(c, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('se pide con el botón, queda anotado, sigue al reabrir y se vuelve a leer', async () => {
  test.setTimeout(150_000)
  let { app, win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  const fila = win.locator('.fila-informe')
  const boton = fila.getByRole('button', { name: 'Pedir informe' })
  await expect(fila).toContainText('Todavía no pediste un informe')
  await expect(fila.locator('.punto.acento')).toBeVisible()

  // Queda citado, sin enviar.
  await boton.click()
  await expect(win.locator('.compositor')).toContainText('Informe El primero')
  await expect(boton).toBeDisabled()
  await expect(win.locator('.turno.usuario')).toHaveCount(0)
  await win.getByRole('button', { name: 'Enviar', exact: true }).click()
  const detener = win.getByRole('button', { name: 'Detener' })
  await expect(detener).toBeVisible()
  // Lo que pasa mientras escribe es del próximo.
  commit('mientras escribía')
  await expect(detener).toHaveCount(0, { timeout: 30_000 })
  await expect.poll(async () => (await guardados()).length).toBe(1)
  await expect(win.locator('.hilo')).not.toContainText('Lo que falta en esta lista')
  await expect(fila).toContainText('hay novedades')
  await win.screenshot({ path: 'test-results/t389-con-novedades.png' })

  // Detenido no cuenta.
  await boton.click()
  await win.getByRole('button', { name: 'Enviar', exact: true }).click()
  await detener.click()
  await expect(detener).toHaveCount(0)
  await win.waitForTimeout(800)
  expect(await guardados()).toHaveLength(1)

  // Escrito: la IA usa la herramienta, y queda anotado igual.
  await win.getByLabel('Mensaje para la IA').fill('qué hay de nuevo')
  await win.keyboard.press('Enter')
  await expect(detener).toBeVisible()
  const lista = await herramienta(app)
  expect(lista).toContain('mientras escribía')
  expect(lista).not.toContain('commit cero')
  await expect.poll(async () => (await guardados()).length, { timeout: 30_000 }).toBe(2)
  await expect(fila).toContainText('nada nuevo')
  await win.screenshot({ path: 'test-results/t389-sin-novedades.png' })
  // Ya anotado, no arranca otro, aunque la IA siga corrigiendo lo que devolvió el control.
  expect(await herramienta(app)).toContain('no escribió en este turno')

  // Con la IA trabajando, cerrar la ventana pregunta.
  await expect(detener).toHaveCount(0, { timeout: 30_000 })
  await app.close()
  ;({ app, win } = await abrir())
  await expect(win.locator('.fila-informe')).toContainText(/Último informe: hoy .*nada nuevo/, {
    timeout: 30_000,
  })
  await win.locator('.fila-informe').getByRole('button', { name: 'Informes anteriores' }).click()
  await win.getByRole('menuitem', { name: /Informe nº 1/ }).click()
  const cuadro = win.getByRole('dialog', { name: /Informe de avance nº 1/ })
  await cuadro.getByText('La lista que juntó Iridium').click()
  await expect(cuadro).toContainText('commit cero')
  // Lo que se le indica a la IA no se le muestra al usuario.
  await expect(cuadro).not.toContainText(/díselo/i)
  await win.screenshot({ path: 'test-results/t389-anterior.png' })
  await cuadro.getByRole('button', { name: 'Pedirlo otra vez' }).click()
  await expect(cuadro).toHaveCount(0)
  await expect(win.locator('.compositor')).toContainText('Informe Otra vez')
})

test('la marca es de cada proyecto y un proyecto sin nada nuevo se entiende', async () => {
  const { win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Beta' }).click()
  const fila = win.locator('.fila-informe')
  await expect(fila).toContainText('Todavía no pediste un informe')
  await expect(fila.locator('.punto.acento')).toHaveCount(0)
  await fila.getByRole('button', { name: 'Pedir informe' }).click()
  await win.getByRole('button', { name: 'Enviar', exact: true }).click()
  await expect.poll(async () => (await guardados()).length, { timeout: 30_000 }).toBe(1)
  expect((await guardados())[0]?.lista).toContain('No hay nada nuevo')
  // Con la IA trabajando, cerrar la ventana pregunta.
  await expect(win.getByRole('button', { name: 'Detener' })).toHaveCount(0, { timeout: 30_000 })
})
