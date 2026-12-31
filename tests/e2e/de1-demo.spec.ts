// DE-I1 (frente Demo, D-264, D-269): la demo en vivo de punta a punta con el motor falso, en una PC sin proyectos. El
// cartel «Un tour por la app» con el modelo barato, los once globos (cada uno junto a su marca `data-demo`: si una
// pantalla cambia y la marca falta, la prueba falla con su nombre), la ficha Demo citada y mandada por la persona, las
// preguntas sobre su idea, Continuar, la prueba con Abrir la página, la vuelta por las secciones y Quedármelo.
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { MARCAS_DEMO } from '../../src/compartido/demo'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import { abrirPregunta } from './pregunta'

let raiz: string
let datos: string

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '150',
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

/**
 * El globo del paso, junto a su marca: la marca está a la vista y el globo no quedó en la esquina. Falla con el nombre
 * de la marca que falte (el criterio de la definición).
 */
async function globo(win: Page, paso: number) {
  const g = win.locator(`[data-demo-globo="${paso}"]`)
  await expect(g, `el globo del paso ${paso}`).toBeVisible({ timeout: 15_000 })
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
  await expect(g, `el globo del paso ${paso} junto a ${marcas.join(' o ')}`).toHaveAttribute(
    'data-demo-ubicado',
    'si',
  )
  await win.screenshot({ path: `test-results/de1-paso-${paso}.png` })
  return g
}

const leerJson = async (ruta: string) => JSON.parse(await readFile(ruta, 'utf8'))

test('la demo en vivo, de punta a punta con el motor falso (DE-I1)', async () => {
  test.setTimeout(120_000)
  const { app, win } = await abrir()

  // El cartel, en lugar de la grilla vacía, con el modelo barato y lo que gasta.
  const cartel = win.getByRole('region', { name: 'La demo' })
  await expect(cartel).toContainText('Un tour por la app')
  await expect(cartel).toContainText('Con Claude Haiku')
  await expect(cartel).toContainText('casi nada de tu plan')
  await win.screenshot({ path: 'test-results/de1-cartel.png' })
  await cartel.getByRole('button', { name: 'Ver la demo' }).click()
  await expect(cartel).toHaveCount(0)

  // 1 y 2: Nuevo proyecto y su nombre.
  await globo(win, 1)
  await win.locator('[data-demo="nuevo-proyecto"]').click()
  await globo(win, 2)
  const cuadro = win.getByRole('dialog', { name: 'Nuevo proyecto' })
  // El cuadro de la demo (R-177): el tipo Demo solo y un nombre propuesto, que se puede cambiar.
  await expect(cuadro.getByRole('textbox', { name: 'Nombre' })).toHaveValue('Proyecto de demo')
  await expect(cuadro.getByRole('radio')).toHaveCount(1)
  await expect(cuadro.getByRole('radio', { name: 'Demo' })).toBeChecked()
  await cuadro.screenshot({ path: 'test-results/r177-nuevo-demo.png' })
  await cuadro.getByRole('textbox', { name: 'Nombre' }).fill('Panadería')
  await cuadro.getByRole('button', { name: 'Crear' }).click()

  // 3: el proyecto adoptado, con su marca y el modelo de la demo; la ficha Demo citada, sin mandar.
  await globo(win, 3)
  const carpeta = join(raiz, 'Panadería')
  expect((await leerJson(join(carpeta, '.proyecto.json'))).demo).toBe(true)
  expect((await leerJson(join(datos, 'config.json'))).ajustesIa[carpeta]).toEqual({
    modelo: 'haiku',
    esfuerzo: null,
  })
  await expect(win.locator('.compositor')).toContainText('Algo chico, para probar')
  await win
    .getByRole('textbox', { name: 'Mensaje para la IA' })
    .fill('una página para la panadería de mi barrio')
  await win.locator('[data-demo="enviar"]').click()

  // 4 y 5: la IA trabaja y deja dos preguntas sobre la idea; se contestan en la Bandeja.
  const g5 = await globo(win, 5)
  await expect(g5).toContainText('Elige una opción en cada pregunta')
  const preguntas = win.locator('.pregunta[data-demo="pregunta"]')
  await expect(preguntas).toHaveCount(2)
  for (const codigo of ['Q-1', 'Q-2']) {
    const q = win.locator(`.pregunta[data-q="${codigo}"]`)
    await abrirPregunta(q)
    await q.locator('.opcion-q').first().click()
    await q.getByRole('button', { name: 'Enviar' }).click()
  }

  // 6: Continuar, y la IA arma la página y deja la prueba.
  await globo(win, 6)
  await win.locator('[data-demo="continuar"]').click()
  const g7 = await globo(win, 7)
  await expect(g7.getByRole('button', { name: 'Abrir la página' })).toBeVisible()
  expect(await readFile(join(carpeta, 'index.html'), 'utf8')).toContain('Panadería')
  const prueba = win.locator('.pregunta[data-demo="prueba"]')
  await abrirPregunta(prueba)
  for (const c of await prueba.getByRole('checkbox').all()) await c.check()
  await prueba.getByRole('button', { name: 'Enviar' }).click()

  // 8 a 11: la vuelta por las secciones, un panel por vez con Continuar; el último, Terminar.
  for (const [paso, seccion] of [
    [8, 'Frentes'],
    [9, 'Ideas'],
    [10, 'Docs'],
  ] as const) {
    const g = await globo(win, paso)
    await expect(g).toContainText(seccion)
    await g.getByRole('button', { name: 'Continuar' }).click()
  }
  const g11 = await globo(win, 11)
  await g11.getByRole('button', { name: 'Terminar' }).click()
  const fin = win.getByRole('dialog', { name: 'Listo' })
  await expect(fin).toContainText('la IA construye')
  await win.screenshot({ path: 'test-results/de1-fin.png' })
  await fin.getByRole('button', { name: 'Quedármelo' }).click()
  await expect(fin).toHaveCount(0)
  await expect(win.locator('.globo-guia')).toHaveCount(0)
  expect(await leerJson(join(datos, 'demo.json'))).toEqual({
    version: 1,
    ofrecida: true,
    enCurso: null,
    guias: [],
  })

  // El proyecto queda como uno más, con la pastilla «demo».
  await win.keyboard.press('Control+1')
  await expect(win.locator('.tarjeta', { hasText: 'Panadería' }).locator('.marca-demo')).toHaveText('demo')
  await app.close()
})

test('«Ahora no»: el cartel no vuelve, y con proyectos no aparece', async () => {
  const { app, win } = await abrir()
  const cartel = win.getByRole('region', { name: 'La demo' })
  await expect(cartel).toBeVisible()
  await cartel.getByRole('button', { name: 'Ahora no' }).click()
  await expect(cartel).toHaveCount(0)
  await expect(win.getByText('Esta carpeta no tiene proyectos')).toBeVisible()
  await app.close()
  const otra = await abrir()
  await expect(otra.win.getByText('Esta carpeta no tiene proyectos')).toBeVisible()
  await expect(otra.win.getByRole('region', { name: 'La demo' })).toHaveCount(0)
  await otra.app.close()
})

test('con proyectos, la demo se ve desde Ajustes › Guías y empieza en Proyectos', async () => {
  await mkdir(join(raiz, 'Alfa'), { recursive: true })
  await writeFile(join(raiz, 'Alfa', '.proyecto.json'), JSON.stringify({ version: 1, estado: 'idea' }))
  const { app, win } = await abrir()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  await expect(win.getByRole('region', { name: 'La demo' })).toHaveCount(0)
  await win.keyboard.press('Control+,')
  await win.getByRole('dialog').getByRole('button', { name: 'Guías' }).click()
  const fila = win.locator('[data-demo="capacidad-demo"]')
  await expect(fila).toContainText('casi nada de tu plan')
  await fila.getByRole('button', { name: 'Ver la demo' }).click()
  await expect(win.getByRole('dialog', { name: 'Guías' })).toHaveCount(0)
  await globo(win, 1)
  // Saltar la demo antes de crear el proyecto la termina sin preguntar: no hay nada que borrar ni guardar.
  await win.locator('[data-demo-globo="1"]').getByRole('button', { name: 'Saltar la demo' }).click()
  await expect(win.locator('.globo-guia')).toHaveCount(0)
  await app.close()
})

test('Saltar la demo con el proyecto creado: Borrar lo manda a la papelera y vuelve a Proyectos (R-180)', async () => {
  test.setTimeout(60_000)
  const papelera = await mkdtemp(join(tmpdir(), 'iridium-e2e-papelera-'))
  process.env.IRIDIUM_PAPELERA = papelera
  try {
    const { app, win } = await abrir()
    await win.getByRole('region', { name: 'La demo' }).getByRole('button', { name: 'Ver la demo' }).click()
    await globo(win, 1)
    await win.locator('[data-demo="nuevo-proyecto"]').click()
    await globo(win, 2)
    await win.getByRole('dialog', { name: 'Nuevo proyecto' }).getByRole('button', { name: 'Crear' }).click()
    const g3 = await globo(win, 3)
    const carpeta = join(raiz, 'Proyecto de demo')
    expect((await leerJson(join(carpeta, '.proyecto.json'))).demo).toBe(true)
    await g3.getByRole('button', { name: 'Saltar la demo' }).click()
    const fin = win.getByRole('dialog', { name: 'Salir de la demo' })
    await expect(fin.getByRole('button', { name: 'Quedármelo' })).toBeVisible()
    await win.screenshot({ path: 'test-results/r180-fin-borrar.png' })
    await fin.getByRole('button', { name: 'Borrar' }).click()
    await expect(fin).toHaveCount(0)
    await expect(win.locator('.globo-guia')).toHaveCount(0)
    await expect.poll(() => readFile(join(carpeta, '.proyecto.json'), 'utf8').catch(() => null)).toBeNull()
    expect(await leerJson(join(datos, 'demo.json'))).toEqual({
      version: 1,
      ofrecida: true,
      enCurso: null,
      guias: [],
    })
    await expect(win.locator('.tarjeta', { hasText: 'Proyecto de demo' })).toHaveCount(0)
    await app.close()
  } finally {
    delete process.env.IRIDIUM_PAPELERA
  }
})
