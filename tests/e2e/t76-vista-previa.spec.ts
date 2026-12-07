// T-76 (frente Ideas), con la app abierta, el motor falso y el sitio de prueba (`IRIDIUM_VISTA_PREVIA=falsa`, sin
// internet): pegar una dirección en una idea abierta deja la Etiqueta de enlace y, debajo, la vista previa del sitio
// (PZ-17) con su imagen, que queda guardada con la idea; sigue ahí al volver a abrirla y un clic abre el enlace. Un
// sitio sin vista previa deja la etiqueta sola.
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { _electron as electron, expect, test } from '@playwright/test'

let raiz: string
let datos: string

const ESTADO = `# Estado del proyecto

**Última actualización:** 2026-12-06

## Hito actual
7 — Construcción — en curso

## Preguntas abiertas
(ninguna)

## Próximo paso
Seguir.
`

const TRABAJO = `# Trabajo

## T-1 — Una pizarra para dibujar
Estado: nueva · Idea: usuario · Fecha: 2026-12-06
`

async function escribir(ruta: string, texto: string) {
  await mkdir(join(raiz, ruta, '..'), { recursive: true })
  await writeFile(join(raiz, ruta), texto)
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await escribir('Alfa/docs/estado.md', ESTADO)
  await escribir('Alfa/docs/README.md', '# Docs\n\n**Framework:** 2026-11-16\n')
  await escribir('Alfa/docs/trabajo.md', TRABAJO)
  await escribir('Alfa/docs/ideas/T-1.md', 'Algo como tldraw.\n')
})

test.afterEach(async () => {
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('Pegar un enlace en una idea trae la vista previa del sitio y la guarda con la idea (T-76)', async () => {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_VISTA_PREVIA: 'falsa',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  try {
    const win = await app.firstWindow()
    await win.setViewportSize({ width: 1440, height: 900 })
    await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
    await win
      .getByRole('navigation', { name: 'Secciones del proyecto' })
      .getByRole('button', { name: 'Ideas' })
      .click()
    const ideas = win.locator('[data-seccion="ideas"]')
    const fila = ideas.locator('.idp-item', { hasText: 'Una pizarra para dibujar' })
    await fila.getByRole('button').first().click()
    const hoja = ideas.getByRole('textbox', { name: /Idea Una pizarra/ })

    // Pegar la dirección al final de la nota: la etiqueta enseguida y, debajo, la tarjeta con la imagen.
    await hoja.locator('p').last().click()
    await win.keyboard.press('End')
    await win.keyboard.press('Control+Enter')
    await app.evaluate(({ clipboard }) => clipboard.writeText('https://github.com/tldraw/tldraw'))
    await win.keyboard.press('Control+V')
    await expect(hoja.locator('.nota-enlace')).toHaveText('tldrawgithub.com')
    const vista = hoja.locator('.nota-vista')
    await expect(vista).toHaveCount(1)
    await expect(vista.locator('.vista-titulo')).toHaveText('La página de github.com')
    await expect(vista.locator('.vista-descripcion')).toHaveText('Una descripción de prueba del sitio.')
    await expect(vista.locator('.vista-sitio')).toHaveText('github.com')
    await expect(vista.locator('img')).toBeVisible()
    await win.screenshot({ path: 'test-results/t76-vista-previa.png' })

    // En el disco: la tarjeta en la nota, con la imagen guardada en la carpeta de la idea (se ve sin internet).
    const nota = () => readFile(join(raiz, 'Alfa/docs/ideas/T-1.md'), 'utf8').catch(() => '')
    await expect
      .poll(nota)
      .toMatch(
        /Algo como tldraw\.\n\nhttps:\/\/github\.com\/tldraw\/tldraw\n\n> \[La página de github\.com\]\(https:\/\/github\.com\/tldraw\/tldraw\)\n> Una descripción de prueba del sitio\.\n> !\[\]\(T-1\/\d{4}-\d{2}-\d{2}-1\.png\)/,
      )
    expect(await readdir(join(raiz, 'Alfa/docs/ideas/T-1'))).toHaveLength(1)

    // Al cerrarla y volver a abrirla, la tarjeta sigue ahí con su imagen; un clic abre el enlace en el navegador.
    await win.keyboard.press('Escape')
    await expect(hoja).toHaveCount(0)
    await fila.getByRole('button').first().click()
    await expect(vista.locator('.vista-titulo')).toHaveText('La página de github.com')
    await expect(vista.locator('img')).toBeVisible()
    await vista.click()
    await expect
      .poll(() => app.evaluate(() => (globalThis as { enlacesAfuera?: string[] }).enlacesAfuera ?? []))
      .toEqual(['https://github.com/tldraw/tldraw'])

    // Un sitio sin vista previa deja la etiqueta sola, sin aviso.
    await hoja.locator('p').last().click()
    await win.keyboard.press('End')
    await win.keyboard.press('Control+Enter')
    await app.evaluate(({ clipboard }) => clipboard.writeText('https://ejemplo.com/sin-vista'))
    await win.keyboard.press('Control+V')
    await expect(hoja.locator('.nota-enlace')).toHaveCount(2)
    // Lo nuevo va debajo de la tarjeta, no entre el enlace y su tarjeta.
    await expect
      .poll(nota)
      .toMatch(
        /tldraw\/tldraw\n\n> \[La página de github\.com\][^\n]*\n> [^\n]*\n> [^\n]*\n\nhttps:\/\/ejemplo\.com\/sin-vista/,
      )
    await expect(vista).toHaveCount(1)
    await expect(ideas.locator('.recuadro.error')).toHaveCount(0)

    // La ✕ aparece al pasar el mouse y saca la tarjeta de la nota (la etiqueta queda).
    await vista.hover()
    await win.screenshot({ path: 'test-results/t76-quitar.png' })
    await vista.getByRole('button', { name: 'Sacar la vista previa' }).click()
    await expect(vista).toHaveCount(0)
    await expect(hoja.locator('.nota-enlace')).toHaveCount(2)
    await expect.poll(nota).not.toContain('> [La página de github.com]')
    await win.screenshot({ path: 'test-results/t76-sin-tarjeta.png' })
  } finally {
    await app.close()
  }
})

test('Un enlace anotado en el campo de arriba muestra en su renglón la imagen y el título del sitio (T-215)', async () => {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_VISTA_PREVIA: 'falsa',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  try {
    const win = await app.firstWindow()
    await win.setViewportSize({ width: 1440, height: 900 })
    await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
    await win
      .getByRole('navigation', { name: 'Secciones del proyecto' })
      .getByRole('button', { name: 'Ideas' })
      .click()
    const ideas = win.locator('[data-seccion="ideas"]')
    const campo = ideas.getByRole('textbox', { name: 'Anotar una idea o un enlace' })

    // Con vista previa: el renglón lleva la imagen del sitio, su título y su descripción.
    await campo.fill('https://github.com/tldraw/tldraw')
    await campo.press('Enter')
    const fila = ideas.locator('.idp-item[data-codigo="T-2"]')
    await expect(fila.locator('.titulo-fila')).toHaveText('La página de github.com')
    await expect(fila.locator('.detalle')).toHaveText('github.com · Una descripción de prueba del sitio.')
    await expect(fila.locator('img.idp-miniatura')).toBeVisible()
    await win.screenshot({ path: 'test-results/t215-enlace-con-vista.png' })

    // En el disco: la tarjeta en la nota del enlace, con la imagen en su carpeta; trabajo.md sigue igual.
    await expect
      .poll(() => readFile(join(raiz, 'Alfa/docs/ideas/T-2.md'), 'utf8').catch(() => ''))
      .toMatch(/^> \[La página de github\.com\]\(https:\/\/github\.com\/tldraw\/tldraw\)\n/)
    expect(await readdir(join(raiz, 'Alfa/docs/ideas/T-2'))).toHaveLength(1)
    expect(await readFile(join(raiz, 'Alfa/docs/trabajo.md'), 'utf8')).toContain('## T-2 — tldraw/tldraw')

    // Un clic en el renglón abre el enlace, como antes.
    await fila.getByRole('button').first().click()
    await expect
      .poll(() => app.evaluate(() => (globalThis as { enlacesAfuera?: string[] }).enlacesAfuera ?? []))
      .toEqual(['https://github.com/tldraw/tldraw'])

    // Sin vista previa: el renglón de siempre, con el ícono y el nombre sacado de la dirección.
    await campo.fill('https://ejemplo.com/sin-vista')
    await campo.press('Enter')
    const otra = ideas.locator('.idp-item[data-codigo="T-3"]')
    await expect(otra.locator('.titulo-fila')).toBeVisible()
    await expect(otra.locator('img.idp-miniatura')).toHaveCount(0)
    await expect(otra.locator('.icono-fila')).toBeVisible()
    await expect(ideas.locator('.recuadro.error')).toHaveCount(0)
  } finally {
    await app.close()
  }
})

test('Un enlace anotado antes de la vista previa la trae solo al verlo, y su detalle es lo que escribiste (R-168)', async () => {
  await escribir(
    'Alfa/docs/trabajo.md',
    `${TRABAJO}
## T-2 — tldraw/tldraw
Estado: nueva · Idea: enlace · Fecha: 2026-11-16 · Enlace: https://github.com/tldraw/tldraw
Evaluada el 2026-11-26: leerlo y proponer qué copiar es chico.
una pizarra para ver si copiamos ideas
`,
  )
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_VISTA_PREVIA: 'falsa',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  try {
    const win = await app.firstWindow()
    await win.setViewportSize({ width: 1440, height: 900 })
    await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
    await win
      .getByRole('navigation', { name: 'Secciones del proyecto' })
      .getByRole('button', { name: 'Ideas' })
      .click()
    const fila = win.locator('[data-seccion="ideas"] .idp-item[data-codigo="T-2"]')
    await expect(fila.locator('img.idp-miniatura')).toBeVisible()
    await expect(fila.locator('.titulo-fila')).toHaveText('La página de github.com')
    await expect(fila.locator('.detalle')).toHaveText('github.com · una pizarra para ver si copiamos ideas')
    await expect
      .poll(() => readFile(join(raiz, 'Alfa/docs/ideas/T-2.md'), 'utf8').catch(() => ''))
      .toMatch(/^> \[La página de github\.com\]/)
    expect(await readdir(join(raiz, 'Alfa/docs/ideas/T-2'))).toHaveLength(1)
    await win.screenshot({ path: 'test-results/r168-enlace-viejo.png' })
  } finally {
    await app.close()
  }
})
