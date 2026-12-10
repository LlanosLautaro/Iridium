// El robot de la tarjeta (R-196): en la grilla, cada proyecto con algo que el avance solo puede tomar lleva el robot;
// tenue si ahora espera (lo estás usando, no entra en el uso), sin robot si lo suyo está apagado, es de un tamaño que
// Ajustes no deja o no tiene nada. El motor lo dice sin tomar nada ni mirar el uso.
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { AjusteAvance, CandidatoEnjambre } from '../src/compartido/puente'
import { AvanceSolo } from '../src/main/app/avance'
import { AJUSTE_AVANCE_INICIAL, type PasoSolo } from '../src/main/core/avance'
import { ArchivoArranques } from '../src/main/infra/arranques'
import { robotDe } from '../src/renderer/secciones/proyectos/Tarjeta'

const AHORA = new Date(2026, 11, 10, 10, 0).getTime()
let dir: string
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'iridium-r196-'))
})
afterEach(async () => {
  await rm(dir, { recursive: true, force: true })
})

const paso = (proyecto: string, extra: Partial<PasoSolo> = {}): PasoSolo => ({
  ruta: `C:\\P\\${proyecto}`,
  proyecto,
  frente: 'Galería',
  carpeta: 'galeria',
  texto: `Seguir ${proyecto}`,
  tamano: 'chico',
  linea: 9,
  enCurso: false,
  actualizado: AHORA - 86_400_000,
  ...extra,
})

function armar(o: {
  pasos: PasoSolo[]
  ajuste?: Partial<AjusteAvance>
  apagados?: string[]
  usado?: number
}) {
  const arrancados: string[] = []
  const usosLeidos: number[] = []
  const u = {
    cincoHoras: { usado: o.usado ?? 5, libera: AHORA + 3_600_000, agotada: false },
    semana: { usado: 20, libera: null, agotada: false },
    ritmo: null,
    leido: AHORA,
  }
  const a = new AvanceSolo({
    ajuste: async () => ({ ...AJUSTE_AVANCE_INICIAL, prendido: false, enjambre: 4, ...o.ajuste }),
    apagados: async () => ({ proyectos: o.apagados ?? [], frentes: [] }),
    usoActual: () => u,
    leerUso: async () => {
      usosLeidos.push(1)
      return u
    },
    bandeja: async () => [],
    pasos: async () => o.pasos,
    revisiones: async () => [],
    enMarcha: () => [],
    sesionLista: async () => true,
    arrancar: async (lugar) => {
      arrancados.push(lugar)
    },
    archivo: new ArchivoArranques(join(dir, 'arranques.json')),
    segundosSinUsar: () => 0,
    ahora: () => AHORA,
  })
  return { a, arrancados, usosLeidos }
}

const cosa = (extra: Partial<CandidatoEnjambre>): CandidatoEnjambre => ({
  que: 'Seguir Alfa',
  frente: 'Galería',
  tamano: 'chico',
  enCopia: false,
  motivo: null,
  ...extra,
})

describe('lo que el avance solo tiene para tomar en cada proyecto', () => {
  it('lo dice por proyecto, con su porqué, sin mirar el uso ni tomar nada', async () => {
    const m = armar({
      // Con el período casi lleno: igual tiene para tomar, el uso no cuenta para el robot.
      usado: 99,
      ajuste: { tamanos: ['chico'] },
      pasos: [paso('Alfa'), paso('Beta'), paso('Gamma', { tamano: 'grande' })],
      apagados: ['C:\\P\\Beta'],
    })
    const ds = await m.a.disponibles()
    const de = (n: string) => ds.find((d) => d.ruta === `C:\\P\\${n}`)?.candidatos.map((c) => c.motivo)
    expect(de('Alfa')).toEqual([null])
    expect(de('Beta')).toEqual(['apagado'])
    expect(de('Gamma')).toEqual(['tamano'])
    expect(m.arrancados).toEqual([])
    expect(m.usosLeidos).toEqual([])
    // Mirar no cuenta como enjambre: las copias en paralelo no cambian su tope.
    expect(m.a.enjambreActivo).toBe(false)
  })
})

describe('el robot de la tarjeta', () => {
  it('sin nada para tomar, o solo lo apagado, de otro tamaño, sin Toca o lo que ya trabaja, no va', () => {
    expect(robotDe(undefined)).toBeNull()
    expect(robotDe([])).toBeNull()
    expect(
      robotDe([
        cosa({ motivo: 'apagado' }),
        cosa({ motivo: 'tamano' }),
        cosa({ motivo: 'sin-toca' }),
        cosa({ motivo: 'trabajando' }),
      ]),
    ).toBeNull()
  })

  it('con algo que tomaría ya, va entero y dice qué', () => {
    expect(robotDe([cosa({}), cosa({ que: 'Tus respuestas (Q-3)', motivo: 'apagado' })])).toEqual({
      ahora: true,
      texto: 'La IA puede avanzar sola:\n· Seguir Alfa',
    })
  })

  it('si lo suyo espera (lo estás usando, el uso), va tenue y dice por qué', () => {
    const r = robotDe([cosa({ motivo: 'usando' })])
    expect(r?.ahora).toBe(false)
    expect(r?.texto).toBe(
      'La IA tiene para avanzar sola, pero ahora espera:\n· Seguir Alfa: lo usaste en los últimos 10 minutos o tu chat trabaja ahí: su carpeta no se toca',
    )
  })
})
