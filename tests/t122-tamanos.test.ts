// T-122 (frente Frentes): los tamaños contra lo gastado. Con renglones de `arranques.json` armados a mano: qué pasos
// sirven para medir, la mediana de cada tamaño, el aviso cuando no coincide con el framework y los pasos excedidos.
import { describe, expect, it } from 'vitest'
import type { TamanoPaso } from '../src/compartido/puente'
import {
  gastoDeLosTamanos,
  MEDIDAS_POR_TAMANO,
  nombreDelPlan,
  planDeClaude,
  planDeCodex,
  planParaMedir,
  recordarMedidas,
  reservasDe,
} from '../src/main/core/tamanos'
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

  it('dos pasos a la vez se reparten lo que subió el período, según cuánto duró cada uno (D-328)', () => {
    const g = gastoDeLosTamanos([
      paso('mediano', 10, 20, { en: 0, dura: 30 }),
      paso('chico', 12, 18, { en: 10, dura: 10 }),
      paso('chico', 20, 22, { en: 40, dura: 5 }),
    ])
    // Del 10 al 20 entre los dos: el mediano duró 30 de 40 minutos, 7,5; el chico, 2,5.
    expect(del(g, 'mediano')).toMatchObject({ pasos: 1, maximo: 7.5 })
    expect(del(g, 'chico')).toMatchObject({ pasos: 2, maximo: 2.5 })
  })

  it('una cadena (A con B, B con C) es un solo grupo: lo del primero al último', () => {
    const g = gastoDeLosTamanos([
      paso('chico', 0, 4, { en: 0, dura: 10 }),
      paso('chico', 3, 9, { en: 5, dura: 10 }),
      paso('chico', 8, 12, { en: 12, dura: 10 }),
    ])
    // Del 0 al 12, tres pasos de 10 minutos: 4 cada uno.
    expect(del(g, 'chico')).toMatchObject({ pasos: 3, mediana: 4, maximo: 4 })
  })

  it('si uno del grupo no sirve, no cuenta ninguno: con el usuario, sin terminar o con el período reiniciado', () => {
    const conUsuario = gastoDeLosTamanos([
      paso('mediano', 10, 20, { en: 0, dura: 30 }),
      paso('chico', 12, 18, { en: 10, dura: 5, ausente: false }),
    ])
    expect(del(conUsuario, 'mediano')?.pasos).toBe(0)
    const sinFin = gastoDeLosTamanos([
      paso('mediano', 10, null, { en: 0, termino: undefined }),
      paso('chico', 12, 14, { en: 30 }),
      paso('chico', 20, 22, { en: 70 }),
    ])
    expect(del(sinFin, 'chico')?.pasos).toBe(1)
    const reinicio = gastoDeLosTamanos([
      paso('mediano', 80, 3, { en: 0, dura: 30 }),
      paso('chico', 85, 90, { en: 5, dura: 10 }),
    ])
    expect(del(reinicio, 'chico')?.pasos).toBe(0)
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

  it('con un solo paso no opina, aunque gaste fuera de lo esperado', () => {
    const g = gastoDeLosTamanos([paso('grande', 0, 4)])
    expect(del(g, 'grande')?.veredicto).toBe('pocos')
    expect(g.aviso).toBeNull()
  })

  it('un mediano y un grande que gastan como uno chico: no avisa (T-286; lo que piden libre ya sale de lo medido)', () => {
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
    expect(g.aviso).toBeNull()
  })

  it('con Max 5x, lo esperado es la quinta parte: lo medido con el plan de 100 USD no avisa (T-286)', () => {
    const max5 = (t: TamanoPaso, d: number) => paso(t, 0, d, { plan: 'max-5x' })
    const g = gastoDeLosTamanos(
      [max5('mediano', 4), max5('mediano', 5), max5('mediano', 4.6), max5('grande', 8), max5('grande', 7.5)],
      { plan: 'max-5x', medidas: [] },
    )
    expect(del(g, 'mediano')?.mediana).toBe(4.6)
    expect(g.aviso).toBeNull()
    expect(g.excedidos).toEqual([])
  })

  it('con Max 5x, un chico que gasta 8 % se pasa de su tamaño (con Pro no)', () => {
    const max5 = (d: number) => paso('chico', 0, d, { plan: 'max-5x' })
    const g = gastoDeLosTamanos([max5(8), max5(9), max5(7)], { plan: 'max-5x', medidas: [] })
    expect(g.aviso).toBe(
      'Los tamaños no coinciden con lo gastado: los chicos gastan 8 % del período, como uno mediano (se esperaba menos de 5 %).',
    )
    const pro = (d: number) => paso('chico', 0, d, { plan: 'pro' })
    expect(gastoDeLosTamanos([pro(8), pro(9), pro(7)], { plan: 'pro', medidas: [] }).aviso).toBeNull()
  })

  it('con Max 20x, la vigésima parte', () => {
    const max20 = (d: number) => paso('chico', 0, d, { plan: 'max-20x' })
    const g = gastoDeLosTamanos([max20(2), max20(2), max20(2)], { plan: 'max-20x', medidas: [] })
    expect(g.aviso).toContain('como uno mediano (se esperaba menos de 1.3 %)')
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
    const g = gastoDeLosTamanos([paso('chico', 0, 3), paso('mediano', 0, 4)])
    expect(reservasDe(g)).toEqual({ chico: 10, mediano: 40, grande: 70 })
    expect(g.porTamano.map((p) => p.medida)).toEqual([false, false, false])
  })

  it('con 2 pasos medidos ya vale lo medido (D-328)', () => {
    const g = gastoDeLosTamanos([paso('mediano', 0, 9), paso('mediano', 0, 13), paso('grande', 0, 13)])
    expect(reservasDe(g)).toEqual({ chico: 10, mediano: 26, grande: 70 })
    expect(del(g, 'mediano')).toMatchObject({ reserva: 26, medida: true })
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

// T-213: lo medido se guarda por plan de Claude; al cambiar de plan usa lo de ese plan sin olvidar el otro.
describe('lo medido por plan de Claude', () => {
  const pro = (t: TamanoPaso, a: number, d: number) => paso(t, a, d, { plan: 'pro' })
  const max = (t: TamanoPaso, a: number, d: number) => paso(t, a, d, { plan: 'max' })

  it('el plan sale de lo que dice Claude Code de la cuenta', () => {
    expect(planDeClaude('max')).toBe('max')
    expect(planDeClaude('Claude Pro')).toBe('pro')
    expect(planDeClaude(' MAX ')).toBe('max')
    expect(planDeClaude(null)).toBeNull()
    expect(planDeClaude('')).toBeNull()
  })

  it('con el plan de hoy, solo cuentan los pasos de ese plan', () => {
    const momentos = [
      pro('mediano', 0, 20),
      pro('mediano', 0, 18),
      pro('mediano', 0, 22),
      max('mediano', 0, 4),
    ]
    const g = gastoDeLosTamanos(momentos, { plan: 'max', medidas: [] })
    expect(del(g, 'mediano')).toMatchObject({ pasos: 1, medida: false, reserva: 40 })
    expect(g.plan).toBe('max')
    const p = gastoDeLosTamanos(momentos, { plan: 'pro', medidas: [] })
    expect(del(p, 'mediano')).toMatchObject({ pasos: 3, medida: true, reserva: 44 })
  })

  it('los pasos de antes, sin plan, no cuentan para un plan conocido; con el plan desconocido, sí', () => {
    const momentos = [paso('chico', 0, 3), paso('chico', 0, 4), paso('chico', 0, 6)]
    expect(del(gastoDeLosTamanos(momentos, { plan: 'max', medidas: [] }), 'chico')?.pasos).toBe(0)
    expect(del(gastoDeLosTamanos(momentos, { plan: null, medidas: [] }), 'chico')).toMatchObject({
      pasos: 3,
      reserva: 12,
      medida: true,
    })
  })

  it('recuerda lo medido de cada plan más allá de los 7 días y vuelve a usarlo al volver al plan', () => {
    // Un mes con Pro: medianos de hasta 20 %. Esos pasos ya salieron de `momentos` (7 días), pero quedan recordados.
    const conPro = [pro('mediano', 0, 15), pro('mediano', 0, 20), pro('mediano', 0, 12)]
    const recordadas = recordarMedidas([], conPro)
    expect(recordadas).toHaveLength(3)
    // Después, una semana con Max: medianos de 4 %.
    const conMax = [max('mediano', 0, 3), max('mediano', 0, 4), max('mediano', 0, 2)]
    const todas = recordarMedidas(recordadas, conMax)
    expect(todas).toHaveLength(6)
    // Con Max, pide 10 % (el doble de 4, con el mínimo); con Pro de vuelta y sin pasos nuevos, lo recordado: 40 %.
    expect(reservasDe(gastoDeLosTamanos(conMax, { plan: 'max', medidas: todas })).mediano).toBe(10)
    const deVuelta = gastoDeLosTamanos([], { plan: 'pro', medidas: todas })
    expect(del(deVuelta, 'mediano')).toMatchObject({ pasos: 3, maximo: 20, reserva: 40, medida: true })
  })

  it('no recuerda dos veces el mismo paso, ni los que no sirven, ni los que no dicen plan', () => {
    const uno = pro('chico', 0, 2)
    const m = recordarMedidas(
      [],
      [uno, paso('chico', 0, 3), pro('chico', 0, 1)].concat([{ ...pro('chico', 0, 5), agotado: true }]),
    )
    expect(m).toHaveLength(2)
    expect(recordarMedidas(m, [uno])).toBe(m)
  })

  it(`guarda los ${MEDIDAS_POR_TAMANO} más nuevos de cada plan y tamaño`, () => {
    const muchos = Array.from({ length: 14 }, (_, i) => pro('chico', 0, i + 1))
    const m = recordarMedidas([], [...muchos, max('chico', 0, 1)])
    expect(m.filter((x) => x.plan === 'pro')).toHaveLength(MEDIDAS_POR_TAMANO)
    expect(m.filter((x) => x.plan === 'pro').map((x) => x.gasto)).toEqual([5, 6, 7, 8, 9, 10, 11, 12, 13, 14])
    expect(m.filter((x) => x.plan === 'max')).toHaveLength(1)
    // Lo recordado y lo de los 7 días juntos: los 10 más nuevos, sin contar dos veces el mismo paso.
    const g = gastoDeLosTamanos(muchos, { plan: 'pro', medidas: m })
    expect(del(g, 'chico')).toMatchObject({ pasos: MEDIDAS_POR_TAMANO, maximo: 14 })
  })

  it('sin el plan de la cuenta, mide con el del último paso que lo anotó', () => {
    const momentos = [pro('chico', 0, 1), max('chico', 0, 1)]
    expect(planParaMedir(null, momentos, [])).toBe('max')
    expect(planParaMedir('pro', momentos, [])).toBe('pro')
    expect(planParaMedir(null, [], [])).toBeNull()
  })
})

// T-227: lo de Codex se mide aparte, en su ventana y con su plan («codex:plus»), sin mezclarse con lo de Claude.
describe('lo medido con Codex, aparte de lo de Claude', () => {
  const codex = (t: TamanoPaso, a: number, d: number, plan: string | null = 'codex:plus') =>
    paso(t, a, d, { ia: 'codex', ...(plan ? { plan } : {}) })
  const conCodex = (plan: string | null, medidas: Parameters<typeof recordarMedidas>[0] = []) => ({
    plan,
    medidas,
    ia: 'codex' as const,
  })

  it('el plan de Codex sale de su cuenta, con su prefijo', () => {
    expect(planDeCodex('plus')).toBe('codex:plus')
    expect(planDeCodex(' Pro ')).toBe('codex:pro')
    expect(planDeCodex(null)).toBeNull()
    expect(planDeCodex('')).toBeNull()
    expect(nombreDelPlan('codex:plus')).toBe('Plus')
    expect(nombreDelPlan('max')).toBe('Max')
  })

  it('cada IA mide solo lo suyo: lo de Codex no cuenta para Claude, ni al revés', () => {
    const momentos = [
      paso('mediano', 0, 4, { plan: 'max' }),
      paso('mediano', 0, 3, { plan: 'max' }),
      paso('mediano', 0, 5, { plan: 'max' }),
      codex('mediano', 0, 30),
      codex('mediano', 0, 20),
      codex('mediano', 0, 25),
    ]
    const claude = gastoDeLosTamanos(momentos, { plan: 'max', medidas: [] })
    expect(del(claude, 'mediano')).toMatchObject({ pasos: 3, maximo: 5, reserva: 10 })
    expect(claude.ia).toBeUndefined()
    const deCodex = gastoDeLosTamanos(momentos, conCodex('codex:plus'))
    expect(del(deCodex, 'mediano')).toMatchObject({ pasos: 3, maximo: 30, reserva: 60, medida: true })
    expect(deCodex).toMatchObject({ plan: 'codex:plus', ia: 'codex' })
    // Sin plan de Claude conocido, lo de Codex sigue sin contar para Claude.
    expect(del(gastoDeLosTamanos(momentos, { plan: null, medidas: [] }), 'mediano')?.pasos).toBe(0)
    expect(del(gastoDeLosTamanos(momentos), 'mediano')?.pasos).toBe(3)
  })

  it('un paso de Claude a la vez que uno de Codex no lo pisa: gastan de períodos distintos', () => {
    const momentos = [
      paso('chico', 0, 2, { en: 0, dura: 30 }),
      { ...codex('chico', 0, 6, null), cuando: T0 + 5 * MIN, termino: T0 + 20 * MIN },
    ]
    expect(del(gastoDeLosTamanos(momentos), 'chico')?.pasos).toBe(1)
    expect(del(gastoDeLosTamanos(momentos, conCodex(null)), 'chico')?.pasos).toBe(1)
    // Dos de Codex a la vez sí gastan del mismo: se reparten el 6 % según lo que duró cada uno (30 y 15 minutos).
    const dos = [
      { ...codex('chico', 0, 6), cuando: T0, termino: T0 + 30 * MIN },
      { ...codex('chico', 0, 6), cuando: T0 + 5 * MIN, termino: T0 + 20 * MIN },
    ]
    expect(del(gastoDeLosTamanos(dos, conCodex('codex:plus')), 'chico')).toMatchObject({
      pasos: 2,
      maximo: 4,
    })
  })

  it('recuerda lo de cada plan de Codex aparte y, sin el plan de la cuenta, usa el último de Codex', () => {
    const momentos = [
      codex('chico', 0, 8, 'codex:free'),
      codex('chico', 0, 2),
      codex('chico', 0, 3),
      codex('chico', 0, 1),
      paso('chico', 0, 1, { plan: 'max' }),
    ]
    const m = recordarMedidas([], momentos)
    expect(m.filter((x) => x.plan === 'codex:plus')).toHaveLength(3)
    expect(m.filter((x) => x.plan === 'codex:free')).toHaveLength(1)
    // El último anotado es de Claude: para Codex vale el último de Codex.
    expect(planParaMedir(null, momentos, m, 'codex')).toBe('codex:plus')
    expect(planParaMedir(null, momentos, m)).toBe('max')
    expect(planParaMedir('codex:free', momentos, m, 'codex')).toBe('codex:free')
    // Lo recordado de Plus vuelve a usarse sin los pasos de la semana; lo de Free no se mezcla.
    const g = gastoDeLosTamanos([], conCodex('codex:plus', m))
    expect(del(g, 'chico')).toMatchObject({ pasos: 3, maximo: 3, reserva: 10, medida: true })
  })
})
