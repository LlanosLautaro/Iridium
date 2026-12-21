// AN-I1 (frente Android, D-255 y D-297) con la app abierta: Ajustes › Celular. Sin red dice qué falta; con la red falsa
// (IRIDIUM_RED=falso, solo en 127.0.0.1) muestra el QR y el código con su cuenta atrás, un celular de mentira se empareja
// con un pedido real al servidor, la PC lo muestra con Quitar y Quitar le corta el acceso.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, _electron as electron, expect, type Page, test } from '@playwright/test'

/** Un puerto que no choca con el de la app de uso diario (47322). */
const PUERTO = 47391
let raiz: string
let datos: string

async function abrir(red: string): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_RED: red,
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

/** Lo que manda la app del celular. */
const delCelular = (ruta: string, o: RequestInit & { headers?: Record<string, string> } = {}) =>
  fetch(`http://127.0.0.1:${PUERTO}${ruta}`, {
    ...o,
    headers: { 'Content-Type': 'application/json', ...o.headers },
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

test('sin red, Ajustes › Celular dice qué falta y no ofrece emparejar', async () => {
  const { app, win } = await abrir('no')
  const ajustes = win.getByRole('dialog', { name: 'Celular' })
  await expect(ajustes.getByText('Esta PC no está en una red')).toBeVisible()
  await expect(ajustes.getByRole('button', { name: 'Emparejar un celular' })).toHaveCount(0)
  await win.screenshot({ path: 'test-results/an1-celular-sin-red.png' })
  // El servidor no arrancó: nada escucha en su puerto.
  await expect(delCelular('/api/yo')).rejects.toThrow()
  await app.close()
})

test('emparejar con el código, ver el celular en la PC y quitarlo', async () => {
  const { app, win } = await abrir('falso')
  const ajustes = win.getByRole('dialog', { name: 'Celular' })
  await ajustes.getByRole('button', { name: 'Emparejar un celular' }).click()

  // El QR y el código, con su cuenta atrás y la dirección de la PC para escribirlo a mano.
  await expect(ajustes.getByRole('img', { name: 'Código para escanear con el celular' })).toBeVisible()
  await expect(ajustes.getByText(/^Vence en 4:5\d$|^Vence en 5:00$/)).toBeVisible()
  await expect(ajustes.getByText(`127.0.0.1:${PUERTO}`)).toBeVisible()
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

test('sin celular, bajar la app con un QR desde Ajustes › Celular (T-282)', async () => {
  // Esta PC arma la app del celular: el APK está en los datos de Iridium, como lo deja `movil/armar-apk.mjs`.
  const apk = Buffer.alloc(3 * 1024 * 1024, 9)
  apk.write('PK', 0)
  await mkdir(join(datos, 'celular-app'), { recursive: true })
  await writeFile(join(datos, 'celular-app', 'Iridium-0.16.0.apk'), apk)
  await writeFile(
    join(datos, 'celular-app', 'version.json'),
    JSON.stringify({
      version: '0.16.0',
      codigo: 1600,
      bytes: apk.length,
      sha256: 'b'.repeat(64),
      archivo: 'Iridium-0.16.0.apk',
    }),
  )
  const { app, win } = await abrir('falso')
  const ajustes = win.getByRole('dialog', { name: 'Celular' })
  await expect(ajustes.getByText('Para un celular que todavía no tiene la app de Iridium.')).toBeVisible()
  await ajustes.getByRole('button', { name: 'Bajar la app con un QR' }).click()
  await expect(ajustes.getByRole('img', { name: 'Código para bajar la app con el celular' })).toBeVisible()
  await expect(ajustes.getByText('Iridium 0.16.0 · 3 MB')).toBeVisible()
  const url = (await ajustes.locator('.url-bajar').textContent()) ?? ''
  await win.screenshot({ path: 'test-results/t282-ajustes-qr.png' })
  const r = await fetch(url)
  expect(r.status).toBe(200)
  expect(r.headers.get('content-disposition')).toBe('attachment; filename="Iridium-0.16.0.apk"')
  expect((await r.arrayBuffer()).byteLength).toBe(apk.length)
  // Emparejar sigue a mano, en el mismo lugar.
  await expect(ajustes.getByRole('button', { name: 'Emparejar un celular' })).toBeVisible()
  // El foco no se perdió al desaparecer el botón: Escape cierra Ajustes, y el QR deja de servir.
  await win.keyboard.press('Escape')
  await expect(ajustes).toHaveCount(0)
  await expect
    .poll(() =>
      fetch(url).then(
        (x) => x.status,
        () => 'cerrado',
      ),
    )
    .not.toBe(200)
  await app.close()
})
