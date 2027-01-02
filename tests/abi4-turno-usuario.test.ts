// «Quiero probar» (T-472, AB-I4): las reglas de `modulos/abrir/turno-usuario.md`, una por fila de sus tablas, y quien las
// hace andar, con un reloj de mentira. Con la app abierta, `tests/e2e/abi4-quiero-probar.spec.ts`.
import { existsSync } from 'node:fs'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import {
  avanceDe,
  cuandoTeToca,
  cuantoFalta,
  type EnLaPc,
  faltaEnTexto,
  mientrasEsperas,
  quienesEsperan,
  type TurnoUsuarioVisto,
  textoDeLaPregunta,
  textoDelBoton,
} from '../src/compartido/turno-usuario'
import { type Armado, type BotonDeAviso, TurnoDelUsuario } from '../src/main/app/turno-usuario'
import { esperaDeMas } from '../src/main/core/director'
import {
  type Borrador,
  CORRIDA,
  type DatosEncargos,
  dejar,
  detenerCola,
  empezo,
  escribirEncargos,
  leerEncargos,
  type Paso,
  type Programa,
  pedir,
  programaLanzado,
  programaTermino,
  queToca,
  type Recurso,
  type Resultado,
  SIN_ENCARGOS,
  type Situacion,
} from '../src/main/core/encargos'
import {
  abrioAlgo,
  alAbrirElTurno,
  anotarArmado,
  despertoLaPc,
  ESPERA_AL_USUARIO,
  esperanLaPc,
  esperaSinElUsuario,
  loQueCorre,
  mirarElTurno,
  PLAZOS_DEL_TURNO,
  pedirLaPc,
  sigueProbando,
  soltarLaPc,
  sueleArmar,
  trabaPorElUsuario,
  verElTurno,
} from '../src/main/core/turno-usuario'

const ALFA = 'C:\\proyectos\\Alfa'
const BETA = 'C:\\proyectos\\Beta'
const MIN = 60_000
const HOY = new Date(2027, 0, 5, 20, 0).getTime()

const borrador = (frente: string, proyecto = ALFA): Borrador => ({
  proyecto,
  frente,
  titulo: `Lo de ${frente}`,
  lograr: 'Que ande',
  sabe: '',
  comprobar: 'Abrirlo',
  noTocar: '',
  cambia: [`src/${frente}`],
  trae: [],
  entrega: [],
  motor: false,
  tamano: 'chico',
  despuesDe: [],
})
const situacion = (mas: Partial<Situacion> = {}): Situacion => ({
  aLaVez: 6,
  otrosTrabajando: 0,
  hayUso: true,
  respondiendo: new Set(),
  chatRespondiendo: [],
  ocupadas: [],
  copiasAjenas: [],
  motoresAjenos: [],
  dandose: [],
  trabados: new Map(),
  ahora: HOY,
  ...mas,
})
function bien(r: Resultado): DatosEncargos {
  if (!r.ok) throw new Error(r.falta.join(' · '))
  return r.datos
}
const de = (d: DatosEncargos, id: string) => {
  const e = d.encargos.find((x) => x.id === id)
  if (!e) throw new Error(`no está ${id}`)
  return e
}
/** E-1 y E-3 en Alfa, E-2 y E-4 en Beta, todos con su IA. */
const cuatro = () => {
  let d = [borrador('a'), borrador('b', BETA), borrador('c'), borrador('d', BETA)].reduce(
    (n, b) => bien(dejar(n, b, HOY - 60 * MIN)),
    SIN_ENCARGOS,
  )
  for (const id of ['E-1', 'E-2', 'E-3', 'E-4'])
    d = empezo(d, id, { copia: `D:\\${id}`, chat: id }, HOY - 50 * MIN)
  return d
}
const pide = (d: DatosEncargos, id: string, turnos: Recurso[], cuando = HOY, orden?: string, sola = false) =>
  bien(pedir(d, { proyecto: de(d, id).proyecto, encargo: id }, turnos, cuando, orden, undefined, sola))
const programa = (id: string, pid: number, mas: Partial<Programa> = {}): Programa => ({
  pid,
  nacio: HOY,
  hijos: [],
  orden: `${id}.bat`,
  carpeta: `D:\\${id}`,
  proyecto: id === 'E-1' || id === 'E-3' ? ALFA : BETA,
  encargo: id,
  turno: 'pruebas',
  salida: 'x.log',
  ...mas,
})
/** Una corrida de antes: de ahí sale cuánto suele tardar. */
const antes = (id: string, minutos: number, mas: Partial<Programa> = {}): Programa =>
  programa(id, 9000 + minutos, {
    nacio: HOY - 900 * MIN,
    ordenTermino: HOY - 900 * MIN + minutos * MIN,
    termino: HOY - 900 * MIN + minutos * MIN,
    codigo: 0,
    ...mas,
  })
const con = (d: DatosEncargos, ...p: Programa[]): DatosEncargos => ({
  ...d,
  programas: [...d.programas, ...p],
})
const lanza = (pasos: Paso[]) => pasos.flatMap((p) => (p.que === 'lanzar' ? [p.quien.encargo] : []))
const da = (pasos: Paso[]) => pasos.flatMap((p) => (p.que === 'dar' ? [p.quien.encargo] : []))
const quien = (d: DatosEncargos, id: string) => ({ proyecto: de(d, id).proyecto, encargo: id })
const traba = (d: DatosEncargos, id: string, ahora = HOY, armados: EnLaPc[] = []) => {
  const p = de(d, id).pide
  return p ? trabaPorElUsuario(d, quien(d, id), p, armados, ahora) : null
}
const mira = (d: DatosEncargos, ahora: number, sinTocar = 0) =>
  mirarElTurno(d, {
    corre: loQueCorre(d, [], ahora).length > 0,
    espera: esperanLaPc(d).encargos > 0,
    sinTocar,
    ahora,
  })
/** La PC del usuario desde `HOY`, con E-1 en la fila. */
const tuya = (espera = true) => {
  const d = espera ? pide(cuatro(), 'E-1', ['pruebas'], HOY - MIN, 'E-1.bat') : cuatro()
  return mira(pedirLaPc(d, HOY), HOY).datos
}
const corre = (mas: Partial<EnLaPc> = {}): EnLaPc => ({
  que: 'Lo de a',
  de: 'Alfa',
  clase: 'pruebas',
  desde: HOY,
  ...mas,
})

describe('pedirla', () => {
  it('libre, es tuya en el momento', () => {
    const r = mira(pedirLaPc(cuatro(), HOY), HOY)
    expect(r.paso).toBe('te-toca')
    expect(r.datos.usuario).toMatchObject({ toma: 'pc', dio: HOY })
    expect(r.datos.usuario?.pide).toBeUndefined()
  })

  it('ocupada en dos proyectos: lo que corre termina, no empieza nada más en ninguno, y recién ahí te toca', () => {
    let d = programaLanzado(pide(cuatro(), 'E-1', ['pruebas'], HOY, 'E-1.bat'), programa('E-1', 1), HOY)
    d = programaLanzado(pide(d, 'E-2', ['pruebas'], HOY, 'E-2.bat'), programa('E-2', 2), HOY)
    d = pide(pide(d, 'E-3', ['pruebas'], HOY + 1, 'E-3.bat'), 'E-4', ['motor'], HOY + 2, 'E-4.bat')
    d = pedirLaPc(d, HOY + 3)
    expect(lanza(queToca(d, situacion({ ahora: HOY + 4 })))).toEqual([])
    expect(mira(d, HOY + 4).paso).toBeNull()
    d = programaTermino(d, { pid: 1, nacio: HOY }, 0, true, HOY + MIN)
    expect(lanza(queToca(d, situacion({ ahora: HOY + MIN })))).toEqual([])
    expect(mira(d, HOY + MIN).paso).toBeNull()
    d = programaTermino(d, { pid: 2, nacio: HOY }, 0, true, HOY + 2 * MIN)
    expect(mira(d, HOY + 2 * MIN).paso).toBe('te-toca')
  })

  it('pedirla otra vez no cambia nada', () => {
    const d = pedirLaPc(cuatro(), HOY)
    expect(pedirLaPc(d, HOY + MIN)).toBe(d)
  })

  it('tampoco entran unas pruebas cortas ni lo que pide el chat de un proyecto', () => {
    let d = con(cuatro(), antes('E-3', 1))
    d = pide(d, 'E-3', ['pruebas'], HOY, 'E-3.bat')
    d = bien(pedir(d, { proyecto: BETA, encargo: CORRIDA }, ['pruebas'], HOY, 'x.bat'))
    expect(lanza(queToca(d, situacion()))).toContain('E-3')
    d = mira(pedirLaPc(d, HOY), HOY).datos
    expect(queToca(d, situacion()).filter((p) => p.que === 'lanzar' || p.que === 'dar')).toEqual([])
  })

  it('la carpeta sola se sigue dando; con una orden pesada, espera', () => {
    let d = pide(tuya(false), 'E-1', ['carpeta'])
    expect(traba(d, 'E-1')).toBeNull()
    expect(da(queToca(d, situacion()))).toEqual(['E-1'])
    d = pide(tuya(false), 'E-1', ['carpeta', 'pruebas'], HOY, 'E-1.bat')
    expect(traba(d, 'E-1')).toBe(ESPERA_AL_USUARIO)
    expect(da(queToca(d, situacion()))).toEqual([])
  })

  it('al soltarla, la fila sigue en el orden que tenía', () => {
    let d = cuatro()
    for (const [i, id] of ['E-3', 'E-1'].entries()) d = pide(d, id, ['motor'], HOY + i, `${id}.bat`)
    const sinPedirla = lanza(queToca(d, situacion()))
    expect(sinPedirla).toEqual(['E-3'])
    d = mira(pedirLaPc(d, HOY + 5), HOY + 5).datos
    expect(lanza(queToca(d, situacion({ ahora: HOY + MIN })))).toEqual([])
    expect(lanza(queToca(soltarLaPc(d, HOY + MIN), situacion({ ahora: HOY + MIN })))).toEqual(sinPedirla)
  })

  it('con la cola detenida anda igual, y al soltarla la cola sigue detenida', () => {
    let d = bien(detenerCola(cuatro(), ALFA, [], 'un rato', HOY))
    const quieta = JSON.stringify(d.detenidas)
    d = mira(pedirLaPc(d, HOY), HOY).datos
    expect(d.usuario?.toma).toBe('pc')
    expect(JSON.stringify(soltarLaPc(d, HOY + MIN).detenidas)).toBe(quieta)
  })

  it('va antes que una medida que esperaba, y la medida conserva su lugar', () => {
    let d = pide(cuatro(), 'E-1', ['pruebas'], HOY - MIN, 'E-1.bat', true)
    expect(lanza(queToca(d, situacion()))).toEqual(['E-1'])
    d = mira(pedirLaPc(d, HOY), HOY).datos
    expect(lanza(queToca(d, situacion()))).toEqual([])
    expect(de(d, 'E-1').pide?.desde).toBe(HOY - MIN)
    expect(lanza(queToca(soltarLaPc(d, HOY + MIN), situacion({ ahora: HOY + MIN })))).toEqual(['E-1'])
  })
})

describe('si a lo que corre le falta más de media hora', () => {
  const larga = (faltan: number) => {
    const d = con(
      cuatro(),
      antes('E-1', faltan),
      antes('E-2', 10),
      antes('E-3', 50),
      programa('E-1', 1, { nacio: HOY }),
    )
    return pedirLaPc(d, HOY)
  }
  it('entra solo lo que por sus corridas anteriores termina antes', () => {
    expect(traba(pide(larga(45), 'E-2', ['pruebas'], HOY, 'E-2.bat'), 'E-2')).toBeNull()
    expect(traba(pide(larga(45), 'E-3', ['pruebas'], HOY, 'E-3.bat'), 'E-3')).toBe(ESPERA_AL_USUARIO)
    expect(traba(pide(larga(45), 'E-4', ['pruebas'], HOY, 'nunca.bat'), 'E-4')).toBe(ESPERA_AL_USUARIO)
  })
  it('con media hora justa, o sin saber cuánto falta, no entra nada', () => {
    expect(traba(pide(larga(30), 'E-2', ['pruebas'], HOY, 'E-2.bat'), 'E-2')).toBe(ESPERA_AL_USUARIO)
    const d = pedirLaPc(con(cuatro(), antes('E-2', 10), programa('E-1', 1)), HOY)
    expect(traba(pide(d, 'E-2', ['pruebas'], HOY, 'E-2.bat'), 'E-2')).toBe(ESPERA_AL_USUARIO)
  })
  it('lo que entró no corre tu turno: termina antes que lo que ya corría', () => {
    const d = con(larga(45), programa('E-2', 2))
    expect(cuandoTeToca(verElTurno(d, [], esperanLaPc(d), HOY), HOY)).toBe('Te toca en unos 45 min')
  })
})

describe('cómo se suelta', () => {
  it('a los 10 minutos sin abrir nada pregunta, y no antes', () => {
    expect(mira(tuya(), HOY + 10 * MIN - 1).paso).toBeNull()
    const r = mira(tuya(), HOY + 10 * MIN)
    expect(r.paso).toBe('pregunta')
    expect(r.datos.usuario?.pregunto).toEqual({ cuando: HOY + 10 * MIN, por: 'sin-abrir' })
  })
  it('con algo abierto, pregunta cuando nadie toca la PC hace 15 minutos', () => {
    const d = abrioAlgo(tuya(), HOY + MIN)
    expect(mira(d, HOY + 40 * MIN, 14 * MIN).paso).toBeNull()
    expect(mira(d, HOY + 40 * MIN, 15 * MIN).datos.usuario?.pregunto?.por).toBe('sin-tocar')
    // Recién abierto no: el rato sin tocar era de antes.
    expect(mira(d, HOY + 5 * MIN, 20 * MIN).paso).toBeNull()
  })
  it('sin nadie en la fila no pregunta nunca', () => {
    expect(mira(tuya(false), HOY + 300 * MIN, 300 * MIN).paso).toBeNull()
  })
  it('sin contestar en 10 minutos se suelta', () => {
    const d = mira(tuya(), HOY + 10 * MIN).datos
    expect(mira(d, HOY + 20 * MIN - 1).paso).toBeNull()
    const r = mira(d, HOY + 20 * MIN)
    expect(r.paso).toBe('se-solto')
    expect(r.datos.usuario).toBeUndefined()
  })
  it('Sigo probando: no vuelve a preguntar en 30 minutos', () => {
    const d = sigueProbando(mira(tuya(), HOY + 10 * MIN).datos, HOY + 12 * MIN, PLAZOS_DEL_TURNO)
    expect(d.usuario?.pregunto).toBeUndefined()
    expect(mira(d, HOY + 42 * MIN - 1).paso).toBeNull()
    expect(mira(d, HOY + 42 * MIN).paso).toBe('pregunta')
  })
  it('abrir algo también contesta', () => {
    expect(abrioAlgo(mira(tuya(), HOY + 10 * MIN).datos, HOY + 11 * MIN).usuario?.pregunto).toBeUndefined()
  })
  it('si quien esperaba se fue, la pregunta se retira', () => {
    const d = mira(tuya(), HOY + 10 * MIN).datos
    const e = d.encargos.map((x) => ({ ...x }))
    for (const x of e) delete x.pide
    const r = mira({ ...d, encargos: e }, HOY + 30 * MIN)
    expect(r.datos.usuario).toMatchObject({ toma: 'pc' })
    expect(r.datos.usuario?.pregunto).toBeUndefined()
  })
  it('un encargo de una cola detenida no cuenta como alguien que espera', () => {
    const d = bien(detenerCola(tuya(), ALFA, [], 'un rato', HOY))
    expect(esperanLaPc(d)).toEqual({ encargos: 0, otros: 0 })
  })
})

describe('cerrar Iridium, apagar y dormir', () => {
  it('con el turno tomado, sigue', () => {
    const d = leerEncargos(escribirEncargos(tuya()))
    const r = alAbrirElTurno(d, HOY + 500 * MIN, null)
    expect(r.paso).toBeNull()
    expect(r.datos.usuario).toMatchObject({ toma: 'pc', dio: HOY })
  })
  it('una pregunta a medias vuelve a contar', () => {
    const d = mira(tuya(), HOY + 10 * MIN).datos
    const r = alAbrirElTurno(d, HOY + 60 * MIN, null)
    expect(mira(r.datos, HOY + 60 * MIN).paso).toBeNull()
    expect(mira(r.datos, HOY + 70 * MIN).paso).toBe('se-solto')
  })
  it('esperándola, conserva el lugar si vuelve antes de 2 horas; si no, se retira y lo dice', () => {
    const d = pedirLaPc(cuatro(), HOY)
    expect(alAbrirElTurno(d, HOY + 119 * MIN, null).datos.usuario?.pide).toBe('pc')
    const r = alAbrirElTurno(d, HOY + 120 * MIN, null)
    expect(r.paso).toBe('se-retiro')
    expect(r.datos.usuario).toBeUndefined()
  })
  it('al apagarse la PC se suelta; un apagado de antes de tomarla no cuenta', () => {
    expect(alAbrirElTurno(tuya(), HOY + 9 * MIN, HOY + 5 * MIN).datos.usuario).toBeUndefined()
    expect(alAbrirElTurno(tuya(), HOY + 9 * MIN, HOY - MIN).datos.usuario?.toma).toBe('pc')
  })
  it('el rato dormida no cuenta y, si alguien espera, pregunta al despertar', () => {
    const r = despertoLaPc(tuya(), 60 * MIN, true, HOY + 62 * MIN)
    expect(r.paso).toBe('pregunta')
    expect(r.datos.usuario?.pregunto).toEqual({ cuando: HOY + 62 * MIN, por: 'desperto' })
    const sola = despertoLaPc(tuya(false), 60 * MIN, false, HOY + 62 * MIN)
    expect(sola.paso).toBeNull()
    expect(sola.datos.usuario?.dio).toBe(HOY + 60 * MIN)
  })
  it('se guarda y se lee igual; lo que no se entiende queda afuera, y un archivo de antes anda', () => {
    let d = mira(tuya(), HOY + 10 * MIN).datos
    d = anotarArmado({ ...d, pausas: [{ desde: 1, hasta: 2 }] }, 'alfa', 5 * MIN)
    expect(leerEncargos(escribirEncargos(d))).toEqual(d)
    const roto = {
      ...JSON.parse(escribirEncargos(d)),
      usuario: { toma: 'pc' },
      pausas: [null, 3],
      tardaron: 'no',
    }
    const leido = leerEncargos(JSON.stringify(roto))
    expect([leido.usuario, leido.pausas, leido.tardaron]).toEqual([undefined, undefined, undefined])
    expect(leido.encargos).toHaveLength(4)
    const { usuario: _u, pausas: _p, tardaron: _t, ...viejo } = d
    expect(leerEncargos(JSON.stringify({ ...viejo, version: 1 })).usuario).toBeUndefined()
  })
})

describe('un encargo que dejó el motor abierto', () => {
  const abierto = () =>
    con(
      pide(cuatro(), 'E-1', ['pruebas'], HOY, 'E-1.bat'),
      programa('E-2', 2, { turno: 'motor', ordenTermino: HOY }),
    )
  it('se le pide una sola vez que lo cierre, y hasta entonces no es tuya', () => {
    const sinPedir = queToca(abierto(), situacion())
    expect(sinPedir.some((p) => p.que === 'cerrar-motor')).toBe(false)
    const d = pedirLaPc(abierto(), HOY)
    expect(queToca(d, situacion()).filter((p) => p.que === 'cerrar-motor')).toHaveLength(1)
    expect(mira(d, HOY + MIN).paso).toBeNull()
    const visto = verElTurno(d, [], esperanLaPc(d), HOY + MIN)
    expect(faltaEnTexto(visto.corre[0] as EnLaPc, HOY + MIN)).toBe('Beta está cerrando el motor')
    expect(textoDelBoton(visto, HOY + MIN)).toBe('Te toca cuando termine')
  })
})

describe('el rato del usuario no cuenta como espera de los demás', () => {
  it('ni para los estancados ni para la medida que apura a los demás', () => {
    let d = pide(cuatro(), 'E-1', ['pruebas'], HOY, 'E-1.bat')
    d = soltarLaPc(mira(pedirLaPc(d, HOY + 10 * MIN), HOY + 10 * MIN).datos, HOY + 100 * MIN)
    expect(esperaSinElUsuario(d, HOY, HOY + 110 * MIN)).toBe(20 * MIN)
    // Mientras todavía la tiene, tampoco.
    expect(esperaSinElUsuario(pedirLaPc(SIN_ENCARGOS, HOY), HOY - 5 * MIN, HOY + 60 * MIN)).toBe(5 * MIN)
  })
  it('un encargo que solo te esperó a ti no despierta al Director', () => {
    const d = pide(cuatro(), 'E-1', ['pruebas'], HOY, 'E-1.bat')
    const luego = HOY + 600 * MIN
    expect(esperaDeMas(d, de(d, 'E-1'), luego)).toBeTruthy()
    const mio = mira(pedirLaPc(d, HOY), HOY).datos
    expect(esperaDeMas(mio, de(mio, 'E-1'), luego)).toBeFalsy()
  })
})

describe('de dónde sale el tiempo', () => {
  it('redondea a 5; con menos de 10, el minuto; el último, «1 min»; y las horas', () => {
    const dice = [0.4, 1, 1.2, 5.5, 9, 11, 18, 22, 56, 62, 80, 100, 175].map((m) => cuantoFalta(m * MIN))
    expect(dice).toEqual([
      '1 min',
      '1 min',
      'unos 2 min',
      'unos 6 min',
      'unos 9 min',
      'unos 10 min',
      'unos 20 min',
      'unos 20 min',
      'unos 55 min',
      'una hora',
      'una hora',
      'unas 2 h',
      'unas 3 h',
    ])
  })
  it('sin corridas anteriores, o si ya pasó lo que suele tardar, no inventa un número', () => {
    const nueva = corre({ desde: HOY - 12 * MIN })
    const pasada = corre({ desde: HOY - 35 * MIN, suele: 20 * MIN })
    expect(faltaEnTexto(nueva, HOY)).toBe(
      'no se sabe cuánto falta: es la primera vez que corre, lleva 12 min',
    )
    expect(faltaEnTexto(pasada, HOY)).toBe('no se sabe cuánto falta: suele tardar 20 min, lleva 35 min')
    expect([avanceDe(nueva, HOY), avanceDe(pasada, HOY)]).toEqual([null, null])
    expect(faltaEnTexto(corre({ suele: 20 * MIN }), HOY)).toBe('faltan unos 20 min')
  })
  it('de varias, cuenta la que más falta; con una que no se sabe, no se sabe', () => {
    const v = (...xs: EnLaPc[]): TurnoUsuarioVisto => ({
      estado: 'sin-pedir',
      corre: xs,
      esperan: { encargos: 0, otros: 0 },
    })
    const [cinco, veinte] = [corre({ suele: 5 * MIN }), corre({ suele: 20 * MIN })]
    expect(textoDelBoton(v(), HOY)).toBe('Quiero probar')
    expect(textoDelBoton(v(cinco, veinte), HOY)).toBe('Quiero probar · te toca en unos 20 min')
    expect(textoDelBoton(v(cinco, corre()), HOY)).toBe('Quiero probar · no se sabe cuánto falta')
    expect(textoDelBoton({ ...v(cinco, corre()), estado: 'espera' }, HOY)).toBe('Te toca cuando termine')
    expect(textoDelBoton({ ...v(), estado: 'tuyo', dio: HOY - 75 * MIN }, HOY)).toBe('Tu turno · 1 h 15 min')
  })
  it('sale de esa misma orden en ese proyecto, y un armado, de los suyos', () => {
    const d = con(cuatro(), antes('E-1', 20), antes('E-1', 90, { orden: 'otra.bat' }), programa('E-1', 1))
    expect(loQueCorre(d, [], HOY)[0]).toMatchObject({ que: 'Lo de a', de: 'Alfa', suele: 20 * MIN })
    const n = [4, 9, 6].reduce((x, m) => anotarArmado(x, 'alfa', m * MIN), SIN_ENCARGOS)
    expect(sueleArmar(n, 'alfa')).toBe(6 * MIN)
    expect(sueleArmar(n, 'beta')).toBeUndefined()
  })
  it('lo que se lee mientras espera y en la pregunta', () => {
    expect(mientrasEsperas([corre({ suele: 45 * MIN })], HOY)).toContain('lo que termina antes')
    expect(mientrasEsperas([corre({ suele: 20 * MIN })], HOY)).toContain('No empieza nada más')
    expect(quienesEsperan({ encargos: 1, otros: 0 })).toBe('1 encargo espera la PC')
    expect(quienesEsperan({ encargos: 2, otros: 1 })).toBe('2 encargos esperan la PC')
    const d = mira(tuya(), HOY + 10 * MIN).datos
    expect(textoDeLaPregunta(verElTurno(d, [], esperanLaPc(d), HOY), HOY + 10 * MIN)).toBe(
      'Hace un rato que la PC es tuya y no abriste nada desde Iridium. 1 encargo espera la PC. Si no contestas en 10 min, se suelta. Lo que tengas abierto no se cierra.',
    )
  })
})

// ── Andando ──────────────────────────────────────────────────────────────────────────────────────────────────────

async function mundo(datos = cuatro(), donde?: string) {
  const carpeta = donde ?? (await mkdtemp(join(tmpdir(), 'iridium-abi4-')))
  const m = {
    carpeta,
    d: datos,
    ahora: HOY,
    escrituras: 0,
    lanzando: false,
    armados: [] as Armado[],
    sinTocar: 0,
    avisos: [] as { titulo: string; botones: BotonDeAviso[] }[],
    vistas: [] as TurnoUsuarioVisto[],
    pidio: 0,
    solto: 0,
    registro: [] as string[],
    arranco: 0,
    turno: null as unknown as TurnoDelUsuario,
    ultima: () => m.vistas.at(-1) as TurnoUsuarioVisto,
    async pasa(min: number) {
      m.ahora += min * MIN
      await m.turno.mirar()
    },
    async reabrir() {
      m.turno?.cerrar()
      m.turno = nuevo()
      await m.turno.iniciar()
    },
  }
  const nuevo = () =>
    new TurnoDelUsuario({
      datos: carpeta,
      leer: async () => m.d,
      cambiar: async (f) => {
        m.escrituras++
        m.d = leerEncargos(escribirEncargos(f(m.d)))
        return m.d
      },
      lanzando: () => m.lanzando,
      armados: () => m.armados,
      sinTocar: () => m.sinTocar,
      avisar: (titulo, _, botones) => m.avisos.push({ titulo, botones }),
      alCambiar: (v) => m.vistas.push(v),
      alPedir: () => m.pidio++,
      alSoltar: () => m.solto++,
      registrar: (t) => m.registro.push(t),
      ahora: () => m.ahora,
      arranco: () => m.arranco,
      cadaMs: 3_600_000,
    })
  await m.reabrir()
  return m
}

describe('andando', () => {
  it('libre: la da en el momento y sin aviso; al soltarla sigue lo que esperaba', async () => {
    const m = await mundo()
    await m.turno.pedir()
    expect(m.ultima().estado).toBe('tuyo')
    expect(m.avisos).toEqual([])
    expect(m.turno.activo).toBe(true)
    await m.turno.soltar()
    expect([m.ultima().estado, m.solto, m.turno.activo]).toEqual(['sin-pedir', 1, false])
  })

  it('ocupada por un armado o por algo que se está lanzando: espera, y al terminar avisa', async () => {
    const m = await mundo()
    m.armados = [{ clave: 'alfa', que: 'Armar la app', de: 'Alfa', desde: HOY }]
    m.lanzando = true
    await m.turno.mirar()
    await m.turno.pedir()
    expect([m.ultima().estado, m.pidio]).toEqual(['espera', 1])
    m.armados = []
    await m.pasa(6)
    expect(m.ultima().estado).toBe('espera')
    m.lanzando = false
    await m.pasa(1)
    expect(m.ultima()).toMatchObject({ estado: 'tuyo', aviso: 'te-toca' })
    expect(m.avisos.map((a) => a.titulo)).toEqual(['La PC es tuya'])
    await m.turno.visto()
    expect(m.ultima().aviso).toBeUndefined()
    // Lo que tardó queda para la próxima.
    m.armados = [{ clave: 'alfa', que: 'Armar la app', de: 'Alfa', desde: m.ahora }]
    expect(m.turno.armados()[0]?.suele).toBe(6 * MIN)
  })

  it('la pregunta sale en Windows con sus dos botones, y contestar desde ahí vale', async () => {
    const m = await mundo(pide(cuatro(), 'E-1', ['pruebas'], HOY, 'E-1.bat'))
    await m.turno.pedir()
    await m.pasa(10)
    expect(m.avisos[0]?.botones.map((b) => b.texto)).toEqual(['Sigo probando', 'Soltar la PC'])
    expect(m.ultima().pregunta?.sueltaEn).toBe(HOY + 20 * MIN)
    m.avisos[0]?.botones[0]?.hacer()
    await vi.waitFor(() => expect(m.ultima().pregunta).toBeUndefined())
    await m.pasa(30)
    expect(m.avisos).toHaveLength(2)
    await m.pasa(10)
    expect(m.ultima()).toMatchObject({ estado: 'sin-pedir', aviso: 'se-solto' })
    expect(m.solto).toBe(1)
  })

  it('sin cambios no escribe ni le avisa a la ventana', async () => {
    const m = await mundo()
    await m.turno.pedir()
    const [e, v] = [m.escrituras, m.vistas.length]
    await m.pasa(1)
    await m.pasa(1)
    expect([m.escrituras, m.vistas.length]).toEqual([e, v])
  })

  it('reabrir conserva el turno y el lugar; apagar la PC la suelta', async () => {
    const m = await mundo()
    await m.turno.pedir()
    await m.reabrir()
    expect(m.ultima().estado).toBe('tuyo')
    m.ahora += 5 * MIN
    m.turno.seApaga()
    m.ahora += 5 * MIN
    await m.reabrir()
    expect(m.ultima().estado).toBe('sin-pedir')
    expect(existsSync(join(m.carpeta, 'pc-apagada'))).toBe(false)
  })

  it('un corte de luz no avisa: se ve en que la PC arrancó después', async () => {
    const m = await mundo()
    await m.turno.pedir()
    m.ahora += 30 * MIN
    m.arranco = m.ahora - MIN
    await m.reabrir()
    expect(m.ultima().estado).toBe('sin-pedir')
  })

  it('una marca de apagado ilegible no rompe nada', async () => {
    const m = await mundo()
    await m.turno.pedir()
    await writeFile(join(m.carpeta, 'pc-apagada'), 'nada')
    await m.reabrir()
    expect(m.ultima().estado).toBe('tuyo')
  })
})
