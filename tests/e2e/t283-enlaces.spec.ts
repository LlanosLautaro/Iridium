// T-283 con la app abierta y el motor falso: «Enlaces», el plugin de Iridium (`.iridium/plugins/enlaces/`), en un
// proyecto de muestra. Con su sección a la vista anota cada enlace que se copia (lo que ya estaba copiado al abrirla no),
// no repite, se clasifican por proyecto (uno de la lista u «Otro proyecto…»), «Abrir el siguiente» abre en el navegador
// el más viejo sin ver y lo marca visto; con la sección escondida o en pausa no anota nada. El portapapeles es el de
// mentira (`IRIDIUM_PORTAPAPELES=falso`): la prueba no toca el de la PC.
import { copyFile, mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, type Page, test } from '@playwright/test'
import { armarCarpetaClaude } from '../muestras/carpeta-claude'

let base: string
let raiz: string
let datos: string
let abierta: ElectronApplication | null = null

const ficha = JSON.stringify({
  version: 1,
  nombre: 'Alfa',
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
  icono: null,
  archivado: false,
  reemplazadoPor: null,
})
const estado =
  '# Estado del proyecto\n\n**Última actualización:** 2026-12-17\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n'

test.setTimeout(150_000)

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-t283-'))
  raiz = join(base, 'PROYECTOS')
  datos = join(base, 'datos')
  await armarCarpetaClaude(
    join(base, '.claude'),
    join(raiz, '.iridium', 'Skills'),
    join(base, 'afuera-claude'),
  )
  const alfa = join(raiz, 'Alfa')
  await mkdir(join(alfa, 'docs'), { recursive: true })
  await writeFile(join(alfa, '.proyecto.json'), ficha)
  await writeFile(join(alfa, 'docs', 'estado.md'), estado)
  // El plugin tal cual está en Iridium.
  const desde = join('.iridium', 'plugins', 'enlaces')
  const hacia = join(alfa, '.iridium', 'plugins', 'enlaces')
  await mkdir(hacia, { recursive: true })
  // Sin los resúmenes de esta PC (gitignorados): la prueba pone los suyos.
  for (const a of await readdir(desde))
    if (!a.startsWith('resumenes')) await copyFile(join(desde, a), join(hacia, a))
  // Lo que dejó la IA para uno de los enlaces, con la dirección escrita un poco distinta.
  await writeFile(
    join(hacia, 'resumenes.json'),
    resumenes({ 'http://github.com/alfa/beta/': 'Un repo de prueba.' }),
  )
  await mkdir(datos, { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})

test.afterEach(async () => {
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
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abierta = app
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

/** El `resumenes.json` que escribe `tools/enlaces.mjs`. */
const resumenes = (r: Record<string, string>, destinos: Record<string, string> = {}) =>
  JSON.stringify({
    version: 1,
    enlaces: Object.fromEntries(
      Object.entries(r).map(([u, t]) => [
        u,
        {
          resumen: t,
          etiquetas: ['prueba'],
          ...(destinos[u] ? { destino: destinos[u] } : {}),
          fecha: '2026-12-17',
        },
      ]),
    ),
  })

const RESUMENES = `[...document.querySelectorAll('#lista .fila')].map((f) => [
  f.querySelector('.sitio').textContent,
  f.querySelector('.resumen-enlace')?.textContent ?? null,
])`

const copiar = (app: ElectronApplication, texto: string) =>
  app.evaluate((_e, t) => {
    ;(globalThis as { portapapeles?: string }).portapapeles = t
  }, texto)

const abiertos = (app: ElectronApplication) =>
  app.evaluate(() => (globalThis as { enlacesAfuera?: string[] }).enlacesAfuera ?? [])

/** Corre algo en la página de la vista propia de «Enlaces»; null si no está. */
function enLaVista(app: ElectronApplication, js: string): Promise<unknown> {
  return app.evaluate(async ({ webContents }, codigo) => {
    const wc = webContents
      .getAllWebContents()
      .find((w) => w.getType() === 'webview' && w.getURL().startsWith('iridium-plugin://enlaces/'))
    if (!wc || wc.isDestroyed() || wc.isLoading()) return null
    return wc.executeJavaScript(codigo, true).catch(() => null)
  }, js)
}

const FILAS = `[...document.querySelectorAll('#lista .fila')].map((f) => ({
  sitio: f.querySelector('.sitio').textContent,
  resto: f.querySelector('.resto').textContent.trim(),
  visto: f.querySelector('input[type=checkbox]').checked,
  destino: f.querySelector('select')?.value ?? null,
}))`

async function irA(win: Page, seccion: string) {
  const barra = win.getByRole('navigation', { name: 'Secciones del proyecto' })
  await barra.getByRole('button', { name: seccion, exact: true }).click()
}

test('anota lo que copiás con su sección a la vista, sin repetir; clasifica y abre de a uno (T-283)', async () => {
  const { app, win } = await abrir()
  // Lo que ya estaba copiado antes de abrir la sección no se anota.
  await copiar(app, 'https://viejo.org/ya-estaba')
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await irA(win, 'Enlaces')
  await expect(win.locator('[data-seccion="plugin:enlaces"] webview')).toBeVisible({ timeout: 15_000 })
  await expect
    .poll(() => enLaVista(app, `document.querySelector('#lista')?.textContent ?? null`), { timeout: 20_000 })
    .toContain('Todavía no hay enlaces')
  await win.waitForTimeout(1500)
  await win.screenshot({ path: 'test-results/t283-vacio.png' })
  expect(await enLaVista(app, FILAS)).toEqual([])

  // Uno, después dos juntos dentro de un texto, después uno repetido.
  const copiado = Date.now()
  await copiar(app, 'https://github.com/alfa/beta')
  await expect.poll(() => enLaVista(app, FILAS), { timeout: 10_000, intervals: [50] }).toHaveLength(1)
  // Se anota casi al copiar (mira cada 300 ms y guarda después de mostrarlo).
  const tardo = Date.now() - copiado
  console.log(`Enlaces: anotado ${tardo} ms después de copiar`)
  expect(tardo).toBeLessThan(1500)
  await copiar(app, 'Mirá esto: https://www.ejemplo.org/guia/, y también (https://docs.ejemplo.org/api?v=2).')
  await expect.poll(() => enLaVista(app, FILAS), { timeout: 10_000 }).toHaveLength(3)
  await copiar(app, 'https://GITHUB.com/alfa/beta/')
  await expect
    .poll(() => enLaVista(app, `document.getElementById('aviso').textContent`), { timeout: 10_000 })
    .toBe('Ese enlace ya estaba en la lista')
  // Suena una vez por cada copia: «nuevo» las dos que anotaron algo, «repetido» la que ya estaba.
  expect(await enLaVista(app, `globalThis.sonidosEnlaces ?? []`)).toEqual(['nuevo', 'nuevo', 'repetido'])
  // Con Iridium tapado por el navegador, sus relojes no se frenan: sigue mirando lo copiado al mismo ritmo.
  expect(
    await app.evaluate(({ webContents }) =>
      webContents
        .getAllWebContents()
        .filter((w) => w.getType() === 'webview')
        .map((w) => w.getBackgroundThrottling()),
    ),
  ).toContain(false)
  expect(await enLaVista(app, FILAS)).toEqual([
    { sitio: 'docs.ejemplo.org', resto: '/api?v=2', visto: false, destino: '' },
    { sitio: 'ejemplo.org', resto: '/guia', visto: false, destino: '' },
    { sitio: 'github.com', resto: '/alfa/beta', visto: false, destino: '' },
  ])
  // El resumen de la IA, debajo del enlace que lo tiene; las etiquetas, en chips de color en la línea de abajo.
  expect(await enLaVista(app, RESUMENES)).toEqual([
    ['docs.ejemplo.org', null],
    ['ejemplo.org', null],
    ['github.com', 'Un repo de prueba.'],
  ])
  expect(
    await enLaVista(
      app,
      `[...document.querySelectorAll('#lista .fila')[2].querySelectorAll('.etiqueta-enlace')].map((c) => [c.textContent, /tono-\\d/.test(c.className), getComputedStyle(c).color !== getComputedStyle(document.body).color])`,
    ),
  ).toEqual([['prueba', true, true]])

  // Clasificar: el proyecto donde vive el plugin ya está para elegir; otro se escribe con «Otro proyecto…».
  await enLaVista(
    app,
    `(() => { const s = document.querySelectorAll('#lista select')[2]; s.value = 'Alfa'; s.dispatchEvent(new Event('change')); return true })()`,
  )
  await expect
    .poll(async () => ((await enLaVista(app, FILAS)) as { destino: string }[])[2]?.destino)
    .toBe('Alfa')
  await enLaVista(
    app,
    `(() => { const s = document.querySelectorAll('#lista select')[0]; s.value = '\\u0000otro'; s.dispatchEvent(new Event('change')); return true })()`,
  )
  await expect.poll(() => enLaVista(app, `!!document.querySelector('#lista .destino .campo')`)).toBe(true)
  await enLaVista(
    app,
    `(() => { const c = document.querySelector('#lista .destino .campo'); c.value = 'Beta'; c.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); return true })()`,
  )
  await expect
    .poll(async () => ((await enLaVista(app, FILAS)) as { destino: string }[]).map((f) => f.destino))
    .toEqual(['Beta', '', 'Alfa'])

  // Abrir el siguiente: el más viejo sin ver, al navegador, y queda visto (con «Por ver» elegido, sale de la lista).
  await enLaVista(app, `document.getElementById('siguiente').click(), true`)
  await expect.poll(() => abiertos(app)).toEqual(['https://github.com/alfa/beta'])
  await expect.poll(() => enLaVista(app, FILAS)).toHaveLength(2)
  await enLaVista(
    app,
    `[...document.querySelectorAll('#filtros-estado .filtro')].find((b) => b.textContent.startsWith('Todos')).click(), true`,
  )
  await expect
    .poll(async () => ((await enLaVista(app, FILAS)) as { visto: boolean }[]).map((f) => f.visto))
    .toEqual([false, false, true])
  await win.waitForTimeout(500)
  await win.screenshot({ path: 'test-results/t283-lista.png' })

  // Con la sección escondida no anota: al volver, lo copiado mientras tanto no está.
  await irA(win, 'Scripts')
  await win.waitForTimeout(500)
  await copiar(app, 'https://escondido.org/no')
  // Mientras, la IA resume otro y propone el proyecto de dos: al volver a la sección se ve, y el propuesto se pone
  // solo en el que no tenía (el de github.com ya era de Alfa y sigue así).
  await writeFile(
    join(raiz, 'Alfa', '.iridium', 'plugins', 'enlaces', 'resumenes.json'),
    resumenes(
      {
        'https://github.com/alfa/beta': 'Un repo de prueba.',
        'https://www.ejemplo.org/guia': 'Una guía.',
      },
      { 'https://github.com/alfa/beta': 'Delta', 'https://www.ejemplo.org/guia': 'Gamma' },
    ),
  )
  await win.waitForTimeout(2000)
  await irA(win, 'Enlaces')
  // La sección quedó montada: vuelve como estaba, con «Todos» elegido.
  await expect.poll(() => enLaVista(app, FILAS), { timeout: 20_000 }).toHaveLength(3)
  await win.waitForTimeout(2000)
  expect(JSON.stringify(await enLaVista(app, FILAS))).not.toContain('escondido.org')
  await expect
    .poll(() => enLaVista(app, RESUMENES))
    .toEqual([
      ['docs.ejemplo.org', null],
      ['ejemplo.org', 'Una guía.'],
      ['github.com', 'Un repo de prueba.'],
    ])
  await expect
    .poll(async () => ((await enLaVista(app, FILAS)) as { destino: string }[]).map((f) => f.destino))
    .toEqual(['Beta', 'Gamma', 'Alfa'])
  expect(
    await enLaVista(
      app,
      `[...document.querySelectorAll('#filtros-destino .filtro')].map((b) => b.textContent)`,
    ),
  ).toEqual(expect.arrayContaining([expect.stringContaining('Gamma')]))

  // En pausa tampoco; al seguir, lo que se copie después sí.
  await enLaVista(app, `document.getElementById('capturando').click(), true`)
  await copiar(app, 'https://pausa.org/no')
  await win.waitForTimeout(2000)
  expect(JSON.stringify(await enLaVista(app, FILAS))).not.toContain('pausa.org')
  await enLaVista(app, `document.getElementById('capturando').click(), true`)
  await win.waitForTimeout(1500)
  await copiar(app, 'https://despues.org/si')
  await expect
    .poll(async () => JSON.stringify(await enLaVista(app, FILAS)), { timeout: 10_000 })
    .toContain('despues.org')

  // Con Iridium minimizado (copiando desde el navegador), sigue anotando enseguida.
  await app.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()
      .find((w) => w.isVisible())
      ?.minimize(),
  )
  await win.waitForTimeout(1500)
  const minimizado = Date.now()
  await copiar(app, 'https://minimizado.org/si')
  await expect
    .poll(async () => JSON.stringify(await enLaVista(app, FILAS)), { timeout: 10_000, intervals: [50] })
    .toContain('minimizado.org')
  console.log(`Enlaces: con Iridium minimizado, anotado ${Date.now() - minimizado} ms después de copiar`)
  await app.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()
      .find((w) => w.isMinimized())
      ?.restore(),
  )
})
