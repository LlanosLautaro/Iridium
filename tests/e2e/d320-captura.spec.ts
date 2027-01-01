// La captura que Iridium saca de la pantalla para una app Tauri (D-320): `POST /captura` con un rectángulo en píxeles
// reales de Windows devuelve un PNG de ese tamaño. Lo que hace la app Tauri está en `d320-tauri.spec.ts`.
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { type ElectronApplication, expect, test } from '@playwright/test'
import { ID_EXTENSION } from '../../src/compartido/revision'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

const PUERTO = 47391
let iridium: ElectronApplication

function sinRunAsNode(env: Record<string, string | undefined>): Record<string, string> {
  const e = { ...env } as Record<string, string>
  delete e.ELECTRON_RUN_AS_NODE
  return e
}

const captura = (cuerpo: unknown, origen = `chrome-extension://${ID_EXTENSION}`) =>
  fetch(`http://127.0.0.1:${PUERTO}/captura`, {
    method: 'POST',
    headers: { origin: origen, 'content-type': 'application/json' },
    body: JSON.stringify(cuerpo),
  })

test.beforeAll(async () => {
  await mkdir(join(process.cwd(), 'tests', 'e2e', '.tmp'), { recursive: true })
  const base = await mkdtemp(join(process.cwd(), 'tests', 'e2e', '.tmp', 'd320-'))
  const datos = join(base, 'datos')
  await mkdir(join(base, 'PROYECTOS'), { recursive: true })
  await mkdir(datos, { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz: join(base, 'PROYECTOS') }))
  iridium = await electron.launch({
    args: ['.'],
    env: sinRunAsNode({
      ...process.env,
      IRIDIUM_DATOS: datos,
      IRIDIUM_MOTOR: 'falso',
      IRIDIUM_REVISION_PUERTO: String(PUERTO),
    }),
  })
  await iridium.firstWindow()
  await expect
    .poll(async () => (await fetch(`http://127.0.0.1:${PUERTO}/estado`).catch(() => null))?.status ?? 0, {
      timeout: 15_000,
    })
    .toBe(403)
})

test.afterAll(async () => {
  await cerrarAbiertas()
  await iridium?.close()
})

test('un rectángulo de la pantalla vuelve como PNG de ese tamaño, solo para el origen de la extensión', async () => {
  const res = await captura({ x: 10, y: 10, w: 120, h: 70 })
  expect(res.status).toBe(200)
  const { captura: png } = (await res.json()) as { captura: string | null }
  expect(png).toMatch(/^data:image\/png;base64,/)
  const bytes = Buffer.from((png as string).split(',')[1] as string, 'base64')
  // El ancho y el alto del PNG, en su encabezado.
  expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([120, 70])

  expect((await captura({ x: 10, y: 10, w: 120, h: 70 }, 'http://tauri.localhost')).status).toBe(403)
  // Fuera de toda pantalla: sin captura, pero sin error (el comentario se guarda igual).
  expect(await (await captura({ x: 90_000, y: 90_000, w: 10, h: 10 })).json()).toEqual({ captura: null })
})
