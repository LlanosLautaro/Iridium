// R-220 y T-302, con la app abierta y el motor falso: una imagen de un documento se abre en grande con un clic o con el
// teclado; y la tarjeta y Ajustes dicen qué espera la actualización de una app con cambios sin armar.
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})
test.afterEach(async () => {
  await cerrarAbiertas()
  for (const c of [raiz, datos])
    await rm(c, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

/**
 * `taskkill` da error aunque la haya cerrado si uno de sus procesos terminó solo en el medio. Se anota y no se lanza:
 * un error al cerrar taparía el de la prueba. La que quede viva la cierra la limpieza (`limpiar-huerfanas.ts`).
 */
function cortarApp(app: ElectronApplication) {
  const r = spawnSync('taskkill', ['/PID', String(app.process().pid), '/T', '/F'], {
    encoding: 'latin1',
    windowsHide: true,
  })
  if (r.status !== 0) console.log(`taskkill terminó con ${r.status}: ${r.stderr.trim()}`)
}

/** `cortar`: con una consola abierta, cerrar la ventana pregunta antes; se corta el proceso. */
async function conLaApp(que: (win: Page) => Promise<void>, cortar = false) {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_OCULTA: '1',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  try {
    const win = await app.firstWindow()
    await win.setViewportSize({ width: 1440, height: 900 })
    await que(win)
  } finally {
    if (cortar) cortarApp(app)
    else await app.close()
  }
}

const ESTADO = `# Estado del proyecto

![Un claro](capturas/claro.svg)

[![La del enlace](capturas/claro.svg)](README.md)

## Hito actual
7 — Construcción — en curso

## Preguntas abiertas
- **Q-1 — Mira esto**
  Tipo: prueba
  Contexto: la captura.
  - [ ] Se ve ![La de la casilla](capturas/claro.svg)

## Próximo paso
Seguir.
`

test('una imagen de Docs se abre en grande y se cierra (R-220)', async () => {
  const docs = join(raiz, 'Alfa/docs')
  await mkdir(join(docs, 'capturas'), { recursive: true })
  await writeFile(join(docs, 'estado.md'), ESTADO)
  await writeFile(
    join(docs, 'capturas/claro.svg'),
    '<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1200"><rect width="2400" height="1200" fill="#357"/></svg>',
  )
  await conLaApp(async (win) => {
    await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
    await win
      .getByRole('navigation', { name: 'Secciones del proyecto' })
      .getByRole('button', { name: 'Docs' })
      .click()
    const img = win.getByRole('button', { name: 'Un claro' })
    // La de un enlace no es un botón: lleva a donde dice el enlace.
    await expect(win.locator('.docs-texto a img')).not.toHaveAttribute('tabindex')
    await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(1)
    const chica = (await img.boundingBox())?.width ?? 0
    await img.click()
    const visor = win.getByRole('dialog', { name: 'Un claro' })
    await expect(visor).toBeVisible()
    expect((await visor.locator('img').boundingBox())?.width ?? 0).toBeGreaterThan(chica)
    await win.waitForTimeout(400)
    await win.screenshot({ path: 'test-results/r220-grande.png' })
    await win.keyboard.press('Escape')
    await expect(visor).toHaveCount(0)
    // Con el teclado: el foco volvió a la imagen.
    await expect(img).toBeFocused()
    await win.keyboard.press('Enter')
    await expect(visor).toBeVisible()
    // Tab no sale del cuadro.
    for (const nombre of ['Siguiente', 'Acercar', 'Maximizar', 'Cerrar', 'Siguiente']) {
      await win.keyboard.press('Tab')
      await expect(visor.getByRole('button', { name: nombre })).toBeFocused()
    }
    await win.mouse.click(5, 450)
    await expect(visor).toHaveCount(0)
    // En el texto de una casilla de la Bandeja también, sin marcarla.
    await win
      .getByRole('navigation', { name: 'Secciones del proyecto' })
      .getByRole('button', { name: /Bandeja/ })
      .click()
    await win.getByRole('button', { name: 'La de la casilla' }).click()
    await expect(win.getByRole('dialog', { name: 'La de la casilla' })).toBeVisible()
    await win.keyboard.press('Escape')
    await expect(win.getByRole('checkbox', { checked: true })).toHaveCount(0)
  })
})

test('la tarjeta dice qué espera la actualización (T-302)', async () => {
  const alfa = join(raiz, 'Alfa')
  await mkdir(join(alfa, 'docs'), { recursive: true })
  await writeFile(join(alfa, 'docs/estado.md'), ESTADO)
  await writeFile(
    join(alfa, 'docs/scripts.md'),
    `# Scripts

## Abrir la app
La instalada.
**Ejecutar:** \`%LOCALAPPDATA%\\Programs\\alfa-de-prueba-t302\\Alfa.exe\`
**Marca:** ejecutar · escritorio

## Actualizar la app
Arma la versión nueva.
**Ejecutar:** \`cmd /c exit 1\`
**Marca:** armar · abierta
`,
  )
  const git = (...args: string[]) =>
    execFileSync('git', ['-c', 'user.name=Prueba', '-c', 'user.email=prueba@ejemplo.com', ...args], {
      cwd: alfa,
      stdio: 'ignore',
      windowsHide: true,
    })
  git('init', '-q')
  git('add', '-A')
  git('commit', '-qm', 'uno')
  // Un cambio a medias: falla en la copia y en el proyecto tiene que esperar.
  await writeFile(join(alfa, 'docs/estado.md'), `${ESTADO}\nA medias.\n`)
  await conLaApp(async (win) => {
    const tarjeta = win.locator('.tarjeta', { hasText: 'Alfa' })
    await expect(tarjeta.getByText('Se actualiza al guardar')).toBeVisible({ timeout: 40_000 })
    await win.screenshot({ path: 'test-results/t302-tarjeta.png' })
    await tarjeta.click()
    await win
      .getByRole('navigation', { name: 'Secciones del proyecto' })
      .getByRole('button', { name: 'Ajustes' })
      .click()
    const cuadro = win.getByRole('dialog', { name: 'Este proyecto' })
    await expect(cuadro.getByText(/Hay cambios sin poner. Se actualiza cuando se guarden/)).toBeVisible()
    await expect(cuadro.getByRole('button', { name: 'Ver la consola' })).toBeVisible()
    await win.screenshot({ path: 'test-results/t302-ajustes.png' })
    // La consola se abre abajo: Ajustes se cierra para que se vea.
    await cuadro.getByRole('button', { name: 'Ver la consola' }).click()
    await expect(cuadro).toHaveCount(0)
  }, true)
})
