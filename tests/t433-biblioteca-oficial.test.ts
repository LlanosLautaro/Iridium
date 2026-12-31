// En la PC que publica la Biblioteca, la carpeta manda (T-433, R-251, D-470): nada espera, nada se reemplaza y nada se
// borra, y saber que es esa PC no depende de que git conteste en cada arranque.
import { access, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { leerCambiosVista } from '../src/main/app/biblioteca-cambios'
import { huellaDe } from '../src/main/core/biblioteca-cambios'
import { CarpetaBiblioteca } from '../src/main/infra/biblioteca'
import { bibliotecaOficial } from '../src/main/infra/biblioteca-oficial'
import { A, B, base, C, Copia, dosCopias, entrada, limpiar, preparar, registro, TRES } from './pl30-copias'

const N = 'juegos/nueva.md'
const DIAS = ['21', '22', '23', '24'].map((d) => `2026-12-${d}T10:00:00.000Z`) as [
  string,
  string,
  string,
  string,
]

/** Una copia que publica: la misma, con la carpeta mandando. */
class Oficial extends Copia {
  es = true
  override get escritor() {
    return new CarpetaBiblioteca({
      semilla: this.semilla,
      publicada: () => this.nube.guardada(),
      oficial: async () => this.es,
      registrar: (t) => registro.push(t),
    })
  }
  guardada = (ruta: string, texto: string) =>
    readFile(join(this.carpeta, '.iridium', 'versiones', ruta, `${huellaDe(texto)}.md`), 'utf8')
  vista = () =>
    leerCambiosVista(
      { escritor: this.escritor, carpeta: this.carpeta, fijas: new Set() },
      new Map([[A, 'A']]),
    )
}
let una: Oficial
beforeEach(async () => {
  await preparar()
  una = new Oficial('una')
  await una.sembrar(TRES)
})
afterEach(limpiar)

const mia = entrada('Mapas', 'Lo mío.')
const suya = entrada('Mapas', 'Lo que trae la app.')

describe('en la PC que publica', () => {
  it('lo cambiado en los dos lados queda como en la carpeta, sin esperar, también al reabrir y con otra versión', async () => {
    await una.abrir()
    await una.poner({ [A]: mia })
    for (const [i, texto] of [suya, suya, entrada('Mapas', 'Otra más.')].entries()) {
      await una.sembrar({ ...TRES, [A]: texto }, DIAS[i])
      await una.abrir()
      expect(await una.esperan()).toEqual([])
      expect((await una.vista()).esperan).toEqual([])
      expect(await una.entradas()).toEqual({ ...TRES, [A]: mia })
      expect(await una.guardada(A, texto)).toBe(texto)
    }
  })
  it('tampoco reemplaza una sin tocar ni saca la que la app ya no trae', async () => {
    await una.abrir()
    await una.sembrar({ [A]: suya, [B]: TRES[B] }, DIAS[0])
    await una.abrir()
    expect(await una.entradas()).toEqual(TRES)
  })
  it('una que la carpeta no tuvo nunca entra; una borrada no vuelve, la haya traído la app o no', async () => {
    await una.abrir()
    await una.poner({ 'juegos/propia.md': entrada('Propia') })
    await una.abrir()
    await una.sacar('juegos/propia.md')
    await una.sacar(C)
    await una.abrir()
    const nueva = { ...TRES, [C]: entrada('Colores', 'Dos.'), [N]: entrada('Nueva') }
    await una.sembrar({ ...nueva, 'juegos/propia.md': entrada('Propia', 'De la app.') }, DIAS[0])
    await una.abrir()
    await una.abrir()
    expect(Object.keys(await una.entradas()).sort()).toEqual([A, B, N])
    // Ni aunque después deje de ser la que publica.
    una.es = false
    await una.sembrar({ ...nueva, 'juegos/propia.md': entrada('Propia', 'Otra.') }, DIAS[1])
    await una.abrir()
    expect(Object.keys(await una.entradas()).sort()).toEqual([A, B, N])
  })
  it('la que ya esperaba deja de esperar al abrir, y lo que decía queda guardado', async () => {
    una.es = false
    await una.abrir()
    await una.poner({ [A]: mia })
    await una.sembrar({ ...TRES, [A]: suya }, DIAS[1])
    await una.abrir()
    expect(await una.esperan()).toEqual([A])
    una.es = true
    // También con una app de antes, o sin nada que traer.
    await una.sembrar(TRES, DIAS[0])
    await una.abrir()
    await expect(access(join(una.carpeta, '.iridium', 'nuevas', A))).rejects.toThrow()
    expect(await una.guardada(A, suya)).toBe(suya)
    expect(await una.entradas()).toEqual({ ...TRES, [A]: mia })
    una.es = false
    await una.sembrar({ ...TRES, [A]: suya }, DIAS[2])
    await una.abrir()
    expect(await una.esperan()).toEqual([])
  })
  it('sin nada que traer, también deja de esperar', async () => {
    una.es = false
    await una.abrir()
    await una.poner({ [A]: mia })
    await una.sembrar({ ...TRES, [A]: suya }, DIAS[1])
    await una.abrir()
    una.es = true
    await rm(una.semilla, { recursive: true })
    await una.abrir()
    await expect(access(join(una.carpeta, '.iridium', 'nuevas', A))).rejects.toThrow()
    expect(await una.guardada(A, suya)).toBe(suya)
  })
  it('lo publicado desde otro lado tampoco la cambia', async () => {
    const { una: otra } = await dosCopias()
    una = new Oficial('oficial')
    await una.sembrar(TRES)
    await una.abrir()
    await una.poner({ [A]: mia })
    await una.ponerseAlDia()
    await otra.poner({ [A]: suya, [B]: entrada('Mundos', 'Dos.') })
    await otra.publicar()
    expect((await una.ponerseAlDia()).tipo).toBe('nueva')
    expect(await una.entradas()).toEqual({ ...TRES, [A]: mia })
    expect(await una.esperan()).toEqual([])
  })
  it('sin la carpeta, se rehace entera', async () => {
    await una.abrir()
    await rm(una.carpeta, { recursive: true })
    await una.abrir()
    expect(await una.entradas()).toEqual(TRES)
  })
  it('abrirla otra vez con lo mismo no anota nada', async () => {
    await una.abrir()
    await una.poner({ [A]: mia })
    await una.sembrar({ ...TRES, [A]: suya }, DIAS[0])
    await una.abrir()
    const como = async () => [
      await readFile(join(una.carpeta, '.iridium', 'base.json'), 'utf8'),
      await readFile(join(una.carpeta, '.iridium', 'cambios.jsonl'), 'utf8'),
    ]
    const antes = await como()
    await una.abrir()
    expect(await como()).toEqual(antes)
  })
})

describe('saber que es esa PC', () => {
  let archivo: string
  let respuestas: string[][]
  let preguntas: number
  beforeEach(() => {
    archivo = join(base, 'datos', 'biblioteca', 'oficial.json')
    preguntas = 0
  })
  /** Un arranque; cada vez que se miran las cuentas da la respuesta que sigue, y al final repite la última. */
  const arranque = (r: string[][], x: { seArmaAca?: boolean; repo?: string | null } = {}) => {
    respuestas = r
    return bibliotecaOficial({
      archivo,
      seArmaAca: true,
      repo: 'Muestra/iridium',
      cuentas: async () => {
        preguntas++
        return (respuestas.length > 1 ? respuestas.shift() : respuestas[0]) ?? []
      },
      registrar: () => {},
      espera: 1,
      ...x,
    })()
  }

  it('con la cuenta dueña lo es, y si en otro arranque no se puede leer, sigue siendo', async () => {
    expect(await arranque([['muestra']])).toBe(true)
    expect(await arranque([[]])).toBe(true)
    // En desarrollo, sin repositorio, vale lo anotado.
    expect(await arranque([[]], { repo: null })).toBe(true)
  })
  it('la primera vez insiste antes de decir que no, y no anota lo que no sabe', async () => {
    expect(await arranque([[], [], ['muestra']])).toBe(true)
    await rm(archivo)
    preguntas = 0
    expect(await arranque([[]])).toBe(false)
    expect(preguntas).toBe(3)
    await expect(access(archivo)).rejects.toThrow()
  })
  it('con otra cuenta deja de ser; donde no se arma Iridium no lo es ni pregunta', async () => {
    await arranque([['muestra']])
    expect(await arranque([['otra']])).toBe(false)
    expect(await arranque([[]])).toBe(false)
    await arranque([['muestra']])
    preguntas = 0
    expect(await arranque([['muestra']], { seArmaAca: false })).toBe(false)
    expect(preguntas).toBe(0)
  })
  it('una nota rota o de otro repositorio no vale', async () => {
    await mkdir(dirname(archivo), { recursive: true })
    for (const t of ['{', '{"repo":"otro/iridium"}', 'null']) {
      await writeFile(archivo, t)
      expect(await arranque([[]])).toBe(false)
    }
  })
})
