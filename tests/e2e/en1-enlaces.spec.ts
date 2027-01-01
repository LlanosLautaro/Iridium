// EN-I1 (frente Enlaces) con la app abierta, el motor falso, el sitio de prueba (`IRIDIUM_VISTA_PREVIA=falsa`), el
// navegador de mentira y el portapapeles de mentira (`IRIDIUM_PORTAPAPELES=falso`: no toca el de la PC). La sección
// Enlaces del inicio (Ctrl+6): la primera vez llegan los enlaces del plugin con su aviso; lo copiado se anota con la
// sección a la vista (no lo que ya estaba, ni en pausa, ni en otra sección); uno que ya estaba se resalta; uno del
// historial avisa con Volver a mirarlo; la ficha guarda la nota y Descartar pide el porqué; Abrir el siguiente abre el
// más viejo por ver. Todo queda en `enlaces.json` de la carpeta Ideas. Proyectos y enlaces inventados (D-082).

import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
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

const copiar = (app: ElectronApplication, texto: string) =>
  app.evaluate((_e, t) => {
    ;(globalThis as { portapapeles?: string }).portapapeles = t
  }, texto)

const abiertos = (app: ElectronApplication) =>
  app.evaluate(() => (globalThis as { enlacesAfuera?: string[] }).enlacesAfuera ?? [])

const sonidos = (win: Page) =>
  win.evaluate(() => (globalThis as { sonidosEnlaces?: string[] }).sonidosEnlaces ?? [])

const titulos = (win: Page) => win.locator('.en-cuerpo .en-fila .titulo-fila').allTextContents()

const enDisco = async () =>
  JSON.parse(await readFile(join(raiz, '.iridium', 'Ideas', 'enlaces.json'), 'utf8')) as {
    enlaces: {
      url: string
      estado: string
      nota: string
      porque: string | null
      proyectos: { nombre: string }[]
    }[]
  }

test('Enlaces: la mudanza, anotar lo copiado, uno que ya estaba, la ficha, el historial y Abrir el siguiente (EN-I1)', async () => {
  const { app, win } = await abrir()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  // Lo que ya estaba copiado antes de abrir la sección no se anota.
  await copiar(app, 'https://viejo.org/ya-estaba')
  await win.keyboard.press('Control+6')
  const seccion = win.locator('section[aria-label="Enlaces"]')
  await expect(seccion.getByRole('heading', { name: 'Enlaces' })).toBeVisible()

  // La primera vez: llegaron los del plugin, con su aviso.
  await expect(seccion.getByText('Llegaron 2 enlaces del plugin')).toBeVisible({ timeout: 15_000 })
  await expect(seccion.getByRole('button', { name: /Por ver/ })).toContainText('1')
  await win.screenshot({ path: 'test-results/en1-mudanza.png' })
  await seccion.getByRole('button', { name: 'Ver los cambios de etiquetas' }).click()
  await expect(win.getByText('biblioteca-código → Librería')).toBeVisible()
  await win.keyboard.press('Escape')
  await seccion.getByRole('button', { name: 'Entendido' }).click()
  await expect(seccion.getByText('Llegaron 2 enlaces del plugin')).toHaveCount(0)
  // Llegó sin título: se le pide al sitio al abrir la sección (T-313).
  // El de la pizarra trae su resumen, su tipo, su tema y su proyecto emparejado («Beta · El tablero»).
  const pizarra = seccion.locator('.en-fila', { hasText: 'La página de github.com' })
  await expect(pizarra.locator('.detalle')).toHaveText('github.com · Librería · diseño')
  await expect(pizarra.locator('.proyectos-fila')).toHaveText('Beta · El tablero')

  // Copiar uno nuevo lo anota primero en Por ver, con el sonido, y busca su título.
  await win.waitForTimeout(1200)
  expect((await titulos(win)).some((t) => t.includes('viejo.org'))).toBe(false)
  const copiado = Date.now()
  await copiar(app, 'Mirá esto: https://nuevo.org/una-cosa.')
  await expect(seccion.locator('.en-fila').first()).toContainText(/nuevo\.org/, { timeout: 5000 })
  console.log(`Enlaces: anotado ${Date.now() - copiado} ms después de copiar`)
  await expect(seccion.locator('.en-fila').first().locator('.titulo-fila')).toHaveText(
    'La página de nuevo.org',
    {
      timeout: 10_000,
    },
  )
  expect(await sonidos(win)).toEqual(['nuevo'])

  // Uno que ya estaba: «toc», resaltado con Ya estaba y abierto con su ficha.
  await copiar(app, 'http://www.github.com/alfa/pizarra/?utm_source=x')
  await expect(seccion.locator('.en-fila.elegida')).toContainText('Ya estaba', { timeout: 5000 })
  await expect(seccion.getByText('Una pizarra infinita de prueba.')).toBeVisible()
  expect(await sonidos(win)).toEqual(['nuevo', 'repetido'])
  await win.screenshot({ path: 'test-results/en1-ya-estaba.png' })

  // La ficha: la nota se guarda sola; Descartar… pide el porqué y lo pasa al historial.
  await seccion.getByRole('textbox', { name: 'Tu nota' }).fill('mirar las flechas')
  await seccion.getByRole('button', { name: 'Descartar…' }).click()
  await seccion.getByRole('textbox', { name: 'Por qué no sirve' }).fill('pide cuenta')
  await seccion.getByRole('button', { name: 'Descartar', exact: true }).click()
  await expect(seccion.getByRole('button', { name: /Historial/ })).toContainText('1')
  await seccion.getByRole('button', { name: /Historial/ }).click()
  await expect(seccion.locator('.en-fila', { hasText: 'Descartado: pide cuenta' })).toBeVisible()
  await win.screenshot({ path: 'test-results/en1-historial.png' })
  await seccion.getByRole('button', { name: /Por ver/ }).click()

  // Copiar uno del historial avisa con su porqué; Volver a mirarlo lo pasa a Por ver.
  await copiar(app, 'https://github.com/alfa/pizarra')
  const aviso = seccion.locator('.recuadro', { hasText: 'Ya lo tuviste' })
  await expect(aviso).toContainText('«pide cuenta»', { timeout: 5000 })
  await win.screenshot({ path: 'test-results/en1-vuelve.png' })
  await aviso.getByRole('button', { name: 'Volver a mirarlo' }).click()
  await expect(aviso).toHaveCount(0)
  await expect(seccion.getByRole('button', { name: /Por ver/ })).toContainText('2')

  // Abrir el siguiente: el más viejo de Por ver, en el navegador, y queda visto.
  await seccion.getByRole('button', { name: 'Abrir el siguiente' }).click()
  await expect.poll(() => abiertos(app)).toEqual(['https://github.com/alfa/pizarra'])
  await expect(seccion.getByRole('button', { name: /Vistos/ })).toContainText('2')

  // Buscar filtra; con algo en el historial lo dice.
  await seccion.getByRole('searchbox', { name: 'Buscar o anotar un enlace' }).fill('guia')
  await seccion.getByRole('button', { name: /Todos/ }).click()
  expect(await titulos(win)).toEqual(['La página de ejemplo.org'])
  await seccion.getByRole('searchbox', { name: 'Buscar o anotar un enlace' }).fill('')

  // En pausa no anota nada; en otra sección tampoco.
  await seccion.getByRole('switch').uncheck()
  await expect(seccion.getByText('En pausa: lo que copies no se anota')).toBeVisible()
  await copiar(app, 'https://en-pausa.org')
  await win.waitForTimeout(1500)
  expect((await titulos(win)).some((t) => t.includes('en-pausa'))).toBe(false)
  await seccion.getByRole('switch').check()
  await win.keyboard.press('Control+1')
  await copiar(app, 'https://en-otra-seccion.org')
  await win.waitForTimeout(1500)
  await win.keyboard.press('Control+6')
  await win.waitForTimeout(1500)
  expect((await titulos(win)).some((t) => t.includes('en-otra-seccion') || t.includes('en-pausa'))).toBe(
    false,
  )
  await win.screenshot({ path: 'test-results/en1-lista.png' })

  // Todo quedó en la carpeta Ideas.
  await expect
    .poll(async () => (await enDisco()).enlaces.map((e) => e.url).sort(), { timeout: 5000 })
    .toEqual(['https://ejemplo.org/guia', 'https://github.com/alfa/pizarra', 'https://nuevo.org/una-cosa'])
  const pizarraEnDisco = (await enDisco()).enlaces.find((e) => e.url.includes('pizarra'))
  expect(pizarraEnDisco).toMatchObject({ estado: 'visto', nota: 'mirar las flechas', porque: 'pide cuenta' })
  expect(pizarraEnDisco?.proyectos.map((p) => p.nombre)).toEqual(['Beta'])
})
