// DE-I3 (frente Demo, D-264, `ux.md` › Puntos de entrada y salida): Ajustes › Guías › Demo con Cambiar el modelo
// y Empezar de nuevo, y borrar el proyecto de la demo desde el menú de su tarjeta (que termina la demo en curso). Con el
// motor falso.
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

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
  await mkdir(join(raiz, 'Alfa'), { recursive: true })
  await writeFile(join(raiz, 'Alfa', '.proyecto.json'), JSON.stringify({ version: 1, estado: 'idea' }))
})

const leerJson = async (ruta: string) => JSON.parse(await readFile(ruta, 'utf8'))

async function capacidades(win: Page) {
  await win.keyboard.press('Control+,')
  await win.getByRole('dialog').getByRole('button', { name: 'Guías' }).click()
  return win.locator('[data-demo="capacidad-demo"]')
}

test('Capacidades › Demo: Cambiar el modelo, Seguir y Empezar de nuevo', async () => {
  test.setTimeout(60_000)
  const { app, win } = await abrir()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  let fila = await capacidades(win)
  await expect(fila).toContainText('Claude Haiku: casi nada de tu plan')
  await fila.getByRole('button', { name: 'Cambiar' }).click()
  await win.getByRole('menuitem', { name: /Opus/ }).click()
  await expect(fila).toContainText('Claude Opus: No sé cuánto gasta este modelo')
  await win.screenshot({ path: 'test-results/de3-capacidades.png' })
  await fila.getByRole('button', { name: 'Ver la demo' }).click()
  await expect(win.locator('[data-demo-globo="1"]')).toBeVisible({ timeout: 15_000 })
  expect((await leerJson(join(datos, 'demo.json'))).enCurso).toMatchObject({ paso: 1, modelo: 'opus' })

  // Con el proyecto creado, Capacidades dice en qué paso va y deja Seguir o Empezar de nuevo.
  await win.locator('[data-demo="nuevo-proyecto"]').click()
  await win.getByRole('dialog', { name: 'Nuevo proyecto' }).getByRole('button', { name: 'Crear' }).click()
  await expect(win.locator('[data-demo-globo="3"]')).toBeVisible({ timeout: 15_000 })
  const carpeta = join(raiz, 'Proyecto de demo')
  expect((await leerJson(join(datos, 'config.json'))).ajustesIa?.[carpeta]).toMatchObject({ modelo: 'opus' })
  fila = await capacidades(win)
  await expect(fila).toContainText('Vas por el paso 3')
  await expect(fila).toContainText('Claude Opus')
  // El globo no queda encima de Ajustes.
  await expect(win.locator('.globo-guia')).toHaveCount(0)
  await expect(fila.getByRole('button', { name: 'Seguir con la demo' })).toBeVisible()
  await win.screenshot({ path: 'test-results/de3-capacidades-en-curso.png' })
  await fila.getByRole('button', { name: 'Empezar de nuevo' }).click()
  await expect(win.locator('[data-demo-globo="1"]')).toBeVisible({ timeout: 15_000 })
  expect((await leerJson(join(datos, 'demo.json'))).enCurso).toMatchObject({ paso: 1, ruta: null })
  // Aquel proyecto queda como uno más, con su marca.
  expect((await leerJson(join(carpeta, '.proyecto.json'))).demo).toBe(true)
  await app.close()
})

test('borrar el proyecto de la demo desde el menú de su tarjeta termina la demo en curso', async () => {
  test.setTimeout(60_000)
  const papelera = await mkdtemp(join(tmpdir(), 'iridium-e2e-papelera-'))
  process.env.IRIDIUM_PAPELERA = papelera
  try {
    const carpeta = join(raiz, 'Proyecto de demo')
    await mkdir(join(carpeta, 'docs'), { recursive: true })
    await writeFile(
      join(carpeta, '.proyecto.json'),
      JSON.stringify({ version: 1, estado: 'idea', demo: true }),
    )
    await writeFile(
      join(datos, 'demo.json'),
      JSON.stringify({
        version: 1,
        ofrecida: true,
        enCurso: {
          paso: 3,
          modo: 'vivo',
          ruta: carpeta,
          modelo: 'haiku',
          esfuerzo: null,
          desde: Date.now(),
          preguntas: [],
          prueba: null,
        },
      }),
    )
    const { app, win } = await abrir()
    // Al abrir, el cuadro de retomar: Seguir abre el proyecto; Inicio vuelve a la grilla con la demo en curso.
    await win.getByRole('dialog').getByRole('button', { name: 'Seguir', exact: true }).click()
    await win.getByRole('button', { name: 'Inicio' }).click()
    const tarjeta = win.locator('.tarjeta', { hasText: 'Proyecto de demo' })
    await expect(tarjeta).toBeVisible()
    // La pastilla «demo» se lee entera aunque el nombre no entre (T-269, Q-475).
    const pastilla = tarjeta.locator('.marca-demo')
    await expect(pastilla).toHaveText('demo')
    const entra = await pastilla.evaluate((el) => {
      const caja = el.getBoundingClientRect()
      const nombre = el.closest('.nombre')?.getBoundingClientRect()
      if (!nombre) return false
      return el.scrollWidth <= el.clientWidth + 1 && caja.right <= nombre.right + 1 && caja.width > 20
    })
    expect(entra).toBe(true)
    await tarjeta.screenshot({ path: 'test-results/t269-pastilla-demo.png' })
    await tarjeta.click({ button: 'right' })
    await win.getByRole('menuitem', { name: 'Borrar el proyecto de la demo…' }).click()
    const cuadro = win.getByRole('alertdialog', { name: '¿Borrar «Proyecto de demo»?' })
    await expect(cuadro).toContainText('Es el proyecto que creó la demo. La demo termina')
    await expect(cuadro).toContainText('papelera de Windows')
    await expect(win.locator('.globo-guia')).toHaveCount(0)
    await win.screenshot({ path: 'test-results/de3-borrar-tarjeta.png' })
    await cuadro.getByRole('button', { name: 'Borrar', exact: true }).click()
    await expect(cuadro).toHaveCount(0)
    await expect(tarjeta).toHaveCount(0)
    await expect.poll(() => readFile(join(carpeta, '.proyecto.json'), 'utf8').catch(() => null)).toBeNull()
    await expect.poll(async () => (await leerJson(join(datos, 'demo.json'))).enCurso).toBeNull()
    await expect(win.locator('.globo-guia')).toHaveCount(0)
    await app.close()
  } finally {
    delete process.env.IRIDIUM_PAPELERA
  }
})
