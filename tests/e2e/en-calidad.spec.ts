// Calidad del frente Enlaces (paso 8) con la app abierta, el motor falso y enlaces inventados ya guardados: muchos con
// textos al máximo y la ventana angosta, el contraste, cuánto tarda; el teclado y el foco; el historial, los filtros y
// un repetido con algo buscado; el resumen que nombra otro enlace, Resumir de nuevo, un proyecto que ya no está y un
// archivo que no se puede guardar.
import { chmod, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import type { Enlace } from '../../src/compartido/enlaces'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import { seSalen, textosBajos } from '../muestras/accesible'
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

async function entrar() {
  const { app, win } = await abrir()
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  const antes = Date.now()
  await win.keyboard.press('Control+6')
  const s = win.locator('section[aria-label="Enlaces"]')
  await expect(s.locator('.en-fila').first()).toBeVisible()
  return {
    app,
    win,
    s,
    tardo: Date.now() - antes,
    fila: (id: string) => s.locator(`.en-fila[data-id="${id}"]`),
    abrirFila: (id: string) => s.locator(`.en-fila[data-id="${id}"] .en-abrir`),
    filtro: (n: RegExp) =>
      s.getByRole('group', { name: 'Filtrar por estado' }).getByRole('button', { name: n }),
    copiar: (t: string) =>
      app.evaluate((_e, x) => {
        ;(globalThis as { portapapeles?: string }).portapapeles = x
      }, t),
  }
}

test('mil enlaces con textos al máximo: entra en el ancho, también angosta, se lee bien y abre rápido', async () => {
  const palabra = 'larguísimo '.repeat(27).trim()
  await sembrar(
    Array.from({ length: 1000 }, (_, n) =>
      enlace(`n${n}`, {
        url: `https://ejemplo.org/${'x'.repeat(300)}/${n}`,
        titulo: n === 999 ? 't'.repeat(300) : n % 3 ? palabra : null,
        tipo: n === 999 ? 'T'.repeat(60) : 'App',
        historia:
          n === 999 ? [{ cuando: '2026-12-10T10:00:00', estado: 'en-uso', porque: 'p'.repeat(300) }] : [],
        anotado: new Date(Date.UTC(2026, 0, 1) + n * 3_600_000).toISOString().slice(0, 19),
        resumen: n % 2 ? 'r'.repeat(1500) : null,
        temas: Array.from({ length: 16 }, (_x, t) => `tema número ${t} de esos largos`),
        proyectos: ['Alfa', 'Beta', 'Se fue'].map((c) => ({
          carpeta: c,
          nombre: c,
          detalle: 'd'.repeat(120),
        })),
        nota: 'n'.repeat(4000),
      }),
    ),
  )
  const { win, s, tardo, abrirFila } = await entrar()
  expect(await seSalen(s)).toEqual([])
  const antes = Date.now()
  await abrirFila('n999').click()
  await expect(s.locator('.ficha-enlace')).toBeVisible()
  const ficha = Date.now() - antes
  const busco = Date.now()
  await s.getByRole('searchbox').fill('/998')
  await expect(s.locator('.en-fila')).toHaveCount(1)
  console.log(`mil enlaces: la lista ${tardo} ms, la ficha ${ficha} ms, buscar ${Date.now() - busco} ms`)
  expect(tardo).toBeLessThan(3000)
  await s.getByRole('searchbox').fill('')
  await expect(s.locator('.en-fila')).toHaveCount(1000)
  expect(await seSalen(s)).toEqual([])
  // En el tope de temas no se puede sumar otro: guardarlo fallaba en silencio.
  await expect(s.getByTitle('Un enlace lleva hasta 16 temas')).toBeDisabled()
  await win.setViewportSize({ width: 1024, height: 700 })
  expect(await seSalen(s)).toEqual([])
  // Ni un texto sin espacios (el resumen) hace correr la lista de costado.
  expect(await s.locator('.en-cuerpo').evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0)
  await win.screenshot({ path: 'test-results/enc-mil-angosta.png' })
})

test('el aviso de uno que vuelve, lo buscado y el cuadro de borrar no se salen, con textos sin espacios', async () => {
  const largo = { estado: 'descartado' as const, titulo: 't'.repeat(300), porque: 'p'.repeat(300) }
  await sembrar([enlace('a', { titulo: 't'.repeat(300) }), enlace('b', largo)])
  const { win, s, copiar, abrirFila } = await entrar()
  await win.setViewportSize({ width: 1024, height: 700 })
  await win.waitForTimeout(1200)
  await copiar('https://ejemplo.org/b')
  await expect(s.getByText('Ya lo tuviste')).toBeVisible({ timeout: 5000 })
  expect(await s.locator('.en-cuerpo').evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0)

  const campo = s.getByRole('searchbox', { name: 'Buscar o anotar un enlace' })
  await campo.fill('z'.repeat(300))
  await expect(s.locator('.en-nada')).toBeVisible()
  expect(await s.locator('.en-nada').evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0)
  expect(await s.locator('.en-cuerpo').evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0)

  await campo.fill('')
  await abrirFila('a').click()
  await s.getByRole('button', { name: 'Más' }).click()
  await win.getByRole('menuitem', { name: 'Borrar del todo…' }).click()
  const cuadro = win.getByRole('alertdialog')
  await expect(cuadro).toBeVisible()
  expect(await cuadro.locator('p').evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0)
  await win.screenshot({ path: 'test-results/enc-borrar-largo.png' })
})

test('el contraste de la lista, la ficha y el historial', async () => {
  await sembrar([
    enlace('a', { proyectos: [{ carpeta: 'Alfa', nombre: 'Alfa', detalle: 'Diseño' }], nota: 'mirar' }),
    enlace('b', { resumen: null, titulo: null }),
    enlace('c', { estado: 'descartado', porque: 'pide cuenta' }),
    enlace('d', { proyectos: [{ carpeta: 'Se fue', nombre: 'Se fue' }] }),
  ])
  const { win, s, abrirFila, filtro } = await entrar()
  for (const id of ['a', 'b', 'd']) {
    await abrirFila(id).click()
    const r = await textosBajos(s)
    expect(r.medidos).toBeGreaterThan(20)
    expect(r.bajos).toEqual([])
  }
  await expect(s.locator('.ya-no-esta')).toContainText('ya no está')
  await win.screenshot({ path: 'test-results/enc-ficha.png' })
  await filtro(/Historial/).click()
  await abrirFila('c').click()
  expect((await textosBajos(s)).bajos).toEqual([])
})

test('con el teclado: Esc cierra la ficha desde sus campos y el foco no queda en el aire', async () => {
  await sembrar([enlace('a'), enlace('b', { anotado: '2026-12-09T10:00:00' })])
  const { win, s, abrirFila, fila } = await entrar()
  const ficha = s.locator('.ficha-enlace')
  await abrirFila('a').focus()
  await win.keyboard.press('Enter')
  await expect(ficha).toBeVisible()

  // Desde la nota: guarda lo escrito, cierra y vuelve a la fila.
  await s.getByRole('textbox', { name: 'Tu nota' }).fill('algo')
  await win.keyboard.press('Escape')
  await expect(ficha).toHaveCount(0)
  await expect(abrirFila('a')).toBeFocused()
  await win.keyboard.press('Enter')
  await expect(s.getByRole('textbox', { name: 'Tu nota' })).toHaveValue('algo')

  // Esc en el campo de un tema nuevo cierra el menú y no la ficha.
  const masTema = s.getByTitle('Sumar un tema')
  await masTema.click()
  await win.getByRole('textbox', { name: 'Un tema nuevo' }).focus()
  await win.keyboard.press('Escape')
  await expect(win.getByRole('menu')).toHaveCount(0)
  await expect(ficha).toBeVisible()
  await expect(masTema).toBeFocused()

  // Sacar un tema deja el foco en + Tema.
  await s.getByRole('button', { name: 'Sacar diseño' }).press('Enter')
  await expect(s.getByRole('button', { name: 'Sacar diseño' })).toHaveCount(0)
  await expect(masTema).toBeFocused()

  // El detalle de un proyecto: Esc lo deja como estaba, sin cerrar la ficha.
  const masProyecto = s.getByTitle('Sumar a un proyecto')
  await masProyecto.click()
  await win.getByRole('menuitem', { name: 'Beta' }).click()
  await s.getByRole('textbox', { name: 'Detalle de Beta' }).fill('no va')
  await win.keyboard.press('Escape')
  await expect(ficha).toBeVisible()
  await expect(masProyecto).toBeFocused()
  await expect(s.locator('.ficha', { hasText: 'Beta' })).not.toContainText('no va')

  // Descartar…: Esc cancela y vuelve a su botón; confirmar vuelve a la fila.
  const descartar = s.getByRole('button', { name: 'Descartar…' })
  await descartar.press('Enter')
  await win.keyboard.press('Escape')
  await expect(ficha).toBeVisible()
  await expect(descartar).toBeFocused()
  // También desde sus botones.
  await descartar.press('Enter')
  await s.getByRole('button', { name: 'Cancelar' }).focus()
  await win.keyboard.press('Escape')
  await expect(s.getByRole('button', { name: 'Cancelar' })).toHaveCount(0)
  await expect(ficha).toBeVisible()
  // Con el menú abierto y el foco afuera, Esc cierra solo el menú.
  await masTema.click()
  await win.evaluate(() => (document.activeElement as HTMLElement).blur())
  await win.keyboard.press('Escape')
  await expect(win.getByRole('menu')).toHaveCount(0)
  await expect(ficha).toBeVisible()
  // El foco se ve también en Tipo.
  const tipo = s.getByRole('combobox', { name: 'Tipo', exact: true })
  const borde = () => tipo.evaluate((e) => getComputedStyle(e).borderColor)
  const sinFoco = await borde()
  await tipo.focus()
  await expect.poll(borde).not.toBe(sinFoco)

  await descartar.press('Enter')
  await win.keyboard.type('pide cuenta')
  await win.keyboard.press('Enter')
  await expect(fila('a')).toContainText('Descartado')
  await expect(abrirFila('a')).toBeFocused()

  // Borrar del todo: Tab no sale del cuadro; No vuelve a donde estaba, Sí va al campo.
  await abrirFila('b').click()
  const borrar = async () => {
    await s.getByTitle('Más').click()
    await win.getByRole('menuitem', { name: 'Borrar del todo…' }).click()
  }
  await borrar()
  const no = win.getByRole('button', { name: 'No', exact: true })
  await expect(no).toBeFocused()
  await win.keyboard.press('Tab')
  await win.keyboard.press('Tab')
  await expect(no).toBeFocused()
  await win.keyboard.press('Escape')
  await expect(s.getByTitle('Más')).toBeFocused()
  await expect(ficha).toBeVisible()
  await borrar()
  await win.getByRole('button', { name: 'Sí, borrar' }).click()
  await expect(fila('b')).toHaveCount(0)
  await expect(s.getByRole('searchbox')).toBeFocused()
})

test('el historial no cambia de fecha con una nota, un filtro que ya no existe no esconde la lista y un repetido se ve', async () => {
  await sembrar([
    enlace('viejo', {
      estado: 'descartado',
      porque: 'pide cuenta',
      cambio: '2026-11-03T10:00:00',
      historia: [{ cuando: '2026-11-03T10:00:00', estado: 'descartado', porque: 'pide cuenta' }],
    }),
    enlace('a', { temas: ['único'] }),
    enlace('b'),
  ])
  const { win, s, abrirFila, fila, filtro, copiar } = await entrar()
  await filtro(/Historial/).click()
  await abrirFila('viejo').click()
  await s.getByRole('textbox', { name: 'Tu nota' }).fill('una nota de hoy')
  await expect
    .poll(
      async () =>
        JSON.parse(await readFile(archivo(), 'utf8')).enlaces.find((e: Enlace) => e.id === 'viejo').nota,
    )
    .toBe('una nota de hoy')
  await win.keyboard.press('Escape')
  await expect(s.locator('.en-grupo h2')).toContainText('Noviembre')
  await expect(fila('viejo').locator('.meta')).toContainText('3 nov')

  // Sacar el último enlace con ese tema: el filtro deja de contar en vez de vaciar la lista.
  await filtro(/Por ver/).click()
  const etiqueta = s.getByRole('combobox', { name: 'Con qué etiqueta' })
  await etiqueta.selectOption('tema:único')
  await expect(s.locator('.en-fila')).toHaveCount(1)
  await abrirFila('a').click()
  await s.getByRole('button', { name: 'Sacar único' }).click()
  await expect(s.locator('.en-fila')).toHaveCount(2)
  await expect(etiqueta).toHaveValue('')

  // Copiar uno que ya estaba, con otra cosa buscada: se deja de buscar y se ve.
  await s.getByRole('searchbox').fill('Enlace a')
  await expect(fila('b')).toHaveCount(0)
  await win.waitForTimeout(1200)
  await copiar('https://ejemplo.org/b')
  await expect(fila('b')).toContainText('Ya estaba', { timeout: 5000 })
  await expect(s.getByRole('searchbox')).toHaveValue('')

  // También mirando el Historial.
  await filtro(/Historial/).click()
  await copiar('https://ejemplo.org/a')
  await expect(fila('a')).toContainText('Ya estaba', { timeout: 5000 })
  await filtro(/Por ver/).click()

  // Pegar uno nuevo con un proyecto elegido: se ve.
  await s.getByRole('combobox', { name: 'De qué proyecto' }).selectOption({ label: 'Alfa' })
  await s.getByRole('searchbox').fill('https://nuevo.org/x')
  await s.getByRole('searchbox').press('Enter')
  await expect(s.locator('.en-fila', { hasText: /nuevo\.org/ })).toBeVisible()
})

test('el resumen lleva a otro enlace guardado, Resumir de nuevo queda citado y lo que no se pudo guardar se dice', async () => {
  await sembrar([
    enlace('a', { resumen: 'Parecido a https://www.ejemplo.org/b/, pero más chico. Ver https://otro.org.' }),
    enlace('b', { estado: 'descartado', porque: 'pide cuenta' }),
  ])
  const { win, s, abrirFila, fila } = await entrar()
  await abrirFila('a').click()
  const resumen = s.locator('.ficha-enlace .en-resumen')
  await expect(resumen).toHaveText('Parecido a Enlace b, pero más chico. Ver https://otro.org.')
  // La etiqueta va dentro del renglón, no lo corta.
  const alto = await resumen.evaluate((e) => e.getBoundingClientRect().height)
  expect(alto).toBeLessThan(40)
  await win.screenshot({ path: 'test-results/enc-resumen.png' })

  await s.getByTitle('Más').click()
  await win.getByRole('menuitem', { name: 'Resumir de nuevo' }).click()
  await expect(win.getByLabel('Chat general')).toContainText('Resumir Enlace a')

  await resumen.getByRole('button', { name: 'Enlace b' }).click()
  await expect(fila('b')).toHaveClass(/abierta/)
  await expect(resumen).toHaveText('Lo que hace b.')
  await expect(abrirFila('b')).toBeFocused()

  // El archivo no se deja escribir: se dice y lo cambiado sigue; al poder, se guarda y el aviso se va.
  await chmod(archivo(), 0o444)
  await s.getByRole('textbox', { name: 'Tu nota' }).fill('uno')
  await expect(s.getByRole('alert')).toContainText('Algo no se guardó', { timeout: 15_000 })
  await expect(s.getByRole('textbox', { name: 'Tu nota' })).toHaveValue('uno')
  await win.screenshot({ path: 'test-results/enc-no-se-guardo.png' })
  await chmod(archivo(), 0o666)
  // Sin tocar nada más: lo vuelve a intentar solo.
  await expect
    .poll(async () => await readFile(archivo(), 'utf8'), { timeout: 15_000 })
    .toContain('"nota": "uno"')
  await s.getByRole('searchbox').focus()
  await expect(s.getByRole('alert')).toHaveCount(0)
})

test('con la ventana angosta, el menú … de la ficha entra entero y no corre la lista de costado; el buscador se lee', async () => {
  // Veinte: con la barra de desplazamiento a la vista queda menos lugar, que es cuando se cortaba.
  await sembrar(Array.from({ length: 20 }, (_, n) => enlace(n ? `n${n}` : 'a')))
  const { win, s, abrirFila } = await entrar()
  const menu = s.getByRole('menu')
  const mas = s.getByRole('button', { name: 'Más', exact: true })
  const izquierdas = async () => {
    const [m, b] = [await menu.boundingBox(), await mas.boundingBox()]
    return { menu: m?.x ?? 0, boton: b?.x ?? 0 }
  }
  await abrirFila('a').click()

  // Con lugar, se abre hacia la derecha como siempre.
  await mas.click()
  await expect(menu).toBeVisible()
  await win.waitForTimeout(300)
  let x = await izquierdas()
  expect(Math.abs(x.menu - x.boton)).toBeLessThan(3)
  await win.keyboard.press('Escape')

  await win.setViewportSize({ width: 1024, height: 700 })
  await mas.click()
  await expect(menu.getByRole('menuitem').first()).toBeVisible()
  await win.waitForTimeout(300)
  x = await izquierdas()
  expect(x.menu).toBeLessThan(x.boton)
  expect(await seSalen(s)).toEqual([])
  expect(await s.locator('.en-cuerpo').evaluate((c) => c.scrollWidth - c.clientWidth)).toBeLessThanOrEqual(0)
  await win.keyboard.press('Escape')

  // «Busca o pega un enlace» entra en el campo: el ancho del texto contra el lugar que le queda.
  const sobra = await s.getByLabel('Buscar o anotar un enlace').evaluate((c: HTMLInputElement) => {
    const e = getComputedStyle(c)
    const l = document.createElement('canvas').getContext('2d')
    if (!l) return -1
    l.font = e.font
    const lugar = c.clientWidth - Number.parseFloat(e.paddingLeft) - Number.parseFloat(e.paddingRight)
    return lugar - l.measureText(c.placeholder).width
  })
  expect(sobra).toBeGreaterThanOrEqual(0)
})
