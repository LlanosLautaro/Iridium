// E-213 (T-441): la cola y las filas que se ven y se ordenan en Frentes › Ahora. Las reglas, sin disco; con la app
// abierta, `tests/e2e/e213-cola-en-ahora.spec.ts`.
import { describe, expect, it } from 'vitest'
import { abiertasAMano, esperaAhi, iasEnMarcha, repartirAhora } from '../src/compartido/estado-ia'
import type { FichaSesion } from '../src/compartido/puente'
import { resumir, verAhora } from '../src/main/core/ahora'
import {
  type Borrador,
  CORRIDA,
  type DatosEncargos,
  dejar,
  detenerCola,
  empezo,
  escribirEncargos,
  filaComoSeDa,
  leerEncargos,
  moverEnLaFila,
  ordenarFila,
  ordenDeLaCola,
  pedir,
  ponerArranque,
  ponerFrenada,
  programaLanzado,
  queEspera,
  queToca,
  type Recurso,
  type Resultado,
  SIN_ENCARGOS,
  type Situacion,
  soltarCola,
  terminoDeResponder,
} from '../src/main/core/encargos'
import { textoDeFrentes } from '../src/main/core/encargos-textos'

const ALFA = 'C:\\proyectos\\Alfa'
const BETA = 'C:\\proyectos\\Beta'
const T = new Date(2027, 0, 5, 20, 0).getTime()
const MIN = 60_000

const situacion = (mas: Partial<Situacion> = {}): Situacion => ({
  aLaVez: 9,
  otrosTrabajando: 0,
  hayUso: true,
  respondiendo: new Set(),
  chatRespondiendo: [],
  ocupadas: [],
  copiasAjenas: [],
  motoresAjenos: [],
  dandose: [],
  trabados: new Map(),
  ahora: T + 30 * MIN,
  ...mas,
})
const bien = (r: Resultado): DatosEncargos => {
  if (!r.ok) throw new Error(r.falta.join(' · '))
  return r.datos
}
const falta = (r: Resultado) => (r.ok ? '' : r.falta.join(' · '))
function dejarUno(d: DatosEncargos, frente: string, mas: Partial<Borrador> = {}, delUsuario = false) {
  return bien(
    dejar(
      d,
      {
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
      },
      T,
      delUsuario,
    ),
  )
}
const cola = (...frentes: string[]) => frentes.reduce((d, f) => dejarUno(d, f), SIN_ENCARGOS)
/** Arrancó, pidió esos turnos a ese minuto y su IA se apagó. */
function enFila(d: DatosEncargos, id: string, minuto: number, turnos: Recurso[] = ['pruebas'], sola = false) {
  const proyecto = d.encargos.find((e) => e.id === id)?.proyecto as string
  const cuando = T + minuto * MIN
  const orden = turnos.join() === 'carpeta' ? undefined : `${id}.bat`
  let n = bien(
    pedir(
      empezo(d, id, { copia: `D:\\${id}` }, cuando),
      { proyecto, encargo: id },
      turnos,
      cuando,
      orden,
      undefined,
      sola,
    ),
  )
  n = terminoDeResponder(n, id, { como: 'bien' }, cuando)
  return n
}
const corre = (d: DatosEncargos, encargo: string, turno: 'pruebas' | 'motor' = 'pruebas', proyecto = ALFA) =>
  programaLanzado(
    d,
    {
      pid: 7,
      nacio: T,
      hijos: [],
      orden: `${encargo}.bat`,
      carpeta: 'D:\\x',
      proyecto,
      encargo,
      turno,
      salida: 'x.log',
    },
    T,
  )
/** E-1 corre las pruebas; E-2, E-3 y E-4 las esperan en ese orden. */
function tres() {
  let d = corre(enFila(cola('a', 'b', 'c', 'd'), 'E-1', 0), 'E-1')
  for (const [i, id] of ['E-2', 'E-3', 'E-4'].entries()) d = enFila(d, id, i + 1)
  return d
}
const ver = (d: DatosEncargos, s = situacion()) => verAhora(d, ALFA, s, s.ahora as number)
const enCola = (d: DatosEncargos) => ordenDeLaCola(d).map((e) => e.id)
const esperan = (d: DatosEncargos) => filaComoSeDa(d).map((p) => p.quien.encargo)
const mover = (d: DatosEncargos, id: string, donde: 'antes' | 'despues', de: string) =>
  bien(moverEnLaFila(d, ALFA, id, donde, de))

describe('cambiar el lugar de uno', () => {
  it('en la cola cambia quién arranca primero, lo ve el Director y se conserva al reabrir', () => {
    const d = mover(cola('a', 'b', 'c'), 'E-3', 'antes', 'E-2')
    expect(enCola(d)).toEqual(['E-1', 'E-3', 'E-2'])
    expect(ver(d).cola.map((e) => e.id)).toEqual(['E-1', 'E-3', 'E-2'])
    expect(enCola(leerEncargos(escribirEncargos(d)))).toEqual(['E-1', 'E-3', 'E-2'])
    const abre = queToca(d, situacion({ aLaVez: 2 })).flatMap((p) => (p.que === 'abrir' ? [p.encargo] : []))
    expect(abre).toEqual(['E-1', 'E-3'])
    const texto = textoDeFrentes(d, ALFA, situacion(), [], T)
    expect(texto.indexOf('- E-3')).toBeLessThan(texto.indexOf('- E-2'))
    expect(texto).toContain('en el orden en que arrancan')
  })

  it('en la fila cambia a quién le toca, y volver atrás deja el orden de llegada', () => {
    let d = mover(tres(), 'E-4', 'antes', 'E-3')
    expect(esperan(d)).toEqual(['E-2', 'E-4', 'E-3'])
    d = mover(d, 'E-4', 'antes', 'E-2')
    expect(esperan(d)).toEqual(['E-4', 'E-2', 'E-3'])
    d = mover(mover(d, 'E-4', 'despues', 'E-2'), 'E-4', 'despues', 'E-3')
    expect(esperan(d)).toEqual(['E-2', 'E-3', 'E-4'])
  })

  it('los Turnos dicen quién sigue de verdad, también si es la corrida del chat', () => {
    const sigue = (d: DatosEncargos) => ver(d).turnos.map((t) => [t.sigue, t.sigueChat])
    let d = tres()
    expect(sigue(d)).toEqual([['b', undefined]])
    d = mover(d, 'E-4', 'antes', 'E-2')
    expect(sigue(d)).toEqual([['d', undefined]])
    d = corre(enFila(cola('a', 'b'), 'E-1', 0), 'E-1')
    d = bien(pedir(d, { proyecto: ALFA, encargo: CORRIDA }, ['pruebas'], T + MIN, 'todo.bat'))
    // Uno detenido no es el que sigue.
    expect(sigue(bien(detenerCola(tres(), ALFA, ['E-2'], 'falta un dato', T)))).toEqual([['c', undefined]])
    expect(sigue(enFila(d, 'E-2', 2))).toEqual([[null, true]])
  })

  it('el orden que se ve es el que se reparte, también con una corrida del chat en el medio', () => {
    let d = corre(enFila(cola('a', 'b', 'c'), 'E-1', 0), 'E-1')
    d = enFila(d, 'E-2', 1)
    d = bien(pedir(d, { proyecto: ALFA, encargo: CORRIDA }, ['pruebas'], T + 2 * MIN, 'todo.bat'))
    d = mover(enFila(d, 'E-3', 3), 'E-3', 'antes', 'E-2')
    const seVe = ver(d).filas.pruebas.map((p) => p.id ?? CORRIDA)
    expect(seVe).toEqual(['E-3', 'E-2', CORRIDA])
    const corrieron: string[] = []
    while (corrieron.length < 3) {
      // Termina lo que corría y se lanza lo que elija el reparto.
      const libre = { ...d, turnos: [], programas: [] }
      const paso = queToca(libre, situacion()).find((p) => p.que === 'lanzar')
      if (paso?.que !== 'lanzar') throw new Error('no se lanzó nada')
      corrieron.push(paso.quien.encargo)
      d = corre(libre, paso.quien.encargo)
    }
    expect(corrieron).toEqual(seVe)
  })

  /** Lo que se ve en la fila de las pruebas, y a quién se las da el reparto cuando quedan libres, hasta `cuantos`. */
  const comparar = (inicio: DatosEncargos, cuantos: number) => {
    const seVe = ver(inicio).filas.pruebas.map((p) => p.id ?? CORRIDA)
    const corrieron: string[] = []
    let d = inicio
    while (corrieron.length < cuantos) {
      const libre = {
        ...d,
        turnos: d.turnos.filter((t) => t.que !== 'pruebas'),
        programas: d.programas.filter((p) => p.turno !== 'pruebas'),
      }
      const paso = queToca(libre, situacion()).find((p) => p.que === 'lanzar')
      if (paso?.que !== 'lanzar') throw new Error('no se lanzó nada')
      corrieron.push(paso.quien.encargo)
      d = corre(libre, paso.quien.encargo)
      // Lo que pidió el chat sale de la fila al lanzarse.
      if (paso.quien.encargo === CORRIDA) d = { ...d, pedidosChat: [] }
    }
    return { seVe, corrieron }
  }
  const conCorrida = (d: DatosEncargos, minuto: number) =>
    bien(pedir(d, { proyecto: ALFA, encargo: CORRIDA }, ['pruebas'], T + minuto * MIN, 'todo.bat'))

  it('con el primero detenido, los de atrás se ven en el orden en que corren', () => {
    let d = corre(enFila(cola('a', 'b', 'c'), 'E-1', 0), 'E-1')
    d = enFila(conCorrida(enFila(d, 'E-2', 1), 2), 'E-3', 3)
    d = mover(d, 'E-3', 'antes', 'E-2')
    d = bien(detenerCola(d, ALFA, ['E-3'], 'falta un dato', T))
    expect(comparar(d, 2)).toEqual({ seVe: ['E-3', CORRIDA, 'E-2'], corrieron: [CORRIDA, 'E-2'] })
    expect(ver(d).turnos.map((t) => t.sigueChat)).toEqual([true])
  })

  it('uno puesto primero que espera el motor no cambia lo que se ve en la fila de las pruebas', () => {
    let d = corre(enFila(cola('a', 'b', 'c', 'm'), 'E-1', 0), 'E-1')
    d = corre(enFila(d, 'E-4', 0, ['motor']), 'E-4', 'motor')
    d = enFila(conCorrida(enFila(d, 'E-2', 1), 2), 'E-3', 3, ['motor'])
    d = mover(d, 'E-3', 'antes', 'E-2')
    expect(comparar(d, 2)).toEqual({ seVe: [CORRIDA, 'E-2'], corrieron: [CORRIDA, 'E-2'] })
  })

  it('con la cola entera detenida, Turnos nombra lo único que sigue: la corrida del chat', () => {
    let d = corre(enFila(cola('a', 'b'), 'E-1', 0), 'E-1')
    d = conCorrida(enFila(d, 'E-2', 1), 2)
    d = bien(detenerCola(d, ALFA, [], 'cambia el plan', T))
    expect(ver(d).turnos.map((t) => [t.sigue, t.sigueChat])).toEqual([[null, true]])
    expect(comparar(d, 1)).toEqual({ seVe: ['E-2', CORRIDA], corrieron: [CORRIDA] })
  })

  it('solo nombra los que hacen falta: los demás siguen por orden de llegada', () => {
    const d = mover(cola('a', 'b', 'c', 'd'), 'E-2', 'antes', 'E-1')
    expect(d.encargos.map((e) => e.prioridad)).toEqual([undefined, 1, undefined, undefined])
  })

  it('lo que ordenó el Director se conserva, también lo de la otra lista', () => {
    let d = enFila(enFila(cola('a', 'b', 'c', 'd'), 'E-1', 1), 'E-2', 2)
    d = bien(ordenarFila(d, ALFA, ['E-4', 'E-2', 'E-3']))
    expect([enCola(d), esperan(d)]).toEqual([
      ['E-4', 'E-3'],
      ['E-2', 'E-1'],
    ])
    d = mover(d, 'E-3', 'antes', 'E-4')
    expect([enCola(d), esperan(d)]).toEqual([
      ['E-3', 'E-4'],
      ['E-2', 'E-1'],
    ])
    // Y al revés: lo que puso el usuario lo cambia el Director.
    expect(enCola(bien(ordenarFila(d, ALFA, [])))).toEqual(['E-3', 'E-4'])
  })

  it('no mueve lo de otro proyecto, la corrida del chat ni lo que abrió un mensaje tuyo', () => {
    let d = dejarUno(dejarUno(cola('a', 'b'), 'x', { proyecto: BETA }), 'tuyo', {}, true)
    d = enFila(d, 'E-1', 1, ['carpeta', 'motor'])
    d = enFila(d, 'E-3', 2, ['carpeta', 'motor'])
    d = bien(pedir(d, { proyecto: ALFA, encargo: CORRIDA }, ['pruebas'], T + 3 * MIN, 'todo.bat'))
    d = enFila(d, 'E-2', 4, ['carpeta', 'motor'])
    expect(esperan(mover(d, 'E-2', 'antes', 'E-1'))).toEqual(['E-2', 'E-1', 'E-3', CORRIDA])
    expect(falta(moverEnLaFila(d, ALFA, 'E-4', 'antes', 'E-1'))).toContain('ya no está en esa lista')
    expect(falta(moverEnLaFila(d, ALFA, 'E-3', 'antes', 'E-1'))).toContain('ya no está')
  })

  it('uno de la cola no se compara con uno de la fila', () => {
    const d = enFila(cola('a', 'b'), 'E-1', 1)
    expect(falta(moverEnLaFila(d, ALFA, 'E-2', 'antes', 'E-1'))).toContain('ya no está en esa lista')
  })
})

describe('lo que dice cada uno que no empezó', () => {
  const detalle = (d: DatosEncargos, id: string, s = situacion()) =>
    ver(d, s).cola.find((e) => e.id === id)?.detalle

  it('a mano, lo que le falta, y a la fuerza con las palabras del Director', () => {
    let d = dejarUno(cola('a'), 'b', { despuesDe: ['E-1'] })
    d = dejarUno(d, 'c')
    d = bien(ponerArranque(d, 'E-3', 'mano', T))
    expect(detalle(d, 'E-2')).toBe('espera a que termine «Lo de a»')
    expect(detalle(d, 'E-3')).toBe('para empezar a mano: no arranca solo')
    d = bien(ponerArranque(d, 'E-2', 'ya', T))
    expect(ver(d).cola.map((e) => e.id)).toEqual(['E-2', 'E-1', 'E-3'])
    expect(detalle(d, 'E-2')).toBe(
      'todavía no puede arrancar, ni a la fuerza. Espera a que termine «Lo de a». Queda primero y arranca apenas pueda',
    )
    expect(detalle(ponerFrenada(d, ALFA, true), 'E-2')).toContain('Espera a que reanudes la cola')
    // A la fuerza va primero siempre: no se ordena.
    expect(ver(d).cola.map((e) => e.ordena)).toEqual([undefined, 'cola', 'cola'])
  })

  it('la cola detenida, entera y en parte: por qué, desde cuándo y qué falta', () => {
    let d = tres()
    expect(ver(d).detenida).toBeUndefined()
    d = bien(detenerCola(d, ALFA, [], 'entra algo grande', T))
    expect(ver(d).detenida).toEqual([
      { quien: 'director', desde: T, por: 'Entra algo grande', faltan: ['lo que corre «Lo de a»'] },
    ])
    d = bien(soltarCola(d, ALFA, []))
    d = bien(detenerCola(d, ALFA, ['E-3'], 'falta un dato', T))
    const v = ver(d)
    expect(v.detenida).toBeUndefined()
    expect(v.cola.find((e) => e.id === 'E-3')).toMatchObject({
      detenido: { desde: T, por: 'falta un dato' },
      detalle: 'la IA del proyecto lo detuvo: falta un dato',
    })
    expect(v.filas.pruebas.map((p) => [p.lugar, p.id, p.porque])).toEqual([
      [1, 'E-2', undefined],
      [2, 'E-3', 'La IA del proyecto lo detuvo: falta un dato'],
      [3, 'E-4', undefined],
    ])
  })

  it('una versión por entrar también la detiene', () => {
    const s = situacion({ porEntrar: true, entrada: { desde: T, pedida: true, faltan: ['la IA de Beta'] } })
    expect(ver(cola('a'), s).detenida).toEqual([
      { quien: 'version', desde: T, por: 'La pidió la IA de un proyecto', faltan: ['la IA de Beta'] },
    ])
  })
})

describe('las filas, sin saltar lugares', () => {
  const renglones = (d: DatosEncargos, s = situacion()) =>
    repartirAhora(
      ver(d, s),
      iasEnMarcha(
        [],
        [],
        resumir(d, [ALFA, BETA], s, T).flatMap((r) => r.turnos ?? []),
      ),
    ).filas.map(([que, xs]) => [que, xs.map((x) => [x.p.lugar, x.p.id ?? x.p.quien, esperaAhi(x)])])

  it('la corrida que pidió el chat, entre los otros', () => {
    let d = corre(enFila(cola('a', 'b', 'c'), 'E-1', 0), 'E-1')
    d = enFila(d, 'E-2', 1)
    d = bien(pedir(d, { proyecto: ALFA, encargo: CORRIDA }, ['pruebas'], T + 2 * MIN, 'todo.bat'))
    d = enFila(d, 'E-3', 3)
    expect(renglones(d)).toEqual([
      [
        'pruebas',
        [
          [1, 'E-2', true],
          [2, 'corrida', true],
          [3, 'E-3', true],
        ],
      ],
    ])
    expect(ver(d).filas.pruebas[1]).toMatchObject({ orden: 'todo.bat', desde: T + 2 * MIN })
  })

  it('las pruebas completas de Iridium ocupan su lugar con su nombre, y solas no arman una fila', () => {
    let d = corre(enFila(cola('a', 'b'), 'E-1', 0), 'E-1')
    const completa = { turnos: ['pruebas' as const], orden: 'todo.bat', desde: T + MIN }
    d = { ...d, pedidosChat: [{ ...completa, proyecto: ALFA, foto: true, commit: 'abc' }] }
    expect(renglones(d)).toEqual([])
    expect(ver(d).turnos[0]).toMatchObject({ sigue: null, sigueCompleta: true })
    d = enFila(d, 'E-2', 2)
    expect(renglones(d)).toEqual([
      [
        'pruebas',
        [
          [1, 'completa', false],
          [2, 'E-2', true],
        ],
      ],
    ])
    // Detener la cola también las detiene: no son lo que sigue.
    d = bien(detenerCola(d, ALFA, [], 'cambia el plan', T))
    expect(ver(d).turnos[0]).toMatchObject({ sigue: null })
    expect(ver(d).turnos[0]?.sigueCompleta).toBeUndefined()
  })

  it('en la del motor se ven los de otros proyectos, sin decir qué corren', () => {
    let d = dejarUno(cola('a', 'b'), 'x', { proyecto: BETA })
    d = dejarUno(d, 'c')
    d = corre(enFila(d, 'E-1', 0, ['motor']), 'E-1', 'motor')
    d = enFila(enFila(d, 'E-3', 1, ['carpeta', 'motor']), 'E-2', 2, ['carpeta', 'motor'])
    expect(renglones(d)).toEqual([
      [
        'motor',
        [
          [1, 'otro', false],
          [2, 'E-2', true],
        ],
      ],
    ])
    expect(JSON.stringify(ver(d).filas.motor[0])).not.toContain('E-3')
  })

  it('el que espera dos turnos ocupa su lugar en la otra fila, y lo dice', () => {
    let d = corre(enFila(cola('a', 'b', 'c'), 'E-1', 0), 'E-1')
    d = bien(pedir(d, { proyecto: ALFA, encargo: 'chat' }, ['carpeta'], T))
    d = {
      ...d,
      pedidosChat: [],
      turnos: [...d.turnos, { que: 'carpeta', proyecto: ALFA, encargo: 'chat', desde: T, paso: 'dado' }],
    } as DatosEncargos
    // Le faltan los dos y los dos están tomados: espera primero la carpeta.
    d = enFila(enFila(d, 'E-2', 1, ['carpeta', 'pruebas']), 'E-3', 2)
    const v = ver(d).filas
    expect(v.carpeta.map((p) => [p.lugar, p.id])).toEqual([[1, 'E-2']])
    expect(v.pruebas.map((p) => [p.lugar, p.id, p.en])).toEqual([
      [1, 'E-2', 'carpeta'],
      [2, 'E-3', undefined],
    ])
  })

  it('una medida dice en su renglón y al Director qué espera, y que va a medir', () => {
    let d = dejarUno(cola('a'), 'x', { proyecto: BETA })
    d = corre(enFila(d, 'E-2', 0, ['motor']), 'E-2', 'motor', BETA)
    d = enFila(d, 'E-1', 1, ['carpeta', 'motor'], true)
    const dice = 'Espera el motor, para medir sin nada al lado: lo tiene «Lo de x»'
    expect(queEspera(d, 'E-1', situacion())).toBe(dice)
    expect(ver(d).filas.motor[0]?.porque).toBe(dice)
    expect(textoDeFrentes(d, ALFA, situacion(), [], T)).toContain(dice)
  })
})

describe('un frente abierto a mano, sin encargo', () => {
  const ficha = (ruta: string, mas: Partial<FichaSesion> = {}): FichaSesion => ({
    ruta,
    estado: 'trabajando',
    preguntas: [],
    motivo: null,
    deProyecto: ALFA,
    ...mas,
  })
  it('sale mientras su IA responde; el de un encargo, el chat y los de otro proyecto, no', () => {
    const a = ver(enFila(cola('a', 'b'), 'E-1', 1))
    const suya = 'D:\\a-mano'
    const copias = [
      { carpeta: suya, frente: 'mapa' },
      { carpeta: 'D:\\E-1', frente: 'a', deEncargo: true },
      { carpeta: 'D:\\E-2', frente: 'b', deEncargo: true },
      { carpeta: 'D:\\vieja', frente: 'ya-cerro', deEncargo: true },
    ]
    const mano = (...fs: FichaSesion[]) =>
      abiertasAMano(a, iasEnMarcha(fs, []), ALFA, copias).map((x) => [x.ruta, x.estado.e])
    expect(
      mano(
        ficha(suya, { frente: 'mapa' }),
        ficha('D:\\E-1'),
        ficha(ALFA),
        ficha('D:\\otra', { deProyecto: BETA }),
      ),
    ).toEqual([[suya, 'trabaja']])
    expect(mano(ficha(suya, { estado: 'terminada' }))).toEqual([])
    // E-2 arranca: su IA ya se ve y el encargo todavía no dice cuál es su copia.
    expect(mano(ficha('D:\\E-2'))).toEqual([])
    // Su encargo ya cerró y la IA sigue respondiendo, o le escribiste después: se ve, sin decir que lo abriste tú.
    expect(mano(ficha('D:\\vieja'))).toEqual([['D:\\vieja', 'trabaja']])
    const [vieja] = abiertasAMano(a, iasEnMarcha([ficha('D:\\vieja')], []), ALFA, copias)
    const [abierta] = abiertasAMano(a, iasEnMarcha([ficha(suya, { frente: 'mapa' })], []), ALFA, copias)
    expect([vieja?.cerrado, abierta?.cerrado]).toEqual([true, undefined])
    expect(mano(ficha(suya, { estado: 'terminada', fondo: ['Pruebas'] }))).toEqual([[suya, 'programa']])
  })
})
