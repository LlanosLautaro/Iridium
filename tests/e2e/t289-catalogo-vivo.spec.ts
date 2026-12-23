// T-289 con la app abierta (ux-biblioteca.md › BI-3): los catálogos de estilos y movimiento de la biblioteca de verdad, vivos
// en su entrada, con «Verlo sin movimiento», menos movimiento de Windows y la ventana en su ancho mínimo.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, type Page, test } from '@playwright/test'
import { armarCarpetaClaude } from '../muestras/carpeta-claude'

let base: string
let app: ElectronApplication | null = null
let win: Page

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-catalogo-'))
  const raiz = join(base, 'PROYECTOS')
  const datos = join(base, 'datos')
  await armarCarpetaClaude(join(base, '.claude'), join(raiz, '.iridium', 'Skills'), join(base, 'afuera'))
  await mkdir(join(raiz, 'Alfa'), { recursive: true })
  await writeFile(
    join(raiz, 'Alfa', '.proyecto.json'),
    JSON.stringify({ version: 1, estado: 'en-desarrollo' }),
  )
  await mkdir(datos, { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_CLAUDE: join(base, '.claude'),
    IRIDIUM_BIBLIOTECA: resolve('recursos/plugins/iridium/skills/biblioteca'),
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  app = await electron.launch({ args: ['.'], env })
  win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  // La PC que corre la prueba puede pedir menos movimiento: se fija acá.
  await win.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(win.getByText('Alfa').first()).toBeVisible()
  await win.keyboard.press('Control+4')
})

test.afterEach(async () => {
  await app?.close()
  app = null
  await rm(base, { recursive: true, force: true, maxRetries: 5 })
})

const abrir = (titulo: string) => win.locator('.bi-fila', { hasText: titulo }).click()

/** Las muestras con alguna animación en marcha, por su clave. */
const seMueven = () =>
  win.locator('.bi-muestra').evaluateAll((figuras) =>
    figuras
      .filter((f) =>
        f
          .querySelector('.bi-lamina')
          ?.shadowRoot?.getAnimations()
          .some((a) => a.playState === 'running'),
      )
      .map((f) => (f as HTMLElement).dataset.muestra),
  )

/** Ninguna muestra se corta: ni la grilla se sale de la vista ni la tarjeta de su lámina. */
const cortadas = () =>
  win.locator('.bi-muestra').evaluateAll((figuras) =>
    figuras.flatMap((f) => {
      const lamina = f.querySelector('.bi-lamina') as HTMLElement
      const vista = (f.closest('.bi-cuerpo') as HTMLElement).getBoundingClientRect()
      const caja = lamina.getBoundingClientRect()
      const adentro = [...(lamina.shadowRoot?.querySelectorAll('.panel, .panel *') ?? [])]
      const mal =
        caja.right > vista.right ||
        adentro.some((x) => {
          const r = x.getBoundingClientRect()
          return r.right > caja.right || r.bottom > caja.bottom || r.top < caja.top
        }) ||
        [...(lamina.shadowRoot?.querySelectorAll('.fila') ?? [])].some((x) => x.scrollWidth > x.clientWidth)
      return mal ? [(f as HTMLElement).dataset.muestra] : []
    }),
  )

test('los estilos: la misma tarjeta con los tokens de cada uno, también en el ancho mínimo', async () => {
  await abrir('Estilos para empezar una dirección')
  const muestras = win.locator('.bi-muestra')
  await expect(muestras).toHaveCount(4)
  await expect(muestras.locator('figcaption > span:first-child')).toHaveText([
    'Negro de instrumento',
    'Vidrio esmerilado',
    'Papel y tinta',
    'Consola de película',
  ])
  const fondos = await muestras.evaluateAll((f) =>
    f.map((x) => {
      const hoja = x.querySelector('.bi-lamina')?.shadowRoot?.querySelector('.hoja')
      return hoja ? getComputedStyle(hoja).backgroundColor : ''
    }),
  )
  expect(new Set(fondos).size).toBe(4)
  expect(await cortadas()).toEqual([])
  await win.screenshot({ path: 'test-results/t289-estilos.png' })
  await win.setViewportSize({ width: 1024, height: 700 })
  expect(await cortadas()).toEqual([])
  await win.screenshot({ path: 'test-results/t289-estilos-1024.png' })
  // El texto sigue debajo.
  await expect(win.locator('.bi-texto').getByRole('heading', { name: 'Papel y tinta' })).toBeAttached()
})

test('los movimientos: se mueven, Verlo sin movimiento los deja quietos y avisando, y vuelven', async () => {
  await abrir('Movimientos que dicen algo')
  await expect(win.locator('.bi-muestra')).toHaveCount(6)
  const siempre = ['pulso', 'luz-que-cruza', 'barrido-de-radar', 'datos-que-corren']
  await expect.poll(seMueven).toEqual(expect.arrayContaining(siempre))
  // Los que pasan una vez se repiten: se los vuelve a ver en marcha después de su primera vuelta.
  await win.waitForTimeout(1000)
  await expect.poll(seMueven, { intervals: [40], timeout: 5000 }).toContain('entrada-escalonada')
  await win.screenshot({ path: 'test-results/t289-movimientos.png' })

  await win.getByRole('button', { name: 'Verlo sin movimiento' }).focus()
  await win.keyboard.press('Enter')
  await expect.poll(seMueven).toEqual([])
  const palabras = win.locator('.bi-lamina').getByText(/^(Cargando|Buscando)…$/)
  await expect(palabras.first()).toBeVisible()
  await expect(palabras.last()).toBeVisible()
  await win.waitForTimeout(3300)
  expect(await seMueven()).toEqual([])
  await win.screenshot({ path: 'test-results/t289-quietos.png' })

  await win.getByRole('button', { name: 'Verlo con movimiento' }).click()
  await expect.poll(seMueven).toEqual(expect.arrayContaining(siempre))
  await expect(palabras.first()).toBeHidden()
  await win.setViewportSize({ width: 1024, height: 700 })
  expect(await cortadas()).toEqual([])
})

test('con menos movimiento en Windows empiezan quietos, y el resto de las entradas no cambia', async () => {
  await win.emulateMedia({ reducedMotion: 'reduce' })
  await abrir('Movimientos que dicen algo')
  await expect(win.getByRole('button', { name: 'Verlo con movimiento' })).toBeVisible()
  await expect.poll(seMueven).toEqual([])
  await win.keyboard.press('Escape')
  await abrir('Dónde buscar cuando falta algo')
  await expect(win.locator('.bi-texto')).toBeVisible()
  await expect(win.locator('.bi-muestras')).toHaveCount(0)
})

test('la parte de juegos: su área con sus entradas, que se abren enteras y entran en el ancho mínimo (T-149)', async () => {
  const areas = win.getByRole('group', { name: 'Filtrar por área' }).getByRole('button')
  await areas.filter({ hasText: 'Juegos' }).click()
  const filas = win.locator('.bi-fila')
  await expect(filas).toHaveCount(8)
  await expect(filas.filter({ hasText: 'mal escrita' })).toHaveCount(0)
  await win.screenshot({ path: 'test-results/t149-juegos.png' })
  await win.setViewportSize({ width: 1024, height: 700 })
  for (let i = 0; i < 8; i++) {
    await filas.nth(i).click()
    await expect(win.locator('.bi-texto').getByRole('heading', { name: 'Dónde buscar más' })).toBeAttached()
    // Las tablas anchas no empujan la vista de costado.
    const sobra = await win.locator('.bi-cuerpo').evaluate((c) => c.scrollWidth - c.clientWidth)
    expect(sobra, `la entrada ${i + 1} se sale de costado`).toBeLessThanOrEqual(0)
    if (i === 0) await win.screenshot({ path: 'test-results/t149-entrada.png' })
    await win.keyboard.press('Escape')
  }
})
