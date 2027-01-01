// PA-I16 con la app abierta y el motor falso (En paralelo, parte 7; T-339, D-414): Trabaja por encargos se prende y se
// saca desde el menú de la tarjeta; el avance solo se apaga y vuelve como estaba; y con él prendido, la IA del proyecto
// deja dos encargos que preparan a la vez y entran de a uno. Las herramientas se usan por el conector, como la IA.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import type { ApiIridium } from '../../src/compartido/puente'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import { alCerrar } from '../ayuda-cierre'

let raiz: string
let datos: string
let abiertas: ElectronApplication[] = []

const ficha = JSON.stringify({
  version: 1,
  descripcion: 'Un proyecto',
  estado: 'en-desarrollo',
  etiquetas: [],
  icono: null,
  archivado: false,
  reemplazadoPor: null,
})
const ESTADO = `# Estado del proyecto

## Hito actual
10 — Operación — en curso

## Módulos
| Frente | Tipo | Paso | Estado |
|---|---|---|---|
| Armas (\`modulos/armas/estado.md\`) | sección | 7. Construcción | en curso |
| Mapa (\`modulos/mapa/estado.md\`) | sección | 7. Construcción | en curso |

## Preguntas abiertas
(ninguna)

## Próximo paso
Seguir.
`
const frente = (n: string) =>
  `# Estado del módulo: ${n}\n\n## Ruta\n- [ ] Lo que sigue de ${n} (chico, sola)\n`
const git = (en: string, ...args: string[]) =>
  execFileSync('git', args, { cwd: en, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()

async function abrir(pasoMs = '2000'): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_FALSO_PERIODO: 'cerrado',
    // Las IA de mentira siguen trabajando mientras la prueba usa sus herramientas.
    IRIDIUM_FALSO_PASO_MS: pasoMs,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abiertas.push(app)
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  return { app, win }
}

const leerJson = async (archivo: string) => JSON.parse(await readFile(join(datos, archivo), 'utf8'))

/** Le habla al conector como la IA de esa carpeta. */
async function conector(app: ElectronApplication, carpeta: string, method: string, params: object) {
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
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  })
  return ((await r.json()) as { result: unknown }).result
}
async function usar(app: ElectronApplication, carpeta: string, name: string, args: object = {}) {
  const r = (await conector(app, carpeta, 'tools/call', { name, arguments: args })) as {
    content: { text: string }[]
  } | null
  return r?.content[0]?.text ?? ''
}
const herramientas = async (app: ElectronApplication, carpeta: string) =>
  ((await conector(app, carpeta, 'tools/list', {})) as { tools: { name: string }[] }).tools.map((t) => t.name)

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  for (const nombre of ['Alfa', 'Beta']) {
    const archivos: Record<string, string> = {
      '.proyecto.json': ficha,
      'docs/README.md': '# Docs\n\n**Framework:** 2099-01-01\n',
      'docs/estado.md': ESTADO,
      'docs/trabajo.md': '# Trabajo\n',
      'docs/10-operacion.md': '# Operación\n',
      'docs/modulos/armas/estado.md': frente('Armas'),
      'docs/modulos/mapa/estado.md': frente('Mapa'),
    }
    for (const [ruta, texto] of Object.entries(archivos)) {
      await mkdir(join(raiz, nombre, ruta, '..'), { recursive: true })
      await writeFile(join(raiz, nombre, ruta), texto)
    }
  }
  const alfa = join(raiz, 'Alfa')
  git(alfa, 'init', '-b', 'dev')
  git(alfa, 'config', 'user.email', 'prueba@ejemplo.com')
  git(alfa, 'config', 'user.name', 'Prueba')
  git(alfa, 'add', '-A')
  git(alfa, 'commit', '-m', 'primero')
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await Promise.all(abiertas.map((a) => a.close().catch(() => {})))
  abiertas = []
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

const menu = async (win: Page, nombre: string) => {
  await win.locator('.tarjeta', { hasText: nombre }).click({ button: 'right' })
  return win.getByRole('menuitemcheckbox', { name: 'Trabaja por encargos (en prueba)' })
}

test('Trabaja por encargos se prende y se saca desde la tarjeta, y el avance solo vuelve como estaba', async () => {
  const { app, win } = await abrir()
  const [alfa, beta] = [join(raiz, 'Alfa'), join(raiz, 'Beta')]
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  // Apagado de entrada, y las herramientas no aparecen.
  expect(await herramientas(app, alfa)).not.toContain('encargo')
  // Sin git no se puede, y dice por qué.
  await (await menu(win, 'Beta')).click()
  await expect(win.getByText(/Hace falta git con al menos un commit/)).toBeVisible()

  const item = await menu(win, 'Alfa')
  await expect(item).toHaveAttribute('aria-checked', 'false')
  await win.screenshot({ path: 'test-results/pa16-menu.png' })
  await item.click()
  await expect(win.getByText(/Alfa trabaja por encargos/)).toBeVisible()
  await win.screenshot({ path: 'test-results/pa16-prendido.png' })
  await expect
    .poll(async () => (await leerJson('config.json')).porEncargos)
    .toEqual([{ ruta: alfa, avance: true }])
  expect((await leerJson('config.json')).avanceApagado.proyectos).toEqual([alfa])
  expect(await herramientas(app, alfa)).toContain('encargo')
  expect(await herramientas(app, beta)).not.toContain('encargo')

  // En Ajustes › Este proyecto, el avance solo dice por qué está apagado.
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win.keyboard.press('Control+,')
  const dialogo = win.getByRole('dialog')
  await dialogo.getByRole('button', { name: 'Este proyecto', exact: true }).click()
  await expect(dialogo.getByRole('switch', { name: 'Avance solo' })).toBeDisabled()
  await expect(dialogo).toContainText('Este proyecto trabaja por encargos')
  await win.screenshot({ path: 'test-results/pa16-ajustes.png' })
  await win.keyboard.press('Escape')
  await win.keyboard.press('Control+1')

  const otra = await menu(win, 'Alfa')
  await expect(otra).toHaveAttribute('aria-checked', 'true')
  await otra.click()
  await expect(win.getByText(/ya no trabaja por encargos/)).toBeVisible()
  await expect.poll(async () => (await leerJson('config.json')).porEncargos).toEqual([])
  expect((await leerJson('config.json')).avanceApagado.proyectos).toEqual([])
  expect(await herramientas(app, alfa)).not.toContain('encargo')
})

test('con la IA trabajando se puede tocar igual: espera, otro clic lo cancela y se prende solo al terminar', async () => {
  test.setTimeout(120_000)
  const { win } = await abrir()
  const alfa = join(raiz, 'Alfa')
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  const campo = win.getByRole('textbox', { name: 'Mensaje para la IA' })
  await campo.fill('Hola')
  await campo.press('Enter')
  // A qué hora lo mandaste, debajo del mensaje (R-227).
  await expect(win.locator('.turno.usuario .hora-mensaje')).toHaveText(/^\d{2}:\d{2}$/)
  await win.locator('.turno.usuario').first().screenshot({ path: 'test-results/r227-hora.png' })
  await win.keyboard.press('Control+1')
  await (await menu(win, 'Alfa')).click()
  await expect(win.getByText(/Se prende solo cuando termine lo que está en marcha/)).toBeVisible()
  const enEspera = async () => (await leerJson('config.json')).encargosEnEspera
  await expect.poll(enEspera).toEqual([{ ruta: alfa, prender: true }])
  expect((await leerJson('config.json')).porEncargos ?? []).toEqual([])
  const item = await menu(win, 'Alfa')
  await expect(item).toContainText('se prende al terminar')
  await win.screenshot({ path: 'test-results/pa18-en-espera.png' })
  await item.click()
  await expect.poll(enEspera).toEqual([])
  await (await menu(win, 'Alfa')).click()
  await expect
    .poll(async () => (await leerJson('config.json')).porEncargos, { timeout: 60_000 })
    .toEqual([{ ruta: alfa, avance: true }])
  expect(await enEspera()).toEqual([])
  // El aviso de que esperaba no queda a la vista cuando ya se prendió.
  await expect(win.getByText(/Se prende solo cuando termine/)).toHaveCount(0)
  await expect(await menu(win, 'Alfa')).toHaveAttribute('aria-checked', 'true')
})

test('dos frentes preparan a la vez y entran de a uno; con encargos sin terminar se saca solo al final', async () => {
  test.setTimeout(150_000)
  const { app, win } = await abrir()
  const alfa = join(raiz, 'Alfa')
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  await (await menu(win, 'Alfa')).click()
  await expect(win.getByText(/Alfa trabaja por encargos/)).toBeVisible()
  for (const f of ['armas', 'mapa'])
    expect(
      await usar(app, alfa, 'encargo', {
        frente: f,
        titulo: `Lo de ${f}`,
        lograr: 'Que ande',
        comprobar: 'Abrirlo',
        cambia: [`src/${f}`],
        tamano: 'chico',
      }),
    ).toContain('Quedó E-')
  const encargos = async () =>
    (await leerJson('encargos.json')).encargos as { estado: string; copia: string }[]
  await expect
    .poll(async () => (await encargos()).map((e) => e.estado), { timeout: 40_000 })
    .toEqual(['trabajando', 'trabajando'])
  const [c1, c2] = (await encargos()).map((e) => e.copia) as [string, string]
  expect(await herramientas(app, c1)).toContain('encargo_cerrar')
  for (const [c, f] of [
    [c1, 'armas'],
    [c2, 'mapa'],
  ] as const) {
    await mkdir(join(c, 'src', f), { recursive: true })
    await writeFile(join(c, 'src', f, 'nuevo.txt'), f)
    git(c, 'add', '-A')
    git(c, 'commit', '-m', f)
  }
  expect(await usar(app, c1, 'turno', { accion: 'pedir' })).toContain('Tienes la carpeta')
  expect(await usar(app, c2, 'turno', { accion: 'pedir' })).toContain('Todavía no')
  expect(existsSync(join(alfa, 'src/armas/nuevo.txt'))).toBe(true)
  expect(existsSync(join(alfa, 'src/mapa/nuevo.txt'))).toBe(false)
  await win.screenshot({ path: 'test-results/pa16-trabajando.png' })

  await (await menu(win, 'Alfa')).click()
  await expect(win.getByText(/Se apaga solo cuando .*Quedan 2 encargos sin terminar/)).toBeVisible()

  expect(await usar(app, c1, 'turno', { accion: 'soltar' })).toContain('Soltaste la carpeta')
  // Al segundo le llega lo del primero a su copia, para probarlo junto, y recién después entra (D-415).
  await expect.poll(() => existsSync(join(c2, 'src/armas/nuevo.txt')), { timeout: 60_000 }).toBe(true)
  expect(existsSync(join(alfa, 'src/mapa/nuevo.txt'))).toBe(false)
  await expect
    .poll(() => usar(app, c2, 'turno', { accion: 'pedir' }), { timeout: 60_000 })
    .toContain('Tienes la carpeta')
  expect(existsSync(join(alfa, 'src/mapa/nuevo.txt'))).toBe(true)
  expect(await usar(app, c2, 'turno', { accion: 'soltar' })).toContain('Soltaste la carpeta')
  for (const c of [c1, c2])
    expect(await usar(app, c, 'encargo_cerrar', alCerrar('Listo'))).toContain('Encargo cerrado')
  await expect.poll(() => existsSync(c1) || existsSync(c2), { timeout: 60_000 }).toBe(false)
  await expect.poll(async () => (await leerJson('config.json')).porEncargos, { timeout: 60_000 }).toEqual([])
  expect((await leerJson('config.json')).avanceApagado.proyectos).toEqual([])
  // Cerradas sus copias, sus pestañas quedan en el chat para leer lo que hicieron (T-354, D-420).
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  const pestanas = win.getByRole('tablist', { name: 'Con quién hablas' })
  for (const f of ['Armas', 'Mapa'])
    await expect(pestanas.getByRole('tab', { name: `${f}, sin leer` })).toBeVisible({ timeout: 20_000 })
})

test('el programa de un encargo se ve en la pestaña y en la tarjeta aunque su IA ya haya terminado (T-348)', async () => {
  test.setTimeout(120_000)
  const { app, win } = await abrir('50')
  const alfa = join(raiz, 'Alfa')
  const tarjeta = win.locator('.tarjeta', { hasText: 'Alfa' })
  await expect(tarjeta).toBeVisible({ timeout: 30_000 })
  await (await menu(win, 'Alfa')).click()
  await expect(win.getByText(/Alfa trabaja por encargos/)).toBeVisible()
  await usar(app, alfa, 'encargo', {
    frente: 'armas',
    titulo: 'Lo de armas',
    lograr: 'Que ande',
    comprobar: 'Abrirlo',
    cambia: ['src/armas'],
    tamano: 'chico',
  })
  type Guardado = { encargos: { copia?: string }[]; programas: { termino?: number }[] }
  const guardado = async () => (await leerJson('encargos.json')) as Guardado
  await expect.poll(async () => (await guardado()).encargos[0]?.copia, { timeout: 40_000 }).toBeTruthy()
  const copia = (await guardado()).encargos[0]?.copia as string
  // La herramienta espera un rato al programa: no se la espera acá.
  const corre = usar(app, copia, 'correr', { orden: 'ping -n 45 127.0.0.1', con: 'pruebas' }).catch(() => '')
  await expect.poll(async () => (await guardado()).programas.length, { timeout: 20_000 }).toBe(1)
  // La IA de mentira termina su turno; el programa sigue.
  const trabajan = () =>
    win.evaluate(async () => {
      const { iridium } = window as unknown as { iridium: ApiIridium }
      return (await iridium.programasEncargos()).map((p) => p.titulo)
    })
  await expect.poll(trabajan).toEqual(['Lo de armas'])
  await win.waitForTimeout(12_000)
  expect((await guardado()).programas[0]?.termino).toBeUndefined()
  await expect(win.locator('.proy', { hasText: 'Alfa' })).toContainText('Esperando')
  await expect(tarjeta).toContainText('Esperando · ping -n 45 127.0.0.1')
  await win.screenshot({ path: 'test-results/t348-programa.png' })
  await corre
  await expect.poll(trabajan, { timeout: 60_000 }).toEqual([])
  // Su IA retoma al terminar el programa: sin esto, la app pregunta antes de cerrarse.
  await win
    .evaluate(() => void (window as unknown as { iridium: ApiIridium }).iridium.cerrarIgual())
    .catch(() => {})
})

test('«Cerrar cuando termine» cierra también si lo último en terminar es el programa de un encargo (T-186)', async () => {
  test.setTimeout(120_000)
  const { app, win } = await abrir('50')
  const alfa = join(raiz, 'Alfa')
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  await (await menu(win, 'Alfa')).click()
  await expect(win.getByText(/Alfa trabaja por encargos/)).toBeVisible()
  await usar(app, alfa, 'encargo', {
    frente: 'armas',
    titulo: 'Lo de armas',
    lograr: 'Que ande',
    comprobar: 'Abrirlo',
    cambia: ['src/armas'],
    tamano: 'chico',
  })
  type Guardado = { encargos: { copia?: string }[]; programas: { termino?: number }[] }
  const guardado = async () => (await leerJson('encargos.json')) as Guardado
  await expect.poll(async () => (await guardado()).encargos[0]?.copia, { timeout: 40_000 }).toBeTruthy()
  const copia = (await guardado()).encargos[0]?.copia as string
  void usar(app, copia, 'correr', { orden: 'ping -n 25 127.0.0.1', con: 'pruebas' }).catch(() => '')
  await expect.poll(async () => (await guardado()).programas.length, { timeout: 20_000 }).toBe(1)
  // La IA de mentira ya terminó su turno: solo queda el programa.
  await win.waitForTimeout(6_000)
  const cerrada = app.waitForEvent('close', { timeout: 70_000 })
  await win.evaluate(() => (window as unknown as { iridium: ApiIridium }).iridium.ponerCerrarAlTerminar(true))
  const estado = () =>
    win.evaluate(() => (window as unknown as { iridium: ApiIridium }).iridium.cerrarAlTerminar())
  expect(await estado()).toMatchObject({ armado: true, apagaEn: null, esperando: 1 })
  await cerrada
  expect((await guardado()).programas[0]?.termino).toBeDefined()
})
