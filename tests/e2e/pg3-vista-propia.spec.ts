// PG-I3 con la app abierta y el motor falso (frente Plugins, T-95, D-268): un plugin con `"vista": "propia"` dibuja su
// pantalla (íconos de su carpeta y en `data:`, con las clases de Iridium) en su sección, en un `webview` con el mismo
// encierro que la página escondida; su `$.confirmar` abre el cuadro de Iridium; `$.mostrar` no se usa; y un cambio en
// su código vuelve a montar la vista con lo nuevo.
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

async function escribir(carpeta: string, archivos: Record<string, string>) {
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(join(carpeta, ruta, '..'), { recursive: true })
    await writeFile(join(carpeta, ruta), texto)
  }
}

const ficha = JSON.stringify({
  version: 1,
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
  icono: null,
  archivado: false,
  reemplazadoPor: null,
})
const estado =
  '# Estado del proyecto\n\n**Última actualización:** 2026-12-04\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n'

const ICONO_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><rect x="3" y="3" width="18" height="18" rx="4" fill="#3ccf7f"/></svg>'

/** «Apps»: una lista con íconos y Desinstalar en cada fila, que pregunta con el cuadro de Iridium. */
const APPS_JS = `
const APPS = [
  { id: 'alfa', nombre: 'Alfa Editor', icono: './icono.svg' },
  { id: 'beta', nombre: 'Beta Player', icono: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="9" fill="orange"/></svg>') },
]
async function dibujar($) {
  const quitadas = (await $.recuperar('quitadas')) || []
  const pruebas = []
  try { await $.mostrar([{ tipo: 'texto', texto: 'x' }]); pruebas.push('mostrar: pasó') } catch { pruebas.push('mostrar: bloqueado') }
  try { await fetch('https://example.com'); pruebas.push('internet: pasó') } catch { pruebas.push('internet: bloqueado') }
  document.body.innerHTML = '<h2 class="bloque-titulo">Apps instaladas</h2><div class="filas con-lineas" id="lista"></div><p class="expl" id="pruebas"></p>'
  const lista = document.getElementById('lista')
  for (const a of APPS) {
    const fila = document.createElement('div')
    fila.className = 'fila'
    fila.dataset.app = a.id
    const quitada = quitadas.includes(a.id)
    fila.innerHTML = '<img alt="" width="24" height="24"><span class="titulo-fila"></span><span class="acciones siempre"></span>'
    fila.querySelector('img').src = a.icono
    fila.querySelector('.titulo-fila').textContent = a.nombre + (quitada ? ' (desinstalada)' : '')
    if (!quitada) {
      const b = document.createElement('button')
      b.className = 'boton sin-fondo chico'
      b.textContent = 'Desinstalar'
      b.onclick = async () => {
        const si = await $.confirmar({ texto: '¿Desinstalar ' + a.nombre + '?', boton: 'Desinstalar', peligro: true })
        if (!si) return
        await $.guardar('quitadas', [...quitadas, a.id])
        await dibujar($)
      }
      fila.querySelector('.acciones').appendChild(b)
    }
    lista.appendChild(fila)
  }
  document.getElementById('pruebas').textContent = pruebas.join(' · ')
}
export default function ($) {
  $.al('mostrar', () => dibujar($))
}
`

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_CLAUDE: join(base, '.claude'),
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_OCULTA: '1',
    IRIDIUM_NAVEGADOR: 'falso',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abierta = app
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

/** Corre algo en la página de la vista propia de un plugin (el `webview` de su sección); null si no está. */
function enLaVista(app: ElectronApplication, carpeta: string, js: string): Promise<unknown> {
  return app.evaluate(
    async ({ webContents }, [c, codigo]) => {
      const wc = webContents
        .getAllWebContents()
        .find((w) => w.getType() === 'webview' && w.getURL().startsWith(`iridium-plugin://${c}/`))
      if (!wc || wc.isDestroyed() || wc.isLoading()) return null
      return wc.executeJavaScript(codigo, true).catch(() => null)
    },
    [carpeta, js] as const,
  )
}

test.setTimeout(150_000)

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-pg3-'))
  raiz = join(base, 'PROYECTOS')
  datos = join(base, 'datos')
  await armarCarpetaClaude(
    join(base, '.claude'),
    join(raiz, '.iridium', 'Skills'),
    join(base, 'afuera-claude'),
  )
  await escribir(join(raiz, 'Alfa'), {
    '.proyecto.json': ficha,
    'docs/estado.md': estado,
    '.iridium/plugins/apps/plugin.json': JSON.stringify({
      contrato: 1,
      nombre: 'Apps',
      vista: 'propia',
      botones: [{ id: 'listar', texto: 'Listar', comando: 'echo apps' }],
    }),
    '.iridium/plugins/apps/plugin.js': APPS_JS,
    '.iridium/plugins/apps/icono.svg': ICONO_SVG,
  })
  await mkdir(datos, { recursive: true })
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

async function abrirApps(win: Page) {
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  const barra = win.getByRole('navigation', { name: 'Secciones del proyecto' })
  await barra.getByRole('button', { name: 'Apps' }).click()
}

const FILAS = `[...document.querySelectorAll('.fila')].map((f) => ({ texto: f.querySelector('.titulo-fila').textContent, icono: f.querySelector('img').naturalWidth }))`

test('dibuja su propia pantalla con íconos y las clases de Iridium, con el mismo encierro (PG-I3)', async () => {
  const { app, win } = await abrirApps2()
  const seccion = win.locator('[data-seccion="plugin:apps"]')
  await expect(seccion.locator('webview')).toBeVisible({ timeout: 15_000 })
  await expect(seccion.getByRole('button', { name: 'Listar' })).toBeVisible()
  await expect
    .poll(() => enLaVista(app, 'apps', FILAS), { timeout: 20_000 })
    .toEqual([
      { texto: 'Alfa Editor', icono: 24 },
      { texto: 'Beta Player', icono: 24 },
    ])
  // Las piezas de Iridium cargadas: una fila es flex, como en la app; y el fondo es el de Iridium.
  const estilos = await enLaVista(
    app,
    'apps',
    `({ fila: getComputedStyle(document.querySelector('.fila')).display, fondo: getComputedStyle(document.body).backgroundColor })`,
  )
  const fondoIridium = await win.evaluate(() => getComputedStyle(document.body).backgroundColor)
  expect(estilos).toEqual({ fila: 'flex', fondo: fondoIridium })
  expect(await enLaVista(app, 'apps', `document.getElementById('pruebas').textContent`)).toBe(
    'mostrar: bloqueado · internet: bloqueado',
  )
  expect(await enLaVista(app, 'apps', `typeof require + ' ' + typeof process`)).toBe('undefined undefined')
  await win.waitForTimeout(300)
  await win.screenshot({ path: 'test-results/pg3-vista-propia.png' })
})

test('$.confirmar abre el cuadro de Iridium por encima de la vista, y la respuesta vuelve al plugin', async () => {
  const { app, win } = await abrirApps2()
  await expect.poll(() => enLaVista(app, 'apps', FILAS), { timeout: 20_000 }).toHaveLength(2)
  await enLaVista(app, 'apps', `document.querySelector('[data-app="beta"] button').click(), true`)
  const cuadro = win.getByRole('alertdialog', { name: '¿Desinstalar Beta Player?' })
  await expect(cuadro).toBeVisible()
  await win.waitForTimeout(400)
  await win.screenshot({ path: 'test-results/pg3-confirmar.png' })
  await cuadro.getByRole('button', { name: 'Cancelar' }).click()
  await expect(cuadro).toBeHidden()
  await win.waitForTimeout(300)
  expect(await enLaVista(app, 'apps', FILAS)).toEqual([
    { texto: 'Alfa Editor', icono: 24 },
    { texto: 'Beta Player', icono: 24 },
  ])
  await enLaVista(app, 'apps', `document.querySelector('[data-app="beta"] button').click(), true`)
  await win
    .getByRole('alertdialog', { name: '¿Desinstalar Beta Player?' })
    .getByRole('button', { name: 'Desinstalar' })
    .click()
  await expect
    .poll(() => enLaVista(app, 'apps', FILAS), { timeout: 10_000 })
    .toContainEqual({ texto: 'Beta Player (desinstalada)', icono: 24 })
})

test('un cambio en su código vuelve a montar la vista con lo nuevo', async () => {
  const { app, win } = await abrirApps2()
  await expect.poll(() => enLaVista(app, 'apps', FILAS), { timeout: 20_000 }).toHaveLength(2)
  await writeFile(
    join(raiz, 'Alfa', '.iridium', 'plugins', 'apps', 'plugin.js'),
    `export default function ($) { $.al('mostrar', () => { document.body.innerHTML = '<p id="nuevo">Versión nueva</p>' }) }`,
  )
  await expect
    .poll(() => enLaVista(app, 'apps', `document.getElementById('nuevo')?.textContent ?? null`), {
      timeout: 20_000,
    })
    .toBe('Versión nueva')
  await expect(win.locator('[data-seccion="plugin:apps"]').getByRole('alert')).toHaveCount(0)
})

async function abrirApps2() {
  const r = await abrir()
  await abrirApps(r.win)
  return r
}
