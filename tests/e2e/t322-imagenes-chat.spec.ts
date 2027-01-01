// T-322, con la app abierta y el motor falso (`/mi-skill` contesta con lo que se le escribe): la captura y la maqueta
// que nombra la IA se ven en chico debajo del renglón; un clic las abre, y lo que no está queda como su ruta.
import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises'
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
  await mkdir(join(docs, 'capturas'), { recursive: true })
  await mkdir(join(docs, 'diseno/pantallas'), { recursive: true })
  await writeFile(join(docs, 'estado.md'), '# Estado\n\n## Próximo paso\nSeguir.\n')
  await writeFile(
    join(docs, 'capturas/claro.svg'),
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="700"><rect width="1200" height="700" fill="#357"/></svg>',
  )
  await writeFile(join(docs, 'capturas/danada.png'), 'no es una imagen')
  await writeFile(
    join(docs, 'diseno/README.md'),
    '# Diseño\n\n## Pantallas\n| Pantalla | Sección | Archivo | En la app |\n|---|---|---|---|\n| Inicio | Inicio | pantallas/inicio.html | — |\n',
  )
  await writeFile(join(docs, 'diseno/tokens.css'), ':root {\n  --fondo: #147; /* el fondo */\n}\n')
  await writeFile(
    join(docs, 'diseno/pantallas/inicio.html'),
    // Con una entrada animada larga: la foto se saca con la animación en su final.
    '<!doctype html><link rel="stylesheet" href="../tokens.css"><style>@keyframes entra { from { opacity: 0 } } #tapa { position: fixed; inset: 0; background: rgb(250, 0, 0); animation: entra 60s }</style><body style="background: var(--fondo); color: white"><h1>El inicio</h1><div id="tapa"></div></body>',
  )
  await writeFile(
    join(docs, 'diseno/pantallas/rota.html'),
    '<!doctype html><link rel="stylesheet" href="../falta.css"><h1>Rota</h1>',
  )
})
test.afterEach(async () => {
  await cerrarAbiertas()
  for (const c of [raiz, datos])
    await rm(c, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('lo que nombra la IA se ve debajo del renglón y se abre', async () => {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_FALSO_PASO_MS: '40',
    IRIDIUM_REVISION: 'no',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  try {
    const win = await app.firstWindow()
    await win.setViewportSize({ width: 1440, height: 900 })
    await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
    const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
    await campo.fill(
      '/mi-skill Quedó `docs/capturas/claro.svg`, la maqueta `docs/diseno/pantallas/inicio.html`, `docs/capturas/no-esta.png` y `docs/diseno/pantallas/rota.html`',
    )
    await campo.press('Enter')
    const lugar = win.locator('.hilo .mirar-chat').first()
    const captura = lugar.getByRole('button', { name: 'claro.svg' })
    const maqueta = lugar.getByRole('button', { name: 'Maqueta inicio.html' })
    await expect(captura).toBeVisible({ timeout: 20_000 })
    // La maqueta llega dibujada; la rota se va y la que no está ni aparece.
    await expect
      .poll(() => maqueta.evaluate((i: HTMLImageElement) => i.naturalWidth), { timeout: 20_000 })
      .toBe(800)
    await expect(lugar.locator('img:not([hidden])')).toHaveCount(2)
    // La foto se sacó con la animación de entrada en su final (lo encontró el evaluador), no a mitad de camino.
    const minis = join(datos, 'miniaturas')
    const foto = (await readdir(minis, { recursive: true })).find((x) => x.endsWith('.jpg')) ?? ''
    const [azul = 0, , rojo = 0] = await app.evaluate(
      ({ nativeImage }, f) => [...nativeImage.createFromPath(f).toBitmap().subarray(0, 4)],
      join(minis, foto),
    )
    expect(rojo).toBeGreaterThan(200)
    expect(azul).toBeLessThan(60)
    await win.screenshot({ path: 'test-results/t322-chat.png' })

    await captura.click()
    await expect(win.getByRole('dialog', { name: 'claro.svg' })).toBeVisible()
    await win.keyboard.press('Escape')
    await expect(win.getByRole('dialog')).toHaveCount(0)

    // Una dañada: solo su ruta, sin un renglón en blanco debajo.
    await campo.fill('/mi-skill Esta no abre: `docs/capturas/danada.png`')
    await campo.press('Enter')
    const danada = win.locator('.hilo .mirar-chat:has(img[data-ruta*="danada"])')
    await expect(danada).toHaveCount(1, { timeout: 20_000 })
    await expect(danada).toBeHidden()

    // La maqueta, viva; con el teclado, y el foco vuelve a ella.
    await maqueta.focus()
    await win.keyboard.press('Enter')
    const grande = win.getByRole('dialog', { name: 'inicio.html' })
    await expect(grande.frameLocator('iframe').getByRole('heading', { name: 'El inicio' })).toBeVisible()
    await win.screenshot({ path: 'test-results/t322-maqueta.png' })
    await win.keyboard.press('Escape')
    await expect(grande).toHaveCount(0)
    await expect(maqueta).toBeFocused()
    await maqueta.click()
    await win.getByRole('button', { name: 'Abrir en Diseño' }).click()
    await expect(win.getByText('pantallas/inicio.html').first()).toBeVisible()
    await win.screenshot({ path: 'test-results/t322-diseno.png' })
  } finally {
    await app.close()
  }
})
