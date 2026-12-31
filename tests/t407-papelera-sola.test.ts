// T-407 (Frentes): la papelera llena se vacía sola. Qué se borra y qué nunca, cuánto libera de verdad, que quede anotado y
// a cuántos encargos frena si ni así alcanza. Con archivos de verdad, inventados, y un tope chico.
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { verAhora } from '../src/main/core/ahora'
import {
  anotarSinPapelera,
  type Borrador,
  type DatosEncargos,
  dejar,
  empezo,
  escribirEncargos,
  frenadosPorPapelera,
  pedir,
  ponerFrenada,
  type Resultado,
  SIN_ENCARGOS,
  type Situacion,
} from '../src/main/core/encargos'
import { textoDeFrentes } from '../src/main/core/encargos-textos'
import {
  hacerLugar,
  idDeAntes,
  idEnPapelera,
  leerBorradas,
  seBorranSolas,
  verBorradas,
} from '../src/main/core/papelera'
import type { Copia } from '../src/main/core/paralelo'
import {
  faltaLugar,
  guardarAntes,
  guardarEnPapelera,
  lasBorradas,
  PapeleraLlena,
  papeleraDe,
  type QueEntrega,
} from '../src/main/infra/papelera'

const DIA = 24 * 60 * 60_000
const HOY = 100 * DIA

let raiz: string
let datos: string

const ruta = (p: string) => join(raiz, p)
const copiaDe = (p: string) => join(datos, 'copias', `${p}-1`, 'armas')
const donde = (p: string) => papeleraDe(datos, dirname(copiaDe(p)))
const poner = async (en: string, r: string, texto: string) => {
  await mkdir(dirname(join(en, r)), { recursive: true })
  await writeFile(join(en, r), texto)
}
/** Algo guardado hace `dias`: la copia de antes de `encargo` o, sin él, lo que quedó al cerrar una copia. */
async function hay(
  p: string,
  n: number,
  dias: number,
  encargo: string | null,
  archivos: Record<string, string>,
) {
  const id = encargo ? idDeAntes('armas', encargo, n) : idEnPapelera('mapa', n * 1000)
  const carpeta = join(donde(p), id)
  await mkdir(carpeta, { recursive: true })
  for (const [r, t] of Object.entries(archivos)) await poner(carpeta, r, t)
  const cuando = HOY - dias * DIA
  const ficha = {
    id,
    proyecto: ruta(p),
    frente: 'armas',
    cuando,
    vence: cuando + 30 * DIA,
    archivos: Object.keys(archivos).length,
    bytes: Object.values(archivos).reduce((t, x) => t + x.length, 0),
    nombres: Object.keys(archivos),
    ...(encargo ? { antes: encargo } : {}),
  }
  await writeFile(`${carpeta}.json`, JSON.stringify(ficha))
  return carpeta
}
const q: () => QueEntrega = () => ({
  proyecto: ruta('alfa'),
  copia: copiaDe('alfa'),
  frente: 'armas',
  encargo: 'E-9',
  desde: 99,
})
const nueva = [{ relativa: 'arma.uasset', bytes: 10 }]
const estan = (cs: string[]) => cs.map((c) => existsSync(c) && existsSync(`${c}.json`))

beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-t407-'))
  datos = join(raiz, 'datos')
  await poner(ruta('alfa'), 'arma.uasset', 'arma-nueva')
})
afterEach(() => rm(raiz, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }))

const borrador = (frente: string, mas: Partial<Borrador> = {}): Borrador => ({
  proyecto: 'D:/p/Alfa',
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

describe('qué se borra solo', () => {
  const f = (id: string, dias: number, mas: { proyecto?: string; antes?: string } = {}) => ({
    id,
    cuando: HOY - dias * DIA,
    bytes: 1,
    proyecto: 'alfa',
    ...mas,
  })
  const de = (id: string, dias: number, proyecto = 'alfa') => f(id, dias, { antes: id, proyecto })
  const ids = (xs: { id: string }[]) => xs.map((x) => x.id)

  it('primero lo de más de una semana, después las copias de antes; nunca las tres últimas de cada proyecto', () => {
    const fichas = [
      ...[6, 5, 4, 3, 2, 1].map((d) => de(`a${d}`, d)),
      ...[9, 5, 4, 3].map((d) => de(`b${d}`, d, 'beta')),
      // Lo que quedó al cerrar: solo lo de más de una semana, y sin contar las tres últimas.
      ...[12, 6, 5, 4, 3].map((d) => f(`c${d}`, d)),
    ]
    expect(ids(seBorranSolas(fichas, HOY))).toEqual(['c12', 'b9', 'a6', 'a5', 'a4'])
    expect(ids(seBorranSolas(fichas, HOY, (x) => x.id === 'a6' || x.id === 'b9'))).toEqual([
      'c12',
      'a5',
      'a4',
    ])
  })

  it('de un encargo abierto, las del medio sí; nunca la primera ni las dos últimas (T-429)', () => {
    const fichas = [
      ...[9, 6.5, 6, 5.5, 5, 4.5].map((d) => f(`x${d}`, d, { antes: 'E-1' })),
      // Otro proyecto con el mismo número es otro encargo.
      ...[6.4, 6.3, 6.2, 6.1].map((d) => f(`y${d}`, d, { antes: 'E-1', proyecto: 'beta' })),
      ...[3, 2, 1].map((d) => de(`u${d}`, d)),
    ]
    const abierta = (x: { antes?: string; proyecto?: string }) => x.antes === 'E-1'
    expect(ids(seBorranSolas(fichas, HOY, abierta))).toEqual(['x6.5', 'x6', 'x5.5'])
    expect(ids(seBorranSolas(fichas, HOY, (x) => (abierta(x) ? 'sin-saber' : false)))).toEqual([])
  })

  it('las justas: la chica que no hacía falta se queda', () => {
    const fichas = [
      { ...de('chica', 6), bytes: 1 },
      { ...de('grande', 5), bytes: 10 },
      ...[3, 2, 1].map((d) => de(`u${d}`, d)),
    ]
    expect(ids(hacerLugar(fichas, 8, HOY, 14, true).sobran)).toEqual(['grande'])
  })
})

describe('en el disco', () => {
  it('llena de copias de esta semana, entra borrando solo las más viejas que hacen falta, y queda anotado', async () => {
    const viejas = []
    for (const d of [6, 5, 4, 3, 2, 1]) viejas.push(await hay('alfa', d, d, `E-${d}`, { x: `alfa-${d}....` }))
    const beta = []
    for (const d of [6.5, 6.4, 6.3]) beta.push(await hay('beta', d * 10, d, 'E-70', { x: `beta-${d}..` }))
    const cerrada = await hay('alfa', 1, 6.9, null, { x: 'al-cerrar.' })
    // Son diez de 10; con una más y un tope de 90, hay que soltar dos.
    const o = { ahora: HOY, tope: 90 }
    expect(await faltaLugar(datos, q(), nueva, 0, o)).toBeNull()
    expect(await lasBorradas(datos)).toEqual([])
    const n = await guardarAntes(datos, q(), nueva, o)
    expect(await readFile(join(n.carpeta, 'arma.uasset'), 'utf8')).toBe('arma-nueva')
    expect(estan(viejas)).toEqual([false, false, true, true, true, true])
    expect(estan([...beta, cerrada])).toEqual([true, true, true, true])

    const b = await lasBorradas(datos)
    expect(b.map((x) => [x.antes, x.libero, x.borrada])).toEqual([
      ['E-6', 10, HOY],
      ['E-5', 10, HOY],
    ])
    expect(verBorradas(b, HOY)).toMatchObject([
      { cuando: HOY, libero: 20, para: 'para el encargo E-9 de alfa', copias: [{ proyecto: 'alfa' }, {}] },
    ])
    // Al mes deja de verse.
    expect(verBorradas(b, HOY + 30 * DIA)).toEqual([])
    expect(leerBorradas('roto')).toEqual([])
    expect(leerBorradas('[{"id":"x"},null]')).toEqual([])
  })

  it('la de un encargo abierto no se borra; si `encargos.json` no se entiende, ninguna', async () => {
    const viejas = []
    for (const d of [6, 5, 4, 3, 2])
      viejas.push(await hay('alfa', d, d, `E-${d === 6 ? 1 : d}`, { x: `alfa-${d}....` }))
    const d = bien(dejar(SIN_ENCARGOS, borrador('armas', { proyecto: ruta('alfa') }), HOY))
    const o = { ahora: HOY, tope: 55 }
    await writeFile(join(datos, 'encargos.json'), 'roto')
    expect(await faltaLugar(datos, q(), nueva, 0, o)).not.toBeNull()
    await writeFile(join(datos, 'encargos.json'), escribirEncargos(d))
    await guardarAntes(datos, q(), nueva, o)
    expect(estan(viejas)).toEqual([true, false, true, true, true])
  })

  describe('un encargo abierto que entrega muchas veces (T-429)', () => {
    const abierto = async () =>
      writeFile(
        join(datos, 'encargos.json'),
        escribirEncargos(bien(dejar(SIN_ENCARGOS, borrador('armas', { proyecto: ruta('alfa') }), HOY))),
      )
    const suya = () => ({ ...q(), encargo: 'E-1' })

    it('nueve copias que pasan la mitad del tope: se borran solo las del medio que hacen falta', async () => {
      const comun = 'comun'.repeat(4)
      const nueve = []
      for (let i = 0; i < 9; i++)
        nueve.push(await hay('alfa', i + 1, 1 - i / 100, 'E-1', { comun, juego: `juego-${i}...` }))
      await abierto()
      // Ocupan 20 + 9 × 10 = 110 de 125; la nueva pide 40 y hacen falta tres del medio.
      await poner(ruta('alfa'), 'arma.uasset', 'n'.repeat(40))
      const grande = [{ relativa: 'arma.uasset', bytes: 40 }]
      const o = { ahora: HOY, tope: 125 }
      expect(await faltaLugar(datos, suya(), grande, 0, o)).toBeNull()
      const n = await guardarAntes(datos, suya(), grande, o)
      expect(existsSync(n.carpeta)).toBe(true)
      expect(estan(nueve)).toEqual([true, false, false, false, true, true, true, true, true])
      expect((await lasBorradas(datos)).map((b) => b.libero)).toEqual([10, 10, 10])
    })

    it('con cinco encargos abiertos llenando, cada uno conserva la primera y las dos últimas', async () => {
      const cinco = []
      for (let i = 0; i < 5; i++)
        cinco.push(await hay('alfa', i + 1, 5 - i / 10, 'E-1', { x: `vieja-${i}...` }))
      for (const d of [3, 2, 1]) await hay('alfa', d * 100, d, `E-7${d}`, { x: `otra-${d}....` })
      await abierto()
      // Ocupan 80: con 70 alcanza borrando las dos del medio; con 60, no, y no se borra ninguna.
      const f = await faltaLugar(datos, q(), nueva, 0, { ahora: HOY, tope: 60 })
      expect(f?.papelera?.borrar.length).toBeGreaterThan(0)
      expect(estan(cinco)).toEqual([true, true, true, true, true])
      await guardarAntes(datos, q(), nueva, { ahora: HOY, tope: 70 })
      expect(estan(cinco)).toEqual([true, false, false, true, true])
    })

    it('lo que el encargo tocó por primera vez en una del medio pasa a la primera antes de borrarla', async () => {
      const cs = [
        await hay('alfa', 1, 6, 'E-1', { 'a.umap': 'a-original' }),
        await hay('alfa', 2, 5, 'E-1', { 'a.umap': 'a-segundo.', 'arte/b.umap': 'b-orig' }),
        await hay('alfa', 3, 4, 'E-1', { 'a.umap': 'a-tercero.', 'arte/b.umap': 'b-segu' }),
        await hay('alfa', 4, 3, 'E-1', { 'a.umap': 'a-cuarto..' }),
        await hay('alfa', 5, 2, 'E-1', { 'a.umap': 'a-quinto..' }),
        await hay('alfa', 6, 1, 'E-1', { 'a.umap': 'a-sexto...' }),
      ]
      await abierto()
      // Ocupan 72. Las dos del medio liberan 26, no 32: el original de `b` se queda.
      const o = { ahora: HOY, tope: 56 }
      expect(await faltaLugar(datos, suya(), nueva, 0, { ...o, tope: 55 })).not.toBeNull()
      await guardarAntes(datos, suya(), nueva, o)
      expect(estan(cs)).toEqual([true, false, false, true, true, true])
      const primera = cs[0] as string
      expect(await readFile(join(primera, 'a.umap'), 'utf8')).toBe('a-original')
      expect(await readFile(join(primera, 'arte/b.umap'), 'utf8')).toBe('b-orig')
      expect(JSON.parse(await readFile(`${primera}.json`, 'utf8'))).toMatchObject({ archivos: 2, bytes: 16 })
      expect((await lasBorradas(datos)).map((b) => b.libero)).toEqual([10, 16])
    })
  })

  it('con archivos compartidos, lo liberado es lo que de verdad dejó de ocupar', async () => {
    const comun = 'comun'.repeat(4)
    const viejas = []
    for (const d of [6, 5, 4, 3, 2, 1])
      viejas.push(await hay('alfa', d, d, `E-${d}`, { comun, suyo: `suyo-${d}....` }))
    // Junto, ocupa 20 + 6 × 10 = 80; borrar una libera lo suyo, no lo común.
    await guardarAntes(datos, q(), nueva, { ahora: HOY, tope: 80 })
    expect(estan(viejas)).toEqual([false, true, true, true, true, true])
    expect((await lasBorradas(datos)).map((b) => b.libero)).toEqual([10])
    const s = await stat(join(viejas[1] as string, 'comun'))
    expect(s.nlink).toBe(5)
    expect(await readFile(join(viejas[5] as string, 'comun'), 'utf8')).toBe(comun)
  })

  it('si ni así entra, no borra nada ni lo anota, y pide borrar a mano solo lo que Iridium no borra', async () => {
    const viejas = []
    for (const d of [6, 5, 4, 3]) viejas.push(await hay('alfa', d, d, `E-${d}`, { x: `alfa-${d}....` }))
    const cerrada = await hay('alfa', 1, 6.9, null, { x: 'al-cerrar.' })
    const o = { ahora: HOY, tope: 25 }
    const f = await faltaLugar(datos, q(), nueva, 0, o)
    // Ocupan 50 y entran 25. Borradas las tres últimas, la de E-6 pasa a ser de las últimas: también se pide. La que quedó
    // al cerrar una copia no hace falta, y no se nombra.
    expect(f?.papelera?.borrar.map((x) => x.split(/[\\/]/).at(-1))).toEqual([
      idDeAntes('armas', 'E-6', 6),
      idDeAntes('armas', 'E-5', 5),
      idDeAntes('armas', 'E-4', 4),
      idDeAntes('armas', 'E-3', 3),
    ])
    expect(f?.papelera?.mirar).toBeUndefined()
    await expect(guardarAntes(datos, q(), nueva, o)).rejects.toBeInstanceOf(PapeleraLlena)
    expect(estan([...viejas, cerrada])).toEqual([true, true, true, true, true])
    expect(await lasBorradas(datos)).toEqual([])
    // Borradas las que dice, entra.
    for (const v of viejas) await rm(v, { recursive: true })
    expect(await faltaLugar(datos, q(), nueva, 0, o)).toBeNull()
  })

  it('lo que Iridium puede borrar solo no se le pide al usuario', async () => {
    for (const d of [6, 5, 4, 3, 2]) await hay('alfa', d, d, `E-${d}`, { x: `alfa-${d}....` })
    const cerradas = [await hay('beta', 1, 3, null, { x: 'c'.repeat(40) })]
    const o = { ahora: HOY, tope: 60 }
    // Ocupan 90: solas se irían dos, y falta. Con la de Beta alcanza, pero puede ser trabajo: va última y con su aviso.
    const f = (await faltaLugar(datos, q(), nueva, 0, o))?.papelera
    for (const x of f?.borrar ?? []) await rm(join(datos, 'papelera', x), { recursive: true })
    expect(await faltaLugar(datos, q(), nueva, 0, o)).toBeNull()
    expect(estan(cerradas)).toEqual([!f?.mirar?.length])
  })

  it('al cerrar una copia, el mismo criterio', async () => {
    const viejas = []
    for (const d of [6, 5, 4, 3]) viejas.push(await hay('beta', d, d, `E-${d}`, { x: `beta-${d}....` }))
    const c = { proyecto: ruta('alfa'), carpeta: copiaDe('alfa'), frente: 'armas', desde: 5 } as Copia
    await poner(c.carpeta, 'pesado.fbx', 'x'.repeat(20))
    await expect(guardarEnPapelera(datos, c, ['pesado.fbx'], { ahora: HOY, tope: 45 })).rejects.toThrow(
      /llena[\s\S]*borra «beta-1/,
    )
    expect(estan(viejas)).toEqual([true, true, true, true])
    await guardarEnPapelera(datos, c, ['pesado.fbx'], { ahora: HOY, tope: 50 })
    expect(estan(viejas)).toEqual([false, true, true, true])
    expect(verBorradas(await lasBorradas(datos), HOY)[0]?.para).toBe('al cerrar una copia de alfa')
  })
})

describe('a cuántos frena', () => {
  const P = 'D:/p/Alfa'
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
  function cadena(): DatosEncargos {
    let d = SIN_ENCARGOS
    const sumar = (frente: string, mas: Partial<Borrador> = {}) => {
      d = bien(dejar(d, borrador(frente, mas), HOY))
    }
    sumar('armas', { cambia: ['src/armas', 'arte/casa.umap'] })
    sumar('mapa', { despuesDe: ['E-1'] })
    sumar('sonido', { despuesDe: ['E-2'] })
    sumar('casas', { cambia: ['arte/casa.umap'] })
    sumar('armas')
    sumar('menu')
    sumar('otro', { proyecto: 'D:/p/Beta', cambia: ['arte/casa.umap'] })
    d = empezo(d, 'E-1', { copia: 'D:/c/armas', chat: 'c1' }, HOY)
    d = bien(pedir(d, { proyecto: P, encargo: 'E-1' }, ['carpeta'], HOY))
    return anotarSinPapelera(d, 'E-1', { pide: 10, tope: 20, borrar: ['alfa-1\\x'] })
  }
  const ids = (xs: { id: string }[]) => xs.map((x) => x.id)

  it('cuenta los que esperan detrás, directo, en cadena, por el frente y por lo que se pisa; no los demás', () => {
    const r = frenadosPorPapelera(cadena(), P, s())
    expect(ids(r.esperan)).toEqual(['E-1'])
    expect(ids(r.detras)).toEqual(['E-2', 'E-3', 'E-4', 'E-5'])
    // Con la cola frenada por el usuario, no es por la papelera.
    expect(frenadosPorPapelera(ponerFrenada(cadena(), P, true), P, s())).toEqual({ esperan: [], detras: [] })
  })

  it('figura frenado, no trabajando, aunque su IA todavía escriba: en Frentes y para la IA del proyecto', () => {
    const d = cadena()
    const con = s({ respondiendo: new Set(['E-1']) })
    const a = verAhora(d, P, con, HOY)
    expect(a.trabajando).toEqual([])
    expect(a.cola.filter((e) => e.frenado).map((e) => [e.id, e.detalle])).toEqual([
      ['E-1', 'frenado porque la papelera de Iridium está llena'],
    ])
    expect(a.necesita[0]?.titulo).toBe('5 encargos están frenados porque la papelera de Iridium está llena')
    expect(a.necesita[0]?.detalle).toContain('Uno espera lugar y otros 4 esperan detrás.')
    const ver = textoDeFrentes(d, P, con, [])
    expect(ver).toMatch(/- E-1 [^\n]*: frenado porque la papelera de Iridium está llena\./)
    expect(ver).not.toMatch(/- E-1 [^\n]*trabajando/)
    expect(ver).toContain('Frenados por la papelera de Iridium: 5.')
  })
})
