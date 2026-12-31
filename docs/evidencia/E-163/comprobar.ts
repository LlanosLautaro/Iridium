// E-163: comprueba con la app armada lo que la auditoría dice de los cuadros y de los mensajes de error. Escondida, con
// el motor falso y proyectos propios. Uso, desde la raíz: node --experimental-strip-types docs/evidencia/E-163/comprobar.ts [salida.json]
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { _electron as electron, type Page } from '@playwright/test'

const base = mkdtempSync(join(tmpdir(), 'iridium-e163-c-'))
const raiz = join(base, 'PROYECTOS')
const alfa = join(raiz, 'Alfa')
const datos = join(base, 'datos')
mkdirSync(join(alfa, 'docs', 'revision'), { recursive: true })
mkdirSync(datos)
const estado = readFileSync('tests/muestras/estado-gamma.md', 'utf8').replace('**Proyecto:** Gamma', '**Proyecto:** Alfa')
writeFileSync(join(alfa, 'docs', 'estado.md'), estado)
writeFileSync(
  join(alfa, 'docs', 'trabajo.md'),
  '# Trabajo\n\n## T-1 — Una idea de muestra\nEstado: nueva · Origen: idea · Fecha: 2026-12-30\n',
)
writeFileSync(
  join(alfa, '.proyecto.json'),
  JSON.stringify({ version: 1, descripcion: 'Muestra', estado: 'en-desarrollo', etiquetas: [], icono: null, archivado: false, reemplazadoPor: null }),
)
const git = (...a: string[]) =>
  execFileSync('git', ['-c', 'user.name=a', '-c', 'user.email=a@a', ...a], { cwd: alfa, windowsHide: true, stdio: 'ignore' })
git('init', '-q')
git('add', '-A')
git('commit', '-q', '-m', 'muestra')
writeFileSync(join(alfa, 'docs', 'estado.md'), `${estado}\nUn cambio.\n`)
writeFileSync(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz, actualizacionApagada: [alfa] }))
const env = {
  ...process.env,
  IRIDIUM_DATOS: datos,
  IRIDIUM_CLAUDE: join(base, '.claude'),
  IRIDIUM_MOTOR: 'falso',
  IRIDIUM_REVISION: 'no',
  IRIDIUM_OCULTA: '1',
  IRIDIUM_NAVEGADOR: 'falso',
  IRIDIUM_ACTUALIZAR_SOLO: 'no',
  IRIDIUM_GITHUB: join(base, 'github'),
  IRIDIUM_PADRE: String(process.pid),
} as Record<string, string>
delete env.ELECTRON_RUN_AS_NODE

const CUADRO = '.velo:not(.capa-ajustes) > *'
/** Qué hace un cuadro abierto con Tab (25 veces), con un clic en el velo y con Esc. `reabrir` lo abre otra vez. */
async function mirar(win: Page, abrir: () => Promise<unknown>) {
  const visible = () => win.locator(CUADRO).first().isVisible().catch(() => false)
  await abrir()
  await win.waitForSelector(CUADRO, { timeout: 5000 })
  const r: Record<string, unknown> = {
    empiezaEn: await win.evaluate(() => (document.activeElement?.textContent || document.activeElement?.tagName || '').trim().slice(0, 30)),
  }
  let sale: number | null = null
  for (let i = 1; i <= 25 && sale === null; i++) {
    await win.keyboard.press('Tab')
    const adentro = await win.evaluate((s) => !!document.activeElement?.closest(s.split(' > ')[0] as string), CUADRO)
    if (!adentro) sale = i
  }
  r.tabSale = sale === null ? 'no' : `sí, al ${sale}`
  await win.locator('.velo:not(.capa-ajustes)').first().click({ position: { x: 5, y: 5 } })
  await win.waitForTimeout(250)
  r.clicAfueraCierra = !(await visible())
  if (r.clicAfueraCierra) {
    await abrir()
    await win.waitForSelector(CUADRO, { timeout: 5000 })
  }
  await win.locator('.velo:not(.capa-ajustes) button').first().focus()
  await win.keyboard.press('Escape')
  await win.waitForTimeout(250)
  r.escCierra = !(await visible())
  if (!r.escCierra) await win.locator(`${CUADRO} button`).first().click()
  return r
}

const resultado: Record<string, unknown> = {}
const app = await electron.launch({ args: ['.'], env })
try {
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await win.waitForSelector('.grilla:not(.carga) .tarjeta', { timeout: 60_000 })
  const probar = async (nombre: string, abrir: () => Promise<unknown>) => {
    resultado[nombre] = await mirar(win, abrir).catch((e: Error) => `no se pudo: ${e.message.split('\n')[0]}`)
    console.log(nombre, JSON.stringify(resultado[nombre]))
    if (await win.locator(CUADRO).count()) await win.keyboard.press('Escape')
  }
  await probar('Nuevo proyecto', () => win.getByRole('button', { name: 'Nuevo proyecto' }).first().click())
  await probar('Eliminar proyecto', async () => {
    await win.locator('.tarjeta', { hasText: 'Alfa' }).first().click({ button: 'right' })
    await win.getByRole('menuitem', { name: 'Eliminar…' }).click()
  })
  await win.locator('.tarjeta', { hasText: 'Alfa' }).first().click()
  const seccion = (s: string) =>
    win.getByRole('navigation', { name: 'Secciones del proyecto' }).getByRole('button', { name: s }).first().click()
  await seccion('Git')
  await win.waitForTimeout(1500)
  await probar('Descartar archivo', () =>
    win.getByRole('button', { name: /Descartar los cambios de/ }).first().click({ force: true }),
  )
  await probar('Publicar en GitHub', () => win.getByRole('button', { name: 'Publicar en GitHub' }).first().click())
  await seccion('Ideas')
  await win.waitForTimeout(800)
  await probar('Borrar idea', async () => {
    const borrar = win.locator('.cuerpo-fila').getByRole('button', { name: 'Borrar' })
    if (!(await borrar.count())) await win.locator('.fila:visible', { hasText: 'Una idea de muestra' }).getByRole('button').first().click({ timeout: 5000 })
    await borrar.click({ timeout: 5000 })
  })
  if (typeof resultado['Borrar idea'] === 'string')
    console.log(await win.locator('.trabajo.proyecto').first().innerText().then((t) => t.slice(0, 600)))
  // Un pedido que falla: lo que dice de verdad el error que muestran las secciones que no lo limpian.
  resultado.errorCrudo = await win.evaluate(
    (r) =>
      (window as unknown as { iridium: { eliminarComentario(r: string, c: string): Promise<void> } }).iridium
        .eliminarComentario(r, 'R-1')
        .then(() => 'no falló', (e: Error) => e.message),
    alfa,
  )
  console.log('errorCrudo', resultado.errorCrudo)
} finally {
  await app.close()
  if (process.argv[2]) writeFileSync(process.argv[2], `${JSON.stringify(resultado, null, 1)}\n`)
  try {
    rmSync(base, { recursive: true, force: true, maxRetries: 8, retryDelay: 300 })
  } catch {
    console.error(`Quedó sin borrar: ${base}`)
  }
}
