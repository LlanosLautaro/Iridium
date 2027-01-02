// La conversación de un proyecto en el celular (frente Android, T-267), con el servidor de verdad en un puerto libre y
// una conversación falsa en lugar de la IA: el celular ve la misma conversación de la ventana (en texto, con sus pasos
// y sin las fotos), le escribe con fotos, Continuar y Detener por los mismos caminos, y lo que escribe con la IA
// trabajando queda en cola y sale solo cuando termina el turno (si se cortó, queda frenado).
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type {
  AnterioresCelular,
  ConversacionCelular,
  IaCelular,
  LeidaCelular,
  ProyectosCelular,
  ResultadoConversacion,
  UsoCelular,
} from '../src/compartido/celular'
import { ajusteAlElegir, elegidoDe } from '../src/compartido/modelos-ia'
import type {
  AjusteIa,
  CambioConversacion,
  ConversacionAnterior,
  ConversacionLeida,
  ConversacionProyecto,
  Entrada,
  FichaSesion,
  ModeloIa,
  PedidoSeguir,
  TarjetaProyecto,
} from '../src/compartido/puente'
import {
  anterioresCelular,
  conversacionCelular,
  entradaCelular,
  htmlParaCelular,
  leidaCelular,
  proyectoCelular,
} from '../src/main/app/celular'
import { idDeProyecto } from '../src/main/core/celular'
import { construirIndice } from '../src/main/core/visor/codigos'
import { renderizar } from '../src/main/core/visor/markdown'
import { archivoCelular } from '../src/main/infra/celular'
import { redFalsa } from '../src/main/infra/red-local'
import { Celular, finDelTurno, juntarCola } from '../src/main/puente/celular'

/** Un PNG de un punto, como el que achica el celular. */
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

let base: string
let celular: Celular
let puerto: number
let clave: string
let conv: ConversacionFalsa

const tarjeta = (nombre: string): TarjetaProyecto => ({
  nombre,
  ruta: join(base, nombre),
  inicial: nombre[0] ?? '?',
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
})

const trabajando = (ruta: string): FichaSesion => ({
  ruta,
  estado: 'trabajando',
  preguntas: [],
  motivo: null,
})
const terminada = (ruta: string): FichaSesion => ({ ruta, estado: 'terminada', preguntas: [], motivo: null })

/** La conversación de la ventana, sin IA: anota lo que se le pide y cambia de estado como la de verdad. */
class ConversacionFalsa {
  ficha: FichaSesion | null = null
  entradas: Entrada[] = []
  enviados: PedidoSeguir[] = []
  detenidas = 0
  fotos: string[] = []
  private n = 0
  constructor(private readonly ruta: string) {}

  vista(): ConversacionProyecto {
    return {
      ruta: this.ruta,
      id: this.entradas.length ? 'conv-1' : null,
      origen: 'iridium',
      arrancada: null,
      titulo: null,
      modificada: this.entradas.length ? 1_700_000_000_000 : null,
      usadaAfuera: null,
      entradas: this.entradas,
      anteriores: 0,
      ficha: this.ficha,
      contexto: null,
    }
  }

  readonly para = {
    abrir: async () => this.vista(),
    seguir: async (_ruta: string, p: PedidoSeguir) => {
      this.enviados.push(p)
      this.entradas.push({
        tipo: 'usuario',
        id: `u${++this.n}`,
        texto: p.texto ?? 'Seguí con el proyecto',
        cuando: 1_700_000_000_000,
        adjuntos: (p.adjuntos ?? []).map(() => ({ tipo: 'foto' as const, src: 'data:', nombre: null })),
      })
      this.ficha = trabajando(this.ruta)
    },
    detener: async () => {
      this.detenidas += 1
    },
    foto: async () => {
      const r = join(base, `pegada-${this.fotos.length}.png`)
      this.fotos.push(r)
      return r
    },
    // El reloj (T-267): la de ahora y dos viejas, una de Codex que empezó Iridium solo y otra de una copia en paralelo.
    lista: async (): Promise<ConversacionAnterior[]> => [
      { id: 'conv-1', titulo: 'Migrar los paquetes', modificada: 1_700_000_200_000, origen: 'iridium' },
      {
        id: 'codex:vieja-2',
        titulo: 'Seguir con el proyecto',
        modificada: 1_700_000_100_000,
        origen: 'iridium',
        sola: true,
        trabajando: true,
      },
      {
        id: 'vieja-3',
        titulo: 'El tablero',
        modificada: 1_600_000_000_000,
        origen: 'iridium',
        paralelo: 'Tablero',
      },
    ],
    leer: async (_ruta: string, id: string): Promise<ConversacionLeida | null> => {
      this.leidas.push(id)
      if (id !== 'codex:vieja-2') return null
      return {
        id,
        titulo: null,
        modificada: 1_700_000_100_000,
        entradas: [
          { tipo: 'usuario', id: 'u', texto: 'Seguí con el proyecto', cuando: 1_700_000_000_000 },
          { tipo: 'herramienta', id: 'h', accion: 'Leyó', objeto: 'docs/estado.md', ahora: 'Leyendo' },
          { tipo: 'ia', id: 'i', html: '<p>Listo el tablero.</p>', cuando: 1_700_000_100_000 },
        ],
      }
    },
  }
  leidas: string[] = []

  /** Termina el turno como lo avisa la conversación de verdad; `detenida`, con el aviso de Detener. */
  terminar(detenida = false): CambioConversacion {
    const nuevas: Entrada[] = detenida
      ? [{ tipo: 'aviso', id: `a${++this.n}`, clase: 'detenida', texto: 'Detuviste a la IA.' }]
      : [{ tipo: 'ia', id: `i${++this.n}`, html: '<p>Listo.</p>', cuando: 1_700_000_100_000 }]
    this.entradas.push(...nuevas)
    this.ficha = terminada(this.ruta)
    return {
      ruta: this.ruta,
      id: 'conv-1',
      reiniciar: false,
      entradas: nuevas,
      ficha: this.ficha,
      contexto: null,
    }
  }
}

const crear = () =>
  new Celular({
    archivo: archivoCelular(join(base, 'celular.json')),
    red: redFalsa('falso'),
    puerto: 0,
    version: '9.9.9',
    proyectos: async () => ({
      tipo: 'lista',
      raiz: base,
      proyectos: [tarjeta('Alfa')],
      iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
    }),
    preguntas: async (ruta) => ({ tipo: 'ok', ruta, pendientes: [] }),
    responder: async () => ({ tipo: 'error', mensaje: 'no' }),
    ideas: async () => ({ tipo: 'ok', ideas: [] }),
    anotar: async () => ({ tipo: 'error', mensaje: 'no' }),
    conversacion: conv.para,
    alCambio: () => {},
    registrar: () => {},
  })

const pedir = (camino: string, cuerpo?: unknown) =>
  fetch(`http://127.0.0.1:${puerto}${camino}`, {
    method: cuerpo === undefined ? 'GET' : 'POST',
    headers: {
      Authorization: `Bearer ${clave}`,
      ...(cuerpo === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
  })

let pedidos = 0
const accion = async (cuerpo: Record<string, unknown>) => {
  const r = await pedir(`/api/conversaciones/${idDeProyecto(join(base, 'Alfa'))}`, {
    pedido: `pedido-${++pedidos}-xxxx`,
    ...cuerpo,
  })
  return { status: r.status, datos: (await r.json()) as ResultadoConversacion }
}
const leer = async () =>
  (await (
    await pedir(`/api/conversaciones/${idDeProyecto(join(base, 'Alfa'))}`)
  ).json()) as ConversacionCelular

/** Deja correr lo que la PC hace sola después de un cambio (mandar la cola). */
const esperar = () => new Promise((r) => setTimeout(r, 20))

beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-t267-'))
  await mkdir(join(base, 'Alfa'), { recursive: true })
  conv = new ConversacionFalsa(join(base, 'Alfa'))
  celular = crear()
  const e = await celular.emparejar()
  if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)
  puerto = (celular as unknown as { servidor: { puerto: number } }).servidor.puerto
  const r = await fetch(`http://127.0.0.1:${puerto}/api/emparejar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ codigo: e.codigo, nombre: 'Pixel de prueba' }),
  })
  clave = ((await r.json()) as { clave: string }).clave
})

afterEach(async () => {
  await celular.cerrar()
  await rm(base, { recursive: true, force: true })
})

/** Lo que suma una Iridium que deja elegir el modelo, ver el uso, seguir otra y ver los frentes (T-320). */
const MODELOS: ModeloIa[] = [
  {
    id: 'default',
    nombre: 'Default (recommended)',
    descripcion: 'Opus 5.5 · Lo mejor',
    esfuerzos: ['low', 'medium', 'high'],
    modeloReal: 'claude-opus-5-5',
    esfuerzoPredeterminado: 'medium',
  },
  {
    id: 'haiku',
    nombre: 'Haiku',
    descripcion: 'Rápido',
    esfuerzos: [],
    modeloReal: 'claude-haiku-5-5',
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
]

describe('el chat con sus controles (T-320)', () => {
  let ajuste: AjusteIa
  let elegidas: string[]
  let frente: ConversacionFalsa
  const carpetaFrente = () => join(base, 'copia-galeria')
  const conAjuste: { ruta: string; ajuste: AjusteIa | undefined }[] = []

  beforeEach(() => {
    ajuste = { modelo: null, esfuerzo: null }
    elegidas = []
    conAjuste.length = 0
    frente = new ConversacionFalsa(carpetaFrente())
    const de = (ruta: string) => (ruta === carpetaFrente() ? frente : conv)
    const p = conv.para
    Object.assign(p, {
      abrir: async (ruta: string) => de(ruta).vista(),
      detener: async (ruta: string) => {
        de(ruta).detenidas += 1
      },
      ia: async (_ruta: string, c: ConversacionProyecto): Promise<IaCelular> => ({
        modelos: MODELOS,
        conversacion: c.id,
        ajuste,
        nueva: { modelo: null, esfuerzo: null },
      }),
      ajustar: async (_ruta: string, a: AjusteIa) => {
        if (a.modelo === 'no-esta') throw new Error('ese modelo ya no se ofrece en la PC')
        ajuste = a
      },
      uso: (): UsoCelular => ({
        claude: {
          cincoHoras: { usado: 34, libera: null, agotada: false },
          semana: null,
          ritmo: null,
          leido: 1,
        },
        codex: [],
        planCodex: null,
      }),
      elegir: async (_ruta: string, id: string) => {
        if (id === 'vieja-3') return false
        elegidas.push(id)
        return true
      },
      frentes: async () => [
        { clave: 'galeria', nombre: 'Galería', trabajando: true, sola: false, carpeta: carpetaFrente() },
      ],
    })
    const seguir = p.seguir
    p.seguir = async (ruta: string, x: PedidoSeguir, a?: AjusteIa) => {
      conAjuste.push({ ruta, ajuste: a })
      if (ruta === carpetaFrente()) {
        frente.enviados.push(x)
        frente.ficha = trabajando(ruta)
        frente.entradas.push({ tipo: 'usuario', id: 'f1', texto: x.texto ?? 'Seguí', cuando: 1 })
      } else await seguir(ruta, x)
    }
  })

  const camino = (resto = '') => `/api/conversaciones/${idDeProyecto(join(base, 'Alfa'))}${resto}`
  const enFrente = async (cuerpo: Record<string, unknown>) => {
    const r = await pedir(camino('/frentes/galeria'), { pedido: `frente-${++pedidos}-xxxx`, ...cuerpo })
    return { status: r.status, datos: (await r.json()) as ResultadoConversacion }
  }

  it('la conversación trae con qué trabaja, qué se puede elegir y el uso', async () => {
    const c = await leer()
    expect(c.ia?.modelos.map((m) => m.id)).toEqual(['default', 'haiku', 'codex:luna'])
    expect(c.uso?.claude?.cincoHoras?.usado).toBe(34)
    expect(c.puedeNueva).toBe(true)
  })

  it('cambiar el modelo no manda nada a la IA; uno que la PC ya no ofrece se dice; uno raro, 400', async () => {
    const { datos } = await accion({ accion: 'ajustar', ajuste: { modelo: 'haiku', esfuerzo: null } })
    if (datos.tipo !== 'hecho') throw new Error(datos.mensaje)
    expect(datos.conversacion.ia?.ajuste).toEqual({ modelo: 'haiku', esfuerzo: null })
    expect(conv.enviados).toEqual([])
    expect(
      (await accion({ accion: 'ajustar', ajuste: { modelo: 'no-esta', esfuerzo: null } })).datos,
    ).toEqual({
      tipo: 'no',
      motivo: 'error',
      mensaje: 'ese modelo ya no se ofrece en la PC',
    })
    expect((await accion({ accion: 'ajustar', ajuste: { modelo: 'x', esfuerzo: 'altísimo' } })).status).toBe(
      400,
    )
  })

  it('una nueva va con el modelo elegido para ella; un mensaje común no lleva ninguno', async () => {
    const codex = { modelo: 'codex:luna', esfuerzo: 'low' }
    await accion({ accion: 'enviar', texto: 'Con la otra', nueva: true, ajuste: codex })
    conv.terminar()
    await accion({ accion: 'enviar', texto: 'Sigue', ajuste: codex })
    expect(conAjuste.map((x) => x.ajuste)).toEqual([codex, undefined])
  })

  it('seguir una anterior la elige sin mandar nada; trabajando, con algo en cola o si ya no está, no', async () => {
    expect((await accion({ accion: 'elegir', conversacion: 'codex:vieja-2' })).datos.tipo).toBe('hecho')
    expect(elegidas).toEqual(['codex:vieja-2'])
    expect(conv.enviados).toEqual([])
    expect((await accion({ accion: 'elegir', conversacion: 'vieja-3' })).datos.tipo).toBe('no')
    await accion({ accion: 'enviar', texto: 'Arranca' })
    await accion({ accion: 'enviar', texto: 'Para después' })
    expect((await accion({ accion: 'elegir', conversacion: 'codex:vieja-2' })).datos).toMatchObject({
      tipo: 'no',
      mensaje: expect.stringContaining('trabajando'),
    })
    celular.alCambioConversacion(conv.terminar(true))
    expect((await accion({ accion: 'elegir', conversacion: 'codex:vieja-2' })).datos).toMatchObject({
      tipo: 'no',
      mensaje: expect.stringContaining('en cola'),
    })
    expect(elegidas).toHaveLength(1)
    expect(conv.enviados).toHaveLength(1)
  })

  it('la leída dice si se sigue: no la de un frente terminado ni con una PC que no sabe', async () => {
    const l = (await (await pedir(camino('/anteriores/codex%3Avieja-2'))).json()) as LeidaCelular
    expect(l.seSigue).toBe(true)
    const vieja = { id: 'a', titulo: 'A', modificada: 1, entradas: [] }
    expect(leidaCelular({ ...vieja, deCopia: 'Tablero' }, true).seSigue).toBe(false)
    expect(leidaCelular(vieja).seSigue).toBe(false)
  })

  it('el reloj trae los frentes en paralelo, sin su carpeta', async () => {
    const texto = await (await pedir(camino('/anteriores'))).text()
    expect((JSON.parse(texto) as AnterioresCelular).frentes).toEqual([
      { clave: 'galeria', nombre: 'Galería', trabajando: true, sola: false },
    ])
    expect(texto).not.toContain('copia-galeria')
  })

  it('la de un frente es otra: se le escribe, tiene su cola y se detiene sin tocar la del proyecto', async () => {
    const { datos } = await enFrente({ accion: 'enviar', texto: 'Hola, frente' })
    if (datos.tipo !== 'hecho') throw new Error(datos.mensaje)
    expect(datos.conversacion.frente).toEqual({ clave: 'galeria', nombre: 'Galería' })
    expect(datos.conversacion.puedeNueva).toBe(false)
    expect(datos.conversacion.estado).toBe('trabajando')
    await enFrente({ accion: 'enviar', texto: 'Para después' })
    await enFrente({ accion: 'detener' })
    expect(frente.detenidas).toBe(1)
    const c = await leer()
    expect([c.estado, c.cola, conv.enviados, conv.detenidas]).toEqual(['nada', [], [], 0])
    // Al terminar el frente, sale lo suyo.
    celular.alCambioConversacion(frente.terminar())
    await esperar()
    expect(frente.enviados.map((x) => x.texto)).toEqual(['Hola, frente', 'Para después'])
  })

  it('lo que nombra la IA (T-322) se pide a la carpeta de su conversación; sin la función, 404', async () => {
    const pedidas: string[][] = []
    Object.assign(conv.para, {
      imagen: async (ruta: string, cual: string, tam: string) => {
        pedidas.push([ruta, cual, tam])
        if (cual.includes('falla')) throw new Error('no')
        return cual.includes('no-esta') ? null : `data:image/png;base64,${tam}`
      },
    })
    const una = (c: string) => pedir(camino(c))
    const r = await una(`/imagenes/mini/${encodeURIComponent('docs/una captura.png')}`)
    expect([r.status, await r.json()]).toEqual([200, { imagen: 'data:image/png;base64,mini' }])
    await una(`/frentes/galeria/imagenes/entera/${encodeURIComponent('docs/b.png')}`)
    expect(pedidas[0]).toEqual([join(base, 'Alfa'), 'docs/una captura.png', 'mini'])
    expect(pedidas[1]?.[0]).not.toBe(join(base, 'Alfa'))
    expect(pedidas[1]?.slice(1)).toEqual(['docs/b.png', 'entera'])
    for (const cual of ['no-esta.png', 'falla.png'])
      expect(await (await una(`/imagenes/mini/${cual}`)).json()).toEqual({ imagen: null })
    expect((await una('/frentes/otro/imagenes/mini/a.png')).status).toBe(404)
    expect((await una('/imagenes/mini/%E0%A4%A')).status).toBe(400)
    expect((await una('/imagenes/otra/a.png')).status).toBe(404)
    Object.assign(conv.para, { imagen: undefined })
    expect((await una('/imagenes/mini/a.png')).status).toBe(404)
  })

  it('en un frente no se empieza otra ni se elige una anterior; uno que ya no está, 404', async () => {
    expect((await enFrente({ accion: 'enviar', texto: 'x', nueva: true })).datos.tipo).toBe('no')
    expect((await enFrente({ accion: 'elegir', conversacion: 'conv-1' })).datos.tipo).toBe('no')
    expect(frente.enviados).toEqual([])
    expect((await pedir(camino('/frentes/otro'))).status).toBe(404)
    expect((await pedir(camino('/frentes/%E0%A4%A'))).status).toBe(400)
  })
})

describe('elegir el modelo: las mismas cuentas en la PC y en el celular', () => {
  const sin = { modelo: null, esfuerzo: null }
  it('sin elegir se ve el que se usa de verdad; en una conversación de la otra IA, la que trabaja', () => {
    expect(elegidoDe(MODELOS, sin, null)).toMatchObject({ nombre: 'Opus 5.5', esfuerzoQueSeUsa: 'medium' })
    expect(elegidoDe(MODELOS, sin, 'codex:abc')?.modelo.id).toBe('codex:luna')
    expect(elegidoDe(MODELOS, { modelo: 'codex:luna', esfuerzo: null }, 'abc')?.modelo.id).toBe('default')
    expect(elegidoDe([], sin, null)).toBeNull()
  })
  it('un esfuerzo que el modelo nuevo no tiene se suelta; al pasar a Codex, el más bajo', () => {
    const alto = elegidoDe(MODELOS, { modelo: null, esfuerzo: 'high' }, null)
    const [, haiku, luna] = MODELOS
    if (!alto || !haiku || !luna) throw new Error('faltan modelos')
    expect(ajusteAlElegir(haiku, alto)).toEqual({ modelo: 'haiku', esfuerzo: null })
    expect(ajusteAlElegir(luna, alto)).toEqual({ modelo: 'codex:luna', esfuerzo: 'low' })
  })
})

describe('la conversación en el celular', () => {
  it('un proyecto sin conversaciones se ve vacío; uno que no está, 404', async () => {
    const c = await leer()
    expect(c.estado).toBe('nada')
    expect(c.entradas).toEqual([])
    expect(c.proyecto.nombre).toBe('Alfa')
    const r = await pedir('/api/conversaciones/0123456789abcdef')
    expect(r.status).toBe(404)
  })

  it('Continuar con el cuadro vacío es «Seguí con el proyecto» y la IA queda trabajando desde tu mensaje', async () => {
    const { status, datos } = await accion({ accion: 'enviar', texto: '' })
    expect(status).toBe(200)
    expect(conv.enviados).toEqual([{}])
    if (datos.tipo !== 'hecho') throw new Error(datos.mensaje)
    expect(datos.conversacion.estado).toBe('trabajando')
    expect(datos.conversacion.desde).toBe(1_700_000_000_000)
  })

  it('un mensaje con fotos las guarda como pegadas y las manda con el texto', async () => {
    await accion({ accion: 'enviar', texto: 'Mirá la foto', fotos: [{ mime: 'image/png', base64: PNG }] })
    expect(conv.enviados).toEqual([
      { texto: 'Mirá la foto', adjuntos: [{ tipo: 'foto', ruta: conv.fotos[0] }] },
    ])
    const c = await leer()
    expect(c.entradas[0]).toMatchObject({ tipo: 'yo', texto: 'Mirá la foto', fotos: 1 })
  })

  it('el mismo envío dos veces (la app reintentó) se manda una', async () => {
    const cuerpo = { pedido: 'mismo-pedido-1', accion: 'enviar', texto: 'Hola' }
    const camino = `/api/conversaciones/${idDeProyecto(join(base, 'Alfa'))}`
    await pedir(camino, cuerpo)
    await pedir(camino, cuerpo)
    expect(conv.enviados).toHaveLength(1)
  })

  it('con la IA trabajando, lo escrito va a la cola y sale solo al terminar el turno, todo junto', async () => {
    await accion({ accion: 'enviar', texto: 'Arrancá' })
    await accion({ accion: 'enviar', texto: 'Después mirá los paquetes' })
    await accion({ accion: 'enviar', texto: 'Y el botón' })
    expect(conv.enviados).toHaveLength(1)
    let c = await leer()
    expect(c.cola.map((m) => m.texto)).toEqual(['Después mirá los paquetes', 'Y el botón'])
    expect(c.colaFrenada).toBe(false)
    celular.alCambioConversacion(conv.terminar())
    await esperar()
    expect(conv.enviados[1]).toEqual({ texto: 'Después mirá los paquetes\n\nY el botón' })
    c = await leer()
    expect(c.cola).toEqual([])
    expect(c.estado).toBe('trabajando')
  })

  it('una nueva (T-320): con texto o vacía empieza otra; con la IA trabajando no sale, no corta y no va a la cola', async () => {
    await accion({ accion: 'enviar', texto: 'Hola' })
    expect((await leer()).puedeNueva).toBe(true)
    const { datos } = await accion({ accion: 'enviar', texto: 'Otra cosa', nueva: true })
    expect(datos).toMatchObject({ tipo: 'no' })
    expect(conv.enviados).toHaveLength(1)
    expect(conv.detenidas).toBe(0)
    expect((await leer()).cola).toEqual([])
    celular.alCambioConversacion(conv.terminar())
    await accion({ accion: 'enviar', texto: 'Otra cosa', nueva: true })
    expect(conv.enviados[1]).toEqual({ texto: 'Otra cosa', nueva: true })
    celular.alCambioConversacion(conv.terminar())
    await accion({ accion: 'enviar', texto: '', nueva: true })
    expect(conv.enviados[2]).toEqual({ nueva: true })
  })

  it('Sacar quita un mensaje de la cola', async () => {
    await accion({ accion: 'enviar', texto: 'Arrancá' })
    await accion({ accion: 'enviar', texto: 'Uno' })
    const c = await leer()
    const id = c.cola[0]?.id
    await accion({ accion: 'sacar', cola: id })
    expect((await leer()).cola).toEqual([])
    celular.alCambioConversacion(conv.terminar())
    await esperar()
    expect(conv.enviados).toHaveLength(1)
  })

  it('Detener frena a la IA y lo de la cola queda frenado hasta que lo mandes', async () => {
    await accion({ accion: 'enviar', texto: 'Arrancá' })
    await accion({ accion: 'enviar', texto: 'Para después' })
    await accion({ accion: 'detener' })
    expect(conv.detenidas).toBe(1)
    celular.alCambioConversacion(conv.terminar(true))
    await esperar()
    expect(conv.enviados).toHaveLength(1)
    const c = await leer()
    expect(c.colaFrenada).toBe(true)
    expect(c.entradas.at(-1)).toMatchObject({ tipo: 'aviso', texto: 'Detuviste a la IA.' })
    await accion({ accion: 'mandar-cola' })
    expect(conv.enviados[1]).toEqual({ texto: 'Para después' })
    expect((await leer()).cola).toEqual([])
  })

  it('una Iridium sin la conversación contesta que no la ofrece', async () => {
    await celular.cerrar()
    const viejo = new Celular({
      archivo: archivoCelular(join(base, 'celular.json')),
      red: redFalsa('falso'),
      puerto: 0,
      version: '9.9.9',
      proyectos: async () => ({
        tipo: 'lista',
        raiz: base,
        proyectos: [tarjeta('Alfa')],
        iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
      }),
      preguntas: async (ruta) => ({ tipo: 'ok', ruta, pendientes: [] }),
      responder: async () => ({ tipo: 'error', mensaje: 'no' }),
      ideas: async () => ({ tipo: 'ok', ideas: [] }),
      anotar: async () => ({ tipo: 'error', mensaje: 'no' }),
      alCambio: () => {},
      registrar: () => {},
    })
    await viejo.arrancar()
    celular = viejo
    puerto = (viejo as unknown as { servidor: { puerto: number } }).servidor.puerto
    expect((await pedir(`/api/conversaciones/${idDeProyecto(join(base, 'Alfa'))}`)).status).toBe(404)
    expect((await pedir(`/api/conversaciones/${idDeProyecto(join(base, 'Alfa'))}/anteriores`)).status).toBe(
      404,
    )
  })
})

describe('el reloj: las conversaciones anteriores en el celular (T-267)', () => {
  const alfa = () => `/api/conversaciones/${idDeProyecto(join(base, 'Alfa'))}`

  it('la lista: la más nueva primero, la de ahora marcada, la que trabaja, la que empezó Iridium solo y la de un frente', async () => {
    await accion({ accion: 'enviar', texto: 'Hola' }) // así la de ahora es conv-1
    const r = await pedir(`${alfa()}/anteriores`)
    expect(r.status).toBe(200)
    const { conversaciones } = (await r.json()) as AnterioresCelular
    expect(conversaciones.map((c) => c.id)).toEqual(['conv-1', 'codex:vieja-2', 'vieja-3'])
    expect(conversaciones[0]).toMatchObject({ actual: true, sola: false, trabajando: false, paralelo: null })
    expect(conversaciones[1]).toMatchObject({ actual: false, sola: true, trabajando: true })
    expect(conversaciones[2]).toMatchObject({ paralelo: 'Tablero' })
    expect((await pedir('/api/conversaciones/0123456789abcdef/anteriores')).status).toBe(404)
  })

  it('leer una: en texto, sus pasos sin nada en vivo y con quién fue; una que no está, 404; un id raro, 400', async () => {
    const r = await pedir(`${alfa()}/anteriores/${encodeURIComponent('codex:vieja-2')}`)
    expect(r.status).toBe(200)
    const l = (await r.json()) as LeidaCelular
    expect(l).toMatchObject({ id: 'codex:vieja-2', titulo: 'Conversación sin título', quien: 'Codex' })
    expect(l.entradas.map((e) => e.tipo)).toEqual(['yo', 'paso', 'ia'])
    expect(l.entradas[1]).toMatchObject({ accion: 'Leyó', vivo: false })
    expect(l.hayAnteriores).toBe(false)
    expect((await pedir(`${alfa()}/anteriores/otra`)).status).toBe(404)
    expect((await pedir(`${alfa()}/anteriores/a%20b`)).status).toBe(400)
    expect((await pedir(`${alfa()}/anteriores/%E0%A4%A`)).status).toBe(400)
    // Leer no toca la conversación del proyecto: no se mandó nada ni se detuvo.
    expect(conv.leidas).toEqual(['codex:vieja-2', 'otra'])
    expect(conv.enviados).toEqual([])
    expect(conv.detenidas).toBe(0)
  })

  it('una larga trae las últimas 80, desde el mensaje que empezó ese turno, y hasta 400; avisa que lo anterior se lee en la PC', () => {
    const larga = (pasos: number) => {
      const entradas: Entrada[] = ['a', 'b'].flatMap((t) => [
        { tipo: 'usuario' as const, id: t, texto: t, cuando: 1 },
        ...Array.from({ length: pasos }, (_, i) => ({
          tipo: 'herramienta' as const,
          id: `${t}${i}`,
          accion: 'Leyó',
          objeto: null,
        })),
      ])
      return leidaCelular({ id: 'x', titulo: 'Larga', modificada: 1, entradas, deCopia: 'Tablero' })
    }
    // El turno entero, aunque pase las 80: sus comandos se cuentan todos.
    expect(larga(96).entradas).toHaveLength(97)
    expect(larga(50).entradas).toHaveLength(102)
    expect(larga(900).entradas).toHaveLength(400)
    const l = larga(96)
    expect(l.entradas[0]).toMatchObject({ id: 'b' })
    expect(l).toMatchObject({ hayAnteriores: true, paralelo: 'Tablero', quien: 'Claude' })
    expect(anterioresCelular([], null)).toEqual([])
  })
})

describe('lo que el celular ve de la conversación', () => {
  it('con el texto que arma la PC en un proyecto con framework, un sitio se abre y un documento se lee', () => {
    const docs = [
      { ruta: 'docs/estado.md', texto: '# Estado\n' },
      { ruta: 'docs/decisiones.md', texto: '# Decisiones\n\n## D-1 — Una\n' },
    ]
    const enPc = renderizar(
      'En `docs/estado.md` y D-1: [la guía](https://ejemplo.org/guia?a=1&b=2), https://ejemplo.org/x y [correo](mailto:a@ejemplo.org).\n\n![foto](captura.png)',
      {
        ruta: 'docs/estado.md',
        indice: construirIndice(docs),
        existe: (r) => docs.some((d) => d.ruta === r),
        imagen: (r) => `iridium://x/${r}`,
        preguntas: false,
      },
    )
    expect(enPc).toContain('data-externo="https://ejemplo.org/guia') // si cambia cómo los escribe la PC, se ve acá
    const r = htmlParaCelular(enPc)
    expect(r).toContain('<a href="https://ejemplo.org/guia?a=1&amp;b=2">la guía</a>')
    expect(r).toContain('<a href="https://ejemplo.org/x">https://ejemplo.org/x</a>')
    expect(r.match(/<a\b/g)).toHaveLength(2)
    expect(r).toContain('<code>docs/estado.md</code>')
    expect(r).toContain('Imagen: captura.png')
    expect(r).not.toContain('<img')
  })

  it('lo que en la PC lleva a un documento o a un código queda como texto; un sitio sigue siendo un enlace', () => {
    expect(
      htmlParaCelular(
        '<p>En <code><a href="#" data-doc="docs/a.md">docs/a.md</a></code> y <a class="gp-codigo-enlace" href="#" data-codigo="D-1">D-1</a>, <a href="https://ejemplo.org/#x">la guía</a></p>',
      ),
    ).toBe('<p>En <code>docs/a.md</code> y D-1, <a href="https://ejemplo.org/#x">la guía</a></p>')
  })

  it('el texto de la IA va en renglones, los pasos en una línea con el último en vivo y sin el control', () => {
    const t = tarjeta('Alfa')
    const c: ConversacionProyecto = {
      ruta: t.ruta,
      id: 'codex:123',
      origen: 'iridium',
      arrancada: null,
      titulo: null,
      modificada: 5,
      usadaAfuera: null,
      entradas: [
        { tipo: 'usuario', id: 'u', texto: 'Hola', cuando: 3 },
        { tipo: 'ia', id: 'i', html: '<p>Uno</p><ul><li>dos</li></ul>', cuando: 4 },
        { tipo: 'control', id: 'k', avisos: [], corrigiendo: false },
        { tipo: 'herramienta', id: 'h1', accion: 'Leyó', objeto: 'docs/estado.md' },
        {
          tipo: 'herramienta',
          id: 'h2',
          accion: 'Usó la consola',
          objeto: 'pnpm test',
          ahora: 'Corriendo las pruebas',
        },
      ],
      anteriores: 0,
      ficha: trabajando(t.ruta),
      contexto: {
        porcentaje: 20,
        usados: 42_000,
        maximo: 200_000,
        categorias: null,
        cacheMs: null,
        ultimoPedido: null,
      },
    }
    const v = conversacionCelular(proyectoCelular(t), c, [], false)
    expect(v.quien).toBe('Codex')
    expect(v.tokens).toBe(42_000)
    expect(v.desde).toBe(3)
    expect(v.entradas).toEqual([
      { tipo: 'yo', id: 'u', texto: 'Hola', cuando: 3, fotos: 0, archivos: 0 },
      { tipo: 'ia', id: 'i', texto: 'Uno\n• dos', html: '<p>Uno</p><ul><li>dos</li></ul>', cuando: 4 },
      { tipo: 'paso', id: 'h1', accion: 'Leyó', objeto: 'docs/estado.md', vivo: false },
      { tipo: 'paso', id: 'h2', accion: 'Corriendo las pruebas', objeto: 'pnpm test', vivo: true },
    ])
  })

  it('sin sesión y sin uso se dicen en palabras', () => {
    expect(
      entradaCelular({ tipo: 'sin-sesion', id: 's', reintentar: null, enviado: false }, false),
    ).toMatchObject({
      tipo: 'aviso',
      error: true,
    })
    expect(entradaCelular({ tipo: 'llego', id: 'l', codigos: [] }, false)).toBeNull()
  })

  it('el fin del turno: bien, cortado por Detener o un error, o todavía no', () => {
    const r = 'x'
    expect(finDelTurno(true, { ficha: terminada(r), entradas: [] })).toBe('ok')
    expect(
      finDelTurno(true, {
        ficha: terminada(r),
        entradas: [{ tipo: 'aviso', id: 'a', clase: 'detenida', texto: '' }],
      }),
    ).toBe('cortado')
    expect(finDelTurno(true, { ficha: { ...terminada(r), estado: 'error' }, entradas: [] })).toBe('cortado')
    expect(finDelTurno(true, { ficha: trabajando(r), entradas: [] })).toBeNull()
    expect(finDelTurno(false, { ficha: terminada(r), entradas: [] })).toBeNull()
  })

  it('juntar la cola: los textos con una línea en blanco y las fotos', () => {
    expect(
      juntarCola([
        { id: '1', texto: ' Uno ', fotos: ['a.png'] },
        { id: '2', texto: '', fotos: ['b.png'] },
      ]),
    ).toEqual({
      texto: 'Uno',
      adjuntos: [
        { tipo: 'foto', ruta: 'a.png' },
        { tipo: 'foto', ruta: 'b.png' },
      ],
    })
  })
})

describe('el chat general (T-320)', () => {
  const ideas = () => join(base, '.iridium', 'Ideas')
  let general: ConversacionFalsa
  let registro: string[]
  let conCarpeta: boolean
  const id = () => idDeProyecto(ideas())
  const mandar = async (cuerpo: Record<string, unknown>) =>
    (await (
      await pedir(`/api/conversaciones/${id()}`, { pedido: `general-${++pedidos}-xxxx`, ...cuerpo })
    ).json()) as ResultadoConversacion
  const lista = async () => (await (await pedir('/api/proyectos')).json()) as ProyectosCelular

  beforeEach(() => {
    general = new ConversacionFalsa(ideas())
    registro = []
    conCarpeta = true
    const de = (ruta: string) => (ruta === ideas() ? general : conv)
    const d = (celular as unknown as { d: Record<string, unknown> }).d
    d.registrar = (x: string) => registro.push(x)
    d.avance = async () => ({
      vivos: [],
      renglones: [],
      ahora: 0,
      tuyas: general.ficha?.estado === 'trabajando' ? [ideas()] : [],
    })
    d.proyectos = async () => ({
      tipo: 'lista',
      raiz: base,
      proyectos: [tarjeta('Alfa')],
      iridium: {
        carpeta: '',
        ideas: conCarpeta ? { ...tarjeta('Ideas'), ruta: ideas(), descripcion: 'Las ideas' } : null,
        skills: null,
        mudanza: null,
      },
    })
    d.conversacion = {
      ...conv.para,
      abrir: async (ruta: string) => de(ruta).vista(),
      seguir: async (ruta: string, p: PedidoSeguir) => de(ruta).para.seguir(ruta, p),
      detener: async (ruta: string) => de(ruta).para.detener(),
      frentes: async () => [
        { clave: 'galeria', nombre: 'Galería', trabajando: false, sola: false, carpeta: base },
      ],
    }
  })

  it('va aparte de los proyectos, con su nombre y si la IA trabaja ahí', async () => {
    const quieto = await lista()
    expect(quieto.proyectos.map((p) => p.nombre)).toEqual(['Alfa'])
    expect(quieto.general).toMatchObject({
      id: id(),
      nombre: 'Chat general',
      general: true,
      detalle: null,
      trabajando: 0,
    })
    await mandar({ accion: 'enviar', texto: 'Una idea' })
    expect((await lista()).general?.trabajando).toBe(1)
  })

  it('no viaja sin su carpeta ni sin la conversación, y entonces tampoco se le escribe', async () => {
    conCarpeta = false
    expect((await lista()).general).toBeUndefined()
    expect((await pedir(`/api/conversaciones/${id()}`)).status).toBe(404)
    conCarpeta = true
    delete (celular as unknown as { d: Record<string, unknown> }).d.conversacion
    expect((await lista()).general).toBeUndefined()
  })

  it('le escribe a la conversación de la carpeta Ideas, no a la de un proyecto; vacío no es Continuar', async () => {
    expect(await mandar({ accion: 'enviar' })).toMatchObject({ tipo: 'no' })
    expect(general.enviados).toHaveLength(0)
    const r = await mandar({ accion: 'enviar', texto: '¿Cuál retomo?' })
    expect(r).toMatchObject({
      tipo: 'hecho',
      conversacion: { estado: 'trabajando', proyecto: { nombre: 'Chat general', general: true } },
    })
    expect(general.enviados).toEqual([{ texto: '¿Cuál retomo?' }])
    expect(conv.enviados).toHaveLength(0)
    expect(registro.at(-1)).toBe('Celular: le escribió a la IA en el chat general')
  })

  it('con la IA trabajando, a la cola; sale sola al terminar, y la nueva espera', async () => {
    await mandar({ accion: 'enviar', texto: 'Primero' })
    await mandar({ accion: 'enviar', texto: 'Después' })
    expect(general.enviados).toHaveLength(1)
    expect(await mandar({ accion: 'enviar', texto: 'Otra', nueva: true })).toMatchObject({
      tipo: 'no',
      mensaje: expect.stringContaining('en el chat general'),
    })
    celular.alCambioConversacion(general.terminar())
    await esperar()
    expect(general.enviados[1]).toEqual({ texto: 'Después' })
    expect(registro.at(-1)).toBe('Celular: salió lo de la cola en el chat general')
  })

  it('tiene su reloj, sin frentes; lo demás de un proyecto no contesta por él', async () => {
    const r = await pedir(`/api/conversaciones/${id()}/anteriores`)
    const a = (await r.json()) as AnterioresCelular
    expect(a.conversaciones.length).toBeGreaterThan(0)
    expect(a.frentes).toBeUndefined()
    expect((await pedir(`/api/conversaciones/${id()}/anteriores/codex:vieja-2`)).status).toBe(200)
    for (const camino of [
      `/api/proyectos/${id()}`,
      `/api/ideas/${id()}`,
      `/api/preguntas/${id()}/Q-1`,
      `/api/conversaciones/${id()}/frentes/galeria`,
    ])
      expect((await pedir(camino)).status, camino).toBe(404)
  })
})
