// Una idea abierta en el celular (T-320, AN-I9): se lee entera y se aprueba, se rechaza o se comenta con el servidor de
// verdad y un proyecto en una carpeta temporal; y las reglas de la cola del celular, para decidir sin la PC.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { DecisionEnEspera, EnEspera } from '../movil/src/en-espera'
import { conProblema, ideaConCola, sumarDecision } from '../movil/src/idea-abierta'
import type {
  IdeaEntera,
  IdeasCelular,
  PedidoDecidirIdea,
  ResultadoDecidirIdea,
} from '../src/compartido/celular'
import type { TarjetaProyecto } from '../src/compartido/puente'
import {
  cambiarEstadoIdea,
  comentarIdea,
  ideasDeProyecto,
  leerNotaIdea,
  lugarDeSueltas,
  motivoDeRechazo,
} from '../src/main/app/ideas'
import { idDeProyecto } from '../src/main/core/celular'
import { archivoCelular } from '../src/main/infra/celular'
import { redFalsa } from '../src/main/infra/red-local'
import { Celular } from '../src/main/puente/celular'

const TRABAJO = `# Trabajo

## T-3 — Exportar como zip
Estado: nueva · Fecha: 2026-11-28 · Idea: usuario
Evaluada el 2026-11-29: es del comparador, mediana.
Recomendación: aprobar — lo pediste dos veces

## T-4 — Guardar lo último comparado
Estado: hecho · Fecha: 2026-11-20 · Idea: IA
Con **los dos** últimos.
`
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
const DIA = new Date('2026-12-06T12:00:00')

let base: string
let celular: Celular
let puerto: number
let clave = ''
let n = 0

const alfa = () => join(base, 'Alfa')
const trabajo = () => readFile(join(alfa(), 'docs', 'trabajo.md'), 'utf8')
const lugar = (r: string | null) => r ?? lugarDeSueltas(join(base, 'Ideas'))

const crear = (conIdea = true) =>
  new Celular({
    archivo: archivoCelular(join(base, '.datos', 'celular.json')),
    red: redFalsa('falso'),
    puerto: 0,
    version: '9.9.9',
    proyectos: async () => ({
      tipo: 'lista',
      raiz: base,
      proyectos: [{ nombre: 'Alfa', ruta: alfa(), archivado: false } as TarjetaProyecto],
      iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
    }),
    preguntas: async () => {
      throw new Error('no se usa')
    },
    responder: async () => {
      throw new Error('no se usa')
    },
    ideas: (r) => ideasDeProyecto(lugar(r)),
    anotar: async () => ({ tipo: 'error', mensaje: 'no se usa' }),
    ...(conIdea
      ? {
          idea: {
            nota: (r, c) => leerNotaIdea(lugar(r), c),
            estado: (r, c, e) => cambiarEstadoIdea(lugar(r), c, e, DIA),
            motivo: (r, c, t) => motivoDeRechazo(lugar(r), c, t),
            comentar: (r, c, t) => comentarIdea(lugar(r), c, t, DIA),
            achicar: () => 'data:image/jpeg;base64,Y2hpY2E=',
          },
        }
      : {}),
    alCambio: () => {},
    registrar: () => {},
  })

const pedir = (camino: string, cuerpo?: unknown) =>
  fetch(`http://127.0.0.1:${puerto}${camino}`, {
    method: cuerpo === undefined ? 'GET' : 'POST',
    headers: { Authorization: `Bearer ${clave}`, 'Content-Type': 'application/json' },
    ...(cuerpo === undefined ? {} : { body: JSON.stringify(cuerpo) }),
  })
const puertoDe = (c: Celular) => (c as unknown as { servidor: { puerto: number } }).servidor.puerto
const id = () => idDeProyecto(alfa())
type Accion = PedidoDecidirIdea extends infer P ? (P extends unknown ? Omit<P, 'pedido'> : never) : never
const decidir = async (codigo: string, a: Accion, pedido = `pedido-${String(++n).padStart(4, '0')}`) => {
  const r = await pedir(`/api/ideas/${id()}/${codigo}`, { pedido, ...a })
  return { status: r.status, datos: (await r.json()) as ResultadoDecidirIdea }
}

beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-idea-'))
  await mkdir(join(base, '.datos'))
  await mkdir(join(base, 'Ideas'))
  await mkdir(join(alfa(), 'docs', 'ideas', 'T-3'), { recursive: true })
  await writeFile(join(alfa(), 'docs', 'README.md'), '# Docs\n\n**Framework:** 2026-12-01\n')
  await writeFile(join(alfa(), 'docs', 'trabajo.md'), TRABAJO)
  await writeFile(
    join(alfa(), 'docs', 'ideas', 'T-3.md'),
    'Exportar como zip\n\nCon todo adentro.\n\n![](T-3/foto.png)\n',
  )
  await writeFile(join(alfa(), 'docs', 'ideas', 'T-3', 'foto.png'), Buffer.from(PNG, 'base64'))
  celular = crear()
  const e = await celular.emparejar()
  if (e.tipo !== 'emparejando') throw new Error(e.tipo)
  puerto = puertoDe(celular)
  const r = await pedir('/api/emparejar', { codigo: e.codigo, nombre: 'Pixel' })
  clave = ((await r.json()) as { clave: string }).clave
})
afterEach(async () => {
  await celular.cerrar()
  await rm(base, { recursive: true, force: true })
})

describe('una idea en el celular', () => {
  it('se lee entera: la nota sin el título repetido, la foto achicada y lo que recomienda la IA', async () => {
    const lista = (await (await pedir(`/api/ideas/${id()}`)).json()) as IdeasCelular
    expect(lista.seAbren).toBe(true)
    expect(lista.ideas[0]).toMatchObject({ codigo: 'T-3', conviene: 'aprobar' })
    const i = (await (await pedir(`/api/ideas/${id()}/T-3`)).json()) as IdeaEntera
    expect(i.texto).toBe('Con todo adentro.\n\n![](T-3/foto.png)')
    expect(i.imagenes).toEqual({ 'T-3/foto.png': 'data:image/jpeg;base64,Y2hpY2E=' })
    expect(i.recomendacion).toEqual({ que: 'aprobar', porque: 'lo pediste dos veces' })
    expect(i.evaluacion).toBe('Es del comparador, mediana.')
    expect((await pedir(`/api/ideas/${id()}/T-99`)).status).toBe(404)
  })

  it('aprobar, volver a sin evaluar, y rechazar con su porqué, como en la PC', async () => {
    const a = await decidir('T-3', { accion: 'estado', estado: 'aprobada', visto: 'sin-evaluar' })
    expect(a).toMatchObject({
      status: 200,
      datos: { tipo: 'hecha', idea: { estado: 'aprobada', imagenes: {} } },
    })
    expect(await trabajo()).toContain('Estado: pendiente · Fecha: 2026-11-28')
    await decidir('T-3', { accion: 'estado', estado: 'sin-evaluar', visto: 'aprobada' })
    expect(await trabajo()).toBe(TRABAJO)
    await decidir('T-3', { accion: 'estado', estado: 'rechazada', visto: 'sin-evaluar' })
    const m = await decidir('T-3', { accion: 'motivo', motivo: 'ya no\nhace falta' })
    expect(m.datos).toMatchObject({ idea: { estado: 'rechazada', motivo: 'ya no hace falta' } })
    expect(await trabajo()).toContain('Rechazada el 2026-12-06: ya no hace falta')
  })

  it('si cambió en la PC queda lo de la PC; la misma decisión vale; una hecha no se cambia', async () => {
    await cambiarEstadoIdea(alfa(), 'T-3', 'descartado', DIA)
    const antes = await trabajo()
    const r = await decidir('T-3', { accion: 'estado', estado: 'aprobada', visto: 'sin-evaluar' })
    expect(r).toMatchObject({ status: 409, datos: { motivo: 'cambio', idea: { estado: 'rechazada' } } })
    const igual = await decidir('T-3', { accion: 'estado', estado: 'rechazada', visto: 'sin-evaluar' })
    expect(igual.status).toBe(200)
    const hecha = await decidir('T-4', { accion: 'estado', estado: 'aprobada', visto: 'sin-evaluar' })
    expect(hecha.datos).toMatchObject({ motivo: 'cambio' })
    expect(await trabajo()).toBe(antes)
  })

  it('un comentario que llega dos veces queda una, aunque la PC se haya cerrado en el medio', async () => {
    const c: Accion = { accion: 'comentar', texto: 'Con las\nfotos' }
    await decidir('T-3', c, 'pedido-igual')
    await decidir('T-3', c, 'pedido-igual')
    await celular.cerrar()
    celular = crear()
    await celular.arrancar()
    puerto = puertoDe(celular)
    const r = await decidir('T-3', c, 'pedido-igual')
    expect(r.datos).toMatchObject({
      tipo: 'hecha',
      idea: { comentarios: [{ de: 'usuario', fecha: '2026-12-06', texto: 'Con las fotos' }] },
    })
    expect((await trabajo()).match(/Comentario el/g)).toHaveLength(1)
  })

  it('rechaza formas raras, y una PC que no las abre no lo ofrece', async () => {
    for (const cuerpo of [
      { pedido: 'pedido-raro', accion: 'estado', estado: 'hecha', visto: 'aprobada' },
      { pedido: 'pedido-raro', accion: 'comentar', texto: '   ' },
      { accion: 'comentar', texto: 'sin pedido' },
    ])
      expect((await pedir(`/api/ideas/${id()}/T-3`, cuerpo)).status).toBe(400)
    await celular.cerrar()
    celular = crear(false)
    await celular.arrancar()
    puerto = puertoDe(celular)
    expect(((await (await pedir(`/api/ideas/${id()}`)).json()) as IdeasCelular).seAbren).toBeUndefined()
    expect((await pedir(`/api/ideas/${id()}/T-3`)).status).toBe(404)
  })
})

describe('decidir sin la PC', () => {
  const espera = (a: Accion, problema?: string): DecisionEnEspera => ({
    id: `d${++n}`,
    cuando: 0,
    tipo: 'decision',
    lugar: 'alfa',
    codigo: 'T-3',
    titulo: 'Exportar',
    pedido: { pedido: `pedido-${n}xxxx`, ...a } as PedidoDecidirIdea,
    ...(problema ? { problema } : {}),
  })
  const pedidos = (c: EnEspera[]) => c.map((e) => (e.tipo === 'decision' ? e.pedido : null))
  const aprobar = espera({ accion: 'estado', estado: 'aprobada', visto: 'sin-evaluar' })

  it('la última decisión reemplaza a la anterior, sobre lo que tenía la PC', () => {
    const c = sumarDecision([aprobar], espera({ accion: 'estado', estado: 'rechazada', visto: 'aprobada' }))
    expect(pedidos(c)).toMatchObject([{ estado: 'rechazada', visto: 'sin-evaluar' }])
  })

  it('volver a como estaba no manda nada, ni deja el porqué; el comentario sí queda', () => {
    let c: EnEspera[] = [espera({ accion: 'estado', estado: 'rechazada', visto: 'sin-evaluar' })]
    c = sumarDecision(c, espera({ accion: 'motivo', motivo: 'no' }))
    c = sumarDecision(c, espera({ accion: 'comentar', texto: 'hola' }))
    c = sumarDecision(c, espera({ accion: 'estado', estado: 'sin-evaluar', visto: 'rechazada' }))
    expect(pedidos(c)).toMatchObject([{ accion: 'comentar' }])
  })

  it('un rechazo que la PC no aceptó deja un solo aviso, con el porqué escrito', () => {
    const rechazo = espera({ accion: 'estado', estado: 'rechazada', visto: 'sin-evaluar' })
    const comentario = espera({ accion: 'comentar', texto: 'hola' })
    const c = conProblema(
      [rechazo, espera({ accion: 'motivo', motivo: 'no hace falta' }), comentario],
      rechazo.id,
      'cambió',
    )
    expect(c).toEqual([{ ...rechazo, problema: 'cambió', porQue: 'no hace falta' }, comentario])
  })

  it('lo que espera se ve en la idea; lo que la PC no aceptó, no', () => {
    const idea: IdeaEntera = {
      codigo: 'T-3',
      titulo: 'Exportar',
      de: 'usuario',
      marca: null,
      estado: 'sin-evaluar',
      fecha: null,
      texto: '',
      imagenes: {},
      recomendacion: { que: 'aprobar', porque: 'sí' },
      evaluacion: null,
      motivo: '',
      comentarios: [],
    }
    expect(ideaConCola(idea, [aprobar, espera({ accion: 'comentar', texto: 'hola' })])).toMatchObject({
      estado: 'aprobada',
      recomendacion: null,
      enEspera: true,
      comentarios: [{ texto: 'hola', espera: true }],
    })
    expect(ideaConCola(idea, [{ ...aprobar, problema: 'cambió' }])).toMatchObject({
      estado: 'sin-evaluar',
      enEspera: false,
    })
  })
})
