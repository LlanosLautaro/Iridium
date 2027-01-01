// T-441 (En paralelo; D-477, D-478): las reglas de la cola que dirige el Director, sin disco. Detenerla, empezar a la
// fuerza o a mano, el tope, las condiciones, «en la fila» y el registro. Andando, en `pa16-encargos.partes.ts`; con la app
// abierta, `tests/e2e/t441-cola.spec.ts`.
import { describe, expect, it } from 'vitest'
import { encargoDeLaLista, leerCondiciones, leerHora, registroEnTexto } from '../src/main/core/cola'
import { paraDespertar } from '../src/main/core/director'
import {
  alAbrir,
  type Borrador,
  cambiar,
  cerrar,
  colaQuieta,
  comoEsta,
  contarAlChat,
  type DatosEncargos,
  dejar,
  detenerCola,
  type Encargo,
  empezo,
  escribioElUsuario,
  escribirEncargos,
  leerEncargos,
  lugarEnLaFila,
  ordenarFila,
  type Paso,
  pedir,
  ponerArranque,
  ponerTope,
  programaLanzado,
  programaTermino,
  queEspera,
  queToca,
  type Resultado,
  SIN_ENCARGOS,
  type Situacion,
  soltarCola,
  terminoDeResponder,
} from '../src/main/core/encargos'
import { novedadesEnTexto, textoDeFrentes } from '../src/main/core/encargos-textos'
import { entrega } from './ayuda-cierre'

const ALFA = 'C:\\proyectos\\Alfa'
const BETA = 'C:\\proyectos\\Beta'
const MIN = 60_000
const HOY = new Date(2027, 0, 5, 20, 0).getTime()

const borrador = (frente: string, mas: Partial<Borrador> = {}): Borrador => ({
  proyecto: ALFA,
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
  ...mas,
})
const situacion = (mas: Partial<Situacion> = {}): Situacion => ({
  aLaVez: 4,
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
const falta = (r: Resultado) => (r.ok ? '' : r.falta.join(' · '))
const cola = (...b: Borrador[]) => b.reduce((d, x) => bien(dejar(d, x, HOY)), SIN_ENCARGOS)
const e = (d: DatosEncargos, id: string): Encargo => {
  const x = d.encargos.find((y) => y.id === id)
  if (!x) throw new Error(`no está ${id}`)
  return x
}
/** Arrancó, pidió las pruebas a esa hora y su IA se apagó. */
const enFila = (d: DatosEncargos, id: string, cuando = HOY) =>
  terminoDeResponder(
    bien(
      pedir(
        empezo(d, id, { copia: `D:\\${id}`, chat: id }, cuando),
        { proyecto: e(d, id).proyecto, encargo: id },
        ['pruebas'],
        cuando,
        `${id}.bat`,
      ),
    ),
    id,
    { como: 'bien' },
    cuando,
  )
const programa = (id: string, pid: number, proyecto = ALFA) => ({
  pid,
  nacio: pid,
  hijos: [],
  orden: `${id}.bat`,
  carpeta: `D:\\${id}`,
  proyecto,
  encargo: id,
  turno: 'pruebas' as const,
  salida: 'x.log',
})
const abre = (pasos: Paso[]) => pasos.flatMap((p) => (p.que === 'abrir' ? [p.encargo] : []))
const lanza = (pasos: Paso[]) => pasos.flatMap((p) => (p.que === 'lanzar' ? [p.quien.encargo] : []))
const igualAlReabrir = (d: DatosEncargos) => expect(leerEncargos(escribirEncargos(d))).toEqual(d)
/** Uno corre las pruebas, dos esperan y uno está en la cola. */
const ocupada = () => {
  let d = cola(borrador('a'), borrador('b'), borrador('c'), borrador('d'))
  d = enFila(d, 'E-1')
  d = programaLanzado(d, programa('E-1', 7), HOY)
  return enFila(enFila(d, 'E-2', HOY + 1), 'E-3', HOY + 2)
}

describe('detener la cola', () => {
  it('lo que corre termina, nadie recibe, sigue ni empieza, y al soltarla sigue el mismo orden', () => {
    const d = bien(ordenarFila(ocupada(), ALFA, ['E-3']))
    const quieta = bien(detenerCola(d, ALFA, [], 'entra la versión nueva', HOY))
    expect(queToca(quieta, situacion())).toEqual([])
    // Termina el programa: ni su IA despierta, ni el turno pasa al que sigue.
    const termino = programaTermino(quieta, { pid: 7, nacio: 7 }, 0, false, HOY + 5)
    expect(termino.turnos).toEqual([])
    expect(queToca(termino, situacion())).toEqual([])
    for (const id of ['E-1', 'E-2', 'E-4'])
      expect(queEspera(termino, id, situacion())).toContain('suelte la cola')
    igualAlReabrir(termino)
    const sigue = queToca(bien(soltarCola(termino, ALFA, [])), situacion())
    expect(lanza(sigue)).toEqual(['E-3'])
    expect(sigue).toContainEqual(expect.objectContaining({ que: 'despertar', encargo: 'E-1' }))
    expect(abre(sigue)).toEqual(['E-4'])
  })

  it('no toca a otro proyecto, y la de otro proyecto no se suelta desde acá', () => {
    const d = cola(borrador('a'), borrador('x', { proyecto: BETA }))
    const n = bien(detenerCola(d, ALFA, [], 'x', HOY))
    expect(abre(queToca(n, situacion()))).toEqual(['E-2'])
    expect(falta(soltarCola(n, BETA, []))).toContain('no está detenida')
    expect(falta(detenerCola(n, ALFA, [], 'x', HOY))).toContain('ya está detenida')
    expect(falta(detenerCola(d, ALFA, [], ' ', HOY))).toContain('por qué')
  })

  it('sueltos: solo esos esperan, los demás pasan, y al soltarlos conservan su lugar', () => {
    const d = programaTermino(ocupada(), { pid: 7, nacio: 7 }, 0, true, HOY + 5)
    const n = bien(detenerCola(d, ALFA, ['E-2', 'E-4'], 'espera una decisión', HOY + 6))
    expect(lanza(queToca(n, situacion()))).toEqual(['E-3'])
    expect(abre(queToca(n, situacion()))).toEqual([])
    igualAlReabrir(n)
    expect(lanza(queToca(bien(soltarCola(n, ALFA, ['E-2'])), situacion()))).toEqual(['E-2'])
    expect(falta(soltarCola(n, ALFA, ['E-3']))).toContain('E-3')
    expect(falta(detenerCola(d, ALFA, ['E-9'], 'x', HOY))).toContain('E-9')
    // Un mensaje del usuario a ese frente lo hace seguir.
    expect(e(escribioElUsuario(n, 'E-2', HOY + 7), 'E-2').detenido).toBeUndefined()
  })

  it('quien ya tiene todo para su orden la corre: si no, lo tendría tomado sin usarlo', () => {
    const d = ocupada()
    d.turnos = [{ que: 'pruebas', proyecto: ALFA, encargo: 'E-2', desde: HOY, paso: 'dado' }]
    expect(lanza(queToca(bien(detenerCola(d, ALFA, [], 'x', HOY)), situacion()))).toEqual(['E-2'])
  })

  it('al chat se lo despierta una sola vez, cuando ya no corre nada', () => {
    let d = bien(detenerCola(ocupada(), ALFA, [], 'x', HOY))
    d = bien(
      cerrar(programaTermino(d, { pid: 7, nacio: 7 }, 0, true, HOY), 'E-1', entrega('Listo'), false, HOY),
    )
    expect(paraDespertar(d, ALFA, HOY + 90 * MIN)).toBeNull()
    const n = colaQuieta(d, ALFA, { corto: 'quedó quieta', texto: 'La cola quedó quieta' })
    expect(paraDespertar(n, ALFA, HOY)).toMatchObject({ cola: ['quedó quieta'], terminaron: [{ id: 'E-1' }] })
    expect(novedadesEnTexto(n, ALFA, [])).toContain('La cola quedó quieta')
    expect(colaQuieta(n, ALFA, { corto: 'x', texto: 'x' })).toBe(n)
    igualAlReabrir(n)
  })

  it('`frentes_ver` dice desde cuándo, por qué y qué falta', () => {
    const d = bien(detenerCola(ocupada(), ALFA, [], 'entra la versión nueva', HOY))
    const texto = textoDeFrentes(d, ALFA, situacion(), [], HOY + 12 * MIN)
    expect(texto).toContain('Detuviste la cola hace 12 min: entra la versión nueva.')
    expect(texto).toContain('Falta que termine: «E-1.bat», de E-1')
    const suelto = bien(detenerCola(ocupada(), ALFA, ['E-2'], 'falta un dato', HOY))
    expect(textoDeFrentes(suelto, ALFA, situacion(), [], HOY + MIN)).toContain(
      'E-2 hace 1 min (falta un dato)',
    )
    const entrada = { desde: HOY, pedida: true, faltan: ['que termine la IA de Beta'] }
    const version = textoDeFrentes(ocupada(), ALFA, situacion({ porEntrar: true, entrada }), [], HOY + MIN)
    expect(version).toContain('Pediste poner la versión nueva de Iridium')
    expect(version).toContain('Espera que termine la IA de Beta')
  })
})

describe('el tope de la fila', () => {
  /** Tres a medias esperando las pruebas, que tiene otro, y uno más en la cola. */
  const conTres = () => {
    let d = cola(...['a', 'b', 'c', 'd', 'f'].map((x) => borrador(x)))
    d = programaLanzado(enFila(d, 'E-1'), programa('E-1', 7), HOY)
    return ['E-2', 'E-3', 'E-4'].reduce((n, id, i) => enFila(n, id, HOY + i), d)
  }

  it('con tres en la fila el que sigue queda en la cola, y entra al bajar a dos', () => {
    const d = conTres()
    expect(abre(queToca(d, situacion()))).toEqual([])
    expect(queEspera(d, 'E-5', situacion())).toContain('ya hay 3 encargos a medias')
    const baja = programaLanzado(
      programaTermino(d, { pid: 7, nacio: 7 }, 0, true, HOY + 9),
      programa('E-2', 8),
      HOY + 9,
    )
    expect(abre(queToca(baja, situacion()))).toEqual(['E-5'])
  })

  it('se puede cambiar, y a la fuerza entra igual sin tomar el turno ocupado', () => {
    const d = conTres()
    expect(abre(queToca(bien(ponerTope(d, 4)), situacion()))).toEqual(['E-5'])
    igualAlReabrir(bien(ponerTope(d, 4)))
    for (const mal of [0, 21, 2.5, Number.NaN]) expect(ponerTope(d, mal).ok).toBe(false)
    const ya = queToca(bien(ponerArranque(d, 'E-5', 'ya', HOY)), situacion())
    expect(ya).toEqual([{ que: 'abrir', encargo: 'E-5' }])
  })

  it('no cuentan los detenidos ni los de otro proyecto, salvo que esperen el motor', () => {
    const d = conTres()
    expect(abre(queToca(bien(detenerCola(d, ALFA, ['E-4'], 'x', HOY)), situacion()))).toEqual(['E-5'])
    const otro = structuredClone(d)
    Object.assign(e(otro, 'E-4'), { proyecto: BETA, pide: { turnos: ['pruebas'], desde: HOY } })
    expect(abre(queToca(otro, situacion()))).toEqual(['E-5'])
    Object.assign(e(otro, 'E-4'), { pide: { turnos: ['motor'], desde: HOY } })
    expect(abre(queToca(otro, situacion()))).toEqual([])
  })
})

describe('cómo empieza uno', () => {
  it('a la fuerza va antes que los demás y sin mirar sus condiciones', () => {
    const d = cola(borrador('a'), borrador('b', { condiciones: { uso: 90 } }))
    const uno = situacion({ aLaVez: 1, usoLibre: 10 })
    expect(abre(queToca(d, uno))).toEqual(['E-1'])
    const n = bien(ponerArranque(bien(ordenarFila(d, ALFA, ['E-1'])), 'E-2', 'ya', HOY))
    expect(abre(queToca(n, uno))).toEqual(['E-2'])
    igualAlReabrir(n)
    expect(e(empezo(n, 'E-2', {}, HOY), 'E-2').arranque).toBeUndefined()
  })

  it('a la fuerza no pasa por encima de otro que no se mezcla, de lo que espera, del lugar ni de la cola detenida', () => {
    const d = cola(borrador('a', { cambia: ['x.uasset'] }), borrador('b', { cambia: ['x.uasset'] }))
    const n = bien(ponerArranque(empezo(d, 'E-1', { copia: 'D:\\a' }, HOY), 'E-2', 'ya', HOY))
    expect(abre(queToca(n, situacion()))).toEqual([])
    expect(queEspera(n, 'E-2', situacion())).toContain('no se puede mezclar')
    const detras = cola(borrador('a'), borrador('b', { despuesDe: ['E-1'] }))
    const fuerza = bien(ponerArranque(detras, 'E-2', 'ya', HOY))
    expect(abre(queToca(fuerza, situacion()))).toEqual(['E-1'])
    const lleno = situacion({ aLaVez: 1, respondiendo: new Set(['E-9']) })
    const solo = bien(ponerArranque(cola(borrador('a')), 'E-1', 'ya', HOY))
    expect(abre(queToca(solo, lleno))).toEqual([])
    expect(queEspera(solo, 'E-1', lleno)).toContain('ya trabajan todas')
    expect(abre(queToca(bien(detenerCola(solo, ALFA, [], 'x', HOY)), situacion()))).toEqual([])
  })

  it('a mano no arranca hasta que se lo diga, y uno que ya empezó no cambia', () => {
    const d = bien(ponerArranque(cola(borrador('a')), 'E-1', 'mano', HOY))
    expect(abre(queToca(d, situacion()))).toEqual([])
    expect(queEspera(d, 'E-1', situacion())).toContain('lo dejó aparte')
    igualAlReabrir(d)
    expect(abre(queToca(bien(ponerArranque(d, 'E-1', 'cola', HOY)), situacion()))).toEqual(['E-1'])
    expect(falta(ponerArranque(empezo(d, 'E-1', { copia: 'D:\\a' }, HOY), 'E-1', 'ya', HOY))).toContain(
      'ya empezó',
    )
  })
})

describe('las condiciones', () => {
  const con = (condiciones: NonNullable<Borrador['condiciones']>) => cola(borrador('a', { condiciones }))
  it('cada una frena y suelta, y se dice la que falta', () => {
    const hora = con({ desde: HOY + 30 * MIN })
    expect(abre(queToca(hora, situacion()))).toEqual([])
    expect(queEspera(hora, 'E-1', situacion())).toBe('Espera a que sean las 20:30')
    expect(abre(queToca(hora, situacion({ ahora: HOY + 30 * MIN })))).toEqual(['E-1'])

    const uso = con({ uso: 40 })
    expect(queEspera(uso, 'E-1', situacion({ usoLibre: 20.7 }))).toBe(
      'Espera a que quede al menos 40 % de uso (queda 20 %)',
    )
    expect(queEspera(uso, 'E-1', situacion())).toContain('no se sabe cuánto queda')
    expect(abre(queToca(uso, situacion({ usoLibre: 40 })))).toEqual(['E-1'])

    const fila = cola(borrador('a'), borrador('b', { condiciones: { filaLibre: true } }))
    const ocupa = programaLanzado(enFila(fila, 'E-1'), programa('E-1', 7), HOY)
    expect(queEspera(ocupa, 'E-2', situacion())).toBe('Espera a que la fila quede libre')
    expect(abre(queToca(ocupa, situacion()))).toEqual([])
    expect(abre(queToca(programaTermino(ocupa, { pid: 7, nacio: 7 }, 0, true, HOY), situacion()))).toEqual([
      'E-2',
    ])
  })

  it('se cumplen todas; al cambiar se reemplazan o se sacan', () => {
    const d = con({ desde: HOY + 26 * 60 * MIN, uso: 50 })
    expect(queEspera(d, 'E-1', situacion({ usoLibre: 10 }))).toBe(
      'Espera a que sean las 22:00 del 06/01 y a que quede al menos 50 % de uso (queda 10 %)',
    )
    igualAlReabrir(d)
    const otra = bien(cambiar(d, 'E-1', { condiciones: { filaLibre: true } }, HOY))
    expect(e(otra, 'E-1').condiciones).toEqual({ filaLibre: true })
    expect(e(bien(cambiar(otra, 'E-1', { titulo: 'Otro' }, HOY)), 'E-1').condiciones).toEqual({
      filaLibre: true,
    })
    expect(e(bien(cambiar(otra, 'E-1', { condiciones: {} }, HOY)), 'E-1').condiciones).toBeUndefined()
  })

  it('una fecha de otro año dice el año', () => {
    expect(queEspera(con({ desde: new Date(2030, 0, 2, 8, 0).getTime() }), 'E-1', situacion())).toBe(
      'Espera a que sean las 8:00 del 02/01/2030',
    )
  })

  it('la hora es la próxima vez que sea, o la de ese día', () => {
    expect(leerHora('22:30', HOY)).toBe(new Date(2027, 0, 5, 22, 30).getTime())
    expect(leerHora('08:00', HOY)).toBe(new Date(2027, 0, 6, 8, 0).getTime())
    expect(leerHora('2027-02-01 08:00', HOY)).toBe(new Date(2027, 1, 1, 8, 0).getTime())
    for (const mal of ['24:00', '2027-02-30 08:00', 'mañana']) expect(leerHora(mal, HOY)).toBeNull()
    expect(leerCondiciones({ desde: 'mañana' }, HOY)).toMatchObject({ ok: false })
    expect(leerCondiciones({ uso: 140 }, HOY)).toMatchObject({ ok: false })
    expect(leerCondiciones({ filaLibre: false, uso: 0 }, HOY)).toEqual({ ok: true, condiciones: {} })
  })
})

describe('en la fila', () => {
  it('nunca se dice «trabajando» de una IA apagada, y se ve su lugar', () => {
    const d = ocupada()
    const s = situacion()
    expect(['E-1', 'E-2', 'E-3', 'E-4'].map((id) => comoEsta(d, e(d, id), s))).toEqual([
      'programa',
      'fila',
      'fila',
      'cola',
    ])
    expect(comoEsta(d, e(d, 'E-2'), situacion({ respondiendo: new Set(['E-2']) }))).toBe('trabajando')
    expect(e(d, 'E-2').enFila).toBe(true)
    expect(lugarEnLaFila(d, e(d, 'E-3'))).toEqual({ lugar: 2, que: 'pruebas' })
    expect(lugarEnLaFila(bien(ordenarFila(d, ALFA, ['E-3'])), e(d, 'E-3'))).toMatchObject({ lugar: 1 })
    const texto = textoDeFrentes(d, ALFA, s, [], HOY + 40 * MIN)
    expect(texto).toContain('en la fila, 2.º para las pruebas, con su IA apagada')
    expect(texto).toContain('Lo pidió hace 39 min')
    expect(texto).toContain('corre un programa, con su IA apagada')
    expect(texto).not.toContain('trabajando')
    expect(texto).toContain('A medias en la fila: 2, con un tope de 3')
  })

  it('al de otro proyecto lo cuenta en la fila del motor, no en la de las pruebas (D-486)', () => {
    const d = enFila(enFila(cola(borrador('x', { proyecto: BETA }), borrador('a')), 'E-1'), 'E-2', HOY + 1)
    expect(lugarEnLaFila(d, e(d, 'E-2'))).toMatchObject({ lugar: 1 })
    for (const x of d.encargos) if (x.pide) x.pide.turnos = ['motor']
    expect(lugarEnLaFila(d, e(d, 'E-2'))).toEqual({ lugar: 2, que: 'motor' })
  })

  it('«con la fila libre» no espera a las pruebas de otro proyecto, salvo que llenen el tope de la PC (D-486)', () => {
    let d = cola(borrador('a', { condiciones: { filaLibre: true } }), borrador('x', { proyecto: BETA }))
    d = bien(dejar(d, borrador('y', { proyecto: 'C:\\proyectos\\Gamma' }), HOY))
    d = programaLanzado(enFila(d, 'E-2'), programa('E-2', 7, BETA), HOY)
    expect(abre(queToca(d, situacion()))).toContain('E-1')
    d = programaLanzado(enFila(d, 'E-3'), programa('E-3', 8, 'C:\\proyectos\\Gamma'), HOY)
    expect(abre(queToca(d, situacion()))).toEqual([])
  })

  it('una medida detenida no frena a nadie, y al soltarla mide sola', () => {
    let d = cola(borrador('a'), borrador('x', { proyecto: BETA }))
    d = enFila(enFila(d, 'E-1'), 'E-2', HOY + 1)
    const mide = e(d, 'E-1').pide
    if (mide) mide.sola = true
    const n = bien(detenerCola(d, ALFA, [], 'x', HOY))
    expect(lanza(queToca(n, situacion()))).toEqual(['E-2'])
    expect(lanza(queToca(bien(soltarCola(n, ALFA, [])), situacion()))).toEqual(['E-1'])
  })

  it('un archivo de la versión de antes se lee entero, y al abrir se sabe quién está en la fila', () => {
    const viejo = JSON.parse(escribirEncargos(ocupada()))
    delete viejo.registroFila
    for (const x of viejo.encargos) delete x.enFila
    const d = leerEncargos(JSON.stringify(viejo))
    expect(d).toEqual(viejo)
    const abierto = alAbrir(d, HOY)
    expect(abierto.encargos.map((x) => [x.estado, x.enFila])).toEqual([
      ['trabajando', undefined],
      ['trabajando', true],
      ['trabajando', true],
      ['cola', undefined],
    ])
    // Y la de antes lee lo de ahora: el estado sigue siendo uno que conoce.
    expect(new Set(ocupada().encargos.map((x) => x.estado))).toEqual(new Set(['trabajando', 'cola']))
  })
})

describe('el registro de la fila', () => {
  it('anota por día cuánto esperó cada uno, las de más de una hora y el tope', () => {
    let d = programaTermino(ocupada(), { pid: 7, nacio: 7 }, 0, true, HOY)
    d = programaLanzado(d, programa('E-2', 8), HOY + 90 * MIN + 1)
    d = programaTermino(bien(ponerTope(d, 4)), { pid: 8, nacio: 8 }, 0, true, HOY + 95 * MIN)
    d = programaLanzado(d, programa('E-3', 9), HOY + 20 * MIN + 2)
    expect(d.registroFila).toEqual([
      {
        dia: '2027-01-05',
        topes: [3, 4],
        encargos: [
          { id: 'E-1', esperas: 1, ms: 0, largas: 0 },
          { id: 'E-2', esperas: 1, ms: 90 * MIN, largas: 1 },
          { id: 'E-3', esperas: 1, ms: 20 * MIN, largas: 0 },
        ],
      },
    ])
    igualAlReabrir(d)
    const texto = registroEnTexto(d, ALFA)
    expect(texto).toContain(
      '2027-01-05, con tope 3 y 4: 3 esperas, 1 h 50 min en total, 1 de más de una hora',
    )
    expect(texto).toContain('E-2 «Lo de b»: 1 h 30 min en 1 espera, 1 de más de una hora')
    // A los treinta días se va.
    const tarde = HOY + 31 * 24 * 60 * MIN
    const n = programaLanzado(enFila(d, 'E-4', tarde), programa('E-4', 10), tarde)
    expect(n.registroFila?.map((x) => x.dia)).toEqual(['2027-02-05'])
  })
})

describe('la lista de repartir llena la cola', () => {
  const cosa = {
    tipo: 'paso' as const,
    que: 'La torre',
    frente: 'Mapa',
    carpeta: 'mapa',
    tamano: 'chico' as const,
    de: 'docs/modulos/mapa/estado.md:12',
    codigos: ['T-7'],
    toca: ['src/mapa'],
    motivo: null,
  }
  it('un paso de un frente entra como encargo suyo; lo que no es de un frente, no', () => {
    const r = encargoDeLaLista(cosa, ALFA)
    if (!r.ok) throw new Error(r.falta)
    expect(r.borrador).toMatchObject({ frente: 'mapa', titulo: 'La torre', tamano: 'chico' })
    expect(r.borrador.cambia).toEqual(['src/mapa', 'docs/modulos/mapa'])
    expect(r.borrador.lograr).toContain('T-7')
    expect(abre(queToca(bien(dejar(SIN_ENCARGOS, r.borrador, HOY)), situacion()))).toEqual(['E-1'])
    expect(encargoDeLaLista({ ...cosa, tipo: 'comentario', carpeta: '' }, ALFA).ok).toBe(false)
  })
})

it('lo que se le cuenta al chat no choca con lo demás guardado', () => {
  igualAlReabrir({
    ...contarAlChat(SIN_ENCARGOS, { proyecto: ALFA, corto: 'a', texto: 'b' }),
    versionPedida: { proyecto: ALFA, desde: HOY, commit: 'aaa1111' },
  })
})
