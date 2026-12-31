// T-358: la noche avanza en todos los proyectos. Los encargos no cuentan como una IA tuya, la espera por una versión nueva
// tiene límite y se dice por qué no toma nada.
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { UsoSuscripcion } from '../src/compartido/puente'
import { AvanceSolo, type DependenciasAvance } from '../src/main/app/avance'
import { AJUSTE_AVANCE_INICIAL, esperarVersion, type PasoSolo } from '../src/main/core/avance'
import { ArchivoArranques } from '../src/main/infra/arranques'
import { textoDeAntes, textoDelAvance } from '../src/renderer/secciones/proyectos/avance-textos'

const MIN = 60_000
const HORA = 60 * MIN
const A_LAS_23 = new Date(2026, 11, 25, 23, 0).getTime()
const ALFA = 'C:\\P\\Alfa'
const COPIA = 'C:\\copias\\Beta-clima'

let dir = ''
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 't358-'))
})
afterEach(() => rm(dir, { recursive: true, force: true }))

const paso = (n: number): PasoSolo => ({
  ruta: ALFA,
  proyecto: 'Alfa',
  frente: 'Galería',
  carpeta: 'galeria',
  texto: `Paso ${n}`,
  tamano: 'chico',
  linea: n,
  enCurso: true,
  actualizado: null,
})

function armar(cambio: Partial<DependenciasAvance> = {}) {
  let ahora = A_LAS_23
  let sinUsar = 60 * 60
  const trabajando = new Set<string>()
  const tomados: string[] = []
  const registro: string[] = []
  const uso = {
    cincoHoras: { usado: 10, libera: A_LAS_23 + 100 * HORA, agotada: false },
    semana: { usado: 10, libera: null, agotada: false },
  } as unknown as UsoSuscripcion
  const a = new AvanceSolo({
    ajuste: async () => ({ ...AJUSTE_AVANCE_INICIAL, prendido: true, soloSinUsar: true, aLaVez: 1 }),
    apagados: async () => ({ proyectos: [], frentes: [] }),
    usoActual: () => uso,
    leerUso: async () => uso,
    bandeja: async () => [],
    pasos: async () => [1, 2, 3, 4].map(paso),
    enMarcha: () => [...trabajando],
    sesionLista: async () => true,
    arrancar: async (ruta, _marca, texto) => {
      tomados.push(texto ?? '')
      trabajando.add(ruta)
    },
    archivo: new ArchivoArranques(join(dir, 'arranques.json')),
    segundosSinUsar: () => sinUsar,
    ahora: () => ahora,
    registrar: (t) => registro.push(t),
    ...cambio,
  })
  return {
    a,
    trabajando,
    tomados,
    registro,
    pasar: (ms: number) => {
      ahora += ms
    },
    usar: (s: number) => {
      sinUsar = s
    },
  }
}

describe('los encargos y el avance solo', () => {
  it('un proyecto por encargos trabajando no frena a los demás; una IA tuya, sí, y se dice cuál', async () => {
    const e = armar({ porEncargos: async () => (r) => r === COPIA })
    e.trabajando.add(COPIA)
    await e.a.mirar()
    expect(e.tomados).toHaveLength(1)

    const tuya = armar({ porEncargos: async () => (r) => r === COPIA })
    tuya.trabajando.add(COPIA)
    tuya.trabajando.add('C:\\P\\Gamma')
    await tuya.a.mirar()
    expect(tuya.tomados).toEqual([])
    expect(tuya.a.estado().freno).toEqual({ motivo: 'tuyas', proyectos: ['Gamma'] })
  })
})

describe('la espera por una versión nueva', () => {
  it('el reloj corre sin pasos suyos trabajando; vencido, sigue dos horas y vuelve a esperar', () => {
    const v = (antes: Parameters<typeof esperarVersion>[0], min: number, enCursoSuyos = 0) =>
      esperarVersion(antes, { enCamino: true, enCursoSuyos, ahora: min * MIN })
    expect(v(null, 0)).toEqual({ espera: 0 })
    // Un paso largo todavía trabaja: el límite empieza cuando termina.
    expect(v({ espera: 0 }, 50, 1)).toEqual({ espera: 50 * MIN })
    expect(v({ espera: 50 * MIN }, 79)).toEqual({ espera: 50 * MIN })
    const sigue = v({ espera: 50 * MIN }, 80)
    expect(sigue).toEqual({ sigueHasta: 200 * MIN })
    expect(v(sigue, 199, 1)).toBe(sigue)
    expect(v(sigue, 200)).toEqual({ espera: 200 * MIN })
    expect(esperarVersion(sigue, { enCamino: false, enCursoSuyos: 0, ahora: 0 })).toBeNull()
  })

  it('con encargos toda la noche, espera media hora y después toma', async () => {
    const e = armar({ esperaActualizar: () => true, porEncargos: async () => () => true })
    e.trabajando.add(COPIA)
    await e.a.mirar()
    expect(e.tomados).toEqual([])
    expect(textoDelAvance(e.a.estado())).toBe(
      'Ahora no toma nada: le deja lugar a una versión nueva de Iridium; si no entra, sigue a las 23:30.',
    )
    e.pasar(29 * MIN)
    await e.a.mirar()
    expect(e.tomados).toEqual([])
    e.pasar(MIN)
    await e.a.mirar()
    expect(e.tomados).toHaveLength(1)
    expect(e.a.estado().freno).toBeNull()
    expect(e.registro).toContain(
      'Avance solo: la versión nueva de Iridium no pudo entrar en media hora; sigue sin ella',
    )
  })
})

describe('la versión ya esperó su plazo (T-430)', () => {
  it('el enjambre no toma nada pero no termina: sigue cuando entra o se suelta', async () => {
    let porEntrar = true
    const e = armar({ porEntrar: () => porEntrar })
    await e.a.enjambre(true)
    await e.a.mirar()
    expect(e.tomados).toEqual([])
    expect(e.a.estadoEnjambre()).toMatchObject({ activo: true, freno: 'actualizar' })
    porEntrar = false
    await e.a.mirar()
    expect(e.tomados.length).toBeGreaterThan(0)
  })

  it('el avance de siempre no la da por perdida a la media hora', async () => {
    const e = armar({ esperaActualizar: () => true, porEntrar: () => true })
    await e.a.mirar()
    e.pasar(35 * MIN)
    await e.a.mirar()
    expect(e.tomados).toEqual([])
    expect(textoDelAvance(e.a.estado())).toBe(
      'Ahora no toma nada: le deja lugar a una versión nueva de Iridium.',
    )
  })
})

describe('por qué no toma nada', () => {
  it('al volver, sigue diciendo lo que lo frenó mientras no estabas', async () => {
    const e = armar()
    e.trabajando.add('C:\\P\\Gamma')
    await e.a.mirar()
    e.pasar(7 * HORA)
    await e.a.mirar()
    e.usar(5)
    await e.a.mirar()
    expect(textoDelAvance(e.a.estado())).toBe('Ahora no toma nada: estás usando Iridium.')
    expect(textoDeAntes(e.a.estado())).toBe(
      'De 23:00 a 06:00 no tomó nada: trabaja una IA tuya (Gamma) y elegiste «Solo cuando no uso Iridium».',
    )
  })

  it('una noche sin nada para tomar también se dice, y un rato más corto no la tapa', async () => {
    const e = armar({ pasos: async () => [] })
    await e.a.mirar()
    e.pasar(5 * HORA)
    e.trabajando.add('C:\\P\\Gamma')
    await e.a.mirar()
    e.pasar(HORA)
    e.usar(5)
    await e.a.mirar()
    expect(textoDeAntes(e.a.estado())).toBe(
      'De 23:00 a 04:00 no tomó nada: no hay nada que pueda ir solo en tus proyectos.',
    )
  })

  it('sin nada para tomar lo dice, sin contar lo que apagaste', async () => {
    const vacio = armar({ pasos: async () => [] })
    await vacio.a.mirar()
    expect(vacio.a.estado().freno).toEqual({ motivo: 'nada' })
    const apagado = armar({ apagados: async () => ({ proyectos: [ALFA], frentes: [] }) })
    await apagado.a.mirar()
    expect(apagado.a.estado().freno).toEqual({ motivo: 'nada' })
  })

  it('lo que no entra en el uso dice cuánto pide, y lo que ya se tomó, que espera', async () => {
    const e = armar({ pasos: async () => [{ ...paso(1), tamano: 'grande' }] })
    e.a.sinUso('C:\\P\\Otro', A_LAS_23 + HORA)
    await e.a.mirar()
    expect(textoDelAvance(e.a.estado())).toContain('no queda uso libre; vuelve a las')
  })
})
