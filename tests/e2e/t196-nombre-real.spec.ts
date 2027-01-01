// T-196 con la app abierta y el motor falso: al abrir Iridium, mientras lee la lista (que con muchos proyectos tarda
// de 5 a 20 s), la grilla y las pestañas muestran la del último uso, con el nombre de cada ficha y no el de su carpeta;
// la de verdad la reemplaza al llegar; y se vuelve al proyecto que estaba abierto sin esperarla (T-187). La primera vez, sin lista recordada, se ven las siluetas como antes.
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string

async function proyecto(carpeta: string, nombre: string | null) {
  await mkdir(join(raiz, carpeta, 'docs'), { recursive: true })
  await writeFile(
    join(raiz, carpeta, '.proyecto.json'),
    JSON.stringify({
      version: 1,
      ...(nombre ? { nombre } : {}),
      descripcion: `El proyecto ${nombre ?? carpeta}`,
      estado: 'en-desarrollo',
      etiquetas: [],
      icono: null,
      archivado: false,
      reemplazadoPor: null,
    }),
  )
  await writeFile(
    join(raiz, carpeta, 'docs', 'estado.md'),
    '# Estado\n\n## Hito actual\n7 — Construcción\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n',
  )
}

async function abrir(demoraMs: number): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_LISTA_MS: String(demoraMs),
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await proyecto('carpeta-alfa', 'Alfa Real')
  await proyecto('Beta', null)
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await rm(raiz, { recursive: true, force: true, maxRetries: 5 })
  await rm(datos, { recursive: true, force: true, maxRetries: 5 })
})

test('al abrir, las tarjetas y las pestañas salen con el nombre de la ficha antes de leer la lista', async () => {
  // La primera vez no hay nada recordado: siluetas hasta que llega la lista.
  let { app, win } = await abrir(1500)
  await expect(win.locator('.tarjeta.silueta').first()).toBeVisible()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa Real' })).toBeVisible({ timeout: 15_000 })
  // Se deja Alfa abierta en una pestaña, para ver también su nombre arriba.
  await win.locator('.tarjeta', { hasText: 'Alfa Real' }).click()
  await expect(win.locator('.barra-proyectos .proy', { hasText: 'Alfa Real' })).toBeVisible()
  await expect.poll(() => existsSync(join(datos, 'lista-recordada.json'))).toBe(true)
  await app.close()

  // La segunda, la lista tarda 6 s más: antes de eso ya se volvió a Alfa, que estaba abierta (T-187), con el nombre de
  // su ficha en la pestaña y su sección a la vista; nunca el de la carpeta.
  ;({ app, win } = await abrir(6000))
  const desde = Date.now()
  await expect(win.locator('.zona-principal')).toHaveAttribute('aria-label', 'Alfa Real', { timeout: 4000 })
  await expect(win.locator('.barra-proyectos .proy', { hasText: 'Alfa Real' })).toBeVisible()
  await expect(win.locator('.seccion-vista:not([hidden])')).toBeVisible()
  // Y la grilla, con lo recordado.
  await win.keyboard.press('Control+1')
  await expect(win.locator('.tarjeta', { hasText: 'Alfa Real' })).toBeVisible({ timeout: 4000 })
  await expect(win.locator('.tarjeta', { hasText: 'Beta' })).toBeVisible()
  expect(Date.now() - desde).toBeLessThan(5500)
  await expect(win.getByText('carpeta-alfa')).toHaveCount(0)
  await win.screenshot({ path: 'test-results/t196-nombre-real.png' })
  // Llega la lista de verdad: sigue en la grilla, donde fuiste, con los mismos nombres.
  await win.waitForTimeout(Math.max(0, 7500 - (Date.now() - desde)))
  await expect(win.locator('.tarjeta', { hasText: 'Alfa Real' })).toBeVisible()
  await expect(win.getByText('carpeta-alfa')).toHaveCount(0)
  await app.close()
})
