// T-402 con la app abierta y el motor falso: el mismo visor desde Docs, la Bandeja y la Revisión. Con varias se
// pasa con ← y → y con las franjas, el zoom no se mezcla con pasar, y cerrar devuelve el foco. Lo demás del visor lo
// miran las pruebas de cada lugar (r220, t222, t322, t352, i3, id1, pa2, pa3, t389 y tienda).
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string
let app: ElectronApplication
let win: Page

const svg = (color: string, ancho: number, alto: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}"><rect width="${ancho}" height="${alto}" fill="${color}"/><circle cx="${ancho / 2}" cy="${alto / 2}" r="${alto / 4}" fill="#fff"/></svg>`
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
)

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  const docs = join(raiz, 'Alfa/docs')
  for (const c of ['capturas', 'revision']) await mkdir(join(docs, c), { recursive: true })
  await writeFile(join(docs, 'capturas/ancha.svg'), svg('#357', 2400, 1000))
  await writeFile(join(docs, 'capturas/alta.svg'), svg('#753', 800, 2000))
  await writeFile(join(docs, 'capturas/chica.svg'), svg('#575', 300, 200))
  await writeFile(
    join(docs, 'estado.md'),
    '# Estado\n\n![La ancha](capturas/ancha.svg)\n\n![La alta](capturas/alta.svg)\n\n![La chica](capturas/chica.svg)\n\n## Preguntas abiertas\n- **Q-1 — Mira las dos**\n  Tipo: prueba\n  Contexto: en `capturas/ancha.svg` y `capturas/alta.svg`.\n  - [ ] Se entiende\n\n## Próximo paso\nSeguir.\n',
  )
  await writeFile(join(docs, 'revision/R-1.png'), PNG)
  await writeFile(
    join(docs, 'revision/R-1.md'),
    '# R-1 — Este botón no se ve\n<!-- id: 3f04154b-6e58-40bc-bcf8-8ab5f6145af8 -->\n\n**Estado:** nuevo\n**Elemento:** `button` · selector `#raiz > button`\n**Captura:** ![R-1](R-1.png)\n\n## Comentario\nEste botón no se ve\n\n## Historia\n- 2026-12-26 22:40 — dejado\n',
  )
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '40',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  app = await electron.launch({ args: ['.'], env })
  win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
})
test.afterEach(async () => {
  await cerrarAbiertas()
  for (const c of [raiz, datos])
    await rm(c, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

const seccion = (nombre: string | RegExp) =>
  win.getByRole('navigation', { name: 'Secciones del proyecto' }).getByRole('button', { name: nombre })

test('las imágenes de un documento se pasan con ← y →, y acercada las flechas la recorren', async () => {
  await seccion('Docs').click()
  const ancha = win.locator('.docs-texto').getByRole('button', { name: 'La ancha' })
  const visor = win.locator('.visor')
  const foto = visor.locator('img')
  const pie = visor.locator('.pie-visor')
  await ancha.click()
  await expect(pie).toHaveText('La ancha · 1 de 3')
  await expect(visor.getByRole('button', { name: 'Anterior' })).toBeDisabled()
  await win.waitForTimeout(400)
  await win.screenshot({ path: 'test-results/t402-docs.png' })

  // La franja no se mueve aunque cambie la forma de la imagen, y el foco sigue en ella.
  const siguiente = visor.getByRole('button', { name: 'Siguiente' })
  const antes = await siguiente.boundingBox()
  await siguiente.click()
  await expect(pie).toHaveText('La alta · 2 de 3')
  await expect.poll(async () => (await foto.boundingBox())?.height ?? 0).toBeGreaterThan(500)
  expect(await siguiente.boundingBox()).toEqual(antes)
  await expect(siguiente).toBeFocused()
  await win.screenshot({ path: 'test-results/t402-docs-alta.png' })

  // Maximizada se sigue pasando; acercada, las flechas recorren la imagen; al pasar, la otra va entera.
  await visor.getByRole('button', { name: 'Maximizar' }).click()
  await win.keyboard.press('ArrowLeft')
  await expect(pie).toHaveText('La ancha · 1 de 3')
  await expect(visor.getByRole('button', { name: 'Achicar' })).toBeVisible()
  await foto.click()
  await expect(visor.locator('.acercada')).toHaveCount(1)
  const x = (await foto.boundingBox())?.x ?? 0
  await win.keyboard.press('ArrowRight')
  await expect(pie).toHaveText('La ancha · 1 de 3')
  await expect.poll(async () => (await foto.boundingBox())?.x ?? 0).toBeLessThan(x)
  await win.screenshot({ path: 'test-results/t402-acercada.png' })
  await siguiente.click()
  await expect(pie).toHaveText('La alta · 2 de 3')
  await expect(visor.locator('.acercada')).toHaveCount(0)
  await win.keyboard.press('ArrowRight')
  await win.keyboard.press('ArrowRight')
  await expect(pie).toHaveText('La chica · 3 de 3')
  // En la última, un clic de más en la franja no cierra.
  const franja = await siguiente.boundingBox()
  if (franja) await win.mouse.click(franja.x + 10, franja.y + 100)
  await expect(visor).toBeVisible()

  // Se cierra con un clic en lo vacío y el foco queda en la última que se miró.
  await visor.getByRole('button', { name: 'Achicar' }).click()
  const zoom = await visor.locator('.zoom').boundingBox()
  if (zoom) await win.mouse.click(zoom.x + 5, zoom.y + 5)
  await expect(visor).toHaveCount(0)
  await expect(win.locator('.docs-texto').getByRole('button', { name: 'La chica' })).toBeFocused()
})

test('la Bandeja y la Revisión abren el mismo visor', async () => {
  const visor = win.locator('.visor')
  const pie = visor.locator('.pie-visor')
  await seccion(/Bandeja/).click()
  const citada = win.locator('[data-q="Q-1"] .citado-q').first().getByRole('button', { name: 'ancha.svg' })
  await citada.click()
  await expect(pie).toHaveText('ancha.svg · 1 de 2')
  await win.waitForTimeout(400)
  await win.screenshot({ path: 'test-results/t402-bandeja.png' })
  await win.keyboard.press('Escape')
  await expect(citada).toBeFocused()

  await seccion(/Revisión/).click()
  await win.locator('.rv-abrir').click()
  const captura = win.locator('.rv-cuerpo').getByRole('button', { name: 'Captura de R-1' })
  await captura.click()
  await expect(visor.locator('img')).toBeVisible()
  await expect(pie).toHaveText('Captura de R-1')
  await win.waitForTimeout(400)
  await win.screenshot({ path: 'test-results/t402-revision.png' })
  await win.keyboard.press('Escape')
  await expect(visor).toHaveCount(0)
  await expect(captura).toBeFocused()
  await expect(win.locator('.rv-cuerpo')).toBeVisible()
})
