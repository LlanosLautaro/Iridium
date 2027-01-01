// PA-I18 (En paralelo; D-415): compartir código no frena a nadie. Qué se puede mezclar y qué no, mirando carpetas de
// verdad, y la copia del avance solo que no entra al proyecto hasta que su IA la probó con lo que cambió mientras tanto.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { pedidoProbarJunto } from '../src/compartido/juntar'
import { Paralelo } from '../src/main/app/paralelo'
import { leerCopias } from '../src/main/core/paralelo'
import { noSeMezcla } from '../src/main/core/toca'
import { choquesQueFrenan, vaDeAUno } from '../src/main/infra/toca'
import { repoModelo } from './preparar/repo-modelo'

const git = (en: string, ...args: string[]) =>
  execFileSync('git', args, { cwd: en, encoding: 'utf8', stdio: 'pipe', windowsHide: true }).trim()

let raiz: string
let alfa: string
const poner = async (en: string, archivo: string, texto = 'x\n') => {
  await mkdir(dirname(join(en, archivo)), { recursive: true })
  await writeFile(join(en, archivo), texto)
}
const guardar = async (en: string, archivo: string, texto: string) => {
  await poner(en, archivo, texto)
  git(en, 'add', '--', archivo)
  git(en, 'commit', '-m', `cambia ${archivo}`)
}

beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-pa18-'))
  alfa = join(raiz, 'Alfa')
  await mkdir(alfa)
})
afterEach(async () => {
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
})

describe('qué se puede mezclar', () => {
  it('el código y los textos, sí; niveles, modelos, texturas y sonidos, no', () => {
    for (const r of ['Source/Partida.cpp', 'datos/juego.json', 'src/a.ts', 'docs/x.md', 'casa.py', 'src'])
      expect(noSeMezcla(r), r).toBe(false)
    for (const r of ['Content/Casa.umap', 'a.uasset', 'colt.BLEND', 'piel.png', 'tiro.wav', 'nivel.tscn'])
      expect(noSeMezcla(r), r).toBe(true)
  })

  it('una carpeta, por lo que tiene: una imagen entre el código no la vuelve pesada', async () => {
    for (const a of ['src/a.ts', 'src/b.ts', 'src/c.ts', 'src/icono.png']) await poner(alfa, a)
    for (const a of ['Content/Armas/a.uasset', 'Content/Armas/b.uasset', 'Content/leeme.txt'])
      await poner(alfa, a)
    expect(await vaDeAUno(alfa, 'src')).toBe(false)
    expect(await vaDeAUno(alfa, 'Content')).toBe(true)
    expect(await vaDeAUno(alfa, 'todavia-no-existe')).toBe(false)
  })

  it('los choques que quedan son los de lo pesado', async () => {
    await poner(alfa, 'Content/a.uasset')
    const f = (clave: string, choques: { clave: string; en: string[] }[]) => ({ clave, choques })
    const r = await choquesQueFrenan(alfa, [
      f('manos', [
        { clave: 'movimiento', en: ['Source/Partida.cpp'] },
        { clave: 'armas', en: ['Source/Arma.cpp', 'Content'] },
      ]),
    ])
    expect(r[0]?.choques).toEqual([{ clave: 'armas', en: ['Content'] }])
  })
})

describe('la copia del avance solo se prueba con lo nuevo antes de entrar', { timeout: 60_000 }, () => {
  const frentes = ['manos', 'movimiento'].map((clave) => ({
    clave,
    nombre: clave,
    toca: ['Source/Partida.cpp'],
    choques: [],
  }))
  const trabajan = new Set<string>()
  let p: Paralelo

  const muestra = repoModelo(async (en) => {
    await poner(en, 'Source/Partida.cpp', Array.from({ length: 30 }, (_, i) => `linea ${i}\n`).join(''))
    git(en, 'init', '-b', 'dev')
    git(en, 'config', 'user.email', 'prueba@ejemplo.com')
    git(en, 'config', 'user.name', 'Prueba')
    git(en, 'config', 'core.autocrlf', 'false')
    git(en, 'add', '-A')
    git(en, 'commit', '-m', 'primero')
  })
  beforeEach(async () => {
    trabajan.clear()
    await muestra(alfa)
    p = new Paralelo({
      datos: join(raiz, 'datos'),
      trabajando: (r) => trabajan.has(r),
      mandar: async () => {},
      aLaVez: async () => 4,
      alCambio: () => {},
    })
    await p.iniciar()
  })
  const cambiar = async (en: string, linea: number, por: string) => {
    const t = await readFile(join(en, 'Source/Partida.cpp'), 'utf8')
    await guardar(en, 'Source/Partida.cpp', t.replace(`linea ${linea}\n`, `${por}\n`))
  }
  const enElProyecto = () => readFile(join(alfa, 'Source/Partida.cpp'), 'utf8')

  it('se abre aunque la IA de la carpeta tenga ese mismo archivo a medio cambiar; con la carpeta quieta, no', async () => {
    await poner(alfa, 'Source/Partida.cpp', 'a medias\n')
    expect((await p.puede(alfa, frentes)).get('manos')).toMatchObject({ tipo: 'no' })
    trabajan.add(alfa)
    expect((await p.puede(alfa, frentes)).get('manos')).toEqual({ tipo: 'puede' })
  })

  it('espera la prueba, el commit la deja entrar, y si el proyecto cambió de nuevo se prueba otra vez', async () => {
    const c = await p.abrirParaElAvance(alfa, 'manos', frentes)
    await cambiar(c.carpeta, 2, 'manos')
    await cambiar(alfa, 25, 'movimiento')
    expect(await p.cerrarDelAvance(c.carpeta)).toBe(false)
    expect(await enElProyecto()).not.toContain('manos')
    expect(await readFile(join(c.carpeta, 'Source/Partida.cpp'), 'utf8')).toContain('movimiento')
    // Mirar otra vez sin que nadie la haya probado no la deja pasar, tampoco después de reabrir Iridium.
    await p.vuelta()
    await p.alTerminarTurno(alfa)
    expect(await enElProyecto()).not.toContain('manos')
    const guardada = leerCopias(await readFile(join(raiz, 'datos', 'copias.json'), 'utf8')).copias[0]
    expect(guardada?.probar?.archivos).toEqual(['Source/Partida.cpp'])
    const fuera = await p.fueraDelAvance(async () => [])
    expect(fuera.chocan).toEqual([expect.objectContaining({ frente: 'manos', probar: expect.any(Number) })])

    await cambiar(alfa, 20, 'otra cosa')
    git(c.carpeta, 'commit', '--allow-empty', '-m', 'probado')
    expect(await p.cerrarDelAvance(c.carpeta)).toBe(false)
    expect(await enElProyecto()).not.toContain('manos')

    git(c.carpeta, 'commit', '--allow-empty', '-m', 'probado de nuevo')
    expect(await p.cerrarDelAvance(c.carpeta)).toBe(true)
    const final = await enElProyecto()
    for (const x of ['manos', 'movimiento', 'otra cosa']) expect(final).toContain(x)
    expect(existsSync(c.carpeta)).toBe(false)
  })

  it('si el proyecto solo ganó documentos, entra sin esperar', async () => {
    const c = await p.abrirParaElAvance(alfa, 'manos', frentes)
    await cambiar(c.carpeta, 2, 'manos')
    await guardar(alfa, 'docs/estado.md', '# Estado\n')
    expect(await p.cerrarDelAvance(c.carpeta)).toBe(true)
    expect(await enElProyecto()).toContain('manos')
  })

  it('el pedido dice qué cambió y que cierre con un commit', () => {
    const t = pedidoProbarJunto(['a.cpp', 'b.cpp'])
    expect(t).toContain('`a.cpp`, `b.cpp`')
    expect(t).toContain('--allow-empty')
  })
})
