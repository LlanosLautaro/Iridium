// Una idea abierta en el celular (T-320, AN-I9): la app en un navegador sin ventana, con el tamaño de un teléfono, contra
// el servidor del celular de verdad y un proyecto en una carpeta temporal. Se lee entera, se aprueba, se rechaza con su
// porqué y se comenta; con la PC apagada queda En espera y sale sola; y lo que cambió en la PC no se pisa.
import { execFileSync } from 'node:child_process'
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { extname, join, normalize, resolve } from 'node:path'
import { type Browser, chromium, expect, type Page, test } from '@playwright/test'
import type { TarjetaProyecto } from '../../src/compartido/puente'
import {
  anotarIdea,
  cambiarEstadoIdea,
  comentarIdea,
  ideasDeProyecto,
  leerNotaIdea,
  lugarDeSueltas,
  motivoDeRechazo,
} from '../../src/main/app/ideas'
import { Pendientes } from '../../src/main/app/pendientes'
import { ArchivoBorradores } from '../../src/main/infra/borradores'
import { archivoCelular } from '../../src/main/infra/celular'
import { redFalsa } from '../../src/main/infra/red-local'
import { Celular } from '../../src/main/puente/celular'
import { CONTEXTO_CIFRADO, certificadoDeLaPrueba, verCertificado } from './certificado-movil'

const ESTADO = `# Estado

**Última actualización:** 2026-12-06

## Preguntas abiertas
(ninguna)

## Próximo paso
Seguir.
`

const TRABAJO = `# Trabajo

## T-3 — Marcar en rojo las piezas que cambian
Estado: nueva · Fecha: 2026-11-28 · Idea: usuario
Evaluada el 2026-11-29: es del comparador, mediana, y puede ir directo a hacerse.
Recomendación: aprobar — hoy comparas a ojo y se te pasan cambios chicos

## T-4 — Guardar lo último comparado
Estado: hecho · Fecha: 2026-11-20 · Idea: IA
Con **los dos** últimos.
`

const lugar = (r: string | null) => r ?? lugarDeSueltas(join(base, 'Ideas'))
const trabajo = () => readFile(join(ruta('Alfa'), 'docs', 'trabajo.md'), 'utf8')

let base: string
let dist: string
let navegador: Browser
let celular: Celular | null = null
let pagina: Page
let puerto: number
let pendientes: Pendientes

const ruta = (nombre: string) => join(base, nombre)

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
    ideas: (r) => ideasDeProyecto(r ?? lugarDeSueltas(join(base, 'Ideas'))),
    anotar: (r, escrito, imagenes) =>
      anotarIdea(r ?? lugarDeSueltas(join(base, 'Ideas')), escrito, undefined, imagenes),
    idea: {
      nota: (r, c) => leerNotaIdea(lugar(r), c),
      estado: (r, c, e) => cambiarEstadoIdea(lugar(r), c, e),
      motivo: (r, c, t) => motivoDeRechazo(lugar(r), c, t),
      comentar: (r, c, t) => comentarIdea(lugar(r), c, t),
    },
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
  base = await mkdtemp(join(tmpdir(), 'iridium-idea-movil-'))
  await mkdir(join(base, '.datos'), { recursive: true })
  await mkdir(join(base, 'Ideas'), { recursive: true })
  for (const nombre of ['Alfa', 'Beta']) {
    await mkdir(join(ruta(nombre), 'docs'), { recursive: true })
    await writeFile(join(ruta(nombre), 'docs', 'estado.md'), ESTADO)
    await writeFile(join(ruta(nombre), 'docs', 'README.md'), '# Docs\n\n**Framework:** 2026-12-01\n')
    await writeFile(join(ruta(nombre), 'docs', 'trabajo.md'), TRABAJO)
  }
  await mkdir(join(ruta('Alfa'), 'docs', 'ideas', 'T-3'), { recursive: true })
  await writeFile(
    join(ruta('Alfa'), 'docs', 'ideas', 'T-3.md'),
    'Que se vea **enseguida**, como en [esta guía](https://ejemplo.org/guia).\n\n![](T-3/foto.png)\n',
  )
  await cp(
    resolve('docs/evidencia/AN-I8/1-nueva.png'),
    join(ruta('Alfa'), 'docs', 'ideas', 'T-3', 'foto.png'),
  )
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

  // Emparejar escribiendo el código y la dirección.
  const pc = await prenderPc()
  await pagina.goto('http://localhost/')
  const e = await pc.emparejar()
  if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)
  await pagina.getByRole('button', { name: 'Escribir el código' }).click()
  await pagina.getByLabel('Código', { exact: true }).fill(e.codigo)
  await pagina.getByPlaceholder('192.168.1.34').fill(e.direccion)
  await pagina.getByRole('button', { name: 'Emparejar', exact: true }).click()
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()
})

test.afterEach(async () => {
  await apagarPc()
  await pagina?.context().close()
  await rm(base, { recursive: true, force: true })
})

/** Entra en las Ideas de Alfa, dentro del proyecto. */
async function irAIdeas() {
  await pagina.getByRole('button', { name: /Alfa/ }).first().click()
  await pagina.getByRole('navigation').getByRole('button', { name: /Ideas/ }).click()
}
const fila = (titulo: string) => pagina.locator('button.idea', { hasText: titulo })
const foto = (nombre: string) => pagina.screenshot({ path: `test-results/idea-${nombre}.png` })

test('leerla entera, aprobarla, rechazarla con su porqué y comentarla', async () => {
  await irAIdeas()
  await expect(fila('Marcar en rojo')).toContainText('Conviene aprobar')
  await foto('lista')
  await fila('Marcar en rojo').click()
  await expect(pagina.getByRole('heading', { name: 'Marcar en rojo las piezas que cambian' })).toBeVisible()
  await expect(pagina.locator('.nota-idea strong')).toHaveText('enseguida')
  await expect(pagina.getByRole('link', { name: 'esta guía' })).toBeVisible()
  await expect(pagina.getByAltText('Foto de la idea')).toBeVisible()
  await expect(pagina.getByRole('note')).toContainText('Hoy comparas a ojo')
  // Una foto alta no tapa la recomendación; tocarla la agranda.
  await expect(pagina.getByRole('note')).toBeInViewport()
  await foto('abierta')
  const alto = async () => (await pagina.getByAltText('Foto de la idea').boundingBox())?.height ?? 0
  const chica = await alto()
  await pagina.getByRole('button', { name: 'Agrandar la foto' }).click()
  expect(await alto()).toBeGreaterThan(chica * 1.5)
  await pagina.getByRole('button', { name: 'Achicar la foto' }).click()

  await pagina.getByRole('button', { name: 'Aprobar' }).click()
  await expect(pagina.getByRole('button', { name: 'Aprobada' })).toBeVisible()
  await expect.poll(trabajo).toContain('Estado: pendiente · Fecha: 2026-11-28')
  await pagina.getByRole('button', { name: 'Aprobada' }).click()
  await expect.poll(trabajo).toBe(TRABAJO)

  await pagina.getByRole('button', { name: 'Rechazar' }).click()
  await pagina.getByLabel('Por qué la rechazas').fill('ya no hace falta')
  await foto('rechazada')
  await pagina.getByRole('button', { name: 'Guardar' }).click()
  await expect.poll(trabajo).toMatch(/Rechazada el \d{4}-\d{2}-\d{2}: ya no hace falta/)

  // Lo escrito y no mandado sigue ahí al volver a abrirla; mandado, no.
  await pagina.getByLabel('Comentar esta idea').fill('Guárdala para después')
  await pagina.getByRole('button', { name: 'Volver' }).click()
  await expect(fila('Marcar en rojo')).toContainText('rechazada')
  await fila('Marcar en rojo').click()
  await expect(pagina.getByLabel('Comentar esta idea')).toHaveValue('Guárdala para después')
  await pagina.getByRole('button', { name: 'Comentar' }).click()
  await expect(pagina.getByRole('list', { name: 'Comentarios' })).toContainText('Tú · hoy')
  await expect(pagina.getByLabel('Comentar esta idea')).toHaveValue('')
  expect(await trabajo()).toMatch(/Comentario el \d{4}-\d{2}-\d{2}: Guárdala para después/)
  await foto('comentada')

  // Una hecha se lee y se comenta, sin decidirla.
  await pagina.getByRole('button', { name: 'Volver' }).click()
  await fila('Guardar lo último').click()
  await expect(pagina.locator('.nota-idea strong')).toHaveText('los dos')
  await expect(pagina.getByLabel('Comentar esta idea')).toBeVisible()
  await expect(pagina.getByRole('button', { name: 'Aprobar' })).toHaveCount(0)
})

test('sin la PC queda en espera y sale sola una vez; lo que cambió en la PC no se pisa', async () => {
  test.setTimeout(120_000)
  await irAIdeas()
  await fila('Marcar en rojo').click()
  await expect(pagina.getByAltText('Foto de la idea')).toBeVisible()
  await apagarPc()
  await pagina.getByRole('button', { name: 'Aprobar' }).click()
  await expect(pagina.getByRole('button', { name: 'Aprobada' })).toBeVisible()
  await pagina.getByLabel('Comentar esta idea').fill('Desde el colectivo')
  await pagina.getByRole('button', { name: 'Comentar' }).click()
  await expect(pagina.getByRole('list', { name: 'Comentarios' })).toContainText('Tú · en espera')
  await expect(pagina.getByText('Tu PC no responde')).toBeVisible({ timeout: 30_000 })
  await foto('en-espera')
  expect(await trabajo()).toBe(TRABAJO)

  await prenderPc()
  await pagina.getByRole('button', { name: 'Reintentar' }).click()
  await expect.poll(trabajo, { timeout: 30_000 }).toContain('Desde el colectivo')
  expect(await trabajo()).toContain('Estado: pendiente · Fecha: 2026-11-28')
  expect((await trabajo()).match(/Comentario el/g)).toHaveLength(1)
  await expect(pagina.getByRole('list', { name: 'Comentarios' })).toContainText('Tú · hoy')

  // Se decide sin la PC y, mientras tanto, en la PC pasa a otra cosa.
  await apagarPc()
  await pagina.getByRole('button', { name: 'Rechazar' }).click()
  await expect(pagina.getByText('Tu PC no responde')).toBeVisible({ timeout: 30_000 })
  await cambiarEstadoIdea(ruta('Alfa'), 'T-3', 'nueva')
  await prenderPc()
  await pagina.getByRole('button', { name: 'Reintentar' }).click()
  await expect(pagina.getByRole('alert')).toContainText('quedó lo de la PC', { timeout: 30_000 })
  await expect(pagina.getByRole('button', { name: 'Aprobar' })).toBeVisible()
  await foto('cambio')
  expect(await trabajo()).toContain('Estado: nueva · Fecha: 2026-11-28')
  await pagina.getByRole('button', { name: 'Entendido' }).click()
  await expect(pagina.getByRole('alert')).toHaveCount(0)

  // La app abierta de cero con la PC apagada: al volver la PC, sale sin tocar nada.
  await apagarPc()
  await pagina.reload()
  await irAIdeas()
  await fila('Marcar en rojo').click()
  await pagina.getByRole('button', { name: 'Aprobar' }).click()
  await expect(pagina.getByText('Tu PC no responde')).toBeVisible({ timeout: 30_000 })
  await prenderPc()
  await expect.poll(trabajo, { timeout: 40_000 }).toContain('Estado: pendiente · Fecha: 2026-11-28')
})
