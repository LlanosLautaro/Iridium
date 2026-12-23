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
import type {
  CambioConversacion,
  ConversacionAnterior,
  ConversacionLeida,
  ConversacionProyecto,
  Entrada,
  FichaSesion,
  PedidoSeguir,
  TarjetaProyecto,
} from '../../src/compartido/puente'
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
  'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAEklEQVR42mNk+M9QzwAEjDAGACCDAv8cI7IoAAAAAElFTkSuQmCC',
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
  dir = await mkdtemp(join(tmpdir(), 'iridium-movil-chat-'))
  conv = new ConversacionFalsa()
  celular = new Celular({
    certificado: certificadoDeLaPrueba,
    archivo: archivoCelular(join(dir, 'celular.json')),
    red: redFalsa('falso'),
    puerto: 0,
    version: '9.9.9',
    proyectos: async () => ({
      tipo: 'lista',
      raiz: 'C:\\Proyectos',
      proyectos: [tarjeta('Alfa'), tarjeta('Beta')],
      iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
    }),
    preguntas: async (ruta) => ({ tipo: 'ok', ruta, pendientes: [] }),
    responder: async () => ({ tipo: 'no-esta' }),
    ideas: async () => ({ tipo: 'ok', ideas: [] }),
    anotar: async () => ({ tipo: 'error', mensaje: 'sin ideas' }),
    avance: async () => ({ vivos: [], renglones: [], ahora: Date.now(), tuyas: [RUTA] }),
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
  await expect(pagina.getByText('Leo tu respuesta a Q-41')).toBeVisible()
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
