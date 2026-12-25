// AN-I17 (frente Android, T-9): compartir con Iridium desde otra app, con la app del celular en un navegador sin ventana
// contra el servidor del celular de verdad y proyectos en carpetas temporales. `iridiumPruebaCompartir` hace de la otra
// app; el menú Compartir de Android se prueba en el teléfono emulado (`tests/telefono/`).
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { extname, join, normalize, resolve } from 'node:path'
import { type Browser, chromium, expect, type Page, test } from '@playwright/test'
import type { Compartido } from '../../movil/src/compartido'
import type { TarjetaProyecto } from '../../src/compartido/puente'
import { anotarIdea, ideasDeProyecto, lugarDeSueltas } from '../../src/main/app/ideas'
import { Pendientes } from '../../src/main/app/pendientes'
import { ArchivoBorradores } from '../../src/main/infra/borradores'
import { archivoCelular } from '../../src/main/infra/celular'
import { redFalsa } from '../../src/main/infra/red-local'
import { Celular } from '../../src/main/puente/celular'
import { CONTEXTO_CIFRADO, certificadoDeLaPrueba, verCertificado } from './certificado-movil'

const ESTADO = `# Estado

## Preguntas abiertas
- **Q-7 — ¿La galería muestra una lista o una grilla?**
  Tipo: decisión
  Decide: cómo se ven las fotos.
  Opciones:
  A) Lista (recomendada: entra más) — sigo
  B) Grilla — la rehago

## Próximo paso
Seguir.
`

/** Una imagen de 1×1, como la que comparte otra app. */
const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
const ROTA = 'data:image/png;base64,AAAA'

let base: string
let dist: string
let navegador: Browser
let celular: Celular | null = null
let pagina: Page
let puerto: number
let pendientes: Pendientes
/** Lo que la PC pasó a Enlaces. */
let enlaces: { url: string; descripcion: string; en: string | null }[] = []

const ruta = (nombre: string) => join(base, nombre)
const trabajo = (nombre: string) => readFile(join(ruta(nombre), 'docs', 'trabajo.md'), 'utf8')

const tarjeta = (nombre: string): TarjetaProyecto => ({
  nombre,
  ruta: ruta(nombre),
  inicial: nombre.slice(0, 2),
  estado: 'en-desarrollo',
  descripcion: '',
  archivado: false,
  reemplazadoPor: null,
  icono: null,
  problema: null,
  hito: { numero: 7, nombre: 'Construcción', proximoPaso: 'Probar la vista de fotos' },
  preguntas: { sinResponder: 3, frenan: 1, respondidas: 0 },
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

/** La PC: el servidor en el mismo puerto cada vez, como en la casa. */
async function prenderPc(): Promise<Celular> {
  const c = new Celular({
    certificado: certificadoDeLaPrueba,
    archivo: archivoCelular(join(base, '.datos', 'celular.json')),
    red: redFalsa('falso'),
    puerto,
    version: '9.9.9',
    proyectos: async () => ({
      tipo: 'lista',
      raiz: base,
      proyectos: [tarjeta('Alfa'), tarjeta('Beta')],
      iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
    }),
    preguntas: (r) => pendientes.proyecto(r),
    responder: (r, p) => pendientes.responder(r, p),
    pegar: (r, c, f) => pendientes.pegarImagen(r, c, f.mime, f.base64),
    ideas: (r) => ideasDeProyecto(r ?? lugarDeSueltas(join(base, 'Ideas'))),
    anotar: (r, escrito, imagenes) =>
      anotarIdea(
        r ?? lugarDeSueltas(join(base, 'Ideas')),
        escrito,
        undefined,
        imagenes,
        async (url, descripcion) => {
          enlaces.push({ url, descripcion, en: r })
          return { tipo: 'ok', codigo: 'e1' }
        },
      ),
    alCambio: () => {},
    registrar: () => {},
  })
  await c.arrancar()
  celular = c
  return c
}

async function apagarPc() {
  await celular?.cerrar()
  celular = null
}

type VentanaDePrueba = Window & {
  iridiumPruebaCompartir?: (c: Partial<Compartido>) => void
  iridiumPruebaCartel?: string
}
const compartir = (c: Partial<Compartido>) =>
  pagina.evaluate((x) => (window as VentanaDePrueba).iridiumPruebaCompartir?.(x), c)
const idea = () => pagina.getByLabel('La idea')
const anotando = () => pagina.getByRole('heading', { name: 'Anotar una idea' })
const guardar = () => pagina.getByRole('button', { name: 'Guardar la idea' }).click()

async function emparejar() {
  const e = await celular?.emparejar()
  if (e?.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e?.tipo}`)
  await pagina.getByRole('button', { name: 'Escribir el código' }).click()
  await pagina.getByLabel('Código', { exact: true }).fill(e.codigo)
  await pagina.getByPlaceholder('192.168.1.34').fill(e.direccion)
  await pagina.getByRole('button', { name: 'Emparejar', exact: true }).click()
}
/** Emparejada y con los proyectos a la vista. */
async function lista() {
  await emparejar()
  await expect(pagina.getByRole('button', { name: /Alfa/ })).toBeVisible()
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
  base = await mkdtemp(join(tmpdir(), 'iridium-compartir-movil-'))
  await mkdir(join(base, '.datos'), { recursive: true })
  await mkdir(join(base, 'Ideas'), { recursive: true })
  for (const nombre of ['Alfa', 'Beta']) {
    await mkdir(join(ruta(nombre), 'docs'), { recursive: true })
    await writeFile(join(ruta(nombre), 'docs', 'estado.md'), ESTADO)
    await writeFile(join(ruta(nombre), 'docs', 'README.md'), '# Docs\n\n**Framework:** 2026-12-01\n')
    await writeFile(
      join(ruta(nombre), 'docs', 'trabajo.md'),
      '# Trabajo\n\n## T-3 — Exportar como zip\nEstado: pendiente · Fecha: 2026-11-28 · Idea: usuario\n',
    )
  }
  pendientes = new Pendientes(new ArchivoBorradores(join(base, '.datos', 'borradores.json')))
  puerto = await puertoLibre()
  const contexto = await navegador.newContext({
    ...CONTEXTO_CIFRADO,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  })
  await verCertificado(contexto)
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

  enlaces = []
  await prenderPc()
  await pagina.goto('http://localhost/')
})

test.afterEach(async () => {
  await apagarPc()
  await pagina?.context().close()
  await rm(base, { recursive: true, force: true })
})

test('un texto con título abre Anotar y queda como idea en el proyecto elegido', async () => {
  await lista()
  await compartir({ asunto: 'Ordenar fotos', texto: 'Por fecha y por lugar' })
  await expect(anotando()).toBeVisible()
  await expect(idea()).toHaveValue('Ordenar fotos\nPor fecha y por lugar')
  await pagina.getByLabel('Dónde').selectOption({ label: 'Beta' })
  expect(await trabajo('Beta')).not.toContain('Ordenar fotos')
  await guardar()
  await expect.poll(() => trabajo('Beta')).toContain('## T-4 — Ordenar fotos')
  expect(await readFile(join(ruta('Beta'), 'docs', 'ideas', 'T-4.md'), 'utf8')).toContain(
    'Por fecha y por lugar',
  )
  // Se ve en la lista, y el cartel dice dónde quedó.
  await expect(pagina.getByRole('heading', { name: 'Ideas' })).toBeVisible()
  await expect(pagina.getByText('Ordenar fotos')).toBeVisible()
  expect(await pagina.evaluate(() => (window as VentanaDePrueba).iridiumPruebaCartel)).toBe('Anotado en Beta')
  // La próxima empieza en el último proyecto usado.
  await compartir({ texto: 'Otra' })
  await expect(pagina.getByLabel('Dónde').locator('option:checked')).toHaveText('Beta')
})

test('las fotos llegan con su idea; se dice la que no se pudo abrir y las que no entran', async () => {
  await lista()
  await compartir({ fotos: [PIXEL, ROTA, PIXEL] })
  await expect(pagina.getByRole('img', { name: /^Foto/ })).toHaveCount(2)
  await expect(pagina.getByText('Algo de lo que compartiste no se pudo abrir')).toBeVisible()
  await idea().fill('Como en el cuaderno')
  await guardar()
  await expect.poll(() => trabajo('Alfa')).toContain('## T-4 — Como en el cuaderno')
  await expect.poll(() => readdir(join(ruta('Alfa'), 'docs', 'ideas', 'T-4')).catch(() => [])).toHaveLength(2)
  await compartir({ fotos: [PIXEL, PIXEL, PIXEL, PIXEL, PIXEL], demas: 3 })
  await expect(pagina.getByRole('img', { name: /^Foto/ })).toHaveCount(5)
  await expect(pagina.getByText('Van hasta 5 fotos por idea')).toBeVisible()
  await pagina.screenshot({ path: 'test-results/an17-fotos.png' })
  // Algo que no es texto ni foto.
  await pagina.goBack()
  await compartir({})
  await expect(pagina.getByText('no trae nada que se pueda anotar')).toBeVisible()
  await expect(pagina.getByRole('button', { name: 'Guardar la idea' })).toBeDisabled()
})

test('un enlace va a revisar y Anotar lo dice; con una foto es una idea que lo nombra', async () => {
  await lista()
  await compartir({ asunto: 'La guía', texto: 'https://ejemplo.org/guia' })
  await expect(idea()).toHaveValue('https://ejemplo.org/guia')
  await expect(pagina.getByText('Un enlace queda para revisar')).toBeVisible()
  await pagina.screenshot({ path: 'test-results/an17-enlace.png' })
  await guardar()
  await expect
    .poll(() => enlaces)
    .toEqual([{ url: 'https://ejemplo.org/guia', descripcion: '', en: ruta('Alfa') }])
  await compartir({ texto: 'https://ejemplo.org/guia', fotos: [PIXEL] })
  await expect(pagina.getByRole('img', { name: 'Foto 1' })).toBeVisible()
  await expect(pagina.getByText('Un enlace queda para revisar')).toHaveCount(0)
  await guardar()
  await expect.poll(() => trabajo('Alfa')).toContain('## T-4 — Foto de ejemplo.org: https://ejemplo.org/guia')
  expect(enlaces).toHaveLength(1)
})

test('sin la PC queda en espera y sale una sola vez cuando vuelve', async () => {
  await lista()
  await apagarPc()
  await compartir({ texto: 'Una idea del tren', fotos: [PIXEL] })
  await expect(pagina.getByRole('img', { name: 'Foto 1' })).toBeVisible()
  await guardar()
  await expect(pagina.getByText(/En espera ·/)).toBeVisible({ timeout: 15_000 })
  await prenderPc()
  await pagina.getByRole('button', { name: 'Reintentar' }).click()
  await expect.poll(() => trabajo('Alfa')).toContain('Una idea del tren')
  await expect(pagina.getByText(/En espera ·/)).toHaveCount(0)
  expect((await trabajo('Alfa')).match(/Una idea del tren/g)).toHaveLength(1)
})

test('compartir encima de una idea o de una pregunta a medio escribir no las pierde', async () => {
  await lista()
  await compartir({ texto: 'La primera', fotos: [PIXEL] })
  await expect(pagina.getByRole('img', { name: 'Foto 1' })).toBeVisible()
  await idea().fill('La primera, con más')
  await pagina.getByLabel('Dónde').selectOption({ label: 'Beta' })
  await compartir({ texto: 'La segunda' })
  await expect(idea()).toHaveValue('La segunda')
  await expect(pagina.getByRole('img', { name: 'Foto 1' })).toHaveCount(0)
  await guardar()
  await expect(idea()).toHaveValue('La primera, con más')
  await expect(pagina.getByRole('img', { name: 'Foto 1' })).toBeVisible()
  await expect(pagina.getByLabel('Dónde').locator('option:checked')).toHaveText('Beta')
  await expect.poll(() => trabajo('Alfa')).toContain('La segunda')
  await guardar()
  await expect.poll(() => trabajo('Beta')).toContain('La primera, con más')
  await expect(anotando()).toHaveCount(0)

  await pagina
    .getByRole('navigation', { name: 'Secciones' })
    .getByRole('button', { name: /Bandeja/ })
    .click()
  await pagina.locator('.q', { hasText: '¿La galería' }).first().click()
  await pagina.getByLabel('Nota').fill('A medio escribir')
  await compartir({ texto: 'La tercera' })
  await expect(idea()).toHaveValue('La tercera')
  await pagina.getByRole('button', { name: 'Cerrar sin guardar' }).click()
  await expect(pagina.getByLabel('Nota')).toHaveValue('A medio escribir')
})

test('sin emparejar espera, y al emparejar abre Anotar; dos seguidas se atienden las dos', async () => {
  await compartir({ texto: 'Antes de emparejar' })
  await compartir({ texto: 'Y otra' })
  await expect(pagina.getByText('Lo que compartiste te espera')).toBeVisible()
  await emparejar()
  await expect(anotando()).toBeVisible()
  await expect(idea()).toHaveValue('Y otra')
  await expect(pagina.getByLabel('Dónde').locator('option:checked')).toHaveText('Alfa')
  await guardar()
  await expect(idea()).toHaveValue('Antes de emparejar')
  await guardar()
  await expect.poll(() => trabajo('Alfa')).toMatch(/Y otra[\s\S]*Antes de emparejar/)
})
