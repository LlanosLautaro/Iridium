// Los comandos del chat plegados (T-350), en un Android de verdad: la app instalada desde su APK, contra el servidor del
// celular con una conversación falsa de muchos comandos. A la vista mientras trabaja; al terminar, en la línea
// «Proceso», que se abre y se cierra al tocarla; quien lee más arriba no se mueve. Capturas en
// `test-results/telefono-proceso-*`.
import { mkdtemp, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type AndroidDevice, expect, type Page, test } from '@playwright/test'
import type {
  ConversacionLeida,
  ConversacionProyecto,
  Entrada,
  FichaSesion,
  PedidoSeguir,
  TarjetaProyecto,
} from '../../src/compartido/puente'
import { archivoCelular } from '../../src/main/infra/celular'
import { redFalsa } from '../../src/main/infra/red-local'
import { Celular } from '../../src/main/puente/celular'
import { apagar, captura, gestoAtras, instalar, PC, prender } from '../../tools/telefono.ts'
import { certificadoDeLaPrueba } from '../e2e/certificado-movil'
import { conectar } from './pagina'

const PUERTO = 47394
const RUTA = 'C:\\Proyectos\\Alfa'
const ficha = (estado: FichaSesion['estado']): FichaSesion => ({
  ruta: RUTA,
  estado,
  preguntas: [],
  motivo: null,
})
const comandos = (desde: number, n: number): Entrada[] =>
  Array.from({ length: n }, (_, i) => ({
    tipo: 'herramienta' as const,
    id: `c${desde + i}`,
    accion: 'Ejecutó',
    objeto: `comando ${desde + i}`,
    ahora: 'Corriendo las pruebas',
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

let estado = ficha('trabajando')
let entradas: Entrada[] = [
  { tipo: 'usuario', id: 'u0', texto: 'Migra los paquetes', cuando: Date.now() - 4 * 60_000 },
  {
    tipo: 'ia',
    id: 'n0',
    html: '<p>Leo el formato viejo y sigo con la migración.</p>',
    cuando: Date.now() - 3 * 60_000,
  },
  ...comandos(1, 40),
]
let n = 0
const conversacion = {
  abrir: async (): Promise<ConversacionProyecto> => ({
    ruta: RUTA,
    id: 'conv-1',
    origen: 'iridium',
    arrancada: null,
    titulo: null,
    modificada: Date.now(),
    usadaAfuera: null,
    entradas,
    anteriores: 0,
    ficha: estado,
    contexto: null,
  }),
  seguir: async (_ruta: string, p: PedidoSeguir) => {
    entradas = [
      ...entradas,
      { tipo: 'usuario', id: `m${++n}`, texto: p.texto ?? 'Continuar', cuando: Date.now() },
    ]
    estado = ficha('trabajando')
  },
  detener: async () =>
    sumar([{ tipo: 'aviso', id: 'd1', clase: 'detenida', texto: 'Detuviste a la IA.' }], 'terminada'),
  foto: async () => '',
  lista: async () => [
    { id: 'conv-1', titulo: 'Migrar', modificada: Date.now(), origen: 'iridium' as const },
    {
      id: 'conv-0',
      titulo: 'El formato de los paquetes',
      modificada: Date.now() - 86_400_000,
      origen: 'iridium' as const,
    },
  ],
  leer: async (_ruta: string, id: string): Promise<ConversacionLeida> => ({
    id,
    titulo: 'El formato de los paquetes',
    modificada: Date.now() - 86_400_000,
    entradas: [
      { tipo: 'usuario', id: 'v0', texto: 'Define el formato', cuando: Date.now() - 86_400_000 },
      ...comandos(500, 25),
      respuesta('vieja', 2),
    ],
  }),
}

let dir: string
let celular: Celular
let telefono: AndroidDevice
let pagina: Page
let loPrendi = false

function sumar(nuevas: Entrada[], fin?: FichaSesion['estado']) {
  entradas = [...entradas, ...nuevas]
  if (fin) estado = ficha(fin)
  celular.alCambioConversacion({
    ruta: RUTA,
    id: 'conv-1',
    reiniciar: false,
    entradas: nuevas,
    ficha: estado,
    contexto: null,
  })
}

test.describe.configure({ mode: 'serial' })

test.beforeAll(async () => {
  test.setTimeout(360_000)
  dir = await mkdtemp(join(tmpdir(), 'iridium-tel-proceso-'))
  const alfa: TarjetaProyecto = {
    nombre: 'Alfa',
    ruta: RUTA,
    inicial: 'Al',
    estado: 'en-desarrollo',
    descripcion: '',
    archivado: false,
    reemplazadoPor: null,
    icono: null,
    problema: null,
    hito: { numero: 7, nombre: 'Construcción', proximoPaso: 'Seguir' },
    preguntas: { sinResponder: 0, frenan: 0, respondidas: 0 },
    revision: 0,
    skills: 0,
    framework: null,
    ultimoCambio: null,
  }
  celular = new Celular({
    certificado: certificadoDeLaPrueba,
    archivo: archivoCelular(join(dir, 'celular.json')),
    red: redFalsa('falso'),
    puerto: PUERTO,
    version: '9.9.9',
    proyectos: async () => ({
      tipo: 'lista',
      raiz: 'C:\\Proyectos',
      proyectos: [alfa],
      iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
    }),
    preguntas: async (ruta) => ({ tipo: 'ok', ruta, pendientes: [] }),
    responder: async () => ({ tipo: 'no-esta' }),
    ideas: async () => ({ tipo: 'ok', ideas: [] }),
    anotar: async () => ({ tipo: 'error', mensaje: 'sin ideas' }),
    avance: async () => ({ vivos: [], renglones: [], ahora: Date.now(), tuyas: [RUTA], tuyasEnCopias: [] }),
    conversacion,
    alCambio: () => {},
    registrar: () => {},
  })
  loPrendi = await prender()
  await instalar()
  ;({ telefono, pagina } = await conectar())
  const e = await celular.emparejar()
  if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)
  await pagina.getByRole('button', { name: 'Escribir el código' }).click()
  await pagina.getByLabel('Código', { exact: true }).fill(e.codigo)
  await pagina.getByPlaceholder('192.168.1.34').fill(`${PC}:${PUERTO}`)
  await pagina.getByRole('button', { name: 'Emparejar', exact: true }).click()
  await pagina.getByText('Alfa').first().click({ timeout: 20_000 })
  await pagina.getByRole('button', { name: 'Chat' }).click()
  // Recién prendido, el teléfono tarda en dibujar aunque la app ya conteste: una pantalla toda negra pesa unos 15 KB.
  await expect
    .poll(
      async () => {
        await captura('test-results/telefono-proceso-lista.png')
        return (await stat('test-results/telefono-proceso-lista.png')).size
      },
      { timeout: 90_000, intervals: [1000] },
    )
    .toBeGreaterThan(40_000)
})

test.afterAll(async () => {
  await telefono?.close().catch(() => {})
  await celular?.cerrar()
  if (loPrendi) await apagar()
  if (dir) await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

const linea = () => pagina.getByRole('button', { name: /^Proceso/ })
const pasos = () => pagina.locator('.paso')
const alto = async (texto: string) => (await pagina.getByText(texto, { exact: true }).boundingBox())?.y ?? -1

test('trabajando se ven todos; al terminar quedan en una línea que se abre y se cierra', async () => {
  await expect(pasos()).toHaveCount(40)
  await expect(linea()).toHaveCount(0)
  await captura('test-results/telefono-proceso-trabajando.png')
  sumar([respuesta('r1', 3)], 'terminada')
  await expect(linea()).toContainText('40 herramientas · 1 nota', { timeout: 20_000 })
  await expect(pasos()).toHaveCount(0)
  await expect(pagina.getByText('r1, párrafo 3 de la respuesta.')).toBeInViewport()
  await captura('test-results/telefono-proceso-plegado.png')
  await linea().click()
  await expect(pasos()).toHaveCount(40)
  await captura('test-results/telefono-proceso-abierto.png')
  await linea().click()
  await expect(pasos()).toHaveCount(0)
})

test('quien lee más arriba no se mueve al sumarse pasos ni al terminar', async () => {
  await pagina.getByLabel('Mensaje para la IA').fill('Sigue con los de prueba')
  await pagina.getByRole('button', { name: 'Enviar' }).click()
  await expect(pagina.getByRole('button', { name: 'Detener' })).toBeVisible()
  sumar(comandos(100, 60))
  await expect(pagina.getByText('comando 159', { exact: true })).toBeVisible({ timeout: 20_000 })
  await pagina
    .getByText('comando 125', { exact: true })
    .evaluate((e) => e.scrollIntoView({ block: 'center' }))
  await pagina.waitForTimeout(500)
  const antes = await alto('comando 125')
  sumar(comandos(160, 5))
  await expect(pagina.getByText('comando 164', { exact: true })).toBeAttached({ timeout: 20_000 })
  expect(Math.abs((await alto('comando 125')) - antes)).toBeLessThan(2)
  await captura('test-results/telefono-proceso-leyendo.png')
  sumar([respuesta('r2', 3)], 'terminada')
  await expect(pagina.getByText('r2, párrafo 3 de la respuesta.')).toBeAttached({ timeout: 20_000 })
  await pagina.waitForTimeout(500)
  expect(Math.abs((await alto('comando 125')) - antes)).toBeLessThan(2)
  await captura('test-results/telefono-proceso-leyendo-termino.png')
})

test('una de antes llega plegada; frenada sin respuesta, los comandos quedan a la vista', async () => {
  await pagina.getByRole('button', { name: 'Conversaciones anteriores' }).click()
  await pagina.getByText('El formato de los paquetes').click()
  await expect(linea()).toContainText('25 herramientas')
  await expect(pasos()).toHaveCount(0)
  await captura('test-results/telefono-proceso-anterior.png')
  await pagina.waitForTimeout(600)
  await gestoAtras()
  await pagina.waitForTimeout(600)
  await gestoAtras()
  // De vuelta en el chat, todo lo de antes está plegado.
  await expect(pagina.getByLabel('Mensaje para la IA')).toBeVisible()
  await expect(linea().last()).toBeVisible()
  await expect(pasos()).toHaveCount(0)
  await pagina.getByLabel('Mensaje para la IA').fill('Una más')
  await pagina.getByRole('button', { name: 'Enviar' }).click()
  await expect(pagina.getByRole('button', { name: 'Detener' })).toBeVisible()
  sumar(comandos(300, 6))
  await expect(pagina.getByText('comando 305', { exact: true })).toBeVisible({ timeout: 20_000 })
  await pagina.getByRole('button', { name: 'Detener' }).click()
  await expect(pagina.getByText('Detuviste a la IA.')).toBeVisible({ timeout: 20_000 })
  await expect(pasos()).toHaveCount(6)
  await captura('test-results/telefono-proceso-frenada.png')
})
