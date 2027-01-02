// Con la app abierta y el motor falso: una pregunta muestra la imagen que cita (R-234), el visor la maximiza y la acerca
// (R-233), también la de Archivos (R-236).
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string
test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  const docs = join(raiz, 'Alfa/docs')
  await mkdir(join(docs, 'research/capturas'), { recursive: true })
  await writeFile(
    join(docs, 'estado.md'),
    '# Estado\n\n## Preguntas abiertas\n- **Q-1 — Mira la curtida**\n  Tipo: prueba\n  Contexto: en `research/capturas/curtida.svg` y `research/capturas/danada.png`.\n  - [ ] Se entiende\n- **Q-2 — Mira la dañada**\n  Tipo: prueba\n  Contexto: en `research/capturas/danada.png`.\n  - [ ] Se entiende\n\n## Próximo paso\nSeguir.\n',
  )
  await writeFile(join(docs, 'research/capturas/danada.png'), 'no es una imagen')
  const cuadros = Array.from(
    { length: 40 },
    (_, i) =>
      `<rect x="${(i % 5) * 400}" y="${Math.floor(i / 5) * 400}" width="380" height="380" fill="hsl(${i * 9} 50% 40%)"/><text x="${(i % 5) * 400 + 20}" y="${Math.floor(i / 5) * 400 + 60}" font-size="40" fill="white">${i}</text>`,
  ).join('')
  await writeFile(
    join(docs, 'research/capturas/curtida.svg'),
    `<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="3200">${cuadros}</svg>`,
  )
})
test.afterEach(async () => {
  await cerrarAbiertas()
  for (const c of [raiz, datos])
    await rm(c, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('la imagen citada se ve, se maximiza y se acerca; la de Archivos también', async () => {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_OCULTA: '1',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  try {
    const win = await app.firstWindow()
    await win.setViewportSize({ width: 1440, height: 900 })
    await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
    const secciones = win.getByRole('navigation', { name: 'Secciones del proyecto' })
    await secciones.getByRole('button', { name: /Bandeja/ }).click()
    // A la vista, sin abrir los detalles.
    const citada = win
      .locator('[data-q="Q-1"] .citado-q')
      .first()
      .getByRole('button', { name: 'curtida.svg' })
    await expect.poll(() => citada.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(2000)
    // Una dañada lo dice en su lugar, con su nombre y su ruta (T-401).
    await expect(win.locator('[data-q="Q-1"] .citado-q .mini-pz.falta')).toContainText('está dañado')
    await expect(win.locator('[data-q="Q-2"] .citado-q .nombre-pz')).toContainText('danada.png')
    await win.screenshot({ path: 'test-results/t352-pregunta.png' })
    await citada.click()

    const visor = win.getByRole('dialog', { name: 'curtida.svg' })
    const foto = visor.locator('img')
    const ancho = async () => (await foto.boundingBox())?.width ?? 0
    const cuanto = visor.getByRole('status', { name: 'Tamaño' })
    await expect(cuanto).toHaveText('Entera')
    await win.waitForTimeout(400)
    const chica = await ancho()
    await visor.getByRole('button', { name: 'Maximizar' }).click()
    await expect.poll(ancho).toBeGreaterThan(chica)
    expect((await visor.boundingBox())?.width).toBe(1440)
    const entera = await ancho()

    // La rueda acerca sin mover lo que está bajo el mouse (mientras entra de ancho sigue centrada: corre apenas).
    const punto = async () => {
      const b = await foto.boundingBox()
      return b ? [(700 - b.x) / b.width, (300 - b.y) / b.height] : [0, 0]
    }
    await win.mouse.move(700, 300)
    const [fx = 0, fy = 0] = await punto()
    for (let i = 0; i < 12; i++) {
      await win.mouse.wheel(0, -100)
      await win.waitForTimeout(40)
    }
    expect(await ancho()).toBeGreaterThan(entera * 5)
    const [gx = 0, gy = 0] = await punto()
    expect(Math.abs(gx - fx)).toBeLessThan(0.05)
    expect(Math.abs(gy - fy)).toBeLessThan(0.05)
    await win.screenshot({ path: 'test-results/t352-acercada.png' })

    // Se arrastra sin que cuente como clic; el clic vuelve a entera.
    const antes = (await foto.boundingBox())?.x ?? 0
    await win.mouse.down()
    await win.mouse.move(600, 250, { steps: 5 })
    await win.mouse.up()
    expect(antes - ((await foto.boundingBox())?.x ?? 0)).toBeCloseTo(100, -1)
    await win.mouse.click(700, 300)
    await expect.poll(ancho).toBeCloseTo(entera, 0)
    await win.keyboard.press('+')
    await expect.poll(ancho).toBeGreaterThan(entera)
    await win.keyboard.press('0')
    await expect.poll(ancho).toBeCloseTo(entera, 0)
    await visor.getByRole('button', { name: 'Achicar' }).click()
    await expect.poll(ancho).toBeCloseTo(chica, 0)
    // Un clic en el cuadro chico la acerca y lo maximiza solo.
    await foto.click()
    await expect(cuanto).toHaveText('100 %')
    await win.keyboard.press('Escape')
    await expect(visor).toHaveCount(0)

    // En Archivos también se abre en grande (R-236).
    await secciones.getByRole('button', { name: 'Archivos' }).click()
    const arbol = win.locator('.archivos-cols > nav')
    for (const n of ['docs', 'research', 'capturas', 'curtida.svg'])
      await arbol.getByRole('button', { name: n, exact: true }).click()
    await win.locator('.archivos-visor').getByRole('button', { name: 'curtida.svg' }).click()
    await expect(visor.getByRole('button', { name: 'Maximizar' })).toBeVisible()
    await win.screenshot({ path: 'test-results/t352-archivos.png' })
  } finally {
    await app.close()
  }
})
