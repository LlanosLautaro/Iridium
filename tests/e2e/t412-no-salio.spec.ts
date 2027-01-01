// T-412 con la app abierta: una versión que no pudo salir a GitHub se avisa una sola vez, en palabras simples y sin nada
// privado, y el aviso se quita solo cuando otra sale. El resultado lo deja `tools/publicar.ts` en `release/`.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let raiz: string
let datos: string
let release: string
let app: ElectronApplication | null = null

async function abrir(): Promise<Page> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_RELEASE: release,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await expect(win.locator('[data-motor="listo"]')).toHaveCount(1)
  return win
}

const termino = (version: string, motivo: string | null) =>
  writeFile(
    join(release, 'publicar-resultado.json'),
    JSON.stringify({ version, fecha: Date.now(), noSalio: motivo && { version, motivo } }),
  )

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  release = join(raiz, 'Iridium', 'release')
  await mkdir(join(release, 'win-unpacked'), { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await app?.close()
  app = null
  for (const c of [raiz, datos]) await rm(c, { recursive: true, force: true, maxRetries: 5 })
})

test('una versión que no salió se avisa una vez y se quita cuando otra sale (T-412)', async () => {
  test.setTimeout(90_000)
  await termino('1.2.3', 'privado')
  let win = await abrir()
  const aviso = win.locator('[data-aviso-no-salio]')
  await expect(aviso).toHaveCount(1)
  await expect(aviso).toContainText('La versión 1.2.3 no llegó a tus otras PC')
  await expect(aviso).toContainText('algo privado tuyo')
  await expect(aviso).toContainText('Escribe en el chat de Iridium')
  await win.screenshot({ path: 'test-results/t412-no-salio.png' })
  await aviso.getByRole('button', { name: 'Entendido' }).click()
  await expect(aviso).toHaveCount(0)

  // Al abrir de nuevo no vuelve, aunque se haya vuelto a intentar la misma.
  await app?.close()
  await termino('1.2.3', 'privado')
  win = await abrir()
  await win.waitForTimeout(6000)
  await expect(win.locator('[data-aviso-no-salio]')).toHaveCount(0)

  // Otra versión que no sale se avisa sin cerrar Iridium, y se quita sola cuando una sale.
  await termino('1.2.4', 'internet')
  await expect(win.locator('[data-aviso-no-salio="1.2.4"]')).toBeVisible({ timeout: 15_000 })
  await termino('1.2.5', null)
  await expect(win.locator('[data-aviso-no-salio]')).toHaveCount(0, { timeout: 15_000 })
})
