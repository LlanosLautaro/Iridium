// EN-I2 (frente Enlaces) con la app abierta, el motor falso y el conector de verdad: Resumir los nuevos deja citado el
// pedido sin mandarlo; lo que escribe la IA por el conector completa la sección abierta sola; la de un proyecto ve solo
// los suyos y marca uno en uso. La prueba le habla al conector por HTTP, como la IA. Proyectos y enlaces inventados.

import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import { armarCarpetaClaude } from '../muestras/carpeta-claude'

let base: string
let raiz: string
let datos: string
let abierta: ElectronApplication | null = null

const ficha = (nombre: string) =>
  JSON.stringify({
    version: 1,
    nombre,
    descripcion: 'Un proyecto',
    estado: 'en-desarrollo',
    etiquetas: [],
    icono: null,
    archivado: false,
    reemplazadoPor: null,
  })
const estado =
  '# Estado del proyecto\n\n**Última actualización:** 2026-12-17\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n'

test.setTimeout(180_000)

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-en1-'))
  raiz = join(base, 'PROYECTOS')
  datos = join(base, 'datos')
  await armarCarpetaClaude(
    join(base, '.claude'),
    join(raiz, '.iridium', 'Skills'),
    join(base, 'afuera-claude'),
  )
  for (const n of ['Alfa', 'Beta']) {
    await mkdir(join(raiz, n, 'docs'), { recursive: true })
    await writeFile(join(raiz, n, '.proyecto.json'), ficha(n))
    await writeFile(join(raiz, n, 'docs', 'estado.md'), estado)
  }
  // El plugin «Enlaces» en Alfa, con lo que guardó en esta PC y un resumen de la IA: la mudanza los trae.
  const alfa = join(raiz, 'Alfa')
  const plugin = join(alfa, '.iridium', 'plugins', 'enlaces')
  await mkdir(plugin, { recursive: true })
  await writeFile(join(plugin, 'plugin.json'), '{"contrato":1,"nombre":"Enlaces","vista":"propia"}')
  await writeFile(
    join(plugin, 'resumenes.json'),
    JSON.stringify({
      version: 1,
      enlaces: {
        'https://github.com/alfa/pizarra': {
          resumen: 'Una pizarra infinita de prueba.',
          etiquetas: ['biblioteca-código', 'diseño-ui'],
        },
      },
    }),
  )
  const huella = createHash('sha256').update(alfa.toLowerCase()).digest('hex').slice(0, 16)
  await mkdir(join(datos, 'plugins-datos', huella), { recursive: true })
  await writeFile(
    join(datos, 'plugins-datos', huella, 'enlaces.json'),
    JSON.stringify({
      version: 1,
      guardado: {
        enlaces: [
          {
            id: 'a',
            url: 'https://github.com/alfa/pizarra',
            cuando: new Date(2026, 11, 10).getTime(),
            visto: false,
            destino: 'Beta · El tablero',
            nota: '',
          },
          {
            id: 'b',
            url: 'https://ejemplo.org/guia',
            cuando: new Date(2026, 11, 12).getTime(),
            visto: true,
            destino: '',
            nota: 'una guía',
          },
        ],
        destinos: ['Beta · El tablero'],
      },
    }),
  )
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})

test.afterEach(async () => {
  await cerrarAbiertas()
  const app = abierta
  abierta = null
  if (app) {
    const cerro = await Promise.race([
      app.close().then(() => true),
      new Promise<boolean>((listo) => setTimeout(() => listo(false), 10_000)),
    ]).catch(() => false)
    if (!cerro) app.process().kill()
  }
  await rm(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }).catch(() => {})
})

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_CLAUDE: join(base, '.claude'),
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_OCULTA: '1',
    IRIDIUM_NAVEGADOR: 'falso',
    IRIDIUM_PORTAPAPELES: 'falso',
    IRIDIUM_VISTA_PREVIA: 'falsa',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abierta = app
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await win.evaluate(() => {
    ;(globalThis as { sonidosEnlaces?: string[] }).sonidosEnlaces = []
  })
  return { app, win }
}

/** Le pide algo al conector como la IA de esa carpeta. */
async function comoLaIa(
  app: ElectronApplication,
  carpeta: string,
  name: string,
  args: Record<string, unknown>,
) {
  const c = await app.evaluate(
    (_e, r) =>
      (globalThis as { conexionIridium?: (r: string) => unknown }).conexionIridium?.(r) as {
        url: string
        llave: string
      },
    carpeta,
  )
  const r = await fetch(c.url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      authorization: `Bearer ${c.llave}`,
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
  })
  const j = (await r.json()) as { result: { content: { text: string }[]; isError?: boolean } }
  return { texto: j.result.content[0]?.text ?? '', error: j.result.isError === true }
}

test('Enlaces: Resumir los nuevos queda citado y la IA completa las fichas por el conector (EN-I2)', async () => {
  const { app, win } = await abrir()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  await win.keyboard.press('Control+6')
  const seccion = win.locator('section[aria-label="Enlaces"]')
  await seccion.getByRole('button', { name: 'Entendido' }).click()
  // De los dos mudados, uno trae resumen: falta uno.
  const resumir = seccion.getByRole('button', { name: /Resumir los nuevos/ })
  await expect(resumir).toContainText('1')
  await resumir.click()
  const chat = win.locator('aside[aria-label="Chat general"]')
  await expect(chat.getByText('Resumir el nuevo')).toBeVisible()
  await win.screenshot({ path: 'test-results/en2-citado.png' })

  const ideas = join(raiz, '.iridium', 'Ideas')
  const beta = join(raiz, 'Beta')
  const guia = 'https://ejemplo.org/guia'
  const faltan = await comoLaIa(app, ideas, 'enlaces_buscar', { sinResumen: true })
  expect(faltan.texto).toContain(guia)
  expect(faltan.texto).not.toContain('pizarra')

  // La ficha abierta se completa sola y el botón se va.
  await seccion.getByRole('button', { name: /Vistos/ }).click()
  await seccion.locator('.en-fila .en-abrir').first().click()
  await expect(seccion.getByText('Todavía no tiene resumen')).toBeVisible()
  // Con el cursor en el campo del chat (como queda al mandar con Enter) también se pone al día.
  await chat.getByRole('textbox').first().click()
  await comoLaIa(app, ideas, 'enlace_ficha', {
    url: guia,
    resumen: 'Una guía de prueba.',
    tipo: 'guia',
    temas: ['flechas'],
    proyecto: 'Alfa',
  })
  await expect(seccion.getByText('Una guía de prueba.')).toBeVisible({ timeout: 5000 })
  await expect(seccion.locator('.en-fila .detalle').first()).toHaveText('Guía · flechas')
  await expect(resumir).toHaveCount(0)

  // La IA de Beta ve solo el suyo y lo marca en uso; Alfa no ve el de Beta.
  const deBeta = await comoLaIa(app, beta, 'enlaces_buscar', {})
  expect(deBeta.texto).toContain('1 enlace para este proyecto')
  expect(deBeta.texto).not.toMatch(/Alfa|ejemplo\.org/)
  const pizarra = 'https://github.com/alfa/pizarra'
  expect(
    (await comoLaIa(app, join(raiz, 'Alfa'), 'enlace_marcar', { url: pizarra, estado: 'en-uso' })).error,
  ).toBe(true)
  await comoLaIa(app, beta, 'enlace_marcar', { url: pizarra, estado: 'en-uso', fue: 'T-4' })
  await seccion
    .getByRole('button', { name: /En uso/ })
    .first()
    .click()
  await seccion.locator('.en-fila .en-abrir').first().click()
  await expect(seccion.locator('.fechas')).toContainText('en uso hoy (T-4)')
  await win.screenshot({ path: 'test-results/en2-en-uso.png' })
})
