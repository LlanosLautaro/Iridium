// Calidad del frente Mascotas (paso 8) con la app abierta y el motor falso: Ajustes con muchas mascotas tuyas (una
// rota por miles de grupos anidados, otra con un nombre largo), el teclado y el lector de pantalla en la fila Mascota,
// el contraste de la fila y de la vista previa, y cuánto tarda en abrir.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, type Locator, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

test.use({ actionTimeout: 15_000 })

let raiz: string
let datos: string

const ficha = JSON.stringify({
  version: 1,
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
  icono: null,
  archivado: false,
  reemplazadoPor: null,
})

async function abrir() {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_VSCODE: 'falso',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  return { app, win }
}

/** Los textos de `raiz` con menos contraste que WCAG AA (4,5:1) contra su fondo real, con cualquier color de CSS. */
const textosBajos = (raizDeLaVista: Locator) =>
  raizDeLaVista.evaluate((el) => {
    const lienzo = document.createElement('canvas')
    lienzo.width = lienzo.height = 1
    const ctx = lienzo.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D
    const rgba = (c: string): number[] => {
      ctx.clearRect(0, 0, 1, 1)
      ctx.fillStyle = '#000'
      ctx.fillStyle = c
      ctx.fillRect(0, 0, 1, 1)
      const d = ctx.getImageData(0, 0, 1, 1).data
      return [d[0] ?? 0, d[1] ?? 0, d[2] ?? 0, (d[3] ?? 0) / 255]
    }
    const sobre = (a: number[], b: number[]) =>
      [0, 1, 2].map((i) => (a[i] ?? 0) * (a[3] ?? 1) + (b[i] ?? 0) * (1 - (a[3] ?? 1)))
    const lum = (c: number[]) => {
      const f = (v = 0) => {
        const s = v / 255
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
      }
      return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2])
    }
    const fondo = (desde: Element) => {
      const capas: number[][] = []
      for (let e: Element | null = desde; e; e = e.parentElement) {
        const c = rgba(getComputedStyle(e).backgroundColor)
        if ((c[3] ?? 0) > 0) capas.push(c)
        if ((c[3] ?? 0) >= 1) break
      }
      let base = [0, 0, 0]
      for (const c of capas.reverse()) base = sobre(c, base)
      return base
    }
    const bajos: string[] = []
    let medidos = 0
    const caminante = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    for (let n = caminante.nextNode(); n; n = caminante.nextNode()) {
      const t = n.textContent?.trim()
      const padre = n.parentElement
      if (!t || !padre || padre.closest('svg, .solo-lector')) continue
      const base = fondo(padre)
      const [a, b] = [lum(sobre(rgba(getComputedStyle(padre).color), base)), lum(base)]
      const r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
      medidos++
      if (r < 4.5) bajos.push(`${t.slice(0, 40)}: ${r.toFixed(2)}`)
    }
    return { medidos, bajos: [...new Set(bajos)] }
  })

/** Si lo que tiene el foco lo muestra (un borde, un contorno o una sombra). */
const focoVisible = (win: Page) =>
  win.evaluate(() => {
    const e = document.activeElement
    if (!e) return false
    const cs = getComputedStyle(e)
    return (cs.outlineStyle !== 'none' && Number.parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none'
  })

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await mkdir(join(raiz, 'Alfa', 'docs'), { recursive: true })
  await writeFile(join(raiz, 'Alfa', '.proyecto.json'), ficha)
  await writeFile(
    join(raiz, 'Alfa', 'docs', 'estado.md'),
    '# Estado\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n',
  )
})

test.afterEach(async () => {
  await cerrarAbiertas()
  for (const c of [raiz, datos])
    await rm(c, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('Ajustes con doce tuyas: una rota por anidada, el teclado, el lector de pantalla y el contraste', async () => {
  test.setTimeout(120_000)
  const nube = await readFile(join('docs', 'diseno', 'pantallas', 'mascota-nube.svg'), 'utf8')
  const base = join(raiz, '.iridium', 'Mascotas')
  for (let n = 1; n <= 12; n++) {
    let svg = nube.replace('<title>Nube</title>', `<title>Tuya ${n}</title>`)
    if (n === 3) svg = svg.replace('Tuya 3', 'Una mascota con un nombre larguísimo de verdad')
    if (n === 5) svg = svg.replace('</svg>', `${'<g>'.repeat(20_000)}${'</g>'.repeat(20_000)}</svg>`)
    await mkdir(join(base, `Mascota ${n}`), { recursive: true })
    await writeFile(join(base, `Mascota ${n}`, 'mascota.svg'), svg)
  }
  await writeFile(join(base, '.ultima'), '12')
  const { app, win } = await abrir()

  const t0 = Date.now()
  await win.keyboard.press('Control+,')
  await win.getByRole('dialog').getByRole('button', { name: 'Apariencia' }).click()
  const grupo = win.getByRole('radiogroup', { name: 'Mascota' })
  // Ninguna, las cuatro de Iridium y las doce tuyas (Crear la mía es un botón aparte).
  await expect(grupo.getByRole('radio')).toHaveCount(17)
  const abrirAjustes = Date.now() - t0
  expect(abrirAjustes).toBeLessThan(5_000)

  // La anidada no rompe la lista: se ve como «no se muestra» y su aviso dice por qué.
  const rota = grupo.getByRole('radio', { name: 'Tuya 5', exact: false })
  await expect(rota.locator('.anim')).toHaveText('no se muestra')
  await rota.click()
  await expect(win.getByText(/demasiados niveles/)).toBeVisible()
  await expect
    .poll(async () => JSON.parse(await readFile(join(datos, 'config.json'), 'utf8')).mascota ?? null)
    .toBeNull()

  // El nombre largo no desarma la fila: la opción no se sale de su grupo.
  const largo = grupo.getByRole('radio', { name: /Una mascota con un nombre/ })
  const [cajaLargo, cajaGrupo] = await Promise.all([largo.boundingBox(), grupo.boundingBox()])
  expect((cajaLargo?.x ?? 0) + (cajaLargo?.width ?? 0)).toBeLessThanOrEqual(
    (cajaGrupo?.x ?? 0) + (cajaGrupo?.width ?? 0) + 1,
  )

  // El teclado: con Ninguna marcada, las flechas pasan de una a otra y la eligen; el foco se ve.
  await grupo.getByRole('radio', { name: 'Ninguna' }).click()
  await grupo.getByRole('radio', { name: 'Ninguna' }).focus()
  await win.keyboard.press('ArrowRight')
  const primera = grupo.locator('[role="radio"]:focus')
  await expect(primera).toHaveAttribute('aria-checked', 'true')
  expect(await focoVisible(win)).toBe(true)
  // Las dibujadas no se leen dos veces: la imagen es decorativa, el nombre es el de la opción.
  expect(await grupo.locator('img:not([aria-hidden="true"])').count()).toBe(0)

  const fila = win.locator('.ajuste', { has: win.locator('#ajuste-mascota') })
  await fila.screenshot({ path: 'test-results/msc-ajustes-doce.png' })
  const contraste = await textosBajos(fila)
  expect(contraste.medidos).toBeGreaterThan(15)
  expect(contraste.bajos).toEqual([])
  console.log(`Ajustes con 17 mascotas abrió en ${abrirAjustes} ms; ${contraste.medidos} textos medidos`)

  // La vista previa de una tuya: el contraste de sus diez y de su conversación.
  await grupo.getByRole('radio', { name: 'Tuya 1 tuya', exact: true }).click()
  await win.getByRole('button', { name: 'Editar con la IA' }).click()
  await expect(win.locator('.animaciones-mascota .animacion-mascota')).toHaveCount(10, { timeout: 10_000 })
  const vista = win.locator('.trabajo.proyecto')
  await vista.screenshot({ path: 'test-results/msc-vista-previa.png' })
  const enVista = await textosBajos(vista)
  expect(enVista.medidos).toBeGreaterThan(20)
  expect(enVista.bajos).toEqual([])
  // Cada cuadro de la vista previa es un botón con su nombre que dice cuál está en el chat.
  const cuadros = win.locator('.animaciones-mascota button[aria-pressed]')
  await expect(cuadros).toHaveCount(10)
  await cuadros.nth(2).focus()
  await win.keyboard.press('Enter')
  await expect(cuadros.nth(2)).toHaveAttribute('aria-pressed', 'true')
  await app.close()
})
