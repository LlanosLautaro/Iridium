// PA-I14 (En paralelo, parte 7; T-339, D-414): los archivos que git no guarda, con repositorios de verdad. Cada caso de
// `docs/modulos/paralelo/encargos.md` › Llevar un archivo y los criterios de la iteración.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readdir, readFile, rm, stat, symlink, utimes, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Paralelo } from '../src/main/app/paralelo'
import { esNivel, hacerLugar, idDeAntes, sinContar, sinGitDeEstado } from '../src/main/core/papelera'
import type { Copia } from '../src/main/core/paralelo'
import { borrarCopia, crearCopia } from '../src/main/infra/copias'
import { antesDe, guardarAntes, limpiarPapelera, PapeleraLlena, papeleraDe } from '../src/main/infra/papelera'
import {
  type Entrega,
  EntregaChoca,
  entregar,
  type Huellas,
  mirarDestinos,
  RutaMala,
  revisarEntrega,
  traer,
} from '../src/main/infra/pesados'
import { repoModelo } from './preparar/repo-modelo'

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 })

const DIA = 24 * 60 * 60_000
const ARMA = 'Contenido/Armas/colt.uasset'
const NIVEL = 'Contenido/Mapas/casa.umap'

let raiz: string
let alfa: string
let datos: string
let copia: Copia
let huellas: Huellas

const git = (carpeta: string, ...args: string[]) =>
  execFileSync('git', ['-C', carpeta, ...args], { encoding: 'utf8', windowsHide: true })
async function escribir(carpeta: string, ruta: string, contenido: string): Promise<void> {
  await mkdir(dirname(join(carpeta, ruta)), { recursive: true })
  await writeFile(join(carpeta, ruta), contenido, 'utf8')
}
const leer = (carpeta: string, ruta: string) => readFile(join(carpeta, ruta), 'utf8')
const anotar = async (h: Huellas) => {
  huellas = { ...huellas, ...h }
}
const entrega = (mas: Partial<Entrega> = {}): Entrega => ({
  proyecto: alfa,
  copia: copia.carpeta,
  frente: 'armas',
  encargo: 'E-1',
  desde: 1000,
  cambia: [],
  entrega: [{ de: 'Contenido/Armas', a: 'Contenido/Armas' }],
  ...mas,
})
/** Los pasos de dar la carpeta: revisar, guardar lo de antes y llevar. */
async function dar(q: Entrega) {
  const r = await revisarEntrega(datos, q, huellas)
  expect([r.faltan, r.chocan, r.sinLugar]).toEqual([[], [], null])
  const antes = await guardarAntes(datos, q, r.antes)
  return { ...(await entregar(datos, q, huellas, anotar)), antes }
}
const sobras = async (carpeta: string) =>
  (await readdir(carpeta, { recursive: true })).filter((n) => n.includes('a-medias'))

const muestra = repoModelo(async (en) => {
  git(en, 'init', '-q', '-b', 'dev')
  git(en, 'config', 'user.name', 'Prueba')
  git(en, 'config', 'user.email', 'prueba@ejemplo.com')
  git(en, 'config', 'core.autocrlf', 'false')
  await escribir(en, '.gitignore', 'Contenido/\nSaved/\nIntermediate/\n')
  await escribir(en, 'Juego.uproject', '{}')
  await escribir(en, 'codigo/arma.cpp', 'v1')
  git(en, 'add', '-A')
  git(en, 'commit', '-qm', 'inicio')
})

beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-pa14-'))
  alfa = join(raiz, 'Alfa')
  datos = join(raiz, 'datos')
  await muestra(alfa)
  await escribir(alfa, ARMA, 'vieja')
  await escribir(alfa, NIVEL, 'mapa')
  copia = await crearCopia(datos, alfa, 'armas', 5)
  huellas = await mirarDestinos(alfa, ['Contenido/Armas'])
})
afterEach(async () => {
  await rm(raiz, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
})

describe('lo que se calcula sin disco', () => {
  it('lo que git no tiene: ignorado, cambiado y nuevo; de un renombre, la ruta de ahora', () => {
    expect(sinGitDeEstado('R  nueva.txt\0vieja.txt\0 M a b.txt\0?? c.txt\0!! Contenido/\0')).toEqual([
      'nueva.txt',
      'a b.txt',
      'c.txt',
      'Contenido',
    ])
  })
  it('los niveles, sin los autoguardados', () => {
    expect(esNivel('Contenido/a.umap')).toBe(true)
    expect(esNivel('Contenido/__ExternalActors__/x/y.uasset')).toBe(true)
    expect(esNivel('Saved/Autosaves/a.umap')).toBe(false)
    expect(esNivel('Contenido/a.uasset')).toBe(false)
  })
  it('una copia de verdad más grande que el tope no entra ni con la papelera vacía', () => {
    expect(hacerLugar([], 50, 0, 10, true).entra).toBe(false)
    expect(idDeAntes('armas', 'E-1', 1000)).not.toBe(idDeAntes('armas', 'E-1', 1001))
  })
})

describe('la copia de antes', () => {
  it('guarda lo que cambia y git no tiene, y los niveles siempre; no lo guardado ni lo que se genera', async () => {
    await escribir(alfa, 'codigo/arma.cpp', 'sin guardar')
    await escribir(alfa, 'codigo/otro.cpp', 'nuevo')
    await escribir(alfa, 'Intermediate/x.obj', 'x')
    await escribir(alfa, 'Contenido/Sonido/a.uasset', 'de otro')
    const q = entrega({
      cambia: ['codigo', 'Contenido/Armas', 'Intermediate', 'Juego.uproject'],
      entrega: [],
    })
    const r = await revisarEntrega(datos, q, huellas)
    expect(r.antes.map((a) => a.relativa).sort()).toEqual(
      [ARMA, NIVEL, 'codigo/arma.cpp', 'codigo/otro.cpp'].sort(),
    )
    // Revisar no toca nada.
    expect(existsSync(join(datos, 'papelera'))).toBe(false)
  })

  it('encuentra lo ignorado aunque la ruta venga con otras mayúsculas', async () => {
    const r = await revisarEntrega(datos, entrega({ cambia: ['contenido/ARMAS'], entrega: [] }), huellas)
    expect(r.antes.map((a) => a.relativa.toLowerCase())).toContain(ARMA.toLowerCase())
  })

  it('cambiar el archivo del juego no la cambia, y al revés', async () => {
    const q = entrega({ cambia: ['Contenido/Armas'], entrega: [] })
    const a = await guardarAntes(datos, q, (await revisarEntrega(datos, q, huellas)).antes)
    // Se escribe adentro del mismo archivo: con un enlace, cambiarían los dos.
    await writeFile(join(alfa, ARMA), 'cambiada en el juego')
    expect(await leer(a.carpeta, ARMA)).toBe('vieja')
    await writeFile(join(a.carpeta, ARMA), 'x')
    expect(await leer(alfa, ARMA)).toBe('cambiada en el juego')
  })

  it('la que se cortó a la mitad se hace de nuevo; la que está hecha no se repite', async () => {
    const q = entrega({ cambia: ['Contenido/Armas'], entrega: [] })
    const donde = papeleraDe(datos, dirname(copia.carpeta))
    const id = idDeAntes('armas', 'E-1', 1000)
    await escribir(donde, `${id}.a-medias/${ARMA}`, 'vie')
    expect(await antesDe(datos, q)).toBeNull()
    const { antes } = await revisarEntrega(datos, q, huellas)
    const a = await guardarAntes(datos, q, antes)
    expect(await leer(a.carpeta, ARMA)).toBe('vieja')
    expect(await sobras(donde)).toEqual([])
    await writeFile(join(alfa, ARMA), 'a mitad de la entrega')
    expect((await revisarEntrega(datos, q, huellas)).antes).toEqual([])
    await guardarAntes(datos, q, antes)
    expect(await leer(a.carpeta, ARMA)).toBe('vieja')
  })

  it('una a medias que nadie retomó se borra al día siguiente', async () => {
    const donde = papeleraDe(datos, dirname(copia.carpeta))
    await escribir(donde, `x.a-medias/${ARMA}`, 'vie')
    await limpiarPapelera(datos)
    expect(await sobras(donde)).not.toEqual([])
    await limpiarPapelera(datos, Date.now() + 2 * DIA)
    expect(await sobras(donde)).toEqual([])
  })

  it('no avisa que nadie llevó esos archivos, ni se ve como una copia cerrada', async () => {
    const q = entrega({ cambia: ['Contenido/Armas'], entrega: [] })
    const a = await guardarAntes(datos, q, (await revisarEntrega(datos, q, huellas)).antes)
    expect(a.antes).toBe('E-1')
    expect(sinContar([a], 1)).toEqual([])
    expect(await new Paralelo({ datos } as ConstructorParameters<typeof Paralelo>[0]).papelera(alfa)).toEqual(
      [],
    )
  })

  it('sin lugar en la papelera o en el disco, lo dice y no toca nada', async () => {
    await escribir(copia.carpeta, ARMA, 'nueva')
    const q = entrega()
    const llena = await revisarEntrega(datos, q, huellas, { tope: 3 })
    expect(llena.sinLugar).toContain('papelera')
    await expect(guardarAntes(datos, q, llena.antes, { tope: 3 })).rejects.toBeInstanceOf(PapeleraLlena)
    expect((await revisarEntrega(datos, q, huellas, { libre: async () => 1000 })).sinLugar).toContain('disco')
    expect(await leer(alfa, ARMA)).toBe('vieja')
  })
})

describe('entregar', () => {
  it('lleva lo nuevo y lo que cambió, y lo reemplazado queda en la copia de antes', async () => {
    await escribir(copia.carpeta, ARMA, 'nueva')
    await escribir(copia.carpeta, 'Contenido/Armas/Mi niña.uasset', 'cargador')
    const r = await dar(entrega())
    expect(r.llevados.sort()).toEqual(['Contenido/Armas/Mi niña.uasset', ARMA].sort())
    expect(await leer(alfa, ARMA)).toBe('nueva')
    expect(await leer(r.antes.carpeta, ARMA)).toBe('vieja')
    expect(await leer(r.antes.carpeta, NIVEL)).toBe('mapa')
    // Los dos siguen vivos: cambiar uno no cambia el otro.
    await writeFile(join(copia.carpeta, ARMA), 'otra más')
    expect(await leer(alfa, ARMA)).toBe('nueva')
    expect(await sobras(alfa)).toEqual([])
  })

  it('guarda también lo que pisa y git sí tiene', async () => {
    huellas = await mirarDestinos(alfa, ['codigo/arma.cpp'])
    await escribir(copia.carpeta, 'arte/arma.cpp', 'v2')
    const r = await dar(entrega({ entrega: [{ de: 'arte/arma.cpp', a: 'codigo/arma.cpp' }] }))
    expect(await leer(alfa, 'codigo/arma.cpp')).toBe('v2')
    expect(await leer(r.antes.carpeta, 'codigo/arma.cpp')).toBe('v1')
  })

  it('tres entregas seguidas dejan tres copias de antes y llevan solo lo que cambió', async () => {
    await escribir(copia.carpeta, 'Contenido/Armas/fija.uasset', 'fija')
    const antes: string[] = []
    for (const [i, v] of ['uno', 'dos', 'tres'].entries()) {
      await escribir(copia.carpeta, ARMA, v)
      const r = await dar(entrega({ desde: 1000 + i }))
      expect(r.llevados).toEqual(i === 0 ? [ARMA, 'Contenido/Armas/fija.uasset'] : [ARMA])
      antes.push(await leer(r.antes.carpeta, ARMA))
    }
    expect(antes).toEqual(['vieja', 'uno', 'dos'])
    expect(await leer(alfa, ARMA)).toBe('tres')
  })

  it('un corte a la mitad sigue desde el que faltaba, también si no llegó a anotarlo', async () => {
    for (const n of ['a', 'b', 'c']) await escribir(copia.carpeta, `Contenido/Armas/${n}.uasset`, n)
    await escribir(copia.carpeta, ARMA, 'nueva')
    const q = entrega()
    const { antes } = await revisarEntrega(datos, q, huellas)
    const guardada = await guardarAntes(datos, q, antes)
    let van = 0
    const corte = async (h: Huellas) => {
      if (++van === 3) throw new Error('corte')
      await anotar(h)
    }
    await expect(entregar(datos, q, huellas, corte)).rejects.toThrow('corte')
    // Lo que quedó de un archivo cortado mientras se copiaba.
    await escribir(alfa, 'Contenido/Armas/c.uasset.iridium-a-medias', 'x')
    const r = await revisarEntrega(datos, q, huellas)
    expect([r.chocan, r.antes]).toEqual([[], []])
    expect((await entregar(datos, q, huellas, anotar)).llevados).toEqual([ARMA])
    expect(await leer(alfa, ARMA)).toBe('nueva')
    expect(await leer(guardada.carpeta, ARMA)).toBe('vieja')
    expect(existsSync(join(guardada.carpeta, 'Contenido/Armas/a.uasset'))).toBe(false)
    expect(Object.keys(huellas)).toHaveLength(4)
    expect(await sobras(alfa)).toEqual([])
  })

  it('uno que cambió por otro lado no se pisa, y entonces no se lleva ninguno', async () => {
    await escribir(copia.carpeta, ARMA, 'nueva')
    await escribir(copia.carpeta, 'Contenido/Armas/a.uasset', 'a')
    await escribir(alfa, ARMA, 'de otro')
    const q = entrega()
    const r = await revisarEntrega(datos, q, huellas)
    expect(r.chocan).toEqual([ARMA])
    await guardarAntes(datos, q, r.antes)
    await expect(entregar(datos, q, huellas, anotar)).rejects.toBeInstanceOf(EntregaChoca)
    expect(await leer(alfa, ARMA)).toBe('de otro')
    expect(await leer(copia.carpeta, ARMA)).toBe('nueva')
    expect(existsSync(join(alfa, 'Contenido/Armas/a.uasset'))).toBe(false)
    // Dado por visto, la próxima lo reemplaza.
    await anotar(await mirarDestinos(alfa, [ARMA]))
    expect((await revisarEntrega(datos, q, huellas)).chocan).toEqual([])
  })

  it('uno nuevo que otro ya puso con otro contenido choca; igual, no', async () => {
    await escribir(copia.carpeta, 'Contenido/Armas/a.uasset', 'mía')
    await escribir(alfa, 'Contenido/Armas/a.uasset', 'suya')
    // Mismo tamaño y misma fecha: igual hay que leerlos.
    for (const c of [copia.carpeta, alfa])
      await utimes(join(c, 'Contenido/Armas/a.uasset'), new Date(5000), new Date(5000))
    expect((await revisarEntrega(datos, entrega(), huellas)).chocan).toEqual(['Contenido/Armas/a.uasset'])
    await escribir(alfa, 'Contenido/Armas/a.uasset', 'mía')
    const r = await revisarEntrega(datos, entrega(), huellas)
    expect([r.chocan, r.llevar]).toEqual([[], []])
  })

  it('guardar de nuevo lo mismo, con otra fecha, no es un cambio', async () => {
    await utimes(join(alfa, ARMA), new Date(5000), new Date(5000))
    await escribir(copia.carpeta, ARMA, 'nueva')
    expect((await revisarEntrega(datos, entrega(), huellas)).chocan).toEqual([])
  })

  it('lo que el frente no tocó queda como lo dejó otro, y no choca', async () => {
    await escribir(alfa, 'Contenido/Armas/b.uasset', 'b1')
    huellas = await mirarDestinos(alfa, ['Contenido/Armas'])
    await anotar(
      (await traer({ proyecto: alfa, copia: copia.carpeta, trae: ['Contenido/Armas'] }, huellas)).huellas,
    )
    await escribir(copia.carpeta, ARMA, 'nueva')
    await escribir(alfa, 'Contenido/Armas/b.uasset', 'b2 de otro')
    const r = await dar(entrega())
    expect(r).toMatchObject({ llevados: [ARMA], ajenos: ['Contenido/Armas/b.uasset'] })
    expect(await leer(alfa, 'Contenido/Armas/b.uasset')).toBe('b2 de otro')
  })

  it('sin la hoja o sin los archivos, dice cuál falta; sin la copia de antes, no toca nada', async () => {
    const q = entrega({ hoja: 'docs/hoja.md', entrega: [{ de: 'arte/x.fbx', a: 'Contenido/x.fbx' }] })
    expect((await revisarEntrega(datos, q, huellas)).faltan).toEqual(['docs/hoja.md', 'arte/x.fbx'])
    await escribir(copia.carpeta, ARMA, 'nueva')
    await expect(entregar(datos, entrega(), huellas, anotar)).rejects.toThrow('copia de antes')
    expect(await leer(alfa, ARMA)).toBe('vieja')
  })

  it('no sale del proyecto ni entra en .git, tampoco por un enlace', async () => {
    const afuera = join(raiz, 'afuera')
    await mkdir(afuera)
    await symlink(afuera, join(alfa, 'Contenido', 'enlace'), 'junction')
    await symlink(join(alfa, '.git'), join(alfa, 'Contenido', 'g'), 'junction')
    await escribir(copia.carpeta, 'arte/x.fbx', 'x')
    for (const a of ['Contenido/enlace/x.fbx', 'Contenido/g/x', '../x.fbx', 'Juego.uproject/x'])
      await expect(
        revisarEntrega(datos, entrega({ entrega: [{ de: 'arte/x.fbx', a }] }), huellas),
      ).rejects.toBeInstanceOf(RutaMala)
    await symlink(afuera, join(copia.carpeta, 'arte', 'e'), 'junction')
    await expect(
      revisarEntrega(datos, entrega({ entrega: [{ de: 'arte', a: 'Contenido/arte' }] }), huellas),
    ).rejects.toThrow('es un enlace')
    expect(await readdir(afuera)).toEqual([])
  })
})

describe('traer', () => {
  const pedir = (mas = {}) => traer({ proyecto: alfa, copia: copia.carpeta, trae: [], ...mas }, huellas)

  it('al abrir, copia de verdad lo que pide y dice lo que no está', async () => {
    const r = await pedir({ trae: ['Contenido/Mapas', 'Contenido/no.uasset'] })
    expect([r.traidos, r.faltan]).toEqual([[NIVEL], ['Contenido/no.uasset']])
    await writeFile(join(copia.carpeta, NIVEL), 'tocado en la copia')
    expect(await leer(alfa, NIVEL)).toBe('mapa')
  })

  it('al soltar, trae lo que cambió en el juego, y la entrega que sigue no choca', async () => {
    await escribir(alfa, 'Contenido/Armas/de-otro.uasset', 'enorme')
    huellas = await mirarDestinos(alfa, ['Contenido/Armas'])
    await escribir(copia.carpeta, ARMA, 'nueva')
    const q = entrega()
    await dar(q)
    await escribir(alfa, ARMA, 'ajustada en el juego')
    await escribir(alfa, 'Contenido/Armas/material.uasset', 'lo hizo el motor')
    const r = await pedir({ entrega: q.entrega })
    expect(r.traidos.sort()).toEqual([ARMA, 'Contenido/Armas/material.uasset'].sort())
    // Lo que ya estaba y nadie cambió no se trae.
    expect(existsSync(join(copia.carpeta, 'Contenido/Armas/de-otro.uasset'))).toBe(false)
    await anotar(r.huellas)
    await escribir(copia.carpeta, ARMA, 'segunda')
    expect((await dar({ ...q, desde: 2000 })).llevados).toEqual([ARMA])
  })

  it('no pisa lo que el frente cambió en su copia, y después choca en vez de perderse', async () => {
    await escribir(copia.carpeta, ARMA, 'nueva')
    const q = entrega()
    await dar(q)
    await escribir(alfa, ARMA, 'ajustada en el juego')
    await escribir(copia.carpeta, ARMA, 'corregida en la copia')
    const r = await pedir({ entrega: q.entrega })
    expect(r.conservados).toEqual([ARMA])
    expect(await leer(copia.carpeta, ARMA)).toBe('corregida en la copia')
    await anotar(r.huellas)
    expect((await revisarEntrega(datos, { ...q, desde: 2000 }, huellas)).chocan).toEqual([ARMA])
  })

  it('dice lo que el juego borró, y la entrega que sigue no lo vuelve a poner', async () => {
    await escribir(copia.carpeta, ARMA, 'nueva')
    const q = entrega()
    await dar(q)
    await rm(join(alfa, ARMA))
    expect((await pedir({ entrega: q.entrega })).yaNoEstan).toEqual([ARMA])
    expect((await dar({ ...q, desde: 2000 })).ajenos).toEqual([ARMA])
    expect(existsSync(join(alfa, ARMA))).toBe(false)
  })

  it('cerrar la copia después no lleva a la papelera lo que el proyecto ya tiene', async () => {
    await escribir(copia.carpeta, ARMA, 'nueva')
    await dar(entrega())
    expect(await borrarCopia(datos, copia)).toBeNull()
    expect((await stat(join(alfa, ARMA))).size).toBe(5)
  })
})
