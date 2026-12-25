// AN-I4 (frente Android): la app del celular se pone al día desde la PC. La app armada (`movil/dist`, lo mismo que va
// dentro del APK) en el Edge de Windows sin ventana, con el tamaño de un teléfono, contra el servidor del celular de
// verdad. La PC tiene un APK más nuevo que el instalado: Proyectos lo ofrece, Actualizar lo baja por la red, compara su
// huella y abre el instalador (en el navegador, queda anotado lo que se le pasó). Si la PC tiene la misma versión, no
// ofrece nada; si llega distinto de lo que dijo la PC, no se instala y se puede reintentar. Lo que falla en la app (la
// descarga, un error suelto) le llega a la PC y queda en su registro (T-226).
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { extname, join, normalize, resolve } from 'node:path'
import { type Browser, chromium, expect, type Page, test } from '@playwright/test'
import type { TarjetaProyecto } from '../../src/compartido/puente'
import { archivoAppCelular } from '../../src/main/infra/app-celular'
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
const huella = (b: Buffer) => createHash('sha256').update(b).digest('hex')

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

/** Lo que deja `armar-apk.mjs` en los datos de Iridium; `sha256`, otra huella para simular un archivo cambiado. */
async function publicar(version: string, o: { sha256?: string } = {}) {
  const carpeta = join(base, '.datos', 'celular-app')
  await mkdir(carpeta, { recursive: true })
  const archivo = `Iridium-${version}.apk`
  await writeFile(join(carpeta, archivo), APK)
  const [a = 0, b = 0, c = 0] = version.split('.').map(Number)
  await writeFile(
    join(carpeta, 'version.json'),
    JSON.stringify({
      version,
      codigo: a * 10000 + b * 100 + c,
      bytes: APK.length,
      sha256: o.sha256 ?? huella(APK),
      archivo,
    }),
  )
}

/** Abre la app como si estuviera instalada la versión `instalada` y la empareja con la PC. */
async function abrir(instalada: string) {
  const puerto = await puertoLibre()
  const c = new Celular({
    certificado: certificadoDeLaPrueba,
    archivo: archivoCelular(join(base, '.datos', 'celular.json')),
    app: archivoAppCelular(join(base, '.datos', 'celular-app')),
    red: redFalsa('falso'),
    puerto,
    version: '9.9.9',
    proyectos: async () => ({
      tipo: 'lista',
      raiz: base,
      proyectos: [tarjeta('Alfa'), tarjeta('Beta')],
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
  await contexto.addInitScript((v) => localStorage.setItem('iridium-prueba-version', v), instalada)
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

const instalado = () =>
  pagina.evaluate(() => (window as unknown as { iridiumInstalado?: number }).iridiumInstalado ?? 0)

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
  base = await mkdtemp(join(tmpdir(), 'iridium-an4-movil-'))
  registro = []
  await mkdir(join(base, '.datos'), { recursive: true })
})

test.afterEach(async () => {
  await celular?.cerrar()
  celular = null
  await pagina?.context().close()
  await rm(base, { recursive: true, force: true })
})

test('la PC tiene una versión más nueva: la ofrece, la baja y abre el instalador', async () => {
  await publicar('0.3.0')
  await abrir('0.2.0')
  const aviso = pagina.locator('.app-nueva')
  await expect(aviso).toContainText('Hay una versión nueva de la app')
  await expect(aviso).toContainText('Tu PC tiene la 0.3.0 (esta es la 0.2.0).')
  await pagina.screenshot({ path: 'test-results/an4-movil-hay.png' })

  await aviso.getByRole('button', { name: 'Actualizar' }).click()
  await expect(aviso).toContainText('La versión 0.3.0 está lista')
  await expect(aviso.getByRole('button', { name: 'Instalar' })).toBeVisible()
  await pagina.screenshot({ path: 'test-results/an4-movil-lista.png' })
  // Lo que recibió el instalador es el APK entero.
  expect(await instalado()).toBe(APK.length)
})

test('con la misma versión que la instalada, no ofrece nada', async () => {
  await publicar('0.3.0')
  await abrir('0.3.0')
  await expect(pagina.getByText('Alfa', { exact: true })).toBeVisible()
  await expect(pagina.locator('.app-nueva')).toHaveCount(0)
})

test('si llega distinto de lo que dijo la PC, no se instala y se puede reintentar', async () => {
  await publicar('0.3.0', { sha256: 'f'.repeat(64) })
  await abrir('0.2.0')
  const aviso = pagina.locator('.app-nueva')
  await aviso.getByRole('button', { name: 'Actualizar' }).click()
  await expect(aviso).toContainText('No se pudo bajar la versión 0.3.0')
  await expect(aviso).toContainText('Llegó distinta de la que tiene tu PC')
  // Lo que dijo el complemento, chico, para poder contarlo (Q-440).
  await expect(aviso.locator('.detalle-fallo')).toHaveText('Detalle: Llegó distinto (distinto)')
  await pagina.screenshot({ path: 'test-results/an4-movil-distinta.png' })
  expect(await instalado()).toBe(0)
  // La app se lo contó a la PC (T-226): queda en el registro del día, con el detalle.
  await expect
    .poll(() => registro.filter((l) => l.startsWith('Celular: falló la app')))
    .toEqual([
      expect.stringMatching(
        /^Celular: falló la app 0\.2\.0 de .+ \(bajar la versión\): No se pudo bajar la 0\.3\.0 \(distinto\)\n {4}Llegó distinto \(distinto\)$/,
      ),
    ])

  // La PC vuelve a armarla bien: Reintentar la baja y abre el instalador.
  await publicar('0.3.0')
  await aviso.getByRole('button', { name: 'Reintentar' }).click()
  await expect(aviso).toContainText('La versión 0.3.0 está lista')
  expect(await instalado()).toBe(APK.length)
})

test('un error que nadie atrapó en la app también llega al registro de la PC (T-226)', async () => {
  await publicar('0.3.0')
  await abrir('0.3.0')
  await pagina.evaluate(() => {
    setTimeout(() => {
      throw new Error('Algo se rompió en la prueba')
    })
  })
  await expect
    .poll(() => registro.find((l) => l.includes('Algo se rompió en la prueba')) ?? '')
    .toMatch(
      /^Celular: falló la app 0\.3\.0 de .+ \(sin atrapar\): Algo se rompió en la prueba\n {4}Error: Algo/,
    )
})
