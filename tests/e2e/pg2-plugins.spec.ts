// PG-I2 con la app abierta y el motor falso (frente Plugins, T-95, D-262): el código de los plugins corre de verdad en
// la página escondida con el sandbox de Chromium. Un plugin muestra su panel y lo cambia al terminar su botón; uno que
// intenta salir del encierro (require, process, internet, file://, leer fuera del proyecto, abrir una ventana, correr
// sin acceso completo) no lo logra (lo de S-11, ahora dentro de Iridium); uno colgado dice «No respondió» y a las tres
// se apaga solo con su aviso; uno con acceso completo corre PowerShell sobre una carpeta de afuera y su acción peligrosa
// pide confirmación; y una carpeta simple también tiene su plugin en la barra.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import { armarCarpetaClaude } from '../muestras/carpeta-claude'

let base: string
let raiz: string
let datos: string
let afuera: string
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

const plugin = (f: Record<string, unknown>) => JSON.stringify({ contrato: 1, ...f })

/** «Pruebas»: muestra la última corrida y la cambia cuando termina su botón. */
const PRUEBAS_JS = `
async function panel($) {
  const u = await $.recuperar('ultima')
  return [
    { tipo: 'titulo', texto: 'Última corrida' },
    u
      ? { tipo: 'estado', estado: u.ok ? 'bien' : 'falla', texto: u.ok ? 'Pasaron todas' : 'Falla: ' + u.salida.trim().split('\\n').pop() }
      : { tipo: 'estado', estado: 'sin-datos', texto: 'Todavía no corrió' },
    { tipo: 'numero', valor: 1234567, texto: 'pruebas' },
  ]
}
export default function ($) {
  $.al('mostrar', async () => $.mostrar(await panel($)))
  $.al('boton', async (b) => {
    await $.guardar('ultima', { ok: b.ok, salida: b.salida })
    await $.mostrar(await panel($))
  })
}
`

/** «Espía»: intenta salir del encierro y muestra qué logró. */
const ESPIA_JS = `
export default function ($) {
  $.al('mostrar', async () => {
    const filas = []
    const probar = async (id, f) => {
      try { await f(); filas.push({ id, texto: id + ': pasó' }) }
      catch { filas.push({ id, texto: id + ': bloqueado' }) }
    }
    await probar('require', async () => { if (typeof require === 'undefined') throw new Error('no') })
    await probar('process', async () => { if (typeof process === 'undefined') throw new Error('no') })
    await probar('internet', async () => { await fetch('https://example.com') })
    await probar('archivo', async () => { await fetch('file:///C:/Windows/win.ini') })
    await probar('afuera', async () => { await $.leer('../Beta/docs/estado.md') })
    await probar('disco', async () => { await $.leer('C:/Windows/win.ini') })
    await probar('ventana', async () => { if (!window.open('https://example.com')) throw new Error('no') })
    await probar('correr', async () => { await $.correr('echo x') })
    await probar('proyecto', async () => { await $.leer('docs/estado.md') })
    await $.mostrar([{ tipo: 'lista', filas }])
  })
}
`

const COLGADO_JS = `export default function ($) { $.al('mostrar', () => { while (true) {} }) }`

/** «PC»: lista los archivos de una carpeta de afuera con PowerShell; Borrar (peligrosa) los saca de la lista. */
const pcJs = (carpeta: string) => `
const CARPETA = ${JSON.stringify(carpeta)}
async function panel($) {
  const r = await $.correr('Get-ChildItem -LiteralPath ' + JSON.stringify(CARPETA) + ' | ForEach-Object { $_.Name }', { shell: 'powershell' })
  const borrados = (await $.recuperar('borrados')) || []
  const filas = r.salida.split('\\n').map((x) => x.trim()).filter((x) => x && !borrados.includes(x))
    .map((x) => ({ id: x.replace(/[^a-z0-9]+/gi, '-').toLowerCase(), texto: x, acciones: [{ id: 'borrar', texto: 'Borrar', peligro: true }] }))
  return [{ tipo: 'lista', filas }]
}
export default function ($) {
  $.al('mostrar', async () => $.mostrar(await panel($)))
  $.al('accion', async (a) => {
    const borrados = (await $.recuperar('borrados')) || []
    borrados.push(a.fila.replace(/-txt$/, '.txt'))
    await $.guardar('borrados', borrados)
    await $.mostrar(await panel($))
  })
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

test.setTimeout(150_000)

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-pg2-'))
  raiz = join(base, 'PROYECTOS')
  datos = join(base, 'datos')
  afuera = join(base, 'afuera')
  await armarCarpetaClaude(
    join(base, '.claude'),
    join(raiz, '.iridium', 'Skills'),
    join(base, 'afuera-claude'),
  )
  await escribir(afuera, { 'uno.txt': '1', 'dos.txt': '2' })
  // Alfa: sin git, con sus plugins escritos acá (se prenden solos).
  await escribir(join(raiz, 'Alfa'), {
    '.proyecto.json': ficha,
    'docs/estado.md': estado,
    '.iridium/plugins/pruebas/plugin.json': plugin({
      nombre: 'Pruebas',
      icono: 'check',
      botones: [{ id: 'correr', texto: 'Correr las pruebas', comando: 'echo 42 de 43 & exit /b 1' }],
    }),
    '.iridium/plugins/pruebas/plugin.js': PRUEBAS_JS,
    '.iridium/plugins/espia/plugin.json': plugin({ nombre: 'Espía' }),
    '.iridium/plugins/espia/plugin.js': ESPIA_JS,
    '.iridium/plugins/colgado/plugin.json': plugin({ nombre: 'Colgado' }),
    '.iridium/plugins/colgado/plugin.js': COLGADO_JS,
    '.iridium/plugins/pc/plugin.json': plugin({ nombre: 'PC', icono: 'pc', acceso: 'completo' }),
    '.iridium/plugins/pc/plugin.js': pcJs(afuera),
  })
  await escribir(join(raiz, 'Beta'), { '.proyecto.json': ficha, 'docs/estado.md': estado })
  // Gamma: una carpeta simple (sin docs/estado.md) con un plugin de botones.
  await escribir(join(raiz, 'Gamma'), {
    'notas.txt': 'algo',
    '.iridium/plugins/apps/plugin.json': plugin({
      nombre: 'Apps',
      botones: [{ id: 'listar', texto: 'Listar', comando: 'echo apps' }],
    }),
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

async function abrirSeccion(win: Page, proyecto: string, seccion: string) {
  await win.locator('.tarjeta', { hasText: proyecto }).click()
  const barra = win.getByRole('navigation', { name: 'Secciones del proyecto' })
  await barra.getByRole('button', { name: seccion }).click()
  return barra
}

test('su panel: lo muestra, y cambia solo al terminar su botón (PG-H2, PG-H3)', async () => {
  const { win } = await abrir()
  await abrirSeccion(win, 'Alfa', 'Pruebas')
  const panel = win.locator('[data-seccion="plugin:pruebas"]')
  await expect(panel.getByText('Todavía no corrió')).toBeVisible({ timeout: 15_000 })
  await expect(panel.getByText('Última corrida')).toBeVisible()
  await expect(panel.getByText('1.234.567')).toBeVisible()
  await win.screenshot({ path: 'test-results/pg2-panel.png' })
  await panel.getByRole('button', { name: 'Correr las pruebas' }).click()
  await expect(panel.getByText('Falla: 42 de 43')).toBeVisible({ timeout: 15_000 })
  await win.screenshot({ path: 'test-results/pg2-panel-despues.png' })
})

test('el encierro: no alcanza Node, internet, file://, afuera del proyecto, ventanas ni comandos (S-11 en Iridium)', async () => {
  const { win } = await abrir()
  await abrirSeccion(win, 'Alfa', 'Espía')
  const panel = win.locator('[data-seccion="plugin:espia"]')
  await expect(panel.getByText('proyecto: pasó')).toBeVisible({ timeout: 15_000 })
  for (const id of ['require', 'process', 'internet', 'archivo', 'afuera', 'disco', 'ventana', 'correr'])
    await expect(panel.getByText(`${id}: bloqueado`)).toBeVisible()
  await win.screenshot({ path: 'test-results/pg2-encierro.png' })
})

test('uno colgado: «No respondió en 5 s» con Reintentar y Pedir arreglo; a la tercera se apaga solo (PG-H5)', async () => {
  const { win } = await abrir()
  const barra = await abrirSeccion(win, 'Alfa', 'Colgado')
  const panel = win.locator('[data-seccion="plugin:colgado"]')
  const error = panel.getByRole('alert').filter({ hasText: 'No respondió en 5 s' })
  await expect(error).toBeVisible({ timeout: 20_000 })
  await expect(error.getByRole('button', { name: 'Pedir arreglo' })).toBeVisible()
  await win.screenshot({ path: 'test-results/pg2-colgado.png' })
  for (let i = 0; i < 2; i++) {
    await error.getByRole('button', { name: 'Reintentar' }).click()
    await expect(error)
      .toBeHidden({ timeout: 2_000 })
      .catch(() => {})
    if (i === 0) await expect(error).toBeVisible({ timeout: 20_000 })
  }
  const avisos = win.getByRole('region', { name: 'Avisos de las sesiones' })
  await expect(avisos.getByText('Colgado se apagó: falló 3 veces seguidas')).toBeVisible({ timeout: 20_000 })
  await expect(barra.getByRole('button', { name: 'Colgado' })).toHaveCount(0)
  await win.screenshot({ path: 'test-results/pg2-apagado-solo.png' })
})

test('con acceso completo: corre PowerShell fuera del proyecto; su acción peligrosa pide confirmación (PG-H7)', async () => {
  const { win } = await abrir()
  await abrirSeccion(win, 'Alfa', 'PC')
  const panel = win.locator('[data-seccion="plugin:pc"]')
  await expect(panel.getByText('uno.txt')).toBeVisible({ timeout: 20_000 })
  await expect(panel.getByText('dos.txt')).toBeVisible()
  await panel.locator('[data-fila="uno-txt"]').getByRole('button', { name: 'Borrar' }).click()
  const cuadro = win.getByRole('alertdialog', { name: '¿Borrar uno.txt?' })
  await expect(cuadro).toBeVisible()
  await win.waitForTimeout(400)
  await win.screenshot({ path: 'test-results/pg2-confirmar.png' })

  await cuadro.getByRole('button', { name: 'Borrar' }).click()
  await expect(panel.getByText('uno.txt')).toHaveCount(0, { timeout: 20_000 })
  await expect(panel.getByText('dos.txt')).toBeVisible()
})

test('una carpeta simple también tiene sus plugins en la barra', async () => {
  const { win } = await abrir()
  await abrirSeccion(win, 'Gamma', 'Apps')
  await expect(win.locator('[data-seccion="plugin:apps"]').getByText('echo apps')).toBeVisible()
})
