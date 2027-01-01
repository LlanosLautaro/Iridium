// PG-I1 con la app abierta y el motor falso (frente Plugins, T-95, D-262): un plugin escrito en esta PC se prende solo
// con su aviso y su sección en la barra, y su botón corre en la consola de abajo; uno que llega por git espera a que lo
// prendas desde el aviso, después de ver qué corre; apagarlo saca la sección y vuelve a la de entrada; un proyecto sin
// plugins lo dice en Ajustes.
import { execFileSync } from 'node:child_process'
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
function git(carpeta: string, ...args: string[]): string {
  return execFileSync('git', ['-C', carpeta, ...args], { encoding: 'utf8', windowsHide: true })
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
  '# Estado del proyecto\n\n**Última actualización:** 2026-12-03\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n'

const PRUEBAS = JSON.stringify({
  contrato: 1,
  nombre: 'Pruebas',
  descripcion: 'Corre las pruebas y muestra cómo salieron',
  icono: 'check',
  botones: [{ id: 'correr', texto: 'Correr las pruebas', comando: 'echo corriendo las pruebas' }],
})
const VISTA = JSON.stringify({
  contrato: 1,
  nombre: 'Vista en vivo',
  descripcion: 'La página del proyecto corriendo en la PC',
  botones: [{ id: 'abrir', texto: 'Abrir la página', abrir: 'http://localhost:5173' }],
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
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abierta = app
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

// Clonar, abrir la app y cerrarla como siempre lleva más que el minuto de costumbre.
test.setTimeout(120_000)

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-pg1-'))
  raiz = join(base, 'PROYECTOS')
  datos = join(base, 'datos')
  await armarCarpetaClaude(join(base, '.claude'), join(raiz, '.iridium', 'Skills'), join(base, 'afuera'))
  // Alfa: sin git, con un plugin escrito acá.
  await escribir(join(raiz, 'Alfa'), {
    '.proyecto.json': ficha,
    'docs/estado.md': estado,
    '.iridium/plugins/pruebas/plugin.json': PRUEBAS,
  })
  // Beta: clonado de «otra PC», con un plugin que llegó por git.
  const otra = join(base, 'otra-pc', 'Beta')
  await escribir(otra, {
    '.proyecto.json': ficha,
    'docs/estado.md': estado,
    '.iridium/plugins/vista/plugin.json': VISTA,
  })
  git(otra, 'init', '-q', '-b', 'dev')
  git(otra, 'config', 'user.name', 'Prueba')
  git(otra, 'config', 'user.email', 'prueba@ejemplo.com')
  git(otra, 'add', '-A')
  git(otra, 'commit', '-qm', 'Beta con su plugin')
  execFileSync('git', ['clone', '-q', otra, join(raiz, 'Beta')], { windowsHide: true })
  // Gamma: sin plugins.
  await escribir(join(raiz, 'Gamma'), { '.proyecto.json': ficha, 'docs/estado.md': estado })
  await mkdir(datos, { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})

test.afterEach(async () => {
  await cerrarAbiertas()
  // Cerrar como siempre (matar la app deja procesos con la carpeta tomada y no se puede borrar).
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

test('escrito acá: prendido con su aviso, su sección y su botón en la consola; apagarlo la saca (PG-H1, PG-H3, PG-H6)', async () => {
  const { win } = await abrir()
  const avisos = win.getByRole('region', { name: 'Avisos de las sesiones' })
  await expect(avisos.getByText('Alfa sumó el plugin Pruebas')).toBeVisible({ timeout: 15_000 })
  await expect(avisos.getByText('Beta tiene un plugin nuevo')).toBeVisible()
  await win.screenshot({ path: 'test-results/pg1-avisos.png' })

  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  const barra = win.getByRole('navigation', { name: 'Secciones del proyecto' })
  // Los plugins van debajo de una línea, aparte de las secciones del proyecto (R-160).
  await expect(barra.locator('.sep-plugins + button')).toHaveAccessibleName(/^Pruebas/)
  await barra.getByRole('button', { name: 'Pruebas' }).click()
  const panel = win.locator('[data-seccion="plugin:pruebas"]')
  await expect(panel.getByRole('heading', { name: 'Pruebas' })).toBeVisible()
  await expect(panel.getByText('echo corriendo las pruebas')).toBeVisible()
  await panel.getByRole('button', { name: 'Ejecutar «Correr las pruebas»' }).click()
  const consolas = win.getByRole('region', { name: 'Consolas' })
  await expect(consolas.getByRole('tab', { name: /Pruebas › Correr las pruebas/ })).toBeVisible()
  await win.screenshot({ path: 'test-results/pg1-panel.png' })
  // La × la saca, como en Scripts.
  await consolas.getByRole('button', { name: 'Cerrar Pruebas › Correr las pruebas' }).click()
  await expect(consolas).toHaveCount(0)

  // Ajustes › Este proyecto: Prendido, con lo que puede tocar; apagarlo saca la sección y vuelve a la de entrada.
  await barra.getByRole('button', { name: 'Ajustes' }).click()
  const dialogo = win.getByRole('dialog', { name: 'Este proyecto' })
  const fila = dialogo.locator('[data-plugin="pruebas"]')
  await expect(fila.getByText('Prendido')).toBeVisible()
  await fila.getByRole('button', { name: 'Ver qué puede tocar' }).click()
  await expect(dialogo.getByText('Se escribió en esta PC: se prendió solo.')).toBeVisible()
  await expect(dialogo.getByText('solo este proyecto')).toBeVisible()
  await win.screenshot({ path: 'test-results/pg1-ajustes-alfa.png' })
  await fila.getByRole('switch', { name: 'Usar Pruebas' }).click()
  await expect(fila.getByText('Apagado')).toBeVisible()
  await win.keyboard.press('Escape')
  await expect(barra.locator('.sep-plugins')).toHaveCount(0)
  await expect(barra.getByRole('button', { name: 'Pruebas' })).toHaveCount(0)
  await expect(panel).toHaveCount(0)
})

test('llegado por git: espera; Ver abre su «Prender» con lo que corre, y recién ahí suma la sección (PG-H1)', async () => {
  const { win } = await abrir()
  const avisos = win.getByRole('region', { name: 'Avisos de las sesiones' })
  const aviso = avisos.locator('[data-aviso-plugin="vista"]')
  await expect(aviso).toBeVisible({ timeout: 15_000 })
  await aviso.getByRole('button', { name: 'Ver' }).click()
  const dialogo = win.getByRole('dialog', { name: 'Este proyecto' })
  const barra = win.getByRole('navigation', { name: 'Secciones del proyecto' })
  await expect(barra.getByRole('button', { name: 'Vista en vivo' })).toHaveCount(0)
  await expect(dialogo.getByText('Nuevo · sin prender')).toBeVisible()
  await expect(dialogo.getByText('Prender «Vista en vivo»')).toBeVisible()
  await expect(dialogo.getByText('http://localhost:5173', { exact: true })).toBeVisible()
  await win.screenshot({ path: 'test-results/pg1-prender.png' })
  await dialogo.locator('.prender-plugin').getByRole('button', { name: 'Prender' }).click()
  await expect(dialogo.locator('[data-plugin="vista"]').getByText('Prendido')).toBeVisible()
  await win.keyboard.press('Escape')
  await expect(barra.getByRole('button', { name: 'Vista en vivo' })).toBeVisible()
})

test('un proyecto sin plugins lo dice en Ajustes y su barra queda como siempre', async () => {
  const { win } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Gamma' }).click()
  const barra = win.getByRole('navigation', { name: 'Secciones del proyecto' })
  await expect(barra.getByRole('button', { name: 'Scripts' })).toBeVisible()
  await barra.getByRole('button', { name: 'Ajustes' }).click()
  await expect(
    win.getByRole('dialog', { name: 'Este proyecto' }).getByText(/Este proyecto no tiene plugins/),
  ).toBeVisible()
})
