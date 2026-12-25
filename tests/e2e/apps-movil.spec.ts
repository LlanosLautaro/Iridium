// T-236 (frente Android): Apps en el celular, las apps de Android de tus proyectos. La app armada (`movil/dist`) en el
// Edge de Windows sin ventana, con el tamaño de un teléfono, contra el servidor del celular de verdad y proyectos con su
// `.iridium/apk/`. Una app que no está ofrece Instalar (la baja, compara la huella y abre el instalador; en el navegador
// queda anotado), una más vieja ofrece Actualizar (con la cuenta en la pestaña) y una al día, Abrir.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { extname, join, normalize, resolve } from 'node:path'
import { type Browser, chromium, expect, type Page, test } from '@playwright/test'
import type { TarjetaProyecto } from '../../src/compartido/puente'
import { lectorApks } from '../../src/main/infra/apk-proyectos'
import { archivoCelular } from '../../src/main/infra/celular'
import { redFalsa } from '../../src/main/infra/red-local'
import { Celular } from '../../src/main/puente/celular'
import { CONTEXTO_CIFRADO, certificadoDeLaPrueba, verCertificado } from './certificado-movil'

let base: string
let dist: string
let navegador: Browser
let celular: Celular | null = null
let pagina: Page
/** Lo que la PC anotó en su registro del día. */
let registro: string[] = []

/** Un «APK» de 2 MB: viaja en varios pedazos. */
const APK = Buffer.alloc(2 * 1024 * 1024, 5)

const tarjeta = (nombre: string): TarjetaProyecto => ({
  nombre,
  ruta: join(base, nombre),
  inicial: nombre.slice(0, 2),
  estado: 'en-desarrollo',
  descripcion: '',
  archivado: false,
  reemplazadoPor: null,
  icono: null,
  problema: null,
  hito: { numero: 7, nombre: 'Construcción', proximoPaso: 'Seguir' },
  preguntas: { sinResponder: 0, frenan: 0, respondidas: 0 },
  revision: 0,
  skills: 0,
  framework: null,
  ultimoCambio: null,
})

const puertoLibre = () =>
  new Promise<number>((listo) => {
    const s = createServer()
    s.listen(0, '127.0.0.1', () => {
      const p = (s.address() as { port: number }).port
      s.close(() => listo(p))
    })
  })

/** Lo que deja el script de armar de un proyecto en `.iridium/apk/` (`recetas/apk-al-celular.md`). */
async function dejarApk(proyecto: string, version: string) {
  const carpeta = join(base, proyecto, '.iridium', 'apk')
  await mkdir(carpeta, { recursive: true })
  const archivo = `${proyecto}-${version}.apk`
  await writeFile(join(carpeta, archivo), APK)
  const [a = 0, b = 0, c = 0] = version.split('.').map(Number)
  await writeFile(
    join(carpeta, 'apk.json'),
    JSON.stringify({
      paquete: `ar.${proyecto.toLowerCase()}.app`,
      version,
      codigo: a * 10000 + b * 100 + c,
      archivo,
    }),
  )
}

/** Abre la app con estas apps «instaladas» (`{ paquete: versión }`) y la empareja con la PC. */
async function abrir(instaladas: Record<string, string>) {
  const puerto = await puertoLibre()
  const c = new Celular({
    certificado: certificadoDeLaPrueba,
    archivo: archivoCelular(join(base, '.datos', 'celular.json')),
    apks: lectorApks(),
    red: redFalsa('falso'),
    puerto,
    version: '9.9.9',
    proyectos: async () => ({
      tipo: 'lista',
      raiz: base,
      proyectos: [tarjeta('Alfa'), tarjeta('Beta'), tarjeta('Gamma'), tarjeta('Delta')],
      iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
    }),
    preguntas: async () => {
      throw new Error('sin preguntas')
    },
    responder: async () => {
      throw new Error('sin preguntas')
    },
    ideas: async () => ({ tipo: 'ok', ideas: [] }),
    anotar: async () => ({ tipo: 'error', mensaje: 'no' }),
    alCambio: () => {},
    registrar: (t) => registro.push(t),
  })
  await c.arrancar()
  celular = c

  const contexto = await navegador.newContext({
    ...CONTEXTO_CIFRADO,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  })
  await verCertificado(contexto)
  await contexto.addInitScript(
    (v) => localStorage.setItem('iridium-prueba-instaladas', v),
    JSON.stringify(instaladas),
  )
  const tipos: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }
  await contexto.route('http://localhost/**', async (r) => {
    const camino = new URL(r.request().url()).pathname
    const archivo = normalize(join(dist, camino === '/' ? 'index.html' : camino))
    if (!archivo.startsWith(dist)) return r.fulfill({ status: 404 })
    try {
      await r.fulfill({
        body: await readFile(archivo),
        contentType: tipos[extname(archivo)] ?? 'application/octet-stream',
      })
    } catch {
      await r.fulfill({ status: 404 })
    }
  })
  pagina = await contexto.newPage()
  await pagina.goto('http://localhost/')
  const e = await c.emparejar()
  if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)
  await pagina.getByRole('button', { name: 'Escribir el código' }).click()
  await pagina.getByLabel('Código', { exact: true }).fill(e.codigo)
  await pagina.getByPlaceholder('192.168.1.34').fill(e.direccion)
  await pagina.getByRole('button', { name: 'Emparejar', exact: true }).click()
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()
  await expect(pagina.getByText('Alfa', { exact: true })).toBeVisible()
}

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
  base = await mkdtemp(join(tmpdir(), 'iridium-apps-movil-'))
  registro = []
  await mkdir(join(base, '.datos'), { recursive: true })
})

test.afterEach(async () => {
  await celular?.cerrar()
  celular = null
  await pagina?.context().close()
  await rm(base, { recursive: true, force: true })
})

const anotados = () =>
  pagina.evaluate(() => (window as unknown as { iridiumInstalados?: string[] }).iridiumInstalados ?? [])

test('Apps lista las de tus proyectos con Instalar, Actualizar o Abrir', async () => {
  await dejarApk('Alfa', '1.0.0')
  await dejarApk('Beta', '2.1.0')
  await dejarApk('Gamma', '0.4.0')
  await abrir({ 'ar.beta.app': '2.0.0', 'ar.gamma.app': '0.4.0' })
  // La pestaña cuenta las que se pueden actualizar.
  const pestana = pagina.getByRole('navigation', { name: 'Secciones' }).getByRole('button', { name: /Apps/ })
  await expect(pestana).toContainText('1')
  await pestana.click()
  await expect(pagina.getByRole('heading', { name: 'Apps' })).toBeVisible()
  const fila = (nombre: string) => pagina.locator('.app-fila', { hasText: nombre })
  await expect(fila('Alfa')).toContainText('1.0.0 · 2 MB')
  await expect(fila('Alfa').getByRole('button', { name: 'Instalar' })).toBeVisible()
  await expect(fila('Beta')).toContainText('Tienes la 2.0.0 · hay 2.1.0')
  await expect(fila('Beta').getByRole('button', { name: 'Actualizar' })).toBeVisible()
  await expect(fila('Gamma')).toContainText('0.4.0 · al día')
  await expect(fila('Gamma').getByRole('button', { name: 'Abrir' })).toBeVisible()
  // Delta no armó ningún APK: no aparece.
  await expect(pagina.locator('.app-fila')).toHaveCount(3)
  await pagina.screenshot({ path: 'test-results/t236-movil-apps.png' })

  await fila('Alfa').getByRole('button', { name: 'Instalar' }).click()
  await expect.poll(anotados).toHaveLength(1)
  expect((await anotados())[0]).toMatch(/^app-[0-9a-f]{16}\.apk$/)
  await fila('Beta').getByRole('button', { name: 'Actualizar' }).click()
  await expect.poll(anotados).toHaveLength(2)
  await pagina.screenshot({ path: 'test-results/t236-movil-apps-instalando.png' })
  expect(registro.some((t) => t.includes('se llevó Alfa 1.0.0'))).toBe(true)
  expect(registro.some((t) => t.includes('se llevó Beta 2.1.0'))).toBe(true)

  await fila('Gamma').getByRole('button', { name: 'Abrir' }).click()
  await expect
    .poll(() => pagina.evaluate(() => (window as unknown as { iridiumAbierta?: string }).iridiumAbierta))
    .toBe('ar.gamma.app')
})

test('sin apps armadas, Apps lo dice', async () => {
  await abrir({})
  await pagina.getByRole('navigation', { name: 'Secciones' }).getByRole('button', { name: /Apps/ }).click()
  await expect(pagina.getByText('Todavía no hay apps')).toBeVisible()
})
