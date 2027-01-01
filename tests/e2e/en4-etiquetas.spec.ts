// Los enlaces por ver en la tarjeta de un proyecto y Ordenar las etiquetas (EN-I4, T-317), con la app abierta, el motor
// falso y enlaces inventados ya guardados.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import type { Enlace } from '../../src/compartido/enlaces'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import { textosBajos } from '../muestras/accesible'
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

test.setTimeout(120_000)

test.beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-enc-'))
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

const archivo = () => join(raiz, '.iridium', 'Ideas', 'enlaces.json')

const enlace = (id: string, mas: Partial<Enlace> = {}): Enlace => ({
  id,
  url: `https://ejemplo.org/${id}`,
  titulo: `Enlace ${id}`,
  estado: 'por-ver',
  anotado: '2026-12-10T10:00:00',
  cambio: '2026-12-10T10:00:00',
  visto: null,
  resumen: `Lo que hace ${id}.`,
  noLeido: null,
  tipo: 'App',
  temas: ['diseño'],
  proyectos: [],
  nota: '',
  fue: null,
  porque: null,
  historia: [],
  deUsuario: [],
  propuesto: null,
  ...mas,
})

async function sembrar(enlaces: Enlace[]) {
  await mkdir(join(raiz, '.iridium', 'Ideas'), { recursive: true })
  await writeFile(
    archivo(),
    JSON.stringify({
      version: 1,
      vocabulario: { tipos: ['App'], temas: ['diseño'] },
      mudanza: {
        plugin: '2026-12-01',
        ideas: [],
        avisoVisto: true,
        etiquetas: {},
        cuentas: { plugin: 0, ideas: 0 },
      },
      enlaces,
    }),
  )
}

const alfa = [{ carpeta: 'Alfa', nombre: 'Alfa' }]
const guardado = async () => JSON.parse(await readFile(archivo(), 'utf8')) as { enlaces: Enlace[] }

test('la tarjeta dice cuántos por ver, lleva a Enlaces y baja al verlos (EN-16)', async () => {
  await sembrar([
    enlace('a', { proyectos: alfa }),
    enlace('b', { proyectos: alfa }),
    enlace('c', { proyectos: alfa, estado: 'visto' }),
    enlace('d'),
  ])
  const { win } = await abrir()
  const tarjeta = win.locator('.tarjeta', { hasText: 'Alfa' })
  const linea = tarjeta.locator('.enlaces-t')
  await expect(linea).toHaveText('2 enlaces por ver', { timeout: 30_000 })
  await expect(win.locator('.tarjeta', { hasText: 'Beta' }).locator('.enlaces-t')).toHaveCount(0)
  await expect(tarjeta).toHaveAttribute('aria-label', /2 enlaces por ver/)
  expect((await textosBajos(win.locator('.grilla'))).bajos).toEqual([])
  await win.screenshot({ path: 'test-results/en4-tarjeta.png' })

  await linea.click()
  const s = win.locator('section[aria-label="Enlaces"]')
  await expect(s.locator('.en-fila')).toHaveCount(2)
  await expect(s.getByRole('combobox', { name: 'De qué proyecto' })).toHaveValue('Alfa')
  await s.locator('.en-fila[data-id="a"] .en-abrir').click()
  await s.getByRole('button', { name: 'Abrir', exact: true }).click()

  await win.keyboard.press('Control+1')
  await expect(linea).toHaveText('1 enlace por ver')
  await tarjeta.focus()
  await win.keyboard.press('Shift+F10')
  await win.getByRole('menuitem', { name: 'Ver el enlace por ver' }).click()
  await expect(s.locator('.en-fila')).toHaveCount(1)
})

test('renombrar y juntar etiquetas: en todos los enlaces, con el aviso antes y con el teclado (EN-15)', async () => {
  await sembrar([
    enlace('a', { temas: ['ui', 'diseño'] }),
    enlace('b', { temas: ['ui'], estado: 'descartado' }),
    enlace('c', { temas: ['juegos'] }),
  ])
  const { win } = await abrir()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  await win.keyboard.press('Control+6')
  const s = win.locator('section[aria-label="Enlaces"]')
  const filtro = s.getByRole('combobox', { name: 'Con qué etiqueta' })
  await filtro.selectOption('tema:ui')
  const boton = s.getByRole('button', { name: 'Ordenar las etiquetas' })
  await boton.click()
  const v = win.getByRole('dialog', { name: 'Ordenar las etiquetas' })
  const fila = (n: string) => v.locator(`[data-etiqueta="tema:${n}"]`)
  await expect(fila('ui')).toContainText('2 enlaces')
  await win.screenshot({ path: 'test-results/en4-ordenar.png' })

  // Vacío o igual no se puede; Esc cancela sin cerrar.
  await v.getByRole('button', { name: 'Renombrar ui' }).click()
  const campo = v.getByRole('textbox', { name: 'El nombre nuevo de ui' })
  await expect(campo).toBeFocused()
  const confirmar = v.getByRole('button', { name: 'Renombrar', exact: true })
  await expect(confirmar).toBeDisabled()
  await campo.fill('  ')
  await expect(confirmar).toBeDisabled()
  await win.keyboard.press('Escape')
  await expect(campo).toHaveCount(0)
  await expect(v.getByRole('button', { name: 'Renombrar ui' })).toBeFocused()

  // Renombrar: el filtro sigue en ella.
  await win.keyboard.press('Enter')
  await campo.fill('interfaz')
  await win.keyboard.press('Enter')
  await expect(v.locator('.en-ordenar-pie')).toContainText('«ui» ahora es «interfaz» (2 enlaces).')
  await expect(v.getByRole('button', { name: 'Renombrar interfaz' })).toBeFocused()
  await expect(filtro).toHaveValue('tema:interfaz')

  // Juntar, escribiéndola sin la tilde: avisa antes.
  await win.keyboard.press('Enter')
  await v.getByRole('textbox').fill('DISEÑO')
  await expect(v.locator('.en-que-pasa')).toContainText('Sus 2 enlaces pasan a «diseño»')
  await win.screenshot({ path: 'test-results/en4-juntar.png' })
  expect((await textosBajos(v)).bajos).toEqual([])
  await v.getByRole('button', { name: 'Juntar', exact: true }).click()
  await expect(fila('interfaz')).toHaveCount(0)
  await expect(fila('diseño')).toContainText('2 enlaces')

  // Con el selector, la misma línea.
  await v.getByRole('combobox', { name: 'Juntar juegos con otra' }).selectOption('diseño')
  await expect(v.locator('.en-que-pasa')).toContainText('Su enlace pasa a «diseño»')
  await win.keyboard.press('Escape')
  await expect(fila('juegos')).toBeVisible()
  await win.keyboard.press('Escape')
  await expect(v).toHaveCount(0)
  await expect(boton).toBeFocused()

  await expect
    .poll(async () => (await guardado()).enlaces.map((e) => e.temas.join()))
    .toEqual(['diseño', 'diseño', 'juegos'])
})

test('cuarenta etiquetas largas: la ventana entra también angosta y su lista se desplaza', async () => {
  await sembrar(
    Array.from({ length: 40 }, (_, n) =>
      enlace(`n${n}`, { temas: [`${n}${'t'.repeat(58)}`], tipo: 'T'.repeat(60) }),
    ),
  )
  const { win } = await abrir()
  await win.setViewportSize({ width: 1024, height: 700 })
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  await win.keyboard.press('Control+6')
  await win.getByRole('button', { name: 'Ordenar las etiquetas' }).click()
  const v = win.getByRole('dialog')
  const caja = await v.boundingBox()
  expect(caja && caja.y >= 0 && caja.y + caja.height <= 700).toBe(true)
  const l = v.locator('.en-ordenar-lista')
  expect(await l.evaluate((e) => [e.scrollHeight > e.clientHeight, e.scrollWidth - e.clientWidth])).toEqual([
    true,
    0,
  ])
  await v.getByRole('button', { name: /^Renombrar 0t/ }).click()
  await v.getByRole('textbox').fill(`1${'t'.repeat(58)}`)
  await expect(v.locator('.en-que-pasa')).toContainText('Ya existe')
  expect(await l.evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0)
  await win.screenshot({ path: 'test-results/en4-angosta.png' })

  // En la última, el aviso aparece debajo del borde: la lista se corre sola, escribiendo o con Juntar con…
  const seVe = () =>
    v.locator('.en-que-pasa').evaluate((e) => {
      const caja = e.closest('.en-ordenar-lista')?.getBoundingClientRect()
      const r = e.getBoundingClientRect()
      return r.height > 0 && !!caja && r.top >= caja.top - 1 && r.bottom <= caja.bottom + 1
    })
  await win.keyboard.press('Escape')
  const ultima = v.locator('.en-etiqueta').last()
  await ultima.getByRole('button').click()
  await v.getByRole('textbox').fill(`1${'t'.repeat(58)}`)
  await expect.poll(seVe).toBe(true)
  await win.keyboard.press('Escape')
  await ultima.getByRole('combobox').selectOption({ index: 1 })
  await expect.poll(seVe).toBe(true)
})
