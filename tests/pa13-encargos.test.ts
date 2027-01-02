// PA-I13 (En paralelo, parte 7; T-339, D-414): la cola y los turnos de los encargos, sin tocar nada. Cada caso de
// `docs/modulos/paralelo/encargos.md` › Las reglas, y `encargos.json` en disco.
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { corridasDeLaOrden, esSinVentana, sueleSerCorta } from '../src/main/core/cortas'
import {
  abiertoDe,
  alAbrir,
  anotarAlargadas,
  anotarReservas,
  type Borrador,
  CORRIDA,
  cambiar,
  cancelar,
  cerrar,
  cerroElDirector,
  claveDeRuta,
  copiaCerrada,
  copiaLimpia,
  corridasDe,
  type DatosEncargos,
  dejar,
  type Encargo,
  empezarADar,
  empezo,
  escribioElDirector,
  escribioElUsuario,
  escribirEncargos,
  fallaAlDar,
  GUARDAR_MS,
  leerEncargos,
  MAXIMO_VUELTAS,
  ordenarFila,
  type Paso,
  pedir,
  pedirQueSuelte,
  podar,
  porSoltar,
  problemaDeRuta,
  programaLanzado,
  programaTermino,
  type Quien,
  queEspera,
  queToca,
  type Recurso,
  type Resultado,
  SIN_ENCARGOS,
  type Situacion,
  soltar,
  terminoDeResponder,
  tomarRetenida,
  turnoDado,
  turnoNegado,
  turnosDe,
} from '../src/main/core/encargos'
import { ARCHIVO_ENCARGOS, ArchivoEncargos } from '../src/main/infra/encargos'
import { entrega } from './ayuda-cierre'

const ALFA = 'C:\\proyectos\\Alfa'
const BETA = 'C:\\proyectos\\Beta'
const CHAT: Quien = { proyecto: ALFA, encargo: 'chat' }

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
  ...mas,
})

function bien(r: Resultado): DatosEncargos {
  if (!r.ok) throw new Error(r.falta.join(' · '))
  return r.datos
}
const falta = (r: Resultado) => (r.ok ? [] : r.falta)

/** La cola con esos encargos: E-1, E-2… */
const cola = (...b: Borrador[]) => b.reduce((d, x, i) => bien(dejar(d, x, i + 1)), SIN_ENCARGOS)
const e = (d: DatosEncargos, id: string): Encargo => {
  const x = d.encargos.find((y) => y.id === id)
  if (!x) throw new Error(`no está ${id}`)
  return x
}
const de = (id: string, proyecto = ALFA): Quien => ({ proyecto, encargo: id })
const arrancar = (d: DatosEncargos, ...ids: string[]) =>
  ids.reduce((n, id) => empezo(n, id, { copia: `D:\\copias\\${e(n, id).frente}`, chat: `chat-${id}` }, 10), d)
/** Pide la carpeta (y el motor) y la recibe. */
const conCarpeta = (d: DatosEncargos, q: Quien, motor = false) =>
  turnoDado(
    empezarADar(bien(pedir(d, q, motor ? ['carpeta', 'motor'] : ['carpeta'], 20)), q, 21),
    q,
    true,
    22,
  )
const abre = (pasos: Paso[]) => pasos.flatMap((p) => (p.que === 'abrir' ? [p.encargo] : []))
const da = (pasos: Paso[]) => pasos.flatMap((p) => (p.que === 'dar' ? [p.quien.encargo] : []))
const programa = (id: string, turno: 'motor' | 'pruebas', pid = 100, proyecto = ALFA) => ({
  pid,
  nacio: 5,
  hijos: [],
  orden: 'armar.bat',
  carpeta: ALFA,
  proyecto,
  encargo: id,
  turno,
  salida: 'C:\\salida.txt',
})

describe('dejar un encargo', () => {
  it('rechaza el incompleto y dice todo lo que falta', () => {
    const r = dejar(SIN_ENCARGOS, borrador('', { titulo: ' ', lograr: '', comprobar: '', cambia: [] }), 1)
    expect(falta(r)).toHaveLength(5)
  })

  it('una ruta que sale del proyecto, entra en .git o no dice qué es, lo rechaza', () => {
    for (const mala of [
      '..\\otro',
      'src/../../x',
      'C:/x',
      '/x',
      '.git/config',
      'a/.GIT.',
      'GIT~1/x',
      'src/*',
      '',
      '.',
      'a. /b',
      'x:y',
    ]) {
      expect(problemaDeRuta(mala), mala).not.toBeNull()
      expect(dejar(SIN_ENCARGOS, borrador('armas', { cambia: [mala] }), 1).ok, mala).toBe(false)
    }
    for (const buena of ['src/armas/', 'Content\\Armas', './docs', '.gitignore', 'Mi carpeta/a.b'])
      expect(problemaDeRuta(buena), buena).toBeNull()
  })

  it('si entrega archivos, pide la hoja; dos no van al mismo lugar', () => {
    const entrega = [{ de: 'armas/a.fbx', a: 'Content/a.fbx' }]
    expect(falta(dejar(SIN_ENCARGOS, borrador('armas', { entrega }), 1))[0]).toContain('hoja')
    expect(dejar(SIN_ENCARGOS, borrador('armas', { entrega, hoja: 'docs/hoja.md', cambia: [] }), 1).ok).toBe(
      true,
    )
    const dos = [...entrega, { de: 'armas/b.fbx', a: 'content/A.fbx' }]
    expect(falta(dejar(SIN_ENCARGOS, borrador('armas', { entrega: dos, hoja: 'h.md' }), 1))[0]).toContain(
      'mismo lugar',
    )
  })

  it('no espera a uno que no está, se canceló o lo espera a él', () => {
    const d = cola(borrador('armas'), borrador('clima', { despuesDe: ['E-1'] }))
    expect(dejar(d, borrador('mapa', { despuesDe: ['E-9'] }), 1).ok).toBe(false)
    expect(falta(cambiar(d, 'E-1', { despuesDe: ['E-2'] }, 5))[0]).toContain('a su vez espera')
    const c = bien(cancelar(d, 'E-1', false, 5))
    expect(falta(dejar(c, borrador('mapa', { despuesDe: ['E-1'] }), 6))[0]).toContain('canceló')
  })

  it('cambiar uno en marcha no lo deja pisar un nivel de otro en marcha; el código, sí (D-415)', () => {
    const nivel = ['src/clima', 'Content/Mapa.umap']
    const d = arrancar(cola(borrador('armas'), borrador('clima', { cambia: nivel })), 'E-1', 'E-2')
    expect(falta(cambiar(d, 'E-1', { cambia: ['Content/Mapa.umap'] }, 5))[0]).toContain('Lo de clima')
    expect(cambiar(d, 'E-1', { cambia: ['src/clima/lluvia.ts'] }, 5).ok).toBe(true)
    expect(cambiar(d, 'E-1', { cambia: ['src/armas', 'src/sonido'] }, 5).ok).toBe(true)
  })
})

describe('cuándo arranca uno de la cola', () => {
  it('tres que no se pisan arrancan juntos', () => {
    expect(abre(queToca(cola(borrador('armas'), borrador('clima'), borrador('mapa')), situacion()))).toEqual([
      'E-1',
      'E-2',
      'E-3',
    ])
  })

  it('el que se pisa espera y no frena a los de atrás, sin mirar mayúsculas y contando lo que entrega', () => {
    const d = cola(
      borrador('armas', {
        cambia: [],
        entrega: [{ de: 'a.uasset', a: 'Content/Armas/a.uasset' }],
        hoja: 'h.md',
      }),
      borrador('manos', { cambia: ['content/armas'] }),
      borrador('clima'),
    )
    expect(abre(queToca(d, situacion()))).toEqual(['E-1', 'E-3'])
    expect(queEspera(arrancar(d, 'E-1'), 'E-2', situacion())).toContain('los dos cambian')
  })

  it('los que cambian el mismo código arrancan juntos; el mismo nivel o una carpeta de modelos, de a uno (D-415)', () => {
    const con = (cambia: string[]) => cola(borrador('manos', { cambia }), borrador('mapa', { cambia }))
    expect(abre(queToca(con(['Source/Partida.cpp', 'datos/juego.json']), situacion()))).toEqual([
      'E-1',
      'E-2',
    ])
    expect(abre(queToca(con(['Source']), situacion()))).toEqual(['E-1', 'E-2'])
    expect(abre(queToca(con(['Content/Casa.UMAP']), situacion()))).toEqual(['E-1'])
    const deAUno = new Set([claveDeRuta(ALFA, 'content/Armas')])
    expect(abre(queToca(con(['Content/Armas']), situacion({ deAUno })))).toEqual(['E-1'])
    expect(queEspera(arrancar(con(['Content/Casa.umap']), 'E-1'), 'E-2', situacion())).toContain(
      'no se puede mezclar',
    )
  })

  it('en otro proyecto, las mismas rutas no chocan', () => {
    const d = cola(borrador('armas'), borrador('armas', { proyecto: BETA }))
    expect(abre(queToca(d, situacion()))).toEqual(['E-1', 'E-2'])
  })

  it('espera a que el otro esté juntado, no solo hecho', () => {
    let d = arrancar(cola(borrador('armas'), borrador('clima', { despuesDe: ['E-1'] })), 'E-1')
    d = bien(cerrar(d, 'E-1', entrega('Listo'), true, 30))
    expect(abre(queToca(d, situacion()))).toEqual([])
    d = turnoDado(empezarADar(d, de('E-1'), 31), de('E-1'), false, 32)
    expect(abre(queToca(d, situacion()))).toEqual(['E-2'])
  })

  it('uno por frente, y no con una copia abierta por otra vía', () => {
    const d = cola(borrador('armas'), borrador('armas', { cambia: ['src/otra'] }))
    expect(abre(queToca(d, situacion()))).toEqual(['E-1'])
    const ajena = situacion({ copiasAjenas: [{ proyecto: 'c:/proyectos/alfa', frente: 'armas' }] })
    expect(queToca(d, ajena)).toEqual([])
  })

  it('cuenta el lugar, también el del avance solo de otros proyectos, y el uso', () => {
    const d = cola(borrador('armas'), borrador('clima'), borrador('mapa'))
    expect(abre(queToca(d, situacion({ aLaVez: 3, otrosTrabajando: 1 })))).toEqual(['E-1', 'E-2'])
    expect(queToca(d, situacion({ hayUso: false }))).toEqual([])
    expect(queEspera(d, 'E-1', situacion({ hayUso: false }))).toContain('uso')
  })

  it('uno quieto no ocupa lugar', () => {
    let d = arrancar(cola(borrador('armas'), borrador('clima')), 'E-1')
    d = bien(pedir(d, de('E-1'), ['carpeta'], 20))
    expect(abre(queToca(d, situacion({ aLaVez: 1, chatRespondiendo: [ALFA] })))).toEqual(['E-2'])
  })

  it('el que abrió un mensaje tuyo va antes que la cola', () => {
    const d = bien(dejar(cola(borrador('armas')), borrador('clima', { cambia: [], comprobar: '' }), 5, true))
    expect(abre(queToca(d, situacion({ aLaVez: 1 })))).toEqual(['E-2'])
  })

  it('no trabaja hasta que la conversación empezó', () => {
    const d = cola(borrador('armas'))
    queToca(d, situacion())
    expect(e(d, 'E-1').estado).toBe('cola')
    expect(e(arrancar(d, 'E-1'), 'E-1').estado).toBe('trabajando')
  })
})

describe('los turnos', () => {
  const dos = () => arrancar(cola(borrador('armas'), borrador('clima')), 'E-1', 'E-2')

  it('la carpeta y el motor se dan juntos o ninguno', () => {
    let d = arrancar(cola(borrador('armas'), borrador('clima', { proyecto: BETA })), 'E-1', 'E-2')
    d = conCarpeta(d, de('E-2', BETA), true)
    d = bien(pedir(d, de('E-1'), ['carpeta', 'motor'], 30))
    expect(da(queToca(d, situacion()))).toEqual([])
    expect(queEspera(d, 'E-1', situacion())).toContain('el motor')
    expect(turnosDe(empezarADar(d, de('E-1'), 31), de('E-1'))).toEqual([])
    d = bien(soltar(d, de('E-2', BETA), 'todo', 40))
    expect(queToca(d, situacion())).toContainEqual({
      que: 'dar',
      quien: de('E-1'),
      turnos: ['carpeta', 'motor'],
    })
  })

  it('una carpeta por proyecto, por orden de llegada', () => {
    let d = bien(pedir(dos(), de('E-2'), ['carpeta'], 20))
    d = bien(pedir(d, de('E-1'), ['carpeta'], 21))
    expect(da(queToca(d, situacion()))).toEqual(['E-2'])
  })

  it('el que no puede recibir todo no frena a los demás', () => {
    let d = arrancar(
      cola(borrador('armas'), borrador('clima'), borrador('mapa', { proyecto: BETA })),
      'E-1',
      'E-2',
      'E-3',
    )
    d = conCarpeta(d, de('E-3', BETA), true)
    d = bien(pedir(d, de('E-1'), ['carpeta', 'motor'], 30))
    d = bien(pedir(d, de('E-2'), ['carpeta'], 31))
    expect(da(queToca(d, situacion()))).toEqual(['E-2'])
  })

  it('espera a que el chat del proyecto calle; al chat, cuando pide él, no se le exige', () => {
    const responde = situacion({ chatRespondiendo: [ALFA] })
    const d = bien(pedir(dos(), de('E-1'), ['carpeta'], 20))
    expect(da(queToca(d, responde))).toEqual([])
    expect(da(queToca(bien(pedir(SIN_ENCARGOS, CHAT, ['carpeta'], 20)), responde))).toEqual(['chat'])
  })

  it('la copia tiene que estar quieta, salvo que sea su IA la que espera la respuesta', () => {
    const d = bien(pedir(dos(), de('E-1'), ['carpeta'], 20))
    const respondiendo = new Set(['E-1'])
    expect(da(queToca(d, situacion({ respondiendo })))).toEqual([])
    expect(da(queToca(d, situacion({ respondiendo, quienPide: de('E-1') })))).toEqual(['E-1'])
  })

  it('espera mientras Iridium usa la carpeta para otra cosa o el disco no deja', () => {
    const d = bien(pedir(dos(), de('E-1'), ['carpeta'], 20))
    expect(
      da(queToca(d, situacion({ ocupadas: [{ proyecto: ALFA, por: 'se está sincronizando' }] }))),
    ).toEqual([])
    const sinDisco = situacion({ trabados: new Map([['E-1', 'No hay lugar en el disco']]) })
    expect(da(queToca(d, sinDisco))).toEqual([])
    expect(queEspera(d, 'E-1', sinDisco)).toBe('No hay lugar en el disco')
  })

  /** E-1 pide la carpeta y las pruebas; detrás, E-2 pide solo las pruebas (T-438). */
  const conPruebas = () => {
    const d = bien(pedir(dos(), de('E-1'), ['carpeta', 'pruebas'], 20, 'uno.bat'))
    return bien(pedir(d, de('E-2'), ['pruebas'], 21, 'dos.bat'))
  }
  const quienes = (pasos: Paso[]) =>
    pasos.flatMap((p) => (p.que === 'dar' || p.que === 'lanzar' ? [p.quien.encargo] : []))

  it('lo apartado para quien se le prepara la carpeta no se da a otro, y se ve quién lo tiene (T-438)', () => {
    const d = conPruebas()
    expect(quienes(queToca(d, situacion()))).toEqual(['E-1'])
    const preparando = situacion({
      dandose: [ALFA],
      ocupadas: [{ proyecto: ALFA, por: 'se está preparando' }],
      apartados: [{ que: 'pruebas', ...de('E-1') }],
    })
    expect(quienes(queToca(d, preparando))).toEqual([])
    expect(queEspera(d, 'E-1', preparando)).toBe('Espera la carpeta: se está preparando')
    expect(queEspera(d, 'E-2', preparando)).toBe('Espera las pruebas: las tiene «Lo de armas»')
  })

  it('a quien espera algo corto se le guarda el lugar, con tope; a quien espera algo largo, no (T-438)', () => {
    const d = conPruebas()
    const responde = situacion({ chatRespondiendo: [ALFA] })
    const sincroniza = situacion({ ocupadas: [{ proyecto: ALFA, por: 'se está sincronizando' }] })
    const suya = situacion({ respondiendo: new Set(['E-1']) })
    for (const s of [responde, sincroniza, suya]) {
      expect(quienes(queToca(d, s))).toEqual([])
      expect(quienes(queToca(d, { ...s, sinReserva: new Set(['E-1']) }))).toEqual(['E-2'])
      // Además espera algo largo: no se le guarda nada.
      for (const largo of [{ hayUso: false }, { trabados: new Map([['E-1', 'No hay lugar']]) }])
        expect(anotarReservas(new Map(), d, { ...s, ...largo }, 100).size).toBe(0)
      expect(quienes(queToca(d, { ...s, trabados: new Map([['E-1', 'No hay lugar']]) }))).toEqual(['E-2'])
    }
    // Se prepara la carpeta de otro, que después la tiene: es largo.
    const otro = situacion({ dandose: [ALFA], ocupadas: [{ proyecto: ALFA, por: 'se está preparando' }] })
    expect(quienes(queToca(d, otro))).toEqual(['E-2'])
    const tomada = conCarpeta(
      arrancar(cola(borrador('armas'), borrador('clima'), borrador('mapa')), 'E-1', 'E-2', 'E-3'),
      de('E-3'),
    )
    let t = bien(pedir(tomada, de('E-1'), ['carpeta', 'pruebas'], 30, 'uno.bat'))
    t = bien(pedir(t, de('E-2'), ['pruebas'], 31, 'dos.bat'))
    expect(quienes(queToca(t, responde))).toEqual(['E-2'])
  })

  it('el tope corre mientras dure lo que espera, y vuelve a empezar la próxima vez (T-438)', () => {
    const d = conPruebas()
    const responde = situacion({ chatRespondiendo: [ALFA] })
    const una = anotarReservas(new Map(), d, responde, 100)
    expect([...una]).toEqual([['E-1', 100]])
    const vencida = { ...responde, sinReserva: new Set(['E-1']) }
    expect([...anotarReservas(una, d, vencida, 900)]).toEqual([['E-1', 100]])
    expect(anotarReservas(una, d, situacion(), 950).size).toBe(0)
  })

  it('lo guardado para uno del proyecto no le frena el motor a su chat (T-438)', () => {
    let d = bien(pedir(dos(), de('E-1'), ['carpeta', 'motor'], 20))
    d = bien(pedir(d, CHAT, ['carpeta', 'motor'], 21))
    expect(da(queToca(d, situacion({ chatRespondiendo: [ALFA] })))).toEqual(['chat'])
  })

  it('un motor tuyo abierto frena el motor, y la carpeta solo si se pisan', () => {
    const unreal = situacion({ motoresAjenos: [{ nombre: 'Unreal', proyecto: ALFA, carpeta: 'src/armas' }] })
    let d = bien(pedir(dos(), de('E-1'), ['carpeta'], 20))
    d = bien(pedir(d, de('E-2'), ['carpeta'], 21))
    expect(da(queToca(d, unreal))).toEqual(['E-2'])
    expect(queEspera(d, 'E-1', unreal)).toContain('cierres Unreal')
    const conMotor = bien(pedir(dos(), de('E-2'), ['carpeta', 'motor'], 20))
    expect(da(queToca(conMotor, situacion({ motoresAjenos: [{ nombre: 'Godot' }] })))).toEqual([])
  })

  it('si abres el tuyo mientras lo usa, avisa y le pide una sola vez que suelte', () => {
    const s = situacion({ motoresAjenos: [{ nombre: 'Unreal' }] })
    let d = conCarpeta(dos(), de('E-1'), true)
    expect(queToca(d, s)).toEqual([{ que: 'motor-abierto', encargo: 'E-1', motor: 'Unreal' }])
    d = pedirQueSuelte(d, 'E-1', 'Unreal')
    expect(queToca(d, s)).toEqual([
      { que: 'despertar', encargo: 'E-1', avisos: [{ por: 'soltar', detalle: 'Unreal' }] },
    ])
  })

  it('un corte a mitad de dar la carpeta la deja con dueño y se sigue', () => {
    const uno = arrancar(cola(borrador('armas')), 'E-1')
    let d = empezarADar(bien(pedir(uno, de('E-1'), ['carpeta'], 20)), de('E-1'), 21)
    d = alAbrir(leerEncargos(escribirEncargos(d)), 50)
    expect(e(d, 'E-1').estado).toBe('trabajando')
    expect(queToca(d, situacion())).toEqual([
      { que: 'dar', quien: de('E-1'), turnos: ['carpeta'], retoma: true },
    ])
    expect(queToca(d, situacion({ dandose: [ALFA] }))).toEqual([])
    d = turnoDado(d, de('E-1'), false, 60)
    expect(queToca(d, situacion())).toEqual([
      { que: 'despertar', encargo: 'E-1', avisos: [{ por: 'turno', parte: true }] },
    ])
  })

  it('si falla al llevar los archivos, prueba una vez más y después pasa al chat del proyecto', () => {
    let d = empezarADar(bien(pedir(dos(), de('E-1'), ['carpeta', 'motor'], 20)), de('E-1'), 21)
    d = fallaAlDar(d, de('E-1'), 'tomado', 22)
    expect(da(queToca(d, situacion()))).toEqual(['E-1'])
    d = fallaAlDar(d, de('E-1'), 'tomado', 23)
    expect(d.turnos).toEqual([{ que: 'carpeta', ...CHAT, desde: 21, paso: 'retenido' }])
    expect(e(d, 'E-1').estado).toBe('frenado')
    expect(queToca(d, situacion())).toEqual([])
    expect(bien(soltar(d, CHAT, 'todo', 30)).turnos).toEqual([])
  })

  it('no se puede quedar con el motor y esperar la carpeta', () => {
    let d = bien(pedir(dos(), de('E-1'), ['motor'], 20, 'armar.bat'))
    d = programaLanzado(d, programa('E-1', 'motor'), 21)
    expect(pedir(d, de('E-1'), ['carpeta'], 22).ok).toBe(false)
    expect(pedir(dos(), de('E-1'), ['motor'], 22).ok).toBe(false)
  })

  it('no suelta con un programa suyo abierto; al soltar la carpeta va también el motor, y quedan las huellas', () => {
    let d = conCarpeta(dos(), de('E-1'), true)
    d = programaLanzado(d, programa('E-1', 'motor'), 23)
    expect(falta(soltar(d, de('E-1'), 'todo', 24))[0]).toContain('armar.bat')
    d = programaTermino(d, { pid: 100, nacio: 5 }, 0, true, 25)
    expect(turnosDe(d, de('E-1'))).toHaveLength(2)
    d = bien(soltar(d, de('E-1'), 'todo', 26, { 'a.uasset': 'abc' }))
    expect(d.turnos).toEqual([])
    expect(e(d, 'E-1').huellas).toEqual({ 'a.uasset': 'abc' })
  })
})

describe('correr un programa', () => {
  const base = () => arrancar(cola(borrador('armas'), borrador('clima')), 'E-1', 'E-2')

  it('con el turno ocupado guarda la orden, la lanza cuando toca y despierta al terminar', () => {
    let d = programaLanzado(base(), programa('E-2', 'pruebas'), 20)
    d = bien(pedir(d, de('E-1'), ['pruebas'], 21, 'probar.bat'))
    expect(queToca(d, situacion())).toEqual([])
    d = programaTermino(d, { pid: 100, nacio: 5 }, 0, true, 22)
    expect(queToca(d, situacion())).toEqual([
      { que: 'lanzar', quien: de('E-1'), turno: 'pruebas', orden: 'probar.bat' },
    ])
    d = programaLanzado(d, { ...programa('E-1', 'pruebas', 101), orden: 'probar.bat' }, 23)
    expect(e(d, 'E-1').pide).toBeUndefined()
    d = programaTermino(d, { pid: 101, nacio: 5 }, 1, false, 24)
    expect(d.turnos).toEqual([])
    expect(e(d, 'E-1').avisos).toEqual([{ por: 'programa', detalle: 'probar.bat' }])
  })

  it('un número repetido por Windows no es el mismo programa', () => {
    const d = programaLanzado(base(), programa('E-1', 'pruebas'), 20)
    expect(programaTermino(d, { pid: 100, nacio: 999 }, 0, false, 21).turnos).toHaveLength(1)
  })

  it('el chat solo corre con la carpeta', () => {
    expect(pedir(base(), CHAT, ['motor'], 20, 'x').ok).toBe(false)
    expect(pedir(conCarpeta(base(), CHAT), CHAT, ['motor'], 30, 'x').ok).toBe(true)
  })
})

describe('la carpeta para una sola orden (PA-I29)', () => {
  const base = () => arrancar(cola(borrador('armas'), borrador('clima')), 'E-1', 'E-2')
  const pedida = (d = base(), id = 'E-1') => bien(pedir(d, de(id), ['carpeta', 'motor'], 20, 'armar.bat'))
  const dada = () => turnoDado(empezarADar(pedida(), de('E-1'), 21), de('E-1'), false, 22)

  it('se dan la carpeta y el motor juntos, se corre y al terminar se suelta todo', () => {
    let d = pedida()
    expect(queToca(d, situacion())).toEqual([{ que: 'dar', quien: de('E-1'), turnos: ['carpeta', 'motor'] }])
    d = dada()
    expect(d.turnos.map((t) => t.que)).toEqual(['carpeta', 'motor'])
    // No se lo despierta: todavía no hay nada que contarle. Tampoco se suelta antes de correr.
    expect(e(d, 'E-1').avisos).toEqual([])
    expect(porSoltar(d)).toEqual([])
    // Con lo suyo en la mano corre aunque se haya acabado el uso: una orden no gasta.
    expect(queToca(d, situacion({ hayUso: false }))).toEqual([
      { que: 'lanzar', quien: de('E-1'), turno: 'motor', orden: 'armar.bat' },
    ])
    d = programaLanzado(d, programa('E-1', 'motor'), 23)
    expect(d.programas[0]?.suelta).toBe(true)
    expect(porSoltar(d)).toEqual([])
    expect(leerEncargos(escribirEncargos(d))).toEqual(d)
    d = programaTermino(d, { pid: 100, nacio: 5 }, 0, false, 24)
    expect(d.turnos.map((t) => t.que)).toEqual(['carpeta'])
    expect(porSoltar(d)).toEqual([de('E-1')])
    expect(bien(soltar(d, de('E-1'), 'todo', 25)).turnos).toEqual([])
  })

  it('si el motor está ocupado, no toma la carpeta sola', () => {
    const d = pedida(programaLanzado(base(), programa('E-2', 'motor'), 19))
    expect(queToca(d, situacion())).toEqual([])
    expect(queEspera(d, 'E-1', situacion())).toContain('el motor')
  })

  it('si lo detienes antes de que corra, la carpeta se suelta; si pide la carpeta para trabajar, no', () => {
    const quieto = terminoDeResponder(dada(), 'E-1', { como: 'detenida' }, 23)
    expect(e(quieto, 'E-1').estado).toBe('frenado')
    expect(porSoltar(quieto)).toEqual([de('E-1')])

    const corre = programaLanzado(dada(), programa('E-1', 'motor'), 23)
    const suya = programaTermino(
      bien(pedir(corre, de('E-1'), ['carpeta'], 24)),
      { pid: 100, nacio: 5 },
      0,
      true,
      25,
    )
    expect(porSoltar(suya)).toEqual([])
    expect(turnosDe(suya, de('E-1')).map((t) => t.que)).toEqual(['carpeta', 'motor'])
  })

  it('no se pide con la carpeta en la mano, con algo corriendo ni desde el chat', () => {
    const orden = (d: DatosEncargos, q: Quien) => pedir(d, q, ['carpeta', 'motor'], 30, 'x')
    expect(orden(conCarpeta(base(), de('E-1')), de('E-1')).ok).toBe(false)
    expect(orden(programaLanzado(base(), programa('E-1', 'pruebas'), 20), de('E-1')).ok).toBe(false)
    expect(orden(base(), CHAT).ok).toBe(false)
  })

  it('cancelado mientras corre, la carpeta pasa al chat y no se suelta sola', () => {
    const d = bien(cancelar(programaLanzado(dada(), programa('E-1', 'motor'), 23), 'E-1', false, 24))
    expect(d.turnos.find((t) => t.que === 'carpeta')).toEqual({
      que: 'carpeta',
      ...CHAT,
      desde: 21,
      paso: 'retenido',
    })
  })
})

describe('el lugar de uno devuelto (PA-I29)', () => {
  const base = () => arrancar(cola(borrador('armas'), borrador('clima')), 'E-1', 'E-2')
  const devuelto = (d: DatosEncargos, contesto = true) =>
    turnoNegado(empezarADar(d, de('E-1'), 21), de('E-1'), 'el proyecto cambió', contesto, 22)

  it('al volver a pedir la carpeta va antes que el que llegó mientras arreglaba', () => {
    let d = devuelto(bien(pedir(base(), de('E-1'), ['carpeta'], 20)))
    // Mientras arregla no frena a nadie: el otro entra si está libre.
    d = bien(pedir(d, de('E-2'), ['carpeta'], 30))
    expect(da(queToca(d, situacion()))).toEqual(['E-2'])
    d = bien(pedir(d, de('E-1'), ['carpeta'], 40))
    expect(da(queToca(d, situacion()))).toEqual(['E-1'])
    expect(leerEncargos(escribirEncargos(d))).toEqual(d)
    // Al recibirla, el lugar se gastó: la próxima vez hace la fila.
    d = turnoDado(empezarADar(d, de('E-1'), 41), de('E-1'), true, 42)
    d = bien(pedir(bien(soltar(d, de('E-1'), 'todo', 43)), de('E-1'), ['carpeta'], 44))
    expect(da(queToca(d, situacion()))).toEqual(['E-2'])
  })

  it('vale para el que ya había cerrado, y para una orden', () => {
    let d = bien(cerrar(base(), 'E-1', entrega('Listo'), true, 20))
    d = empezo(devuelto(d, false), 'E-1', {}, 23)
    d = bien(pedir(d, de('E-2'), ['carpeta'], 30))
    expect(da(queToca(bien(cerrar(d, 'E-1', entrega('Listo'), true, 40)), situacion()))).toEqual(['E-1'])
    expect(da(queToca(bien(pedir(d, de('E-1'), ['carpeta', 'motor'], 40, 'x.bat')), situacion()))).toEqual([
      'E-1',
    ])
  })
})

describe('cuando la IA termina de responder', () => {
  const uno = () => arrancar(cola(borrador('armas'), borrador('armas', { titulo: 'El otro' })), 'E-1')

  it('cerró: Iridium pide la carpeta por él, junta y sigue el próximo del frente en la misma copia', () => {
    let d = bien(cerrar(uno(), 'E-1', entrega('Listo'), true, 20))
    expect(queToca(d, situacion({ hayUso: false }))).toEqual([
      { que: 'dar', quien: de('E-1'), turnos: ['carpeta'] },
    ])
    d = turnoDado(empezarADar(d, de('E-1'), 21), de('E-1'), false, 22)
    expect(d.turnos).toEqual([])
    expect(queToca(d, situacion())).toEqual([{ que: 'abrir', encargo: 'E-2' }])
    d = arrancar(d, 'E-2')
    expect(e(d, 'E-1').copia).toBeUndefined()
    d = bien(cerrar(d, 'E-2', entrega('Listo'), false, 30))
    const copia = 'D:\\copias\\armas'
    expect(queToca(d, situacion())).toEqual([{ que: 'cerrar-copia', encargo: 'E-2', copia }])
    expect(queToca(copiaCerrada(d, copia), situacion())).toEqual([])
  })

  it('no se cierra con la carpeta ni con un programa abierto', () => {
    expect(falta(cerrar(conCarpeta(uno(), de('E-1')), 'E-1', entrega('x'), true, 30))[0]).toContain('carpeta')
    const d = programaLanzado(uno(), programa('E-1', 'pruebas'), 20)
    expect(falta(cerrar(d, 'E-1', entrega('x'), true, 30))[0]).toContain('armar.bat')
  })

  it('si pidió un turno, tiene un programa o algo de fondo, espera', () => {
    const pide = bien(pedir(uno(), de('E-1'), ['carpeta'], 20))
    const corre = programaLanzado(uno(), programa('E-1', 'pruebas'), 20)
    const enFila = structuredClone(pide)
    e(enFila, 'E-1').enFila = true
    for (const [d, queda] of [
      [pide, enFila],
      [corre, corre],
    ] as const) {
      expect(terminoDeResponder(d, 'E-1', { como: 'bien' }, 30)).toEqual(queda)
      expect(terminoDeResponder(d, 'E-1', { como: 'corte' }, 30)).toEqual(queda)
    }
    expect(terminoDeResponder(uno(), 'E-1', { como: 'bien', deFondo: true }, 30)).toEqual(uno())
  })

  it('si no espera nada, se le pide una vez que cierre; después se frena, y a la segunda no se lanza más', () => {
    const sinCerrar = (x: DatosEncargos) => {
      let d = terminoDeResponder(x, 'E-1', { como: 'bien' }, 30)
      expect(queToca(d, situacion())).toEqual([
        { que: 'despertar', encargo: 'E-1', avisos: [{ por: 'cerrar' }] },
      ])
      d = empezo(d, 'E-1', {}, 31)
      return terminoDeResponder(d, 'E-1', { como: 'bien' }, 32)
    }
    let d = sinCerrar(conCarpeta(uno(), de('E-1')))
    expect(e(d, 'E-1')).toMatchObject({ estado: 'frenado', frenadoPor: 'sin-cerrar', frenos: 1 })
    expect(d.turnos[0]).toMatchObject({ encargo: 'E-1', paso: 'retenido' })
    expect(queToca(d, situacion())).toEqual([{ que: 'retomar', encargo: 'E-1' }])
    d = sinCerrar(empezo(d, 'E-1', {}, 40))
    expect(queToca(d, situacion())).toEqual([])
    // Una carpeta nunca queda sin salida: la tiene el chat del proyecto.
    expect(d.turnos[0]).toMatchObject({ encargo: 'chat', paso: 'retenido' })
    expect(queEspera(d, 'E-1', situacion())).toContain('dos veces')
  })

  it('si lo detuviste, espera tu mensaje con la carpeta retenida, y no cuenta como freno', () => {
    let d = terminoDeResponder(conCarpeta(uno(), de('E-1'), true), 'E-1', { como: 'detenida' }, 30)
    expect(e(d, 'E-1')).toMatchObject({ frenadoPor: 'usuario', frenos: 0 })
    expect(d.turnos.map((t) => [t.que, t.paso])).toEqual([['carpeta', 'retenido']])
    expect(queToca(d, situacion())).toEqual([])
    expect(bien(tomarRetenida(d, ALFA, 31)).turnos[0]?.encargo).toBe('chat')
    expect(abiertoDe(d, ALFA, 'armas')?.id).toBe('E-1')
    d = escribioElUsuario(d, 'E-1', 32)
    expect(e(d, 'E-1').estado).toBe('trabajando')
    expect(d.turnos[0]?.paso).toBe('dado')
  })

  it('si lo detienes mientras se le da la carpeta, se termina de dar y queda retenida', () => {
    let d = empezarADar(bien(pedir(uno(), de('E-1'), ['carpeta'], 20)), de('E-1'), 21)
    d = terminoDeResponder(d, 'E-1', { como: 'detenida' }, 22)
    expect(d.turnos[0]?.paso).toBe('dando')
    expect(turnoDado(d, de('E-1'), false, 23).turnos[0]?.paso).toBe('retenido')
  })

  it('un corte vuelve primero, con su chat y su carpeta, y no cuenta como freno; el motor, solo con su programa', () => {
    let d = bien(dejar(uno(), borrador('clima'), 5))
    d = terminoDeResponder(conCarpeta(d, de('E-1'), true), 'E-1', { como: 'corte' }, 30)
    expect(e(d, 'E-1')).toMatchObject({ estado: 'cola', cortado: true, frenos: 0, chat: 'chat-E-1' })
    expect(d.turnos.map((t) => t.que)).toEqual(['carpeta'])
    expect(queToca(d, situacion({ aLaVez: 1 }))).toEqual([{ que: 'retomar', encargo: 'E-1' }])
  })

  it('con el chat perdido, se prueba una vez en uno nuevo', () => {
    const d = terminoDeResponder(uno(), 'E-1', { como: 'error', sinChat: true }, 30)
    expect(e(d, 'E-1').chat).toBeUndefined()
    expect(queToca(d, situacion())).toEqual([{ que: 'retomar', encargo: 'E-1' }])
    const otra = terminoDeResponder(empezo(d, 'E-1', {}, 31), 'E-1', { como: 'error' }, 32)
    expect(queToca(otra, situacion())).toEqual([])
  })

  it('uno cerrado que choca al juntar no cuenta como hecho: lo resuelve su frente, y no sin fin', () => {
    let d = uno()
    for (let i = 0; i < MAXIMO_VUELTAS; i++) {
      d = empezarADar(bien(cerrar(d, 'E-1', entrega('Listo'), true, 20)), de('E-1'), 21)
      d = turnoNegado(d, de('E-1'), 'choca en a.ts', false, 22)
      expect(d.turnos).toEqual([])
      expect(e(d, 'E-1')).toMatchObject({
        estado: 'trabajando',
        avisos: [{ por: 'negado', detalle: 'choca en a.ts' }],
      })
      d = empezo(d, 'E-1', {}, 23)
    }
    d = turnoNegado(bien(cerrar(d, 'E-1', entrega('Listo'), true, 24)), de('E-1'), 'choca', false, 25)
    expect(e(d, 'E-1').estado).toBe('frenado')
    expect(queToca(d, situacion())).toEqual([])
  })
})

describe('mientras se abre la copia de uno', () => {
  it('el que cambia el mismo modelo ya lo espera; el que no, arranca', () => {
    const d = cola(
      borrador('armas', { cambia: ['src/comun'] }),
      borrador('mapa', { cambia: ['src/comun/a.fbx'] }),
      borrador('sonido'),
    )
    const s = situacion({ respondiendo: new Set(['E-1']) })
    expect(queToca(d, s)).toEqual([{ que: 'abrir', encargo: 'E-3' }])
    expect(queEspera(d, 'E-2', s)).toContain('los dos cambian')
  })
})

describe('cancelar', () => {
  const uno = () => arrancar(cola(borrador('armas'), borrador('armas', { titulo: 'El otro' })), 'E-1')

  it('sin empezar, sale de la cola y sigue el otro', () => {
    const d = bien(cancelar(cola(borrador('armas'), borrador('armas')), 'E-1', false, 5))
    expect(queToca(d, situacion())).toEqual([{ que: 'abrir', encargo: 'E-2' }])
  })

  it('sin conservar, aparta lo hecho antes de seguir y la carpeta pasa al chat', () => {
    let d = bien(cancelar(conCarpeta(uno(), de('E-1')), 'E-1', false, 30))
    expect(d.turnos[0]).toMatchObject({ encargo: 'chat', paso: 'retenido' })
    expect(queToca(d, situacion({ respondiendo: new Set(['E-1']) }))).toEqual([])
    expect(queToca(d, situacion())).toEqual([{ que: 'limpiar-copia', encargo: 'E-1' }])
    d = copiaLimpia(d, 'E-1')
    expect(queToca(d, situacion())).toEqual([{ que: 'abrir', encargo: 'E-2' }])
  })

  it('conservando, se junta; si choca, se aparta', () => {
    const d = bien(cancelar(uno(), 'E-1', true, 30))
    expect(da(queToca(d, situacion()))).toEqual(['E-1'])
    const dando = empezarADar(d, de('E-1'), 31)
    expect(abre(queToca(turnoDado(dando, de('E-1'), false, 32), situacion()))).toEqual(['E-2'])
    expect(queToca(turnoNegado(dando, de('E-1'), 'choca', false, 32), situacion())[0]?.que).toBe(
      'limpiar-copia',
    )
  })

  it('si se cancela mientras se daba la carpeta, terminar de darla no se la devuelve', () => {
    let d = empezarADar(bien(pedir(uno(), de('E-1'), ['carpeta'], 20)), de('E-1'), 21)
    d = bien(cancelar(d, 'E-1', false, 22))
    expect(turnoDado(d, de('E-1'), false, 23)).toEqual(d)
  })

  it('uno ya junto no se cancela', () => {
    expect(cancelar(bien(cerrar(uno(), 'E-1', entrega('Listo'), false, 20)), 'E-1', true, 21).ok).toBe(false)
  })
})

describe('las pruebas, de a una por proyecto (T-464)', () => {
  const GAMA = 'D:\\Proyectos\\Gama'
  const tres = () =>
    arrancar(
      cola(
        borrador('a'),
        borrador('b'),
        borrador('x', { proyecto: BETA }),
        borrador('y', { proyecto: BETA }),
        borrador('z', { proyecto: GAMA }),
      ),
      'E-1',
      'E-2',
      'E-3',
      'E-4',
      'E-5',
    )
  const DE: Record<string, string> = { 'E-3': BETA, 'E-4': BETA, 'E-5': GAMA }
  const quien = (id: string) => de(id, DE[id] ?? ALFA)
  const pide = (d: DatosEncargos, id: string, t: number, sola = false) =>
    bien(pedir(d, quien(id), ['pruebas'], t, `${id}.bat`, undefined, sola))
  const corre = (d: DatosEncargos, id: string, pid: number, turno: 'motor' | 'pruebas' = 'pruebas') =>
    programaLanzado(d, { ...programa(id, turno, pid, DE[id] ?? ALFA), orden: `${id}.bat` }, pid)
  const lanza = (d: DatosEncargos) =>
    queToca(d, situacion()).flatMap((p) => (p.que === 'lanzar' ? [p.quien.encargo] : []))

  it('dos proyectos corren a la vez, dos frentes del mismo no, y un tercer proyecto espera', () => {
    let d = pide(pide(pide(pide(tres(), 'E-1', 20), 'E-2', 21), 'E-3', 22), 'E-5', 23)
    expect(lanza(d)).toEqual(['E-1', 'E-3'])
    d = corre(corre(d, 'E-1', 100), 'E-3', 101)
    expect(d.turnos.map((t) => t.proyecto)).toEqual([ALFA, BETA])
    expect(lanza(d)).toEqual([])
    expect(queEspera(d, 'E-2', situacion())).toBe('Espera las pruebas: las tiene «Lo de a»')
    expect(queEspera(d, 'E-5', situacion())).toContain('Espera las pruebas')
    expect(leerEncargos(escribirEncargos(d))).toEqual(d)
    // Termina la de Beta: sigue Gama, no el segundo de Alfa.
    expect(lanza(programaTermino(d, { pid: 101, nacio: 5 }, 0, true, 200))).toEqual(['E-5'])
  })

  it('una medida espera a lo que corre, y mientras espera o corre nadie empieza otra', () => {
    let d = corre(pide(tres(), 'E-1', 20), 'E-1', 100)
    d = pide(pide(d, 'E-3', 21, true), 'E-5', 22)
    expect(lanza(d)).toEqual([])
    expect(queEspera(d, 'E-3', situacion())).toContain('mide sin nada al lado')
    expect(queEspera(d, 'E-5', situacion())).toContain('va a medir')
    expect(leerEncargos(escribirEncargos(d))).toEqual(d)
    d = programaTermino(d, { pid: 100, nacio: 5 }, 0, true, 200)
    expect(lanza(d)).toEqual(['E-3'])
    d = corre(d, 'E-3', 101)
    expect(d.programas.at(-1)?.sola).toBe(true)
    expect(lanza(d)).toEqual([])
    expect(lanza(programaTermino(d, { pid: 101, nacio: 5 }, 0, true, 300))).toEqual(['E-5'])
  })

  it('una medida que espera al motor no frena a los demás', () => {
    let d = conCarpeta(tres(), quien('E-1'), true)
    d = corre(d, 'E-1', 100, 'motor')
    d = pide(pide(d, 'E-3', 21, true), 'E-5', 22)
    expect(lanza(d)).toEqual(['E-5'])
  })
})

describe('quien mide no retiene el motor esperando (T-474)', () => {
  const HORA = 60 * 60_000
  const DE: Record<string, string> = { 'E-4': BETA, 'E-5': BETA }
  const quien = (id: string) => de(id, DE[id] ?? ALFA)
  /** E-1 a E-3 de Alfa, E-4 y E-5 de Beta. */
  const cinco = () =>
    arrancar(
      cola(
        borrador('a'),
        borrador('b'),
        borrador('c'),
        borrador('x', { proyecto: BETA }),
        borrador('y', { proyecto: BETA }),
      ),
      'E-1',
      'E-2',
      'E-3',
      'E-4',
      'E-5',
    )
  const pide = (d: DatosEncargos, id: string, t: number, con: Recurso[], sola = false) =>
    bien(pedir(d, quien(id), con, t, `${id}.bat`, undefined, sola))
  const corre = (d: DatosEncargos, id: string, pid: number, turno: 'motor' | 'pruebas' = 'pruebas') =>
    programaLanzado(d, { ...programa(id, turno, pid, DE[id] ?? ALFA), orden: `${id}.bat` }, pid)
  const termina = (d: DatosEncargos, pid: number, t = 500) =>
    programaTermino(d, { pid, nacio: 5 }, 0, true, t)
  const s = (mas: Partial<Situacion> = {}) => situacion({ ahora: 600, ...mas })
  const toca = (d: DatosEncargos, mas: Partial<Situacion> = {}) =>
    queToca(d, s(mas)).flatMap((p) =>
      p.que === 'lanzar' || p.que === 'dar' ? [`${p.que} ${p.quien.encargo}`] : [],
    )
  const TODO: Recurso[] = ['carpeta', 'motor']
  /** E-2 mide con la carpeta y el motor, y es la primera; detrás, unas pruebas de Beta y otra orden del motor. */
  const fila = (d = cinco()) =>
    pide(pide(pide(d, 'E-2', 20, TODO, true), 'E-4', 21, ['pruebas']), 'E-3', 22, ['motor'])

  it('elegida la medida, en esa misma vuelta no empieza nadie más', () => {
    expect(toca(fila())).toEqual(['dar E-2'])
  })

  it('mientras se le prepara la carpeta, y hasta que corre, nadie se cuela', () => {
    const preparando = {
      dandose: [ALFA],
      ocupadas: [{ proyecto: ALFA, por: 'se está preparando' }],
      apartados: [{ que: 'motor' as const, ...quien('E-2') }],
    }
    expect(toca(fila(), preparando)).toEqual([])
    expect(queEspera(fila(), 'E-4', s(preparando))).toContain('va a medir')
    const dando = empezarADar(fila(), quien('E-2'), 30)
    expect(toca(dando, preparando)).toEqual([])
    // Al reabrir Iridium a mitad de la preparación, tampoco.
    expect(toca(dando)).toEqual(['dar E-2'])
    const dado = turnoDado(dando, quien('E-2'), false, 40)
    expect(toca(dado)).toEqual(['lanzar E-2'])
    // Ni uno que estaba antes en la fila.
    expect(toca(pide(dado, 'E-5', 1, ['pruebas']))).toEqual(['lanzar E-2'])
    expect(toca(corre(dado, 'E-2', 100, 'motor'))).toEqual([])
  })

  it('mientras corre algo ajeno no recibe nada; no empieza otra pesada y arranca al terminar la que corre', () => {
    let d = corre(cinco(), 'E-5', 100)
    d = fila(d)
    expect(toca(d)).toEqual([])
    expect(queEspera(d, 'E-2', s())).toBe(
      'Espera a que termine lo que corre «Lo de y»: mide sin nada al lado, y mientras tanto no empieza otra orden',
    )
    expect(queEspera(d, 'E-4', s())).toContain('Espera')
    expect(queEspera(d, 'E-3', s())).toBe('Espera a «Lo de b»: va a medir sin nada al lado')
    expect(toca(termina(d, 100))).toEqual(['dar E-2'])
  })

  it('mientras espera, quien trabaja a mano usa la carpeta y el motor; pasada una hora, se le guardan', () => {
    const d = bien(pedir(fila(corre(cinco(), 'E-5', 100)), quien('E-1'), TODO, 30))
    expect(toca(d)).toEqual(['dar E-1'])
    expect(toca(d, { ahora: 20 + HORA })).toEqual([])
    expect(queEspera(d, 'E-1', s({ ahora: 20 + HORA }))).toBe(
      'Espera la carpeta: le toca antes a «Lo de b», que va a medir',
    )
  })

  it('con el motor en uso espera sin frenar a nadie, y lo dice; cuando termina, le toca', () => {
    let d = fila(corre(conCarpeta(cinco(), quien('E-5'), true), 'E-5', 100, 'motor'))
    expect(toca(d)).toEqual(['lanzar E-4'])
    d = corre(d, 'E-4', 101)
    expect(queEspera(d, 'E-2', s())).toBe('Espera el motor, para medir sin nada al lado: lo tiene «Lo de y»')
    // Suelta el motor con las pruebas de Beta en marcha: no empieza otra orden, y al terminar arranca.
    d = bien(soltar(termina(d, 100), quien('E-5'), 'todo', 501))
    expect(toca(d)).toEqual([])
    expect(toca(termina(d, 101))).toEqual(['dar E-2'])
  })

  it('la carpeta dada para una orden que corre, o que se está soltando, no le quita el lugar', () => {
    let d = pide(cinco(), 'E-1', 10, ['carpeta', 'pruebas'])
    d = turnoDado(empezarADar(d, quien('E-1'), 11), quien('E-1'), false, 12)
    // Ya recibió lo suyo: la medida espera a que corra, y no la frena.
    d = fila(d)
    expect(toca(d)).toEqual(['lanzar E-1'])
    d = corre(d, 'E-1', 100)
    expect(toca(d)).toEqual([])
    d = termina(d, 100)
    expect(porSoltar(d)).toEqual([quien('E-1')])
    expect(toca(d)).toEqual([])
    expect(toca(bien(soltar(d, quien('E-1'), 'todo', 502)))).toEqual(['dar E-2'])
  })

  it('no arranca entre que otro es elegido para su orden y la corre', () => {
    const d = pide(pide(cinco(), 'E-1', 10, ['carpeta', 'pruebas']), 'E-4', 20, ['pruebas'], true)
    expect(toca(d)).toEqual(['dar E-1'])
    const preparando = {
      dandose: [ALFA],
      ocupadas: [{ proyecto: ALFA, por: 'se está preparando' }],
      apartados: [{ que: 'pruebas' as const, ...quien('E-1') }],
    }
    expect(toca(d, preparando)).toEqual([])
    expect(queEspera(d, 'E-4', s(preparando))).toContain('lo que corre «Lo de a»')
  })

  it('un rato corto de su chat no le quita el lugar, y pasado el tope sí', () => {
    const d = fila(corre(cinco(), 'E-5', 100))
    const chat = { chatRespondiendo: [ALFA] }
    expect(toca(d, chat)).toEqual([])
    expect(toca(termina(d, 100), chat)).toEqual([])
    expect(toca(termina(d, 100), { ...chat, sinReserva: new Set(['E-2']) })).toEqual([
      'lanzar E-4',
      'lanzar E-3',
    ])
  })

  it('si al recibir la carpeta ya corre otra, la suelta y vuelve a la fila en su lugar', () => {
    let d = turnoDado(empezarADar(fila(), quien('E-2'), 30), quien('E-2'), false, 40)
    expect(porSoltar(d)).toEqual([])
    d = corre(d, 'E-4', 100)
    expect(toca(d)).toEqual([])
    expect(porSoltar(d)).toEqual([quien('E-2')])
    d = bien(soltar(d, quien('E-2'), 'todo', 50, undefined, true))
    expect(turnosDe(d, quien('E-2'))).toEqual([])
    expect(e(d, 'E-2').pide).toMatchObject({ turnos: TODO, desde: 20, orden: 'E-2.bat', sola: true })
    expect(leerEncargos(escribirEncargos(d))).toEqual(d)
    expect(toca(d)).toEqual([])
    expect(toca(termina(d, 100))).toEqual(['dar E-2'])
  })

  it('dos medidas no se esperan entre sí', () => {
    let d = pide(pide(cinco(), 'E-2', 20, TODO, true), 'E-4', 21, ['carpeta', 'pruebas'], true)
    expect(toca(d)).toEqual(['dar E-2'])
    // La preparación de la primera pasó su tope y la otra recibió lo suyo: corre una, y la otra vuelve a la fila.
    for (const id of ['E-2', 'E-4']) d = turnoDado(empezarADar(d, quien(id), 30), quien(id), false, 40)
    expect(toca(d)).toEqual(['lanzar E-2'])
    expect(porSoltar(corre(d, 'E-2', 100, 'motor'))).toEqual([quien('E-4')])
  })

  it('con la cola de su proyecto frenada, no frena a los otros', () => {
    const d = turnoDado(empezarADar(fila(), quien('E-2'), 30), quien('E-2'), false, 40)
    expect(toca({ ...d, frenadas: [ALFA] })).toEqual(['lanzar E-4'])
  })

  it('sin `sola`, todo sigue igual', () => {
    const d = pide(pide(cinco(), 'E-2', 20, TODO), 'E-4', 21, ['pruebas'])
    expect(toca(d)).toEqual(['dar E-2', 'lanzar E-4'])
    const dado = turnoDado(empezarADar(d, quien('E-2'), 30), quien('E-2'), false, 40)
    expect(porSoltar(corre(dado, 'E-4', 100))).toEqual([])
    expect(toca(corre(dado, 'E-4', 100))).toEqual(['lanzar E-2'])
  })
})

describe('las pruebas cortas, por un lugar aparte (T-443)', () => {
  const MIN = 60_000
  const GAMA = 'D:\\Proyectos\\Gama'
  const CORTA = 'pnpm vitest run tests/corta.test.ts'
  const DE: Record<string, string> = { 'E-4': BETA, 'E-5': BETA, 'E-6': GAMA }
  const quien = (id: string) => de(id, DE[id] ?? ALFA)
  /** E-1 a E-3 de Alfa, E-4 y E-5 de Beta y E-6 de Gama; la corta tardó eso, en cada uno de los tres. */
  const seis = (...corridas: [minutos: number, codigo: number | null][]) => {
    const d = arrancar(
      cola(
        borrador('a'),
        borrador('b'),
        borrador('c'),
        borrador('x', { proyecto: BETA }),
        borrador('y', { proyecto: BETA }),
        borrador('z', { proyecto: GAMA }),
      ),
      'E-1',
      'E-2',
      'E-3',
      'E-4',
      'E-5',
      'E-6',
    )
    for (const id of ['E-1', 'E-4', 'E-6'])
      corridas.forEach(([minutos, codigo], i) => {
        const desde = i * 60 * MIN
        e(d, id).historia.push(
          { cuando: desde, que: `corre: ${CORTA}` },
          {
            cuando: desde + minutos * MIN,
            que: `terminó: ${CORTA}${codigo === null ? '' : ` (${codigo})`}`,
          },
        )
      })
    return d
  }
  const conHistoria = () => seis([1, 0], [2, 0])
  const pide = (d: DatosEncargos, id: string, t: number, orden = CORTA, sola = false) =>
    bien(pedir(d, quien(id), ['pruebas'], t, orden, undefined, sola))
  const lanzados = (d: DatosEncargos, mas: Partial<Situacion> = {}) =>
    queToca(d, situacion(mas)).flatMap((p) => (p.que === 'lanzar' ? [p] : []))
  const lanza = (d: DatosEncargos, mas: Partial<Situacion> = {}) =>
    lanzados(d, mas).map((p) => `${p.quien.encargo}${p.corta ? ' corta' : ''}`)
  let pid = 1000
  /** Lanza todo lo que toca, como Iridium. */
  const correTodo = (d: DatosEncargos, ahora: number) =>
    lanzados(d).reduce(
      (n, p) =>
        programaLanzado(
          n,
          {
            ...programa(p.quien.encargo, p.turno, pid++, p.quien.proyecto),
            nacio: ahora,
            orden: p.orden,
          },
          ahora,
          p.corta === true,
        ),
      d,
    )
  const termina = (d: DatosEncargos, id: string, ahora: number) => {
    const p = d.programas.find((x) => x.encargo === id && x.termino === undefined)
    if (!p) throw new Error(`${id} no corre`)
    return programaTermino(d, p, 0, true, ahora)
  }
  const conLarga = () => correTodo(pide(conHistoria(), 'E-1', 20, 'pnpm test'), 1000 * MIN)

  it('una corta entra con una larga corriendo; otra corta y otra larga esperan', () => {
    let d = pide(pide(conLarga(), 'E-2', 21), 'E-3', 22)
    expect(lanza(d)).toEqual(['E-2 corta'])
    d = correTodo(d, 1001 * MIN)
    expect(lanza(d)).toEqual([])
    expect(queEspera(d, 'E-3', situacion())).toBe('Espera las pruebas: las tiene «Lo de a»')
    expect(leerEncargos(escribirEncargos(d))).toEqual(d)
    // La segunda entra al terminar la primera, con la larga todavía corriendo.
    expect(lanza(termina(d, 'E-2', 1002 * MIN))).toEqual(['E-3 corta'])
    const larga = pide(correTodo(pide(conLarga(), 'E-2', 21), 1001 * MIN), 'E-3', 22, 'pnpm test')
    expect(lanza(larga)).toEqual([])
    expect(lanza(termina(larga, 'E-2', 1002 * MIN))).toEqual([])
    expect(lanza(termina(larga, 'E-1', 1002 * MIN))).toEqual(['E-3'])
  })

  it('hay una sola corta en toda la PC, aparte del tope de dos proyectos', () => {
    let d = correTodo(pide(conLarga(), 'E-4', 21, 'pnpm test'), 1000 * MIN)
    d = pide(pide(d, 'E-6', 22), 'E-2', 23)
    expect(lanza(d)).toEqual(['E-6 corta'])
    d = correTodo(d, 1001 * MIN)
    expect(d.programas.map((p) => p.encargo)).toEqual(['E-1', 'E-4', 'E-6'])
    expect(lanza(d)).toEqual([])
  })

  it('con una medida o con el motor en uso, no entra ninguna al lado', () => {
    const esperan = pide(conLarga(), 'E-2', 30)
    expect(lanza(esperan, { motoresAjenos: [{ nombre: 'Unreal' }] })).toEqual([])
    const conMotor = programaLanzado(esperan, programa('E-4', 'motor', 1, BETA), 25)
    expect(lanza(conMotor)).toEqual([])
    // La medida que corre.
    const mide = correTodo(pide(conHistoria(), 'E-1', 20, 'medir', true), 1000 * MIN)
    expect(lanza(pide(mide, 'E-2', 30))).toEqual([])
    // La que espera a que termine la larga de otro proyecto.
    const porMedir = pide(pide(conLarga(), 'E-4', 21, 'medir', true), 'E-2', 30)
    expect(lanza(porMedir)).toEqual([])
    expect(queEspera(porMedir, 'E-2', situacion())).toContain('va a medir')
    // La que espera a la larga de su mismo proyecto: tampoco entra otra corta al terminar la que ya corría.
    const conCorta = correTodo(pide(conLarga(), 'E-2', 21), 1001 * MIN)
    const delMismo = pide(pide(conCorta, 'E-3', 22, 'medir', true), 'E-4', 30)
    expect(lanza(delMismo)).toEqual([])
    const sinCorta = termina(delMismo, 'E-2', 1002 * MIN)
    expect(lanza(sinCorta)).toEqual([])
    expect(lanza(pide(sinCorta, 'E-2', 31))).toEqual([])
    expect(queEspera(sinCorta, 'E-4', situacion())).toContain('va a medir')
    expect(lanza(termina(sinCorta, 'E-1', 1003 * MIN))).toEqual(['E-3'])
  })

  it('sin historial suficiente, o con una larga entre las últimas, va por la fila de siempre', () => {
    const probar = (...c: [number, number | null][]) =>
      lanza(pide(correTodo(pide(seis(...c), 'E-1', 20, 'pnpm test'), 1000 * MIN), 'E-2', 21))
    expect(probar()).toEqual([])
    expect(probar([1, 0])).toEqual([])
    // Fallar enseguida no dice cuánto tarda; fallar entre otras que terminaron bien no la saca.
    expect(probar([0, 1], [0, 1], [0, 1])).toEqual([])
    expect(probar([1, 0], [2, 0], [1, 1])).toEqual(['E-2 corta'])
    expect(probar([1, 0], [2, 0], [4, 0])).toEqual([])
    // Cortada a los 10 minutos también es larga; cortada enseguida no cuenta.
    expect(probar([1, 0], [2, 0], [10, null])).toEqual([])
    expect(probar([1, 0], [2, 0], [1, null])).toEqual(['E-2 corta'])
    // Cinco cortas después de una larga la vuelven a dejar.
    expect(probar([4, 0], [1, 0], [1, 0], [1, 0], [1, 0], [1, 0])).toEqual(['E-2 corta'])
    // Sola, corre igual.
    expect(lanza(pide(seis(), 'E-2', 21))).toEqual(['E-2'])
    // Lo que tardó en Alfa no vale para otro proyecto.
    const d = conHistoria()
    e(d, 'E-4').historia = []
    expect(sueleSerCorta(d, ALFA, `call ${CORTA}`)).toBe(true)
    expect(sueleSerCorta(d, BETA, CORTA)).toBe(false)
  })

  it('lo que corre el chat del proyecto sobre una foto también entra, y sus corridas cuentan (T-463)', () => {
    const chat = de(CORRIDA)
    const d = bien(pedir(conLarga(), chat, ['pruebas'], 21, CORTA))
    expect(lanza(d)).toEqual([`${CORRIDA} corta`])
    expect(correTodo(d, 1001 * MIN).turnos.find((t) => t.encargo === CORRIDA)?.corta).toBe(true)
    // Dos corridas buenas del chat alcanzan para que la orden sea corta.
    let sin = correTodo(seis(), 0)
    for (const t of [10, 20]) {
      sin = correTodo(bien(pedir(sin, chat, ['pruebas'], t, CORTA)), t * MIN)
      sin = termina(sin, CORRIDA, (t + 1) * MIN)
    }
    expect(corridasDeLaOrden(sin, ALFA, CORTA).map((c) => c.tardo)).toContain(MIN)
  })

  it('solo entran las que no abren ventanas ni miden', () => {
    for (const si of [
      CORTA,
      'call npx vitest run tests/a',
      'pnpm typecheck && pnpm lint && pnpm vitest run a',
      'cd movil && npm run lint',
    ])
      expect(esSinVentana(si), si).toBe(true)
    for (const no of [
      'pnpm e2e',
      'npx playwright test a',
      'pnpm build && pnpm vitest run a',
      'probar.bat',
      'pnpm velocidad',
      'npx vitest run --mode velocidad',
      'pnpm test',
      'cd movil',
    ])
      expect(esSinVentana(no), no).toBe(false)
  })

  it('la que se alarga sigue, cuenta como larga y no deja empezar otra', () => {
    let d = correTodo(pide(conLarga(), 'E-2', 21), 1000 * MIN)
    expect(anotarAlargadas(d, 1002 * MIN)).toBe(d)
    d = anotarAlargadas(d, 1003 * MIN)
    expect(d.turnos.map((t) => [t.encargo, t.corta, t.alargada])).toEqual([
      ['E-1', undefined, undefined],
      ['E-2', undefined, true],
    ])
    expect(leerEncargos(escribirEncargos(d))).toEqual(d)
    // Ni una corta ni una larga de Alfa, ni una larga de Beta: ya hay dos.
    expect(lanza(pide(d, 'E-3', 30))).toEqual([])
    expect(lanza(pide(d, 'E-3', 30, 'pnpm test'))).toEqual([])
    expect(lanza(pide(d, 'E-4', 30, 'pnpm test'))).toEqual([])
    // Termina la larga: la alargada ocupa su lugar y el de las cortas se abre, pero otra larga no entra.
    const sinLarga = termina(d, 'E-1', 1004 * MIN)
    expect(lanza(pide(sinLarga, 'E-3', 30))).toEqual(['E-3 corta'])
    expect(lanza(pide(sinLarga, 'E-3', 30, 'pnpm test'))).toEqual([])
    // Al terminar, su corrida larga la manda por la fila de siempre.
    expect(sueleSerCorta(termina(d, 'E-2', 1005 * MIN), ALFA, CORTA)).toBe(false)
  })

  it('por más que se alarguen, nunca corren más de tres, ni dos largas de un proyecto por la fila', () => {
    let d = conLarga()
    const ids = ['E-2', 'E-4', 'E-6', 'E-3', 'E-5']
    ids.forEach((id, i) => {
      d = pide(d, id, 30 + i, i % 2 ? 'pnpm test' : CORTA)
    })
    for (let t = 1000; t < 1040; t += 2) {
      d = anotarAlargadas(correTodo(d, t * MIN), (t + 1) * MIN)
      expect(d.programas.filter((p) => p.termino === undefined).length).toBeLessThanOrEqual(3)
      expect(d.turnos.filter((x) => x.corta).length).toBeLessThanOrEqual(1)
    }
  })

  it('una corta no le quita las pruebas a quien espera la carpeta y las pruebas juntas (T-438)', () => {
    let d = bien(pedir(conLarga(), quien('E-2'), ['carpeta', 'pruebas'], 21, 'pnpm test'))
    d = pide(d, 'E-3', 22)
    expect(lanza(d)).toEqual(['E-3 corta'])
    d = termina(correTodo(d, 1001 * MIN), 'E-1', 1002 * MIN)
    expect(queToca(d, situacion())).toContainEqual({
      que: 'dar',
      quien: quien('E-2'),
      turnos: ['carpeta', 'pruebas'],
    })
    // Y una corta que pide la carpeta recibe las dos cosas, con su lugar anotado.
    let c = bien(pedir(conLarga(), quien('E-2'), ['carpeta', 'pruebas'], 21, CORTA))
    const paso = queToca(c, situacion()).find((p) => p.que === 'dar')
    expect(paso).toMatchObject({ corta: true, turnos: ['carpeta', 'pruebas'] })
    c = turnoDado(empezarADar(c, quien('E-2'), 22, true), quien('E-2'), false, 23)
    expect(c.turnos.find((t) => t.que === 'pruebas' && t.encargo === 'E-2')?.corta).toBe(true)
    expect(lanza(c)).toEqual(['E-2'])
    expect(lanza(pide(c, 'E-3', 24))).toEqual(['E-2'])
  })
})

describe('el Director conduce los que están en marcha (T-463)', () => {
  const lanza = (pasos: Paso[]) => pasos.flatMap((p) => (p.que === 'lanzar' ? [p.quien.encargo] : []))
  const conPruebas = (d: DatosEncargos, id: string, t: number, proyecto = ALFA) =>
    bien(pedir(d, de(id, proyecto), ['pruebas'], t, `${id}.bat`))

  it('ordena quién recibe las pruebas primero, sin quitarle el lugar a otro proyecto', () => {
    let d = arrancar(
      cola(borrador('a'), borrador('x', { proyecto: BETA }), borrador('b'), borrador('c')),
      'E-1',
      'E-2',
      'E-3',
      'E-4',
    )
    d = conPruebas(conPruebas(d, 'E-1', 20), 'E-3', 21)
    expect(lanza(queToca(d, situacion()))).toEqual(['E-1'])
    expect(lanza(queToca(bien(ordenarFila(d, ALFA, ['E-3'])), situacion()))).toEqual(['E-3'])
    // Beta llegó primero: que Alfa ordene lo suyo no lo mueve.
    const beta = conPruebas(d, 'E-2', 5, BETA)
    expect(lanza(queToca(bien(ordenarFila(beta, ALFA, ['E-3'])), situacion()))).toEqual(['E-2', 'E-3'])
  })

  it('ordena cuál arranca primero; lo que abrió el usuario sigue adelante, y otro orden reemplaza al de antes', () => {
    const d = cola(borrador('a'), borrador('b'), borrador('c'))
    const uno = situacion({ aLaVez: 1 })
    const bPrimero = bien(ordenarFila(d, ALFA, ['E-2', 'E-3']))
    expect(abre(queToca(bPrimero, uno))).toEqual(['E-2'])
    expect(abre(queToca(bien(ordenarFila(bPrimero, ALFA, ['E-3'])), uno))).toEqual(['E-3'])
    expect(abre(queToca(bien(ordenarFila(bPrimero, ALFA, [])), uno))).toEqual(['E-1'])
    const conMio = bien(dejar(bPrimero, borrador('d'), 9, true))
    expect(abre(queToca(conMio, uno))).toEqual(['E-4'])
    expect(leerEncargos(escribirEncargos(bPrimero))).toEqual(bPrimero)
  })

  it('no ordena uno que no está, de otro proyecto o repetido', () => {
    const d = cola(borrador('a'), borrador('b', { proyecto: BETA }))
    expect(falta(ordenarFila(d, ALFA, ['E-9']))[0]).toContain('E-9')
    expect(falta(ordenarFila(d, ALFA, ['E-2']))[0]).toContain('E-2')
    expect(falta(ordenarFila(d, ALFA, ['E-1', 'E-1']))[0]).toContain('repetido')
  })

  it('le escribe a uno que espera: lo despierta y, si se pide, saca de la fila lo que esperaba', () => {
    const d = conPruebas(arrancar(cola(borrador('a')), 'E-1'), 'E-1', 20)
    const sigue = bien(escribioElDirector(d, 'E-1', 'Cierra ya', false, 30))
    expect(e(sigue, 'E-1').pide?.orden).toBe('E-1.bat')
    const otro = bien(escribioElDirector(d, 'E-1', 'Cierra ya', true, 30))
    expect(e(otro, 'E-1').pide).toBeUndefined()
    expect(queToca(otro, situacion())).toEqual([
      {
        que: 'despertar',
        encargo: 'E-1',
        avisos: [{ por: 'director', detalle: 'Cierra ya', motivo: 'E-1.bat' }],
      },
    ])
    // Respondiendo, no se lo interrumpe: queda para cuando termine.
    expect(queToca(otro, situacion({ respondiendo: new Set(['E-1']) }))).toEqual([])
    expect(leerEncargos(escribirEncargos(otro))).toEqual(otro)
  })

  it('escribirle hace seguir a uno frenado, pero no al que detuvo el usuario, al que no empezó ni al cerrado', () => {
    const d = arrancar(cola(borrador('a')), 'E-1')
    const error = terminoDeResponder(d, 'E-1', { como: 'error' }, 20)
    const sigue = bien(escribioElDirector(error, 'E-1', 'Sigue', false, 30))
    expect(queToca(sigue, situacion())).toEqual([{ que: 'retomar', encargo: 'E-1' }])
    const detenido = terminoDeResponder(d, 'E-1', { como: 'detenida' }, 20)
    expect(falta(escribioElDirector(detenido, 'E-1', 'Sigue', false, 30))[0]).toContain(
      'lo detuvo el usuario',
    )
    expect(falta(escribioElDirector(cola(borrador('a')), 'E-1', 'Sigue', false, 30))[0]).toContain(
      'no empezó',
    )
    const hecho = bien(cerrar(d, 'E-1', entrega('Listo'), false, 20))
    expect(falta(escribioElDirector(hecho, 'E-1', 'Sigue', false, 30))[0]).toContain('ya se cerró')
  })

  it('cerrar uno que espera las pruebas lo saca de la fila y arranca el que dependía de él', () => {
    const d = conPruebas(
      arrancar(cola(borrador('a'), borrador('b', { despuesDe: ['E-1'] })), 'E-1'),
      'E-1',
      20,
    )
    expect(abre(queToca(d, situacion()))).toEqual([])
    const n = bien(cerroElDirector(d, 'E-1', entrega('Ya junto'), 30))
    expect(e(n, 'E-1')).toMatchObject({ estado: 'hecho', juntado: 30 })
    expect(e(n, 'E-1').pide).toBeUndefined()
    expect(abre(queToca(n, situacion()))).toEqual(['E-2'])
    // Con su orden corriendo, o si lo detuvo el usuario, no.
    const corre = programaLanzado(d, programa('E-1', 'pruebas'), 25)
    expect(cerroElDirector(corre, 'E-1', entrega('x'), 30).ok).toBe(false)
    const detenido = terminoDeResponder(d, 'E-1', { como: 'detenida' }, 25)
    expect(cerroElDirector(detenido, 'E-1', entrega('x'), 30).ok).toBe(false)
  })

  it('cuenta las corridas y las que fallaron', () => {
    let d = arrancar(cola(borrador('a')), 'E-1')
    for (const [i, codigo] of [1, 0, 2].entries()) {
      d = programaLanzado(conPruebas(d, 'E-1', 20 + i), programa('E-1', 'pruebas', 100 + i), 20 + i)
      d = programaTermino(d, { pid: 100 + i, nacio: 5 }, codigo, false, 21 + i)
    }
    expect(corridasDe(e(d, 'E-1'))).toEqual({ corridas: 3, fallaron: 2 })
  })
})

describe('encargos.json', () => {
  let carpeta: string
  beforeEach(async () => {
    carpeta = await mkdtemp(join(tmpdir(), 'encargos-'))
  })
  afterEach(() => rm(carpeta, { recursive: true, force: true }))

  it('al reabrir, todo sigue donde estaba', async () => {
    const uno = new ArchivoEncargos(carpeta)
    await uno.cambiar((d) => bien(dejar(d, borrador('armas'), 1)))
    await uno.cambiar((d) => conCarpeta(arrancar(d, 'E-1'), de('E-1'), true))
    await uno.cambiar((d) => programaLanzado(d, programa('E-1', 'motor'), 30))
    await uno.cambiar((d) => bien(dejar(d, borrador('clima', { proyecto: BETA }), 31)))
    const otro = await new ArchivoEncargos(carpeta).leer()
    expect(otro).toEqual(await uno.leer())
    // El que espera su programa sigue igual; sin él, se cortó.
    expect(alAbrir(otro, 40)).toEqual(otro)
    const sin = alAbrir(programaTermino(otro, { pid: 100, nacio: 5 }, 0, true, 39), 40)
    expect(e(sin, 'E-1').cortado).toBe(true)
  })

  it('dos cambios a la vez no se pisan', async () => {
    const a = new ArchivoEncargos(carpeta)
    await Promise.all(['a', 'b', 'c'].map((f) => a.cambiar((d) => bien(dejar(d, borrador(f), 1)))))
    expect((await new ArchivoEncargos(carpeta).leer()).encargos.map((x) => x.id)).toEqual([
      'E-1',
      'E-2',
      'E-3',
    ])
  })

  it('un cambio que falla no deja nada a medias ni traba los que siguen', async () => {
    const a = new ArchivoEncargos(carpeta)
    await expect(
      a.cambiar(() => {
        throw new Error('no')
      }),
    ).rejects.toThrow('no')
    await a.cambiar((d) => bien(dejar(d, borrador('a'), 1)))
    expect((await a.leer()).encargos).toHaveLength(1)
  })

  it('uno roto se aparta; uno que no se puede leer no se da por vacío', async () => {
    const archivo = join(carpeta, ARCHIVO_ENCARGOS)
    await writeFile(archivo, '{ roto')
    expect(await new ArchivoEncargos(carpeta).leer()).toEqual(SIN_ENCARGOS)
    expect(await readFile(`${archivo}.roto`, 'utf8')).toBe('{ roto')
    await rm(archivo)
    await mkdir(archivo)
    await expect(
      new ArchivoEncargos(carpeta).cambiar((d) => bien(dejar(d, borrador('a'), 1))),
    ).rejects.toThrow()
    expect(existsSync(archivo)).toBe(true)
  })

  it('una carpeta sin su encargo pasa al chat, y un número no se repite', () => {
    const d = conCarpeta(arrancar(cola(borrador('armas')), 'E-1'), de('E-1'), true)
    const leido = leerEncargos(JSON.stringify({ ...d, encargos: [{ id: 'E-1' }, null, 3] }))
    expect(leido.turnos).toEqual([{ que: 'carpeta', ...CHAT, desde: 21, paso: 'retenido' }])
    expect(leido.proximo).toBe(2)
  })

  it('los terminados quedan 30 días, salvo que otro los espere', () => {
    let d = cola(borrador('armas'), borrador('clima', { despuesDe: ['E-1'] }), borrador('mapa'))
    d = bien(cerrar(empezo(d, 'E-1', {}, 5), 'E-1', entrega('Listo'), false, 10))
    d = bien(cerrar(empezo(d, 'E-3', {}, 5), 'E-3', entrega('Listo'), false, 10))
    expect(podar(d, 10 + GUARDAR_MS).encargos).toHaveLength(3)
    expect(podar(d, 11 + GUARDAR_MS).encargos.map((x) => x.id)).toEqual(['E-1', 'E-2'])
  })
})

describe('al azar', () => {
  /** Un azar que se repite con la misma semilla. */
  const azar = (semilla: number) => () => {
    semilla = (semilla * 1103515245 + 12345) % 2147483648
    return semilla / 2147483648
  }

  it('nunca hay dos dueños de un turno, ni una carpeta sin salida', () => {
    for (let semilla = 1; semilla <= 100; semilla++) {
      const r = azar(semilla)
      const uno = <T>(l: readonly T[]) => l[Math.floor(r() * l.length)] as T
      let d = cola(
        ...Array.from({ length: 6 }, () =>
          borrador(uno(['armas', 'clima', 'mapa']), {
            proyecto: uno([ALFA, BETA]),
            cambia: [uno(['a', 'a/b', 'c'])],
          }),
        ),
      )
      let respondiendo = new Set<string>()
      let pid = 1
      const s = () => situacion({ aLaVez: 2, respondiendo })
      const intentar = (x: Resultado) => {
        if (x.ok) d = x.datos
      }
      const hacer = (p: Paso, t: number) => {
        if (p.que === 'abrir' || p.que === 'retomar' || p.que === 'despertar') {
          d = empezo(d, p.encargo, { copia: `D:\\${e(d, p.encargo).proyecto}\\${e(d, p.encargo).frente}` }, t)
          respondiendo.add(p.encargo)
        } else if (p.que === 'dar') {
          d = empezarADar(d, p.quien, t)
          const como = r()
          if (como < 0.7) d = turnoDado(d, p.quien, false, t)
          else if (como < 0.85) d = turnoNegado(d, p.quien, 'choca', false, t)
          else d = fallaAlDar(d, p.quien, 'tomado', t)
        } else if (p.que === 'lanzar') {
          d = programaLanzado(
            d,
            { ...programa(p.quien.encargo, p.turno, pid++, p.quien.proyecto), orden: p.orden },
            t,
          )
        } else if (p.que === 'limpiar-copia') d = copiaLimpia(d, p.encargo)
        else if (p.que === 'cerrar-copia') d = copiaCerrada(d, p.copia)
      }
      const revisar = () => {
        const claves = d.turnos.map((t) => (t.que === 'motor' ? t.que : `${t.que} ${t.proyecto}`))
        expect(new Set(claves).size, `semilla ${semilla}`).toBe(claves.length)
        expect(leerEncargos(escribirEncargos(d)), `semilla ${semilla}`).toEqual(d)
      }
      for (let t = 100; t < 160; t++) {
        for (const p of queToca(d, s())) hacer(p, t)
        revisar()
        const x = uno(d.encargos)
        const q = de(x.id, x.proyecto)
        const que = r()
        if (respondiendo.has(x.id)) {
          if (que < 0.2) intentar(pedir(d, q, uno([['carpeta'], ['carpeta', 'motor']] as const), t))
          else if (que < 0.28) intentar(pedir(d, q, [uno(['motor', 'pruebas'] as const)], t, 'x.bat'))
          else if (que < 0.35)
            intentar(pedir(d, q, ['carpeta', uno(['motor', 'pruebas'] as const)], t, 'x.bat'))
          else if (que < 0.5) intentar(soltar(d, q, uno(['todo', 'motor'] as const), t))
          else if (que < 0.65) intentar(cerrar(d, x.id, entrega('Listo'), r() < 0.7, t))
          else {
            respondiendo.delete(x.id)
            const fin = uno(['bien', 'bien', 'corte', 'error', 'detenida'] as const)
            d = terminoDeResponder(d, x.id, { como: fin }, t)
          }
        } else if (que < 0.05) intentar(cancelar(d, x.id, r() < 0.5, t))
        else if (que < 0.1) {
          respondiendo = new Set()
          d = alAbrir(d, t)
        }
        const corre = d.programas.find((p) => p.termino === undefined)
        if (corre && r() < 0.4) d = programaTermino(d, corre, 0, false, t)
        for (const q of porSoltar(d)) d = bien(soltar(d, q, 'todo', t))
        revisar()
      }
      // Ahora todos se portan bien: cada IA suelta y cierra, los programas terminan, el chat suelta lo que recibió.
      for (let t = 200; t < 300; t++) {
        for (const p of d.programas) if (p.termino === undefined) d = programaTermino(d, p, 0, false, t)
        for (const x of d.encargos) {
          if (x.estado === 'frenado' && queToca(d, s()).length === 0) d = escribioElUsuario(d, x.id, t)
          if (e(d, x.id).estado !== 'trabajando') continue
          intentar(soltar(d, de(x.id, x.proyecto), 'todo', t))
          intentar(cerrar(d, x.id, entrega('Listo'), false, t))
        }
        respondiendo = new Set()
        for (const proyecto of [ALFA, BETA]) intentar(soltar(d, { proyecto, encargo: 'chat' }, 'todo', t))
        for (const p of queToca(d, s()))
          if (p.que === 'dar') d = turnoDado(empezarADar(d, p.quien, t), p.quien, false, t)
          else hacer(p, t)
      }
      expect(d.turnos, `semilla ${semilla}`).toEqual([])
      expect(
        d.encargos.filter((x) => x.estado !== 'hecho' && x.estado !== 'cancelado'),
        `semilla ${semilla}`,
      ).toEqual([])
    }
  })
})
