// T-382 (En paralelo, D-439): lo repetido no ocupa dos veces en la papelera, cada copia se recupera entera aunque otra se
// borre, y una papelera llena de copias repetidas se destraba sola. Con archivos de verdad, inventados, y un tope chico.
import { existsSync } from 'node:fs'
import {
  link,
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rename,
  rm,
  stat,
  utimes,
  writeFile,
} from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  comoHacerLugar,
  hacerLugar,
  idDeAntes,
  PAPELERA_LLENA,
  porQueNoEntra,
  queHacerSinLugar,
} from '../src/main/core/papelera'
import {
  enPapelera,
  faltaLugar,
  guardarAntes,
  limpiarPapelera,
  PapeleraLlena,
  papeleraDe,
  type QueEntrega,
} from '../src/main/infra/papelera'
import { Huellas } from '../src/main/infra/repetidos'

const DIA = 24 * 60 * 60_000
const HOY = 100 * DIA

let raiz: string
let alfa: string
let datos: string

const q = (desde: number, proyecto = 'alfa'): QueEntrega => ({
  proyecto: proyecto === 'alfa' ? alfa : join(raiz, proyecto),
  copia: join(datos, 'copias', `${proyecto}-1`, 'armas'),
  frente: 'armas',
  encargo: 'E-1',
  desde,
})
const donde = (proyecto = 'alfa') => papeleraDe(datos, dirname(q(0, proyecto).copia))
const poner = async (en: string, ruta: string, texto: string) => {
  await mkdir(dirname(join(en, ruta)), { recursive: true })
  await writeFile(join(en, ruta), texto)
}
const lista = async (en: string) => {
  const nombres = await readdir(en, { recursive: true, withFileTypes: true })
  const salen = []
  for (const n of nombres)
    if (n.isFile()) {
      const ruta = join(n.parentPath, n.name)
      salen.push({
        relativa: ruta.slice(en.length + 1).replaceAll('\\', '/'),
        bytes: (await stat(ruta)).size,
      })
    }
  return salen
}
/** Lo que ocupan de verdad las copias guardadas: cada archivo del disco, una vez. */
const ocupa = async (proyecto = 'alfa') => {
  const vistos = new Map<string, number>()
  for (const f of await enPapelera(donde(proyecto)))
    for (const a of await lista(f.carpeta)) {
      const s = await stat(join(f.carpeta, a.relativa), { bigint: true })
      vistos.set(String(s.ino), a.bytes)
    }
  return [...vistos.values()].reduce((t, b) => t + b, 0)
}
const antes = async (desde: number, o: { ahora?: number; tope?: number } = {}) =>
  guardarAntes(datos, q(desde), await lista(alfa), { ahora: HOY, ...o })
/** Una copia como las guardaba la versión anterior: todo copiado de nuevo. */
async function vieja(desde: number, archivos: Record<string, string>, cuando: number, proyecto = 'alfa') {
  const id = idDeAntes('armas', 'E-1', desde)
  const carpeta = join(donde(proyecto), id)
  for (const [r, t] of Object.entries(archivos)) await poner(carpeta, r, t)
  const ficha = {
    id,
    proyecto: q(0, proyecto).proyecto,
    frente: 'armas',
    cuando,
    vence: cuando + 30 * DIA,
    archivos: Object.keys(archivos).length,
    bytes: Object.values(archivos).reduce((t, x) => t + x.length, 0),
    nombres: Object.keys(archivos),
    antes: 'E-1',
  }
  await writeFile(`${carpeta}.json`, JSON.stringify(ficha))
  return carpeta
}
const texto = (carpeta: string, r: string) => readFile(join(carpeta, r), 'utf8')

beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-t382-'))
  alfa = join(raiz, 'alfa')
  datos = join(raiz, 'datos')
  await poner(alfa, 'arte/arma.uasset', 'arma-uno..')
  await poner(alfa, 'arte/casa.umap', 'casa-uno..')
})
afterEach(() => rm(raiz, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }))

describe('lo repetido no ocupa dos veces', () => {
  it('dos entregas con lo mismo ocupan una vez; al cambiar uno, se guarda solo ese', async () => {
    const a = await antes(1)
    const b = await antes(2)
    expect(await ocupa()).toBe(20)
    await writeFile(join(alfa, 'arte/arma.uasset'), 'arma-dos..')
    const c = await antes(3)
    expect(await ocupa()).toBe(30)
    for (const x of [a, b]) expect(await texto(x.carpeta, 'arte/arma.uasset')).toBe('arma-uno..')
    expect(await texto(c.carpeta, 'arte/arma.uasset')).toBe('arma-dos..')
    expect(await texto(c.carpeta, 'arte/casa.umap')).toBe('casa-uno..')
  })

  it('nunca comparte con el proyecto: cambiarlo ahí adentro no cambia ninguna copia', async () => {
    const a = await antes(1)
    const b = await antes(2)
    await writeFile(join(alfa, 'arte/arma.uasset'), 'pisada....')
    for (const x of [a, b]) expect(await texto(x.carpeta, 'arte/arma.uasset')).toBe('arma-uno..')
  })

  it('un cambio del mismo tamaño y con la misma fecha se guarda igual', async () => {
    const ruta = join(alfa, 'arte/arma.uasset')
    const fecha = new Date(1_700_000_000_000)
    await utimes(ruta, fecha, fecha)
    await antes(1)
    await antes(2)
    await writeFile(ruta, 'arma-dos..')
    await utimes(ruta, fecha, fecha)
    expect(await texto((await antes(3)).carpeta, 'arte/arma.uasset')).toBe('arma-dos..')
  })

  it('con otro nombre o en otra carpeta también se reconoce', async () => {
    await antes(1)
    await rename(join(alfa, 'arte/arma.uasset'), join(alfa, 'arte/pistola.uasset'))
    const b = await antes(2)
    expect(await texto(b.carpeta, 'arte/pistola.uasset')).toBe('arma-uno..')
    expect(await ocupa()).toBe(20)
  })

  it('al borrar o vencer una, la otra queda entera', async () => {
    const a = await antes(1, { ahora: HOY - 31 * DIA })
    const b = await antes(2, { ahora: HOY - 5 * DIA })
    const c = await antes(3)
    await limpiarPapelera(datos, HOY)
    expect(existsSync(a.carpeta)).toBe(false)
    // El usuario borra otra a mano, en el Explorador.
    await rm(b.carpeta, { recursive: true })
    expect(await texto(c.carpeta, 'arte/arma.uasset')).toBe('arma-uno..')
    expect(await texto(c.carpeta, 'arte/casa.umap')).toBe('casa-uno..')
  })

  it('si para entrar hay que borrar la vieja con la que comparte, lo compartido no se pierde', async () => {
    const a = await antes(1, { ahora: HOY - 10 * DIA })
    // Las tres últimas nunca se borran solas (T-407).
    for (const i of [11, 12, 13]) await vieja(i, { 'v.txt': '' }, HOY - i)
    await writeFile(join(alfa, 'arte/arma.uasset'), 'arma-dos..')
    const b = await antes(2, { tope: 20 })
    expect(existsSync(a.carpeta)).toBe(false)
    expect(await texto(b.carpeta, 'arte/casa.umap')).toBe('casa-uno..')
    expect(await texto(b.carpeta, 'arte/arma.uasset')).toBe('arma-dos..')
  })

  it('no se enlaza a un archivo de la papelera que además vive afuera', async () => {
    const a = await antes(1)
    // Una copia que se está cerrando comparte sus archivos con la papelera hasta que se borra.
    const afuera = join(raiz, 'sigue-viva.uasset')
    await link(join(a.carpeta, 'arte/arma.uasset'), afuera)
    const b = await antes(2)
    await writeFile(afuera, 'cambiada..')
    expect(await texto(b.carpeta, 'arte/arma.uasset')).toBe('arma-uno..')
  })
})

describe('la papelera llena', () => {
  const mismas = { 'arte/arma.uasset': 'arma-uno..', 'arte/casa.umap': 'casa-uno..' }

  it('llena de copias repetidas de antes, se destraba sola y no se pierde ninguna', async () => {
    const copias = []
    for (const i of [1, 2, 3])
      copias.push(await vieja(i, { ...mismas, 'arte/arma.uasset': `arma-${i}....` }, HOY - i * DIA))
    await writeFile(join(alfa, 'arte/arma.uasset'), 'arma-nueva')
    expect(await ocupa()).toBe(60)
    expect(await faltaLugar(datos, q(9), await lista(alfa), 0, { ahora: HOY, tope: 60 })).toBeNull()
    const nueva = await antes(9, { tope: 50 })
    expect(await ocupa()).toBe(50)
    for (const [i, c] of copias.entries()) {
      expect(await texto(c, 'arte/arma.uasset')).toBe(`arma-${i + 1}....`)
      expect(await texto(c, 'arte/casa.umap')).toBe('casa-uno..')
    }
    expect(await texto(nueva.carpeta, 'arte/arma.uasset')).toBe('arma-nueva')
    expect((await readdir(donde())).filter((n) => n.includes('a-medias'))).toEqual([])
  })

  it('la llenó otro proyecto con lo suyo repetido: también se destraba, sin mezclar los dos', async () => {
    const b1 = await vieja(1, mismas, HOY - DIA, 'beta')
    const b2 = await vieja(2, mismas, HOY - DIA, 'beta')
    const a = await antes(3, { tope: 40 })
    expect([await ocupa('beta'), await ocupa()]).toEqual([20, 20])
    await writeFile(join(a.carpeta, 'arte/arma.uasset'), 'tocada....')
    for (const b of [b1, b2]) expect(await texto(b, 'arte/arma.uasset')).toBe('arma-uno..')
  })

  it('llena con las tres últimas del proyecto no borra nada, no entrega y dice qué borrar', async () => {
    const x = await vieja(1, { 'a.uasset': 'aaaaaaaaaa' }, HOY - 3 * DIA)
    const y = await vieja(2, { 'a.uasset': 'bbbbbbbbbb' }, HOY - 2 * DIA)
    const z = await vieja(3, { 'a.uasset': 'cccccccccc' }, HOY - 1 * DIA)
    const o = { ahora: HOY, tope: 35 }
    const f = await faltaLugar(datos, q(9), await lista(alfa), 0, o)
    expect(f?.motivo).toBe(PAPELERA_LLENA)
    // Con las dos más viejas alcanza (10 + 20 ≤ 35). Son de las últimas: solas se van recién al cumplir su mes.
    expect(f?.papelera?.borrar.map((n) => n.split(/[\\/]/).at(-1))).toEqual([
      idDeAntes('armas', 'E-1', 1),
      idDeAntes('armas', 'E-1', 2),
    ])
    expect(f?.papelera?.sola).toBe(HOY + 28 * DIA)
    await expect(antes(9, o)).rejects.toBeInstanceOf(PapeleraLlena)
    for (const c of [x, y, z]) expect(existsSync(join(c, 'a.uasset'))).toBe(true)
    expect(await enPapelera(donde())).toHaveLength(3)
    // El usuario borra esas dos, y entra.
    await rm(x, { recursive: true })
    await rm(y, { recursive: true })
    expect(await faltaLugar(datos, q(9), await lista(alfa), 0, o)).toBeNull()
  })

  it('no lee dos veces lo que ya comparó, tampoco al reabrir Iridium', async () => {
    await vieja(1, { 'a.uasset': 'aaaaaaaaaa' }, HOY - DIA)
    await vieja(2, { 'a.uasset': 'bbbbbbbbbb' }, HOY - DIA)
    const intento = async () => faltaLugar(datos, q(9), await lista(alfa), 0, { ahora: HOY, tope: 25 })
    expect(await intento()).not.toBeNull()
    const archivo = join(datos, 'papelera-huellas.json')
    const uno = await stat(archivo, { bigint: true })
    const sabe = Object.keys(JSON.parse(await readFile(archivo, 'utf8'))).length
    // Los dos guardados y los dos del proyecto, que son del mismo tamaño.
    expect(sabe).toBe(4)
    expect(await intento()).not.toBeNull()
    // Solo se escribe cuando se leyó algo nuevo.
    expect((await stat(archivo, { bigint: true })).mtimeNs).toBe(uno.mtimeNs)
    await writeFile(archivo, 'roto')
    expect(await Huellas.abrir(datos)).toBeTruthy()
    expect(await intento()).not.toBeNull()
  })
})

describe('las cuentas, sin disco', () => {
  const f = (id: string, dias: number, partes: Record<string, number>) => ({
    id,
    cuando: HOY - dias * DIA,
    bytes: Object.values(partes).reduce((t, b) => t + b, 0),
    partes: new Map(Object.entries(partes)),
  })
  it('lo compartido cuenta una vez, y no se borra una vieja que no da lugar', () => {
    const ultimas = [f('u1', 1, {}), f('u2', 1, {})]
    const hay = [f('a', 20, { x: 5 }), f('b', 15, { y: 5 }), f('c', 2, { x: 5 }), ...ultimas]
    // Ocupan 10; borrar «a» no libera nada porque «c» usa lo mismo.
    expect(hacerLugar(hay, 5, HOY, 15)).toMatchObject({ entra: true, sobran: [] })
    const r = hacerLugar(hay, 5, HOY, 10)
    expect([r.entra, r.sobran.map((x) => x.id)]).toEqual([true, ['b']])
    // Lo que la nueva comparte tampoco se libera.
    expect(hacerLugar(hay, 5, HOY, 5, true, { comparte: new Map([['y', 5]]) }).entra).toBe(false)
  })
  it('dice qué puede hacer el usuario; si es más grande que la papelera, que borrar no alcanza', () => {
    const hay = [f('a', 3, { x: 5 }), f('b', 2, { y: 5 })]
    const una = queHacerSinLugar(hay, 5, HOY, 12, (x) => x.id)
    expect(una.borrar).toEqual(['a'])
    expect(comoHacerLugar([una])).toContain('borra esta copia: «a»')
    expect(comoHacerLugar([una])).toContain('Si no borras nada, esperan como mucho hasta el')
    // Quedó al cerrar una copia: puede ser trabajo sin entregar.
    expect(comoHacerLugar([una])).toContain('Antes de borrar «a», ábrela')
    const enorme = queHacerSinLugar(hay, 50, HOY, 12, (x) => x.id)
    expect(enorme).toEqual({ pide: 50, tope: 12, borrar: [] })
    expect(comoHacerLugar([una, enorme])).toMatch(/borra esta copia: «a»[\s\S]*borrar no alcanza/)
    expect(comoHacerLugar([enorme])).toMatch(/borrar no alcanza[\s\S]*sigue esperando/)
    expect(comoHacerLugar([enorme])).not.toContain('Abre la papelera')
    expect([porQueNoEntra(una), porQueNoEntra(enorme)]).toEqual([
      PAPELERA_LLENA,
      expect.stringContaining('más grande que la papelera'),
    ])
  })
  it('con otro encargo esperando lo mismo, dice de una vez lo que hace falta para los dos', () => {
    const hay = [f('a', 4, { x: 5 }), f('b', 3, { y: 5 }), f('c', 2, { z: 5 })]
    const con = (otros: number) => queHacerSinLugar(hay, 5, HOY, 15, (x) => x.id, { otros })
    expect(con(0).borrar).toEqual(['a'])
    expect(con(5).borrar).toEqual(['a', 'b'])
    // Si juntos no entran ni borrando todo, el de este.
    expect(con(50).borrar).toEqual(['a'])
  })
})
