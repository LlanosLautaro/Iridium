// AN-I1 (frente Android, D-255) con la app abierta: Ajustes › Celular. Sin Tailscale dice qué falta; con Tailscale
// (el falso, IRIDIUM_TAILSCALE=falso) muestra el QR y el código con su cuenta atrás, un celular de mentira se empareja
// con un pedido real al servidor, la PC lo muestra con Quitar y Quitar le corta el acceso.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, type Page, test } from '@playwright/test'

/** Un puerto que no choca con el de la app de uso diario (47322). */
const PUERTO = 47391
let raiz: string
let datos: string

async function abrir(tailscale: string): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_TAILSCALE: tailscale,
    IRIDIUM_CELULAR_PUERTO: String(PUERTO),
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  await win.keyboard.press('Control+,')
  await win.getByRole('dialog').getByRole('button', { name: 'Celular' }).click()
  return { app, win }
}

/** Lo que manda la app del celular, como llega por `tailscale serve` (con la cuenta del Tailscale falso). */
const delCelular = (ruta: string, o: RequestInit & { headers?: Record<string, string> } = {}) =>
  fetch(`http://127.0.0.1:${PUERTO}${ruta}`, {
    ...o,
    headers: {
      'Tailscale-User-Login': 'prueba@ejemplo.com',
      'Content-Type': 'application/json',
      ...o.headers,
    },
  })

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await mkdir(join(raiz, 'Alfa', 'docs'), { recursive: true })
  await writeFile(
    join(raiz, 'Alfa', 'docs', 'estado.md'),
    '# Estado\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n',
  )
})

test.afterEach(async () => {
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('sin Tailscale, Ajustes › Celular dice qué falta y no ofrece emparejar', async () => {
  const { app, win } = await abrir('no')
  const ajustes = win.getByRole('dialog', { name: 'Celular' })
  await expect(ajustes.getByText('Falta Tailscale en esta PC')).toBeVisible()
  await expect(ajustes.getByRole('button', { name: 'Emparejar un celular' })).toHaveCount(0)
  await win.screenshot({ path: 'test-results/an1-celular-sin-tailscale.png' })
  // El servidor no arrancó: nada escucha en su puerto.
  await expect(delCelular('/api/yo')).rejects.toThrow()
  await app.close()
})

test('emparejar con el código, ver el celular en la PC y quitarlo', async () => {
  const { app, win } = await abrir('falso')
  const ajustes = win.getByRole('dialog', { name: 'Celular' })
  await ajustes.getByRole('button', { name: 'Emparejar un celular' }).click()

  // El QR y el código, con su cuenta atrás y el nombre de la PC para escribirlo a mano.
  await expect(ajustes.getByRole('img', { name: 'Código para escanear con el celular' })).toBeVisible()
  await expect(ajustes.getByText(/^Vence en 4:5\d$|^Vence en 5:00$/)).toBeVisible()
  await expect(ajustes.getByText('pc-prueba.red-prueba.ts.net')).toBeVisible()
  const codigo = await ajustes.locator('[data-codigo]').getAttribute('data-codigo')
  expect(codigo).toMatch(/^[A-HJ-NP-Z2-9]{6}$/)
  await win.screenshot({ path: 'test-results/an1-celular-codigo.png' })

  // Un código equivocado no empareja; el bueno, sí.
  const mal = await delCelular('/api/emparejar', {
    method: 'POST',
    body: JSON.stringify({ codigo: codigo === 'AAAAAA' ? 'BBBBBB' : 'AAAAAA', nombre: 'Pixel de prueba' }),
  })
  expect(mal.status).toBe(400)
  const bien = await delCelular('/api/emparejar', {
    method: 'POST',
    body: JSON.stringify({ codigo, nombre: 'Pixel de prueba', modelo: 'Pixel 8' }),
  })
  expect(bien.status).toBe(200)
  const { clave } = (await bien.json()) as { clave: string }

  // La PC lo muestra sola, sin tocar nada.
  await expect(ajustes.getByText('Tu celular')).toBeVisible()
  await expect(ajustes.getByText(/^Pixel de prueba \(Pixel 8\) · emparejado hoy a las/)).toBeVisible()
  await win.screenshot({ path: 'test-results/an1-celular-emparejado.png' })

  // Con la clave ve tus proyectos.
  const proyectos = await delCelular('/api/proyectos', { headers: { Authorization: `Bearer ${clave}` } })
  expect(
    ((await proyectos.json()) as { proyectos: { nombre: string }[] }).proyectos.map((p) => p.nombre),
  ).toEqual(['Alfa'])

  // Quitar pide confirmación y le corta el acceso.
  await ajustes.getByRole('button', { name: 'Quitar el celular' }).click()
  await ajustes.getByRole('button', { name: 'Sí, quitarlo' }).click()
  await expect(ajustes.getByRole('button', { name: 'Emparejar un celular' })).toBeVisible()
  const despues = await delCelular('/api/yo', { headers: { Authorization: `Bearer ${clave}` } })
  expect(despues.status).toBe(401)
  await app.close()
})
