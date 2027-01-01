// DE-I2 (frente Demo, D-264, `ux.md` › Estados): la versión grabada, los cortes y retomar, con el motor falso. Un corte
// de conexión en el paso 4 sigue con la grabada (la panadería de ejemplo) hasta la prueba; sin sesión de ninguna IA, la
// grabada desde el cartel trae la idea escrita; a los «4 minutos» (acá, dos segundos) el globo dice que tarda y Esperar
// sigue; al cerrar y abrir Iridium, el cuadro de retomar.
import { mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { MARCAS_DEMO } from '../../src/compartido/demo'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import { abrirPregunta } from './pregunta'

let raiz: string
let datos: string

async function abrir(extra: Record<string, string> = {}): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '150',
    ...extra,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

test.afterEach(cerrarAbiertas)

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})

/** El globo del paso, junto a su marca (falla con el nombre de la marca que falte). */
async function globo(win: Page, paso: number, captura?: string) {
  const g = win.locator(`[data-demo-globo="${paso}"]`)
  await expect(g, `el globo del paso ${paso}`).toBeVisible({ timeout: 20_000 })
  const marcas = MARCAS_DEMO[paso] ?? []
  const alguna = async () =>
    (
      await Promise.all(
        marcas.map((m) =>
          win
            .locator(`[data-demo="${m}"]`)
            .first()
            .isVisible()
            .catch(() => false),
        ),
      )
    ).some(Boolean)
  await expect.poll(alguna, { message: `la marca ${marcas.join(' o ')} del paso ${paso}` }).toBe(true)
  if (captura) await win.screenshot({ path: `test-results/${captura}.png` })
  return g
}

/** Ver la demo (o la grabada) desde el cartel y crear el proyecto: queda en el paso 3. */
async function hastaElPaso3(win: Page, boton: 'Ver la demo' | 'Ver la versión grabada') {
  const cartel = win.getByRole('region', { name: 'La demo' })
  await cartel.getByRole('button', { name: boton }).click()
  await globo(win, 1)
  await win.locator('[data-demo="nuevo-proyecto"]').click()
  await globo(win, 2)
  await win.getByRole('dialog', { name: 'Nuevo proyecto' }).getByRole('button', { name: 'Crear' }).click()
  return globo(win, 3)
}

/** Contesta las preguntas de la Bandeja con la opción de cada letra. */
async function contestar(win: Page, letras: ('A' | 'B')[]) {
  const preguntas = win.locator('.pregunta[data-demo="pregunta"]')
  await expect(preguntas).toHaveCount(letras.length)
  const codigos = await preguntas.evaluateAll((l) => l.map((e) => e.getAttribute('data-q') ?? ''))
  for (const [i, codigo] of codigos.entries()) {
    const q = win.locator(`.pregunta[data-q="${codigo}"]`)
    await abrirPregunta(q)
    await q
      .locator('.opcion-q')
      .nth(letras[i] === 'B' ? 1 : 0)
      .click()
    await q.getByRole('button', { name: 'Enviar' }).click()
  }
}

const carpeta = () => join(raiz, 'Proyecto de demo')
const leerJson = async (ruta: string) => JSON.parse(await readFile(ruta, 'utf8'))

test('se corta la conexión en el paso 4: sigue con la versión grabada hasta la prueba (DE-I2)', async () => {
  test.setTimeout(120_000)
  const { app, win } = await abrir()
  await hastaElPaso3(win, 'Ver la demo')
  // «sin red»: el Claude falso reintenta y termina sin conexión, como el real.
  await win.getByRole('textbox', { name: 'Mensaje para la IA' }).fill('una página para mi banda, sin red')
  await win.locator('[data-demo="enviar"]').click()
  const corte = win.locator('.globo-guia.corte')
  await expect(corte).toContainText('Se cortó la conexión con Claude', { timeout: 20_000 })
  await expect(corte.getByRole('button', { name: 'Reintentar' })).toBeVisible()
  await win.screenshot({ path: 'test-results/de2-corte.png' })
  await corte.getByRole('button', { name: 'Seguir con la versión grabada' }).click()

  // 5: las preguntas de la panadería, en el proyecto de la persona y con el modelo grabado.
  const g5 = await globo(win, 5, 'de2-grabada-paso-5')
  await expect(g5).toContainText('Versión grabada')
  expect((await leerJson(join(datos, 'config.json'))).ajustesIa[carpeta()]).toEqual({
    modelo: 'grabada:demo',
    esfuerzo: null,
  })
  await expect(
    win.locator('.pregunta[data-demo="pregunta"]', { hasText: '¿Qué se ve primero' }),
  ).toBeVisible()
  await contestar(win, ['B', 'B'])

  // 6 y 7: Continuar va a la grabada, que arma la página con lo elegido y deja la prueba.
  await globo(win, 6)
  await win.locator('[data-demo="continuar"]').click()
  await globo(win, 7, 'de2-grabada-paso-7')
  const pagina = await readFile(join(carpeta(), 'index.html'), 'utf8')
  expect(pagina).toContain('Panadería del Barrio')
  expect(pagina).toContain('Mandar el pedido por WhatsApp')
  const prueba = win.locator('.pregunta[data-demo="prueba"]')
  await abrirPregunta(prueba)
  for (const c of await prueba.getByRole('checkbox').all()) await c.check()
  await prueba.getByRole('button', { name: 'Enviar' }).click()
  await globo(win, 8)
  expect((await leerJson(join(datos, 'demo.json'))).enCurso).toMatchObject({ paso: 8, modo: 'grabada' })
  await app.close()
})

test('sin sesión de ninguna IA, la versión grabada desde el cartel trae la idea de ejemplo escrita', async () => {
  test.setTimeout(90_000)
  const { app, win } = await abrir({ IRIDIUM_FALSO_ESTADO: 'sin-sesion' })
  const cartel = win.getByRole('region', { name: 'La demo' })
  await expect(cartel).toContainText('Sin sesión de Claude ni de ChatGPT')
  await expect(cartel.getByRole('button', { name: 'Ver la demo' })).toBeDisabled()
  await expect(cartel.getByRole('button', { name: 'Ver la versión grabada' })).toHaveClass(/principal/)
  await win.screenshot({ path: 'test-results/de2-cartel-sin-sesion.png' })
  const g3 = await hastaElPaso3(win, 'Ver la versión grabada')
  await expect(g3).toContainText('la idea de ejemplo ya está escrita')
  await expect(win.getByRole('textbox', { name: 'Mensaje para la IA' })).toHaveValue(
    'Una página para la panadería de mi barrio',
  )
  await win.screenshot({ path: 'test-results/de2-grabada-paso-3.png' })
  await win.locator('[data-demo="enviar"]').click()
  await globo(win, 5)
  await contestar(win, ['A', 'A'])
  await globo(win, 6)
  await win.locator('[data-demo="continuar"]').click()
  await globo(win, 7)
  const pagina = await readFile(join(carpeta(), 'index.html'), 'utf8')
  expect(pagina.indexOf('Lunes a sábado')).toBeLessThan(pagina.indexOf('Hoy en el mostrador'))
  expect(pagina).not.toContain('WhatsApp')
  await app.close()
})

test('tarda más de lo normal: el globo lo dice, Esperar sigue y las preguntas llegan igual', async () => {
  test.setTimeout(90_000)
  const { app, win } = await abrir({ IRIDIUM_DEMO_TARDA_MS: '1500' })
  await hastaElPaso3(win, 'Ver la demo')
  // «lento»: cada paso del Claude falso tarda diez veces más.
  await win.getByRole('textbox', { name: 'Mensaje para la IA' }).fill('una página lento')
  await win.locator('[data-demo="enviar"]').click()
  const tarda = win.locator('.globo-guia.tarda')
  await expect(tarda).toContainText('Está tardando más de lo normal', { timeout: 20_000 })
  await win.screenshot({ path: 'test-results/de2-tardando.png' })
  await tarda.getByRole('button', { name: 'Esperar' }).click()
  await expect(win.locator('.globo-guia.tarda')).toHaveCount(0)
  await globo(win, 5)
  // La IA todavía escribe su última línea: se cierra sin el cuadro de «Cerrar igual».
  await app.evaluate(({ app: a }) => a.exit(0))
})

test('al abrir Iridium con la demo a medio hacer, el cuadro de retomar: Seguir vuelve al paso', async () => {
  test.setTimeout(90_000)
  const primera = await abrir()
  await hastaElPaso3(primera.win, 'Ver la demo')
  await primera.app.close()

  const { app, win } = await abrir()
  const retomar = win.getByRole('dialog', { name: 'Dejaste la demo en el paso 3' })
  await expect(retomar).toBeVisible({ timeout: 15_000 })
  await expect(win.locator('.globo-guia')).toHaveCount(0)
  await win.screenshot({ path: 'test-results/de2-retomar.png' })
  await retomar.getByRole('button', { name: 'Seguir' }).click()
  await expect(retomar).toHaveCount(0)
  await globo(win, 3)
  // Salir de la demo desde el globo: el cuadro final, con el proyecto.
  await win.locator('[data-demo-globo="3"]').getByRole('button', { name: 'Saltar la demo' }).click()
  await win
    .getByRole('dialog', { name: 'Salir de la demo' })
    .getByRole('button', { name: 'Quedármelo' })
    .click()
  await expect(win.locator('.globo-guia')).toHaveCount(0)
  await app.close()
})
