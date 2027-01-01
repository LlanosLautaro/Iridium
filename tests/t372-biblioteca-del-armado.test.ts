// La Biblioteca que lleva Iridium al armarse (T-372, E-184; `definicion-biblioteca-aparte.md` › Sacar la semilla): la
// última publicada de esta PC o la de GitHub, nunca del repositorio; y lo que se le pide a un estilo o un movimiento al
// guardarlo, que antes miraban las pruebas del repositorio. Con un GitHub de mentira y carpetas temporales.
import { execFile } from 'node:child_process'
import { cp, readdir, readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { problemasNuevos } from '../src/main/core/biblioteca-guardar'
import { armarPublicada, repasarBiblioteca } from '../src/main/core/biblioteca-publicar'
import { CarpetaBiblioteca } from '../src/main/infra/biblioteca'
import { paraElArmado } from '../src/main/infra/biblioteca-del-armado'
import { guardarPublicada } from '../src/main/infra/biblioteca-guardada'
import { githubDePrueba, REPO_DE_PRUEBA } from '../src/main/infra/github-de-prueba'
import {
  A,
  base,
  Copia,
  dosCopias,
  entrada,
  github,
  limpiar,
  PRIVADO,
  preparar,
  registro,
  TRES,
  todo,
} from './pl30-copias'

beforeEach(preparar)
afterEach(limpiar)

const MUESTRA = join('tests', 'muestras', 'biblioteca')
const publicada = (cuerpo: string, dia: number) =>
  armarPublicada(
    new Map(Object.entries({ ...TRES, [A]: entrada('Mapas', cuerpo) })),
    `2026-12-${dia}T10:00:00.000Z`,
  )
const pedirA = () => {
  const falso = githubDePrueba(github.base)
  if (!falso) throw new Error('sin servidor')
  return falso.pedir
}
const o = (x: Partial<Parameters<typeof paraElArmado>[0]> = {}) => ({
  carpeta: join(base, 'datos'),
  repo: () => REPO_DE_PRUEBA,
  privado: PRIVADO,
  fijas: new Set<string>(),
  registrar: (t: string) => registro.push(t),
  pedir: pedirA(),
  ...x,
})

describe('la que va en el armado', () => {
  it('la última de esta PC, sin pedir nada a internet', async () => {
    await guardarPublicada(o().carpeta, publicada('Uno.', 20))
    await guardarPublicada(o().carpeta, publicada('Dos.', 21))
    const pedir = async () => {
      throw new Error('no tenía que pedir')
    }
    const r = await paraElArmado(o({ pedir }))
    expect(r.de).toBe('esta PC')
    expect(r.publicada.zip.equals(publicada('Dos.', 21).zip)).toBe(true)
  })
  it('en una PC que nunca publicó, la de GitHub, sin escribir en los datos de Iridium', async () => {
    await dosCopias()
    const r = await paraElArmado(o())
    expect(r.de).toBe('GitHub')
    expect(r.publicada.zip.equals(github.de('biblioteca.zip') ?? Buffer.alloc(0))).toBe(true)
    await expect(readdir(o().carpeta)).rejects.toThrow()
  })
  it('sin ninguna, o con un zip que no es el de su ficha, falla y dice por qué', async () => {
    await expect(paraElArmado(o())).rejects.toThrow(
      /No hay ninguna Biblioteca publicada.*GitHub respondió 404/,
    )
    await dosCopias()
    const zip = github.ultima.archivos.find((a) => a.name === 'biblioteca.zip')
    if (!zip) throw new Error('sin zip')
    zip.datos = Buffer.from('otra cosa')
    await expect(paraElArmado(o())).rejects.toThrow(/el zip no es el que dice su ficha/)
  })
})

describe('`armar-plugins.mjs`', () => {
  const armar = (datos: string) =>
    new Promise<{ codigo: number; dice: string }>((listo) => {
      const env = { ...process.env, IRIDIUM_DATOS: datos }
      execFile(process.execPath, [resolve('tools/armar-plugins.mjs')], { cwd: base, env }, (e, sale, mal) =>
        listo({ codigo: e ? Number(e.code) : 0, dice: sale + mal }),
      )
    })
  beforeEach(() => cp(resolve('recursos', 'plugins'), join(base, 'recursos', 'plugins'), { recursive: true }))

  it('deja lo publicado tal cual, y una carpeta Biblioteca nueva nace igual', async () => {
    const textos = Object.fromEntries(
      Object.entries(await todo(MUESTRA)).map(([r, t]) => [r, t.replaceAll('\r\n', '\n')]),
    )
    const datos = join(base, 'datos-de-iridium')
    const p = armarPublicada(new Map(Object.entries(textos)), '2026-12-21T10:00:00.000Z')
    await guardarPublicada(join(datos, 'biblioteca'), p)
    expect(await armar(datos)).toMatchObject({ codigo: 0, dice: expect.stringContaining('(de esta PC)') })
    const semilla = join(base, 'out', 'biblioteca')
    const { 'biblioteca.json': ficha, ...entradas } = await todo(semilla)
    expect(entradas).toEqual(textos)
    expect(JSON.parse(ficha ?? '')).toEqual(p.ficha)
    expect((await readdir(join(base, 'out', 'plugins', 'iridium', 'skills'))).sort()).toEqual([
      'biblioteca',
      'iridium',
    ])
    const nueva = new Copia('nueva')
    await new CarpetaBiblioteca({ semilla, registrar: () => {} }).abrir(nueva.carpeta)
    expect(await nueva.entradas()).toEqual(textos)
  })
  it('sin ninguna publicada corta el armado y no deja una biblioteca a medias', async () => {
    // La temporal no es un repositorio: no hay de dónde bajarla.
    const r = await armar(join(base, 'vacia'))
    expect(r.codigo).toBe(1)
    expect(r.dice).toContain('No hay ninguna Biblioteca publicada para armar Iridium')
    expect(await readdir(join(base, 'out'))).toEqual(['plugins'])
  })
})

describe('un estilo y un movimiento, al guardar y al publicar', () => {
  const ruta = 'diseno/estilos/papel-y-tinta.css'
  const conTexto = async (texto: string) =>
    new Map(Object.entries({ ...(await todo(MUESTRA)), [ruta]: texto }))

  it('uno que no se lee no entra; lo que ya estaba así no frena un cambio en otra cosa ni Publicar', async () => {
    const bien = await readFile(join(MUESTRA, ruta), 'utf8')
    const mal = bien.replace('--texto-3: #6b6457', '--texto-3: #a59d8f')
    const antes = await conTexto(bien)
    const despues = await conTexto(mal)
    const { problemas } = problemasNuevos(antes, despues, ruta)
    expect(problemas.map((p) => `${p.archivo} ${p.texto}`)).toEqual([
      expect.stringMatching(/^diseno\/estilos\/papel-y-tinta\.css no se lee bien/),
    ])
    const otra = new Map(despues).set(A, entrada('Mapas'))
    expect(problemasNuevos(despues, otra, A).problemas).toEqual([])
    const hallados = await repasarBiblioteca({
      textos: despues,
      privado: PRIVADO,
      comunes: '',
      fijas: new Set(),
      esperan: [],
      programas: {},
    })
    expect(hallados.filter((h) => h.frena)).toEqual([])
  })
})

it('nada del código ni de las herramientas lee las entradas del repositorio', async () => {
  const mal: string[] = []
  for (const raiz of ['src', 'tools', 'tests', join('recursos', 'plugins')])
    for (const e of await readdir(raiz, { withFileTypes: true, recursive: true })) {
      if (!e.isFile() || !/\.(?:ts|tsx|mjs|ps1|md)$/.test(e.name)) continue
      const texto = await readFile(join(e.parentPath, e.name), 'utf8')
      if (/recursos[\\/]{1,2}biblioteca|'recursos',\s*'biblioteca'/.test(texto)) mal.push(e.name)
    }
  // Esa la nombra para comprobar que no esté.
  expect(mal).toEqual(['pl-biblioteca.test.ts'])
})
