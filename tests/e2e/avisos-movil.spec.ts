// Los avisos al celular (frente Android, AN-I3, D-360; `ux.md` › Los avisos): la app en un navegador sin ventana, en
// tamaño de teléfono, contra el servidor del celular de verdad. Proyectos ofrece los avisos arriba; Activar le pasa al
// servicio de Android con quién hablar y abajo queda «Avisos activados» con Apagar; «Ahora no» los deja abajo, también
// al volver a abrir la app; si Android negó el permiso, dice cómo permitirlo; un aviso tocado abre su pregunta, su
// proyecto o Apps; y quitado desde la PC, se apagan. El servicio mismo (escuchar con la app cerrada) se prueba con su
// Java en `tests/avisos-celular.test.ts`. Como `an1-movil.spec.ts`: el Edge de Windows y la app armada (`movil/dist`).
import { execFileSync } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { extname, join, normalize, resolve } from 'node:path'
import { type Browser, chromium, expect, type Page, test } from '@playwright/test'
import type { PendienteVista, TarjetaProyecto } from '../../src/compartido/puente'
import { idDeProyecto } from '../../src/main/core/celular'
import { archivoCelular } from '../../src/main/infra/celular'
import { redFalsa } from '../../src/main/infra/red-local'
import { Celular } from '../../src/main/puente/celular'
import { CONTEXTO_CIFRADO, certificadoDeLaPrueba, verCertificado } from './certificado-movil'

let base: string
let dist: string
let navegador: Browser
let celular: Celular
let pagina: Page
let direccion = ''

const ruta = (nombre: string) => join(base, nombre)
const tarjeta = (nombre: string, o: Partial<TarjetaProyecto> = {}): TarjetaProyecto => ({
  nombre,
  ruta: ruta(nombre),
  inicial: nombre.slice(0, 2),
  estado: 'en-desarrollo',
  descripcion: '',
  archivado: false,
  reemplazadoPor: null,
  icono: null,
  problema: null,
  hito: { numero: 7, nombre: 'Construcción', proximoPaso: 'Migrar los paquetes guardados al formato nuevo' },
  preguntas: { sinResponder: 1, frenan: 1, respondidas: 0 },
  revision: 0,
  skills: 0,
  framework: null,
  ultimoCambio: null,
  ...o,
})
const pendiente = (codigo: string, pregunta: string): PendienteVista =>
  ({
    codigo,
    pregunta,
    tipo: 'decisión',
    frena: true,
    estado: 'sin-responder',
    frente: null,
    paraProbar: false,
    enPausa: false,
    contextoHtml: '',
    decideHtml: '',
    opciones: [
      { letra: 'A', texto: 'Solos', recomendada: true, cambia: '' },
      { letra: 'B', texto: 'Uno por uno', recomendada: false, cambia: '' },
    ],
    puntos: [],
    borrador: { opcion: null, otro: '', nota: '', marcas: [], notas: [] },
    huella: 'h',
    provisional: false,
    citado: { maquetas: [], capturas: [], dibujos: [], sitios: [], plugins: [] },
  }) as unknown as PendienteVista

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

async function abrir(o: { permiso?: boolean } = {}) {
  base = await mkdtemp(join(tmpdir(), 'iridium-an3-movil-'))
  celular = new Celular({
    certificado: certificadoDeLaPrueba,
    archivo: archivoCelular(join(base, 'celular.json')),
    red: redFalsa('falso'),
    puerto: 0,
    version: '9.9.9',
    proyectos: async () => ({
      tipo: 'lista',
      raiz: base,
      proyectos: [
        tarjeta('Alfa'),
        tarjeta('Beta', { preguntas: { sinResponder: 0, frenan: 0, respondidas: 0 } }),
      ],
      iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
    }),
    preguntas: async (r) => ({
      tipo: 'ok',
      ruta: r,
      pendientes: r.endsWith('Alfa')
        ? [pendiente('Q-41', '¿Los paquetes viejos se migran solos o te pregunto uno por uno?')]
        : [],
    }),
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
  if (o.permiso === false)
    await contexto.addInitScript(() => localStorage.setItem('iridium-prueba-avisos-permiso', 'no'))
  const tipos: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }
  await contexto.route('http://localhost/**', async (r) => {
    const camino = new URL(r.request().url()).pathname
    const archivo = normalize(join(dist, camino === '/' ? 'index.html' : camino))
    if (!archivo.startsWith(dist)) return r.fulfill({ status: 404 })
    try {
      const body = await readFile(archivo)
      await r.fulfill({ body, contentType: tipos[extname(archivo)] ?? 'application/octet-stream' })
    } catch {
      await r.fulfill({ status: 404 })
    }
  })
  pagina = await contexto.newPage()
  await pagina.goto('http://localhost/')
  const e = await celular.emparejar()
  if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)
  direccion = e.direccion
  await pagina.getByRole('button', { name: 'Escribir el código' }).click()
  await pagina.getByLabel('Código', { exact: true }).fill(e.codigo)
  await pagina.getByPlaceholder('192.168.1.34').fill(e.direccion)
  await pagina.getByRole('button', { name: 'Emparejar', exact: true }).click()
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()
}

test.afterEach(async () => {
  await celular?.cerrar()
  await pagina?.context().close()
  await rm(base, { recursive: true, force: true })
})

/** Lo que la app de prueba deja en la página (`movil/src/avisos.ts`, sin Android). */
interface ConAvisos {
  iridiumPruebaAviso?: (a: unknown) => void
  iridiumAvisosConQuien?: { direcciones: string[]; clave: string; certificado: string } | null
}

const ofrece = () => pagina.locator('.avisos-recuadro')
const pie = () => pagina.locator('.pie-avisos')
const tocar = (a: unknown) =>
  pagina.evaluate((x) => (window as unknown as ConAvisos).iridiumPruebaAviso?.(x), a)

test('Activar le dice al servicio con quién hablar; un aviso tocado abre su pregunta, su proyecto o Apps; Apagar', async () => {
  await abrir()
  await expect(ofrece()).toContainText('Avisos en este celular')
  await expect(ofrece()).toContainText('aunque la app esté cerrada')
  await expect(pie()).toHaveCount(0)
  await pagina.screenshot({ path: 'test-results/an3-movil-ofrece.png' })

  await ofrece().getByRole('button', { name: 'Activar' }).click()
  await expect(pie()).toContainText('Avisos activados. Llegan en la Wi-Fi de tu casa.')
  await expect(ofrece()).toHaveCount(0)
  const conQuien = await pagina.evaluate(() => (window as unknown as ConAvisos).iridiumAvisosConQuien)
  expect(conQuien?.direcciones).toContain(direccion)
  expect(conQuien?.clave).toMatch(/^[\w-]{20,}$/)
  expect(conQuien?.certificado).toMatch(/^[0-9a-f]{64}$/)
  await pagina.screenshot({ path: 'test-results/an3-movil-activados.png' })

  // Una pregunta que frena: se abre para contestarla.
  await tocar({ tipo: 'pregunta', proyecto: idDeProyecto(ruta('Alfa')), codigo: 'Q-41' })
  await expect(
    pagina.getByText('¿Los paquetes viejos se migran solos o te pregunto uno por uno?'),
  ).toBeVisible()
  await expect(pagina.getByRole('heading', { name: 'Alfa' })).toBeVisible()
  await pagina.screenshot({ path: 'test-results/an3-movil-pregunta.png' })
  await pagina.goBack()
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()

  // Un paso terminado: el proyecto, en Pendientes.
  await tocar({ tipo: 'proyecto', proyecto: idDeProyecto(ruta('Alfa')) })
  const barra = pagina.getByRole('navigation', { name: 'Secciones de Alfa' })
  await expect(barra.getByRole('button', { name: /Pendientes/ })).toHaveAttribute('aria-current', 'page')
  await expect(pagina.getByText('Migrar los paquetes guardados al formato nuevo')).toBeVisible()

  // Un APK listo: Apps, aunque haya un proyecto abierto.
  await tocar({ tipo: 'apps' })
  await expect(pagina.getByRole('heading', { name: 'Apps' })).toBeVisible()
  await expect(barra).toHaveCount(0)

  // Apagar: abajo queda cómo volver a activarlos, y arriba no se ofrecen de nuevo.
  await pagina
    .getByRole('navigation', { name: 'Secciones', exact: true })
    .getByRole('button', { name: /Proyectos/ })
    .click()
  await pie().getByRole('button', { name: 'Apagar' }).click()
  await expect(pie()).toContainText('Avisos apagados en este celular.')
  await expect(ofrece()).toHaveCount(0)
  expect(await pagina.evaluate(() => (window as unknown as ConAvisos).iridiumAvisosConQuien)).toBeNull()
})

test('«Ahora no» los deja abajo, también al volver a abrir la app', async () => {
  await abrir()
  await ofrece().getByRole('button', { name: 'Ahora no' }).click()
  await expect(ofrece()).toHaveCount(0)
  await expect(pie()).toContainText('Avisos apagados en este celular.')
  await pagina.reload()
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()
  await expect(pie()).toContainText('Avisos apagados en este celular.')
  await expect(ofrece()).toHaveCount(0)
  await pagina.screenshot({ path: 'test-results/an3-movil-ahora-no.png' })
  await pie().getByRole('button', { name: 'Activar' }).click()
  await expect(pie()).toContainText('Avisos activados.')
})

test('si Android no deja mostrarlos, dice cómo permitirlos', async () => {
  await abrir({ permiso: false })
  await ofrece().getByRole('button', { name: 'Activar' }).click()
  await expect(ofrece()).toContainText('Android no deja mostrar los avisos')
  await expect(ofrece().getByRole('button', { name: 'Abrir Ajustes' })).toBeVisible()
  await expect(pie()).toHaveCount(0)
  await pagina.screenshot({ path: 'test-results/an3-movil-sin-permiso.png' })
})

test('quitado desde la PC, los avisos se apagan', async () => {
  await abrir()
  await ofrece().getByRole('button', { name: 'Activar' }).click()
  await expect(pie()).toContainText('Avisos activados.')
  await celular.quitar()
  await pagina.reload()
  await expect(pagina.getByRole('heading', { name: 'Empareja con tu PC' })).toBeVisible({ timeout: 15_000 })
  await expect.poll(() => pagina.evaluate(() => localStorage.getItem('iridium-prueba-avisos'))).toBeNull()
})
