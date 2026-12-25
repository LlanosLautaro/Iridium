// T-209 (frente Android): la app encuentra la PC sola en la red. Empareja escribiendo solo el código (sin la
// dirección) y, si la PC cambió de dirección, la vuelve a encontrar y se queda con la nueva; una PC ajena que contesta
// sin la prueba no se usa. La búsqueda por UDP la hace la prueba en lugar del complemento nativo (`iridiumPruebaBuscar`),
// contra el servidor del celular de verdad; la app es la ya armada (`movil/dist`), en Edge sin ventana.
import { execFileSync } from 'node:child_process'
import { createSocket } from 'node:dgram'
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
/** El puerto de la PC de la prueba (el servidor y la búsqueda); null, la PC no contesta la búsqueda. */
let puertoPc: number | null = null
/** Cuántas veces buscó la app. */
let buscadas = 0
/** Lo que contestan otras PC de la red. */
let ajenas: unknown[] = []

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
  puertoPc = null
  buscadas = 0
  ajenas = []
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
  // Lo que hace el complemento nativo en el celular: manda la pregunta por UDP (acá, a la PC de la prueba en
  // 127.0.0.1) y junta lo que contesta. Suma lo que digan las PC ajenas que la prueba ponga en `ajenas`.
  await pagina.exposeFunction('iridiumPruebaBuscar', async (mensaje: string) => {
    buscadas++
    const respuestas: { direccion: string; texto: string }[] = ajenas.map((a) => ({
      direccion: '127.0.0.1',
      texto: JSON.stringify(a),
    }))
    const puerto = puertoPc
    if (!puerto) return respuestas
    const s = createSocket('udp4')
    s.on('message', (m, quien) => respuestas.push({ direccion: quien.address, texto: m.toString('utf8') }))
    await new Promise<void>((listo) => s.bind(0, '127.0.0.1', () => listo()))
    s.send(mensaje, puerto, '127.0.0.1')
    await new Promise((listo) => setTimeout(listo, 400))
    s.close()
    return respuestas
  })
})

test.afterEach(async () => {
  await pc?.cerrar()
  await pagina?.context().close()
  await rm(dir, { recursive: true, force: true })
})

const puertoDe = (direccion: string) => Number(direccion.split(':')[1])

test('emparejar escribiendo solo el código: la app encuentra la PC', async () => {
  await pagina.goto('http://localhost/')
  const e = await celular.emparejar()
  if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)

  // Primero sin la PC en la red: no la encuentra y dice qué hacer.
  await pagina.getByRole('button', { name: 'Escribir el código' }).click()
  await pagina.getByLabel('Código', { exact: true }).fill(e.codigo)
  await expect(pagina.getByPlaceholder('192.168.1.34')).toHaveValue('')
  await pagina.getByRole('button', { name: 'Emparejar', exact: true }).click()
  await expect(pagina.getByText('No encuentro tu PC')).toBeVisible()
  await expect(pagina.getByText(/escribe la dirección que la PC muestra/)).toBeVisible()
  await pagina.screenshot({ path: 'test-results/busqueda-movil-no-la-encuentra.png' })

  // Con la PC contestando: Reintentar la encuentra y empareja.
  puertoPc = puertoDe(e.direccion)
  await pagina.getByRole('button', { name: 'Reintentar' }).click()
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()
  expect((await celular.estado()).tipo).toBe('emparejado')
  const guardado = await pagina.evaluate(() => localStorage.getItem('CapacitorStorage.vinculo'))
  expect(JSON.parse(guardado ?? '{}').direcciones).toEqual([e.direccion])
})

test('la PC cambió de dirección: la app la vuelve a encontrar y se queda con la nueva', async () => {
  await pagina.goto('http://localhost/')
  const e = await celular.emparejar()
  if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)
  await pagina.getByRole('button', { name: 'Escribir el código' }).click()
  await pagina.getByLabel('Código', { exact: true }).fill(e.codigo)
  await pagina.getByPlaceholder('192.168.1.34').fill(e.direccion)
  await pagina.getByRole('button', { name: 'Emparejar', exact: true }).click()
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()
  expect(buscadas).toBe(0)

  // El router le dio otra dirección a la PC: lo guardado apunta a una vieja, donde ya no hay nadie.
  await pagina.evaluate(() => {
    const v = JSON.parse(localStorage.getItem('CapacitorStorage.vinculo') ?? '{}')
    v.direcciones = ['127.0.0.1:9']
    localStorage.setItem('CapacitorStorage.vinculo', JSON.stringify(v))
  })
  // Otra Iridium en la misma Wi-Fi contesta también, pero no prueba tener la clave de este celular.
  ajenas = [{ iridium: 'pc', v: 1, puerto: 9, emparejando: false, nombre: null, prueba: '0'.repeat(64) }]
  puertoPc = puertoDe(e.direccion)
  await pagina.reload()
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()
  await expect(pagina.locator('.proy', { hasText: 'Alfa' })).toContainText('en desarrollo')
  await expect(pagina.getByText('Tu PC no responde')).toBeHidden()
  expect(buscadas).toBeGreaterThan(0)
  await pagina.screenshot({ path: 'test-results/busqueda-movil-la-encontro.png' })
  await expect
    .poll(
      async () =>
        JSON.parse((await pagina.evaluate(() => localStorage.getItem('CapacitorStorage.vinculo'))) ?? '{}')
          .direcciones,
    )
    .toEqual([e.direccion, '127.0.0.1:9'])

  // Lo que se abre después ya va a la nueva, sin volver a buscar.
  const antes = buscadas
  await pagina.getByRole('button', { name: /Alfa/ }).click()
  await expect(pagina.getByText('Probar la vista de fotos')).toBeVisible()
  expect(buscadas).toBe(antes)
})

test('sin la PC en ninguna parte: lo último visto y «Tu PC no responde»', async () => {
  await pagina.goto('http://localhost/')
  const e = await celular.emparejar()
  if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)
  await pagina.getByRole('button', { name: 'Escribir el código' }).click()
  await pagina.getByLabel('Código', { exact: true }).fill(e.codigo)
  await pagina.getByPlaceholder('192.168.1.34').fill(e.direccion)
  await pagina.getByRole('button', { name: 'Emparejar', exact: true }).click()
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()
  // Con los proyectos a la vista: si no, a veces se apagaba antes de que llegaran y no había nada visto que mostrar.
  await expect(pagina.locator('.proy', { hasText: 'Alfa' })).toContainText('en desarrollo')

  await celular.cerrar()
  pc = null
  await pagina.reload()
  await expect(pagina.getByText('Tu PC no responde')).toBeVisible({ timeout: 15_000 })
  await expect(pagina.locator('.proy', { hasText: 'Alfa' })).toContainText('en desarrollo')
  expect(buscadas).toBeGreaterThan(0)
})
