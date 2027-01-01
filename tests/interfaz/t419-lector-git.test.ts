// T-419: git se consulta una vez para todos los que lo miran, y nada si nadie lo mira.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { gitLeido, leerGit, mirarGit } from '../../src/renderer/secciones/proyecto/lectorGit'

let listas: ((g: unknown) => void)[] = []
let docs: ((ruta: string) => void)[] = []
let ruta = ''
let n = 0
const git = vi.fn((_: string) => new Promise((r) => listas.push(r)))
/** Contesta las que están en marcha y deja correr lo que sigue. */
const contestar = async (g: unknown = { tipo: 'ok' }) => {
  await vi.advanceTimersByTimeAsync(0)
  for (const r of listas.splice(0)) r(g)
  await vi.advanceTimersByTimeAsync(0)
}
const pasan = async (ms: number) => {
  for (let i = 0; i < ms; i += 1000) {
    await vi.advanceTimersByTimeAsync(1000)
    await contestar()
  }
}

beforeEach(() => {
  vi.useFakeTimers()
  listas = []
  docs = []
  ruta = `C:/P/Alfa${n++}`
  git.mockClear()
  vi.stubGlobal('document', { hasFocus: () => true })
  vi.stubGlobal('window', {
    setInterval,
    clearInterval,
    iridium: {
      git,
      alCambiarDocs: (f: (ruta: string) => void) => {
        docs.push(f)
        return () => docs.splice(docs.indexOf(f), 1)
      },
    },
  })
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('un solo lector de git por proyecto (T-419)', () => {
  it('tres que lo miran, al ritmo del que más seguido lo pide y sin repetir', async () => {
    const avisos = [vi.fn(), vi.fn(), vi.fn()] as const
    const soltar = [
      mirarGit(ruta, 10_000, avisos[0]),
      mirarGit(ruta, 4000, avisos[1]),
      mirarGit(ruta, 4000, avisos[2]),
    ]
    await pasan(12_000)
    expect(git).toHaveBeenCalledTimes(3)
    for (const a of avisos) expect(a).toHaveBeenCalledTimes(3)
    for (const s of soltar) s()
  })

  it('tapados Archivos y Git, queda el ritmo de la barra; sin nadie, ninguna', async () => {
    const barra = mirarGit(ruta, 10_000, vi.fn())
    const archivos = mirarGit(ruta, 4000, vi.fn())
    archivos()
    await pasan(20_000)
    expect(git).toHaveBeenCalledTimes(2)
    barra()
    await pasan(20_000)
    expect(git).toHaveBeenCalledTimes(2)
    expect(docs).toHaveLength(0)
  })

  it('un documento que cambia se lee una vez para todos', async () => {
    const soltar = [mirarGit(ruta, 10_000, vi.fn()), mirarGit(ruta, 4000, vi.fn())]
    for (const f of docs) f(ruta.replaceAll('/', '\\'))
    await contestar()
    expect(git).toHaveBeenCalledTimes(1)
    for (const s of soltar) s()
  })

  it('lo que cambia con una lectura en marcha se lee después: no queda lo viejo', async () => {
    const soltar = mirarGit(ruta, 10_000, vi.fn())
    leerGit(ruta)
    leerGit(ruta)
    await vi.advanceTimersByTimeAsync(0)
    expect(git).toHaveBeenCalledTimes(1)
    leerGit(ruta)
    leerGit(ruta)
    await contestar('vieja')
    await contestar('nueva')
    expect(git).toHaveBeenCalledTimes(2)
    expect(gitLeido(ruta)).toBe('nueva')
    soltar()
  })
})
