// PG-I4 con la app abierta y el motor falso (frente Plugins, T-294, D-373): la parte de fondo con Node corre de verdad
// en un `utilityProcess` de Electron. «Sistema» arranca y muestra la memoria y el procesador, y se pone al día solo cada
// 5 s; su pantalla sigue sin Node ni red mientras su fondo tiene Node entero; un fondo con un bucle infinito se corta y su
// panel lo dice; uno que se cae se apaga a la tercera; uno que lanza un programa no lo deja suelto al recargarse, y al
// cerrar Iridium no queda ningún proceso de fondo ni lo que lanzaron.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import { armarCarpetaClaude } from '../muestras/carpeta-claude'
import { SISTEMA_FICHA, SISTEMA_FONDO_JS, SISTEMA_PLUGIN_JS } from '../muestras/plugin-sistema'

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
  '# Estado del proyecto\n\n**Última actualización:** 2026-12-21\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n'

const conFondo = (nombre: string) => JSON.stringify({ contrato: 1, nombre, acceso: 'completo', fondo: true })

/** «Mixto»: la pantalla prueba salir del encierro; su fondo dice qué Node tiene. */
const MIXTO_JS = `
export default function ($) {
  $.al('mostrar', async () => {
    const filas = []
    const probar = async (id, f) => {
      try { await f(); filas.push({ id, texto: 'pantalla ' + id + ': pasó' }) }
      catch { filas.push({ id, texto: 'pantalla ' + id + ': bloqueado' }) }
    }
    await probar('require', async () => { if (typeof require === 'undefined') throw new Error('no') })
    await probar('process', async () => { if (typeof process === 'undefined') throw new Error('no') })
    await probar('internet', async () => { await fetch('https://example.com') })
    const f = await $.fondo('version')
    filas.push({ id: 'fondo', texto: 'fondo con Node ' + f.node + ' en ' + f.cwd })
    await $.mostrar([{ tipo: 'lista', filas }])
  })
}
`
const MIXTO_FONDO = `
export default function ($) {
  $.al('pedido', () => ({ node: process.versions.node, cwd: process.env.IRIDIUM_PLUGIN }))
}
`

/** «Bucle»: su fondo se cuelga al primer pedido. */
const BUCLE_JS = `export default function ($) { $.al('mostrar', async () => { await $.fondo('x'); await $.mostrar([{ tipo: 'texto', texto: 'nunca' }]) }) }`
const BUCLE_FONDO = `export default function ($) { $.al('pedido', () => { while (true) {} }) }`

/** «Cae»: su fondo se cae al primer pedido. */
const CAE_JS = BUCLE_JS
const CAE_FONDO = `export default function ($) { $.al('pedido', () => { setTimeout(() => process.exit(3), 10); return new Promise(() => {}) }) }`

/**
 * «Lanza»: su fondo lanza un programa que dura diez minutos y dice los dos números de proceso; y otro por `cmd` (lo
 * habitual: `npm`, `shell: true`), que queda como nieto: se lo reconoce por su cuenta de pings (`-n 6xx`).
 */
const LANZA_JS = `
export default function ($) {
  $.al('mostrar', async () => {
    const r = await $.fondo('lanzar')
    await $.mostrar([{ tipo: 'texto', texto: 'fondo ' + r.fondo + ' hijo ' + r.hijo }])
  })
}
`
const LANZA_FONDO = `
import { spawn } from 'node:child_process'
let hijo = null
export default function ($) {
  $.al('pedido', () => {
    if (!hijo) {
      hijo = spawn('ping', ['-n', '600', '127.0.0.1'], { stdio: 'ignore', windowsHide: true })
      spawn('cmd', ['/c', 'ping -n 677 127.0.0.1'], { stdio: 'ignore', windowsHide: true })
    }
    return { fondo: process.pid, hijo: hijo.pid }
  })
}
`

function vivo(pid: number): boolean {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

/** Cuántos `ping -n 677` (el nieto de «Lanza», lanzado por `cmd`) están corriendo. */
function nietos(): number {
  const salida = execFileSync(
    'powershell',
    [
      '-NoProfile',
      '-Command',
      "@(Get-CimInstance Win32_Process -Filter \"Name='PING.EXE'\" | Where-Object { $_.CommandLine -like '*-n 677*' }).Count",
    ],
    { encoding: 'utf8', windowsHide: true },
  )
  return Number(salida.trim()) || 0
}

async function hastaQue(cond: () => boolean, ms = 8000): Promise<boolean> {
  const fin = Date.now() + ms
  while (Date.now() < fin) {
    if (cond()) return true
    await new Promise((r) => setTimeout(r, 150))
  }
  return cond()
}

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
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-pg4-'))
  raiz = join(base, 'PROYECTOS')
  datos = join(base, 'datos')
  await armarCarpetaClaude(
    join(base, '.claude'),
    join(raiz, '.iridium', 'Skills'),
    join(base, 'afuera-claude'),
  )
  // Alfa: sin git, con sus plugins escritos acá (se prenden solos).
  await escribir(join(raiz, 'Alfa'), {
    '.proyecto.json': ficha,
    'docs/estado.md': estado,
    '.iridium/plugins/sistema/plugin.json': JSON.stringify(SISTEMA_FICHA),
    '.iridium/plugins/sistema/plugin.js': SISTEMA_PLUGIN_JS,
    '.iridium/plugins/sistema/fondo.js': SISTEMA_FONDO_JS,
    '.iridium/plugins/mixto/plugin.json': conFondo('Mixto'),
    '.iridium/plugins/mixto/plugin.js': MIXTO_JS,
    '.iridium/plugins/mixto/fondo.js': MIXTO_FONDO,
    '.iridium/plugins/bucle/plugin.json': conFondo('Bucle'),
    '.iridium/plugins/bucle/plugin.js': BUCLE_JS,
    '.iridium/plugins/bucle/fondo.js': BUCLE_FONDO,
    '.iridium/plugins/cae/plugin.json': conFondo('Cae'),
    '.iridium/plugins/cae/plugin.js': CAE_JS,
    '.iridium/plugins/cae/fondo.js': CAE_FONDO,
    '.iridium/plugins/lanza/plugin.json': conFondo('Lanza'),
    '.iridium/plugins/lanza/plugin.js': LANZA_JS,
    '.iridium/plugins/lanza/fondo.js': LANZA_FONDO,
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

test('«Sistema»: su fondo con Node mide la PC y la pantalla se pone al día sola cada 5 s', async () => {
  const { app, win } = await abrir()
  await abrirSeccion(win, 'Alfa', 'Sistema')
  const panel = win.locator('[data-seccion="plugin:sistema"]')
  await expect(panel.getByText('% de la memoria en uso')).toBeVisible({ timeout: 20_000 })
  await expect(panel.getByText('% del procesador')).toBeVisible()
  await expect(panel.getByText(/núcleos · \d+ GB de memoria/)).toBeVisible()
  await expect(panel.getByText('Lectura 1')).toBeVisible()
  // Sin tocar nada: lo manda su fondo con `$.pantalla`.
  await expect(panel.getByText('Lectura 2')).toBeVisible({ timeout: 12_000 })
  await win.screenshot({ path: 'test-results/pg4-sistema.png' })
  // Lo que ocupa su proceso de fondo, con su nombre en el Administrador de tareas.
  const procesos = await app.evaluate(({ app: a }) =>
    a
      .getAppMetrics()
      .filter((m) => m.type === 'Utility')
      .map((m) => ({ nombre: m.name ?? '', kb: m.memory.workingSetSize })),
  )
  const suyo = procesos.find((p) => p.nombre === 'Iridium · Sistema')
  expect(suyo).toBeTruthy()
  console.log(`Memoria del fondo de Sistema: ${Math.round((suyo?.kb ?? 0) / 1024)} MB`)
})

test('la pantalla sigue sin Node ni internet; su fondo tiene Node entero', async () => {
  const { win } = await abrir()
  await abrirSeccion(win, 'Alfa', 'Mixto')
  const panel = win.locator('[data-seccion="plugin:mixto"]')
  await expect(panel.getByText(/fondo con Node \d+\.\d+\.\d+ en mixto/)).toBeVisible({ timeout: 20_000 })
  for (const id of ['require', 'process', 'internet'])
    await expect(panel.getByText(`pantalla ${id}: bloqueado`)).toBeVisible()
  await win.screenshot({ path: 'test-results/pg4-encierro.png' })
})

test('un fondo con un bucle infinito se corta y su panel lo dice', async () => {
  const { win } = await abrir()
  await abrirSeccion(win, 'Alfa', 'Bucle')
  const panel = win.locator('[data-seccion="plugin:bucle"]')
  const error = panel.getByRole('alert').filter({ hasText: 'Su parte de fondo se colgó' })
  await expect(error).toBeVisible({ timeout: 25_000 })
  await expect(error.getByRole('button', { name: 'Pedir arreglo' })).toBeVisible()
  await win.screenshot({ path: 'test-results/pg4-bucle.png' })
})

test('un fondo que se cae: a la tercera el plugin se apaga solo, con su aviso', async () => {
  const { win } = await abrir()
  const barra = await abrirSeccion(win, 'Alfa', 'Cae')
  const panel = win.locator('[data-seccion="plugin:cae"]')
  const error = panel.getByRole('alert').filter({ hasText: 'Su parte de fondo se cerró sola (código 3)' })
  await expect(error).toBeVisible({ timeout: 20_000 })
  for (let i = 0; i < 2; i++) {
    await error.getByRole('button', { name: 'Reintentar' }).click()
    await expect(error)
      .toBeHidden({ timeout: 2_000 })
      .catch(() => {})
    if (i === 0) await expect(error).toBeVisible({ timeout: 20_000 })
  }
  const avisos = win.getByRole('region', { name: 'Avisos de las sesiones' })
  await expect(avisos.getByText('Cae se apagó: falló 3 veces seguidas')).toBeVisible({ timeout: 20_000 })
  await expect(barra.getByRole('button', { name: 'Cae' })).toHaveCount(0)
  await win.screenshot({ path: 'test-results/pg4-cae.png' })
})

test('lo que lanza su fondo no queda suelto: ni al recargarse ni al cerrar Iridium', async () => {
  const { app, win } = await abrir()
  await abrirSeccion(win, 'Alfa', 'Lanza')
  const panel = win.locator('[data-seccion="plugin:lanza"]')
  const texto = panel.getByText(/^fondo \d+ hijo \d+$/)
  await expect(texto).toBeVisible({ timeout: 20_000 })
  const pids = (t: string) => (t.match(/\d+/g) ?? []).map(Number)
  const [fondo1, hijo1] = pids(await texto.innerText())
  expect(vivo(fondo1 as number) && vivo(hijo1 as number)).toBe(true)
  expect(await hastaQue(() => nietos() === 1)).toBe(true)

  // Cambia su carpeta: se recarga, su fondo se corta (con lo que lanzó) y arranca otro.
  await writeFile(join(raiz, 'Alfa', '.iridium', 'plugins', 'lanza', 'otro.js'), '// nada')
  await expect(async () => {
    const [f] = pids(await texto.innerText())
    expect(f).not.toBe(fondo1)
  }).toPass({ timeout: 20_000 })
  expect(await hastaQue(() => !vivo(fondo1 as number) && !vivo(hijo1 as number))).toBe(true)
  const [fondo2, hijo2] = pids(await texto.innerText())
  expect(vivo(hijo2 as number)).toBe(true)
  // El nieto del fondo cortado tampoco quedó: solo corre el del fondo nuevo (lo vio el evaluador, PG-I4).
  await new Promise((r) => setTimeout(r, 1500))
  expect(nietos()).toBe(1)

  // Al cerrar Iridium no queda ninguno.
  abierta = null
  await app.close()
  expect(await hastaQue(() => !vivo(fondo2 as number) && !vivo(hijo2 as number) && nietos() === 0)).toBe(true)
})
