// T-122 (frente Frentes): los tamaños contra lo gastado. Con renglones de `arranques.json` armados a mano: qué pasos
// sirven para medir, la mediana de cada tamaño, el aviso cuando no coincide con el framework y los pasos excedidos.
import { describe, expect, it } from 'vitest'
import type { TamanoPaso } from '../src/compartido/puente'
import { gastoDeLosTamanos, reservasDe } from '../src/main/core/tamanos'
import type { RenglonArranque } from '../src/main/infra/arranques'

const MIN = 60_000
const T0 = new Date(2026, 11, 5, 22, 0).getTime()

let n = 0
/** Un paso del avance solo que empezó `en` minutos después de T0, duró `dura` y gastó de `antes` a `despues`. */
function paso(
  tamano: TamanoPaso,
  antes: number,
  despues: number | null,
  extra: Partial<RenglonArranque> & { en?: number; dura?: number } = {},
): RenglonArranque {
  const { en = n++ * 60, dura = 10, ...resto } = extra
  const cuando = T0 + en * MIN
  return {
    cuando,
    momento: 'avance',
    resultado: 'arranco',
    proyecto: { ruta: 'C:/Alfa', nombre: 'Alfa', preguntas: [] },
    sinUsarIridium: 3600,
    paso: { frente: 'Galería', carpeta: 'galeria', texto: `Paso ${tamano} ${en}`, tamano, linea: 1 },
    uso: {
      antes: { periodo: antes, semana: 10 },
      despues: despues === null ? null : { periodo: despues, semana: 11 },
    },
    termino: cuando + dura * MIN,
    ausente: true,
    ausenteAlTerminar: true,
    ...resto,
  }
}

const del = (g: ReturnType<typeof gastoDeLosTamanos>, t: TamanoPaso) =>
  g.porTamano.find((p) => p.tamano === t)

describe('qué pasos sirven para medir', () => {
  it('sin pasos medidos no hay nada que decir', () => {
    const g = gastoDeLosTamanos([])
    expect(g.desde).toBeNull()
    expect(g.aviso).toBeNull()
    expect(g.porTamano.map((p) => p.veredicto)).toEqual(['pocos', 'pocos', 'pocos'])
  })

  it('cuenta lo que subió el período entre el principio y el fin', () => {
    const g = gastoDeLosTamanos([paso('chico', 10, 13)])
    expect(del(g, 'chico')).toMatchObject({ pasos: 1, mediana: 3, maximo: 3, veredicto: 'pocos' })
  })

  it('deja afuera los que no sirven: sin fin, sin uso, agotados, fallados, de Codex, con el usuario o con el período reiniciado', () => {
    const g = gastoDeLosTamanos([
      paso('mediano', 10, null),
      paso('mediano', 10, 15, { termino: undefined }),
      paso('mediano', 10, 15, { uso: undefined }),
      paso('mediano', 10, 15, { agotado: true }),
      paso('mediano', 10, 15, { resultado: 'fallo' }),
      paso('mediano', 10, 15, { ia: 'codex' }),
      paso('mediano', 10, 15, { ausente: false }),
      paso('mediano', 10, 15, { ausenteAlTerminar: false }),
      paso('mediano', 90, 3),
      paso('mediano', 10, 15, { paso: undefined }),
    ])
    expect(g.desde).toBeNull()
    expect(del(g, 'mediano')?.pasos).toBe(0)
  })

  it('los de antes, sin las marcas de si estaba el usuario, cuentan', () => {
    const g = gastoDeLosTamanos([paso('chico', 1, 2, { ausente: undefined, ausenteAlTerminar: undefined })])
    expect(del(g, 'chico')?.pasos).toBe(1)
  })

  it('dos pasos a la vez gastan del mismo período: no cuenta ninguno de los dos', () => {
    const g = gastoDeLosTamanos([
      paso('mediano', 10, 20, { en: 0, dura: 30 }),
      paso('chico', 12, 18, { en: 10, dura: 5 }),
      paso('chico', 20, 22, { en: 40, dura: 5 }),
    ])
    expect(del(g, 'mediano')?.pasos).toBe(0)
    expect(del(g, 'chico')?.pasos).toBe(1)
  })

  it('uno sin fin anotado pisa a los de la hora siguiente', () => {
    const g = gastoDeLosTamanos([
      paso('mediano', 10, null, { en: 0, termino: undefined }),
      paso('chico', 12, 14, { en: 30 }),
      paso('chico', 20, 22, { en: 70 }),
    ])
    expect(del(g, 'chico')?.pasos).toBe(1)
  })
})

describe('el aviso', () => {
  it('con los tamaños dentro de lo que dice el framework, no avisa', () => {
    const g = gastoDeLosTamanos([
      paso('chico', 0, 5),
      paso('chico', 0, 10),
      paso('chico', 0, 8),
      paso('mediano', 0, 30),
      paso('mediano', 0, 40),
      paso('mediano', 0, 35),
    ])
    expect(g.porTamano.map((p) => p.veredicto)).toEqual(['acorde', 'acorde', 'pocos'])
    expect(g.aviso).toBeNull()
  })

  it('con menos de tres pasos no opina, aunque gasten fuera de lo esperado', () => {
    const g = gastoDeLosTamanos([paso('grande', 0, 4), paso('grande', 0, 5)])
    expect(del(g, 'grande')?.veredicto).toBe('pocos')
    expect(g.aviso).toBeNull()
  })

  it('un mediano y un grande que gastan como uno chico', () => {
    const g = gastoDeLosTamanos([
      paso('mediano', 0, 3),
      paso('mediano', 0, 4),
      paso('mediano', 0, 2),
      paso('grande', 0, 7),
      paso('grande', 0, 9),
      paso('grande', 0, 5),
    ])
    expect(del(g, 'mediano')).toMatchObject({ mediana: 3, veredicto: 'menos' })
    expect(del(g, 'grande')).toMatchObject({ mediana: 7, veredicto: 'menos' })
    expect(g.aviso).toBe(
      'Los tamaños no coinciden con lo gastado: los medianos gastan 3 % del período, como uno chico (se esperaba de 25 a 50 %); los grandes gastan 7 % del período, como uno chico (se esperaba más de 50 %).',
    )
  })

  it('un chico que gasta como uno mediano, y los pasos que se pasan de su tamaño', () => {
    const g = gastoDeLosTamanos([paso('chico', 0, 30), paso('chico', 0, 28), paso('chico', 0, 40)])
    expect(del(g, 'chico')).toMatchObject({ mediana: 30, maximo: 40, veredicto: 'mas' })
    expect(g.aviso).toContain(
      'los chicos gastan 30 % del período, como uno mediano (se esperaba menos de 25 %)',
    )
    expect(g.excedidos.map((e) => e.gasto)).toEqual([40, 28, 30])
  })

  it('un mediano que se come el período, con los demás bien: avisa del paso', () => {
    const g = gastoDeLosTamanos([paso('mediano', 0, 30), paso('mediano', 0, 35), paso('mediano', 0, 95)])
    expect(del(g, 'mediano')?.veredicto).toBe('acorde')
    expect(g.excedidos).toHaveLength(1)
    expect(g.excedidos[0]).toMatchObject({ tamano: 'mediano', gasto: 95 })
    expect(g.aviso).toBe('Un paso gastó más de lo que permite su tamaño.')
  })

  it('la mediana con un número par de pasos es el promedio de los dos del medio', () => {
    const g = gastoDeLosTamanos([
      paso('chico', 0, 1),
      paso('chico', 0, 2),
      paso('chico', 0, 3),
      paso('chico', 0, 6),
    ])
    expect(del(g, 'chico')?.mediana).toBe(2.5)
  })
})

// T-212, D-299: lo que el avance solo pide libre para empezar cada tamaño.
describe('lo que pide libre cada tamaño', () => {
  it('sin medidas, los números de siempre', () => {
    const g = gastoDeLosTamanos([paso('chico', 0, 3), paso('chico', 0, 4)])
    expect(reservasDe(g)).toEqual({ chico: 10, mediano: 40, grande: 70 })
    expect(g.porTamano.map((p) => p.medida)).toEqual([false, false, false])
  })

  it('con 3 pasos medidos, el doble del máximo; nunca menos de 10', () => {
    const g = gastoDeLosTamanos([
      paso('chico', 0, 1),
      paso('chico', 0, 2),
      paso('chico', 0, 4),
      paso('mediano', 0, 3),
      paso('mediano', 0, 7.5),
      paso('mediano', 0, 6),
    ])
    expect(reservasDe(g)).toEqual({ chico: 10, mediano: 15, grande: 70 })
    expect(del(g, 'mediano')).toMatchObject({ reserva: 15, medida: true })
    expect(del(g, 'grande')).toMatchObject({ reserva: 70, medida: false })
  })

  it('un tamaño medido no pide menos que uno más chico medido, ni más de 90', () => {
    const g = gastoDeLosTamanos([
      paso('chico', 0, 9),
      paso('chico', 0, 12),
      paso('chico', 0, 3),
      paso('mediano', 0, 4),
      paso('mediano', 0, 5),
      paso('mediano', 0, 6),
      paso('grande', 0, 60),
      paso('grande', 0, 30),
      paso('grande', 0, 40),
    ])
    expect(reservasDe(g)).toEqual({ chico: 24, mediano: 24, grande: 90 })
  })
})
