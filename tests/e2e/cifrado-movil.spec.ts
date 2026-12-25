// T-208 (frente Android): la app del celular habla cifrado con la PC. En un navegador sin ventana, con el tamaño de un
// teléfono, contra el servidor del celular de verdad con el certificado propio de la PC: emparejar escribiendo el
// código deja fijada la huella que presentó la PC; una app de antes (emparejada sin cifrar, sin la huella) la aprende
// al abrir, habla cifrado y la PC deja de atenderla sin cifrar. Y Chromium, el motor del WebView de Android, ve el
// certificado como «de una autoridad desconocida»: el error que el celular puede aceptar por su huella
// (`ClienteWeb.java`), no uno que lo corte antes.
import { execFileSync } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { extname, join, normalize, resolve } from 'node:path'
import { type Browser, chromium, expect, type Page, test } from '@playwright/test'
import { archivoCelular } from '../../src/main/infra/celular'
import { redFalsa } from '../../src/main/infra/red-local'
import { Celular } from '../../src/main/puente/celular'
import { CERTIFICADO, CONTEXTO_CIFRADO, certificadoDeLaPrueba, verCertificado } from './certificado-movil'

let dir: string
let dist: string
let navegador: Browser
let celular: Celular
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
  dir = await mkdtemp(join(tmpdir(), 'iridium-cifrado-movil-'))
  celular = new Celular({
    certificado: certificadoDeLaPrueba,
    archivo: archivoCelular(join(dir, 'celular.json')),
    red: redFalsa('falso'),
    puerto: 0,
    version: '9.9.9',
    proyectos: async () => ({
      tipo: 'lista',
      raiz: 'C:\\Proyectos',
      proyectos: [],
      iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
    }),
    preguntas: async (ruta) => ({ tipo: 'ok', ruta, pendientes: [] }),
    responder: async () => ({ tipo: 'no-esta' }),
    ideas: async () => ({ tipo: 'ok', ideas: [] }),
    anotar: async () => ({ tipo: 'error', mensaje: 'sin ideas' }),
    alCambio: () => {},
    registrar: () => {},
  })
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
  await celular.cerrar()
  await pagina?.context().close()
  await rm(dir, { recursive: true, force: true })
})

const guardado = async () => JSON.parse(await readFile(join(dir, 'celular.json'), 'utf8')).celular
const vinculo = async () =>
  JSON.parse((await pagina.evaluate(() => localStorage.getItem('CapacitorStorage.vinculo'))) ?? '{}')

test('emparejar escribiendo el código deja fijada la huella de la PC y todo va cifrado', async () => {
  await pagina.goto('http://localhost/')
  const e = await celular.emparejar()
  if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)
  await pagina.getByRole('button', { name: 'Escribir el código' }).click()
  await pagina.getByLabel('Código', { exact: true }).fill(e.codigo)
  await pagina.getByPlaceholder('192.168.1.34').fill(e.direccion)
  await pagina.getByRole('button', { name: 'Emparejar', exact: true }).click()
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()

  expect((await vinculo()).certificado).toBe(CERTIFICADO.huella)
  expect(await pagina.evaluate(() => (window as { iridiumConfiables?: string[] }).iridiumConfiables)).toEqual(
    [CERTIFICADO.huella],
  )
  expect((await guardado()).cifrado).toBe(true)
  const ajustes = await celular.estado()
  expect(ajustes.tipo === 'emparejado' && ajustes.celular.cifrado).toBe(true)
  await pagina.screenshot({ path: 'test-results/cifrado-movil-emparejado.png' })
})

test('una app de antes, emparejada sin cifrar, aprende la huella al abrir y la PC deja de atenderla sin cifrar', async () => {
  const e = await celular.emparejar()
  if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)
  // Como la app 0.5: empareja por HTTP y guarda el vínculo sin la huella.
  const r = await fetch(`http://${e.direccion}/api/emparejar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ codigo: e.codigo, nombre: 'Pixel viejo' }),
  })
  const { clave } = (await r.json()) as { clave: string }
  expect((await guardado()).cifrado).toBe(false)
  await pagina.goto('http://localhost/')
  await pagina.evaluate((v) => localStorage.setItem('CapacitorStorage.vinculo', JSON.stringify(v)), {
    direcciones: [e.direccion],
    clave,
    pc: 'PC-PRUEBA',
  })

  await pagina.reload()
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()
  await expect.poll(async () => (await vinculo()).certificado).toBe(CERTIFICADO.huella)
  expect((await guardado()).cifrado).toBe(true)
  const sinCifrar = await fetch(`http://${e.direccion}/api/yo`, {
    headers: { Authorization: `Bearer ${clave}` },
  })
  expect(sinCifrar.status).toBe(426)
})

test('Chromium ve el certificado de la PC como de una autoridad desconocida (lo que el celular acepta por su huella)', async () => {
  const e = await celular.emparejar()
  if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)
  const estricto = await navegador.newContext()
  const p = await estricto.newPage()
  const error = await p.goto(`https://${e.direccion}/api/yo`).then(
    () => 'abrió',
    (err: Error) => err.message,
  )
  await estricto.close()
  expect(error).toContain('net::ERR_CERT_AUTHORITY_INVALID')
})
