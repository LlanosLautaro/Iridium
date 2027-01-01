// EN-I3 (frente Enlaces) con la app abierta, el motor falso y el conector de verdad: lo pegado en Ideas de un proyecto va
// a Enlaces y se ve en «Para revisar»; los `Idea: enlace` de antes se mudan solos; Revisar con la IA queda citado y la IA
// lo pasa a absorbido; en el inicio, los que no tienen proyecto. Proyectos y enlaces inventados (D-082).

import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import { armarCarpetaClaude } from '../muestras/carpeta-claude'

let base: string
let raiz: string
let datos: string
let abierta: ElectronApplication | null = null

const ficha = (nombre: string) =>
  JSON.stringify({
    version: 1,
    nombre,
    descripcion: 'Un proyecto',
    estado: 'en-desarrollo',
    etiquetas: [],
    icono: null,
    archivado: false,
    reemplazadoPor: null,
  })
const estado =
  '# Estado del proyecto\n\n**Última actualización:** 2026-12-17\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n'

test.setTimeout(180_000)

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-en3-'))
  raiz = join(base, 'PROYECTOS')
  datos = join(base, 'datos')
  await armarCarpetaClaude(
    join(base, '.claude'),
    join(raiz, '.iridium', 'Skills'),
    join(base, 'afuera-claude'),
  )
  for (const n of ['Alfa', 'Beta']) {
    await mkdir(join(raiz, n, 'docs'), { recursive: true })
    await writeFile(join(raiz, n, '.proyecto.json'), ficha(n))
    await writeFile(join(raiz, n, 'docs', 'estado.md'), estado)
  }
  for (const n of ['Alfa', 'Beta'])
    await writeFile(join(raiz, n, 'docs', 'README.md'), '# Docs\n\n**Framework:** 2026-12-16\n')
  await writeFile(
    join(raiz, 'Alfa', 'docs', 'trabajo.md'),
    `# Trabajo

## T-1 — Un modo foco
Estado: nueva · Idea: usuario · Fecha: 2026-12-10

## T-2 — alfa/pizarra
Estado: nueva · Idea: enlace · Fecha: 2026-12-09 · Enlace: https://github.com/alfa/pizarra
para copiar las flechas

## T-3 — Una guía vista
Estado: hecho · Idea: enlace · Fecha: 2026-12-08 · Enlace: https://ejemplo.org/guia
`,
  )
  await mkdir(datos, { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})

test.afterEach(async () => {
  await cerrarAbiertas()
  const app = abierta
  abierta = null
  if (app) {
    const cerro = await Promise.race([
      app.close().then(() => true),
      new Promise<boolean>((listo) => setTimeout(() => listo(false), 10_000)),
    ]).catch(() => false)
    if (!cerro) app.process().kill()
  }
  await rm(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }).catch(() => {})
})

async function abrir(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_CLAUDE: join(base, '.claude'),
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_OCULTA: '1',
    IRIDIUM_NAVEGADOR: 'falso',
    IRIDIUM_PORTAPAPELES: 'falso',
    IRIDIUM_VISTA_PREVIA: 'falsa',
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abierta = app
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await win.evaluate(() => {
    ;(globalThis as { sonidosEnlaces?: string[] }).sonidosEnlaces = []
  })
  return { app, win }
}

/** Le pide algo al conector como la IA de esa carpeta. */
async function comoLaIa(
  app: ElectronApplication,
  carpeta: string,
  name: string,
  args: Record<string, unknown>,
) {
  const c = await app.evaluate(
    (_e, r) =>
      (globalThis as { conexionIridium?: (r: string) => unknown }).conexionIridium?.(r) as {
        url: string
        llave: string
      },
    carpeta,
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
  const j = (await r.json()) as { result: { content: { text: string }[]; isError?: boolean } }
  return { texto: j.result.content[0]?.text ?? '', error: j.result.isError === true }
}

const trabajo = () => readFile(join(raiz, 'Alfa', 'docs', 'trabajo.md'), 'utf8')

async function abrirIdeas(win: Page) {
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  const barra = win.getByRole('navigation', { name: 'Secciones del proyecto' })
  await barra.getByRole('button', { name: 'Ideas' }).click()
  return win.locator('[data-seccion="ideas"]')
}

test('Ideas de un proyecto: los de antes se mudan, pegar va a Enlaces y la IA los pasa a absorbido (EN-I3)', async () => {
  const { app, win } = await abrir()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  const ideas = await abrirIdeas(win)
  const grupo = ideas.locator('section[aria-label="Para revisar"]')
  const filas = grupo.locator('.idp-item')
  const filtros = ideas.getByRole('group', { name: 'Filtrar ideas' })

  // La mudanza: el que estaba abierto, por ver; trabajo.md dice que pasó.
  await expect(filas).toHaveCount(1)
  await expect(filas.first()).toContainText('alfa/pizarra')
  await expect(filas.first()).toContainText('github.com · para copiar las flechas')
  await expect.poll(trabajo).toMatch(/Hecho el \d{4}-\d{2}-\d{2}: pasó a Enlaces\./)
  await expect(grupo.getByRole('button', { name: 'Los 2 de Alfa en Enlaces' })).toBeVisible()
  await expect(filtros.getByRole('button', { name: 'Hechas 0' })).toBeVisible()
  const antes = await trabajo()

  // Pegar: primero en Para revisar, con el título del sitio y su nota; trabajo.md no cambia.
  const campo = ideas.getByRole('textbox', { name: 'Anotar una idea o un enlace' })
  await campo.fill('https://ejemplo.com/nuevo mirar el menú')
  await campo.press('Enter')
  await expect(filas).toHaveCount(2)
  await expect(filas.first()).toContainText('La página de ejemplo.com')
  await expect(filas.first()).toContainText('ejemplo.com · mirar el menú')
  await win.screenshot({ path: 'test-results/en3-para-revisar.png' })
  expect(await trabajo()).toBe(antes)

  // Uno que ya estaba no se repite; uno visto vuelve a por ver.
  await campo.fill('http://www.ejemplo.org/guia/')
  await campo.press('Enter')
  const guia = filas.filter({ hasText: 'Una guía vista' })
  await expect(guia).toContainText('Ya estaba')
  await expect(filtros.getByRole('button', { name: 'Para revisar 3' })).toBeVisible()

  // El tilde: baja la cuenta, la fila queda hasta salir, y otra vez lo deshace.
  await guia.getByRole('button', { name: 'Ya lo vi' }).click()
  await expect(filtros.getByRole('button', { name: 'Para revisar 2' })).toBeVisible()
  await expect(guia).toContainText('Visto')
  await guia.getByRole('button', { name: 'Volver a por ver' }).click()
  await expect(filtros.getByRole('button', { name: 'Para revisar 3' })).toBeVisible()
  await guia.getByRole('button', { name: 'Ya lo vi' }).click()
  await expect(filtros.getByRole('button', { name: 'Para revisar 2' })).toBeVisible()
  const barra = win.getByRole('navigation', { name: 'Secciones del proyecto' })
  await barra.getByRole('button', { name: 'Frentes' }).click()
  await barra.getByRole('button', { name: 'Ideas' }).click()
  await expect(filas).toHaveCount(2)

  // Un clic abre el enlace y lo marca visto.
  await filas.filter({ hasText: 'ejemplo.com' }).getByRole('button').first().click()
  await expect
    .poll(() => app.evaluate(() => (globalThis as { enlacesAfuera?: string[] }).enlacesAfuera ?? []))
    .toEqual(['https://ejemplo.com/nuevo'])
  await expect(filtros.getByRole('button', { name: 'Para revisar 1' })).toBeVisible()

  // Revisar con la IA: citado sin mandar; la IA lo absorbe y sale solo.
  const pizarra = filas.filter({ hasText: 'alfa/pizarra' })
  await pizarra.getByRole('button').first().click({ button: 'right' })
  await win.getByRole('menuitem', { name: 'Revisar con la IA' }).click()
  await expect(win.locator('.compositor .citado')).toContainText('Revisar alfa/pizarra')
  await win.screenshot({ path: 'test-results/en3-citado.png' })
  const url = 'https://github.com/alfa/pizarra'
  const r = await comoLaIa(app, join(raiz, 'Alfa'), 'enlace_marcar', { url, estado: 'absorbido', fue: 'T-4' })
  expect(r.error).toBe(false)
  await expect(pizarra).toHaveCount(0)

  // Pegarlo otra vez avisa; Volver a mirarlo lo trae.
  await campo.fill(url)
  await campo.press('Enter')
  const aviso = ideas.locator('.recuadro', { hasText: 'Ya lo tuviste' })
  await expect(aviso).toContainText('absorbido hoy en T-4')
  await win.screenshot({ path: 'test-results/en3-historial.png' })
  await aviso.getByRole('button', { name: 'Volver a mirarlo' }).click()
  await expect(pizarra).toHaveCount(1)
  await expect(aviso).toHaveCount(0)

  // Sin ninguno por ver: el filtro lo dice y lleva a los demás.
  await pizarra.getByRole('button', { name: 'Ya lo vi' }).click()
  await expect(filtros.getByRole('button', { name: 'Para revisar 0' })).toBeVisible()
  await barra.getByRole('button', { name: 'Frentes' }).click()
  await barra.getByRole('button', { name: 'Ideas' }).click()
  await expect(grupo).toHaveCount(0)
  await filtros.getByRole('button', { name: 'Para revisar 0' }).click()
  await expect(ideas).toContainText('No hay enlaces por ver.')
  await win.screenshot({ path: 'test-results/en3-sin-ver.png' })
  await ideas.getByRole('button', { name: 'Los 3 de Alfa en Enlaces' }).click()
  const seccion = win.locator('section[aria-label="Enlaces"]')
  await expect(seccion.locator('.en-fila')).toHaveCount(3)
  await expect(seccion.getByRole('combobox', { name: 'De qué proyecto' })).toHaveValue('Alfa')
  // El aviso de la mudanza, una vez.
  await expect(seccion).toContainText('Llegaron 2 enlaces de Ideas.')
  await win.screenshot({ path: 'test-results/en3-aviso.png' })
  await seccion.getByRole('button', { name: 'Entendido' }).click()
  await expect(seccion).not.toContainText('de Ideas.')
})

test('Ideas del inicio: los que no tienen proyecto, y pegar en el elegido (EN-I3)', async () => {
  const { win } = await abrir()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  await win.getByRole('button', { name: 'Ideas', exact: true }).first().click()
  const campo = win.getByRole('textbox', { name: 'Anotar una idea o un enlace' })
  const filas = win.locator('section[aria-label="Para revisar"] .idp-item')
  await campo.fill('https://ejemplo.com/suelto')
  await campo.press('Enter')
  await expect(filas).toHaveCount(1)
  await win.getByRole('combobox', { name: 'En qué proyecto' }).selectOption({ label: 'Beta' })
  await campo.fill('https://ejemplo.com/de-beta')
  await campo.press('Enter')
  await expect(win.locator('.idp-hecho')).toContainText('Anotado en Beta')
  await expect(filas).toHaveCount(1)
  await win.screenshot({ path: 'test-results/en3-inicio.png' })
  await win.locator('.idp-hecho').getByRole('button', { name: 'Ver' }).click()
  await expect(win.locator('[data-seccion="ideas"] section[aria-label="Para revisar"]')).toContainText(
    'La página de ejemplo.com',
  )
  // La ficha en Enlaces, abierta desde el clic derecho.
  await filas.first().getByRole('button').first().click({ button: 'right' })
  await win.getByRole('menuitem', { name: 'Ver su ficha en Enlaces' }).click()
  await expect(win.locator('section[aria-label="Enlaces"] .ficha-enlace')).toBeVisible()
})

test('con muchos enlaces por ver, Todo muestra los primeros y las ideas quedan cerca (T-308)', async () => {
  const enlaces = Array.from(
    { length: 8 },
    (_, i) => `
## T-${i + 10} — Enlace ${i}
Estado: nueva · Idea: enlace · Fecha: 2026-12-0${i + 1} · Enlace: https://ejemplo.org/n${i}
`,
  ).join('')
  await writeFile(
    join(raiz, 'Alfa', 'docs', 'trabajo.md'),
    `# Trabajo

## T-1 — Un modo foco
Estado: nueva · Idea: usuario · Fecha: 2026-12-10
${enlaces}`,
  )
  const { win } = await abrir()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  const ideas = await abrirIdeas(win)
  const grupo = ideas.locator('section[aria-label="Para revisar"]')
  await expect(grupo.locator('.idp-item')).toHaveCount(5)
  await expect(grupo.locator('.bloque-titulo .cuenta')).toHaveText('8')
  await expect(ideas.locator('section[aria-label="Ideas"]')).toContainText('Un modo foco')
  await grupo.getByRole('button', { name: 'Ver los otros 3' }).click()
  await expect(grupo.locator('.idp-item')).toHaveCount(8)
  await expect(grupo.getByRole('button', { name: /^Ver los otros/ })).toHaveCount(0)
})

test('borrar del todo desde Para revisar: No lo deja, Sí lo saca de todos lados y avisa si está en varios (T-381)', async () => {
  const { app, win } = await abrir()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  // Uno en dos proyectos: anotado en el inicio para cada uno.
  await win.getByRole('button', { name: 'Ideas', exact: true }).first().click()
  const campoInicio = win.getByRole('textbox', { name: 'Anotar una idea o un enlace' })
  for (const n of ['Alfa', 'Beta']) {
    await win.getByRole('combobox', { name: 'En qué proyecto' }).selectOption({ label: n })
    await campoInicio.fill('https://ejemplo.com/de-los-dos')
    await campoInicio.press('Enter')
    await expect(win.locator('.idp-hecho')).toContainText(`Anotado en ${n}`)
  }
  await win.locator('.idp-hecho').getByRole('button', { name: 'Ver' }).click()
  await expect(win.locator('[data-seccion="ideas"] .idp-item')).toHaveCount(1)

  await win.getByRole('button', { name: 'Cerrar Beta' }).click()
  await win.keyboard.press('Control+1')
  const ideas = await abrirIdeas(win)
  const grupo = ideas.locator('section[aria-label="Para revisar"]')
  const filas = grupo.locator('.idp-item')
  const cuenta = grupo.locator('.bloque-titulo .cuenta')
  const cuadro = win.getByRole('alertdialog', { name: '¿Borrar este enlace del todo?' })
  const no = cuadro.getByRole('button', { name: 'No', exact: true })
  const borrar = async (texto: string) => {
    await filas.filter({ hasText: texto }).locator('.idp-abrir').click({ button: 'right' })
    await expect(win.getByRole('menuitem').last()).toHaveText('Borrar del todo…')
    await win.getByRole('menuitem', { name: 'Borrar del todo…' }).click()
    await expect(no).toBeFocused()
  }
  await expect(filas).toHaveCount(2)
  await expect(cuenta).toHaveText('2')

  // No y Esc lo dejan, y el foco vuelve a la fila. Con un solo proyecto no hay aviso.
  const pizarra = filas.filter({ hasText: 'alfa/pizarra' })
  await borrar('alfa/pizarra')
  await expect(cuadro).not.toContainText('se borra para todos')
  await no.click()
  await expect(cuadro).toHaveCount(0)
  await expect(pizarra.locator('.idp-abrir')).toBeFocused()
  await borrar('alfa/pizarra')
  await win.keyboard.press('Escape')
  await expect(cuadro).toHaveCount(0)
  await expect(cuenta).toHaveText('2')

  // Si falla, se avisa y sigue ahí.
  await app.evaluate(({ ipcMain }) => {
    const de = ipcMain as unknown as { _invokeHandlers: Map<string, unknown> }
    const g = globalThis as { borrarDeVerdad?: unknown }
    g.borrarDeVerdad = de._invokeHandlers.get('enlaces:borrar')
    ipcMain.removeHandler('enlaces:borrar')
    ipcMain.handle('enlaces:borrar', () => {
      throw new Error('disco lleno')
    })
  })
  await borrar('alfa/pizarra')
  await cuadro.getByRole('button', { name: 'Sí, borrar' }).click()
  await expect(cuadro).toHaveCount(0)
  await expect(ideas.getByRole('alert')).toContainText('No se pudo borrar el enlace')
  await expect(ideas.getByRole('alert')).toContainText('disco lleno')
  await expect(ideas.getByRole('alert')).not.toContainText('invoking')
  await expect(filas).toHaveCount(2)
  // En Enlaces, igual, y Entendido lo cierra.
  await win.keyboard.press('Control+6')
  const enlaces = win.locator('section[aria-label="Enlaces"]')
  await enlaces.locator('.en-fila', { hasText: 'alfa/pizarra' }).locator('.en-abrir').click()
  await enlaces.getByTitle('Más').click()
  await win.getByRole('menuitem', { name: 'Borrar del todo…' }).click()
  await cuadro.getByRole('button', { name: 'Sí, borrar' }).click()
  await expect(enlaces.getByRole('alert')).toContainText('No se pudo borrar el enlace')
  await enlaces.getByRole('alert').getByRole('button', { name: 'Entendido' }).click()
  await expect(enlaces.getByRole('alert')).toHaveCount(0)
  await win.keyboard.press('Control+1')
  await abrirIdeas(win)
  await app.evaluate(({ ipcMain }) => {
    const de = ipcMain as unknown as { _invokeHandlers: Map<string, unknown> }
    de._invokeHandlers.set('enlaces:borrar', (globalThis as { borrarDeVerdad?: unknown }).borrarDeVerdad)
  })

  // Sí lo saca en el momento, con el foco en el campo; el de los dos avisa.
  const campo = ideas.getByRole('textbox', { name: 'Anotar una idea o un enlace' })
  await borrar('alfa/pizarra')
  await cuadro.getByRole('button', { name: 'Sí, borrar' }).click()
  await expect(pizarra).toHaveCount(0)
  await expect(cuenta).toHaveText('1')
  await expect(campo).toBeFocused()
  await borrar('ejemplo.com')
  await expect(cuadro).toContainText('Está en 2 proyectos (Alfa y Beta): se borra para todos.')
  await cuadro.getByRole('button', { name: 'Sí, borrar' }).click()
  await expect(grupo).toHaveCount(0)
  await expect(cuadro).toHaveCount(0)
  await expect(campo).toBeFocused()

  // En Enlaces queda solo el que ya estaba visto.
  await ideas.getByRole('button', { name: /^Para revisar/ }).click()
  await ideas.getByRole('button', { name: 'El enlace de Alfa en Enlaces' }).click()
  const enEnlaces = win.locator('section[aria-label="Enlaces"] .en-fila')
  await expect(enEnlaces).toHaveCount(1)
  await expect(enEnlaces).toContainText('Una guía vista')

  // En el inicio, uno sin proyecto.
  await win.getByRole('button', { name: 'Ideas', exact: true }).first().click()
  await win.getByRole('combobox', { name: 'En qué proyecto' }).selectOption({ label: 'Sin proyecto' })
  await campoInicio.fill('https://ejemplo.com/suelto')
  await campoInicio.press('Enter')
  const sueltas = win.locator('section[aria-label="Para revisar"] .idp-item')
  await expect(sueltas).toHaveCount(1)
  await sueltas.locator('.idp-abrir').click({ button: 'right' })
  await win.getByRole('menuitem', { name: 'Borrar del todo…' }).click()
  await cuadro.getByRole('button', { name: 'Sí, borrar' }).click()
  await expect(sueltas).toHaveCount(0)
  await expect(campoInicio).toBeFocused()
})
