// AN-I1 (frente Android, D-297): la app del celular en un navegador sin ventana, con el tamaño de un teléfono, contra
// el servidor del celular de verdad (en 127.0.0.1, con la red falsa). Empareja escribiendo el código y la dirección,
// ve los proyectos, abre uno con lo que te espera, muestra lo último visto cuando la PC no responde y, quitado desde la
// PC, vuelve a Emparejar. Usa el Edge de Windows (sin bajar otro navegador) y la app ya armada (`movil/dist`, lo mismo
// que va dentro del APK).
import { execFileSync } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { extname, join, normalize, resolve } from 'node:path'
import { type Browser, chromium, expect, type Page, test } from '@playwright/test'
import type { EstadoCelular } from '../../src/compartido/celular'
import type { PendienteVista, TarjetaProyecto } from '../../src/compartido/puente'
import { archivoCelular } from '../../src/main/infra/celular'
import { redFalsa } from '../../src/main/infra/red-local'
import { Celular } from '../../src/main/puente/celular'
import { CONTEXTO_CIFRADO, certificadoDeLaPrueba, verCertificado } from './certificado-movil'

const tarjeta = (nombre: string, o: Partial<TarjetaProyecto> = {}): TarjetaProyecto => ({
  nombre,
  ruta: `C:\\Proyectos\\${nombre}`,
  inicial: nombre.slice(0, 2),
  estado: 'en-desarrollo',
  tipo: 'app',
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

const pendiente = (codigo: string, pregunta: string, o: Partial<PendienteVista> = {}) =>
  ({
    codigo,
    pregunta,
    tipo: 'decisión',
    frena: false,
    estado: 'sin-responder',
    frente: null,
    paraProbar: false,
    enPausa: false,
    ...o,
  }) as PendienteVista

let dir: string
/** La app armada; se sirve como `http://localhost/`, la misma página que dentro del APK. */
let dist: string
let navegador: Browser
let celular: Celular
let pc: Celular | null = null
let pagina: Page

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
  dir = await mkdtemp(join(tmpdir(), 'iridium-movil-'))
  celular = new Celular({
    certificado: certificadoDeLaPrueba,
    archivo: archivoCelular(join(dir, 'celular.json')),
    red: redFalsa('falso'),
    puerto: 0,
    version: '9.9.9',
    proyectos: async () => ({
      tipo: 'lista',
      raiz: 'C:\\Proyectos',
      proyectos: [
        tarjeta('Alfa', {
          hito: {
            numero: 10,
            nombre: 'Operación',
            proximoPaso: 'Probar la vista de fotos',
            frente: { nombre: 'Galería', paso: '7. Construcción' },
          },
          preguntas: { sinResponder: 2, frenan: 1, respondidas: 0 },
        }),
        tarjeta('Beta', { preguntas: { sinResponder: 1, frenan: 0, respondidas: 0 } }),
        tarjeta('Gamma'),
      ],
      iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
    }),
    preguntas: async (ruta) => ({
      tipo: 'ok',
      ruta,
      pendientes: ruta.endsWith('Alfa')
        ? [
            pendiente('Q-12', '¿La galería muestra una lista o una grilla?', { frena: true }),
            pendiente('Q-13', 'Prueba la vista de fotos', { tipo: 'prueba', frente: 'Galería' }),
          ]
        : [],
    }),
    responder: async () => ({ tipo: 'no-esta' }),
    ideas: async () => ({ tipo: 'ok', ideas: [] }),
    anotar: async () => ({ tipo: 'error', mensaje: 'sin ideas' }),
    alCambio: (_e: EstadoCelular) => {},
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

test('emparejar escribiendo el código, ver los proyectos y abrir uno', async () => {
  await pagina.goto('http://localhost/')
  await expect(pagina.getByRole('heading', { name: 'Empareja con tu PC' })).toBeVisible()
  await pagina.screenshot({ path: 'test-results/an1-movil-emparejar.png' })

  const e = await celular.emparejar()
  if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)

  await pagina.getByRole('button', { name: 'Escribir el código' }).click()
  // Primero un código equivocado: lo dice debajo.
  await pagina.getByLabel('Código', { exact: true }).fill(e.codigo === 'AAAAAA' ? 'BBBBBB' : 'AAAAAA')
  await pagina.getByPlaceholder('192.168.1.34').fill(e.direccion)
  await pagina.getByRole('button', { name: 'Emparejar', exact: true }).click()
  await expect(pagina.getByText('El código no coincide')).toBeVisible()
  await pagina.screenshot({ path: 'test-results/an1-movil-codigo-equivocado.png' })

  await pagina.getByLabel('Código', { exact: true }).fill(e.codigo.toLowerCase())
  await pagina.screenshot({ path: 'test-results/an1-movil-escribir.png' })
  await pagina.getByRole('button', { name: 'Emparejar', exact: true }).click()

  // Proyectos: cada uno con su estado y su tipo, sin el hito ni el frente (D-408), y lo que te espera.
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()
  await expect(pagina.locator('.proy', { hasText: 'Alfa' }).locator('.linea')).toHaveText(
    'en desarrollo · app',
  )
  await expect(pagina.locator('.proyectos')).not.toContainText(/Galería|Construcción|Operación/)
  await expect(pagina.locator('.cuenta.frena')).toHaveText('2')
  await pagina.screenshot({ path: 'test-results/an1-movil-proyectos.png' })
  expect((await celular.estado()).tipo).toBe('emparejado')

  // Un proyecto: Ahora y Te esperan; Atrás vuelve a la lista.
  await pagina.getByRole('button', { name: /Alfa/ }).click()
  await expect(pagina.getByText('Probar la vista de fotos')).toBeVisible()
  await expect(pagina.getByText('¿La galería muestra una lista o una grilla?')).toBeVisible()
  await expect(pagina.getByText('frena', { exact: true })).toBeVisible()
  await pagina.screenshot({ path: 'test-results/an1-movil-proyecto.png' })
  await pagina.goBack()
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()

  // Sin la PC: lo último visto, con su hora y Reintentar.
  await celular.cerrar()
  pc = null
  await pagina.reload()
  await expect(pagina.getByText('Tu PC no responde')).toBeVisible({ timeout: 15_000 })
  await expect(pagina.getByText('en desarrollo · app').first()).toBeVisible()
  await pagina.screenshot({ path: 'test-results/an1-movil-sin-pc.png' })
})

test('quitado desde la PC, vuelve a Emparejar', async () => {
  await pagina.goto('http://localhost/')
  const e = await celular.emparejar()
  if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)
  await pagina.getByRole('button', { name: 'Escribir el código' }).click()
  await pagina.getByLabel('Código', { exact: true }).fill(e.codigo)
  await pagina.getByPlaceholder('192.168.1.34').fill(e.direccion)
  await pagina.getByRole('button', { name: 'Emparejar', exact: true }).click()
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()

  await celular.quitar()
  // La escucha se corta y, al reconectar, la PC dice «no emparejado»; al volver a la app, también.
  await pagina.reload()
  await expect(pagina.getByRole('heading', { name: 'Empareja con tu PC' })).toBeVisible({ timeout: 15_000 })
})
