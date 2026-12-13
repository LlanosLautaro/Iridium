// El ícono de cada proyecto (T-241) y «Trabajando» con una IA tuya (T-240), en la fila del celular: la PC manda el
// ícono de la ficha achicado (lo tiene hasta en 512 KB) y cuántas IA tuyas trabajan ahí, sin el avance solo. Al final,
// el servidor de verdad.
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { ProyectoAbierto, ProyectosCelular } from '../src/compartido/celular'
import type { TarjetaProyecto } from '../src/compartido/puente'
import {
  type AvanceParaCelular,
  iconoAchicado,
  LADO_ICONO_CELULAR,
  MAX_ICONO_CELULAR,
  proyectoCelular,
} from '../src/main/app/celular'
import { archivoCelular } from '../src/main/infra/celular'
import { redFalsa } from '../src/main/infra/red-local'
import { Celular } from '../src/main/puente/celular'

const ALFA = 'C:\\Proyectos\\Alfa'
const BETA = 'C:\\Proyectos\\Beta'
const PNG = `data:image/png;base64,${Buffer.from('un png grande').toString('base64')}`
const CHICO = Buffer.from('un png chico')

const tarjeta = (nombre: string, icono: string | null = null): TarjetaProyecto => ({
  nombre,
  ruta: `C:\\Proyectos\\${nombre}`,
  inicial: nombre.slice(0, 2),
  estado: 'en-desarrollo',
  descripcion: '',
  archivado: false,
  reemplazadoPor: null,
  icono,
  problema: null,
  hito: { numero: 7, nombre: 'Construcción', proximoPaso: 'Armar la pantalla de inicio' },
  preguntas: { sinResponder: 0, frenan: 0, respondidas: 0 },
  revision: 0,
  skills: 0,
  framework: null,
  ultimoCambio: null,
})

const avance = (o: Partial<AvanceParaCelular> = {}): AvanceParaCelular => ({
  vivos: [],
  renglones: [],
  ahora: 0,
  ...o,
})

describe('el ícono para el celular', () => {
  it('una imagen se achica al lado del celular y va como PNG', () => {
    const lados: number[] = []
    const r = iconoAchicado(PNG, (_, lado) => {
      lados.push(lado)
      return CHICO
    })
    expect(lados).toEqual([LADO_ICONO_CELULAR])
    expect(r).toBe(`data:image/png;base64,${CHICO.toString('base64')}`)
  })

  it('un SVG chico va tal cual, sin achicar; uno enorme, no va', () => {
    const svg = `data:image/svg+xml;base64,${Buffer.from('<svg/>').toString('base64')}`
    const nunca = () => {
      throw new Error('un SVG no se achica')
    }
    expect(iconoAchicado(svg, nunca)).toBe(svg)
    const enorme = `data:image/svg+xml;base64,${Buffer.alloc(MAX_ICONO_CELULAR + 1, 32).toString('base64')}`
    expect(iconoAchicado(enorme, nunca)).toBeNull()
  })

  it('una que Electron no lee va tal cual si es chica', () => {
    expect(iconoAchicado(PNG, () => null)).toBe(PNG)
  })

  it('algo que no es una dirección data: no va', () => {
    expect(iconoAchicado('C:\\icono.png', () => CHICO)).toBeNull()
  })

  it('sin quien lo achique, la fila va con la inicial', () => {
    expect(proyectoCelular(tarjeta('Alfa', PNG)).icono).toBeNull()
  })
})

describe('Trabajando en la fila', () => {
  it('cuenta las IA tuyas del proyecto (el chat y sus copias), no las de otro', () => {
    const a = avance({ tuyas: [ALFA, ALFA, BETA] })
    expect(proyectoCelular(tarjeta('Alfa'), a).trabajando).toBe(2)
    expect(proyectoCelular(tarjeta('Beta'), a).trabajando).toBe(1)
    expect(proyectoCelular(tarjeta('Gamma'), a).trabajando).toBe(0)
  })

  it('sin saber de las IA tuyas (una prueba vieja), ninguna trabaja', () => {
    expect(proyectoCelular(tarjeta('Alfa'), avance()).trabajando).toBe(0)
  })
})

describe('el servidor del celular, con el ícono y Trabajando', () => {
  let dir: string
  let celular: Celular
  let achicados: number

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-icono-celular-'))
    achicados = 0
    celular = new Celular({
      archivo: archivoCelular(join(dir, 'celular.json')),
      red: redFalsa('falso'),
      puerto: 0,
      version: '9.9.9',
      proyectos: async () => ({
        tipo: 'lista',
        raiz: 'C:\\Proyectos',
        proyectos: [tarjeta('Alfa', PNG), tarjeta('Beta')],
        iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
      }),
      preguntas: async (ruta) => ({ tipo: 'ok', ruta, pendientes: [] }),
      responder: async () => ({ tipo: 'no-esta' }),
      ideas: async () => ({ tipo: 'ok', ideas: [] }),
      anotar: async () => ({ tipo: 'error', mensaje: 'sin ideas' }),
      avance: async () => avance({ tuyas: [ALFA] }),
      achicarIcono: (icono) => {
        achicados++
        return iconoAchicado(icono, () => CHICO)
      },
      alCambio: () => {},
      registrar: () => {},
    })
  })
  afterEach(async () => {
    await celular.cerrar()
    await rm(dir, { recursive: true, force: true })
  })

  it('la grilla lleva el ícono achicado y Trabajando; el ícono se achica una sola vez', async () => {
    const e = await celular.emparejar()
    if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)
    const puerto = (celular as unknown as { servidor: { puerto: number } }).servidor.puerto
    const r = await fetch(`http://127.0.0.1:${puerto}/api/emparejar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ codigo: e.codigo, nombre: 'Pixel' }),
    })
    const { clave } = (await r.json()) as { clave: string }
    const pedir = async <T>(ruta: string): Promise<T> =>
      (await (
        await fetch(`http://127.0.0.1:${puerto}${ruta}`, { headers: { Authorization: `Bearer ${clave}` } })
      ).json()) as T

    const lista = await pedir<ProyectosCelular>('/api/proyectos')
    const chico = `data:image/png;base64,${CHICO.toString('base64')}`
    expect(lista.proyectos.map((p) => [p.nombre, p.icono, p.trabajando])).toEqual([
      ['Alfa', chico, 1],
      ['Beta', null, 0],
    ])
    const alfa = await pedir<ProyectoAbierto>(`/api/proyectos/${lista.proyectos[0]?.id}`)
    expect(alfa.proyecto.icono).toBe(chico)
    expect(achicados).toBe(1)
  })
})
