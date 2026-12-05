// T-188 (D-273): el avance solo pone al día con el framework un proyecto con novedades sin aplicar, como un paso más:
// después de las respuestas de la Bandeja y antes de la revisión y los pasos; chico con hasta tres novedades, mediano
// con más; no se repite en 12 horas; no toca un proyecto apagado, usado o con la IA trabajando. Y la instrucción del
// chat ya no le dice a la IA que las novedades «no son para ahora» cuando el mensaje se lo pide.
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { AjusteAvance, UsoSuscripcion } from '../src/compartido/puente'
import type { NovedadFramework } from '../src/compartido/skills'
import { AvanceSolo } from '../src/main/app/avance'
import {
  AJUSTE_AVANCE_INICIAL,
  type AlDiaSolo,
  elegirPaso,
  type PasoSolo,
  type RespuestasSolas,
  type RevisionSola,
  TEXTO_AL_DIA,
  tamanoAlDia,
  textoDe,
} from '../src/main/core/avance'
import { instruccionLoQueEspera, NADA_ESPERA } from '../src/main/core/sesiones'
import { ArchivoArranques } from '../src/main/infra/arranques'

const MIN = 60_000
const HORA = 60 * MIN
const A_LAS_3 = new Date(2026, 11, 5, 3, 0).getTime()
const prendido: AjusteAvance = { ...AJUSTE_AVANCE_INICIAL, prendido: true }

const uso: UsoSuscripcion = {
  cincoHoras: { usado: 10, libera: A_LAS_3 + 2 * HORA, agotada: false },
  semana: { usado: 30, libera: null, agotada: false },
  ritmo: null,
  leido: A_LAS_3,
}

const novedad = (n: number): NovedadFramework => ({
  fecha: `2026-11-${String(10 + n).padStart(2, '0')}`,
  titulo: `Novedad ${n}`,
  texto: `Lo que pide la novedad ${n}.`,
  soloSi: null,
})
const alDia = (cambio: Partial<AlDiaSolo> = {}): AlDiaSolo => ({
  ruta: 'C:\\P\\Alfa',
  nombre: 'Alfa',
  novedades: [novedad(1), novedad(2)],
  ...cambio,
})
const paso = (cambio: Partial<PasoSolo> = {}): PasoSolo => ({
  ruta: 'C:\\P\\Alfa',
  proyecto: 'Alfa',
  frente: 'Apariencia',
  carpeta: 'apariencia',
  texto: 'Cargar el tema propio',
  tamano: 'chico',
  linea: 20,
  enCurso: false,
  actualizado: A_LAS_3 - 24 * HORA,
  ...cambio,
})
const revision: RevisionSola = {
  ruta: 'C:\\P\\Alfa',
  nombre: 'Alfa',
  ideas: ['T-7'],
  pasos: [],
  nucleo: [],
  sinPasos: [],
  sinLugar: [],
}
const respuestas: RespuestasSolas = {
  ruta: 'C:\\P\\Beta',
  nombre: 'Beta',
  preguntas: ['Q-4'],
  desde: A_LAS_3 - HORA,
}

describe('la fila con ponerse al día', () => {
  it('va después de las respuestas y antes de la revisión y los pasos', () => {
    const a = alDia()
    expect(elegirPaso([respuestas], [paso()], 50, prendido, new Set(), [revision], [a])).toMatchObject({
      tipo: 'bandeja',
    })
    expect(elegirPaso([], [paso()], 50, prendido, new Set(), [revision], [a])).toEqual({
      tipo: 'al-dia',
      alDia: a,
    })
  })

  it('chico con hasta tres novedades, mediano con más; con poco libre, solo el chico', () => {
    const pocas = alDia()
    const muchas = alDia({ ruta: 'C:\\P\\Gamma', nombre: 'Gamma', novedades: [1, 2, 3, 4].map(novedad) })
    expect(tamanoAlDia(pocas)).toBe('chico')
    expect(tamanoAlDia(alDia({ novedades: [1, 2, 3].map(novedad) }))).toBe('chico')
    expect(tamanoAlDia(muchas)).toBe('mediano')
    // Con 20 libre entra lo chico (pide 10) y no lo mediano (pide 40).
    expect(elegirPaso([], [], 20, prendido, new Set(), [], [muchas])).toBeNull()
    expect(elegirPaso([], [], 20, prendido, new Set(), [], [muchas, pocas])).toMatchObject({
      tipo: 'al-dia',
      alDia: { nombre: 'Alfa' },
    })
    // Sin lo chico entre los tamaños elegidos, no toma el de pocas novedades.
    expect(elegirPaso([], [], 90, { ...prendido, tamanos: ['grande'] }, new Set(), [], [pocas])).toBeNull()
  })

  it('el primer mensaje es el pedido de Ponerse al día, con la fecha de la última', () => {
    const texto = textoDe({ tipo: 'al-dia', alDia: alDia() })
    expect(texto.startsWith('Avance solo: Ponete al día con el framework de Iridium')).toBe(true)
    expect(texto).toContain('**2026-11-11 — Novedad 1.** Lo que pide la novedad 1.')
    expect(texto).toContain('`**Framework:** 2026-11-12 · Novedad 2`')
  })

  it('la instrucción del chat no le dice a la IA que no lo haga cuando el mensaje lo pide', () => {
    const t = instruccionLoQueEspera({ ...NADA_ESPERA, novedades: ['Novedad 1'] }) ?? ''
    expect(t).toContain('salvo que el mensaje te pida ponerte al día')
  })
})

describe('AvanceSolo pone al día', () => {
  let dir: string
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-t188-'))
  })
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  function armar(alDias: AlDiaSolo[], pasos: PasoSolo[] = [], usado: string[] = []) {
    let ahora = A_LAS_3
    const trabajando = new Set<string>()
    const arrancados: { ruta: string; texto: string | null; paso: string; frente: string | null }[] = []
    const archivo = new ArchivoArranques(join(dir, 'arranques.json'))
    const a = new AvanceSolo({
      ajuste: async () => prendido,
      apagados: async () => ({ proyectos: ['C:\\P\\Apagado'], frentes: [] }),
      usoActual: () => uso,
      leerUso: async () => uso,
      bandeja: async () => [],
      pasos: async () => pasos,
      revisiones: async () => [],
      alDia: async () => alDias,
      enMarcha: () => [...trabajando],
      usadoEnIridium: (ruta) => usado.includes(ruta),
      sesionLista: async () => true,
      arrancar: async (ruta, _marca, texto, enTarjeta, _ia, frente) => {
        arrancados.push({ ruta, texto, paso: enTarjeta, frente })
        trabajando.add(ruta)
      },
      archivo,
      segundosSinUsar: () => 20 * 60,
      ahora: () => ahora,
    })
    return {
      a,
      archivo,
      arrancados,
      terminar: () => trabajando.clear(),
      pasar: (ms: number) => {
        ahora += ms
      },
    }
  }

  it('lo toma, lo anota como un paso del framework y no lo repite en 12 horas', async () => {
    const { a, archivo, arrancados, terminar, pasar } = armar([alDia()], [paso()])
    await a.mirar()
    expect(arrancados).toEqual([
      {
        ruta: 'C:\\P\\Alfa',
        texto: expect.stringContaining('Avance solo: Ponete al día con el framework'),
        paso: TEXTO_AL_DIA,
        frente: null,
      },
    ])
    expect((await archivo.leer()).momentos[0]).toMatchObject({
      momento: 'avance',
      proyecto: { ruta: 'C:\\P\\Alfa', nombre: 'Alfa', preguntas: [] },
      paso: { frente: 'Framework', carpeta: '', texto: TEXTO_AL_DIA, tamano: 'chico' },
    })
    // Terminó sin aplicarlas (siguen ahí): a la hora toma el paso, no insiste.
    terminar()
    pasar(HORA)
    await a.mirar()
    expect(arrancados[1]?.texto).toContain('«Cargar el tema propio»')
    // Pasadas las 12 horas, sí.
    terminar()
    pasar(12 * HORA)
    await a.mirar()
    expect(arrancados[2]?.paso).toBe(TEXTO_AL_DIA)
  })

  it('no toca un proyecto apagado ni el que el usuario está usando', async () => {
    const { a, arrancados } = armar(
      [alDia({ ruta: 'C:\\P\\Apagado', nombre: 'Apagado' }), alDia({ ruta: 'C:\\P\\Beta', nombre: 'Beta' })],
      [],
      ['C:\\P\\Beta'],
    )
    await a.mirar()
    expect(arrancados).toEqual([])
  })
})
