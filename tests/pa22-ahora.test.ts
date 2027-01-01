// PA-I22 (En paralelo, parte 7; T-339, T-353): qué trabaja, qué espera y por qué, qué te necesita, y Frenar todo. Las
// reglas, sin disco: lo que muestra Frentes sale de los mismos datos con los que se reparte.
import { describe, expect, it } from 'vitest'
import { haceCuanto, ordenCorta, pieDeEncargos } from '../src/compartido/encargos-vista'
import { resumir, sueleTardar, verAhora } from '../src/main/core/ahora'
import {
  type Borrador,
  cerrar,
  type DatosEncargos,
  dejar,
  detenerQuieto,
  empezo,
  escribirEncargos,
  leerEncargos,
  olvidarProyecto,
  ordenarFila,
  pedir,
  ponerFrenada,
  programaLanzado,
  queSiga,
  queToca,
  type Resultado,
  SIN_ENCARGOS,
  type Situacion,
  terminoDeResponder,
} from '../src/main/core/encargos'
import { entrega } from './ayuda-cierre'

const P = 'D:/p/Alfa'
const T0 = new Date(2026, 11, 25, 17, 0).getTime()
const MIN = 60_000
const s = (mas: Partial<Situacion> = {}): Situacion => ({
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
const borrador = (frente: string, mas: Partial<Borrador> = {}): Borrador => ({
  proyecto: P,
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
const bien = (r: Resultado): DatosEncargos => {
  if (!r.ok) throw new Error(r.falta.join('. '))
  return r.datos
}
/** E-1 (armas) trabaja; E-2 (mapa) está en la cola y lo espera. */
function dos(): DatosEncargos {
  let d = bien(dejar(SIN_ENCARGOS, borrador('armas'), T0))
  d = bien(dejar(d, borrador('mapa', { despuesDe: ['E-1'] }), T0 + MIN))
  return empezo(d, 'E-1', { copia: 'D:/c/armas', chat: 'c1' }, T0 + 2 * MIN)
}
const correr = (d: DatosEncargos, orden = 'jugar.bat') =>
  programaLanzado(
    bien(pedir(d, { proyecto: P, encargo: 'E-1' }, ['motor'], T0 + 3 * MIN, orden)),
    {
      pid: 1,
      nacio: T0 + 3 * MIN,
      hijos: [],
      orden,
      carpeta: P,
      proyecto: P,
      encargo: 'E-1',
      turno: 'motor',
      salida: '',
    },
    T0 + 3 * MIN,
  )
const pasos = (d: DatosEncargos, x = s()) => queToca(d, x).map((p) => p.que)

describe('Ahora', () => {
  it('el programa se lee corto: sin sus carpetas y sin pasarse de largo', () => {
    expect(ordenCorta('"C:\\Juegos\\Motor 5\\editor.exe" C:/alfa/alfa.proyecto -run')).toBe(
      'editor.exe alfa.proyecto -run',
    )
    expect(ordenCorta('.\\jugar.bat --nivel "Mapa 2"')).toBe('jugar.bat --nivel "Mapa 2"')
    expect(ordenCorta('node tools/probar.mjs https://ejemplo.org/a')).toBe(
      'node tools/probar.mjs https://ejemplo.org/a',
    )
    expect(ordenCorta('call herramientas\\probar.bat todo')).toBe('herramientas\\probar.bat todo')
    expect(ordenCorta('x'.repeat(90))).toHaveLength(60)
  })

  it('lo que pasó el 25/12: con la IA quieta y su programa corriendo, trabaja y dice cuál es', () => {
    const v = verAhora(correr(dos()), P, s(), T0 + 20 * MIN)
    expect(v.trabajando.map((e) => [e.id, e.frente, e.programa])).toEqual([['E-1', 'armas', 'jugar.bat']])
    expect(v.trabajando[0]?.detalle).toBe('corre con el motor: jugar.bat')
    expect([v.trabajando[0]?.empezo, v.cola[0]?.empezo]).toEqual([true, false])
    expect(v.trabajando[0]?.desde).toBe(T0 + 2 * MIN)
    expect(v.turnos.map((t) => [t.que, t.frente])).toEqual([['El motor', 'armas']])
    expect(v.cola.map((e) => [e.id, e.detalle])).toEqual([['E-2', 'espera a que termine «Lo de armas»']])
  })

  it('el que espera un turno dice cuál y quién lo tiene, y el turno dice quién sigue', () => {
    let d = bien(dejar(correr(dos()), borrador('sonido'), T0 + 4 * MIN))
    d = empezo(d, 'E-3', { copia: 'D:/c/sonido' }, T0 + 4 * MIN)
    d = bien(pedir(d, { proyecto: P, encargo: 'E-3' }, ['motor'], T0 + 5 * MIN, 'oir.bat'))
    const v = verAhora(d, P, s(), T0 + 20 * MIN)
    const e = v.cola.find((x) => x.id === 'E-3')
    expect(e?.detalle).toBe('espera el motor: lo tiene «Lo de armas»')
    expect([e?.espera, e?.copia]).toEqual(['Espera el motor: lo tiene «Lo de armas»', 'D:/c/sonido'])
    // Con la cola frenada no sigue sola: no se dice que espera (T-391).
    const frenada = verAhora(ponerFrenada(d, P, true), P, s(), T0 + 20 * MIN)
    expect(frenada.cola.find((x) => x.id === 'E-3')?.espera).toBeUndefined()
    expect(e?.desde).toBe(T0 + 5 * MIN)
    expect(v.turnos[0]?.sigue).toBe('sonido')
  })

  it('las partes: preparar en la copia y, al pedir la carpeta o cerrarlo, meterlo en el proyecto', () => {
    const d = dos()
    const partes = (x: DatosEncargos, r: string[] = []) =>
      [...verAhora(x, P, s({ respondiendo: new Set(r) }), T0).trabajando, ...verAhora(x, P, s(), T0).cola]
        .find((e) => e.id === 'E-1')
        ?.partes.map((p) => p.estado)
    expect(partes(d, ['E-1'])).toEqual(['anda', 'falta'])
    expect(partes(bien(pedir(d, { proyecto: P, encargo: 'E-1' }, ['carpeta'], T0)))).toEqual([
      'hecha',
      'espera',
    ])
    expect(partes(bien(cerrar(d, 'E-1', entrega('Listo'), true, T0)))).toEqual(['hecha', 'espera'])
  })

  it('te necesita: tu motor abierto y lo que detuviste', () => {
    let d = bien(pedir(dos(), { proyecto: P, encargo: 'E-1' }, ['motor'], T0 + 3 * MIN, 'jugar.bat'))
    const motor = verAhora(d, P, s({ motoresAjenos: [{ nombre: 'Unreal' }] }), T0)
    expect(motor.necesita.map((n) => n.titulo)).toEqual(['Cierra Unreal cuando puedas'])
    d = terminoDeResponder(dos(), 'E-1', { como: 'detenida' }, T0 + 4 * MIN)
    const v = verAhora(d, P, s(), T0)
    expect(v.necesita.map((n) => [n.titulo, n.seguir])).toEqual([['«Lo de armas» está detenido', true]])
    expect(v.trabajando).toEqual([])
    expect(v.cola.map((e) => e.id)).toEqual(['E-2'])
  })

  it('lo terminado hoy, y nada de otro proyecto', () => {
    const d = bien(cerrar(dos(), 'E-1', entrega('Dispara bien'), false, T0 + 5 * MIN))
    expect(verAhora(d, P, s(), T0 + 6 * MIN).hechos.map((e) => e.resumen)).toEqual(['Dispara bien'])
    expect(verAhora(d, P, s(), T0 + 26 * 60 * MIN).hechos).toEqual([])
    const otro = verAhora(d, 'D:/p/Beta', s(), T0)
    expect([otro.trabajando, otro.cola, otro.necesita, otro.turnos, otro.hechos].flat()).toEqual([])
  })
})

describe('Frenar todo', () => {
  it('nada empieza ni sigue, y lo que trabajaba queda a medias, primero al reanudar', () => {
    let d = bien(dejar(dos(), borrador('sonido'), T0 + 3 * MIN))
    expect(pasos(d)).toContain('abrir')
    d = ponerFrenada(d, P, true)
    d = terminoDeResponder(d, 'E-1', { como: 'detenida' }, T0 + 4 * MIN)
    expect(d.encargos[0]).toMatchObject({ estado: 'cola', cortado: true })
    expect(pasos(d)).toEqual([])
    const v = verAhora(d, P, s(), T0 + 5 * MIN)
    expect(v.frenada).toBe(true)
    expect(v.necesita).toEqual([])
    expect(v.cola.map((e) => [e.id, e.detalle])).toEqual([
      ['E-1', 'a medias'],
      ['E-2', 'todavía no empezó'],
      ['E-3', 'todavía no empezó'],
    ])
    d = ponerFrenada(d, P, false)
    expect(queToca(d, s())[0]).toEqual({ que: 'retomar', encargo: 'E-1' })
  })

  it('lo que esperaba un turno no lo recibe hasta reanudar; no pierde su lugar', () => {
    let d = bien(pedir(dos(), { proyecto: P, encargo: 'E-1' }, ['carpeta'], T0 + 3 * MIN))
    d = terminoDeResponder(ponerFrenada(d, P, true), 'E-1', { como: 'detenida' }, T0 + 4 * MIN)
    expect(d.encargos[0]?.estado).toBe('trabajando')
    expect(pasos(d)).toEqual([])
    expect(pasos(ponerFrenada(d, P, false))).toContain('dar')
  })

  it('lo que avisa un programa que terminó con la cola frenada espera', () => {
    let d = ponerFrenada(dos(), P, true)
    d = terminoDeResponder(d, 'E-1', { como: 'bien' }, T0 + 4 * MIN)
    expect(d.encargos[0]?.avisos.length).toBe(1)
    expect(pasos(d)).toEqual([])
    expect(pasos(ponerFrenada(d, P, false))).toEqual(['despertar'])
  })

  it('es de un proyecto, se recuerda al reabrir y se olvida con él', () => {
    const d = ponerFrenada(dos(), P, true)
    const leido = leerEncargos(escribirEncargos(d))
    expect(leido.frenadas).toEqual([P])
    expect(ponerFrenada(leido, 'd:\\p\\alfa', false).frenadas).toBeUndefined()
    expect(olvidarProyecto(d, P).frenadas).toEqual([])
    expect(leerEncargos(escribirEncargos(SIN_ENCARGOS)).frenadas).toBeUndefined()
  })
})

describe('Detener y Que siga', () => {
  it('detiene uno quieto que corre su programa, y al seguir vuelve primero con la cuenta en cero', () => {
    let d = detenerQuieto(correr(dos()), 'E-1', T0 + 5 * MIN)
    expect(d.encargos[0]).toMatchObject({ estado: 'frenado', frenadoPor: 'usuario' })
    expect(d.programas[0]?.termino).toBeUndefined()
    expect(verAhora(d, P, s(), T0).trabajando).toEqual([])
    d = queSiga(d, 'E-1', T0 + 6 * MIN)
    expect(d.encargos[0]).toMatchObject({ estado: 'cola', cortado: true, frenos: 0 })
    expect(queToca(d, s())[0]).toEqual({ que: 'retomar', encargo: 'E-1' })
  })
})

describe('la tarjeta de Inicio', () => {
  it('dice lo que espera aunque nada trabaje, y primero lo que te necesita', () => {
    const d = dos()
    const de = (x: DatosEncargos, y = s()) => pieDeEncargos(resumir(x, [P], y, T0)[0])?.texto
    expect(de(d, s({ respondiendo: new Set(['E-1']) }))).toBe('1 por empezar')
    expect(de(d)).toBe('1 por seguir · 1 por empezar')
    expect(de(ponerFrenada(d, P, true))).toBe('Cola frenada')
    expect(de(terminoDeResponder(d, 'E-1', { como: 'detenida' }, T0))).toBe('Un encargo te necesita')
    // Con algo trabajando, corto: comparte el renglón con «2 avanzando solas».
    const r = { proyecto: P, trabajando: 2, esperan: 0, porEmpezar: 0, necesitan: 1, frenada: false }
    expect(pieDeEncargos(r, { conSenal: true })?.texto).toBe('1 te necesita')
    expect(de(SIN_ENCARGOS)).toBeUndefined()
  })
  it('dice qué IA espera un turno y cuál, y no la que está en la cola sin empezar (T-404)', () => {
    const de = (x: DatosEncargos, y = s()) => resumir(x, [P], y, T0)[0]?.turnos
    expect(de(dos())).toBeUndefined()
    // El chat del proyecto tiene la carpeta y E-1 la pide.
    const chat = { proyecto: P, encargo: 'chat' }
    const uno = { proyecto: P, encargo: 'E-1' }
    const conChat: DatosEncargos = {
      ...dos(),
      turnos: [{ que: 'carpeta', ...chat, desde: T0, paso: 'dado' }],
    }
    const d = bien(pedir(conChat, uno, ['carpeta'], T0 + 3 * MIN))
    const espera = 'Espera la carpeta: la tiene el chat del proyecto'
    expect(de(d)).toMatchObject([
      { proyecto: P, copia: 'D:/c/armas', frente: 'armas', recurso: 'carpeta', lugar: 1, espera },
    ])
    // Lo mismo que dice su pestaña del chat.
    expect(verAhora(d, P, s(), T0).cola.find((e) => e.id === 'E-1')?.espera).toBe(espera)
    expect(de(ponerFrenada(d, P, true))).toBeUndefined()
    expect(de({ ...d, turnos: [] })?.[0]?.espera).toBe('Sigue en un momento')
    // Si la tarjeta ya dice cuántos hay en la fila, el pie cuenta solo a los demás.
    const r = resumir(d, [P], s(), T0)[0]
    expect(pieDeEncargos(r)?.texto).toBe('1 en la fila · 1 por empezar')
    expect(pieDeEncargos(r, { filaDicha: true })?.texto).toBe('1 por empezar')
    expect(pieDeEncargos(r && { ...r, esperan: 1, porEmpezar: 0 }, { filaDicha: true })).toBeNull()
  })
  it('hace cuánto', () => {
    expect([0, 6, 60, 125, 24 * 60, 72 * 60].map((m) => haceCuanto(T0, T0 + m * MIN))).toEqual([
      'recién',
      '6 min',
      '1 h',
      '2 h 5 min',
      '1 día',
      '3 días',
    ])
  })
})

describe('lo que dicen las marcas (T-440)', () => {
  it('cuánto suele tardar una orden: la del medio de las de antes, sin las colgadas ni las de otro proyecto', () => {
    const corrida = (tardo: number, i: number, mas: object = {}) => ({
      pid: i,
      nacio: T0 + i * MIN,
      hijos: [],
      orden: 'pnpm e2e',
      carpeta: P,
      proyecto: P,
      encargo: 'E-1',
      turno: 'pruebas' as const,
      salida: '',
      termino: T0 + i * MIN + tardo * MIN,
      ...mas,
    })
    const d = {
      ...SIN_ENCARGOS,
      programas: [
        corrida(8, 1),
        corrida(30, 2),
        corrida(7, 3),
        corrida(90, 4, { colgado: 'sin escribir' }),
        corrida(50, 5, { proyecto: 'D:/p/Beta' }),
        corrida(0, 6, { termino: undefined }),
      ],
    } as DatosEncargos
    expect(sueleTardar(d, P, 'pnpm e2e')).toBe(8 * MIN)
    expect(sueleTardar(d, P, 'pnpm test')).toBeUndefined()
  })

  it('el lugar en la fila es el de su proyecto, en el orden en que se reparte (T-464)', () => {
    const B = 'D:/p/Beta'
    let d = SIN_ENCARGOS
    for (const [i, [p, f]] of (
      [
        [P, 'armas'],
        [P, 'mapa'],
        [B, 'sonido'],
        [P, 'niebla'],
      ] as const
    ).entries()) {
      d = bien(dejar(d, borrador(f, { proyecto: p }), T0 + i))
      const id = d.encargos.at(-1)?.id as string
      d = empezo(d, id, { copia: `D:/c/${f}` }, T0 + i)
      d = bien(pedir(d, { proyecto: p, encargo: id }, ['pruebas'], T0 + MIN + i, 'pnpm e2e'))
    }
    // La primera ya tiene las pruebas.
    const primero = d.encargos[0]
    d = {
      ...d,
      encargos: d.encargos.map((e) => (e === primero ? { ...e, pide: undefined } : e)),
      turnos: [{ que: 'pruebas', proyecto: P, encargo: primero?.id as string, desde: T0, paso: 'dado' }],
    } as DatosEncargos
    const r = resumir(d, [P, B], s(), T0 + 2 * MIN)
    expect(r.flatMap((x) => x.turnos ?? []).map((t) => [t.frente, t.recurso, t.lugar])).toEqual([
      ['mapa', 'pruebas', 1],
      ['niebla', 'pruebas', 2],
      ['sonido', 'pruebas', 1],
    ])
    // Otros dos proyectos llenan el tope: al de Gama le toca después del de Beta, que espera el mismo lugar desde antes.
    const G = 'D:/p/Gama'
    const turno = (proyecto: string) =>
      ({ que: 'pruebas', proyecto, encargo: 'E-90', desde: T0, paso: 'dado' }) as const
    let lleno: DatosEncargos = { ...d, turnos: [...d.turnos, turno('D:/p/Delta')] }
    lleno = bien(dejar(lleno, borrador('orden', { proyecto: G }), T0 + 9))
    const id = lleno.encargos.at(-1)?.id as string
    lleno = empezo(lleno, id, { copia: 'D:/c/orden' }, T0 + 9)
    lleno = bien(pedir(lleno, { proyecto: G, encargo: id }, ['pruebas'], T0 + 2 * MIN, 'pnpm e2e'))
    const conTope = resumir(lleno, [P, B, G], s(), T0 + 2 * MIN).flatMap((x) => x.turnos ?? [])
    expect(conTope.map((t) => [t.frente, t.lugar])).toEqual([
      ['mapa', 1],
      ['niebla', 2],
      ['sonido', 1],
      ['orden', 2],
    ])
    // El Director pone primero a niebla (T-463): cambia de lugar con mapa.
    const niebla = d.encargos.find((e) => e.frente === 'niebla')?.id as string
    const otro = resumir(bien(ordenarFila(d, P, [niebla])), [P, B], s(), T0 + 2 * MIN)
    expect(otro.flatMap((x) => x.turnos ?? []).map((t) => [t.frente, t.lugar])).toEqual([
      ['niebla', 1],
      ['mapa', 2],
      ['sonido', 1],
    ])
  })
})
