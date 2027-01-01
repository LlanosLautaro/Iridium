// Lo que avanzó solo, en el celular (frente Android, `ux.md` › Proyectos): la marca de cada fila con el paso que el
// avance solo trabaja ahora y «Avanzó solo» por dentro (lo de ahora y los pasos de hoy con su hora), armados con lo
// que ya usa la PC (`Conversaciones.avanzando` y `Arranque.estado().semana`). Al final, el servidor de verdad.
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type {
  AvanceDelProyecto,
  ProyectoAbierto,
  ProyectosCelular,
  ResultadoAvance,
} from '../src/compartido/celular'
import type { FichaSesion, RenglonArranqueVista, TarjetaProyecto } from '../src/compartido/puente'
import {
  type AvanceParaCelular,
  avanzaEn,
  avanzoAntes,
  avanzoEn,
  enMarchaParaCelular,
  proyectoAbierto,
  TEXTO_RESPUESTAS,
  tambienTrabaja,
} from '../src/main/app/celular'
import { archivoCelular } from '../src/main/infra/celular'
import { redFalsa } from '../src/main/infra/red-local'
import { Celular, type ManejoDelAvance } from '../src/main/puente/celular'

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
    preguntas?: number
    resultado?: RenglonArranqueVista['resultado']
  } = {},
): RenglonArranqueVista => ({
  cuando,
  resultado: o.resultado ?? 'arranco',
  proyecto: {
    ruta: o.ruta ?? ALFA,
    nombre: 'Alfa',
    estado: o.estado ?? 'terminada',
    preguntas: o.preguntas ?? 0,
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
    const a1 = avance({ vivos: [{ proyecto: ALFA, paso: 'La migración de los paquetes', cuando: null }] })
    expect(avanzaEn(ALFA, a1)).toBe('La migración de los paquetes')
    expect(avanzaEn(BETA, a1)).toBeNull()
  })

  it('con dos pasos a la vez dice el primero y cuántos más; sin texto, que procesa tus respuestas', () => {
    const a2 = avance({
      vivos: [
        { proyecto: ALFA, paso: 'La migración', cuando: null },
        { proyecto: ALFA, paso: 'Las fuentes', cuando: null },
        { proyecto: BETA, paso: '', cuando: null },
      ],
    })
    expect(avanzaEn(ALFA, a2)).toBe('La migración (y 1 más)')
    expect(avanzaEn(BETA, a2)).toBe(TEXTO_RESPUESTAS)
  })
})

describe('lo que trabaja sin que se viera (T-351)', () => {
  const COPIA = 'C:\\copias\\alfa-sonido'
  const ficha = (ruta: string, o: Partial<FichaSesion> = {}): FichaSesion => ({
    ruta,
    estado: 'terminada',
    preguntas: [],
    motivo: null,
    ...o,
  })
  const programa = {
    proyecto: ALFA,
    copia: COPIA,
    frente: 'sonido',
    titulo: 'La lluvia bajo techo',
    orden: 'pnpm test',
    sigue: true,
    turno: 'pruebas' as const,
    desde: 1,
  }

  it('el programa de un encargo se ve sin contarse como una IA que trabaja, y no se repite si su IA escribe (T-440)', () => {
    const quieta = enMarchaParaCelular([], [ficha(COPIA, { deProyecto: ALFA })], [programa])
    expect(avanzaEn(ALFA, avance(quieta))).toBeNull()
    expect(tambienTrabaja(ALFA, avance(quieta))).toEqual({
      avances: [],
      tuyas: 0,
      programas: ['La lluvia bajo techo'],
    })
    expect(avanzoEn(ALFA, avance(quieta))).toEqual([
      { texto: 'La lluvia bajo techo', cuando: null, estado: 'en-curso', programa: true },
    ])
    const vivo = { proyecto: ALFA, ruta: COPIA, paso: 'La lluvia bajo techo', cuando: 1 }
    const escribe = ficha(COPIA, { estado: 'trabajando', avance: vivo.paso, deProyecto: ALFA })
    expect(enMarchaParaCelular([vivo], [escribe], [programa])).toMatchObject({ vivos: [vivo], programas: [] })
  })

  it('una IA que terminó el turno y espera algo de fondo se dice en su proyecto; trabajando, no', () => {
    const r = enMarchaParaCelular(
      [],
      [
        ficha(COPIA, { deProyecto: ALFA, fondo: ['pnpm test'] }),
        ficha(BETA, { estado: 'trabajando', fondo: ['pnpm test'] }),
        ficha('C:\\Proyectos\\Gamma'),
      ],
      [],
    )
    expect(r.esperan).toEqual([ALFA])
  })

  it('el chat dice lo que trabaja además de él, sin contarse a sí mismo', () => {
    const chat = { proyecto: ALFA, ruta: ALFA, paso: 'Un paso', cuando: 1 }
    const copia = { proyecto: ALFA, ruta: COPIA, paso: 'La lluvia', cuando: 1 }
    expect(tambienTrabaja(ALFA, avance({ vivos: [chat], tuyas: [ALFA] }))).toBeNull()
    expect(tambienTrabaja(ALFA, avance({ vivos: [chat, copia], tuyasEnCopias: [ALFA, BETA] }))).toEqual({
      avances: ['La lluvia'],
      tuyas: 1,
    })
    // Lo que lanzó el chat sigue corriendo sin que nadie escriba.
    expect(tambienTrabaja(ALFA, avance({ programas: [chat] }))?.programas).toEqual(['Un paso'])
  })
})

describe('Avanzó solo, por dentro', () => {
  it('lo de ahora primero y después los pasos de hoy, el más nuevo primero, con su hora', () => {
    const r = avanzoEn(
      ALFA,
      avance({
        vivos: [{ proyecto: ALFA, paso: 'La migración de los paquetes', cuando: a(14, 30) }],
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

  it('uno cortado sigue cortado cuando el avance toma otro o le escribes a esa conversación (AN-I12)', () => {
    const cortado = renglon(a(9), { estado: 'trabajando', texto: 'El cortado' })
    if (cortado.proyecto) cortado.proyecto.ultimo = 'detenida'
    const vivos = [{ proyecto: ALFA, paso: 'El otro', cuando: a(10) }]
    const otro = renglon(a(10), { estado: 'trabajando', texto: 'El otro' })
    const esperado = { texto: 'El cortado', cuando: a(9), estado: 'cortado' }
    expect(avanzoEn(ALFA, avance({ renglones: [cortado] }))).toEqual([esperado])
    expect(avanzoEn(ALFA, avance({ vivos, renglones: [cortado, otro] }))).toEqual([
      { texto: 'El otro', cuando: null, estado: 'en-curso' },
      esperado,
    ])
  })
})

describe('los días anteriores (T-320)', () => {
  it('son los 7 días antes de hoy, enteros, aunque la PC guarde más viejos', () => {
    const viejo = (dia: number, h: number) =>
      renglon(new Date(2026, 10, dia, h).getTime(), { texto: `${dia} nov` })
    const r = avanzoAntes(
      ALFA,
      avance({ renglones: [viejo(25, 12), viejo(29, 23), viejo(30, 0), viejo(30, 23)] }),
    )
    expect(r.map((p) => p.cuando)).toEqual([
      new Date(2026, 10, 30, 23).getTime(),
      new Date(2026, 10, 30, 0).getTime(),
    ])
  })

  it('lo de antes de hoy, el más nuevo primero, con cómo terminó y las preguntas que dejó', () => {
    const r = avanzoAntes(
      ALFA,
      avance({
        // El que trabaja ahora empezó ayer: no se repite.
        vivos: [{ proyecto: ALFA, paso: 'El largo', cuando: a(23, 55, 6) }],
        renglones: [
          renglon(a(23, 55, 6), { estado: 'trabajando', texto: 'El largo' }),
          renglon(a(9, 0, 4), { texto: 'Hace tres días', estado: 'detenida' }),
          renglon(a(20, 0, 6), { texto: 'Ayer', preguntas: 2 }),
          renglon(a(8), { texto: 'Hoy' }),
          renglon(a(9, 0, 5), { ruta: BETA, texto: 'De Beta' }),
        ],
      }),
    )
    expect(r).toEqual([
      { texto: 'Ayer', cuando: a(20, 0, 6), estado: 'hecho', preguntas: 2 },
      { texto: 'Hace tres días', cuando: a(9, 0, 4), estado: 'cortado' },
    ])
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
  let manejar: ManejoDelAvance | undefined
  let conFramework: boolean

  const crear = () =>
    new Celular({
      archivo: archivoCelular(join(dir, 'celular.json')),
      red: redFalsa('falso'),
      puerto: 0,
      version: '9.9.9',
      proyectos: async () => ({
        tipo: 'lista',
        raiz: 'C:\\Proyectos',
        proyectos: [
          conFramework ? { ...tarjeta('Alfa'), framework: { avisos: [] } } : tarjeta('Alfa'),
          tarjeta('Beta'),
        ],
        iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
      }),
      preguntas: async (ruta) => ({ tipo: 'ok', ruta, pendientes: [] }),
      responder: async () => ({ tipo: 'no-esta' }),
      ideas: async () => ({ tipo: 'ok', ideas: [] }),
      anotar: async () => ({ tipo: 'error', mensaje: 'sin ideas' }),
      avance: () => leer(),
      ...(manejar ? { manejarAvance: manejar } : {}),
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
    return async <T>(ruta: string, cuerpo?: unknown, estado = 200): Promise<T> => {
      const x = await fetch(`http://127.0.0.1:${puerto}${ruta}`, {
        headers: { Authorization: `Bearer ${clave}`, 'Content-Type': 'application/json' },
        ...(cuerpo ? { method: 'POST', body: JSON.stringify(cuerpo) } : {}),
      })
      expect(x.status).toBe(estado)
      return (await x.json()) as T
    }
  }

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-avance-celular-'))
    registro = []
    manejar = undefined
    conFramework = true
    leer = async () =>
      avance({
        vivos: [{ proyecto: ALFA, paso: 'La migración de los paquetes', cuando: null }],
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

  describe('prender, apagar y frenar (T-320)', () => {
    let como: AvanceDelProyecto
    let frenadas: string[]
    let idAlfa: string
    let idBeta: string
    let pedir: Awaited<ReturnType<typeof emparejado>>
    const preparar = async () => {
      await celular.cerrar()
      como = { prendido: true, enLaPc: true }
      frenadas = []
      manejar = {
        estado: async () => como,
        prender: async (_, prendido) => {
          como = { ...como, prendido }
        },
        frenar: async (ruta) => {
          frenadas.push(ruta)
          leer = async () => avance({ renglones: [renglon(a(14), { estado: 'detenida', texto: 'El paso' })] })
          return 1
        },
      }
      celular = crear()
      pedir = await emparejado()
      const ids = (await pedir<ProyectosCelular>('/api/proyectos')).proyectos.map((p) => p.id)
      idAlfa = ids[0] ?? ''
      idBeta = ids[1] ?? ''
    }

    it('apagar no frena; frenar detiene una vez aunque el pedido llegue dos, y vuelve cómo quedó', async () => {
      await preparar()
      const camino = `/api/proyectos/${idAlfa}/avance`
      expect((await pedir<ProyectoAbierto>(`/api/proyectos/${idAlfa}`)).avance).toEqual(como)
      const apagado = await pedir<ResultadoAvance>(camino, { pedido: 'pedido-0001', accion: 'apagar' })
      expect(apagado).toMatchObject({ tipo: 'hecho', frenados: 0, proyecto: { avance: { prendido: false } } })
      expect(frenadas).toEqual([])
      for (let i = 0; i < 2; i++) {
        const r = await pedir<ResultadoAvance>(camino, { pedido: 'pedido-0002', accion: 'frenar' })
        expect(r).toMatchObject({
          tipo: 'hecho',
          frenados: 1,
          proyecto: { avanzo: [{ texto: 'El paso', estado: 'cortado' }] },
        })
      }
      expect(frenadas).toEqual([ALFA])
      await pedir(camino, { pedido: 'pedido-0003', accion: 'otra' }, 400)
    })

    it('si la PC no pudo, dice por qué', async () => {
      await preparar()
      if (manejar)
        manejar.frenar = async () => {
          throw new Error('la IA todavía no se detuvo')
        }
      const camino = `/api/proyectos/${idAlfa}/avance`
      expect(await pedir(camino, { pedido: 'pedido-0004', accion: 'frenar' }, 409)).toEqual({
        tipo: 'no',
        mensaje: 'la IA todavía no se detuvo',
      })
    })

    it('sin el framework no se maneja: ni lo dice ni lo acepta', async () => {
      await preparar()
      expect((await pedir<ProyectoAbierto>(`/api/proyectos/${idBeta}`)).avance).toBeUndefined()
      await pedir(`/api/proyectos/${idBeta}/avance`, { pedido: 'pedido-0005', accion: 'apagar' }, 404)
      expect(como.prendido).toBe(true)
    })
  })
})
