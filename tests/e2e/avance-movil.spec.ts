// Lo que avanzó solo, en el celular (frente Android, `ux.md` › Proyectos): la app en un navegador sin ventana, en
// tamaño de teléfono, contra el servidor del celular de verdad. Cada fila dice en verde, con el robot, lo que avanza
// solo ahora (cortado con «…» si es largo) y un proyecto por dentro muestra Avanzó solo: lo de ahora y los pasos de
// hoy con su hora. Como `an1-movil.spec.ts`: el Edge de Windows y la app armada (`movil/dist`).
import { execFileSync } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { extname, join, normalize, resolve } from 'node:path'
import { type Browser, chromium, expect, type Page, test } from '@playwright/test'
import type { EstadoCelular } from '../../src/compartido/celular'
import type { RenglonArranqueVista, TarjetaProyecto } from '../../src/compartido/puente'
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

/** Un paso que tomó hoy el avance solo en Alfa, a esa hora de la PC. */
const hoyA = (h: number, m: number) => {
  const d = new Date()
  d.setHours(h, m, 0, 0)
  return d.getTime()
}
const renglon = (
  cuando: number,
  texto: string,
  estado: 'trabajando' | 'terminada' | 'detenida',
): RenglonArranqueVista => ({
  cuando,
  resultado: 'arranco',
  proyecto: { ruta: 'C:\\Proyectos\\Alfa', nombre: 'Alfa', estado, preguntas: 0, frenan: 0 },
  avance: { frente: 'paquetes', texto },
})

/** El ícono de Beta (T-241): un círculo violeta. */
const ICONO = `data:image/svg+xml;base64,${Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="5" fill="#8b5cf6"/></svg>',
).toString('base64')}`

let dir: string
/** La app armada; se sirve como `http://localhost/`, la misma página que dentro del APK. */
let dist: string
let navegador: Browser
let celular: Celular
let pc: Celular | null = null
let pagina: Page

test.beforeAll(async () => {
  const movil = resolve('movil')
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
            proximoPaso: 'Migrar los paquetes guardados al formato nuevo',
            frente: { nombre: 'Paquetes', paso: '7. Construcción' },
          },
          preguntas: { sinResponder: 2, frenan: 1, respondidas: 0 },
        }),
        tarjeta('Beta', { preguntas: { sinResponder: 1, frenan: 0, respondidas: 0 }, icono: ICONO }),
        tarjeta('Gamma, un proyecto con un nombre bastante largo'),
      ],
      iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
    }),
    preguntas: async (ruta) => ({ tipo: 'ok', ruta, pendientes: [] }),
    responder: async () => ({ tipo: 'no-esta' }),
    ideas: async () => ({ tipo: 'ok', ideas: [] }),
    anotar: async () => ({ tipo: 'error', mensaje: 'sin ideas' }),
    // Alfa avanza solo ahora y ya hizo dos pasos hoy (uno se cortó); Gamma, en una copia en paralelo.
    avance: async () => ({
      vivos: [
        { proyecto: 'C:\\Proyectos\\Alfa', paso: 'La migración de los paquetes' },
        {
          proyecto: 'C:\\Proyectos\\Gamma, un proyecto con un nombre bastante largo',
          paso: 'Las fuentes de la exploración, con todo lo que se encontró en la semana',
        },
      ],
      renglones: [
        renglon(hoyA(8, 12), 'Leer los paquetes guardados y contar los que cambian', 'terminada'),
        renglon(hoyA(7, 40), 'Las pruebas de la migración', 'detenida'),
        renglon(hoyA(14, 0), 'La migración de los paquetes', 'trabajando'),
      ],
      ahora: Date.now(),
      // En Beta trabaja una IA tuya (T-240).
      tuyas: ['C:\\Proyectos\\Beta'],
    }),
    // El ícono de Beta va tal cual: achicarlo es de Electron (T-241).
    achicarIcono: (icono) => icono,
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

test('cada fila dice lo que avanza solo y un proyecto, lo que avanzó hoy', async () => {
  await pagina.goto('http://localhost/')
  const e = await celular.emparejar()
  if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)
  await pagina.getByRole('button', { name: 'Escribir el código' }).click()
  await pagina.getByLabel('Código', { exact: true }).fill(e.codigo)
  await pagina.getByPlaceholder('192.168.1.34').fill(e.direccion)
  await pagina.getByRole('button', { name: 'Emparejar', exact: true }).click()
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()

  // La marca, en Alfa y en Gamma; Beta no avanza.
  await expect(pagina.getByText('Avanza solo: La migración de los paquetes')).toBeVisible()
  await expect(pagina.locator('.proy .avanza')).toHaveCount(2)
  await expect(pagina.getByRole('button', { name: /Beta/ }).locator('.avanza')).toHaveCount(0)
  // Beta, con su ícono en vez de la inicial y «Trabajando» (T-240, T-241); los otros, con la inicial y sin la señal.
  const beta = pagina.getByRole('button', { name: /Beta/ })
  await expect(beta.locator('.logo img')).toHaveAttribute('src', ICONO)
  await expect(beta.locator('.trabaja')).toHaveText('Trabajando')
  await expect(pagina.locator('.proy .trabaja')).toHaveCount(1)
  await expect(pagina.getByRole('button', { name: /Alfa/ }).locator('.logo')).toHaveText('Al')
  // Lo largo no se sale de la fila: se corta con «…».
  const larga = pagina.locator('.proy .avanza > span').nth(1)
  const { ancho, entero } = await larga.evaluate((el) => ({ ancho: el.clientWidth, entero: el.scrollWidth }))
  expect(entero).toBeGreaterThan(ancho)
  await pagina.screenshot({ path: 'test-results/avance-movil-proyectos.png' })

  // Alfa por dentro: lo de ahora primero y los pasos de hoy, el más nuevo primero, con su hora.
  await pagina.getByRole('button', { name: /Alfa/ }).click()
  await expect(pagina.getByRole('heading', { name: 'Avanzó solo' })).toBeVisible()
  const pasos = pagina.locator('.paso-hecho')
  await expect(pasos).toHaveCount(3)
  await expect(pasos.nth(0)).toContainText('Ahora: La migración de los paquetes')
  await expect(pasos.nth(0)).toContainText('en curso')
  await expect(pasos.nth(1)).toContainText('Leer los paquetes guardados y contar los que cambian')
  await expect(pasos.nth(1)).toContainText('08:12')
  await expect(pasos.nth(2)).toContainText('07:40 · se cortó')
  await pagina.screenshot({ path: 'test-results/avance-movil-proyecto.png', fullPage: true })

  // Beta no avanzó hoy: no muestra la sección.
  await pagina.goBack()
  await pagina.getByRole('button', { name: /Beta/ }).click()
  await expect(pagina.getByRole('heading', { name: 'Te esperan' })).toBeVisible()
  await expect(pagina.getByRole('heading', { name: 'Avanzó solo' })).toHaveCount(0)
})
