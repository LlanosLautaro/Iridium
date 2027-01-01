// T-313 (frente Enlaces) con la app abierta, el motor falso y un sitio de prueba que corre en esta PC
// (`IRIDIUM_VISTA_PREVIA=http://127.0.0.1:<puerto>`: cada pedido va ahí con su dirección, sin salir a internet). Los
// enlaces sin título se completan de a pocos al abrir la sección, sin que la lista salte; el que falla, el que tarda y el
// que no tiene título no se repiten al reabrir; sin conexión se piden después; el del usuario no cambia. Enlaces
// inventados (D-082).

import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import type { Enlace } from '../../src/compartido/enlaces'
import { cerrarAbiertas, electron } from '../../tools/abiertas'
import { armarCarpetaClaude } from '../muestras/carpeta-claude'

let base: string
let raiz: string
let datos: string
let abierta: ElectronApplication | null = null
let sitio: Server
let puerto = 0
let pedidas: string[] = []
let juntas = 0
let masJuntas = 0
let conConexion = true
let demora = 60

test.setTimeout(120_000)

test.beforeEach(async () => {
  pedidas = []
  juntas = 0
  masJuntas = 0
  conConexion = true
  demora = 60
  sitio = createServer((q, r) => {
    // Sin conexión: se corta sin contestar, como cuando no hay internet.
    if (!conConexion) return void q.socket.destroy()
    if (q.url === '/') return void r.end()
    const url = decodeURIComponent((q.url ?? '').slice(1))
    pedidas.push(url)
    masJuntas = Math.max(masJuntas, ++juntas)
    r.on('close', () => juntas--)
    if (url.includes('tarda')) return
    setTimeout(() => {
      r.setHeader('content-type', 'text/html; charset=utf-8')
      if (url.includes('falla')) r.statusCode = 500
      const largo = url.includes('largo')
        ? ' con un nombre bien largo que no entra en sesenta letras de la ficha'
        : ''
      r.end(
        url.includes('mudo') ? '<body>Nada</body>' : `<title>Página ${new URL(url).hostname}${largo}</title>`,
      )
    }, demora)
  })
  await new Promise<void>((listo) => sitio.listen(0, '127.0.0.1', listo))
  puerto = (sitio.address() as AddressInfo).port
  base = await mkdtemp(join(tmpdir(), 'iridium-e2e-en5-'))
  raiz = join(base, 'PROYECTOS')
  datos = join(base, 'datos')
  await armarCarpetaClaude(
    join(base, '.claude'),
    join(raiz, '.iridium', 'Skills'),
    join(base, 'afuera-claude'),
  )
  await mkdir(join(raiz, 'Alfa', 'docs'), { recursive: true })
  await writeFile(
    join(raiz, 'Alfa', '.proyecto.json'),
    JSON.stringify({
      version: 1,
      nombre: 'Alfa',
      descripcion: 'Un proyecto',
      estado: 'en-desarrollo',
      etiquetas: [],
      icono: null,
      archivado: false,
      reemplazadoPor: null,
    }),
  )
  await writeFile(
    join(raiz, 'Alfa', 'docs', 'estado.md'),
    '# Estado del proyecto\n\n**Última actualización:** 2026-12-17\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n',
  )
  await mkdir(datos, { recursive: true })
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
})

async function cerrar() {
  const app = abierta
  abierta = null
  if (!app) return
  const cerro = await Promise.race([
    app.close().then(() => true),
    new Promise<boolean>((listo) => setTimeout(() => listo(false), 10_000)),
  ]).catch(() => false)
  if (!cerro) app.process().kill()
}

test.afterEach(async () => {
  await cerrarAbiertas()
  await cerrar()
  sitio.closeAllConnections()
  await new Promise((listo) => sitio.close(listo))
  await rm(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }).catch(() => {})
})

async function entrar(): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_CLAUDE: join(base, '.claude'),
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_OCULTA: '1',
    IRIDIUM_NAVEGADOR: 'falso',
    IRIDIUM_PORTAPAPELES: 'falso',
    IRIDIUM_VISTA_PREVIA: `http://127.0.0.1:${puerto}`,
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  abierta = app
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible({ timeout: 30_000 })
  await win.keyboard.press('Control+6')
  await expect(win.locator('.en-fila').first()).toBeVisible()
  return { app, win }
}

const enlace = (n: number, url: string, mas: Partial<Enlace> = {}): Enlace => ({
  id: `n${n}`,
  url,
  titulo: null,
  estado: 'por-ver',
  // El de número más chico, arriba.
  anotado: new Date(Date.UTC(2026, 10, 1) - n * 3_600_000).toISOString().slice(0, 19),
  cambio: '2026-11-10T10:00:00',
  visto: null,
  resumen: 'Lo que hace.',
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

const archivo = () => join(raiz, '.iridium', 'Ideas', 'enlaces.json')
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
const guardados = async () => (JSON.parse(await readFile(archivo(), 'utf8')) as { enlaces: Enlace[] }).enlaces
const sinPedir = async () => (await guardados()).filter((e) => !e.titulo && !e.tituloPedido).length
const altura = (win: Page, id: string) =>
  win.locator(`.en-fila[data-id="${id}"]`).evaluate((e) => Math.round(e.getBoundingClientRect().top))

test('183 sin título se completan de a pocos, sin que la lista salte ni se trabe; al reabrir no se repiten (T-313)', async () => {
  const raros: Record<number, string> = { 3: 'falla', 4: 'tarda', 5: 'mudo', 60: 'largo', 90: 'largo' }
  await sembrar(
    Array.from({ length: 183 }, (_, n) =>
      enlace(n, `https://${raros[n] ?? 'sitio'}${n}.org/una/direccion/${n}`, {
        // La ficha abierta nombra a otro: su título largo no la hace crecer.
        ...(n === 60 ? { resumen: 'Se parece a https://largo90.org/una/direccion/90 y a otros.' } : {}),
        ...(n === 6 ? { titulo: 'El mío', deUsuario: ['titulo'] } : {}),
        ...(n === 7 ? { deUsuario: ['titulo'] } : {}),
      }),
    ),
  )
  const antes = await guardados()
  const { win } = await entrar()
  // Con la ficha del 60 abierta y el mouse sobre el 62, a la mitad de la lista.
  await win.locator('.en-fila[data-id="n60"] .en-abrir').click()
  await win.locator('.en-fila[data-id="n62"]').hover()
  await win.screenshot({ path: 'test-results/en5-empieza.png' })
  await expect(win.locator('.en-otro')).toHaveText('largo90.org/una/direccion/90')
  const lugar = await altura(win, 'n62')
  expect(await win.locator('.en-fila[data-id="n60"] .titulo-fila').textContent()).toContain('largo60.org/una')
  let trabado = 0
  while ((await sinPedir()) > 1) {
    expect(await altura(win, 'n62')).toBe(lugar)
    const t = Date.now()
    await win.evaluate(() => new Promise((x) => requestAnimationFrame(() => requestAnimationFrame(x))))
    trabado = Math.max(trabado, Date.now() - t)
    await win.waitForTimeout(50)
  }
  await expect(win.locator('.en-fila[data-id="n60"] .titulo-fila')).toContainText('Página largo60.org')
  expect(await altura(win, 'n62')).toBe(lugar)
  await win.screenshot({ path: 'test-results/en5-completa.png' })
  console.log(`títulos: lo más que tardó en contestar la ventana, ${trabado} ms; juntos, ${masJuntas}`)
  expect(trabado).toBeLessThan(1000)
  expect(masJuntas).toBeLessThanOrEqual(3)
  // El que tarda, el que falla, el mudo y los del usuario.
  const fila = (n: number) => win.locator(`.en-fila[data-id="n${n}"] .titulo-fila`)
  await expect(fila(3)).toHaveText('falla3.org/una/direccion/3')
  await expect(fila(4)).toHaveText('tarda4.org/una/direccion/4')
  await expect(fila(5)).toHaveText('mudo5.org/una/direccion/5')
  await expect(fila(6)).toHaveText('El mío')
  await expect(fila(7)).toHaveText('sitio7.org/una/direccion/7')
  // Al que tarda, con internet, se le prueba una vez más; al reabrir, a nadie.
  expect(pedidas).toHaveLength(182)
  expect(new Set(pedidas).size).toBe(181)
  await cerrar()
  // Nada más cambió.
  const sinTitulo = (l: Enlace[]) => l.map(({ titulo: _, tituloPedido: _p, ...e }) => e)
  expect(sinTitulo(await guardados())).toEqual(sinTitulo(antes))
  const { win: otra } = await entrar()
  await otra.waitForTimeout(2000)
  expect(pedidas).toHaveLength(182)
  await otra.locator('.en-fila[data-id="n0"]').scrollIntoViewIfNeeded()
  await otra.screenshot({ path: 'test-results/en5-reabierta.png' })
})

test('sin conexión no cuenta como pedido; cerrar a la mitad sigue con los que faltaban (T-313)', async () => {
  await sembrar(Array.from({ length: 60 }, (_, n) => enlace(n, `https://sitio${n}.org/x`)))
  conConexion = false
  const { win } = await entrar()
  await win.waitForTimeout(1500)
  expect(await sinPedir()).toBe(60)
  await win.screenshot({ path: 'test-results/en5-sin-conexion.png' })
  // Los sitios tardan más que lo que Iridium tarda en cerrarse.
  demora = 800
  // Vuelve la conexión: al entrar otra vez a la sección, empieza. Se cierra con algunos ya guardados.
  conConexion = true
  await win.keyboard.press('Control+1')
  await win.keyboard.press('Control+6')
  await expect.poll(sinPedir, { intervals: [30] }).toBeLessThan(60)
  await cerrar()
  const faltaban = await sinPedir()
  expect(faltaban).toBeGreaterThan(0)
  demora = 60
  const yaPedidas = pedidas.length
  await entrar()
  await expect.poll(sinPedir, { timeout: 20_000 }).toBe(0)
  expect(pedidas.length - yaPedidas).toBe(faltaban)
})

test('con algo buscado y el mouse encima, los títulos que llegan esperan a que salga (T-313)', async () => {
  await sembrar([
    // Primero contesta el que no tiene la palabra en la dirección, y va arriba de los que se ven.
    enlace(0, 'https://uno.org/a'),
    ...Array.from({ length: 4 }, (_, n) => enlace(n + 1, `https://ya${n}.org/pagina`, { titulo: `Ya ${n}` })),
  ])
  conConexion = false
  const { win } = await entrar()
  await win.waitForTimeout(1000)
  await win.getByRole('searchbox', { name: 'Buscar o anotar un enlace' }).fill('página')
  await expect(win.locator('.en-fila')).toHaveCount(4)
  conConexion = true
  const lugar = await altura(win, 'n2')
  // Abrir una ficha vuelve a leer la lista: con eso se piden los que faltan.
  await win.locator('.en-fila[data-id="n2"] .en-abrir').click()
  await win.getByRole('textbox', { name: 'Tu nota' }).fill('algo')
  await win.locator('.en-fila[data-id="n2"]').hover()
  await win.evaluate(() => (document.activeElement as HTMLElement).blur())
  await win.evaluate(() =>
    (globalThis as unknown as { iridium: { enlaces: () => Promise<unknown> } }).iridium.enlaces(),
  )
  await expect.poll(sinPedir).toBe(0)
  await win.waitForTimeout(500)
  expect(await altura(win, 'n2')).toBe(lugar)
  await expect(win.locator('.en-fila')).toHaveCount(4)
  await win.mouse.move(5, 5)
  await expect(win.locator('.en-fila')).toHaveCount(5)
})
