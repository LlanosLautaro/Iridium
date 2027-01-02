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
import type { Enlace } from '../../src/compartido/enlaces'
import type { ResultadoAnotarIdea } from '../../src/compartido/ideas'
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
let enlaces: { id: string; url: string; descripcion: string; en: string | null }[] = []

const enlaceGuardado = (id: string, url: string) =>
  ({ id, url, estado: 'por-ver', anotado: new Date().toISOString(), proyectos: [] }) as unknown as Enlace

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
  framework: { avisos: [] },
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
    ideas: async (r) => {
      const i = await ideasDeProyecto(r ?? lugarDeSueltas(join(base, 'Ideas')))
      const lista = enlaces.filter((e) => e.en === r).map((e) => enlaceGuardado(e.id, e.url))
      return i.tipo === 'ok' ? { ...i, enlaces: { carpeta: null, lista, error: null } } : i
    },
    anotar: (r, escrito, imagenes) =>
      anotarIdea(
        r ?? lugarDeSueltas(join(base, 'Ideas')),
        escrito,
        undefined,
        imagenes,
        async (url, descripcion) => {
          const id = `e${enlaces.length + 1}`
          enlaces.push({ id, url, descripcion, en: r })
          return { tipo: 'enlace', resultado: { enlace: enlaceGuardado(id, url) } } as ResultadoAnotarIdea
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
}
const compartir = (c: Partial<Compartido>) =>
  pagina.evaluate((x) => (window as VentanaDePrueba).iridiumPruebaCompartir?.(x), c)
const eligiendo = () => pagina.getByRole('heading', { name: 'Enviar a…' })
const traes = () => pagina.locator('.traes')
const destino = (nombre: string) => pagina.locator('.destino', { hasText: nombre })
const foto = () => pagina.getByRole('img', { name: /^Foto/ })
const titulo = (t: string) => pagina.getByRole('heading', { name: t })
const boton = (t: string) => pagina.getByRole('button', { name: t, exact: true })
/** Elige un destino, comprueba lo que dice de él y envía. */
async function enviarA(nombre: string, queda: string, nota = '') {
  await expect(destino(nombre)).toContainText(`Queda como ${queda}`)
  await destino(nombre).click()
  if (nota) await pagina.getByLabel('Nota').fill(nota)
  await boton(`Enviar a ${nombre}`).click()
}
const sueltas = () =>
  readdir(join(base, 'Ideas')).then(async (n) => {
    const textos = await Promise.all(
      n.filter((x) => x.endsWith('.md')).map((x) => readFile(join(base, 'Ideas', x), 'utf8')),
    )
    return textos.join('\n')
  })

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

test('un texto con título: se ve lo que traes, se elige y queda como idea; Ver la muestra marcada', async () => {
  await lista()
  await compartir({ asunto: 'Ordenar fotos', texto: 'Por fecha y por lugar' })
  await expect(eligiendo()).toBeVisible()
  await expect(traes()).toContainText('Ordenar fotos')
  await expect(traes()).toContainText('Por fecha y por lugar')
  await expect(destino('Enlaces por revisar')).toBeDisabled()
  await expect(destino('Enlaces por revisar')).toContainText('Solo para enlaces')
  await expect(boton('Elige a dónde va')).toBeDisabled()
  await pagina.screenshot({ path: 'test-results/t479-texto.png' })
  expect(await trabajo('Beta')).not.toContain('Ordenar fotos')
  await enviarA('Beta', 'idea', 'Lo vi en otra app')
  await expect(titulo('Enviado a Beta')).toBeVisible()
  await expect(pagina.getByText('Ya está en tu PC, en Beta › Ideas.')).toBeVisible()
  await pagina.screenshot({ path: 'test-results/t479-enviado.png' })
  expect(await trabajo('Beta')).toContain('## T-4 — Ordenar fotos')
  expect(await readFile(join(ruta('Beta'), 'docs', 'ideas', 'T-4.md'), 'utf8')).toContain(
    'Por fecha y por lugar\nLo vi en otra app',
  )
  await boton('Ver en Beta').click()
  await expect(pagina.locator('.idea', { hasText: 'Recién enviado' })).toContainText('Ordenar fotos')
  await pagina.screenshot({ path: 'test-results/t479-ver.png' })
  await pagina.goBack()
  await expect(titulo('Enviado a Beta')).toBeVisible()
  await boton('Listo').click()
  await expect(pagina.getByRole('heading', { name: 'Ideas' })).toBeVisible()
  // El último usado va primero.
  await compartir({ texto: 'Otra' })
  await expect(pagina.getByLabel('Tus proyectos').locator('.nombre')).toHaveText(['Beta', 'Alfa'])
})

test('una foto y varias, a un proyecto y a las ideas sueltas; se dice lo que no entró', async () => {
  await lista()
  await compartir({ fotos: [PIXEL, ROTA, PIXEL] })
  await expect(foto()).toHaveCount(2)
  await expect(pagina.getByText('Algo de lo que compartiste no se pudo abrir')).toBeVisible()
  await expect(destino('Enlaces por revisar')).toContainText('sin fotos')
  await enviarA('Alfa', 'idea', 'Como en el cuaderno')
  await expect(titulo('Enviado a Alfa')).toBeVisible()
  expect(await trabajo('Alfa')).toContain('## T-4 — Como en el cuaderno')
  expect(await readdir(join(ruta('Alfa'), 'docs', 'ideas', 'T-4'))).toHaveLength(2)
  await compartir({ fotos: [PIXEL] })
  await expect(foto()).toHaveCount(1)
  await enviarA('Ideas sueltas', 'idea')
  await expect(titulo('Enviado a Ideas sueltas')).toBeVisible()
  await expect(foto()).toHaveCount(1)
  expect(await sueltas()).toContain('Imagen pegada')
  await boton('Ver en Ideas sueltas').click()
  await expect(pagina.locator('.idea', { hasText: 'Recién enviado' })).toContainText('Imagen pegada')
  await compartir({ fotos: [PIXEL, PIXEL, PIXEL, PIXEL, PIXEL], demas: 3 })
  await expect(foto()).toHaveCount(5)
  await expect(pagina.getByText('Van hasta 5 fotos por idea')).toBeVisible()
  await pagina.screenshot({ path: 'test-results/t479-fotos.png' })
  // Algo que no es texto ni foto.
  await compartir({})
  await expect(pagina.getByText('no trae nada que se pueda enviar')).toBeVisible()
  await expect(pagina.locator('.destino')).toHaveCount(0)
})

test('un enlace: a un proyecto y a Enlaces queda por revisar; a las sueltas, como idea', async () => {
  await lista()
  const url = 'https://ejemplo.org/guia'
  await compartir({ asunto: 'La guía', texto: url })
  await expect(traes()).toContainText('Un enlace de ejemplo.org')
  await enviarA('Alfa', 'enlace por revisar')
  await expect(titulo('Enviado a Alfa')).toBeVisible()
  await expect(traes()).toContainText('Quedó como enlace por revisar')
  await compartir({ texto: `Mira esto: ${url}/2` })
  await enviarA('Enlaces por revisar', 'enlace por revisar', 'Para la portada')
  await expect(pagina.getByText('en Iridium › Enlaces.')).toBeVisible()
  await pagina.screenshot({ path: 'test-results/t479-enlace.png' })
  expect(enlaces).toMatchObject([
    { url, descripcion: '', en: ruta('Alfa') },
    { url: `${url}/2`, descripcion: 'Mira esto:\nPara la portada', en: null },
  ])
  await boton('Ver en Enlaces por revisar').click()
  await expect(titulo('Enlaces por revisar')).toBeVisible()
  await expect(pagina.locator('.idea', { hasText: 'Recién enviado' })).toContainText('ejemplo.org')
  await compartir({ texto: url })
  await enviarA('Ideas sueltas', 'idea')
  await expect(titulo('Enviado a Ideas sueltas')).toBeVisible()
  expect(await sueltas()).toContain(`Enlace de ejemplo.org: ${url}`)
  expect(enlaces).toHaveLength(2)
})

test('sin la PC queda en espera y sale una sola vez cuando vuelve', async () => {
  await lista()
  await apagarPc()
  await compartir({ texto: 'Una idea del tren', fotos: [PIXEL] })
  await expect(foto()).toBeVisible()
  await enviarA('Alfa', 'idea')
  await expect(titulo('En espera para Alfa')).toBeVisible({ timeout: 15_000 })
  await prenderPc()
  await boton('Listo').click()
  await expect(pagina.getByText(/En espera ·/)).toBeVisible()
  await pagina.getByRole('button', { name: 'Reintentar' }).click()
  await expect.poll(() => trabajo('Alfa')).toContain('Una idea del tren')
  await expect(pagina.getByText(/En espera ·/)).toHaveCount(0)
  expect((await trabajo('Alfa')).match(/Una idea del tren/g)).toHaveLength(1)
})

test('si la PC no lo acepta, dice por qué y se elige otro destino con todo puesto', async () => {
  await lista()
  await compartir({ texto: 'Lo del cuaderno', fotos: [PIXEL] })
  await expect(foto()).toBeVisible()
  // La PC todavía no avisó que Alfa dejó de seguir el framework.
  await writeFile(join(ruta('Alfa'), 'docs', 'README.md'), '# Docs\n')
  await enviarA('Alfa', 'idea', 'con su nota')
  await expect(titulo('No se pudo enviar a Alfa')).toBeVisible()
  await expect(pagina.getByText('no sigue el framework')).toBeVisible()
  await boton('Elegir otro destino').click()
  await expect(foto()).toBeVisible()
  await expect(pagina.getByLabel('Nota')).toHaveValue('con su nota')
  await enviarA('Beta', 'idea')
  await expect(titulo('Enviado a Beta')).toBeVisible()
  expect(await trabajo('Beta')).toContain('Lo del cuaderno')
  await boton('Listo').click()
  await expect(pagina.getByText('No se guardó')).toHaveCount(0)
})

test('compartir encima de algo a medias no lo pierde, y al terminar se vuelve a eso', async () => {
  await lista()
  await compartir({ texto: 'La primera', fotos: [PIXEL] })
  await expect(foto()).toBeVisible()
  await destino('Beta').click()
  await pagina.getByLabel('Nota').fill('con más')
  await compartir({ texto: 'La segunda' })
  await expect(traes()).toContainText('La segunda')
  await expect(foto()).toHaveCount(0)
  await enviarA('Alfa', 'idea')
  await expect(titulo('Enviado a Alfa')).toBeVisible()
  await pagina.goBack()
  await expect(traes()).toContainText('La primera')
  await expect(foto()).toBeVisible()
  await expect(pagina.getByLabel('Nota')).toHaveValue('con más')
  await boton('Enviar a Beta').click()
  await expect(titulo('Enviado a Beta')).toBeVisible()
  expect(await trabajo('Alfa')).toContain('La segunda')
  expect(await trabajo('Beta')).toContain('La primera')
  await boton('Listo').click()

  // Una idea anotada a mano.
  await pagina.getByRole('button', { name: 'Anotar' }).click()
  await pagina.getByLabel('La idea').fill('A mano')
  await compartir({ texto: 'La tercera' })
  await boton('Cerrar sin enviar').click()
  await expect(pagina.getByLabel('La idea')).toHaveValue('A mano')
  await boton('Cerrar sin guardar').click()

  await pagina
    .getByRole('navigation', { name: 'Secciones' })
    .getByRole('button', { name: /Bandeja/ })
    .click()
  await pagina.locator('.q', { hasText: '¿La galería' }).first().click()
  await pagina.getByLabel('Nota').fill('A medio escribir')
  await compartir({ texto: 'La cuarta' })
  await enviarA('Alfa', 'idea')
  await expect(titulo('Enviado a Alfa')).toBeVisible()
  await boton('Listo').click()
  await expect(pagina.getByLabel('Nota')).toHaveValue('A medio escribir')
})

test('sin emparejar espera, y al emparejar se elige; dos seguidas se atienden las dos', async () => {
  await compartir({ texto: 'Antes de emparejar' })
  await compartir({ texto: 'Y otra' })
  await expect(pagina.getByText('Lo que compartiste te espera')).toBeVisible()
  await emparejar()
  await expect(traes()).toContainText('Y otra')
  await enviarA('Alfa', 'idea')
  await boton('Listo').click()
  await expect(traes()).toContainText('Antes de emparejar')
  await enviarA('Alfa', 'idea')
  await expect(titulo('Enviado a Alfa')).toBeVisible()
  expect(await trabajo('Alfa')).toMatch(/Y otra[\s\S]*Antes de emparejar/)
})
