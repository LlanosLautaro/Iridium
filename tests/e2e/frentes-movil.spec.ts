// Los frentes de un proyecto en el celular (T-320, maqueta `movil-frentes`): la app en un navegador sin ventana, en
// tamaño de teléfono, contra el servidor del celular de verdad y con los frentes leídos de un proyecto de muestra. La
// lista, el camino, la pregunta que abre un paso, un cambio en la PC, sin la PC, los hitos y una Iridium de antes.
import { execFileSync } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { extname, join, normalize, resolve } from 'node:path'
import { type Browser, chromium, expect, type Page, test } from '@playwright/test'
import type { TarjetaProyecto } from '../../src/compartido/puente'
import { Pendientes } from '../../src/main/app/pendientes'
import { ArchivoBorradores } from '../../src/main/infra/borradores'
import { archivoCelular } from '../../src/main/infra/celular'
import { redFalsa } from '../../src/main/infra/red-local'
import { Celular } from '../../src/main/puente/celular'
import { ESTADO, escribirFrentes, escribirHitos, frentesDe, RUTA_GALERIA } from '../muestras/frentes-celular'
import { CONTEXTO_CIFRADO, certificadoDeLaPrueba, verCertificado } from './certificado-movil'

const tarjeta = (nombre: string, o: Partial<TarjetaProyecto> = {}): TarjetaProyecto => ({
  nombre,
  ruta: `C:\\Proyectos\\${nombre}`,
  inicial: nombre.slice(0, 2),
  estado: 'en-desarrollo',
  descripcion: '',
  archivado: false,
  reemplazadoPor: null,
  icono: null,
  problema: null,
  hito: { numero: 7, nombre: 'Construcción', proximoPaso: 'Armar la pantalla de inicio' },
  preguntas: { sinResponder: 0, frenan: 0, respondidas: 0 },
  revision: 0,
  skills: 0,
  framework: null,
  ultimoCambio: null,
  ...o,
})

let dir: string
let alfa: string
/** La app armada; se sirve como `http://localhost/`, la misma página que dentro del APK. */
let dist: string
let navegador: Browser
let celular: Celular
let pc: Celular | null = null
let pagina: Page
let vieja: boolean

test.beforeAll(async () => {
  const movil = resolve('movil')
  if (!process.env.IRIDIUM_MOVIL_ARMADA)
    execFileSync('npx vite build --logLevel error', {
      cwd: movil,
      stdio: 'inherit',
      shell: true,
      windowsHide: true,
    })
  dist = join(movil, 'dist')
  // Edge pide permiso para que una página le hable a la red local (Local Network Access); en la prueba, sin preguntar.
  navegador = await chromium.launch({
    channel: 'msedge',
    headless: true,
    args: ['--disable-features=LocalNetworkAccessChecks'],
  })
})

test.afterAll(async () => {
  await navegador?.close()
})

test.beforeEach(async () => {
  vieja = false
  dir = await mkdtemp(join(tmpdir(), 'iridium-movil-'))
  alfa = join(dir, 'Alfa')
  const beta = join(dir, 'Beta')
  await escribirFrentes(alfa)
  await escribirHitos(beta)
  const pendientes = new Pendientes(new ArchivoBorradores(join(dir, 'borradores.json')))
  celular = new Celular({
    certificado: certificadoDeLaPrueba,
    archivo: archivoCelular(join(dir, 'celular.json')),
    red: redFalsa('falso'),
    puerto: 0,
    version: '9.9.9',
    proyectos: async () => ({
      tipo: 'lista',
      raiz: dir,
      proyectos: [
        tarjeta('Alfa', { ruta: alfa, framework: { avisos: [] } }),
        tarjeta('Beta', { ruta: beta, framework: { avisos: [] } }),
        tarjeta('Gamma'),
      ],
      iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
    }),
    preguntas: (ruta) =>
      ruta === alfa ? pendientes.proyecto(ruta) : Promise.resolve({ tipo: 'ok', ruta, pendientes: [] }),
    responder: (ruta, p) => pendientes.responder(ruta, p),
    ideas: async () => ({ tipo: 'ok', ideas: [] }),
    anotar: async () => ({ tipo: 'error', mensaje: 'sin ideas' }),
    get frentes() {
      return vieja ? undefined : (ruta: string) => frentesDe(ruta, ruta === alfa ? ['paquetes'] : [])
    },
    alCambio: () => {},
    registrar: () => {},
  })
  pc = celular
  const contexto = await navegador.newContext({
    ...CONTEXTO_CIFRADO,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  })
  await verCertificado(contexto)
  const tipos: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }
  await contexto.route('http://localhost/**', async (ruta) => {
    const camino = new URL(ruta.request().url()).pathname
    const archivo = normalize(join(dist, camino === '/' ? 'index.html' : camino))
    if (!archivo.startsWith(dist)) return ruta.fulfill({ status: 404 })
    try {
      const body = await readFile(archivo)
      await ruta.fulfill({ body, contentType: tipos[extname(archivo)] ?? 'application/octet-stream' })
    } catch {
      await ruta.fulfill({ status: 404 })
    }
  })
  pagina = await contexto.newPage()
})

test.afterEach(async () => {
  await pc?.cerrar()
  await pagina?.context().close()
  await rm(dir, { recursive: true, force: true })
})

const emparejar = async () => {
  await pagina.goto('http://localhost/')
  const e = await celular.emparejar()
  if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)
  await pagina.getByRole('button', { name: 'Escribir el código' }).click()
  await pagina.getByLabel('Código', { exact: true }).fill(e.codigo)
  await pagina.getByPlaceholder('192.168.1.34').fill(e.direccion)
  await pagina.getByRole('button', { name: 'Emparejar', exact: true }).click()
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()
}

const abrir = async (proyecto: RegExp) => {
  await pagina.getByRole('button', { name: proyecto }).click()
  await pagina.getByRole('button', { name: 'Ver los frentes' }).click()
}
const fila = (nombre: string) =>
  pagina.locator('.frentes-cel .proy', { has: pagina.locator('.nombre', { hasText: nombre }) })

test('la lista, el camino de un frente y la pregunta que espera un paso', async () => {
  await emparejar()
  await abrir(/Alfa/)
  await expect(pagina.locator('.frentes-cel .nombre')).toHaveText([
    'Paquetes',
    'Núcleo',
    'Galería',
    'Avisos',
    'Exportar',
  ])
  await expect(fila('Paquetes')).toContainText('Migrar los paquetes al formato nuevo')
  await expect(fila('Paquetes')).toContainText('Trabajando')
  await expect(fila('Paquetes')).toContainText('avanza sola')
  await expect(fila('Galería').locator('.senal.ambar')).toHaveText('1 te espera')
  await pagina.screenshot({ path: 'test-results/frentes-movil-lista.png' })
  await pagina.getByRole('button', { name: 'Archivados' }).click()
  await expect(fila('Viejo')).toContainText('Todo hecho')

  await fila('Galería').click()
  await expect(pagina.locator('.como-va')).toContainText('No avanza sola')
  await expect(pagina.locator('.tramo.foco')).toContainText('Las miniaturas en carpetas grandes')
  await expect(pagina.locator('.tramo', { hasText: 'Compartir un álbum' })).toContainText('espera otra cosa')
  await expect(pagina.getByText('Aprobado, sin lugar en la ruta')).toBeVisible()
  await pagina.screenshot({ path: 'test-results/frentes-movil-camino.png' })
  // Nada se sale de lo ancho.
  expect(
    await pagina.locator('.cuerpo-cel').evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(0)
  await expect(pagina.getByText('Leer la carpeta')).toHaveCount(0)
  await pagina.getByRole('button', { name: '2 hechos antes' }).click()
  await expect(pagina.getByText('Leer la carpeta')).toBeVisible()

  // La pregunta de un paso se abre, y Atrás vuelve al mismo lugar, con lo desplegado.
  const cuerpo = pagina.locator('.cuerpo-cel')
  await cuerpo.evaluate((el) => {
    el.scrollTop = 120
  })
  await pagina.getByRole('button', { name: 'Te espera · Q-5' }).click()
  await expect(pagina.getByRole('radio').first()).toBeVisible()
  await pagina.goBack()
  await expect(pagina.getByText('Leer la carpeta')).toBeVisible()
  expect(await cuerpo.evaluate((el) => el.scrollTop)).toBeGreaterThan(60)

  await pagina.goBack()
  await fila('Núcleo').click()
  await expect(pagina.locator('.aprobado-frente')).toContainText('Ordenar los avisos por fecha')
  await pagina.goBack()
  await fila('Avisos').click()
  await expect(pagina.locator('.tramo.pausa')).toContainText('En pausa')
  await pagina.goBack()
  await pagina.goBack()
  await expect(pagina.getByRole('button', { name: 'Ver los frentes' })).toBeVisible()
})

test('una pregunta contestada desde el camino deja de esperarte enseguida', async () => {
  await emparejar()
  await abrir(/Alfa/)
  await fila('Galería').click()
  await pagina.getByRole('button', { name: 'Te espera · Q-5' }).click()
  await pagina.getByRole('radio').first().click()
  await pagina.getByRole('button', { name: /^(Enviar|Responder)/ }).click()
  await expect(pagina.getByRole('heading', { name: 'Camino' })).toBeVisible()
  // Mucho antes de los 15 segundos del próximo pedido.
  await expect(pagina.locator('.camino')).toContainText('Respondida, sin procesar · Q-5', { timeout: 6000 })
})

test('un cambio en la PC aparece solo, y sin la PC se ve lo último', async () => {
  test.setTimeout(90_000)
  await emparejar()
  await abrir(/Alfa/)
  await fila('Galería').click()
  await expect(pagina.locator('.tramo.foco')).toContainText('Las miniaturas')
  await escribirFrentes(alfa, {
    'docs/estado.md': ESTADO,
    'docs/modulos/galeria/estado.md': `# Estado del módulo: Galería\n\n## Ruta\n${RUTA_GALERIA.replace('  - [ ] Las', '  - [x] Las')}\n`,
  })
  // «Compartir un álbum» depende de otra cosa: no tapa a lo que sí se puede hacer (D-398).
  await expect(pagina.locator('.tramo.foco')).toContainText('el número 1', { timeout: 20_000 })
  await celular.cerrar()
  pc = null
  await expect(pagina.getByText('Tu PC no responde').first()).toBeVisible({ timeout: 40_000 })
  await expect(pagina.locator('.tramo.foco')).toContainText('el número 1')
  await pagina.goBack()
  await expect(fila('Paquetes')).toBeVisible()
  await expect(fila('Paquetes')).not.toContainText('Trabajando')
})

test('antes de la operación, el camino de los hitos; sin framework o con una Iridium de antes, nada', async () => {
  await emparejar()
  await abrir(/Beta/)
  await expect(pagina.getByText('Beta · Hito 7 · Construcción')).toBeVisible()
  await expect(pagina.locator('.tramo.foco')).toBeVisible()
  await expect(pagina.getByText('El editor')).toBeVisible()
  await pagina.screenshot({ path: 'test-results/frentes-movil-hitos.png' })
  await pagina.goBack()
  await pagina.goBack()
  await pagina.getByRole('button', { name: /Gamma/ }).click()
  await expect(pagina.getByRole('heading', { name: 'Te esperan' })).toBeVisible()
  await expect(pagina.getByRole('button', { name: 'Ver los frentes' })).toHaveCount(0)
  await pagina.goBack()
  vieja = true
  await pagina.getByRole('button', { name: /Alfa/ }).click()
  await expect(pagina.getByRole('heading', { name: 'Te esperan' })).toBeVisible()
  await expect(pagina.getByRole('button', { name: 'Ver los frentes' })).toHaveCount(0)
})
