// La conversación de un proyecto en el celular (frente Android, T-267, maqueta `movil-chat`): la app en un navegador
// sin ventana, en tamaño de teléfono, contra el servidor del celular de verdad y una conversación falsa en lugar de la
// IA. Se entra desde el proyecto, por Chat en su barra de abajo (T-274); trabajando, se ven los pasos en vivo, lo
// escrito queda en cola y sale solo al terminar, y Detener la frena; terminada, Continuar o un mensaje con una foto;
// sin la PC, no se escribe.
// Como `an1-movil.spec.ts`: el Edge de Windows y la app armada (`movil/dist`).
import { execFileSync } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { extname, join, normalize, resolve } from 'node:path'
import { type Browser, chromium, expect, type Page, test } from '@playwright/test'
import type { IaCelular, UsoCelular } from '../../src/compartido/celular'
import type {
  AjusteIa,
  CambioConversacion,
  ConversacionAnterior,
  ConversacionLeida,
  ConversacionProyecto,
  Entrada,
  FichaSesion,
  PedidoSeguir,
  PendienteVista,
  TarjetaProyecto,
} from '../../src/compartido/puente'
import type { PasoVivo } from '../../src/main/app/celular'
import { htmlDeMensaje } from '../../src/main/core/sesiones'
import { archivoCelular } from '../../src/main/infra/celular'
import { redFalsa } from '../../src/main/infra/red-local'
import { Celular } from '../../src/main/puente/celular'
import { CONTEXTO_CIFRADO, certificadoDeLaPrueba, verCertificado } from './certificado-movil'

const RUTA = 'C:\\Proyectos\\Alfa'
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
  hito: { numero: 7, nombre: 'Construcción', proximoPaso: 'Migrar los paquetes guardados al formato nuevo' },
  preguntas: { sinResponder: 0, frenan: 0, respondidas: 0 },
  revision: 0,
  skills: 0,
  framework: null,
  ultimoCambio: null,
  ...o,
})

/** Un PNG de 2×2 para elegir de la galería. */
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEUlEQVR4nGMwDi03Di1ngFAAGuID/SV2zDwAAAAASUVORK5CYII=',
  'base64',
)

const ficha = (estado: FichaSesion['estado']): FichaSesion => ({
  ruta: RUTA,
  estado,
  preguntas: [],
  motivo: null,
})

/** La conversación de la ventana, sin IA: empieza trabajando desde hace tres minutos, con sus pasos. */
class ConversacionFalsa {
  ficha: FichaSesion | null = ficha('trabajando')
  enviados: PedidoSeguir[] = []
  detenidas = 0
  private n = 0
  entradas: Entrada[] = [
    { tipo: 'usuario', id: 'u0', texto: 'Continuar', cuando: Date.now() - 3 * 60_000 },
    {
      tipo: 'ia',
      id: 'i0',
      html: '<p>Leo tu respuesta a Q-41: los paquetes viejos se migran solos. Sigo con la migración.</p>',
      cuando: Date.now() - 2 * 60_000,
    },
    { tipo: 'herramienta', id: 'h1', accion: 'Leyó', objeto: 'docs/estado.md' },
    { tipo: 'herramienta', id: 'h2', accion: 'Editó', objeto: 'src/paquetes/migrar.ts' },
    {
      tipo: 'herramienta',
      id: 'h3',
      accion: 'Usó la consola',
      objeto: 'pnpm test',
      ahora: 'Usando la consola',
    },
  ]

  readonly para = {
    abrir: async (): Promise<ConversacionProyecto> => ({
      ruta: RUTA,
      id: 'conv-1',
      origen: 'iridium',
      arrancada: null,
      titulo: null,
      modificada: Date.now(),
      usadaAfuera: null,
      entradas: this.entradas,
      anteriores: 0,
      ficha: this.ficha,
      contexto: {
        porcentaje: 21,
        usados: 42_000,
        maximo: 200_000,
        categorias: null,
        cacheMs: null,
        ultimoPedido: null,
      },
    }),
    seguir: async (_ruta: string, p: PedidoSeguir) => {
      this.enviados.push(p)
      this.entradas = [
        ...(p.nueva ? [] : this.entradas),
        {
          tipo: 'usuario',
          id: `u${++this.n}`,
          texto: p.texto ?? 'Seguí con el proyecto',
          cuando: Date.now(),
          adjuntos: (p.adjuntos ?? []).map(() => ({ tipo: 'foto' as const, src: 'data:', nombre: null })),
        },
      ]
      this.ficha = ficha('trabajando')
    },
    detener: async () => {
      this.detenidas += 1
    },
    foto: async () => `C:\\datos\\pegadas\\pegada-${this.n}.jpg`,
    // El reloj (T-267): la de ahora y dos anteriores.
    lista: async (): Promise<ConversacionAnterior[]> => [
      { id: 'conv-1', titulo: 'Migrar los paquetes guardados', modificada: Date.now(), origen: 'iridium' },
      {
        id: 'conv-0',
        titulo: 'Seguir con el proyecto: el formato nuevo de los paquetes',
        modificada: Date.now() - 86_400_000,
        origen: 'iridium',
        sola: true,
      },
      {
        id: 'conv-viejo',
        titulo: 'El tablero de los paquetes',
        modificada: Date.now() - 5 * 86_400_000,
        origen: 'iridium',
        paralelo: 'Tablero',
      },
    ],
    leer: async (_ruta: string, id: string): Promise<ConversacionLeida | null> =>
      id === 'conv-0'
        ? {
            id,
            titulo: 'Seguir con el proyecto: el formato nuevo de los paquetes',
            modificada: Date.now() - 86_400_000,
            entradas: [
              { tipo: 'usuario', id: 'v0', texto: 'Seguí con el proyecto', cuando: Date.now() - 86_400_000 },
              { tipo: 'herramienta', id: 'v1', accion: 'Leyó', objeto: 'docs/estado.md' },
              {
                tipo: 'ia',
                id: 'v2',
                html: '<p>Definí el formato nuevo de los paquetes y te dejé Q-41: si los viejos se migran solos.</p>',
                cuando: Date.now() - 86_400_000,
              },
            ],
          }
        : null,
  }

  terminar(texto: string, detenida = false): CambioConversacion {
    const nuevas: Entrada[] = detenida
      ? [{ tipo: 'aviso', id: `a${++this.n}`, clase: 'detenida', texto: 'Detuviste a la IA.' }]
      : [
          { tipo: 'herramienta', id: `h${++this.n}`, accion: 'Usó la consola', objeto: 'pnpm test' },
          { tipo: 'ia', id: `i${++this.n}`, html: `<p>${texto}</p>`, cuando: Date.now() },
        ]
    this.entradas = [...this.entradas, ...nuevas]
    this.ficha = ficha('terminada')
    return { ruta: RUTA, id: 'conv-1', reiniciar: false, entradas: nuevas, ficha: this.ficha, contexto: null }
  }
}

let dir: string
let dist: string
let navegador: Browser
let celular: Celular
let conv: ConversacionFalsa
/** La carpeta del chat general (T-320); null, una PC que no la tiene. */
let ideas: TarjetaProyecto | null = null
let pagina: Page
/** Lo que avanza solo en el proyecto además del chat (T-351). */
let vivos: PasoVivo[] = []
let tuyas: string[] = []
let enCopias: string[] = []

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

/** Las preguntas abiertas de Alfa. */
let abiertas: PendienteVista[] = []
const conCaptura = (...rutas: string[]) =>
  ({
    codigo: 'Q-1',
    pregunta: 'Mira la tarjeta',
    tipo: 'prueba',
    frena: false,
    estado: 'sin-responder',
    frente: null,
    paraProbar: false,
    enPausa: false,
    contextoHtml: '',
    decideHtml: '',
    opciones: [],
    puntos: ['Se entiende'],
    borrador: { opcion: null, otro: '', nota: '', marcas: [false], notas: [''] },
    huella: 'h',
    provisional: false,
    citado: {
      maquetas: [],
      capturas: rutas.map((ruta) => ({ ruta, src: '' })),
      dibujos: [],
      sitios: [],
      plugins: [],
    },
  }) as unknown as PendienteVista

test.beforeEach(async () => {
  abiertas = []
  dir = await mkdtemp(join(tmpdir(), 'iridium-movil-chat-'))
  conv = new ConversacionFalsa()
  ideas = null
  vivos = []
  tuyas = [RUTA]
  enCopias = []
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
        tarjeta('Alfa', { preguntas: { sinResponder: abiertas.length, frenan: 0, respondidas: 0 } }),
        tarjeta('Beta'),
      ],
      iridium: { carpeta: '', ideas, skills: null, mudanza: null },
    }),
    preguntas: async (ruta) => ({ tipo: 'ok', ruta, pendientes: ruta === RUTA ? abiertas : [] }),
    responder: async () => ({ tipo: 'no-esta' }),
    ideas: async () => ({ tipo: 'ok', ideas: [] }),
    anotar: async () => ({ tipo: 'error', mensaje: 'sin ideas' }),
    avance: async () => ({
      vivos,
      renglones: [],
      ahora: Date.now(),
      tuyas,
      tuyasEnCopias: enCopias,
    }),
    conversacion: conv.para,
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
  await celular?.cerrar()
  await pagina?.context().close()
  await rm(dir, { recursive: true, force: true })
})

async function emparejar() {
  await pagina.goto('http://localhost/')
  const e = await celular.emparejar()
  if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)
  await pagina.getByRole('button', { name: 'Escribir el código' }).click()
  await pagina.getByLabel('Código', { exact: true }).fill(e.codigo)
  await pagina.getByPlaceholder('192.168.1.34').fill(e.direccion)
  await pagina.getByRole('button', { name: 'Emparejar', exact: true }).click()
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()
}

async function emparejarYEntrar() {
  await emparejar()
  await pagina.getByRole('button', { name: /Alfa/ }).click()
  // El proyecto abre en Pendientes, con su barra (T-274); en Chat, el punto que late mientras la IA trabaja.
  const barra = pagina.getByRole('navigation', { name: 'Secciones de Alfa' })
  await expect(barra.getByRole('button', { name: /Pendientes/ })).toHaveAttribute('aria-current', 'page')
  const abrir = barra.getByRole('button', { name: /Chat/ })
  await expect(abrir.getByRole('img', { name: 'Trabajando' })).toBeVisible()
  await pagina.screenshot({ path: 'test-results/t267-movil-proyecto.png' })
  await abrir.click()
  await expect(abrir).toHaveAttribute('aria-current', 'page')
}

test('trabajando: los pasos en vivo, lo escrito en cola sale solo al terminar; terminada, una foto y Continuar', async () => {
  await emparejarYEntrar()
  // Trabajando: el nombre, «Trabajando · 3 min», el texto y los pasos, el último en vivo, y Detener.
  await expect(pagina.locator('.nombre-conv b')).toHaveText('Alfa')
  await expect(pagina.locator('.nombre-conv .vivo')).toHaveText('Trabajando · 3 min')
  await expect(pagina.getByText('Leo tu respuesta a Q-41')).toBeVisible()
  await expect(pagina.locator('.mensaje-ia .quien').first()).toHaveText('Claude')
  await expect(pagina.locator('.paso')).toHaveCount(3)
  await expect(pagina.locator('.paso.vivo')).toContainText('Usando la consola')
  await expect(pagina.getByRole('button', { name: 'Detener' })).toBeVisible()

  // Lo que escribís mientras trabaja queda en cola.
  await pagina.getByLabel('Mensaje para la IA').fill('Cuando termines, mirá también los paquetes de prueba')
  await pagina.getByRole('button', { name: 'Poner en cola' }).click()
  await expect(pagina.locator('.cola')).toContainText('En cola: «Cuando termines, mirá también los paquetes')
  await expect(pagina.getByLabel('Mensaje para la IA')).toHaveValue('')
  expect(conv.enviados).toHaveLength(0)
  await pagina.screenshot({ path: 'test-results/t267-movil-trabajando.png' })

  // Termina el turno: lo de la cola sale solo y la IA vuelve a trabajar.
  celular.alCambioConversacion(conv.terminar('Listo: los 214 paquetes viejos pasaron al formato nuevo.'))
  await expect.poll(() => conv.enviados.length).toBe(1)
  expect(conv.enviados[0]).toEqual({ texto: 'Cuando termines, mirá también los paquetes de prueba' })
  await expect(pagina.locator('.cola')).toHaveCount(0)

  // Termina de nuevo: «Terminó a las …», con lo que lleva; con el cuadro vacío, Continuar.
  celular.alCambioConversacion(conv.terminar('Los de prueba también pasaron. Te dejé Q-42 en tu Bandeja.'))
  await expect(pagina.locator('.nombre-conv span')).toContainText('Terminó a las')
  await expect(pagina.locator('.nombre-conv span')).toContainText('42 mil tokens')
  await expect(pagina.getByRole('button', { name: 'Continuar' })).toBeVisible()

  // Un mensaje con una foto de la galería: la miniatura en el cuadro y Enviar.
  await pagina
    .getByLabel('Elegir fotos')
    .setInputFiles({ name: 'lista.png', mimeType: 'image/png', buffer: PNG })
  await expect(pagina.locator('.compositor .foto img')).toHaveCount(1)
  await pagina.getByLabel('Mensaje para la IA').fill('En el celular la lista se corta así, mirá la foto')
  await expect(pagina.getByRole('button', { name: 'Enviar' })).toBeVisible()
  await pagina.screenshot({ path: 'test-results/t267-movil-terminada.png' })
  await pagina.getByRole('button', { name: 'Enviar' }).click()
  await expect.poll(() => conv.enviados.length).toBe(2)
  expect(conv.enviados[1]?.texto).toBe('En el celular la lista se corta así, mirá la foto')
  expect(conv.enviados[1]?.adjuntos).toHaveLength(1)
  await expect(pagina.locator('.mensaje-yo').last()).toContainText('1 foto')

  // Trabajando otra vez: Detener la frena.
  await pagina.getByRole('button', { name: 'Detener' }).click()
  await expect.poll(() => conv.detenidas).toBe(1)
})

/** La IA suma algo sin terminar, o termina con `fin`. */
function sumar(nuevas: Entrada[], fin?: FichaSesion['estado']) {
  conv.entradas = [...conv.entradas, ...nuevas]
  if (fin) conv.ficha = ficha(fin)
  celular.alCambioConversacion({
    ruta: RUTA,
    id: 'conv-1',
    reiniciar: false,
    entradas: nuevas,
    ficha: conv.ficha,
    contexto: null,
  })
}
/** Le escribe a la IA desde el celular, y ella empieza a trabajar. */
async function escribir(texto: string) {
  await pagina.getByLabel('Mensaje para la IA').fill(texto)
  await pagina.getByRole('button', { name: 'Enviar' }).click()
  await expect(pagina.getByRole('button', { name: 'Detener' })).toBeVisible()
}
const comandos = (desde: number, n: number): Entrada[] =>
  Array.from({ length: n }, (_, i) => ({
    tipo: 'herramienta' as const,
    id: `c${desde + i}`,
    accion: 'Ejecutó',
    objeto: `comando ${desde + i}`,
  }))
const respuesta = (id: string, parrafos: number): Entrada => ({
  tipo: 'ia',
  id,
  html: Array.from({ length: parrafos }, (_, i) => `<p>${id}, párrafo ${i + 1} de la respuesta.</p>`).join(
    '',
  ),
  cuando: Date.now(),
  final: true,
})
const alto = async (texto: string) => (await pagina.getByText(texto, { exact: true }).boundingBox())?.y ?? -1
const abajoDeTodo = () =>
  pagina.locator('.hilo').evaluate((h) => h.scrollHeight - h.scrollTop - h.clientHeight < 2)

test('los comandos, a la vista mientras trabaja y en una línea al terminar (T-350)', async () => {
  await emparejarYEntrar()
  sumar(comandos(1, 30))
  await expect(pagina.locator('.paso')).toHaveCount(33)
  await expect(pagina.getByRole('button', { name: /^Proceso/ })).toHaveCount(0)
  expect(await abajoDeTodo()).toBe(true)
  await pagina.screenshot({ path: 'test-results/t350-movil-trabajando.png' })
  sumar([respuesta('r1', 3)], 'terminada')
  const linea = pagina.getByRole('button', { name: /^Proceso/ })
  await expect(linea).toContainText('33 herramientas · 1 nota · 3 min')
  await expect(pagina.locator('.paso')).toHaveCount(0)
  await expect(pagina.getByText('r1, párrafo 1 de la respuesta.')).toBeInViewport()
  await expect(pagina.getByText('r1, párrafo 3 de la respuesta.')).toBeInViewport()
  await pagina.screenshot({ path: 'test-results/t350-movil-plegado.png' })
  await linea.click()
  await expect(linea).toHaveAttribute('aria-expanded', 'true')
  await expect(pagina.locator('.paso')).toHaveCount(33)
  await expect(pagina.locator('.paso').first()).toContainText('docs/estado.md')
  await expect(pagina.locator('.paso').last()).toContainText('comando 30')
  await pagina.screenshot({ path: 'test-results/t350-movil-abierto.png' })
  await linea.click()
  await expect(pagina.locator('.paso')).toHaveCount(0)
})

test('si estás leyendo más arriba, la pantalla no salta ni con más pasos ni al terminar (T-350)', async () => {
  await emparejarYEntrar()
  sumar(comandos(1, 90))
  await expect(pagina.getByText('comando 90', { exact: true })).toBeVisible()
  await pagina.locator('.hilo').evaluate((h) => {
    h.scrollTop = h.scrollHeight / 2
  })
  await pagina.waitForTimeout(200)
  const enElMedio = await alto('comando 55')
  expect(enElMedio).toBeGreaterThan(0)
  sumar(comandos(91, 5))
  await expect(pagina.getByText('comando 95', { exact: true })).toBeAttached()
  expect(Math.abs((await alto('comando 55')) - enElMedio)).toBeLessThan(2)
  // Termina: lo que leías sigue en su lugar, con la línea para plegarlo al pie.
  sumar([respuesta('r1', 3)], 'terminada')
  const linea = pagina.getByRole('button', { name: /^Proceso/ })
  await expect(linea).toHaveAttribute('aria-expanded', 'true')
  expect(Math.abs((await alto('comando 55')) - enElMedio)).toBeLessThan(2)
  await linea.click()
  await expect(pagina.locator('.paso')).toHaveCount(0)

  // Leyendo una respuesta de antes, lo nuevo se pliega abajo sin moverla.
  await escribir('Otra cosa')
  sumar([respuesta('r2', 40)], 'terminada')
  await expect(pagina.getByText('r2, párrafo 40 de la respuesta.')).toBeAttached()
  await escribir('Y otra más')
  sumar(comandos(200, 30))
  await expect(pagina.getByText('comando 229', { exact: true })).toBeVisible()
  await pagina.getByText('r2, párrafo 5 de la respuesta.').scrollIntoViewIfNeeded()
  await pagina.waitForTimeout(200)
  const leyendo = await alto('r2, párrafo 5 de la respuesta.')
  sumar([respuesta('r3', 2)], 'terminada')
  await expect(pagina.getByText('r3, párrafo 2 de la respuesta.')).toBeAttached()
  await expect(pagina.locator('.paso')).toHaveCount(0)
  expect(Math.abs((await alto('r2, párrafo 5 de la respuesta.')) - leyendo)).toBeLessThan(2)
})

test('ni lo primero del proceso ni lo que ya no llega de la PC se mueven mientras lo lees (T-350)', async () => {
  await emparejarYEntrar()
  sumar([respuesta('r0', 1)], 'terminada')
  await escribir('Otra cosa')
  sumar(comandos(1, 380))
  await expect(pagina.getByText('comando 380', { exact: true })).toBeVisible()
  // Tu mensaje y los primeros comandos, a la vista juntos.
  await pagina.getByText('Otra cosa', { exact: true }).evaluate((e) => e.scrollIntoView({ block: 'start' }))
  await pagina.waitForTimeout(200)
  const mensaje = await alto('Otra cosa')
  const primero = await alto('comando 1')
  const quietos = async () => {
    expect(Math.abs((await alto('Otra cosa')) - mensaje)).toBeLessThan(2)
    expect(Math.abs((await alto('comando 1')) - primero)).toBeLessThan(2)
  }
  // Más de las 400 que llegan: el mensaje y el primer comando ya no vienen, tampoco si llegan muchos de una.
  for (const [desde, n] of [
    [381, 40],
    [421, 120],
  ] as const) {
    sumar(comandos(desde, n))
    await expect(pagina.getByText(`comando ${desde + n - 1}`, { exact: true })).toBeAttached()
  }
  await quietos()
  sumar([respuesta('r1', 2)], 'terminada')
  const linea = pagina.getByRole('button', { name: /^Proceso/ }).last()
  await expect(linea).toHaveAttribute('aria-expanded', 'true')
  await quietos()
  await pagina.screenshot({ path: 'test-results/t350-movil-leyendo.png' })
  // La línea está al pie de los comandos: al tocarla se pliegan y queda a la vista.
  await linea.scrollIntoViewIfNeeded()
  await pagina.screenshot({ path: 'test-results/t350-movil-al-pie.png' })
  await linea.click()
  await expect(pagina.locator('.paso')).toHaveCount(0)
  await expect(linea).toBeInViewport()
})

test('un trabajo largo: cuenta todos sus comandos, sigue abajo aunque lleguen varios juntos y se pliega (T-350)', async () => {
  await emparejarYEntrar()
  sumar([respuesta('r0', 1)], 'terminada')
  await escribir('Algo largo')
  const linea = pagina.getByRole('button', { name: /^Proceso/ }).last()
  sumar(comandos(1, 120))
  sumar([respuesta('r1', 1)], 'terminada')
  await expect(linea).toContainText('120 herramientas')
  await escribir('Algo larguísimo')
  sumar(comandos(1000, 395))
  for (const desde of [1395, 1405, 1415, 1425]) {
    sumar(comandos(desde, 10))
    await expect(pagina.getByText(`comando ${desde + 9}`, { exact: true })).toBeInViewport()
    await pagina.waitForTimeout(150)
    expect(await abajoDeTodo()).toBe(true)
  }
  sumar([respuesta('r2', 2)], 'terminada')
  await expect(pagina.getByText('r2, párrafo 2 de la respuesta.')).toBeInViewport()
  await expect(pagina.locator('.paso')).toHaveCount(0)
})

test('si falló o la detuviste, los comandos quedan a la vista; si respondió y siguió, también su respuesta (T-350)', async () => {
  await emparejarYEntrar()
  sumar([{ tipo: 'aviso', id: 'e1', clase: 'error', texto: 'Se cortó la conexión.' }], 'error')
  await expect(pagina.getByText('Se cortó la conexión.')).toBeVisible()
  await expect(pagina.locator('.paso')).toHaveCount(3)
  await expect(pagina.getByRole('button', { name: /^Proceso/ })).toHaveCount(0)
  await pagina.screenshot({ path: 'test-results/t350-movil-fallo.png' })
  await escribir('Sigue')
  sumar([...comandos(1, 4), respuesta('r1', 1), ...comandos(5, 2), respuesta('r2', 1)], 'terminada')
  await expect(pagina.getByRole('button', { name: /^Proceso/ })).toHaveCount(2)
  await expect(pagina.getByText('r1, párrafo 1 de la respuesta.')).toBeVisible()
  await expect(pagina.getByText('r2, párrafo 1 de la respuesta.')).toBeVisible()
})

test('lo que escribe la IA, con su formato; tocar una pregunta que dejó la abre (T-320)', async () => {
  const md = `## Lo que hice
Pasaron **208** paquetes, con \`migrar.ts\`. Mira [la guía](https://ejemplo.org/guia).

- uno
- dos

| Paquetes | Cuántos | De dónde vienen | Qué falta mirar en cada uno |
|---|---|---|---|
| Migrados | 208 | \`docs/paquetes/viejos/formato-anterior\` | nada |

\`\`\`
pnpm test --run tests/una-prueba-con-un-nombre-bastante-largo.test.ts
\`\`\``
  conv.terminar('Listo.')
  conv.entradas = [
    { tipo: 'ia', id: 'f1', html: htmlDeMensaje(md), cuando: Date.now() },
    {
      tipo: 'ia',
      id: 'f3',
      html: '<p>Está en <code><a href="#" data-doc="docs/estado.md" data-ancla="">docs/estado.md</a></code>.</p>',
      cuando: Date.now(),
    },
    {
      tipo: 'preguntas',
      id: 'f2',
      preguntas: [
        {
          codigo: 'Q-42',
          pregunta: 'Compara dos paquetes',
          tipo: 'prueba',
          frena: false,
          enPausa: false,
          frente: null,
        },
      ],
    },
  ]
  await emparejarYEntrar()
  const texto = pagina.locator('.mensaje-ia .texto-doc').first()
  // Un documento que nombra la IA no parece un enlace: el celular todavía no los abre.
  const nombra = pagina.locator('.mensaje-ia .texto-doc', { hasText: 'Está en' })
  await expect(nombra.locator('code')).toHaveText('docs/estado.md')
  await expect(nombra.locator('a')).toHaveCount(0)
  await expect(texto.locator('strong')).toHaveText('208')
  await expect(texto.locator('h2')).toHaveText('Lo que hice')
  await expect(texto.locator('li')).toHaveCount(2)
  await expect(texto.locator('td')).toHaveCount(4)
  // La lista lleva sus viñetas y la última columna no queda de una letra de ancho.
  await expect(texto.locator('ul')).toHaveCSS('list-style-type', 'disc')
  expect((await texto.locator('td').last().boundingBox())?.width ?? 0).toBeGreaterThan(120)
  // Nada ensancha la pantalla: lo ancho se corre adentro.
  const anchos = await pagina.evaluate(() => {
    const h = document.querySelector('.hilo') as HTMLElement
    const t = document.querySelector('.texto-doc table') as HTMLElement
    return { hilo: h.scrollWidth - h.clientWidth, tabla: t.scrollWidth - t.clientWidth }
  })
  expect(anchos.hilo).toBe(0)
  expect(anchos.tabla).toBeGreaterThan(0)
  await pagina.screenshot({ path: 'test-results/an10-chat.png' })
  // Un enlace sale al navegador; la app queda donde estaba.
  await pagina.context().route('https://ejemplo.org/**', (r) => r.fulfill({ body: 'guía' }))
  const [afuera] = await Promise.all([
    pagina.context().waitForEvent('page'),
    texto.getByRole('link', { name: 'la guía' }).click(),
  ])
  expect(afuera.url()).toBe('https://ejemplo.org/guia')
  await afuera.close()

  // Ya no está entre las preguntas: lo dice, sin creer que la PC no responde.
  await pagina.getByLabel('Mensaje para la IA').fill('Lo miro y te digo')
  await pagina.getByRole('button', { name: /Te dejó Q-42/ }).click()
  await expect(pagina.getByText('Q-42 ya no espera tu respuesta.')).toBeVisible()
  await expect(pagina.getByText('Tu PC no responde')).toHaveCount(0)
  // Lo escrito sigue al ir al reloj y volver.
  await pagina.getByRole('button', { name: 'Conversaciones anteriores' }).click()
  await pagina.getByRole('button', { name: 'Volver' }).click()
  await expect(pagina.getByLabel('Mensaje para la IA')).toHaveValue('Lo miro y te digo')
})

test('una pregunta muestra la imagen que cita, y tocarla la abre entera (T-352)', async () => {
  const pedidas: string[] = []
  Object.assign(conv.para, {
    imagen: async (_: string, cual: string, tam: string) => {
      pedidas.push(`${tam} ${cual}`)
      if (cual.includes('danada')) return 'data:image/png;base64,AAAA'
      if (cual.includes('no-se-pudo')) return null
      return `data:image/png;base64,${PNG.toString('base64')}`
    },
  })
  abiertas = [conCaptura('docs/evidencia/T-1/claro.png', 'docs/danada.png', 'docs/no-se-pudo.png')]
  await emparejar()
  await pagina
    .getByRole('navigation', { name: 'Secciones' })
    .getByRole('button', { name: /Bandeja/ })
    .click()
  await pagina.locator('.q', { hasText: 'Mira la tarjeta' }).click()
  const citadas = pagina.getByRole('list', { name: 'Imágenes citadas' })
  // La dañada y la que la PC no pudo mandar no dejan su cuadro (lo encontró el evaluador).
  await expect(citadas.locator('li')).toHaveCount(1)
  await expect(citadas.locator('img')).toHaveCount(1)
  await pagina.screenshot({ path: 'test-results/t352-movil.png' })
  await citadas.getByRole('button', { name: 'claro.png' }).click()
  await expect(pagina.getByRole('img', { name: 'La imagen claro.png' })).toBeVisible()
  // Ni se ofrecen abajo, al tener la buena abierta.
  await expect(pagina.locator('.encima').getByText(/danada|no-se-pudo/)).toHaveCount(0)
  await pagina.screenshot({ path: 'test-results/t352-movil-entera.png' })
  await pagina.goBack()
  await expect(pagina.locator('.encima')).toHaveCount(0)
  expect(pedidas.filter((p) => p.includes('claro'))).toEqual([
    'mini docs/evidencia/T-1/claro.png',
    'entera docs/evidencia/T-1/claro.png',
  ])
})

test('si todas las imágenes que cita están dañadas, no queda ni la lista vacía (T-352)', async () => {
  Object.assign(conv.para, { imagen: async () => 'data:image/png;base64,AAAA' })
  abiertas = [conCaptura('docs/danada.png', 'docs/otra.png')]
  await emparejar()
  await pagina
    .getByRole('navigation', { name: 'Secciones' })
    .getByRole('button', { name: /Bandeja/ })
    .click()
  await pagina.locator('.q', { hasText: 'Mira la tarjeta' }).click()
  await expect(pagina.getByText('Se entiende')).toBeVisible()
  await expect(pagina.locator('.maquetas-cel')).toHaveCount(0)
})

test('lo que nombra la IA se ve debajo del renglón, y tocarlo lo abre entero (T-322)', async () => {
  const pedidas: string[] = []
  Object.assign(conv.para, {
    imagen: async (_: string, cual: string, tam: string) => {
      pedidas.push(`${tam} ${cual}`)
      if (cual.includes('danada')) return 'data:image/png;base64,AAAA'
      return cual.includes('no-se-pudo') ? null : `data:image/png;base64,${PNG.toString('base64')}`
    },
  })
  const lugar = (ruta: string) =>
    `<code>${ruta}</code><span class="mirar-chat"><img src="imagen-doc://x/${ruta}?v=7" alt="x" data-ruta="${ruta}" loading="lazy"></span>`
  conv.terminar('Listo.')
  conv.entradas = [
    {
      tipo: 'ia',
      id: 'g1',
      html: `<ul><li>La captura: ${lugar('docs/capturas/claro.png')}</li><li>La otra: ${lugar('docs/no-se-pudo.png')}</li><li>La maqueta: ${lugar('docs/diseno/pantallas/inicio.html')}</li><li>Dañada: ${lugar('docs/danada.png')}</li></ul>`,
      cuando: Date.now(),
    },
  ]
  await emparejarYEntrar()
  await pagina.getByLabel('Mensaje para la IA').fill('A medio escribir')
  const lineas = pagina.locator('.mensaje-ia li')
  const chica = lineas.nth(0).getByRole('button', { name: 'Ver claro.png' })
  await expect(chica).toBeVisible()
  await expect(lineas.nth(2).getByRole('button', { name: 'Ver inicio.html' })).toBeVisible()
  // La que no se pudo: solo su ruta, sin un cuadro.
  await expect(lineas.nth(1).locator('.mirar-chat')).toBeHidden()
  // Una dañada, igual (lo encontró el evaluador).
  await expect(lineas.nth(3).locator('[data-ver]')).toHaveCount(0)
  await expect(lineas.nth(3).locator('.mirar-chat')).toBeHidden()
  await pagina.screenshot({ path: 'test-results/t322-movil.png' })
  await chica.click()
  const visor = pagina.getByRole('dialog', { name: 'docs/capturas/claro.png' })
  await expect(visor.getByRole('img', { name: 'La imagen claro.png' })).toBeVisible()
  await pagina.screenshot({ path: 'test-results/t322-movil-entera.png' })
  await pagina.goBack()
  await expect(visor).toHaveCount(0)
  await expect(pagina.getByLabel('Mensaje para la IA')).toHaveValue('A medio escribir')
  await expect(chica).toBeVisible()
  // Cada una se pide una vez, y la entera recién al tocarla.
  expect(pedidas.filter((p) => p.endsWith('claro.png'))).toEqual([
    'mini docs/capturas/claro.png',
    'entera docs/capturas/claro.png',
  ])
})

test('un chat nuevo (T-320): en blanco sin mandar nada, volver a la de antes, y empieza con lo que mandes', async () => {
  await emparejarYEntrar()
  const nueva = pagina.getByRole('button', { name: 'Conversación nueva' })
  const cuadro = pagina.getByLabel('Mensaje para la IA')
  const estado = pagina.locator('.nombre-conv span')

  // Trabajando: no corta nada y dice cuándo se puede.
  await nueva.click()
  await expect(pagina.locator('.nota-conv')).toContainText('La IA está trabajando')
  await expect(pagina.getByText('Leo tu respuesta a Q-41')).toBeVisible()
  expect(conv.detenidas).toBe(0)

  // Terminada: en blanco, y Volver a la de antes, sin mandar nada.
  celular.alCambioConversacion(conv.terminar('Listo.'))
  await expect(estado).toContainText('Terminó a las')
  await expect(pagina.locator('.nota-conv')).toHaveCount(0)
  await nueva.click()
  await expect(estado).toHaveText('Conversación nueva')
  await expect(pagina.getByText('Leo tu respuesta a Q-41')).toHaveCount(0)
  await expect(nueva).toBeDisabled()
  await pagina.screenshot({ path: 'test-results/t320-movil-nueva.png' })
  await pagina.getByRole('button', { name: 'Volver a la de antes' }).click()
  await expect(pagina.getByText('Listo.', { exact: true })).toBeVisible()
  expect(conv.enviados).toHaveLength(0)

  // Si la IA empieza a trabajar mientras escribes, vuelve a la que trabaja y lo escrito queda.
  await nueva.click()
  await cuadro.fill('Revisa los permisos')
  conv.ficha = ficha('trabajando')
  // Enviar justo antes de que el celular lo sepa: no sale, lo dice, y el aviso se va cuando el turno termina.
  await pagina.getByRole('button', { name: 'Enviar' }).click()
  await expect(pagina.locator('.nota-conv')).toContainText('No salió: la IA empezó a trabajar')
  await expect(estado).toContainText('Trabajando', { timeout: 15_000 })
  await expect(cuadro).toHaveValue('Revisa los permisos')
  celular.alCambioConversacion(conv.terminar('Listo otra vez.'))
  await expect(estado).toContainText('Terminó a las')
  await expect(pagina.locator('.nota-conv')).toHaveCount(0)

  // Lo que mandas empieza la nueva: se ve solo eso.
  await nueva.click()
  await pagina.getByRole('button', { name: 'Enviar' }).click()
  await expect.poll(() => conv.enviados.length).toBe(1)
  expect(conv.enviados[0]).toEqual({ texto: 'Revisa los permisos', nueva: true })
  await expect(estado).toContainText('Trabajando')
  await expect(pagina.locator('.mensaje-yo')).toHaveCount(1)
  await expect(cuadro).toHaveValue('')

  // Lo que sigue va a esa misma, no a otra.
  celular.alCambioConversacion(conv.terminar('Revisados.'))
  await expect(estado).toContainText('Terminó a las')
  await pagina.getByRole('button', { name: 'Continuar' }).click()
  await expect.poll(() => conv.enviados.length).toBe(2)
  expect(conv.enviados[1]).toEqual({})
})

test('sin la PC, ninguna fila dice que trabaja (T-351)', async () => {
  vivos = [{ proyecto: RUTA, ruta: RUTA, paso: 'La lluvia', cuando: null }]
  await emparejar()
  await expect(pagina.locator('.proy .senal')).toHaveCount(2)
  await celular.cerrar()
  await expect(pagina.getByText('Tu PC no responde').first()).toBeVisible({ timeout: 30_000 })
  await expect(pagina.locator('.proy .senal')).toHaveCount(0)

  // Al abrir con una PC que no contesta, tampoco mientras se espera: nunca aparece una señal de la última vez.
  await pagina.addInitScript(() => {
    const w = window as unknown as { huboSenal: boolean }
    w.huboSenal = false
    new MutationObserver(() => {
      if (document.querySelector('.proy .senal')) w.huboSenal = true
    }).observe(document, { childList: true, subtree: true })
  })
  await pagina.reload()
  await expect(pagina.locator('.proy').first()).toBeVisible()
  await expect(pagina.getByText('Tu PC no responde').first()).toBeVisible({ timeout: 30_000 })
  expect(await pagina.evaluate(() => (window as unknown as { huboSenal: boolean }).huboSenal)).toBe(false)
})

test('lo que sigue en marcha se ve en todos lados (T-351)', async () => {
  // Pensando, sin un paso en curso: el hilo termina en «Trabajando».
  conv.entradas = conv.entradas.slice(0, 2)
  vivos = [{ proyecto: RUTA, ruta: 'C:\\copias\\sonido', paso: 'La lluvia bajo techo', cuando: null }]
  await emparejar()
  await pagina.getByRole('button', { name: /Alfa/ }).click()
  const ahora = pagina.locator('.ahora-trabaja')
  await expect(ahora).toContainText('Avanza solo: La lluvia bajo techo')
  await pagina.screenshot({ path: 'test-results/an18-ahora.png' })
  await ahora.click()
  await expect(pagina.locator('.sigue-cel')).toHaveText('Trabajando')
  await expect(pagina.locator('.en-marcha')).toHaveText('Avanza solo: La lluvia bajo techo')
  await pagina.screenshot({ path: 'test-results/an18-trabajando.png' })

  // Terminó el turno y espera lo que dejó corriendo; el encargo sigue, y el punto de Chat también.
  conv.ficha = { ...ficha('terminada'), fondo: ['pnpm test'] }
  tuyas = []
  // La conversación quieta se vuelve a pedir cada 6 s.
  await expect(pagina.locator('.nombre-conv')).toContainText('Espera lo que dejó corriendo', {
    timeout: 10_000,
  })
  await expect(pagina.locator('.en-marcha')).toContainText('Espera lo que dejó corriendo: pnpm test')
  await expect(pagina.locator('.sigue-cel')).toHaveCount(0)
  await expect(pagina.locator('.abajo-cel .punto-vivo')).toBeVisible()
  await pagina.screenshot({ path: 'test-results/an18-espera.png' })

  // Con varias a la vez, un renglón por cosa: ninguna se tapa, tampoco las IA de otros frentes.
  const otro = (paso: string) => ({ proyecto: RUTA, ruta: `C:\\copias\\${paso}`, paso, cuando: null })
  vivos = [otro('Que se corte la luz con un rayo cerca de la casa'), otro('La escopeta')]
  enCopias = [RUTA, RUTA]
  const lineas = pagina.locator('.en-marcha .linea-marcha.verde')
  await expect(lineas).toHaveCount(3, { timeout: 10_000 })
  await expect(lineas.nth(1)).toHaveText('Avanza solo: La escopeta')
  await expect(lineas.nth(2)).toHaveText('2 IA en otros frentes')
  await pagina.screenshot({ path: 'test-results/an18-varias.png' })
  enCopias = []

  // Al terminar todo no queda ninguna señal.
  vivos = []
  conv.ficha = ficha('terminada')
  celular.avisar({ que: 'proyectos' })
  await expect(pagina.locator('.en-marcha')).toHaveCount(0, { timeout: 10_000 })
  await expect(pagina.locator('.abajo-cel .punto-vivo')).toHaveCount(0)
})

test('sin la PC: lo último que se vio, sin escribir', async () => {
  await emparejarYEntrar()
  await expect(pagina.getByText('Leo tu respuesta a Q-41')).toBeVisible()
  await celular.cerrar()
  await expect(pagina.getByText('Tu PC no responde')).toBeVisible({ timeout: 60_000 })
  await expect(pagina.getByLabel('Mensaje para la IA')).toBeDisabled()
  await expect(pagina.getByLabel('Mensaje para la IA')).toHaveAttribute(
    'placeholder',
    'Sin la PC no se le puede escribir',
  )
  await expect(pagina.getByText('Leo tu respuesta a Q-41')).toBeVisible()
  // Lo que se ve es de antes: nada late y no hay Detener, solo Continuar apagado.
  await expect(pagina.locator('.vivo')).toHaveCount(0)
  await expect(pagina.locator('.nombre-conv span')).toHaveText('Trabajaba la última vez que la viste')
  await expect(pagina.locator('.abajo-cel .punto-vivo')).toHaveCount(0)
  await expect(pagina.getByRole('button', { name: 'Continuar' })).toBeDisabled()
  await expect(pagina.getByRole('button', { name: 'Detener' })).toHaveCount(0)
  await expect(pagina.getByRole('button', { name: 'Conversación nueva' })).toBeDisabled()
  await pagina.screenshot({ path: 'test-results/t267-movil-sin-pc.png' })
})

test('el reloj: las conversaciones anteriores, una abierta para leer y la de ahora vuelve a escribirle', async () => {
  await emparejarYEntrar()
  await expect(pagina.getByText('Leo tu respuesta a Q-41')).toBeVisible()
  await pagina.getByRole('button', { name: 'Conversaciones anteriores' }).click()

  // La lista: la más nueva primero, la de ahora marcada, la que empezó Iridium solo y la de un frente.
  await expect(pagina.locator('.nombre-conv b')).toHaveText('Conversaciones')
  const filas = pagina.locator('.anteriores-conv .proy')
  await expect(filas).toHaveCount(3)
  await expect(filas.nth(0)).toContainText('La de ahora')
  await expect(filas.nth(1)).toContainText('la empezó Iridium solo')
  await expect(filas.nth(1)).toContainText('ayer')
  await expect(filas.nth(2)).toContainText('en paralelo: Tablero')
  await pagina.screenshot({ path: 'test-results/t267-movil-anteriores.png' })

  // Una anterior se lee: su texto y sus pasos, sin cuadro para escribir.
  await filas.nth(1).click()
  await expect(pagina.getByText('Definí el formato nuevo de los paquetes')).toBeVisible()
  // Sus pasos llegan plegados, y se abren al tocar la línea (T-350).
  await expect(pagina.locator('.paso')).toHaveCount(0)
  await pagina.getByRole('button', { name: /^Proceso/ }).click()
  await expect(pagina.locator('.paso')).toHaveCount(1)
  await expect(pagina.locator('.vivo')).toHaveCount(0)
  await expect(pagina.getByLabel('Mensaje para la IA')).toHaveCount(0)
  await expect(pagina.locator('.pie-leida')).toContainText('Para seguirla, elígela en la PC')
  await pagina.screenshot({ path: 'test-results/t267-movil-leida.png' })
  expect(conv.enviados).toHaveLength(0)

  // Una que la PC ya no tiene lo dice.
  await pagina.getByRole('button', { name: 'Volver' }).click()
  await filas.nth(2).click()
  await expect(pagina.getByText('Esta conversación ya no está en la PC.')).toBeVisible()
  // Y no invita a seguirla en la PC.
  await expect(pagina.locator('.pie-leida')).toHaveCount(0)

  // Atrás vuelve a la lista; la de ahora vuelve a la conversación, que se sigue escribiendo.
  await pagina.getByRole('button', { name: 'Volver' }).click()
  await filas.nth(0).click()
  await expect(pagina.getByLabel('Mensaje para la IA')).toBeVisible()
  await expect(pagina.getByText('Leo tu respuesta a Q-41')).toBeVisible()
})

test('el modelo elegido se ve enseguida, aunque la PC tarde, y vuelve al de antes si no lo acepta (T-324)', async () => {
  let ajuste: AjusteIa = { modelo: null, esfuerzo: null }
  let responder = () => {}
  let falla = false
  let pedidos = 0
  const modelos: IaCelular['modelos'] = ['default', 'haiku'].map((id) => ({
    id,
    nombre: id === 'haiku' ? 'Haiku' : 'Default (recommended)',
    descripcion: id === 'haiku' ? 'El que menos gasta' : 'Opus 5.5 · Lo mejor',
    esfuerzos: [],
    modeloReal: null,
    esfuerzoPredeterminado: null,
  }))
  Object.assign(conv.para, {
    ia: async (_: string, c: ConversacionProyecto): Promise<IaCelular> => ({
      modelos,
      conversacion: c.id,
      ajuste,
      nueva: { modelo: null, esfuerzo: null },
    }),
    ajustar: async (_: string, a: AjusteIa) => {
      pedidos += 1
      await new Promise<void>((listo) => {
        responder = listo
      })
      if (falla) throw new Error('ese modelo ya no está')
      ajuste = a
    },
  })
  await emparejarYEntrar()
  const modelo = pagina.locator('.linea-ia .boton').first()
  const hoja = pagina.getByRole('dialog', { name: 'Con qué trabaja' })
  await expect(modelo).toHaveText('Opus 5.5')

  await modelo.click()
  await hoja.getByRole('button', { name: /Haiku/ }).click()
  await expect(modelo).toHaveText('Haiku', { timeout: 1000 })
  await expect.poll(() => pedidos).toBe(1)
  // La conversación se vuelve a pedir cada 2 s y la PC todavía dice el de antes: sigue el elegido.
  await pagina.waitForTimeout(3000)
  await expect(modelo).toHaveText('Haiku', { timeout: 100 })
  await pagina.screenshot({ path: 'test-results/an14-modelo.png' })
  responder()
  await expect(modelo).toBeEnabled()
  await expect(modelo).toHaveText('Haiku', { timeout: 100 })

  falla = true
  await modelo.click()
  await hoja.getByRole('button', { name: /Opus 5.5/ }).click()
  await expect(modelo).toHaveText('Opus 5.5', { timeout: 1000 })
  await expect.poll(() => pedidos).toBe(2)
  responder()
  await expect(pagina.locator('.nota-conv')).toContainText('No se pudo: ese modelo ya no está')
  await expect(modelo).toHaveText('Haiku')
  await pagina.screenshot({ path: 'test-results/an14-no-acepta.png' })
})

test('un pedido viejo que falla no dice «Tu PC no responde» si la PC ya contestó otro (T-324)', async () => {
  await emparejarYEntrar()
  await expect(pagina.getByText('Leo tu respuesta a Q-41')).toBeVisible()
  // Cada vez que el aviso aparece, aunque sea un instante, queda anotado.
  await pagina.evaluate(() => {
    const w = window as unknown as { avisos: number }
    w.avisos = 0
    new MutationObserver(() => {
      if (document.querySelector('.sin-pc')) w.avisos += 1
    }).observe(document.body, { childList: true, subtree: true })
  })
  let retenido: (() => Promise<void>) | null = null
  let pedidas = 0
  await pagina.context().route('**/api/proyectos', async (ruta) => {
    pedidas += 1
    if (pedidas > 1) return ruta.fallback()
    await new Promise<void>((listo) => {
      retenido = async () => {
        await ruta.abort('connectionfailed')
        listo()
      }
    })
  })
  // Al volver a la app se pide todo: ese pedido queda colgado mientras el chat sigue hablando con la PC.
  await pagina.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect.poll(() => retenido !== null).toBe(true)
  await pagina.waitForResponse((r) => r.url().includes('/api/conversaciones/'))
  await (retenido as unknown as () => Promise<void>)()
  await expect.poll(() => pedidas, { timeout: 10_000 }).toBeGreaterThan(1)
  await pagina.waitForTimeout(500)
  expect(await pagina.evaluate(() => (window as unknown as { avisos: number }).avisos)).toBe(0)
})

test('los controles del chat (T-320): el modelo, el uso, seguir una anterior y la de un frente en paralelo', async () => {
  // La PC que sabe hacerlo: con sus modelos, el uso y un frente trabajando en una copia.
  const COPIA = 'C:\\datos\\copias\\alfa-galeria'
  const frente = new ConversacionFalsa()
  frente.entradas = [{ tipo: 'ia', id: 'g0', html: '<p>Armo la grilla de fotos.</p>', cuando: Date.now() }]
  let actual = 'conv-1'
  let frenteTrabaja = true
  let ajuste: AjusteIa = { modelo: null, esfuerzo: null }
  const pedidos: { ruta: string; p: PedidoSeguir; ajuste: AjusteIa | undefined }[] = []
  const de = (ruta: string) => (ruta === COPIA ? frente : conv)
  const { abrir, seguir, leer } = conv.para
  Object.assign(conv.para, {
    abrir: async (ruta: string) =>
      ruta === COPIA ? { ...(await frente.para.abrir()), id: 'conv-g' } : { ...(await abrir()), id: actual },
    seguir: async (ruta: string, p: PedidoSeguir, a?: AjusteIa) => {
      pedidos.push({ ruta, p, ajuste: a })
      await (ruta === COPIA ? frente.para.seguir : seguir)(ruta, p)
    },
    detener: async (ruta: string) => {
      de(ruta).detenidas += 1
    },
    ia: async (_: string, c: ConversacionProyecto): Promise<IaCelular> => ({
      modelos: [
        {
          id: 'default',
          nombre: 'Default (recommended)',
          descripcion: 'Opus 5.5 · Lo mejor',
          esfuerzos: ['low', 'medium', 'high'],
          modeloReal: null,
          esfuerzoPredeterminado: 'medium',
        },
        {
          id: 'haiku',
          nombre: 'Haiku',
          descripcion: 'El que menos gasta',
          esfuerzos: [],
          modeloReal: null,
          esfuerzoPredeterminado: null,
        },
        {
          id: 'codex:luna',
          nombre: 'GPT-6 Luna',
          descripcion: 'De OpenAI',
          esfuerzos: ['low', 'medium'],
          modeloReal: null,
          esfuerzoPredeterminado: 'medium',
          motor: 'codex',
        },
      ],
      conversacion: c.id,
      ajuste,
      nueva: { modelo: null, esfuerzo: null },
    }),
    ajustar: async (_: string, a: AjusteIa) => {
      ajuste = a
    },
    uso: (): UsoCelular => ({
      claude: {
        cincoHoras: { usado: 34, libera: Date.now() + 3_600_000, agotada: false },
        semana: { usado: 80, libera: Date.now() + 3 * 86_400_000, agotada: false },
        ritmo: null,
        leido: Date.now(),
      },
      codex: [],
      planCodex: null,
    }),
    elegir: async (_: string, id: string) => {
      const l = await leer('', id)
      if (!l) return false
      actual = id
      conv.entradas = l.entradas
      return true
    },
    frentes: async () => [
      { clave: 'galeria', nombre: 'Galería', trabajando: frenteTrabaja, sola: false, carpeta: COPIA },
    ],
  })
  await emparejarYEntrar()
  const modelo = pagina.locator('.linea-ia .boton').first()
  const cuadro = pagina.getByLabel('Mensaje para la IA')
  const estado = pagina.locator('.nombre-conv span')
  const hoja = pagina.getByRole('dialog', { name: 'Con qué trabaja' })

  // La línea: con qué trabaja y cuánto se usó. Trabajando también se cambia, sin mandar nada.
  await expect(modelo).toHaveText('Opus 5.5 · Medio')
  await expect(pagina.locator('.uso-linea')).toHaveText('5 h 34 %Semana 80 %')
  await modelo.click()
  await expect(hoja).toBeVisible()
  await pagina.screenshot({ path: 'test-results/an11-modelo.png' })
  await hoja.getByRole('radio', { name: 'Alto' }).click()
  await expect(hoja).toHaveCount(0)
  await expect(modelo).toHaveText('Opus 5.5 · Alto')
  // Atrás de Android cierra la hoja y deja el chat; con la IA trabajando, la otra IA espera.
  await modelo.click()
  await pagina.goBack()
  await expect(hoja).toHaveCount(0)
  await expect(cuadro).toBeVisible()
  await modelo.click()
  await hoja.getByRole('button', { name: /GPT-6 Luna/ }).click()
  await expect(pagina.locator('.nota-conv')).toContainText('Se puede cuando termine')
  expect(ajuste).toEqual({ modelo: null, esfuerzo: 'high' })

  // El uso, con el detalle de la PC.
  await pagina.getByRole('button', { name: 'Uso de la suscripción' }).click()
  const uso = pagina.getByRole('dialog', { name: 'Uso' })
  await expect(uso).toContainText('Ventana de 5 horas')
  await expect(uso).toContainText('34 % usado')
  await expect(uso).toContainText('Se libera')
  await pagina.screenshot({ path: 'test-results/an11-uso.png' })
  await uso.getByRole('button', { name: 'Cerrar la hoja' }).click()
  await expect(uso).toHaveCount(0)

  // Terminada, la otra IA deja una en blanco con ese modelo; la de antes no cambia.
  celular.alCambioConversacion(conv.terminar('Listo.'))
  await expect(estado).toContainText('Terminó a las')
  await modelo.click()
  await hoja.getByRole('button', { name: /GPT-6 Luna/ }).click()
  await expect(estado).toHaveText('Conversación nueva')
  await expect(modelo).toHaveText('GPT-6 Luna · Bajo')
  await pagina.getByRole('button', { name: 'Volver a la de antes' }).click()
  await expect(modelo).toHaveText('Opus 5.5 · Alto')
  expect(pedidos).toHaveLength(0)

  // Una nueva con otro modelo: viaja con lo primero que se manda.
  await pagina.getByRole('button', { name: 'Conversación nueva' }).click()
  await expect(modelo).toHaveText('Opus 5.5 · Medio')
  await modelo.click()
  await hoja.getByRole('button', { name: /Haiku/ }).click()
  await cuadro.fill('Otro tema')
  await pagina.getByRole('button', { name: 'Enviar' }).click()
  await expect.poll(() => pedidos.length).toBe(1)
  expect(pedidos[0]).toMatchObject({
    p: { texto: 'Otro tema', nueva: true },
    ajuste: { modelo: 'haiku', esfuerzo: null },
  })
  celular.alCambioConversacion(conv.terminar('Hecho.'))
  await expect(estado).toContainText('Terminó a las')

  // El reloj: el frente arriba; una anterior se sigue y lo escrito sin mandar queda.
  await cuadro.fill('Sigue con la migración')
  await pagina.getByRole('button', { name: 'Conversaciones anteriores' }).click()
  await expect(pagina.getByRole('heading', { name: 'Frentes en paralelo' })).toBeVisible()
  await pagina.screenshot({ path: 'test-results/an11-reloj.png' })
  // Con el reloj abierto, «Trabajando» sigue a la PC sin salir y volver a entrar.
  const filaFrente = pagina.getByRole('button', { name: /Galería/ })
  await expect(filaFrente).toContainText('Trabajando')
  frenteTrabaja = false
  await expect(filaFrente).toContainText('Quieto', { timeout: 10_000 })
  frenteTrabaja = true
  await expect(filaFrente).toContainText('Trabajando', { timeout: 10_000 })
  await pagina.getByRole('button', { name: /El tablero/ }).click()
  await expect(pagina.getByRole('button', { name: 'Seguir esta conversación' })).toHaveCount(0)
  await pagina.getByRole('button', { name: 'Volver' }).click()
  await pagina.getByRole('button', { name: /el formato nuevo de los paquetes/ }).click()
  await expect(pagina.getByText('Definí el formato nuevo')).toBeVisible()
  await pagina.screenshot({ path: 'test-results/an11-leida.png' })
  await pagina.getByRole('button', { name: 'Seguir esta conversación' }).click()
  await expect(cuadro).toHaveValue('Sigue con la migración')
  await expect(pagina.getByText('Definí el formato nuevo')).toBeVisible()
  await expect(pagina.getByRole('navigation', { name: 'Secciones de Alfa' })).toBeVisible()
  expect(actual).toBe('conv-0')
  expect(pedidos).toHaveLength(1)

  // El frente en paralelo: en vivo, con su cuadro, sin Nueva ni reloj ni la otra IA.
  await pagina.getByRole('button', { name: 'Conversaciones anteriores' }).click()
  await pagina.getByRole('button', { name: /Galería/ }).click()
  await expect(pagina.locator('.nombre-conv b')).toHaveText('Alfa › Galería')
  await expect(pagina.getByText('Armo la grilla de fotos')).toBeVisible()
  await expect(cuadro).toHaveValue('')
  await expect(pagina.getByRole('button', { name: 'Conversación nueva' })).toHaveCount(0)
  await expect(pagina.getByRole('button', { name: 'Conversaciones anteriores' })).toHaveCount(0)
  await modelo.click()
  await expect(hoja.getByRole('button', { name: /GPT-6 Luna/ })).toHaveCount(0)
  await pagina.goBack()
  await cuadro.fill('Y los videos')
  await pagina.getByRole('button', { name: 'Poner en cola' }).click()
  await expect(pagina.locator('.cola')).toContainText('Y los videos')
  await pagina.screenshot({ path: 'test-results/an11-frente.png' })
  celular.alCambioConversacion({ ...frente.terminar('Lista la grilla.'), ruta: COPIA })
  await expect.poll(() => pedidos.length).toBe(2)
  expect(pedidos[1]).toMatchObject({ ruta: COPIA, p: { texto: 'Y los videos' } })
  await pagina.getByRole('button', { name: 'Volver' }).click()
  await expect(pagina.locator('.nombre-conv b')).toHaveText('Conversaciones')

  // Sin la PC: el modelo no se cambia y el uso dice de cuándo es.
  await pagina.getByRole('button', { name: 'Volver' }).click()
  await expect(modelo).toBeEnabled()
  await celular.cerrar()
  await expect(pagina.getByText('Tu PC no responde')).toBeVisible({ timeout: 30_000 })
  await expect(modelo).toBeDisabled()
  await pagina.getByRole('button', { name: 'Uso de la suscripción' }).click()
  await expect(uso).toContainText('Tu PC no responde: es de las')
})

test('el chat general (T-320): su fila en Proyectos, sin Continuar, la cola, una nueva, el reloj y sin la PC', async () => {
  const RUTA_IDEAS = 'C:\\Proyectos\\.iridium\\Ideas'
  ideas = tarjeta('Ideas', { ruta: RUTA_IDEAS, hito: null, descripcion: 'Las ideas' })
  const pedidas = new Set<string>()
  const { abrir } = conv.para
  Object.assign(conv.para, {
    abrir: async (ruta: string) => {
      pedidas.add(ruta)
      return { ...(await abrir()), ruta, id: conv.entradas.length ? 'conv-1' : null }
    },
  })
  const terminar = (texto: string) =>
    celular.alCambioConversacion({ ...conv.terminar(texto), ruta: RUTA_IDEAS })
  conv.entradas = []
  conv.ficha = null

  await emparejar()
  // Aparte de la lista: arriba, y sin contarse como un proyecto.
  const fila = pagina.getByRole('button', { name: /Chat general/ })
  await expect(fila).toBeVisible()
  await expect(pagina.locator('.proyectos .proy')).toHaveCount(2)
  await expect(pagina.locator('.proyectos')).not.toContainText('Chat general')
  await pagina.screenshot({ path: 'test-results/t320-movil-general-fila.png' })
  await fila.click()

  // Sin conversación: para qué sirve, y vacío no se manda nada.
  const cuadro = pagina.getByLabel('Mensaje para la IA')
  const estado = pagina.locator('.nombre-conv span')
  const enviar = pagina.getByRole('button', { name: 'Enviar' })
  const continuar = pagina.getByRole('button', { name: 'Continuar' })
  await expect(pagina.locator('.nombre-conv b')).toHaveText('Chat general')
  await expect(pagina.getByText('Cuéntame una idea')).toBeVisible()
  await expect(enviar).toBeDisabled()
  await expect(continuar).toHaveCount(0)
  await expect(pagina.locator('.abajo-cel')).toHaveCount(0)
  await pagina.screenshot({ path: 'test-results/t320-movil-general-vacio.png' })

  // Un mensaje, otro en cola que sale solo al terminar.
  await cuadro.fill('¿Cuál de mis proyectos retomo?')
  await enviar.click()
  await expect(estado).toContainText('Trabajando')
  expect([...pedidas]).toEqual([RUTA_IDEAS])
  await cuadro.fill('Anota una idea suelta')
  await pagina.getByRole('button', { name: 'Poner en cola' }).click()
  await expect(pagina.locator('.cola')).toContainText('En cola')
  terminar('Beta: le falta una respuesta tuya.')
  await expect.poll(() => conv.enviados.map((p) => p.texto)).toHaveLength(2)
  terminar('Anotada.')
  await expect(estado).toContainText('Terminó')
  await expect(enviar).toBeDisabled()
  await expect(continuar).toHaveCount(0)
  await pagina.screenshot({ path: 'test-results/t320-movil-general.png' })

  // Una nueva: para qué sirve, y la de antes sigue ahí.
  await pagina.getByRole('button', { name: 'Conversación nueva' }).click()
  await expect(pagina.locator('.en-blanco')).toContainText('Cuéntame una idea')
  await expect(pagina.locator('.en-blanco')).not.toContainText('proyecto.')
  await expect(enviar).toBeDisabled()
  await pagina.getByRole('button', { name: 'Volver a la de antes' }).click()

  // El reloj, y Atrás hasta Proyectos.
  await pagina.getByRole('button', { name: 'Conversaciones anteriores' }).click()
  await expect(pagina.locator('.anteriores-conv .proy')).toHaveCount(3)
  await expect(pagina.locator('.nombre-conv span')).toHaveText('Chat general')
  await pagina.goBack()
  await expect(cuadro).toBeVisible()

  // Sin la PC, lo último que se vio y nada para escribir; tampoco «Continuar» apagado.
  await celular.cerrar()
  await expect(pagina.getByText('Tu PC no responde')).toBeVisible({ timeout: 60_000 })
  await expect(cuadro).toBeDisabled()
  await expect(pagina.getByText('Anotada.')).toBeVisible()
  await expect(enviar).toBeDisabled()
  await expect(continuar).toHaveCount(0)
  await pagina.goBack()
  await expect(pagina.getByRole('heading', { name: 'Proyectos' })).toBeVisible()
  await expect(fila).toBeVisible()
})

test('una PC sin el chat general: la fila no está, y se va si estaba (T-320)', async () => {
  ideas = tarjeta('Ideas', { ruta: 'C:\\Proyectos\\.iridium\\Ideas' })
  await emparejar()
  const fila = pagina.getByRole('button', { name: /Chat general/ })
  await expect(fila).toBeVisible()
  ideas = null
  celular.avisar({ que: 'proyectos' })
  await expect(fila).toHaveCount(0)
  await pagina.reload()
  await expect(pagina.getByRole('button', { name: /Alfa/ })).toBeVisible()
  await expect(fila).toHaveCount(0)
})
