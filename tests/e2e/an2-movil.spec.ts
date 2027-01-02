// AN-I2 (frente Android): la app del celular en un navegador sin ventana, con el tamaño de un teléfono, contra el
// servidor del celular de verdad y proyectos de verdad en carpetas temporales. Contesta una decisión y una prueba desde
// la Bandeja (y quedan en `respuestas/Q-n.md` como desde la PC), anota una idea con una foto grande (llega achicada a
// `docs/ideas/T-n/`) y, con la PC apagada, lo contestado queda En espera y sale solo cuando vuelve. Usa el Edge de
// Windows y la app ya armada (`movil/dist`, lo mismo que va dentro del APK).
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { extname, join, normalize, resolve } from 'node:path'
import { type Browser, chromium, expect, type Page, test } from '@playwright/test'
import type { TarjetaProyecto } from '../../src/compartido/puente'
import { vistaDiseno } from '../../src/main/app/diseno'
import { Documentos } from '../../src/main/app/documentos'
import { anotarIdea, ideasDeProyecto, lugarDeSueltas } from '../../src/main/app/ideas'
import { Pendientes } from '../../src/main/app/pendientes'
import { ArchivoBorradores } from '../../src/main/infra/borradores'
import { archivoCelular } from '../../src/main/infra/celular'
import { ArchivoVistos } from '../../src/main/infra/diseno/vistos'
import { ImagenesDeDocs } from '../../src/main/infra/imagenes-docs'
import { redFalsa } from '../../src/main/infra/red-local'
import { Celular } from '../../src/main/puente/celular'
import { CONTEXTO_CIFRADO, certificadoDeLaPrueba, verCertificado } from './certificado-movil'

const ESTADO = `# Estado

**Última actualización:** 2026-12-06

## Preguntas abiertas
- **Q-7 — ¿La galería muestra una lista o una grilla?**
  Tipo: decisión
  Decide: cómo se ven las fotos al abrir la galería.
  Contexto: la lista entra más; la grilla se ve mejor con fotos.
  Opciones:
  A) Lista (recomendada: entra más) — sigo con la UX; entran 20 por pantalla
  B) Grilla — las fotos se ven mejor; entran 8
- **Q-8 — Probá la vista de fotos**
  Tipo: prueba · frena · Frente: Galería
  Contexto: con la versión nueva. Fijate:
  - [ ] Abre en menos de dos segundos
  - [ ] Filtrar por etiqueta muestra solo esas
- **Q-9 — ¿Le ponemos sonido al terminar?**
  Tipo: decisión
  Contexto: un sonido corto cuando termina de importar.
  Opciones: A) Sí · B) No (recomendada: no molesta)

## Próximo paso
Seguir.
`

/** Una imagen de 1×1 para la vista previa de prueba. */
const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

let base: string
let dist: string
let navegador: Browser
let celular: Celular | null = null
let pagina: Page
let puerto: number
let pendientes: Pendientes
const imagenes = new ImagenesDeDocs()

const ruta = (nombre: string) => join(base, nombre)
const respuesta = (codigo: string) => join(ruta('Alfa'), 'docs', 'respuestas', `${codigo}.md`)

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
    // Las maquetas dibujadas (T-320): una imagen lisa por maqueta, como las que arma la PC.
    diseno: {
      vista: (r) => vistaDiseno(r, 'maqueta://prueba/', new ArchivoVistos(join(base, 'vistos.json'))),
      imagen: async (_r, archivo) =>
        `data:image/svg+xml;base64,${Buffer.from(
          `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900"><rect width="1440" height="900" fill="${archivo.includes('lista') ? 'teal' : 'indigo'}"/></svg>`,
        ).toString('base64')}`,
    },
    // Lo que nombra una pregunta, en su lugar, se pide por su ruta como lo del chat (T-401).
    conversacion: {
      imagen: async (_r: string, cual: string) =>
        `data:image/svg+xml;base64,${Buffer.from(
          `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900"><rect width="1440" height="900" fill="${cual.includes('lista') ? 'teal' : 'indigo'}"/></svg>`,
        ).toString('base64')}`,
    } as unknown as NonNullable<ConstructorParameters<typeof Celular>[0]['conversacion']>,
    ideas: (r) => ideasDeProyecto(r ?? lugarDeSueltas(join(base, 'Ideas'))),
    anotar: (r, escrito, imagenes) =>
      anotarIdea(r ?? lugarDeSueltas(join(base, 'Ideas')), escrito, undefined, imagenes),
    // La vista previa de los sitios citados (T-250): la de Tailscale la tiene; las demás, nada.
    sitio: async (url) =>
      url.startsWith('https://tailscale.com/')
        ? {
            tipo: 'ok',
            titulo: 'Descargar Tailscale',
            descripcion: 'Una red privada entre tus equipos.',
            sitio: 'tailscale.com',
            imagen: PIXEL,
          }
        : { tipo: 'nada' },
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
  base = await mkdtemp(join(tmpdir(), 'iridium-an2-movil-'))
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

/** Vuelve a pedir todo: acá la PC no avisa que cambió `estado.md`, y la app pudo haberlo leído antes. */
async function verLoNuevo() {
  await pagina.reload()
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()
}

test('lo citado a la vista: las maquetas por su nombre y los sitios con su vista previa (T-250)', async () => {
  const alfa = ruta('Alfa')
  await mkdir(join(alfa, 'docs', 'diseno', 'pantallas'), { recursive: true })
  await writeFile(
    join(alfa, 'docs', 'diseno', 'README.md'),
    '# Diseño\n\n## Pantallas\n| Pantalla | Sección | Archivo | En la app |\n|---|---|---|---|\n| La galería | Fotos | `pantallas/galeria.html` | — |\n',
  )
  await writeFile(join(alfa, 'docs', 'diseno', 'pantallas', 'galeria.html'), '<!doctype html><p>Galería</p>')
  const estado = await readFile(join(alfa, 'docs', 'estado.md'), 'utf8')
  await writeFile(
    join(alfa, 'docs', 'estado.md'),
    estado.replace(
      '\n\n## Próximo paso',
      `\n- **Q-10 — ¿La galería va como en la maqueta?**
  Tipo: decisión
  Decide: si la galería se arma como la maqueta o con la vieja.
  Contexto: la maqueta \`diseno/pantallas/galeria.html\` y la vieja \`diseno/pantallas/vieja.html\`; para verla desde el celular, https://tailscale.com/download y https://ejemplo.org/sin-vista
  Opciones:
  A) Como la maqueta (recomendada: es la nueva) — sigo con la construcción
  B) Como la vieja — la rehago

## Próximo paso`,
    ),
  )
  await verLoNuevo()
  await pagina
    .getByRole('navigation', { name: 'Secciones' })
    .getByRole('button', { name: /Bandeja/ })
    .click()
  await pagina.locator('.q', { hasText: '¿La galería va como en la maqueta?' }).first().click()
  await expect(pagina.getByRole('heading', { name: '¿La galería va como en la maqueta?' })).toBeVisible()
  // Las maquetas, por su nombre del índice; la que no está, avisada.
  const maquetas = pagina.getByRole('list', { name: 'Maquetas citadas' })
  await expect(maquetas.getByRole('listitem')).toHaveCount(2)
  await expect(maquetas.getByText('La galería')).toBeVisible()
  await expect(maquetas.getByText(/No se encontró la maqueta/)).toBeVisible()
  // El sitio con su vista previa, y el que no la tiene, con la dirección; los dos son enlaces que abren el navegador.
  const sitio = pagina.locator('.sitio-citado', { hasText: 'Descargar Tailscale' })
  await expect(sitio).toHaveAttribute('href', 'https://tailscale.com/download')
  await expect(sitio.getByText('Una red privada entre tus equipos.')).toBeVisible()
  await expect(sitio.locator('img')).toBeVisible()
  await expect(pagina.locator('.sitio-citado.sin-vista')).toContainText('https://ejemplo.org/sin-vista')
  // Todo antes de las opciones; el contexto pasa de tres renglones y queda plegado.
  await expect(pagina.getByRole('button', { name: 'Mostrar detalles' })).toBeVisible()
  await expect(pagina.locator('.contexto')).toBeHidden()
  await pagina.screenshot({ path: 'test-results/t250-movil-citado.png', fullPage: true })
})

test('cada cosa junto a su casilla o su opción, las instrucciones a la vista y el script en la PC (T-401)', async () => {
  const docs = join(ruta('Alfa'), 'docs')
  await mkdir(join(docs, 'evidencia'), { recursive: true })
  await mkdir(join(docs, 'diseno', 'pantallas'), { recursive: true })
  for (const n of ['lista', 'antes', 'redonda']) await writeFile(join(docs, 'evidencia', `${n}.png`), 'png')
  await writeFile(join(docs, 'diseno', 'pantallas', 'conica.html'), '<!doctype html><p>Cónica</p>')
  await writeFile(join(docs, 'scripts.md'), '# Scripts\n\n## Abrir el catálogo\n**Ejecutar:** `echo`\n')
  const estado = await readFile(join(docs, 'estado.md'), 'utf8')
  await writeFile(
    join(docs, 'estado.md'),
    estado.replace(
      '\n\n## Próximo paso',
      `\n- **Q-12 — Prueba el buscador nuevo**
  Tipo: prueba
  Contexto: con el catálogo abierto.
  Muestra: \`scripts.md\` › Abrir el catálogo
  1. Escribe «lám».
  2. Borra letra por letra.
  - [ ] Queda solo lo que buscas
    Muestra: Así tiene que quedar: \`evidencia/lista.png\` · Antes: \`evidencia/antes.png\`
  - [ ] Entra en el rincón
    Muestra: Lámpara de pie: \`evidencia/no.png\`
- **Q-13 — ¿Qué lámpara?**
  Tipo: decisión
  Decide: la forma.
  Contexto: las dos entran.
  Opciones:
  A) Cónica (recomendada: gasta menos) — alumbra la mesa
     Muestra: \`diseno/pantallas/conica.html\`
  B) Redonda — alumbra todo el cuarto
     Muestra: \`evidencia/redonda.png\`

## Próximo paso`,
    ),
  )
  pendientes = new Pendientes(
    new ArchivoBorradores(join(base, '.datos', 'borradores.json')),
    Date.now,
    new Documentos(
      (c) => imagenes.de(c),
      (c) => imagenes.mirar(c),
    ),
  )
  await verLoNuevo()
  const irA = async (titulo: string) => {
    await pagina
      .getByRole('navigation', { name: 'Secciones' })
      .getByRole('button', { name: /Bandeja/ })
      .click()
    await pagina.locator('.q', { hasText: titulo }).first().click()
  }
  await irA('Prueba el buscador nuevo')
  await expect(pagina.locator('.contexto')).toContainText('1. Escribe «lám».')
  await expect(pagina.locator('.en-la-pc')).toHaveText('Abrir el catálogoEsto se hace en la PC')
  const casillas = pagina.locator('.item-prueba')
  await expect(casillas.nth(0).locator('.casilla')).toHaveText('Queda solo lo que buscas')
  await expect(casillas.nth(0).locator('.nombre-pz')).toHaveText(['Así tiene que quedar', 'Antes'])
  await expect(casillas.nth(0).locator('.mini-pz img')).toHaveCount(2)
  await expect(casillas.nth(1).locator('.mini-pz.falta')).toHaveText('No está en la PC.')
  await expect(casillas.nth(1).locator('.nombre-pz')).toHaveText('Lámpara de pie · evidencia/no.png')
  // A todo el ancho, una debajo de la otra.
  const [a, b] = await casillas
    .nth(0)
    .locator('.mini-pz')
    .evaluateAll((xs) => xs.map((x) => x.getBoundingClientRect()))
  expect(a?.width).toBeGreaterThan(330)
  expect(b?.top).toBeGreaterThan(a?.bottom ?? 0)
  await pagina.locator('.cuerpo-cel').screenshot({ path: 'test-results/pri10-movil-prueba.png' })
  await casillas.nth(0).getByRole('button', { name: 'Ver en grande: Antes' }).click()
  await expect(pagina.getByRole('img', { name: 'La imagen Antes' })).toBeVisible()
  await pagina.screenshot({ path: 'test-results/pri10-movil-visor.png' })
  await pagina.goBack()
  await expect(casillas.nth(0).getByRole('checkbox')).not.toBeChecked()
  await pagina.getByRole('button', { name: 'Volver' }).click()

  await irA('¿Qué lámpara?')
  const opciones = pagina.locator('.opciones-cel .con-suyo')
  await expect(opciones.nth(0).locator('.opcion')).toContainText('A) Cónica')
  await expect(opciones.nth(0).locator('.nombre-pz')).toHaveText('conica')
  await expect(opciones.nth(1).locator('.mini-pz img')).toHaveCount(1)
  await expect(opciones.nth(1).locator('.nombre-pz')).toHaveCount(0)
  await expect(pagina.locator('.contexto')).toBeVisible()
  await expect(pagina.getByRole('button', { name: 'Mostrar detalles' })).toHaveCount(0)
  await opciones.nth(1).getByRole('button', { name: 'Ver en grande: Redonda' }).click()
  await pagina.goBack()
  await expect(opciones.nth(1).getByRole('radio')).not.toBeChecked()
  await pagina.locator('.cuerpo-cel').screenshot({ path: 'test-results/pri10-movil-decision.png' })
})

test('lo que se aprueba, en texto, debajo de «Qué se decide» (T-161)', async () => {
  const alfa = ruta('Alfa')
  await writeFile(
    join(alfa, 'docs', '02-definicion.md'),
    `# Definición

## Alcance
La galería guarda fotos y las ordena por fecha.

| Función | Prioridad |
|---|---|
| Importar fotos | Must |
| Compartir | Should |

\`\`\`mermaid
flowchart LR
  A --> B
\`\`\`

## Riesgos
Ninguno.
`,
  )
  const estado = await readFile(join(alfa, 'docs', 'estado.md'), 'utf8')
  await writeFile(
    join(alfa, 'docs', 'estado.md'),
    estado.replace(
      '\n\n## Próximo paso',
      `\n- **Q-11 — ¿La galería entra con importar fotos?**
  Tipo: decisión
  Decide: si va el alcance de \`02-definicion.md\` › Alcance; lo nuevo es importar fotos.
  Opciones:
  A) Va así (recomendada: está completo) — sigo con la investigación
  B) Sin importar — lo saco

## Próximo paso`,
    ),
  )
  await verLoNuevo()
  await pagina
    .getByRole('navigation', { name: 'Secciones' })
    .getByRole('button', { name: /Bandeja/ })
    .click()
  await pagina.locator('.q', { hasText: '¿La galería entra con importar fotos?' }).first().click()
  const se = pagina.locator('.se-decide')
  await expect(se.locator('.cab-citado .que')).toHaveText('Alcance')
  await expect(se.locator('.cab-citado code')).toHaveText('02-definicion.md')
  const cuadro = se.locator('.cuadro-se-decide')
  await expect(cuadro).toContainText('La galería guarda fotos')
  await expect(cuadro).toContainText('Importar fotos · Must')
  await expect(cuadro).toContainText('(Un diagrama: se ve en la PC.)')
  await expect(cuadro).not.toContainText('Ninguno.')
  // Es corto: entra entero, sin «Mostrar todo».
  await expect(cuadro).toHaveClass(/abierto/)
  await expect(se.getByRole('button', { name: 'Mostrar todo' })).toHaveCount(0)
  await pagina.screenshot({ path: 'test-results/t161-movil-se-decide.png', fullPage: true })
})

test('la prueba que pasó por el evaluador trae solo tus casillas (D-356)', async () => {
  const alfa = ruta('Alfa')
  await mkdir(join(alfa, 'docs', 'evidencia', 'PR-I1'), { recursive: true })
  await writeFile(
    join(alfa, 'docs', 'evidencia', 'PR-I1', 'lista.png'),
    Buffer.from(PIXEL.split(',')[1] ?? '', 'base64'),
  )
  await writeFile(
    join(alfa, 'docs', 'evidencia', 'PR-I1.md'),
    `# Comprobado — PR-I1 · La galería
**Quién:** otra IA (un subagente que no hizo el trabajo)
**Fecha:** 2026-12-13
**Cómo:** las pruebas de punta a punta, con el motor falso

- [x] La galería muestra las fotos — \`evidencia/PR-I1/lista.png\`
- [ ] Las fotos se ordenan por fecha — falla: salen por nombre
- [-] Las fotos se ven bien — necesita tu ojo
`,
  )
  const estado = await readFile(join(alfa, 'docs', 'estado.md'), 'utf8')
  await writeFile(
    join(alfa, 'docs', 'estado.md'),
    estado.replace(
      '\n\n## Próximo paso',
      `\n- **Q-11 — Probá la galería**
  Tipo: prueba
  Contexto: la galería nueva.
  Comprobado: \`evidencia/PR-I1.md\`
  - [ ] Las fotos se ven bien

## Próximo paso`,
    ),
  )
  await verLoNuevo()
  await pagina
    .getByRole('navigation', { name: 'Secciones' })
    .getByRole('button', { name: /Bandeja/ })
    .click()
  await pagina.locator('.q', { hasText: 'Probá la galería' }).first().click()
  await expect(pagina.getByRole('heading', { name: 'Probá la galería' })).toBeVisible()
  // Nada del informe: ni quién lo comprobó, ni sus criterios, ni el rótulo de lo que te toca.
  await expect(pagina.locator('.comprobado-q')).toHaveCount(0)
  await expect(pagina.getByText('Lo comprobó otra IA')).toHaveCount(0)
  await expect(pagina.getByText('La galería muestra las fotos')).toHaveCount(0)
  await expect(pagina.getByText('Lo que te toca a ti')).toHaveCount(0)
  await expect(pagina.getByRole('checkbox')).toHaveCount(1)
  await pagina.screenshot({ path: 'test-results/t277-movil-solo-casillas.png', fullPage: true })
})

test('contestar una decisión y una prueba desde la Bandeja', async () => {
  const abajo = pagina.getByRole('navigation', { name: 'Secciones' })
  // La cuenta de lo que frena, en la pestaña: Q-8 de Alfa y de Beta.
  await expect(abajo.getByRole('button', { name: /Bandeja/ })).toContainText('2')
  await abajo.getByRole('button', { name: /Bandeja/ }).click()
  await expect(pagina.getByRole('heading', { name: 'Bandeja' })).toBeVisible()
  await expect(pagina.getByRole('heading', { name: /Frenan/ })).toBeVisible()
  await pagina.screenshot({ path: 'test-results/an2-movil-bandeja.png' })

  // El filtro por proyecto deja solo los de Alfa.
  await pagina.locator('.filtro', { hasText: 'Alfa' }).click()
  await expect(pagina.locator('.q', { hasText: 'Beta' })).toHaveCount(0)

  // Una decisión: la recomendada con su estrella, una nota y Enviar.
  await pagina.locator('.q', { hasText: '¿La galería muestra una lista o una grilla?' }).click()
  await expect(
    pagina.getByRole('heading', { name: '¿La galería muestra una lista o una grilla?' }),
  ).toBeVisible()
  await expect(pagina.getByRole('button', { name: 'Enviar' })).toBeDisabled()
  // Qué se decide, a la vista, y cada opción con lo que cambia (D-325).
  await expect(pagina.locator('.decide p')).toHaveText('cómo se ven las fotos al abrir la galería.')
  await expect(pagina.locator('.opciones-cel .cambia')).toHaveText([
    'sigo con la UX; entran 20 por pantalla',
    'las fotos se ven mejor; entran 8',
  ])
  await expect(pagina.getByText('Decide:')).toHaveCount(0)
  // El contexto corto, a la vista (T-401).
  await expect(pagina.getByRole('button', { name: 'Mostrar detalles' })).toHaveCount(0)
  await expect(pagina.getByText('la grilla se ve mejor con fotos')).toBeVisible()
  await pagina.getByLabel(/A\) Lista/).check()
  await pagina.getByRole('textbox', { name: 'Nota' }).fill('La lista, por ahora')
  await pagina.screenshot({ path: 'test-results/an2-movil-decision.png' })
  await pagina.getByRole('button', { name: 'Enviar' }).click()
  await expect(pagina.getByRole('heading', { name: 'Bandeja' })).toBeVisible()
  await expect
    .poll(() => readFile(respuesta('Q-7'), 'utf8').catch(() => ''))
    .toContain('**Opción:** A) Lista')
  expect(await readFile(respuesta('Q-7'), 'utf8')).toContain('La lista, por ahora')
  await expect(pagina.getByRole('heading', { name: /Respondidas, sin procesar/ })).toBeVisible()

  // Una prueba: una casilla marcada, la otra con su nota.
  await pagina.locator('.q', { hasText: 'Probá la vista de fotos' }).click()
  await pagina.getByRole('checkbox', { name: 'Abre en menos de dos segundos' }).check()
  await pagina.getByLabel('Nota de «Filtrar por etiqueta muestra solo esas»').fill('Muestra también otras')
  await pagina.screenshot({ path: 'test-results/an2-movil-prueba.png' })
  await pagina.getByRole('button', { name: 'Enviar' }).click()
  await expect
    .poll(() => readFile(respuesta('Q-8'), 'utf8').catch(() => ''))
    .toContain('Muestra también otras')
  expect(await readFile(respuesta('Q-8'), 'utf8')).toMatch(/\[x\] Abre en menos de dos segundos/)
})

test('las maquetas citadas se abren ahí mismo y la respuesta lleva fotos (T-320)', async () => {
  test.setTimeout(120_000)
  const docs = join(ruta('Alfa'), 'docs')
  await mkdir(join(docs, 'diseno', 'pantallas'), { recursive: true })
  await writeFile(
    join(docs, 'diseno', 'README.md'),
    '# Diseño\n\n## Pantallas\n| Pantalla | Sección | Archivo | En la app |\n|---|---|---|---|\n| Fotos, en lista | Fotos | pantallas/lista.html | — |\n| Fotos, en grilla | Fotos | pantallas/grilla.html | — |\n',
  )
  for (const n of ['lista', 'grilla'])
    await writeFile(join(docs, 'diseno', 'pantallas', `${n}.html`), `<!doctype html><p>${n}</p>`)
  const estado = await readFile(join(docs, 'estado.md'), 'utf8')
  await writeFile(
    join(docs, 'estado.md'),
    estado.replace(
      'Contexto: la lista entra más; la grilla se ve mejor con fotos.',
      'Contexto: `diseno/pantallas/lista.html` y `diseno/pantallas/grilla.html`.',
    ),
  )
  const abrir = async () => {
    await pagina
      .getByRole('navigation', { name: 'Secciones' })
      .getByRole('button', { name: /Bandeja/ })
      .click()
    await pagina.locator('.filtro', { hasText: 'Alfa' }).click()
    await pagina.locator('.q', { hasText: '¿La galería muestra una lista o una grilla?' }).click()
  }
  await abrir()
  const maquetas = pagina.getByRole('list', { name: 'Maquetas citadas' })
  await expect(maquetas.locator('img')).toHaveCount(2)
  await pagina.getByLabel(/B\) Grilla/).check()
  await pagina.getByLabel('Nota').fill('Se corta así')
  await pagina.getByLabel('Elegir fotos').setInputFiles({
    name: 'foto.png',
    mimeType: 'image/png',
    buffer: Buffer.from(PIXEL.split(',')[1] ?? '', 'base64'),
  })
  await expect(pagina.getByRole('img', { name: 'Foto 1' })).toBeVisible()
  await pagina.screenshot({ path: 'test-results/an10-pregunta.png' })
  const lugar = () => pagina.locator('.debajo .cuerpo-cel').evaluate((x) => x.scrollTop)
  await pagina.locator('.debajo .cuerpo-cel').evaluate((x) => x.scrollTo(0, 40))
  const antes = await lugar()

  // Entera, encima de la pregunta; abajo se pasa a la otra; Atrás vuelve a donde estaba, con lo escrito.
  await maquetas.getByRole('button', { name: 'Fotos, en lista' }).click()
  await expect(pagina.getByRole('img', { name: 'La maqueta Fotos, en lista' })).toBeVisible()
  await pagina.locator('.encima').getByRole('button', { name: 'Fotos, en grilla' }).click()
  await expect(pagina.getByRole('img', { name: 'La maqueta Fotos, en grilla' })).toBeVisible()
  await pagina.screenshot({ path: 'test-results/an10-maqueta.png' })
  await pagina.goBack()
  await expect(pagina.locator('.encima')).toHaveCount(0)
  expect(await lugar()).toBe(antes)
  await expect(pagina.getByLabel(/B\) Grilla/)).toBeChecked()
  await expect(pagina.getByRole('img', { name: 'Foto 1' })).toBeVisible()

  // Al volver a la lista sin mandar, lo escrito y la foto siguen. Sin la PC queda en espera y sale una vez.
  await pagina.getByRole('button', { name: 'Volver' }).click()
  await abrir()
  await expect(pagina.getByLabel('Nota')).toHaveValue('Se corta así')
  await expect(pagina.getByRole('img', { name: 'Foto 1' })).toBeVisible()
  await apagarPc()
  await pagina.getByRole('button', { name: 'Enviar' }).click()
  await expect(pagina.getByText('Tu PC no responde')).toBeVisible({ timeout: 15_000 })
  // En espera se abre con su foto; mirarla no la manda dos veces ni la deja puesta para la próxima.
  await abrir()
  await expect(pagina.getByRole('img', { name: 'Foto 1' })).toBeVisible()
  await pagina.getByRole('button', { name: 'Volver' }).click()
  await prenderPc()
  await pagina.getByRole('button', { name: 'Reintentar' }).click()
  await expect
    .poll(() => readFile(respuesta('Q-7'), 'utf8').catch(() => ''))
    .toMatch(/Se corta así\s+!\[imagen 1\]\(Q-7\/.+\.jpe?g\)/)
  expect(await readdir(join(docs, 'respuestas', 'Q-7'))).toHaveLength(1)

  // Al corregirla dice que ya tiene una y deja quitarla.
  await expect(pagina.getByText('Tu PC no responde')).toHaveCount(0)
  await abrir()
  await expect(pagina.getByText('Ya tiene 1 imagen de antes')).toBeVisible()
  await expect(pagina.getByRole('img', { name: 'Foto 1' })).toHaveCount(0)
  await pagina.getByText('Ya tiene 1 imagen de antes').scrollIntoViewIfNeeded()
  await pagina.screenshot({ path: 'test-results/an10-corregir.png' })
  await pagina.getByRole('button', { name: 'Quitarla' }).click()
  await pagina.getByRole('button', { name: 'Enviar' }).click()
  await expect.poll(() => readFile(respuesta('Q-7'), 'utf8')).not.toContain('![imagen')
})

test('un archivo que no cuenta aparece sin la PC: no se pisa, y al tocarla vuelve lo escrito (T-338)', async () => {
  test.setTimeout(120_000)
  const bandeja = pagina
    .getByRole('navigation', { name: 'Secciones' })
    .getByRole('button', { name: /Bandeja/ })
  await bandeja.click()
  await pagina.locator('.filtro', { hasText: 'Alfa' }).click()
  const fila = pagina.locator('.q', { hasText: '¿La galería muestra una lista o una grilla?' })
  await fila.click()
  await expect(pagina.getByText('Esta pregunta ya tiene un archivo de respuesta')).toHaveCount(0)
  await pagina.getByLabel(/B\) Grilla/).check()
  await pagina.getByLabel('Nota').fill('Con fotos')
  await pagina.getByLabel('Elegir fotos').setInputFiles({
    name: 'foto.png',
    mimeType: 'image/png',
    buffer: Buffer.from(PIXEL.split(',')[1] ?? '', 'base64'),
  })
  await expect(pagina.getByRole('img', { name: 'Foto 1' })).toBeVisible()
  await apagarPc()
  await pagina.getByRole('button', { name: 'Enviar', exact: true }).click()
  await expect(pagina.getByText('En espera').first()).toBeVisible({ timeout: 15_000 })
  const texto = '# Q-7 — ¿Otra pregunta?\n\nLo que ya estaba escrito.\n'
  await mkdir(join(ruta('Alfa'), 'docs', 'respuestas'), { recursive: true })
  await writeFile(respuesta('Q-7'), texto)
  await prenderPc()
  await pagina.getByRole('button', { name: 'Reintentar' }).click()
  await expect(pagina.getByText(/ya hay un archivo de respuesta que no cuenta/)).toBeVisible()
  expect(await readFile(respuesta('Q-7'), 'utf8')).toBe(texto)
  await pagina.screenshot({ path: 'test-results/t338-movil-cola.png' })

  // Se abre con lo escrito, su foto y el archivo a la vista.
  await fila.click()
  await expect(pagina.locator('.archivo-cel')).toContainText('Lo que ya estaba escrito.')
  await expect(pagina.getByLabel(/B\) Grilla/)).toBeChecked()
  await expect(pagina.getByLabel('Nota')).toHaveValue('Con fotos')
  await expect(pagina.getByRole('img', { name: 'Foto 1' })).toBeVisible()
  await pagina.screenshot({ path: 'test-results/t338-movil-pregunta.png', fullPage: true })
  await pagina.getByRole('button', { name: 'Reemplazar con la mía' }).click()
  await expect
    .poll(() => readFile(respuesta('Q-7'), 'utf8'))
    .toMatch(/\*\*Opción:\*\* B\) Grilla[\s\S]*Con fotos\s+!\[imagen 1\]/)
  await expect(pagina.getByText('No se guardó')).toHaveCount(0)
})

test('abierta todavía En espera, si aparece el archivo, Reemplazar manda también la foto (T-338)', async () => {
  test.setTimeout(120_000)
  await pagina
    .getByRole('navigation', { name: 'Secciones' })
    .getByRole('button', { name: /Bandeja/ })
    .click()
  await pagina.locator('.filtro', { hasText: 'Alfa' }).click()
  const fila = pagina.locator('.q', { hasText: '¿La galería muestra una lista o una grilla?' })
  await fila.click()
  await pagina.getByLabel(/B\) Grilla/).check()
  await pagina.getByLabel('Nota').fill('Con la foto')
  await pagina.getByLabel('Elegir fotos').setInputFiles({
    name: 'foto.png',
    mimeType: 'image/png',
    buffer: Buffer.from(PIXEL.split(',')[1] ?? '', 'base64'),
  })
  await expect(pagina.getByRole('img', { name: 'Foto 1' })).toBeVisible()
  await apagarPc()
  await pagina.getByRole('button', { name: 'Enviar', exact: true }).click()
  await expect(pagina.getByText('En espera').first()).toBeVisible({ timeout: 15_000 })
  await mkdir(join(ruta('Alfa'), 'docs', 'respuestas'), { recursive: true })
  await writeFile(respuesta('Q-7'), '# Q-7 — ¿Otra pregunta?\n\nLo que ya estaba escrito.\n')
  await fila.click()
  await expect(pagina.getByRole('img', { name: 'Foto 1' })).toBeVisible()
  await prenderPc()
  await expect(pagina.locator('.archivo-cel')).toContainText('Lo que ya estaba escrito.', { timeout: 40_000 })
  await expect(pagina.getByLabel('Nota')).toHaveValue('Con la foto')
  await expect(pagina.getByRole('img', { name: 'Foto 1' })).toBeVisible()
  await pagina.getByRole('button', { name: 'Reemplazar con la mía' }).click()
  await expect
    .poll(() => readFile(respuesta('Q-7'), 'utf8'))
    .toMatch(/\*\*Opción:\*\* B\) Grilla[\s\S]*Con la foto\s+!\[imagen 1\]/)
  await expect(pagina.getByText('No se guardó')).toHaveCount(0)
})

test('lo escrito y no mandado queda al volver; desde un proyecto, la pregunta se abre', async () => {
  await pagina.getByRole('button', { name: /Alfa/ }).click()
  await pagina.getByRole('button', { name: /Le ponemos sonido/ }).click()
  await pagina.getByLabel(/B\) No/).check()
  await pagina.goBack()
  await pagina.getByRole('button', { name: /Le ponemos sonido/ }).click()
  await expect(pagina.getByLabel(/B\) No/)).toBeChecked()
})

test('anotar una idea con una foto grande: llega achicada', async () => {
  await pagina.getByRole('navigation', { name: 'Secciones' }).getByRole('button', { name: /Ideas/ }).click()
  await expect(pagina.getByText('Exportar como zip')).toBeVisible()
  await pagina.getByRole('button', { name: 'Anotar' }).click()
  await pagina.getByLabel('Dónde').selectOption({ label: 'Alfa' })
  await pagina.getByLabel('La idea').fill('Marcar en rojo lo que cambia\nComo en la foto del cuaderno')
  // Una foto de 3000 × 2000, como la de una cámara.
  const datos = await pagina.evaluate(() => {
    const c = document.createElement('canvas')
    c.width = 3000
    c.height = 2000
    const x = c.getContext('2d')
    if (!x) return ''
    const g = x.createLinearGradient(0, 0, 3000, 2000)
    g.addColorStop(0, 'rgb(40,90,160)')
    g.addColorStop(1, 'rgb(220,120,60)')
    x.fillStyle = g
    x.fillRect(0, 0, 3000, 2000)
    return c.toDataURL('image/png').split(',')[1] ?? ''
  })
  await pagina.getByLabel('Elegir fotos').setInputFiles({
    name: 'cuaderno.png',
    mimeType: 'image/png',
    buffer: Buffer.from(datos, 'base64'),
  })
  await expect(pagina.getByRole('img', { name: 'Foto 1' })).toBeVisible()
  await pagina.screenshot({ path: 'test-results/an2-movil-anotar.png' })
  await pagina.getByRole('button', { name: 'Guardar la idea' }).click()

  await expect(pagina.getByText('Marcar en rojo lo que cambia')).toBeVisible()
  await expect
    .poll(() => readFile(join(ruta('Alfa'), 'docs', 'trabajo.md'), 'utf8'))
    .toContain('## T-4 — Marcar en rojo lo que cambia')
  await expect(pagina.getByText(/T-4/)).toBeVisible()
  await pagina.screenshot({ path: 'test-results/an2-movil-ideas.png' })
  const [foto] = await readdir(join(ruta('Alfa'), 'docs', 'ideas', 'T-4'))
  expect(foto).toMatch(/\.jpe?g$/)
  const bytes = await readFile(join(ruta('Alfa'), 'docs', 'ideas', 'T-4', foto ?? ''))
  // El JPEG dice su tamaño en su marca SOF0 (FF C0): alto y ancho.
  const sof = bytes.indexOf(Buffer.from([0xff, 0xc0]))
  expect(sof).toBeGreaterThan(0)
  expect([bytes.readUInt16BE(sof + 7), bytes.readUInt16BE(sof + 5)]).toEqual([2000, 1333])
  expect((await stat(join(ruta('Alfa'), 'docs', 'ideas', 'T-4', foto ?? ''))).size).toBeLessThan(
    5 * 1024 * 1024,
  )
})

test('sin la PC, lo contestado y lo anotado quedan en espera y salen solos cuando vuelve', async () => {
  const abajo = pagina.getByRole('navigation', { name: 'Secciones' })
  await abajo.getByRole('button', { name: /Bandeja/ }).click()
  await expect(pagina.getByRole('heading', { name: /Frenan/ })).toBeVisible()
  await apagarPc()

  await pagina.locator('.filtro', { hasText: 'Alfa' }).click()
  await pagina.locator('.q', { hasText: '¿La galería muestra una lista o una grilla?' }).click()
  await pagina.getByLabel(/B\) Grilla/).check()
  await pagina.getByRole('button', { name: 'Enviar' }).click()
  await expect(pagina.getByText('Tu PC no responde')).toBeVisible({ timeout: 15_000 })
  await expect(pagina.locator('.q', { hasText: '¿La galería' }).getByText('En espera')).toBeVisible()
  await pagina.screenshot({ path: 'test-results/an2-movil-en-espera.png' })

  await abajo.getByRole('button', { name: /Ideas/ }).click()
  await pagina.getByRole('button', { name: 'Anotar' }).click()
  await pagina.getByLabel('Dónde').selectOption({ label: 'Suelta, sin proyecto' })
  await pagina.getByLabel('La idea').fill('Una app de recetas')
  await pagina.getByRole('button', { name: 'Guardar la idea' }).click()
  await expect(pagina.getByText('Una app de recetas')).toBeVisible()
  await expect(pagina.getByText(/En espera/)).toBeVisible({ timeout: 15_000 })
  await pagina.screenshot({ path: 'test-results/an2-movil-idea-en-espera.png' })
  await expect.poll(() => readFile(respuesta('Q-7'), 'utf8').catch(() => 'nada')).toBe('nada')

  // Vuelve la PC: Reintentar manda la cola, en orden.
  await prenderPc()
  await pagina.getByRole('button', { name: 'Reintentar' }).click()
  await expect
    .poll(() => readFile(respuesta('Q-7'), 'utf8').catch(() => ''))
    .toContain('**Opción:** B) Grilla')
  await expect
    .poll(() => readFile(join(base, 'Ideas', 'sueltas.md'), 'utf8').catch(() => ''))
    .toContain('Una app de recetas')
  await expect(pagina.getByText('Tu PC no responde')).toHaveCount(0)
  await expect(pagina.getByText(/En espera/)).toHaveCount(0)
})
