// E-87 con la app abierta y el motor falso (T-372): la sección Biblioteca se pone al día sola cuando una IA suma, corrige o
// se borra una entrada, sin perder el lugar de la lista ni lo que se está leyendo; y el saludo del chat.
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

let base: string
let raiz: string
let carpeta: string
let abierta: ElectronApplication | null = null

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-e87-'))
  raiz = join(base, 'PROYECTOS')
  carpeta = join(raiz, '.iridium', 'Biblioteca')
  await mkdir(join(raiz, 'Alfa'), { recursive: true })
  await mkdir(join(base, 'datos'), { recursive: true })
  await mkdir(join(base, '.claude'), { recursive: true })
  await writeFile(
    join(raiz, 'Alfa', '.proyecto.json'),
    JSON.stringify({ version: 1, estado: 'en-desarrollo' }),
  )
  await writeFile(join(base, 'datos', 'config.json'), JSON.stringify({ version: 1, raiz }))
})
test.afterEach(async () => {
  await cerrarAbiertas()
  try {
    abierta?.process().kill()
  } catch {
    // Ya estaba cerrada.
  }
  abierta = null
  await rm(base, { recursive: true, force: true, maxRetries: 5 })
})

async function abrir(extra: Record<string, string> = {}): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: join(base, 'datos'),
    IRIDIUM_CLAUDE: join(base, '.claude'),
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    // La de otro Iridium, si la prueba la corre una IA desde él: no tiene que quedar.
    IRIDIUM_CARPETA_BIBLIOTECA: 'C:/la-de-otro',
    ...extra,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  delete env.IRIDIUM_BIBLIOTECA
  // Con IRIDIUM_ARMADA (la ruta de un `Iridium.exe` de `release/win-unpacked`), las mismas pruebas sobre la app armada.
  const armada = process.env.IRIDIUM_ARMADA
  const app = await electron.launch(armada ? { executablePath: armada, args: [], env } : { args: ['.'], env })
  abierta = app
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  await win.keyboard.press('Control+4')
  await expect(win.locator('.bi-fila').first()).toBeVisible()
  return { app, win }
}

async function comoLaIa(
  app: ElectronApplication,
  name: string,
  args: Record<string, unknown>,
  proyecto = 'Alfa',
) {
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
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
  })
  return ((await r.json()) as { result: { content: { text: string }[] } }).result.content[0]?.text ?? ''
}

const entrada = (titulo: string, cuerpo: string) =>
  [
    `# ${titulo}`,
    '',
    '**Resumen:** una entrada de prueba. Todos.',
    '**Clase:** guía',
    '**Para:** todos',
    '**Se aplica:** nunca.',
    '**Fuente:** propia (D-1)',
    '**Revisada:** 2026-12-28',
    '',
    cuerpo,
    '',
    '## Dónde buscar más',
    '- Algo: https://ejemplo.com',
    '',
  ].join('\n')
const huella = (t: string) => createHash('sha256').update(t).digest('hex').slice(0, 32)
const porque = 'de prueba'
const larga = Array.from({ length: 80 }, (_, i) => `Párrafo ${i} de la entrada larga.`).join('\n\n')

test('la lista se pone al día sola, sin perder lo buscado, el foco ni el lugar', async () => {
  const { app, win } = await abrir()
  await expect(win.locator('.sin-conversacion')).toContainText('pídeme que cambie una entrada')
  await expect(win.locator('.sin-conversacion')).not.toContainText('proyecto de Iridium')
  await win.screenshot({ path: 'test-results/e87-saludo.png' })
  const filas = win.locator('.bi-fila')
  const antes = await filas.count()

  // A mitad de la lista, con el foco en una fila: entra una más arriba y nada se corre.
  const fila = filas.nth(antes - 6)
  await fila.focus()
  const ruta = (await fila.getAttribute('data-ruta')) ?? ''
  const suya = win.locator(`.bi-fila[data-ruta="${ruta}"]`)
  expect(await win.locator('.bi-cuerpo').evaluate((c) => c.scrollTop)).toBeGreaterThan(100)
  const alto = (await suya.boundingBox())?.y ?? 0
  expect(
    await comoLaIa(app, 'biblioteca_guardar', {
      entrada: 'recetas/aaa-zarzuela.md',
      texto: entrada('Zarzuela de prueba', larga),
      porque,
    }),
  ).toContain('Entró')
  await expect(filas).toHaveCount(antes + 1)
  await expect(suya).toBeFocused()
  expect(Math.abs(((await suya.boundingBox())?.y ?? 0) - alto)).toBeLessThan(2)
  await win.screenshot({ path: 'test-results/e87-lista.png' })

  // Buscando: lo buscado queda, y lo corregido se ve.
  const buscar = win.getByRole('searchbox', { name: 'Buscar en la biblioteca' })
  await buscar.fill('zarzuela')
  await expect(filas).toHaveCount(1)
  await comoLaIa(app, 'biblioteca_guardar', {
    entrada: 'juegos/otra-zarzuela.md',
    texto: entrada('Otra zarzuela', 'Corta.'),
    porque,
  })
  await expect(filas).toHaveCount(2)
  await expect(buscar).toHaveValue('zarzuela')
  await expect(buscar).toBeFocused()
  await comoLaIa(app, 'biblioteca_guardar', {
    entrada: 'juegos/otra-zarzuela.md',
    cambios: [{ antes: '# Otra zarzuela', despues: '# La zarzuela corregida' }],
    huella: huella(entrada('Otra zarzuela', 'Corta.')),
    porque,
  })
  await expect(filas.filter({ hasText: 'La zarzuela corregida' })).toBeVisible()
  await app.close()
})

for (const donde of ['el inicio', 'un proyecto'] as const)
  test(`una entrada a mitad de lectura no salta, en ${donde}`, async () => {
    const { app, win } = await abrir()
    const ruta = 'recetas/zarzuela.md'
    const texto = entrada('Zarzuela de prueba', larga)
    await comoLaIa(app, 'biblioteca_guardar', { entrada: ruta, texto, porque })
    if (donde === 'un proyecto') {
      await win.keyboard.press('Control+1')
      await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
      await win.getByRole('button', { name: 'Biblioteca', exact: true }).last().click()
    }
    await win.locator('.bi-fila', { hasText: 'Zarzuela de prueba' }).click()
    const cuerpo = win.locator('.bi-cuerpo')
    const leido = win.getByText('Párrafo 40 de la entrada larga.')
    await leido.evaluate((x) => x.scrollIntoView({ block: 'start' }))
    const lugar = await cuerpo.evaluate((c) => c.scrollTop)
    const alto = (await leido.boundingBox())?.y ?? 0
    expect(lugar).toBeGreaterThan(300)

    // Se suma otra: nada se mueve.
    await comoLaIa(app, 'biblioteca_guardar', {
      entrada: 'recetas/aaa.md',
      texto: entrada('Otra más', 'Ver `recetas/pruebas-sin-ventanas.md`.'),
      porque,
    })
    await win.waitForTimeout(1500)
    expect(await cuerpo.evaluate((c) => c.scrollTop)).toBe(lugar)

    // Se corrige esta, más arriba de lo que se lee: entra el texto nuevo y lo leído sigue a la misma altura.
    const r = await comoLaIa(app, 'biblioteca_guardar', {
      entrada: ruta,
      cambios: [{ antes: 'Párrafo 3 de', despues: `${'Algo nuevo y largo. '.repeat(60)}\n\nPárrafo 3 de` }],
      huella: huella(texto),
      porque,
    })
    expect(r).toContain('Se corrigió')
    await expect(cuerpo).toContainText('Algo nuevo y largo.')
    expect(Math.abs(((await leido.boundingBox())?.y ?? 0) - alto)).toBeLessThan(2)
    expect(await cuerpo.evaluate((c) => c.scrollTop)).toBeGreaterThan(lugar + 20)

    // La misma corrección cambia el primer párrafo a la vista y suma mucho más arriba: los que siguen no se mueven.
    const guardado = await readFile(join(carpeta, ruta), 'utf8')
    const sigue = win.getByText('Párrafo 42 de la entrada larga.')
    const altoSigue = (await sigue.boundingBox())?.y ?? 0
    await comoLaIa(app, 'biblioteca_guardar', {
      entrada: ruta,
      cambios: [
        { antes: 'Párrafo 40 de la entrada larga.', despues: 'Párrafo cuarenta, dicho de otra manera.' },
        {
          antes: 'Párrafo 5 de',
          despues: `${Array.from({ length: 30 }, (_, i) => `Sumado ${i}.`).join('\n\n')}\n\nPárrafo 5 de`,
        },
      ],
      huella: huella(guardado),
      porque,
    })
    await expect(cuerpo).toContainText('Párrafo cuarenta')
    expect(Math.abs(((await sigue.boundingBox())?.y ?? 0) - altoSigue)).toBeLessThan(2)

    // Se borra: queda lo que se leía, con su aviso; al volver, ya no está en la lista.
    await rm(join(carpeta, ruta))
    await expect(win.locator('.bi-se-fue')).toBeInViewport({ ratio: 1 })
    await expect(win.locator('.bi-se-fue')).toContainText('Esta entrada ya no está en la biblioteca')
    await expect(sigue).toBeInViewport()
    expect(Math.abs(((await sigue.boundingBox())?.y ?? 0) - altoSigue)).toBeLessThan(2)
    await win.screenshot({
      path: `test-results/e87-borrada-${donde === 'el inicio' ? 'inicio' : 'proyecto'}.png`,
    })
    await win.keyboard.press('Escape')
    await expect(win.locator('.bi-fila').first()).toBeVisible()
    await expect(win.locator('.bi-fila', { hasText: 'Zarzuela de prueba' })).toHaveCount(0)
    await app.close()
  })
