// En paralelo, parte 4, lo que se ve (T-189, PA-I9, PA-12, D-274 › 8): lo que la tarjeta de Inicio cuenta con varios
// pasos del avance en un proyecto, qué detiene Frenar el avance y el renglón de una copia en el aviso al volver.
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  conProgramas,
  copiasTrabajandoDe,
  rutasDelAvance,
  textoAvances,
  trabajoEn,
} from '../src/compartido/avanzando'
import type { FichaSesion } from '../src/compartido/puente'
import { Arranque, type ConversacionArrancada } from '../src/main/app/arranque'
import { ArchivoArranques } from '../src/main/infra/arranques'

const ALFA = 'C:\\P\\Alfa'
const COPIA = 'C:\\Datos\\copias\\alfa-avisos'

const ficha = (ruta: string, cambio: Partial<FichaSesion> = {}): FichaSesion => ({
  ruta,
  estado: 'trabajando',
  preguntas: [],
  motivo: null,
  ...cambio,
})

describe('la tarjeta con varios pasos del avance (PA-12)', () => {
  it('dos del avance en el mismo proyecto: los dos pasos, sin IA tuya', () => {
    const copias = copiasTrabajandoDe(
      [
        ficha(ALFA, { avance: 'Ver las fotos' }),
        ficha(COPIA, { avance: 'Sonar al terminar', deProyecto: ALFA, frente: 'avisos' }),
        ficha('C:\\P\\Beta', { avance: 'Otra cosa' }),
      ],
      'c:\\p\\alfa',
    )
    expect(copias.map((c) => c.ruta)).toEqual([COPIA])
    const t = trabajoEn(ficha(ALFA, { avance: 'Ver las fotos' }), copias)
    expect(t.avances).toEqual(['Ver las fotos', 'Sonar al terminar'])
    expect(t.tuyas).toBe(0)
    expect(textoAvances(t.avances)).toBe('2 avanzando solas · Ver las fotos, Sonar al terminar')
  })

  it('con uno, como antes', () => {
    expect(textoAvances(trabajoEn(ficha(ALFA, { avance: 'Ver las fotos' }), []).avances)).toBe(
      'Avanzando sola · Ver las fotos',
    )
  })

  it('tu chat y una copia del avance: cuál es cuál', () => {
    const t = trabajoEn(ficha(ALFA), [
      ficha(COPIA, { avance: 'Sonar al terminar', deProyecto: ALFA, frente: 'avisos' }),
    ])
    expect(t).toEqual({
      avances: ['Sonar al terminar'],
      tuyas: 1,
      lineas: ['Trabajando (chat del proyecto)', 'Avanzando sola: Sonar al terminar (en paralelo: avisos)'],
      esperan: [],
      espera: null,
    })
  })

  it('una conversación terminada no cuenta; una del avance a la que le escribiste es tuya', () => {
    expect(trabajoEn(ficha(ALFA, { estado: 'terminada', avance: 'Ver las fotos' }), [])).toEqual({
      avances: [],
      tuyas: 0,
      lineas: [],
      esperan: [],
      espera: null,
    })
    expect(trabajoEn(ficha(ALFA, { avance: null }), []).tuyas).toBe(1)
  })
})

describe('Frenar el avance para todo el proyecto (D-274 › 8)', () => {
  it('la carpeta y sus copias del avance; no tus conversaciones ni otro proyecto', () => {
    const fichas = [
      ficha(ALFA, { avance: 'Ver las fotos' }),
      ficha(COPIA, { avance: 'Sonar al terminar', deProyecto: ALFA }),
      ficha('C:\\Datos\\copias\\alfa-galeria', { deProyecto: ALFA }),
      ficha('C:\\P\\Beta', { avance: 'Otra cosa' }),
      ficha('C:\\Datos\\copias\\alfa-mapa', { estado: 'terminada', avance: 'Algo', deProyecto: ALFA }),
    ]
    expect(rutasDelAvance(fichas, ALFA)).toEqual([ALFA, COPIA])
    expect(rutasDelAvance(fichas, 'C:\\P\\Gamma')).toEqual([])
  })
})

describe('el aviso al volver con una copia (D-274 › 8)', () => {
  let datos: string
  beforeEach(async () => {
    datos = await mkdtemp(join(tmpdir(), 'iridium-pa9-'))
  })
  afterEach(async () => {
    await rm(datos, { recursive: true, force: true })
  })

  const armar = async (sinJuntar: (carpeta: string) => boolean) => {
    const archivo = new ArchivoArranques(join(datos, 'arranques.json'))
    const pedidas: string[] = []
    const a = new Arranque({
      ajuste: async () => ({ prendido: false, hora: '03:00' }),
      usoActual: () => null,
      leerUso: async () => null,
      candidatos: async () => [],
      sesionLista: async () => true,
      arrancar: async () => {},
      archivo,
      segundosSinUsar: () => 3600,
      conversacion: async (ruta): Promise<ConversacionArrancada> => {
        pedidas.push(ruta)
        return { estado: 'terminada', preguntas: [], frenan: 0, trabajando: false, guardada: true }
      },
      copiaSinJuntar: sinJuntar,
    })
    const renglon = (cuando: number, frente: string, copia?: string) =>
      archivo.anotar({
        cuando,
        momento: 'avance',
        resultado: 'arranco',
        proyecto: { ruta: ALFA, nombre: 'Alfa', preguntas: [] },
        sinUsarIridium: 3600,
        paso: {
          frente,
          carpeta: frente.toLowerCase(),
          texto: `Paso de ${frente}`,
          tamano: 'chico',
          linea: 7,
        },
        ausente: true,
        ausenteAlTerminar: true,
        termino: cuando + 1000,
        ...(copia ? { copia } : {}),
      })
    await renglon(1000, 'Galería')
    await renglon(2000, 'Avisos', COPIA)
    return { a, pedidas }
  }

  it('el renglón de la copia dice «en paralelo» y su conversación se busca en la copia', async () => {
    const { a, pedidas } = await armar(() => false)
    const { aviso } = await a.estado()
    expect(aviso.map((r) => [r.avance?.frente, r.enCopia ?? false, r.sinJuntar ?? false])).toEqual([
      ['Galería', false, false],
      ['Avisos', true, false],
    ])
    expect(pedidas.sort()).toEqual([ALFA, COPIA].sort())
    expect(aviso[1]?.proyecto?.ruta).toBe(ALFA)
  })

  it('«no se pudo juntar» si la copia quedó abierta con un choque', async () => {
    const { a } = await armar((c) => c === COPIA)
    const { aviso } = await a.estado()
    expect(aviso.map((r) => r.sinJuntar ?? false)).toEqual([false, true])
  })
})

describe('el programa de un encargo se ve aunque su IA ya no escriba (T-348)', () => {
  const programa = {
    proyecto: ALFA,
    copia: COPIA,
    frente: 'avisos',
    titulo: 'Sonar al terminar',
    orden: 'pnpm test',
    sigue: true,
  }

  it('se ve en su proyecto como algo que se espera, no como una IA que trabaja (T-391)', () => {
    const copias = copiasTrabajandoDe(conProgramas([ficha(ALFA, { estado: 'terminada' })], [programa]), ALFA)
    expect(trabajoEn(null, copias)).toEqual({
      avances: [],
      tuyas: 0,
      lineas: [],
      esperan: ['Espera que termine un programa: pnpm test (en paralelo: avisos)'],
      espera: 'pnpm test',
    })
    expect(copiasTrabajandoDe(conProgramas([], [programa]), 'C:\\P\\Beta')).toEqual([])
  })

  it('con su IA trabajando se cuenta una sola vez; con la IA terminada, el programa', () => {
    const suya = ficha(COPIA, { deProyecto: ALFA, frente: 'avisos', avance: 'Sonar al terminar' })
    expect(copiasTrabajandoDe(conProgramas([suya], [programa]), ALFA)).toEqual([suya])
    expect(
      copiasTrabajandoDe(conProgramas([{ ...suya, estado: 'terminada' }], [programa]), ALFA),
    ).toHaveLength(1)
  })
})
