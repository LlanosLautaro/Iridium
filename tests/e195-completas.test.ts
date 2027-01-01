// E-195 (D-483): las pruebas completas cada tantos encargos juntados. La regla de la ficha, la cuenta, cuándo toca, qué se
// repite y quién lo rompió, sin disco. Con copias, git y reinicios de verdad, en `pa16-encargos`.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { verAhora } from '../src/main/core/ahora'
import {
  anotarArreglo,
  anotarPaso,
  avisoDeCompleta,
  type Completa,
  completaCorre,
  completaDe,
  completaSalio,
  contarJuntados,
  corridaQueSigue,
  empezarACuenta,
  empezarCompleta,
  encargoDeArreglo,
  lasQueFallaron,
  leerRegla,
  ordenDe,
  type Probando,
  type ReglaCompleta,
  reglaDeFicha,
  tocaCompleta,
  type UltimaCompleta,
  verCompleta,
} from '../src/main/core/completa'
import { reglaFicha } from '../src/main/core/control/ficha'
import { mensajeParaDespertar, paraDespertar } from '../src/main/core/director'
import {
  COMPLETA,
  type DatosEncargos,
  dejar,
  detenerCola,
  type Encargo,
  escribirEncargos,
  faltaEnEncargo,
  leerEncargos,
  pedir,
  ponerFrenada,
  porQueEspera,
  programaLanzado,
  programaTermino,
  queToca,
  SIN_ENCARGOS,
  type Situacion,
} from '../src/main/core/encargos'
import { mensajeDeEncargo, mensajeParaSeguir, textoDeFrentes } from '../src/main/core/encargos-textos'
// @ts-expect-error: es un script suelto, sin tipos
import { pruebasDeLoTocado } from '../tools/pruebas-de-lo-tocado.mjs'

const P = 'C:/Proyectos/Alfa'
const T = new Date(2027, 0, 1, 10, 0).getTime()
const R: ReglaCompleta = {
  orden: 'pnpm test',
  cada: 5,
  repetir: 'npx vitest run {pruebas}',
  antes: ['pnpm-lock.yaml', 'tests/preparar'],
}
const e = (n: number, mas: Partial<Encargo> = {}): Encargo => ({
  id: `E-${n}`,
  proyecto: P,
  frente: `frente-${n}`,
  titulo: `Lo ${n}`,
  lograr: 'x',
  sabe: '',
  comprobar: 'x',
  noTocar: '',
  cambia: [`src/${n}`],
  trae: [],
  entrega: [],
  motor: false,
  tamano: 'chico',
  despuesDe: [],
  estado: 'hecho',
  orden: n,
  huellas: {},
  avisos: [],
  frenos: 0,
  vueltas: 0,
  historia: [{ cuando: T, que: 'hecho' }],
  ...mas,
})
const s = (mas: Partial<Situacion> = {}): Situacion => ({
  aLaVez: 3,
  otrosTrabajando: 0,
  hayUso: true,
  respondiendo: new Set(),
  chatRespondiendo: [],
  ocupadas: [],
  copiasAjenas: [],
  motoresAjenos: [],
  dandose: [],
  trabados: new Map(),
  ahora: T,
  ...mas,
})
const suya = (d: DatosEncargos): Completa => {
  const c = completaDe(d, P)
  if (!c) throw new Error('sin cuenta')
  return c
}
const vacio = (): DatosEncargos => empezarACuenta(structuredClone(SIN_ENCARGOS), P, 'c0', T)

/** Se junta uno: cambia git de `c<de>` a `c<a>`. */
function junta(d: DatosEncargos, n: number, de: number, a: number, toda?: string): DatosEncargos {
  const con = { ...structuredClone(d), encargos: [...d.encargos, e(n, { juntado: T + n })] }
  const paso = { encargo: `E-${n}`, antes: `c${de}`, commit: `c${a}`, ...(toda ? { toda } : {}) }
  return contarJuntados(anotarPaso(con, P, paso), P)
}
const juntaVarios = (d: DatosEncargos, desde: number, hasta: number): DatosEncargos => {
  let n = d
  for (let i = desde; i <= hasta; i++) n = junta(n, i, i - 1, i)
  return n
}

const salidaCon = (fallan: readonly string[]) =>
  fallan.map((f) => ` FAIL  ${f} > algo > falla\nError: x\n`).join('\n')

/** Corre la tanda con lo que diga `falla`, y devuelve cada corrida. */
function correTodo(
  datos: DatosEncargos,
  falla: (prueba: string, commit: number, vez: number) => boolean,
  suite = ['tests/a.test.ts', 'tests/b.test.ts', 'tests/c.test.ts'],
  r = R,
) {
  let d = datos
  const corridas: { orden: string; commit: string }[] = []
  let termino: { ultima: UltimaCompleta; probo: Probando } | undefined
  while (!termino) {
    const sigue = corridaQueSigue(suya(d), r)
    if (!sigue || corridas.length > 30) throw new Error('no termina')
    corridas.push(sigue)
    d = completaCorre(d, P, { pid: corridas.length, nacio: T })
    expect(corridaQueSigue(suya(d), r)).toBeNull()
    // Lo que se guarda a mitad se vuelve a leer igual.
    d = leerEncargos(escribirEncargos(d))
    const corren = sigue.orden === r.orden ? suite : suite.filter((x) => sigue.orden.includes(x))
    const mal = corren.filter((x) => falla(x, Number(sigue.commit.slice(1)), corridas.length))
    const salio = { codigo: mal.length ? 1 : 0, texto: salidaCon(mal), salida: `${corridas.length}.log` }
    const x = completaSalio(d, P, salio, T + corridas.length)
    d = x.datos
    termino = x.termino
  }
  return { d, corridas, ...termino }
}
const empieza = (d: DatosEncargos, commit: string) => empezarCompleta(d, P, commit, 'toca', T + 100)

describe('la regla en la ficha', () => {
  it('se lee de `pruebas`; sin el campo no hay regla, y mal escrita el control dice qué tiene', () => {
    const ficha = (pruebas?: unknown) =>
      JSON.stringify({ version: 1, estado: 'en-uso', ...(pruebas ? { pruebas } : {}) }, null, 2)
    const bien = { completa: 'pnpm test', cada: 5, repetir: 'npx vitest run {pruebas}', antes: R.antes }
    expect(reglaDeFicha(ficha(bien))).toEqual(R)
    expect(reglaDeFicha(ficha())).toBeNull()
    expect(reglaDeFicha('{ roto')).toBeNull()
    const avisos = (v?: unknown) => reglaFicha({ ficha: ficha(v) } as Parameters<typeof reglaFicha>[0])
    expect(avisos(bien)).toEqual([])
    expect(avisos()).toEqual([])
    for (const mal of [
      { cada: 5 },
      { completa: 'x', cada: 0 },
      { completa: 'x', cada: 2.5 },
      { completa: 'x', cada: 5, repetir: 'npx vitest run' },
      { completa: 'x', cada: 5, antes: 'src' },
    ]) {
      expect(reglaDeFicha(ficha(mal)), JSON.stringify(mal)).toBeNull()
      expect(avisos(mal)).toHaveLength(1)
      expect(avisos(mal)[0]?.linea).toBeGreaterThan(1)
    }
  })

  it('la de Iridium: cada 5, con `pnpm test`, y lo que nombra existe', () => {
    const r = leerRegla(JSON.parse(readFileSync('.proyecto.json', 'utf8')).pruebas).regla
    expect([r?.orden, r?.cada]).toEqual(['pnpm test', 5])
    expect(r?.repetir).toContain('{pruebas}')
    for (const ruta of r?.antes ?? []) expect(() => readFileSync(ruta), ruta).not.toThrow(/ENOENT/)
  })
})

describe('la cuenta', () => {
  it('lo juntado antes de empezar no entra, y toca recién con el quinto', () => {
    const antes = { ...structuredClone(SIN_ENCARGOS), encargos: [e(1, { juntado: T }), e(2, { juntado: T })] }
    let d = contarJuntados(empezarACuenta(antes, P, 'c0', T), P)
    expect(suya(d).juntados).toEqual([])
    d = juntaVarios(d, 3, 6)
    expect(tocaCompleta(suya(d), R)).toBeNull()
    d = junta(d, 7, 6, 7)
    expect(tocaCompleta(suya(d), R)).toBe('se juntaron 5 encargos')
    d = empieza(d, 'c7')
    // Ya empezó: no se pide otra, y lo que se junta mientras es de la próxima.
    expect(tocaCompleta(suya(d), R)).toBeNull()
    d = junta(d, 8, 7, 8)
    expect(suya(d).juntados).toEqual(['E-8'])
    expect(suya(d).probando?.juntados).toEqual(['E-3', 'E-4', 'E-5', 'E-6', 'E-7'])
    expect(contarJuntados(d, P)).toBe(d)
  })

  it('con algo que usa toda la app no espera a los demás, pero sí a que ese encargo termine', () => {
    let d = anotarPaso({ ...vacio(), encargos: [e(1, { estado: 'trabajando' })] }, P, {
      encargo: 'E-1',
      antes: 'c0',
      commit: 'c1',
      toda: 'pnpm-lock.yaml',
    })
    d = junta(d, 2, 1, 2)
    expect(tocaCompleta(suya(d), R)).toBeNull()
    d = { ...d, encargos: d.encargos.map((x) => (x.id === 'E-1' ? { ...x, juntado: T } : x)) }
    expect(tocaCompleta(suya(contarJuntados(d, P)), R)).toBe(
      'E-1 cambió `pnpm-lock.yaml`, que usa toda la app',
    )
  })

  it('lo escrito se lee igual, y un archivo de antes o roto no la inventa', () => {
    const d = junta(empieza(juntaVarios(vacio(), 1, 5), 'c5'), 6, 5, 6, 'pnpm-lock.yaml')
    expect(leerEncargos(escribirEncargos(d)).completas).toEqual(d.completas)
    expect(leerEncargos(escribirEncargos(structuredClone(SIN_ENCARGOS))).completas).toBeUndefined()
    const roto = {
      ...SIN_ENCARGOS,
      completas: [{ proyecto: P }, 'x', { proyecto: P, base: 'c0', probando: 3 }],
    }
    expect(leerEncargos(JSON.stringify(roto)).completas).toMatchObject([{ base: 'c0', juntados: [] }])
  })
})

describe('cómo sale', () => {
  const tanda = () => empieza(juntaVarios(vacio(), 1, 5), 'c5')

  it('en verde, una sola corrida sobre lo último y nada que contar', () => {
    const { d, corridas, ultima } = correTodo(tanda(), () => false)
    expect(corridas).toEqual([{ orden: 'pnpm test', commit: 'c5' }])
    expect(ultima.como).toBe('bien')
    expect(avisoDeCompleta(d, P, ultima)).toBeNull()
    expect(suya(d)).toMatchObject({ base: 'c5', probada: true, juntados: [] })
  })

  it('una falla que no se repite no es de nadie: se repite sola, pasa y queda dicho', () => {
    const { d, corridas, ultima } = correTodo(tanda(), (x, _, vez) => x === 'tests/b.test.ts' && vez === 1)
    expect(corridas.map((c) => c.orden)).toEqual(['pnpm test', 'npx vitest run tests/b.test.ts'])
    expect(ultima).toMatchObject({ como: 'falsa', fallas: [{ pruebas: ['tests/b.test.ts'] }] })
    expect(avisoDeCompleta(d, P, ultima)).toBeNull()
    expect(verCompleta(suya(d), R).detalle).toContain(
      'salió bien: falló 1 archivo y, al repetirlo solo, pasó',
    )
  })

  for (const culpable of [1, 2, 3, 4, 5])
    it(`una que se repite: encuentra al ${culpable}.º de los cinco`, () => {
      // La anterior salió bien: lo de antes de esta tanda no se vuelve a probar.
      const limpia = correTodo(empieza(vacio(), 'c0'), () => false).d
      const { ultima, corridas } = correTodo(
        empieza(juntaVarios(limpia, 1, 5), 'c5'),
        (x, c) => x === 'tests/b.test.ts' && c >= culpable,
      )
      expect(ultima.fallas).toEqual([{ pruebas: ['tests/b.test.ts'], encargo: `E-${culpable}` }])
      expect(corridas.length).toBeLessThanOrEqual(5)
      expect(corridas.slice(1).every((c) => c.orden === 'npx vitest run tests/b.test.ts')).toBe(true)
      expect(corridas.some((c) => c.commit === 'c0')).toBe(false)
    })

  it('dos pruebas rotas por dos encargos: a cada uno la suya', () => {
    const { ultima } = correTodo(
      tanda(),
      (x, c) => (x === 'tests/a.test.ts' && c >= 2) || (x === 'tests/c.test.ts' && c >= 5),
    )
    expect(ultima.fallas).toEqual([
      { pruebas: ['tests/a.test.ts'], encargo: 'E-2' },
      { pruebas: ['tests/c.test.ts'], encargo: 'E-5' },
    ])
  })

  it('lo que ya fallaba antes de contar, o lo guardó otro entre dos encargos, no se le carga a ninguno', () => {
    const siempre = correTodo(tanda(), (x) => x === 'tests/a.test.ts')
    expect(siempre.ultima.fallas).toEqual([{ pruebas: ['tests/a.test.ts'], deAntes: true }])
    expect(avisoDeCompleta(siempre.d, P, siempre.ultima)?.texto).toContain(
      'ya fallaba antes de estos encargos',
    )

    let d = junta(vacio(), 1, 0, 1)
    d = junta(d, 2, 7, 8)
    const suelto = correTodo(empieza(d, 'c8'), (x, c) => x === 'tests/a.test.ts' && c >= 7)
    expect(suelto.ultima.fallas).toEqual([{ pruebas: ['tests/a.test.ts'] }])
    expect(avisoDeCompleta(suelto.d, P, suelto.ultima)?.texto).toContain('no se pudo saber qué encargo fue')
  })

  it('mientras se arregla, la próxima no la encarga otra vez; si el arreglo no alcanzó, lo dice', () => {
    const falla = (x: string, c: number) => x === 'tests/b.test.ts' && c >= 3
    let { d } = correTodo(tanda(), falla)
    d = anotarArreglo(d, P, ['tests/b.test.ts'], 'E-50')
    d = { ...d, encargos: [...d.encargos, e(50, { estado: 'trabajando' })] }
    d = empieza(juntaVarios(d, 6, 10), 'c10')
    const otra = correTodo(d, falla)
    expect(otra.corridas.map((c) => c.commit)).toEqual(['c10', 'c10'])
    expect(otra.ultima.fallas).toEqual([{ pruebas: ['tests/b.test.ts'], deAntes: true, arreglo: 'E-50' }])
    expect(avisoDeCompleta(otra.d, P, otra.ultima)).toBeNull()
    const cerrado = {
      ...otra.d,
      encargos: otra.d.encargos.map((x) =>
        x.id === 'E-50' ? { ...x, estado: 'hecho' as const, juntado: T } : x,
      ),
    }
    expect(avisoDeCompleta(cerrado, P, otra.ultima)?.texto).toContain('E-50 no lo arregló')
  })

  it('cortada dos veces, los juntados no se pierden y se vuelve a correr cuando entra otro', () => {
    let d = tanda()
    d = completaSalio(completaCorre(d, P, { pid: 1, nacio: 1 }), P, { texto: '' }, T).datos
    expect(corridaQueSigue(suya(d), R)).toEqual({ orden: 'pnpm test', commit: 'c5' })
    const x = completaSalio(d, P, { texto: '' }, T)
    expect(x.termino?.ultima.como).toBe('cortada')
    expect(suya(x.datos)).toMatchObject({ base: 'c0', juntados: ['E-1', 'E-2', 'E-3', 'E-4', 'E-5'] })
    expect(tocaCompleta(suya(x.datos), R)).toBeNull()
    expect(tocaCompleta(suya(junta(x.datos, 6, 5, 6)), R)).toBe('se juntaron 6 encargos')
  })

  it('una prueba que en el commit de antes no existía, ahí no fallaba', () => {
    let d = empieza(juntaVarios(vacio(), 1, 2), 'c2')
    const sale = (codigo: number, texto: string) => {
      const x = completaSalio(d, P, { codigo, texto }, T)
      d = x.datos
      return x.termino
    }
    sale(1, salidaCon(['tests/n.test.ts']))
    sale(1, salidaCon(['tests/n.test.ts']))
    let fin: ReturnType<typeof sale>
    while (!fin) fin = sale(1, 'No test files found, exiting with code 1')
    expect(fin.ultima.fallas).toEqual([{ pruebas: ['tests/n.test.ts'], encargo: 'E-2' }])
  })

  it('sin orden para repetir algunas, o sin saber cuál falló, repite y busca con todas', () => {
    const { repetir: _, ...sin } = R
    const r = correTodo(tanda(), (x, c) => x === 'tests/a.test.ts' && c >= 4, undefined, sin)
    expect(new Set(r.corridas.map((c) => c.orden))).toEqual(new Set(['pnpm test']))
    expect(r.ultima.fallas[0]?.encargo).toBe('E-4')
    expect(lasQueFallaron('Error: se cayó')).toEqual(['*'])
  })
})

describe('leer lo que escribió', () => {
  it('saca los archivos de Vitest, con colores, proyectos y barras de Windows, una vez cada uno', () => {
    const texto =
      '\u001b[41m FAIL \u001b[49m tests/a.test.ts > uno\n FAIL  tests\\sub\\b.test.ts > dos\n FAIL  tests/a.test.ts > tres\n' +
      ' FAIL  |node| tests/c.test.ts [ tests/c.test.ts ]\n ✓ tests/d.test.ts (3 tests)\n'
    expect(lasQueFallaron(texto)).toEqual(['tests/a.test.ts', 'tests/sub/b.test.ts', 'tests/c.test.ts'])
  })

  it('un error suelto, demasiados archivos o un nombre que no va en una orden: todas', () => {
    expect(lasQueFallaron(`${salidaCon(['tests/a.test.ts'])}\nUnhandled Errors\n`)).toEqual(['*'])
    expect(lasQueFallaron(salidaCon(Array.from({ length: 101 }, (_, i) => `tests/${i}.test.ts`)))).toEqual([
      '*',
    ])
    expect(lasQueFallaron(salidaCon(['tests/a&calc.test.ts']))).toEqual(['*'])
    expect(ordenDe(R, ['tests/con espacio.test.ts', 'tests/b.test.ts'])).toBe(
      'npx vitest run "tests/con espacio.test.ts" tests/b.test.ts',
    )
  })
})

describe('el turno de las pruebas', () => {
  const q = { proyecto: P, encargo: COMPLETA }
  const pedida = (d: DatosEncargos) => {
    const r = pedir(d, q, ['pruebas'], T, 'pnpm test', undefined, false, 'c5')
    if (!r.ok) throw new Error(r.falta.join())
    return r.datos
  }

  it('espera su lugar como cualquiera, no se confunde con la corrida del chat y no lo despierta al terminar', () => {
    const d = pedida(empieza(juntaVarios(vacio(), 1, 5), 'c5'))
    expect(leerEncargos(escribirEncargos(d)).pedidosChat).toEqual(d.pedidosChat)
    expect(queToca(d, s()).filter((p) => p.que === 'lanzar')).toMatchObject([
      { quien: q, orden: 'pnpm test' },
    ])
    const p = {
      ...q,
      pid: 1,
      nacio: T,
      hijos: [],
      orden: 'pnpm test',
      carpeta: 'C:/foto',
      turno: 'pruebas' as const,
      salida: 'x.log',
      foto: 'c5',
    }
    const corre = programaLanzado(d, p, T)
    expect(corre.pedidosChat).toEqual([])
    expect(verAhora(corre, P, s(), T).turnos[0]?.quien).toBe('Iridium, las pruebas completas')
    const chat = pedir(corre, { proyecto: P, encargo: 'corrida' }, ['pruebas'], T, 'otra.bat')
    if (!chat.ok) throw new Error(chat.falta.join())
    expect(porQueEspera(chat.datos, { proyecto: P, encargo: 'corrida' }, s())).toContain(
      'las tiene Iridium, para las pruebas completas',
    )
    const fin = programaTermino(corre, p, 1, false, T + 1)
    expect([fin.turnos, fin.porContar]).toEqual([[], undefined])
  })

  it('con la cola frenada o detenida, o una versión por entrar, no empieza', () => {
    const d = pedida(empieza(juntaVarios(vacio(), 1, 5), 'c5'))
    const lanza = (x: DatosEncargos, mas = {}) => queToca(x, s(mas)).some((p) => p.que === 'lanzar')
    expect(lanza(d)).toBe(true)
    expect(lanza(ponerFrenada(d, P, true))).toBe(false)
    expect(lanza(d, { porEntrar: true })).toBe(false)
    const quieta = detenerCola({ ...d, encargos: [...d.encargos, e(9, { estado: 'cola' })] }, P, [], 'x', T)
    if (!quieta.ok) throw new Error(quieta.falta.join())
    expect(lanza(quieta.datos)).toBe(false)
  })
})

describe('lo que se encarga y lo que se dice', () => {
  it('el arreglo va al frente que lo rompió, con lo que hace falta para hacerlo, y el chat se entera', () => {
    const r = correTodo(
      empieza(juntaVarios(vacio(), 1, 5), 'c5'),
      (x, c) => x === 'tests/b.test.ts' && c >= 3,
    )
    const culpable = e(3)
    const f = r.ultima.fallas[0]
    if (!f) throw new Error('sin falla')
    const b = encargoDeArreglo(culpable, f, r.probo, R)
    expect(faltaEnEncargo(b, r.d)).toEqual([])
    expect(b).toMatchObject({
      frente: 'frente-3',
      titulo: 'Arreglar la prueba b, que rompió E-3',
      cambia: ['src/3', 'tests/b.test.ts'],
    })
    expect(b.sabe).toContain('Con `c2` pasaba y con `c3` falla')
    expect(b.comprobar).toContain('npx vitest run tests/b.test.ts')
    const dejado = dejar(r.d, b, T)
    if (!dejado.ok) throw new Error(dejado.falta.join())
    const d = anotarArreglo(dejado.datos, P, f.pruebas, 'E-6')
    const aviso = avisoDeCompleta(d, P, r.ultima)
    expect(aviso?.texto).toMatch(/`tests\/b\.test\.ts`: lo rompió E-3\. E-6 lo arregla/)
    const m = paraDespertar(
      { ...d, porContar: [{ proyecto: P, completa: true, ...(aviso as { corto: string; texto: string }) }] },
      P,
      T,
    )
    expect(m?.completas).toEqual(['las pruebas completas salieron en rojo'])
    const mensaje = mensajeParaDespertar(m as NonNullable<typeof m>)
    expect(mensaje).toContain('las pruebas completas salieron en rojo')
    expect(mensaje).not.toContain('la corrida que pediste')
  })

  it('un encargo de un proyecto con la regla sabe que no la corre, ni su evaluador; sin la regla no cambia nada', () => {
    const uno = e(1, { estado: 'trabajando' })
    const con = mensajeDeEncargo(uno, { proyecto: P, completa: R })
    expect(con).toMatch(/Las completas \(`pnpm test`\) no: las corre Iridium sola cada 5 encargos juntados/)
    expect(con).toContain('Al evaluador tampoco se las pidas')
    expect(mensajeParaSeguir(uno, structuredClone(SIN_ENCARGOS), R)).toContain(
      'Las completas (`pnpm test`) no',
    )
    const sin = mensajeDeEncargo(uno, { proyecto: P })
    expect(sin).not.toMatch(/Qué pruebas corres|completas/)
    expect(mensajeDeEncargo(uno, { proyecto: P, completa: null })).toBe(sin)
  })

  it('se ve cuántos van y cómo salió la última', () => {
    let d = juntaVarios(vacio(), 1, 3)
    expect(verCompleta(suya(d), R)).toEqual({
      titulo: '3 de 5 encargos juntados',
      detalle: 'Todavía no corrieron',
    })
    d = correTodo(empieza(juntaVarios(d, 4, 5), 'c5'), () => false).d
    d = junta(d, 6, 5, 6)
    expect(verCompleta(suya(d), R)).toMatchObject({
      titulo: '1 de 5 encargos juntados',
      detalle: 'La última salió bien',
    })
    expect(textoDeFrentes(d, P, s(), [], T, R)).toContain('1 de 5 encargos juntados. La última salió bien')
    expect(textoDeFrentes(d, P, s(), [], T)).not.toContain('pruebas completas')
    d = empieza(d, 'c6')
    expect(verCompleta(suya(d), R).titulo).toBe('Las pruebas completas esperan su turno')
    d = completaCorre(d, P, { pid: 1, nacio: 1 })
    expect(verCompleta(suya(d), R).titulo).toBe('Corren las pruebas completas')
  })
})

describe('qué prueba cada encargo', () => {
  it('las que cambiaron y las que usan directo, o nombran, un archivo que cambió; también por sus partes', () => {
    const pruebas = [
      ['tests/a.test.ts', "import { x } from '../src/main/core/uno'"],
      ['tests/b.test.ts', "import { x } from '../src/main/core/dos'"],
      ['tests/c.test.ts', "readFileSync('docs/diseno/tokens.css')"],
      ['tests/largo.partes.ts', "import { x } from '../src/main/core/uno'"],
      ['tests/largo.1.test.ts', "await import('./largo.partes')"],
      ['tests/nueva.test.ts', ''],
    ]
    const de = (...xs: string[]) => pruebasDeLoTocado(xs, pruebas)
    expect(de('src/main/core/uno.ts')).toEqual(['tests/a.test.ts', 'tests/largo.1.test.ts'])
    expect(de('docs/diseno/tokens.css')).toEqual(['tests/c.test.ts'])
    expect(de('tests/nueva.test.ts')).toEqual(['tests/nueva.test.ts'])
    expect(de('tests/largo.partes.ts')).toEqual(['tests/largo.1.test.ts'])
    expect(de('README.md')).toEqual([])
  })
})
