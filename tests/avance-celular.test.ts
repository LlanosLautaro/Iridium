// Lo que avanzó solo, en el celular (frente Android, `ux.md` › Proyectos): la marca de cada fila con el paso que el
// avance solo trabaja ahora y «Avanzó solo» por dentro (lo de ahora y los pasos de hoy con su hora), armados con lo
// que ya usa la PC (`Conversaciones.avanzando` y `Arranque.estado().semana`). Al final, el servidor de verdad.
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { ProyectoAbierto, ProyectosCelular } from '../src/compartido/celular'
import type { RenglonArranqueVista, TarjetaProyecto } from '../src/compartido/puente'
import {
  type AvanceParaCelular,
  avanzaEn,
  avanzoEn,
  proyectoAbierto,
  TEXTO_RESPUESTAS,
} from '../src/main/app/celular'
import { archivoCelular } from '../src/main/infra/celular'
import { redFalsa } from '../src/main/infra/red-local'
import { Celular } from '../src/main/puente/celular'

const ALFA = 'C:\\Proyectos\\Alfa'
const BETA = 'C:\\Proyectos\\Beta'

/** Las 15:00 del 7 de diciembre, en la hora de la PC. */
const AHORA = new Date(2026, 11, 7, 15, 0).getTime()
const a = (h: number, m = 0, dia = 7) => new Date(2026, 11, dia, h, m).getTime()

const renglon = (
  cuando: number,
  o: {
    ruta?: string
    estado?: 'trabajando' | 'terminada' | 'detenida' | 'error'
    texto?: string | null
    periodo?: boolean
    agotado?: boolean
    resultado?: RenglonArranqueVista['resultado']
  } = {},
): RenglonArranqueVista => ({
  cuando,
  resultado: o.resultado ?? 'arranco',
  proyecto: {
    ruta: o.ruta ?? ALFA,
    nombre: 'Alfa',
    estado: o.estado ?? 'terminada',
    preguntas: 0,
    frenan: 0,
  },
  // El arranque del período no lleva `avance`; un paso del avance con las respuestas, `avance: null`.
  ...(o.periodo
    ? {}
    : { avance: o.texto === null ? null : { frente: 'galeria', texto: o.texto ?? 'Un paso' } }),
  ...(o.agotado ? { agotado: true } : {}),
})

const avance = (o: Partial<AvanceParaCelular> = {}): AvanceParaCelular => ({
  vivos: [],
  renglones: [],
  ahora: AHORA,
  ...o,
})

describe('la marca de la fila', () => {
  it('dice el paso que avanza solo ahora, también si trabaja en una copia en paralelo', () => {
    expect(avanzaEn(ALFA, avance())).toBeNull()
    const a1 = avance({ vivos: [{ proyecto: ALFA, paso: 'La migración de los paquetes' }] })
    expect(avanzaEn(ALFA, a1)).toBe('La migración de los paquetes')
    expect(avanzaEn(BETA, a1)).toBeNull()
  })

  it('con dos pasos a la vez dice el primero y cuántos más; sin texto, que procesa tus respuestas', () => {
    const a2 = avance({
      vivos: [
        { proyecto: ALFA, paso: 'La migración' },
        { proyecto: ALFA, paso: 'Las fuentes' },
        { proyecto: BETA, paso: '' },
      ],
    })
    expect(avanzaEn(ALFA, a2)).toBe('La migración (y 1 más)')
    expect(avanzaEn(BETA, a2)).toBe(TEXTO_RESPUESTAS)
  })
})

describe('Avanzó solo, por dentro', () => {
  it('lo de ahora primero y después los pasos de hoy, el más nuevo primero, con su hora', () => {
    const r = avanzoEn(
      ALFA,
      avance({
        vivos: [{ proyecto: ALFA, paso: 'La migración de los paquetes' }],
        renglones: [
          renglon(a(14, 30), { estado: 'trabajando', texto: 'La migración de los paquetes' }),
          renglon(a(7, 40), { texto: 'Las pruebas de la migración' }),
          renglon(a(8, 12), { texto: 'Leer los paquetes guardados' }),
        ],
      }),
    )
    expect(r).toEqual([
      { texto: 'La migración de los paquetes', cuando: null, estado: 'en-curso' },
      { texto: 'Leer los paquetes guardados', cuando: a(8, 12), estado: 'hecho' },
      { texto: 'Las pruebas de la migración', cuando: a(7, 40), estado: 'hecho' },
    ])
  })

  it('solo los de hoy, solo los que arrancaron y solo los de ese proyecto', () => {
    const r = avanzoEn(
      ALFA,
      avance({
        renglones: [
          renglon(a(23, 50, 6), { texto: 'Ayer a la noche' }),
          renglon(a(0, 5), { texto: 'Hoy temprano' }),
          renglon(a(9), { resultado: 'sin-uso' }),
          renglon(a(10), { ruta: BETA, texto: 'De Beta' }),
          { cuando: a(11), resultado: 'nada-listo', proyecto: null },
        ],
      }),
    )
    expect(r.map((p) => p.texto)).toEqual(['Hoy temprano'])
  })

  it('el arranque del período y un paso con las respuestas dicen que procesó tus respuestas', () => {
    const r = avanzoEn(
      ALFA,
      avance({ renglones: [renglon(a(6), { periodo: true }), renglon(a(9), { texto: null })] }),
    )
    expect(r.map((p) => p.texto)).toEqual([TEXTO_RESPUESTAS, TEXTO_RESPUESTAS])
  })

  it('dice si un paso se cortó o se quedó sin uso', () => {
    const r = avanzoEn(
      ALFA,
      avance({
        renglones: [
          renglon(a(9), { estado: 'detenida', texto: 'Cortado' }),
          renglon(a(10), { estado: 'error', texto: 'Falló' }),
          renglon(a(11), { agotado: true, texto: 'Sin uso' }),
        ],
      }),
    )
    expect(r.map((p) => [p.texto, p.estado])).toEqual([
      ['Sin uso', 'sin-uso'],
      ['Falló', 'cortado'],
      ['Cortado', 'cortado'],
    ])
  })

  it('un paso que figura trabajando sin nada del avance en curso es que el usuario lo siguió: quedó hecho', () => {
    const r = avanzoEn(
      ALFA,
      avance({ renglones: [renglon(a(9), { estado: 'trabajando', texto: 'El paso' })] }),
    )
    expect(r).toEqual([{ texto: 'El paso', cuando: a(9), estado: 'hecho' }])
  })
})

const tarjeta = (nombre: string): TarjetaProyecto => ({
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
})

describe('un proyecto por dentro', () => {
  it('sin el avance solo, nada avanza y Avanzó solo queda vacío', () => {
    const p = proyectoAbierto(tarjeta('Alfa'), { tipo: 'ok', ruta: ALFA, pendientes: [] })
    expect(p.proyecto.avanza).toBeNull()
    expect(p.avanzo).toEqual([])
  })
})

describe('el servidor del celular, con lo que avanza solo', () => {
  let dir: string
  let celular: Celular
  let registro: string[]
  let leer: () => Promise<AvanceParaCelular>

  const crear = () =>
    new Celular({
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
      avance: () => leer(),
      alCambio: () => {},
      registrar: (t) => registro.push(t),
    })

  /** Empareja con un pedido real y devuelve cómo pedir con la clave. */
  const emparejado = async () => {
    const e = await celular.emparejar()
    if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)
    const puerto = (celular as unknown as { servidor: { puerto: number } }).servidor.puerto
    const r = await fetch(`http://127.0.0.1:${puerto}/api/emparejar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ codigo: e.codigo, nombre: 'Pixel' }),
    })
    const { clave } = (await r.json()) as { clave: string }
    return async <T>(ruta: string): Promise<T> => {
      const x = await fetch(`http://127.0.0.1:${puerto}${ruta}`, {
        headers: { Authorization: `Bearer ${clave}` },
      })
      expect(x.status).toBe(200)
      return (await x.json()) as T
    }
  }

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-avance-celular-'))
    registro = []
    leer = async () =>
      avance({
        vivos: [{ proyecto: ALFA, paso: 'La migración de los paquetes' }],
        renglones: [renglon(a(8, 12), { texto: 'Leer los paquetes guardados' })],
      })
    celular = crear()
  })
  afterEach(async () => {
    await celular.cerrar()
    await rm(dir, { recursive: true, force: true })
  })

  it('la grilla lleva la marca y un proyecto por dentro, Avanzó solo; sin rutas de la PC', async () => {
    const pedir = await emparejado()
    const lista = await pedir<ProyectosCelular>('/api/proyectos')
    expect(lista.proyectos.map((p) => [p.nombre, p.avanza])).toEqual([
      ['Alfa', 'La migración de los paquetes'],
      ['Beta', null],
    ])
    const alfa = await pedir<ProyectoAbierto>(`/api/proyectos/${lista.proyectos[0]?.id}`)
    expect(alfa.avanzo.map((p) => p.estado)).toEqual(['en-curso', 'hecho'])
    expect(JSON.stringify(alfa)).not.toContain('Proyectos\\\\')
  })

  it('si no se puede leer el avance solo, la grilla sale igual, sin la marca, y queda en el registro', async () => {
    leer = async () => {
      throw new Error('arranques.json roto')
    }
    const pedir = await emparejado()
    const lista = await pedir<ProyectosCelular>('/api/proyectos')
    expect(lista.proyectos.map((p) => p.avanza)).toEqual([null, null])
    expect(registro.some((t) => t.includes('arranques.json roto'))).toBe(true)
  })
})
