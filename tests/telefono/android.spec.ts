// Lo que solo se ve en un Android de verdad (frente Android): la app instalada desde su APK se empareja con la Iridium
// entera por el cifrado nativo, el gesto Atrás vuelve sin salir de la app, un enlace del chat abre el navegador del
// teléfono y una foto sacada con la cámara llega a la PC con la respuesta. Las capturas, en `test-results/telefono-*`.
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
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
import {
  abrir,
  adb,
  adelante,
  apagar,
  captura,
  gestoAtras,
  instalar,
  PAQUETE,
  PC,
  prender,
  tocar,
} from '../../tools/telefono.ts'
import { escribirFrentes } from '../muestras/frentes-celular'
import { conectar } from './pagina'

const PUERTO = 47392
let raiz: string
let datos: string
let app: ElectronApplication
let win: Page
let telefono: AndroidDevice
let pagina: Page
let loPrendi = false

test.beforeAll(async () => {
  test.setTimeout(360_000)
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  const docs = join(raiz, 'Alfa', 'docs')
  await mkdir(join(docs, 'diseno', 'pantallas'), { recursive: true })
  await writeFile(
    join(docs, 'estado.md'),
    '# Estado\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n- **Q-1 — ¿La galería va así?**\n  Tipo: decisión\n  Decide: cómo se ve la galería (`diseno/pantallas/galeria.html`).\n  Opciones:\n  A) Así (recomendada: entra más) — sigo\n  B) De otra forma — la rehago\n\n## Próximo paso\nSeguir.\n',
  )
  await writeFile(join(docs, 'README.md'), '# Docs\n\n**Framework:** 2026-12-01\n')
  await writeFile(join(docs, 'trabajo.md'), '# Trabajo\n')
  await writeFile(
    join(docs, 'diseno', 'pantallas', 'galeria.html'),
    '<!doctype html><meta charset="utf-8"><title>Galería</title><body style="font:24px sans-serif"><h1>Galería</h1><p>Una grilla de fotos</p>',
  )
  await mkdir(join(docs, 'capturas'), { recursive: true })
  await writeFile(
    join(docs, 'capturas', 'claro.svg'),
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="700"><rect width="1200" height="700" fill="#357"/></svg>',
  )
  await escribirFrentes(join(raiz, 'Beta'))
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
  win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  await instalar()
  ;({ telefono, pagina } = await conectar())
})

test.afterAll(async () => {
  await telefono?.close().catch(() => {})
  await app?.close()
  if (loPrendi) await apagar()
  for (const d of [raiz, datos])
    if (d) await rm(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

/** Lo que hace Android al elegir Iridium en el menú Compartir de otra app; `su shell`, porque root no presta fotos. */
const enviar = (que: string) =>
  adb(
    'shell',
    `su shell am start -a android.intent.action.SEND ${que} --grant-read-uri-permission -n ${PAQUETE}/.MainActivity`,
  )

test.describe.configure({ mode: 'serial' })

// Atrás falla a veces sin causa encontrada (T-350): queda qué se veía, si Android tomó el gesto (`Gesture […]` y su hora)
// y en qué estaba la página.
test.afterEach(async ({ browserName: _ }, info) => {
  if (info.status === info.expectedStatus) return
  await captura('test-results/telefono-fallo.png').catch(() => {})
  const detector = await adb(
    'shell',
    'date +%T.%N; dumpsys activity service com.android.systemui/.SystemUIService | grep "Gesture \\[" | tail -4',
  ).catch(String)
  const historia = await pagina
    .evaluate(() => `capa ${JSON.stringify(history.state)}, largo ${history.length}`)
    .catch(String)
  console.log(`Al fallar: ${historia}\n${detector}`)
})

test('se empareja con la PC escribiendo el código, cifrado', async () => {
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
  await ajustes.getByRole('button', { name: 'Cerrar', exact: true }).first().click()
  await captura('test-results/telefono-proyectos.png')
})

test('el gesto Atrás vuelve a la lista sin salir de la app', async () => {
  await pagina.getByText('Alfa').first().click()
  await expect(pagina.getByRole('button', { name: 'Volver' })).toBeVisible()
  // Como más abajo: un gesto en el mismo instante en que cambia la pantalla a veces se pierde en el emulador.
  await pagina.waitForTimeout(600)
  await gestoAtras()
  await expect(pagina.getByRole('button', { name: 'Volver' })).toHaveCount(0)
  expect(await adelante()).toContain(PAQUETE)
})

test('el gesto Atrás vuelve del camino de un frente a la lista y a Pendientes', async () => {
  await pagina.getByText('Beta').first().click()
  await pagina.getByRole('button', { name: 'Ver los frentes' }).click()
  await expect(pagina.getByText('Frentes', { exact: true })).toBeVisible()
  await captura('test-results/telefono-frentes.png')
  await pagina.getByRole('button', { name: /^Galería/ }).click()
  await expect(pagina.getByRole('heading', { name: 'Camino' })).toBeVisible()
  await captura('test-results/telefono-camino.png')
  await gestoAtras()
  await expect(pagina.getByRole('button', { name: /^Galería/ })).toBeVisible()
  await gestoAtras()
  await expect(pagina.getByRole('button', { name: 'Ver los frentes' })).toBeVisible()
  expect(await adelante()).toContain(PAQUETE)
  await gestoAtras()
  await expect(pagina.getByRole('button', { name: 'Volver' })).toHaveCount(0)
})

test('el chat general: le escribe a la PC, y Atrás va del reloj al chat y a Proyectos', async () => {
  await pagina.getByRole('button', { name: /Chat general/ }).click()
  await expect(pagina.getByText('Cuéntame una idea')).toBeVisible()
  await captura('test-results/telefono-general.png')
  await pagina.getByLabel('Mensaje para la IA').fill('Una idea del celular')
  await pagina.getByRole('button', { name: 'Enviar' }).click()
  await expect(pagina.locator('.mensaje-yo')).toContainText('Una idea del celular')
  // La misma conversación, al lado de la grilla de la PC.
  await expect(win.getByText('Una idea del celular').first()).toBeVisible()
  await pagina.getByRole('button', { name: 'Conversaciones anteriores' }).click()
  await expect(pagina.getByText('Conversaciones', { exact: true })).toBeVisible()
  // Un gesto en el mismo instante en que cambia la pantalla a veces se pierde en el emulador (1 de cada 11).
  await pagina.waitForTimeout(600)
  await gestoAtras()
  await expect(pagina.getByLabel('Mensaje para la IA')).toBeVisible()
  await gestoAtras()
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()
  expect(await adelante()).toContain(PAQUETE)
})

test('una captura que nombra la IA se ve en el chat, y el gesto Atrás la cierra (T-322)', async () => {
  await pagina.getByText('Alfa').first().click()
  await pagina.getByRole('button', { name: 'Chat' }).click()
  await pagina.getByLabel('Mensaje para la IA').fill('/mi-skill Quedó `docs/capturas/claro.svg`')
  await pagina.getByRole('button', { name: 'Enviar' }).click()
  const chica = pagina.getByRole('button', { name: 'Ver claro.svg' }).last()
  await expect(chica).toBeVisible({ timeout: 30_000 })
  await captura('test-results/telefono-imagen-chat.png')
  await chica.click()
  await expect(pagina.getByRole('img', { name: 'La imagen claro.svg' })).toBeVisible()
  await captura('test-results/telefono-imagen-entera.png')
  await pagina.waitForTimeout(600)
  await gestoAtras()
  await expect(pagina.getByRole('dialog')).toHaveCount(0)
  await expect(pagina.getByLabel('Mensaje para la IA')).toBeVisible()
  await alInicio()
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()
})

test('un enlace del chat abre el navegador del teléfono', async () => {
  await pagina.getByText('Alfa').first().click()
  await pagina.getByRole('button', { name: 'Chat' }).click()
  await pagina.getByLabel('Mensaje para la IA').fill('/mi-skill [la guía](https://ejemplo.org/guia)')
  await pagina.getByRole('button', { name: 'Enviar' }).click()
  const enlace = pagina.getByRole('link', { name: 'la guía' }).last()
  await expect(enlace).toBeVisible({ timeout: 30_000 })
  // Sin esperarlo: al abrirse el navegador, la página queda atrás y Playwright no ve terminar el toque.
  void enlace.click().catch(() => {})
  await expect.poll(adelante, { timeout: 20_000 }).not.toContain(PAQUETE)
  await captura('test-results/telefono-enlace.png')
  await abrir()
  await expect.poll(adelante).toContain(PAQUETE)
})

/** Vuelve a la primera pantalla de la app. */
async function alInicio() {
  while (await pagina.getByRole('button', { name: /^(Volver|Cerrar sin guardar)$/ }).count()) {
    await gestoAtras()
    await pagina.waitForTimeout(500)
  }
}

test('compartir una foto con Iridium desde otra app abre Anotar y llega a la PC', async () => {
  await alInicio()
  // Una foto del teléfono, prestada como la presta su galería.
  await captura('test-results/telefono-para-compartir.png')
  await adb('push', 'test-results/telefono-para-compartir.png', '/sdcard/Pictures/cuaderno.png')
  await adb('shell', 'content call --method scan_volume --uri content://media --arg external_primary')
  const fila = await adb(
    'shell',
    'content query --uri content://media/external/images/media --projection _id --where "_display_name=\'cuaderno.png\'"',
  )
  const foto = `content://media/external/images/media/${/_id=(\d+)/.exec(fila)?.[1]}`
  await enviar(`-t image/png -d ${foto} --eu android.intent.extra.STREAM ${foto}`)
  await expect(pagina.getByRole('heading', { name: 'Anotar una idea' })).toBeVisible()
  await expect(pagina.getByRole('img', { name: 'Foto 1' })).toBeVisible({ timeout: 20_000 })
  await pagina.getByLabel('La idea').fill('Como en el cuaderno')
  await pagina.getByLabel('Dónde').selectOption({ label: 'Alfa' })
  await captura('test-results/telefono-compartir-foto.png')
  await pagina.getByRole('button', { name: 'Guardar la idea' }).click()
  const docs = join(raiz, 'Alfa', 'docs')
  await expect
    .poll(() => readFile(join(docs, 'trabajo.md'), 'utf8').catch(() => ''), { timeout: 20_000 })
    .toContain('Como en el cuaderno')
  expect(await readdir(join(docs, 'ideas', 'T-1'))).toHaveLength(1)
  // Lo copiado para leerla no queda en el teléfono.
  expect(await adb('shell', `ls /data/data/${PAQUETE}/cache/compartido`)).toBe('')
})

test('un archivo de Iridium o por su ruta no se lee aunque otra app lo pida', async () => {
  for (const uri of [
    `file:///data/data/${PAQUETE}/shared_prefs/CapacitorStorage.xml`,
    `content://${PAQUETE}.fileprovider/my_cache_images/x.png`,
  ]) {
    await enviar(`-t image/png --eu android.intent.extra.STREAM ${uri}`)
    await expect(pagina.getByText('Algo de lo que compartiste no se pudo abrir')).toBeVisible()
    await expect(pagina.getByRole('img', { name: 'Foto 1' })).toHaveCount(0)
    await gestoAtras()
    await expect(pagina.getByRole('heading', { name: 'Anotar una idea' })).toHaveCount(0)
  }
})

test('Iridium está en el menú Compartir, y con la app cerrada un enlace abre Anotar una sola vez', async () => {
  const quienes = await adb(
    'shell',
    'cmd package query-activities --brief -a android.intent.action.SEND -t text/plain',
  )
  expect(quienes).toContain(PAQUETE)
  await telefono.close()
  await adb('shell', 'am', 'force-stop', PAQUETE)
  await enviar("-t text/plain --es android.intent.extra.TEXT 'https://ejemplo.org/guia'")
  ;({ telefono, pagina } = await conectar())
  await expect(pagina.getByLabel('La idea')).toHaveValue('https://ejemplo.org/guia', { timeout: 20_000 })
  await expect(pagina.getByLabel('Dónde').locator('option:checked')).toHaveText('Alfa')
  await captura('test-results/telefono-compartir-enlace.png')
  await pagina.getByRole('button', { name: 'Guardar la idea' }).click()
  // Anotar ya dice «para revisar» antes de guardar: sin esperar a que se cierre, Atrás la cerraba a ella y no dejaba la app.
  await expect(pagina.getByRole('heading', { name: 'Anotar una idea' })).toHaveCount(0, { timeout: 20_000 })
  await expect(pagina.getByText('para revisar')).toBeVisible({ timeout: 20_000 })
  // Atrás deja la app. Si Android la saca de la memoria, al abrirla de nuevo no vuelve a ofrecer lo mismo, y otra cosa
  // compartida sí llega.
  await gestoAtras()
  await expect.poll(adelante).not.toContain(PAQUETE)
  await telefono.close()
  await expect
    .poll(
      async () => {
        await adb('shell', 'am', 'kill', PAQUETE)
        return adb('shell', `pidof ${PAQUETE} || true`)
      },
      { timeout: 20_000 },
    )
    .toBe('')
  await adb(
    'shell',
    `am start -f 0x10200000 -a android.intent.action.MAIN -c android.intent.category.LAUNCHER -n ${PAQUETE}/.MainActivity`,
  )
  ;({ telefono, pagina } = await conectar())
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible({ timeout: 20_000 })
  await pagina.waitForTimeout(1500)
  await expect(pagina.getByRole('heading', { name: 'Anotar una idea' })).toHaveCount(0)
  await enviar("-t text/plain --es android.intent.extra.TEXT 'https://ejemplo.org/guia'")
  await expect(pagina.getByLabel('La idea')).toHaveValue('https://ejemplo.org/guia')
})

test('una foto de la cámara llega a la PC con la respuesta', async () => {
  await alInicio()
  await pagina.getByRole('button', { name: /Bandeja/ }).click()
  await pagina.getByText('¿La galería va así?').click()
  await pagina.getByRole('radio').first().click()
  await pagina.getByRole('button', { name: 'Cámara' }).click()
  // La primera vez, Android pregunta si Iridium puede usar la cámara.
  await tocar(/permission_allow_foreground_only_button/)
  await expect.poll(adelante, { timeout: 20_000 }).toMatch(/camera/i)
  await captura('test-results/telefono-camara.png')
  await tocar(/shutter/i)
  await tocar(/done|confirm|aceptar|listo/i)
  await expect.poll(adelante, { timeout: 20_000 }).toContain(PAQUETE)
  await captura('test-results/telefono-respuesta.png')
  await pagina.getByRole('button', { name: /^(Enviar|Responder)/ }).click()
  const respuestas = join(raiz, 'Alfa', 'docs', 'respuestas')
  await expect
    .poll(() => readFile(join(respuestas, 'Q-1.md'), 'utf8').catch(() => ''), { timeout: 20_000 })
    .toContain('A)')
  expect(await readdir(join(respuestas, 'Q-1'))).toHaveLength(1)
})

test('cada cosa junto a su casilla, y el gesto Atrás cierra la grande sin marcar nada (T-401)', async () => {
  const estado = join(raiz, 'Alfa', 'docs', 'estado.md')
  await writeFile(
    join(raiz, 'Alfa', 'docs', 'scripts.md'),
    '# Scripts\n\n## Abrir la galería\n**Ejecutar:** `echo`\n',
  )
  const antes = await readFile(estado, 'utf8')
  await writeFile(
    estado,
    antes.replace(
      '\n\n## Próximo paso',
      `\n- **Q-2 — Prueba la galería nueva**
  Tipo: prueba
  Contexto: con fotos cargadas.
  Muestra: \`scripts.md\` › Abrir la galería
  1. Abre la galería.
  2. Achica la ventana.
  - [ ] La grilla no se corta
    Muestra: Así tiene que quedar: \`diseno/pantallas/galeria.html\`
  - [ ] El fondo es claro
    Muestra: \`capturas/claro.svg\`
  - [ ] El pie no tapa nada
    Muestra: El pie: \`capturas/no-esta.png\`

## Próximo paso`,
    ),
  )
  await alInicio()
  await pagina.getByRole('button', { name: /Bandeja/ }).click()
  await pagina.getByText('Prueba la galería nueva').click({ timeout: 30_000 })
  const casillas = pagina.locator('.item-prueba')
  await expect(casillas.nth(0).locator('.mini-pz img')).toBeVisible({ timeout: 20_000 })
  await expect(pagina.locator('.en-la-pc')).toContainText('Esto se hace en la PC')
  await captura('test-results/telefono-junto.png')
  await casillas.nth(2).scrollIntoViewIfNeeded()
  await expect(casillas.nth(2).locator('.mini-pz.falta')).toHaveText('No está en la PC.')
  await captura('test-results/telefono-junto-abajo.png')
  await casillas.nth(0).getByRole('button', { name: 'Ver en grande: Así tiene que quedar' }).click()
  await expect(pagina.getByRole('img', { name: 'La maqueta Así tiene que quedar' })).toBeVisible()
  await captura('test-results/telefono-junto-grande.png')
  await pagina.waitForTimeout(600)
  await gestoAtras()
  await expect(pagina.locator('.encima')).toHaveCount(0)
  await expect(casillas.nth(0).getByRole('checkbox')).not.toBeChecked()
})
