// PL-I29 con la app abierta y el motor falso (T-372, E-112): Cambios, las versiones de una entrada y la versión nueva de
// algo que el usuario tocó, sobre una Biblioteca de prueba en una carpeta temporal.
import { createHash } from 'node:crypto'
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let base: string
let raiz: string
let carpeta: string
let semilla: string
let abierta: ElectronApplication | null = null
const FOTOS = 'test-results/pl29'

const entrada = (titulo: string, cuerpo: string, fuente = 'propia (D-1)', clase = 'guía') =>
  [
    `# ${titulo}`,
    '',
    '**Resumen:** una entrada de prueba. Todos.',
    `**Clase:** ${clase}`,
    '**Para:** app, herramienta, juego',
    '**Se aplica:** al mirar una maqueta.',
    `**Fuente:** ${fuente}`,
    '**Revisada:** 2026-12-02',
    '',
    cuerpo,
    '',
    '## Dónde buscar más',
    '- Algo: https://ejemplo.com',
    '',
  ].join('\n')
const huella = (t: string) => createHash('sha256').update(t).digest('hex').slice(0, 32)
const REPASO = 'diseno/zz-repaso.md'
const MOVIMIENTOS = 'diseno/zz-movimientos.md'
const SEMILLA: Record<string, string> = {
  [REPASO]: entrada(
    'El repaso antes de mostrar una maqueta',
    '- Los textos: un botón dice qué hace.\n- Un vacío no necesita decir nada.',
  ),
  [MOVIMIENTOS]: entrada(
    'Movimientos que dicen algo',
    'El pulso tarda 2 segundos y medio.\n\nLa entrada escalonada va en listas cortas.\n\nCon menos movimiento, nada gira.\n\nVer `diseno/zz-repaso.md`.',
  ),
  // La nombra el framework.
  'recetas/pruebas-sin-ventanas.md': entrada('Las pruebas sin ventanas', 'Nunca abren la ventana.'),
  ...Object.fromEntries(
    Array.from({ length: 18 }, (_, i) => [
      `juegos/zz-${String(i).padStart(2, '0')}.md`,
      entrada(`Guía de juegos ${i}`, 'Un texto corto.'),
    ]),
  ),
}

async function sembrar(archivos: Record<string, string>, publicada: string) {
  await rm(semilla, { recursive: true, force: true })
  for (const [ruta, texto] of Object.entries(archivos)) {
    await mkdir(dirname(join(semilla, ruta)), { recursive: true })
    await writeFile(join(semilla, ruta), texto)
  }
  await writeFile(
    join(semilla, 'biblioteca.json'),
    JSON.stringify({
      formato: 1,
      publicada,
      archivos: Object.fromEntries(Object.entries(archivos).map(([r, t]) => [r, huella(t)])),
    }),
  )
}

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-pl29-'))
  raiz = join(base, 'PROYECTOS')
  carpeta = join(raiz, '.iridium', 'Biblioteca')
  semilla = join(base, 'semilla')
  await mkdir(join(base, 'datos'), { recursive: true })
  await mkdir(join(base, '.claude'), { recursive: true })
  for (const p of ['Alfa', 'Beta']) {
    await mkdir(join(raiz, p), { recursive: true })
    await writeFile(join(raiz, p, '.proyecto.json'), JSON.stringify({ version: 1, estado: 'en-desarrollo' }))
  }
  await writeFile(join(base, 'datos', 'config.json'), JSON.stringify({ version: 1, raiz }))
  await sembrar(SEMILLA, '2026-12-20T11:30:00.000Z')
})
test.afterEach(async () => {
  await cerrarAbiertas()
  await cerrar()
  await rm(base, { recursive: true, force: true, maxRetries: 5 })
})
async function cerrar() {
  const app = abierta
  abierta = null
  await app?.close().catch(() => {})
}

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: join(base, 'datos'),
    IRIDIUM_CLAUDE: join(base, '.claude'),
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_SEMILLA: semilla,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  delete env.IRIDIUM_BIBLIOTECA
  const app = await electron.launch({ args: ['.'], env })
  abierta = app
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  await win.keyboard.press('Control+4')
  await expect(win.locator('.bi-fila').first()).toBeVisible()
  return { app, win }
}

async function comoLaIa(app: ElectronApplication, args: Record<string, unknown>, proyecto = 'Alfa') {
  const c = await app.evaluate(
    (_e, r) =>
      (globalThis as { conexionIridium?: (r: string) => unknown }).conexionIridium?.(r) as {
        url: string
        llave: string
      },
    join(raiz, proyecto),
  )
  const r = await fetch(c.url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      authorization: `Bearer ${c.llave}`,
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name: 'biblioteca_guardar', arguments: args },
    }),
  })
  const texto =
    ((await r.json()) as { result: { content: { text: string }[] } }).result.content[0]?.text ?? ''
  expect(texto).toMatch(/^(?:Entró|Se corrigió)/)
}
const leer = (ruta: string) => readFile(join(carpeta, ruta), 'utf8')
const corregir = async (
  app: ElectronApplication,
  ruta: string,
  antes: string,
  despues: string,
  porque: string,
  proyecto = 'Alfa',
) =>
  comoLaIa(
    app,
    { entrada: ruta, cambios: [{ antes, despues }], huella: huella(await leer(ruta)), porque },
    proyecto,
  )

/** Nada sale de su caja ni queda cortado, de costado, en lo que se ve de la sección. */
async function nadaCortado(win: Page, donde: string) {
  const mal = await win.locator('.bi-vista').evaluate((v) => {
    const caja = v.getBoundingClientRect()
    return [...v.querySelectorAll<HTMLElement>('*')]
      .filter((x) => x.getClientRects().length && !x.closest('.bi-lamina, svg, .grupo-filtros, .solo-lector'))
      .filter((x) => {
        const r = x.getBoundingClientRect()
        return (
          r.right > caja.right + 1 ||
          r.left < caja.left - 1 ||
          (x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).display !== 'inline')
        )
      })
      .map((x) => `${x.className || x.tagName}: ${x.textContent?.slice(0, 40)}`)
  })
  expect(mal, donde).toEqual([])
}
const MEDIDAS = [
  [1440, 900],
  [1024, 640],
] as const
async function fotos(win: Page, nombre: string) {
  for (const [width, height] of MEDIDAS) {
    await win.setViewportSize({ width, height })
    await win.waitForTimeout(150)
    await win.screenshot({ path: `${FOTOS}/${nombre}-${width}.png` })
    await nadaCortado(win, `${nombre} en ${width}`)
  }
  await win.setViewportSize({ width: 1440, height: 900 })
}

test('Cambios: se ven, se vuelve, se deshace y se borra, con el teclado', async () => {
  const { app, win } = await abrir()
  const cambios = win.getByRole('region', { name: 'Cambios' })
  await expect(cambios).toContainText('Nada cambió desde que llegó la biblioteca')
  await fotos(win, 'vacio')

  await corregir(
    app,
    REPASO,
    'Un vacío no necesita decir nada.',
    'Un vacío dice por qué está vacío y qué hacer.',
    'Una frase se entendía al revés.',
    'Beta',
  )
  const conUna = await leer(REPASO)
  await corregir(
    app,
    REPASO,
    'un botón dice qué hace.',
    'un botón dice qué hace, también en una confirmación.',
    'Faltaba mirar cómo se ve con la letra agrandada.',
  )
  const conDos = await leer(REPASO)
  await comoLaIa(
    app,
    {
      entrada: 'juegos/viento-de-prueba.md',
      texto: entrada(
        'Viento, lluvia y tormenta',
        'Cuánto tarda el trueno.',
        'https://ejemplo.com, licencia MIT · sin probar',
      ),
      porque: 'Lo investigó para Beta y le sirve a cualquier juego.',
    },
    'Beta',
  )
  const renglones = cambios.locator('.bi-cambio')
  await expect(renglones).toHaveCount(3)
  await expect(renglones.nth(0)).toContainText(/Entrada nueva, de la IA de Beta · hoy, \d+:\d\d/)
  await expect(renglones.nth(0)).toContainText('Lo investigó para Beta')
  await expect(renglones.nth(0).getByRole('button', { name: /^Borrar/ })).toBeVisible()
  await expect(renglones.nth(1)).toContainText('La corrigió la IA de Alfa')
  await expect(renglones.nth(1)).toContainText('Volver a la anterior')
  await expect(renglones.nth(2)).toContainText('Ver sus versiones')
  await expect(renglones.nth(2)).not.toContainText('Volver a la anterior')

  // Ver qué cambió, y volver a la anterior, con el teclado.
  await renglones
    .nth(1)
    .getByRole('button', { name: /^Ver qué cambió/ })
    .focus()
  await win.keyboard.press('Enter')
  await expect(cambios.locator('.bi-antes')).toContainText('Los textos: un botón dice qué hace.')
  await expect(cambios.locator('.bi-ahora')).toContainText('también en una confirmación')
  await fotos(win, 'cambios')
  await win.keyboard.press('Tab')
  await win.keyboard.press('Enter')
  const deshacer = win.getByRole('button', { name: 'Deshacer' })
  await expect(deshacer).toBeFocused()
  await expect(win.locator('.bi-aviso')).toContainText('volvió a la versión de hoy')
  expect(await leer(REPASO)).toBe(conUna)
  await fotos(win, 'volvio')
  await win.keyboard.press('Enter')
  await expect(win.locator('.bi-aviso')).toHaveCount(0)
  expect(await leer(REPASO)).toBe(conDos)
  await expect(win.locator('.bi-cuerpo')).toBeFocused()

  // La recién sumada se borra sin preguntar (nadie la nombra), y se deshace.
  await win.locator('.bi-fila', { hasText: 'Viento, lluvia' }).scrollIntoViewIfNeeded()
  await expect(win.locator('.bi-fila', { hasText: 'Viento, lluvia' })).toContainText('sin probar')
  await cambios.getByRole('button', { name: 'Borrar Viento, lluvia y tormenta' }).click()
  await expect(win.locator('.bi-aviso')).toContainText('Borraste «Viento, lluvia y tormenta»')
  await expect(win.locator('.bi-fila', { hasText: 'Viento, lluvia' })).toHaveCount(0)
  await deshacer.click()
  await expect(win.locator('.bi-fila', { hasText: 'Viento, lluvia' })).toHaveCount(1)

  // Al buscar o elegir un área, Cambios se aparta.
  const buscar = win.getByRole('searchbox', { name: 'Buscar en la biblioteca' })
  await buscar.fill('viento')
  await expect(cambios).toHaveCount(0)
  await buscar.fill('')
  await expect(cambios).toBeVisible()
  await win.getByRole('button', { name: /^Juegos/ }).click()
  await expect(cambios).toHaveCount(0)
  await win.getByRole('button', { name: /^Todas/ }).click()

  // Todos, por quién; Escape vuelve.
  await win.getByRole('button', { name: 'Ver todos los cambios' }).click()
  await expect(win.getByRole('heading', { name: 'Hoy' })).toBeVisible()
  await fotos(win, 'todos')
  await win.getByRole('button', { name: /^Tuyos/ }).click()
  await expect(win.locator('.bi-cambio').first()).toContainText('La recuperaste')
  await win.keyboard.press('Escape')
  await expect(cambios).toBeVisible()

  // Al leerla también dice que nadie la probó.
  await win.locator('.bi-fila', { hasText: 'Viento, lluvia' }).click()
  await expect(win.locator('.bi-datos')).toContainText('sin probar')
  await fotos(win, 'texto')
})

test('las versiones de una entrada: volver a cualquiera, borrar preguntando, y recuperarla', async () => {
  const { app, win } = await abrir()
  await corregir(
    app,
    REPASO,
    'Un vacío no necesita decir nada.',
    'Un vacío dice por qué.',
    'Se entendía al revés.',
    'Beta',
  )
  await corregir(app, REPASO, 'un botón dice qué hace.', 'un botón dice qué hace siempre.', 'Más claro.')
  await win.locator('.bi-fila', { hasText: 'El repaso antes' }).click()
  await win.getByRole('tab', { name: /^Texto/ }).focus()
  await win.keyboard.press('ArrowRight')
  await expect(win.getByRole('tab', { name: /^Versiones/ })).toBeFocused()
  await expect(win.getByRole('tab', { name: /^Versiones/ })).toContainText('3')
  const filas = win.locator('.bi-cambio')
  await expect(filas).toHaveCount(3)
  await expect(filas.nth(0)).toContainText('La de ahora')
  await expect(filas.nth(2)).toContainText('La primera, llegó con Iridium')
  await fotos(win, 'versiones')

  await filas
    .nth(2)
    .getByRole('button', { name: /Volver a la versión/ })
    .click()
  await expect(win.locator('.bi-aviso')).toContainText('volvió a la versión de hoy')
  expect(await leer(REPASO)).toBe(SEMILLA[REPASO])
  await expect(filas).toHaveCount(4)
  await expect(filas.nth(3)).toContainText('Igual a la de ahora')
  await fotos(win, 'volvio-a-esta')
  await win.getByRole('button', { name: 'Deshacer' }).click()
  await expect(filas).toHaveCount(5)

  // La nombra otra: pregunta y dice cuál.
  await win.getByRole('button', { name: 'Borrar', exact: true }).click()
  const cuadro = win.getByRole('alertdialog')
  await expect(cuadro).toContainText('«Movimientos que dicen algo»')
  await expect(cuadro.getByRole('button', { name: 'Cancelar' })).toBeFocused()
  await win.screenshot({ path: `${FOTOS}/borrar.png` })
  await win.keyboard.press('Escape')
  await expect(cuadro).toHaveCount(0)
  await expect(win.getByRole('button', { name: 'Borrar', exact: true })).toBeFocused()
  await win.keyboard.press('Enter')
  await cuadro.getByRole('button', { name: 'Borrar la entrada' }).click()
  await expect(win.getByText(/Borraste esta entrada hoy/)).toBeVisible()
  await expect(win.getByRole('button', { name: 'Deshacer' })).toBeFocused()
  await expect(win.getByRole('tab', { name: /^Texto/ })).toHaveCount(0)
  await fotos(win, 'borrada')

  // Desde Cambios también se llega a la borrada.
  await win.getByRole('button', { name: 'Biblioteca', exact: true }).last().click()
  await expect(win.locator('.bi-fila', { hasText: 'El repaso antes' })).toHaveCount(0)
  await win.locator('.bi-titulo-cambio', { hasText: 'El repaso antes' }).first().click()
  await win.getByRole('button', { name: 'Deshacer' }).click()
  await expect(win.getByRole('tab', { name: /^Texto/ })).toBeVisible()
  await expect(win.getByRole('button', { name: 'Biblioteca', exact: true }).last()).toBeFocused()

  // Una que usa el framework no se borra; con una sola versión, lo dice.
  await win.keyboard.press('Escape')
  await win.locator('.bi-fila', { hasText: 'Las pruebas sin ventanas' }).click()
  await win.getByRole('tab', { name: /^Versiones/ }).click()
  await expect(win.getByRole('button', { name: 'Borrar', exact: true })).toBeDisabled()
  await expect(win.getByText('Esta no se puede borrar')).toBeVisible()
  await expect(win.getByText('Es la única')).toBeVisible()
  await fotos(win, 'fija')
})

test('hay una versión nueva: las tres salidas, y juntar no envía nada', async () => {
  const uno = await abrir()
  await corregir(
    uno.app,
    MOVIMIENTOS,
    'tarda 2 segundos y medio',
    'tarda 3 segundos: más rápido, distrae',
    'Mareaba.',
  )
  await corregir(uno.app, MOVIMIENTOS, 'nada gira', 'nada late ni gira', 'Faltaba.')
  const mia = await leer(MOVIMIENTOS)
  await uno.app.close()
  const nueva = (SEMILLA[MOVIMIENTOS] ?? '')
    .replace('en listas cortas', 'en listas de hasta 8 renglones; en una más larga, todo entra junto')
    .replace('nada gira', 'lo que avisa se ve quieto')
  await sembrar(
    {
      ...SEMILLA,
      [MOVIMIENTOS]: nueva,
      'juegos/zz-00.md': entrada('Guía de juegos 0', 'Un texto mejor.'),
      'juegos/zz-01.md': entrada('Guía de juegos 1', 'Un texto mejor.'),
    },
    '2026-12-26T12:00:00.000Z',
  )
  const { app: otra, win } = await abrir()
  const cambios = win.getByRole('region', { name: 'Cambios' })
  await expect(cambios.locator('.bi-cambio').first()).toContainText('Hay una versión nueva')
  await cambios.getByRole('button', { name: /Ver cuáles/ }).click()
  await expect(cambios.locator('.bi-juntos .bi-cambio')).toHaveCount(2)
  await expect(win.locator('.bi-fila', { hasText: 'Movimientos que dicen algo' })).toContainText(
    'versión nueva',
  )
  await fotos(win, 'espera')
  await cambios.getByRole('button', { name: /^Elegir/ }).click()
  await expect(win.locator('.bi-par h3')).toHaveText([
    'Lo cambiaste tú',
    'Cambió en la nueva',
    'Cambió en las dos',
  ])
  await fotos(win, 'nueva')

  await win.getByRole('button', { name: 'Quedarme con la mía' }).click()
  await expect(win.locator('.bi-aviso')).toContainText('Te quedaste con la tuya')
  await expect(win.getByRole('tab', { name: 'Versión nueva' })).toHaveCount(0)
  expect(await leer(MOVIMIENTOS)).toBe(mia)
  await win.keyboard.press('Enter')
  // Deshacer vuelve a la versión nueva, con el foco ahí: Escape sigue llevando a la lista.
  await expect(win.getByText('Hay una versión nueva')).toBeVisible()
  await expect(win.locator('.bi-cuerpo:not([hidden])')).toBeFocused()
  await win.keyboard.press('Escape')
  await cambios.getByRole('button', { name: /^Elegir/ }).click()
  await win.getByRole('button', { name: 'Usar la nueva' }).click()
  await expect(win.locator('.bi-aviso')).toContainText('Ahora se usa la nueva')
  expect(await leer(MOVIMIENTOS)).toBe(nueva)
  await expect(win.locator('.bi-texto')).toContainText('hasta 8 renglones')
  await fotos(win, 'uso-la-nueva')
  await win.getByRole('button', { name: 'Deshacer' }).click()
  await expect(win.locator('.bi-texto')).toContainText('3 segundos')
  expect(await leer(MOVIMIENTOS)).toBe(mia)
  await expect(win.locator('.bi-cuerpo:not([hidden])')).toBeFocused()

  // La IA corrige la que se está comparando: lo que se lee queda donde estaba.
  await win.getByRole('tab', { name: 'Versión nueva' }).click()
  await win.setViewportSize({ width: 1024, height: 640 })
  const enLasDos = win.locator('.bi-par').last()
  await win.locator('.bi-cuerpo:not([hidden])').evaluate((x) => {
    x.scrollTop = 260
  })
  const alto = (await enLasDos.boundingBox())?.y ?? 0
  await corregir(
    otra,
    MOVIMIENTOS,
    'más rápido, distrae.',
    `más rápido, distrae. ${'Y cansa. '.repeat(40)}`,
    'Más.',
  )
  await expect(win.locator('.bi-par').first()).toContainText('Y cansa.')
  expect(Math.abs(((await enLasDos.boundingBox())?.y ?? 0) - alto)).toBeLessThan(2)
  await win.setViewportSize({ width: 1440, height: 900 })
  await win.getByRole('button', { name: 'Pedir que las junte' }).click()
  await expect(win.locator('.chat .ficha', { hasText: 'Movimientos que dicen algo' }).first()).toBeVisible()
  await expect(win.locator('.chat')).toContainText('Juntar «Movimientos')
  await expect(win.locator('.sin-conversacion')).toBeVisible()
  await fotos(win, 'juntar')
  await win.getByRole('button', { name: 'Volver a elegir' }).click()
  await expect(win.getByRole('button', { name: 'Pedir que las junte' })).toBeFocused()

  // Dentro de un proyecto, el pedido queda en su conversación.
  await win.keyboard.press('Control+1')
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win.getByRole('button', { name: 'Biblioteca', exact: true }).last().click()
  await expect(win.getByRole('region', { name: 'Cambios' })).toContainText('Hay una versión nueva')
  await fotos(win, 'proyecto')
  await win.getByRole('button', { name: /^Elegir/ }).click()
  await win.getByRole('button', { name: 'Pedir que las junte' }).click()
  await expect(win.getByText('El pedido está en el chat, sin enviar')).toBeVisible()
  await expect(win.getByText('Juntar «Movimientos que dicen algo»').first()).toBeVisible()
  await fotos(win, 'proyecto-juntar')
})

test('lo que entra mientras se mira no se pisa ni mueve lo que se lee', async () => {
  const { app, win } = await abrir()
  await corregir(app, REPASO, 'Un vacío no necesita decir nada.', 'Un vacío dice por qué.', 'Al revés.')
  const cambios = win.getByRole('region', { name: 'Cambios' })
  // Un renglón abierto en Cambios, arriba de todo: entra otro y no se corre.
  await cambios.getByRole('button', { name: /^Ver qué cambió/ }).click()
  const leido = cambios.locator('.bi-ahora')
  const alto = async () => (await leido.boundingBox())?.y ?? 0
  let antes = await alto()
  await corregir(app, 'juegos/zz-05.md', 'Un texto corto.', 'Un texto mejor.', 'Más claro.', 'Beta')
  await expect(cambios.locator('.bi-cambio')).toHaveCount(2)
  expect(Math.abs((await alto()) - antes)).toBeLessThan(2)

  // En las versiones, con pocas y una abierta.
  await cambios.locator('.bi-titulo-cambio', { hasText: 'El repaso' }).click()
  await win.getByRole('tab', { name: /^Versiones/ }).click()
  await win
    .locator('.bi-cambio')
    .first()
    .getByRole('button', { name: /^Ver qué cambió/ })
    .click()
  const abiertaAhora = win.locator('.bi-ahora')
  await expect(abiertaAhora).toBeVisible()
  antes = (await abiertaAhora.boundingBox())?.y ?? 0
  const volver = win.getByRole('button', { name: /Volver a la versión/ })
  await expect(volver).toHaveCount(1)
  // La ventana todavía no se enteró: el cambio de la IA entra, y el clic sobre lo viejo no lo pisa.
  await app.evaluate(({ BrowserWindow }) => {
    const w = BrowserWindow.getAllWindows()[0]?.webContents as unknown as {
      send: (...x: unknown[]) => void
      mandar?: unknown
    }
    const real = w.send.bind(w)
    w.send = (canal: unknown, ...x: unknown[]) => canal !== 'biblioteca:cambio' && real(canal, ...x)
  })
  await corregir(app, REPASO, 'un botón dice qué hace.', 'un botón dice qué hace siempre.', 'Otra.', 'Beta')
  const deLaIa = await leer(REPASO)
  await volver.click()
  await expect(win.locator('.bi-aviso')).toContainText('cambió mientras la mirabas')
  expect(await leer(REPASO)).toBe(deLaIa)
  await expect(win.locator('.bi-cambio')).toHaveCount(3)
  // Se corre solo por el aviso.
  const aviso = (await win.locator('.bi-aviso').boundingBox())?.height ?? 0
  expect(Math.abs(((await abiertaAhora.boundingBox())?.y ?? 0) - antes)).toBeLessThan(aviso + 20)
  await win.screenshot({ path: `${FOTOS}/no-se-piso.png` })
})

test('con más de cien cambios, por día y de a tandas', async () => {
  await (await abrir()).app.close()
  const archivo = join(carpeta, '.iridium', 'cambios.jsonl')
  const suyos = (await readFile(archivo, 'utf8')).trim().split('\n')
  const primero = JSON.parse(suyos.find((l) => l.includes('zz-05')) ?? '')
  const otra = entrada('Guía de juegos 5', 'Otra cosa.')
  const version = join(carpeta, '.iridium', 'versiones', 'juegos', 'zz-05.md')
  await cp(version, version, { recursive: true }).catch(() => {})
  await writeFile(join(version, `${huella(otra)}.md`), otra)
  const [a, b] = [primero.despues, { 'juegos/zz-05.md': huella(otra) }]
  const hoy = Date.now()
  const muchos = Array.from({ length: 130 }, (_, i) => ({
    id: `m${i}`,
    fecha: new Date(hoy - (130 - i) * 3 * 3600_000).toISOString(),
    entrada: 'juegos/zz-05.md',
    de: i % 5 ? 'ia' : 'usuario',
    ...(i % 5
      ? { proyecto: i % 2 ? 'Alfa' : 'Beta', porque: 'Un ejemplo no se entendía y se dijo de otra manera.' }
      : { que: 'volver' }),
    antes: i % 2 ? b : a,
    despues: i % 2 ? a : b,
  }))
  await writeFile(archivo, `${[...suyos, ...muchos.map((m) => JSON.stringify(m))].join('\n')}\n`)
  const { win } = await abrir()
  const cambios = win.getByRole('region', { name: 'Cambios' })
  await expect(cambios.locator('.cuenta')).toHaveText('130')
  await expect(cambios.locator('.bi-cambio')).toHaveCount(3)
  await win.getByRole('button', { name: 'Ver todos los cambios' }).click()
  await expect(win.locator('.bi-cambio')).toHaveCount(40)
  await win.getByRole('button', { name: /Mostrar 40 más, de 90/ }).click()
  await expect(win.locator('.bi-cambio')).toHaveCount(80)
  await win.getByRole('button', { name: /^De las IA/ }).click()
  await expect(win.locator('.bi-cambio')).toHaveCount(40)
  await win
    .locator('.bi-cambio')
    .nth(12)
    .getByRole('button', { name: /Ver las versiones/ })
    .click()
  await expect(win.locator('.bi-cambio')).toHaveCount(14)
  await fotos(win, 'muchas-versiones')
  await win.getByRole('button', { name: /Mostrar 117 más viejas/ }).click()
  await expect(win.locator('.bi-cambio')).toHaveCount(131)
  // El botón se fue: el foco queda en la última que ya se veía.
  await expect(win.locator('.bi-renglon').nth(13)).toBeFocused()
  await win.getByRole('button', { name: 'Cambios', exact: true }).click()
  await expect(win.getByRole('heading', { name: /^Cambios/ })).toBeVisible()
  await fotos(win, 'muchos')
})
