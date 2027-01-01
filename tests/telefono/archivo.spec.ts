// El archivo de respuesta que no cuenta (T-338), en un Android de verdad: la app instalada desde su APK lo muestra con
// su motivo, Enviar no lo pisa, «Reemplazar con la mía» guarda la respuesta y el aviso se va si el archivo se borra o
// pasa a contar. Contra la Iridium entera, con archivos escritos directo en `docs/respuestas/`. Capturas en
// `test-results/telefono-archivo-*`.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  type AndroidDevice,
  type ElectronApplication,
  _electron as electron,
  expect,
  type Page,
  test,
} from '@playwright/test'
import { apagar, captura, gestoAtras, instalar, PC, prender } from '../../tools/telefono.ts'
import { conectar } from './pagina'

const PUERTO = 47393
const PREGUNTAS = ['¿Lista o grilla?', '¿Con sonido?', '¿Fondo oscuro?', '¿Con fechas?', '¿Con mapa?']
const otroTitulo = (n: number) => `# Q-${n} — ¿Otra pregunta?\n\nLo que ya estaba escrito.\n`

let raiz: string
let datos: string
let app: ElectronApplication
let telefono: AndroidDevice
let pagina: Page
let loPrendi = false

const archivo = (n: number) => join(raiz, 'Alfa', 'docs', 'respuestas', `Q-${n}.md`)
const leer = (n: number) => readFile(archivo(n), 'utf8')

test.describe.configure({ mode: 'serial' })

test.beforeAll(async () => {
  test.setTimeout(360_000)
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  const docs = join(raiz, 'Alfa', 'docs')
  await mkdir(join(docs, 'respuestas'), { recursive: true })
  const preguntas = PREGUNTAS.map(
    (p, i) => `- **Q-${i + 1} — ${p}**\n  Tipo: decisión\n  Opciones:\n  A) Sí — sigo\n  B) No — lo saco\n`,
  ).join('')
  await writeFile(
    join(docs, 'estado.md'),
    `# Estado\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n${preguntas}\n## Próximo paso\nSeguir.\n`,
  )
  await writeFile(join(docs, 'README.md'), '# Docs\n\n**Framework:** 2026-12-01\n')
  await writeFile(join(docs, 'trabajo.md'), '# Trabajo\n')
  await writeFile(archivo(1), otroTitulo(1))
  await writeFile(archivo(2), '')
  await writeFile(archivo(4), otroTitulo(4))
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_RED: 'falso',
    IRIDIUM_CELULAR_PUERTO: String(PUERTO),
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const [recien, abierta] = await Promise.all([prender(), electron.launch({ args: ['.'], env })])
  loPrendi = recien
  app = abierta
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  // Con otro APK (una app de antes) se ve qué le pasa a quien no la actualizó.
  await instalar(process.env.IRIDIUM_APK_PRUEBA || undefined)
  ;({ telefono, pagina } = await conectar())
  await win.keyboard.press('Control+,')
  await win.getByRole('dialog').getByRole('button', { name: 'Celular' }).click()
  const ajustes = win.getByRole('dialog', { name: 'Celular' })
  await ajustes.getByRole('button', { name: 'Emparejar un celular' }).click()
  const codigo = (await ajustes.locator('[data-codigo]').getAttribute('data-codigo')) ?? ''
  // Recién prendido, el teléfono puede tardar en abrir la app (T-350).
  await pagina.getByRole('button', { name: 'Escribir el código' }).click({ timeout: 60_000 })
  await pagina.getByLabel('Código', { exact: true }).fill(codigo)
  await pagina.getByPlaceholder('192.168.1.34').fill(`${PC}:${PUERTO}`)
  await pagina.getByRole('button', { name: 'Emparejar', exact: true }).click()
  await expect(pagina.getByText('Alfa').first()).toBeVisible({ timeout: 20_000 })
  await pagina.getByRole('button', { name: /Bandeja/ }).click()
})

test.afterAll(async () => {
  await telefono?.close().catch(() => {})
  await app?.close()
  if (loPrendi) await apagar()
  for (const d of [raiz, datos])
    if (d) await rm(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

const abrir = async (n: number) => {
  await pagina.getByText(PREGUNTAS[n - 1] ?? '').click()
  await expect(pagina.getByRole('radio').first()).toBeVisible()
}
const enviar = () => pagina.getByRole('button', { name: 'Enviar', exact: true })
const aviso = () => pagina.getByText('Esta pregunta ya tiene un archivo de respuesta')

if (process.env.IRIDIUM_APK_PRUEBA)
  test('una app de antes no pisa el archivo, y la PC le dice por qué', async () => {
    await abrir(1)
    await captura('test-results/telefono-archivo-app-vieja.png')
    await pagina.getByRole('radio').first().click()
    await enviar().click()
    await expect.soft(pagina.getByText(/archivo de respuesta que no cuenta/)).toBeVisible({ timeout: 20_000 })
    await captura('test-results/telefono-archivo-app-vieja-enviada.png')
    expect(await leer(1)).toBe(otroTitulo(1))
  })
else {
  test('con otro título: se ve con su motivo, Enviar no lo pisa y Reemplazar guarda la mía', async () => {
    await expect(pagina.getByText('Su archivo no cuenta').first()).toBeVisible()
    await captura('test-results/telefono-archivo-bandeja.png')
    await abrir(1)
    await expect(aviso()).toBeVisible()
    await expect(pagina.getByText(/el título del archivo no coincide con esta pregunta/)).toBeVisible()
    await expect(pagina.locator('.archivo-cel')).toContainText('Lo que ya estaba escrito.')
    const reemplazar = pagina.getByRole('button', { name: 'Reemplazar con la mía' })
    await expect(reemplazar).toBeDisabled()
    await captura('test-results/telefono-archivo-otro-titulo.png')
    await pagina.getByRole('radio').first().click()
    await enviar().click()
    await expect(pagina.getByText('No se envió.')).toBeVisible()
    await captura('test-results/telefono-archivo-enviar.png')
    expect(await leer(1)).toBe(otroTitulo(1))
    await reemplazar.click()
    await expect.poll(() => leer(1), { timeout: 20_000 }).toContain('**Opción:** A)')
    await expect(pagina.locator('.q.respondida', { hasText: PREGUNTAS[0] ?? '' })).toBeVisible()
    await captura('test-results/telefono-archivo-reemplazada.png')
  })

  test('vacío: lo dice, y si se borra el aviso se va con lo escrito en su lugar', async () => {
    await abrir(2)
    await expect(pagina.getByText(/el archivo está vacío/)).toBeVisible()
    await captura('test-results/telefono-archivo-vacio.png')
    await pagina.getByRole('radio').first().click()
    await pagina.getByLabel('Nota').fill('Con sonido, bajito')
    await enviar().click()
    await expect(pagina.getByText('No se envió.')).toBeVisible()
    expect(await leer(2)).toBe('')
    await rm(archivo(2))
    await expect(aviso()).toHaveCount(0, { timeout: 30_000 })
    await expect(pagina.getByLabel('Nota')).toHaveValue('Con sonido, bajito')
    await pagina.getByRole('radio').first().click()
    await enviar().click()
    await expect.poll(() => leer(2).catch(() => ''), { timeout: 20_000 }).toContain('Con sonido, bajito')
  })

  test('sin archivo se contesta igual que siempre; si aparece con la pregunta abierta, se ve', async () => {
    await abrir(3)
    await expect(aviso()).toHaveCount(0)
    await pagina.getByRole('radio').first().click()
    await enviar().click()
    await expect.poll(() => leer(3).catch(() => ''), { timeout: 20_000 }).toContain('**Opción:** A)')
    await abrir(5)
    await expect(aviso()).toHaveCount(0)
    await writeFile(archivo(5), otroTitulo(5))
    await expect(aviso()).toBeVisible({ timeout: 30_000 })
    await gestoAtras()
    await expect(aviso()).toHaveCount(0)
  })

  test('si el archivo pasa a contar, el aviso se va y queda respondida', async () => {
    await abrir(4)
    await expect(aviso()).toBeVisible()
    await writeFile(archivo(4), `# Q-4 — ${PREGUNTAS[3]}\n\n**Opción:** B) No\n`)
    await expect(aviso()).toHaveCount(0, { timeout: 30_000 })
    await expect(pagina.getByText('Ya la respondiste')).toBeVisible()
    await expect(pagina.getByRole('radio').nth(1)).toBeChecked()
    await captura('test-results/telefono-archivo-ya-cuenta.png')
    await gestoAtras()
  })
}
