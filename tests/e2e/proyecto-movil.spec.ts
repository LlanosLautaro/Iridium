// Un proyecto en el celular con su barra de abajo (frente Android, T-274, D-355, maqueta `movil-proyecto`): la app en
// un navegador sin ventana, en tamaño de teléfono, contra el servidor del celular de verdad y un proyecto con sus
// preguntas, ideas y maquetas en una carpeta temporal. Al entrar, la barra cambia a Pendientes, Chat, Ideas y Diseño y
// abre en Pendientes; Ideas trae las del proyecto con Anotar; Diseño, las maquetas por sección con su miniatura, y una
// se abre entera, con sus versiones, y se acerca con dos toques; la flecha vuelve a la lista y a la barra de siempre.
// Como `an1-movil.spec.ts`: el Edge de Windows y la app armada (`movil/dist`).
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { extname, join, normalize, resolve } from 'node:path'
import { type Browser, chromium, expect, type Page, test } from '@playwright/test'
import type { PendienteVista, TarjetaProyecto } from '../../src/compartido/puente'
import { vistaDiseno } from '../../src/main/app/diseno'
import { ideasDeProyecto } from '../../src/main/app/ideas'
import { archivoCelular } from '../../src/main/infra/celular'
import { ArchivoVistos } from '../../src/main/infra/diseno/vistos'
import { redFalsa } from '../../src/main/infra/red-local'
import { Celular } from '../../src/main/puente/celular'
import { CONTEXTO_CIFRADO, certificadoDeLaPrueba, verCertificado } from './certificado-movil'

let base: string
let dist: string
let navegador: Browser
let celular: Celular
let pagina: Page
let dibujadas: string[]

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
  preguntas: { sinResponder: 2, frenan: 1, respondidas: 0 },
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

const README = `# Diseño

## Pantallas
| Pantalla | Sección | Archivo | En la app |
|---|---|---|---|
| Comparar dos paquetes | Paquetes | pantallas/comparar.html | — |
| La lista de paquetes | Paquetes | pantallas/lista.html | 2026-12-02 10:30 |
| Inicio en el celular | Inicio | pantallas/movil-inicio.html | — |
`
const html = (titulo: string, hoja = '../tokens.css') =>
  `<!doctype html><html><head><link rel="stylesheet" href="${hoja}"></head><body><h1>${titulo}</h1></body></html>`

/** Lo que «dibuja» la PC: una pantalla de escritorio, alta para la entera, con el nombre del archivo. */
function dibujo(archivo: string, tam: string): string {
  const alto = tam === 'entera' ? 2400 : 900
  const tarjetas = Array.from({ length: tam === 'entera' ? 9 : 3 }, (_, i) => {
    const x = 400 + (i % 3) * 330
    const y = 220 + Math.floor(i / 3) * 260
    return `<rect x="${x}" y="${y}" width="300" height="220" rx="10" fill="none" stroke="#3a3a40" stroke-width="3"/>`
  }).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="${alto}" viewBox="0 0 1440 ${alto}">
<rect width="1440" height="${alto}" fill="#0c0c0d"/><rect width="320" height="${alto}" fill="#141416"/>
<rect x="40" y="60" width="200" height="18" rx="4" fill="#59c8ff"/><rect x="40" y="110" width="220" height="14" rx="4" fill="#2a2a2d"/>
<text x="400" y="140" font-family="Segoe UI" font-size="56" fill="#e8e8ea">${archivo}</text>${tarjetas}</svg>`
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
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
  base = await mkdtemp(join(tmpdir(), 'iridium-t274-movil-'))
  dibujadas = []
  const docs = join(ruta('Alfa'), 'docs')
  const d = join(docs, 'diseno')
  await mkdir(join(d, 'pantallas'), { recursive: true })
  await mkdir(join(d, 'versiones', 'comparar'), { recursive: true })
  await writeFile(join(d, 'README.md'), README)
  await writeFile(join(d, 'tokens.css'), ':root {\n  --fondo: #000; /* el fondo */\n}\n')
  await writeFile(join(d, 'pantallas', 'comparar.html'), html('Comparar'))
  await writeFile(join(d, 'pantallas', 'lista.html'), html('Lista'))
  await writeFile(join(d, 'pantallas', 'movil-inicio.html'), html('Inicio'))
  await writeFile(join(d, 'versiones', 'comparar', 'a.html'), html('A', '../../tokens.css'))
  await writeFile(
    join(docs, 'estado.md'),
    '# Estado del proyecto\n\n## Hito actual\n7 — Construcción — en curso\n',
  )
  await writeFile(join(docs, 'README.md'), '# Docs\n\n**Framework:** 2026-12-01\n')
  await writeFile(
    join(docs, 'trabajo.md'),
    [
      '# Trabajo',
      '',
      '## T-31 — Exportar un paquete armado como .zip para compartirlo',
      'Estado: pendiente · Fecha: 2026-11-28 · Idea: usuario',
      '',
      '## T-29 — Guardar qué paquetes se compararon la última vez',
      'Estado: nueva · Fecha: 2026-11-26 · Idea: IA',
      '',
    ].join('\n'),
  )
  await mkdir(join(ruta('Beta'), 'docs'), { recursive: true })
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
        ? [
            pendiente('Q-41', '¿Los paquetes viejos se migran solos o te pregunto uno por uno?', {
              frena: true,
            }),
            pendiente('Q-40', 'Prueba comparar dos paquetes lado a lado', { tipo: 'prueba' }),
          ]
        : [],
    }),
    responder: async () => ({ tipo: 'no-esta' }),
    ideas: async (r) => (r ? ideasDeProyecto(r) : { tipo: 'ok', ideas: [] }),
    anotar: async () => ({ tipo: 'error', mensaje: 'sin ideas' }),
    diseno: {
      vista: (r) => vistaDiseno(r, 'maqueta://prueba/', new ArchivoVistos(join(base, 'vistos.json'))),
      imagen: async (_r, archivo, _huella, tam) => {
        dibujadas.push(`${tam}:${archivo}`)
        return dibujo(archivo, tam)
      },
    },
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
})

test.afterEach(async () => {
  await celular?.cerrar()
  await pagina?.context().close()
  await rm(base, { recursive: true, force: true })
})

async function emparejarYEntrar() {
  await pagina.goto('http://localhost/')
  const e = await celular.emparejar()
  if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)
  await pagina.getByRole('button', { name: 'Escribir el código' }).click()
  await pagina.getByLabel('Código', { exact: true }).fill(e.codigo)
  await pagina.getByPlaceholder('192.168.1.34').fill(e.direccion)
  await pagina.getByRole('button', { name: 'Emparejar', exact: true }).click()
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()
  await pagina.getByRole('button', { name: /Alfa/ }).click()
}

const barra = () => pagina.getByRole('navigation', { name: 'Secciones de Alfa' })
const seccion = (nombre: string) => barra().getByRole('button', { name: new RegExp(nombre) })

test('abre en Pendientes con su barra; Ideas y Diseño del proyecto; la flecha vuelve a la barra de siempre', async () => {
  await emparejarYEntrar()

  // Pendientes: Ahora, Te esperan (con la cuenta de lo que frena) y la barra del proyecto en lugar de la de siempre.
  await expect(seccion('Pendientes')).toHaveAttribute('aria-current', 'page')
  await expect(pagina.getByRole('navigation', { name: 'Secciones', exact: true })).toHaveCount(0)
  await expect(pagina.getByText('Migrar los paquetes guardados al formato nuevo')).toBeVisible()
  await expect(pagina.getByText('¿Los paquetes viejos se migran solos')).toBeVisible()
  await expect(seccion('Pendientes').locator('.cuenta.frena')).toHaveText('1')
  await expect(pagina.getByRole('button', { name: 'Conversación' })).toHaveCount(0)
  await expect(pagina.getByRole('button', { name: 'Idea', exact: true })).toHaveCount(0)
  await pagina.screenshot({ path: 'test-results/t274-movil-pendientes.png' })

  // Ideas: las de este proyecto, sin elegir el lugar, con Anotar.
  await seccion('Ideas').click()
  await expect(seccion('Ideas')).toHaveAttribute('aria-current', 'page')
  await expect(pagina.getByRole('heading', { name: 'Alfa' })).toBeVisible()
  await expect(pagina.getByText('Exportar un paquete armado como .zip')).toBeVisible()
  await expect(pagina.getByText('Guardar qué paquetes se compararon')).toBeVisible()
  await expect(pagina.locator('.filtros-cel')).toHaveCount(0)
  await expect(pagina.getByRole('button', { name: 'Anotar' })).toBeVisible()
  await pagina.screenshot({ path: 'test-results/t274-movil-ideas.png' })

  // Anotar abre con este proyecto elegido; al cerrar, vuelve a Ideas del proyecto.
  await pagina.getByRole('button', { name: 'Anotar' }).click()
  await expect(pagina.getByLabel('Dónde')).toHaveValue(/[0-9a-f]{16}/)
  await expect(pagina.getByLabel('Dónde').locator('option:checked')).toHaveText('Alfa')
  await pagina.goBack()
  await expect(seccion('Ideas')).toHaveAttribute('aria-current', 'page')

  // Diseño: por sección, con si están en la app y sus miniaturas dibujadas por la PC.
  await seccion('Diseño').click()
  await expect(pagina.getByRole('heading', { name: 'Paquetes' })).toBeVisible()
  await expect(pagina.getByRole('heading', { name: 'Inicio' })).toBeVisible()
  const comparar = pagina.getByRole('button', { name: /Comparar dos paquetes/ })
  await expect(comparar).toContainText('Sin pasar a la app')
  await expect(pagina.getByRole('button', { name: /La lista de paquetes/ })).toContainText(
    'En la app desde el 2 dic',
  )
  await expect(pagina.locator('img.mini-pantalla')).toHaveCount(3)
  await expect(pagina.locator('.mini-pantalla.alta')).toHaveCount(1)
  await pagina.screenshot({ path: 'test-results/t274-movil-diseno.png' })

  // Una maqueta abierta: entera, con sus versiones; dos toques la acercan y la barra sigue en Diseño.
  await comparar.click()
  await expect(pagina.locator('.nombre-conv b')).toHaveText('Comparar dos paquetes')
  await expect(pagina.locator('.nombre-conv span')).toHaveText('Paquetes · sin pasar a la app')
  const img = pagina.getByRole('img', { name: 'La maqueta Comparar dos paquetes' })
  await expect(img).toBeVisible()
  await expect(seccion('Diseño')).toHaveAttribute('aria-current', 'page')
  await expect(pagina.getByRole('button', { name: 'La de ahora' })).toHaveClass(/elegido/)
  await pagina.screenshot({ path: 'test-results/t274-movil-maqueta.png' })
  const ancho = (await img.boundingBox())?.width ?? 0
  await img.tap()
  await img.tap()
  await expect.poll(async () => (await img.boundingBox())?.width ?? 0).toBeGreaterThan(ancho * 2)
  await expect(pagina.getByText('Dos toques: entera')).toBeVisible()
  await pagina.getByRole('button', { name: 'Versión A' }).click()
  await expect(pagina.getByRole('button', { name: 'Versión A' })).toHaveClass(/elegido/)
  await expect.poll(() => dibujadas).toContain('entera:versiones/comparar/a.html')
  expect(dibujadas).toContain('entera:pantallas/comparar.html')

  // Otra sección desde la maqueta abierta la cierra; la flecha vuelve a la lista y a la barra de siempre.
  await seccion('Pendientes').click()
  await expect(pagina.getByText('¿Los paquetes viejos se migran solos')).toBeVisible()
  await pagina.getByRole('button', { name: 'Volver' }).click()
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()
  await expect(pagina.getByRole('navigation', { name: 'Secciones', exact: true })).toBeVisible()
})

test('un proyecto sin maquetas lo dice; sin la PC, cada sección muestra lo último visto', async () => {
  await emparejarYEntrar()
  await seccion('Diseño').click()
  await expect(pagina.getByText('Paquetes', { exact: true })).toBeVisible()
  await pagina.getByRole('button', { name: 'Volver' }).click()
  await pagina.getByRole('button', { name: /Beta/ }).click()
  await pagina
    .getByRole('navigation', { name: 'Secciones de Beta' })
    .getByRole('button', { name: /Diseño/ })
    .click()
  await expect(pagina.getByText('Este proyecto todavía no tiene maquetas')).toBeVisible()
  await pagina.getByRole('button', { name: 'Volver' }).click()

  // Sin la PC: Diseño de Alfa con lo último visto, y el Chat sin el punto que late.
  await celular.cerrar()
  await pagina.getByRole('button', { name: /Alfa/ }).click()
  await seccion('Diseño').click()
  await expect(pagina.getByText('Tu PC no responde')).toBeVisible({ timeout: 60_000 })
  await expect(pagina.getByRole('button', { name: /Comparar dos paquetes/ })).toBeVisible()
  await expect(barra().locator('.punto-vivo')).toHaveCount(0)
  await pagina.screenshot({ path: 'test-results/t274-movil-sin-pc.png' })
})

test('sin la PC, quieto en Pendientes, el celular lo nota solo (AN-I7)', async () => {
  await emparejarYEntrar()
  await expect(pagina.getByText('Te esperan')).toBeVisible()
  // No se toca nada: el corte de la escucha de avisos alcanza para darse cuenta.
  await celular.cerrar()
  await expect(pagina.getByText('Tu PC no responde')).toBeVisible({ timeout: 15_000 })
  await expect(pagina.getByText('Te esperan')).toBeVisible()
  await expect(barra().locator('.punto-vivo')).toHaveCount(0)
  await pagina.screenshot({ path: 'test-results/an7-movil-sin-pc-quieto.png' })
})
