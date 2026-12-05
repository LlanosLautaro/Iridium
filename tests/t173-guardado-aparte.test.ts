// T-173 — Ver y recuperar lo descartado: con un repositorio de verdad, la lista de lo guardado aparte (con su título,
// fecha y archivos), Recuperar (vuelve como cambios sin commit, sin pisar nada) y Borrar.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { guardadoDe, tituloDeGuardado } from '../src/main/core/git'
import { leerGit, leerGuardado } from '../src/main/infra/git'
import { borrarGuardado, descartarArchivo, recuperarGuardado } from '../src/main/infra/sincronia'

describe('el título de lo guardado', () => {
  it('dice qué fue en palabras', () => {
    expect(tituloDeGuardado('On main: Iridium: descartado docs/estado.md (20261204-100000)')).toBe(
      'Descartaste estado.md',
    )
    expect(
      tituloDeGuardado('On dev: Iridium: respaldo antes de quedarme con el remoto (20261204-100000)'),
    ).toBe('Antes de quedarte con lo de la nube')
    expect(tituloDeGuardado('WIP on dev: 4536688 T-172: descartar')).toBe(
      'Cambios sin commit, sobre «T-172: descartar»',
    )
    expect(tituloDeGuardado('On dev: probando algo')).toBe('probando algo')
  })

  it('lee la lista y salta lo que no es un registro', () => {
    const h = 'a'.repeat(40)
    expect(guardadoDe(`\n${h}\x1f1764850000\x1fOn main: hola\x1e\nbasura\x1e`)).toEqual([
      { hash: h, fecha: 1764850000000, titulo: 'hola' },
    ])
  })
})

describe('guardado aparte', { timeout: 30_000 }, () => {
  let base: string
  const git = (...args: string[]) => execFileSync('git', args, { cwd: base, encoding: 'utf8' }).trim()
  const escribir = async (ruta: string, texto: string) => {
    const real = join(base, ...ruta.split('/'))
    await mkdir(join(real, '..'), { recursive: true })
    await writeFile(real, texto)
  }
  const leer = async (ruta: string) =>
    (await readFile(join(base, ...ruta.split('/')), 'utf8')).replace(/\r\n/g, '\n')
  const ahora = new Date(2026, 11, 4, 10, 0, 0)

  beforeEach(async () => {
    base = await mkdtemp(join(tmpdir(), 'iridium-t173-'))
    process.env.GIT_AUTHOR_NAME = 'Prueba'
    process.env.GIT_AUTHOR_EMAIL = 'p@x'
    process.env.GIT_COMMITTER_NAME = 'Prueba'
    process.env.GIT_COMMITTER_EMAIL = 'p@x'
    git('init', '-q', '-b', 'main')
    git('config', 'core.autocrlf', 'false')
    await escribir('docs/estado.md', 'uno\n')
    await escribir('src/a.ts', 'a\n')
    git('add', '--all')
    git('commit', '-q', '-m', 'Primero')
  })
  afterEach(async () => {
    await rm(base, { recursive: true, force: true })
  })

  it('muestra lo descartado, del más nuevo al más viejo, con sus archivos', async () => {
    expect(await leerGuardado(base)).toEqual([])
    await escribir('docs/estado.md', 'dos\n')
    await descartarArchivo(base, 'docs/estado.md', ahora)
    await escribir('src/nuevo.ts', 'nuevo\n')
    await descartarArchivo(base, 'src/nuevo.ts', ahora)
    const g = await leerGit(base)
    expect(g.tipo === 'ok' && g.guardado.map((x) => [x.titulo, x.archivos])).toEqual([
      ['Descartaste nuevo.ts', ['src/nuevo.ts']],
      ['Descartaste estado.md', ['docs/estado.md']],
    ])
    expect(g.tipo === 'ok' && g.guardado[0]?.fecha).toBeGreaterThan(0)
  })

  it('recupera uno del medio como cambio sin commit y lo saca de la lista', async () => {
    await escribir('docs/estado.md', 'dos\n')
    await descartarArchivo(base, 'docs/estado.md', ahora)
    await escribir('src/nuevo.ts', 'nuevo\n')
    await descartarArchivo(base, 'src/nuevo.ts', ahora)
    const [nuevo, estado] = await leerGuardado(base)
    // El más viejo (el segundo de la lista): el lugar se busca por su hash, no por su número.
    const r = await recuperarGuardado(base, estado?.hash ?? '')
    expect(r).toEqual({
      tipo: 'ok',
      aviso: 'Recuperado: estado.md volvió como cambios sin commit.',
      web: null,
    })
    expect(await leer('docs/estado.md')).toBe('dos\n')
    expect(existsSync(join(base, 'src', 'nuevo.ts'))).toBe(false)
    expect((await leerGuardado(base)).map((x) => x.hash)).toEqual([nuevo?.hash])
    // Un archivo nuevo vuelve como nuevo.
    expect((await recuperarGuardado(base, nuevo?.hash ?? '')).tipo).toBe('ok')
    expect(await leer('src/nuevo.ts')).toBe('nuevo\n')
    expect(git('status', '--porcelain', '--untracked-files=all')).toBe('M docs/estado.md\n?? src/nuevo.ts')
    expect(await leerGuardado(base)).toEqual([])
  })

  it('no pisa un archivo que tiene cambios ahora', async () => {
    await escribir('docs/estado.md', 'dos\n')
    await descartarArchivo(base, 'docs/estado.md', ahora)
    await escribir('docs/estado.md', 'tres\n')
    const [g] = await leerGuardado(base)
    const r = await recuperarGuardado(base, g?.hash ?? '')
    expect(r).toMatchObject({ tipo: 'error' })
    expect(r.tipo === 'error' && r.mensaje).toContain('docs/estado.md tiene cambios ahora')
    expect(await leer('docs/estado.md')).toBe('tres\n')
    expect(await leerGuardado(base)).toHaveLength(1)
  })

  it('si choca con un commit de después, deja todo como estaba y lo guardado sigue', async () => {
    await escribir('docs/estado.md', 'dos\n')
    await descartarArchivo(base, 'docs/estado.md', ahora)
    await escribir('docs/estado.md', 'otro camino\n')
    git('commit', '-q', '-am', 'Después')
    const [g] = await leerGuardado(base)
    const r = await recuperarGuardado(base, g?.hash ?? '')
    expect(r).toMatchObject({ tipo: 'error' })
    expect(r.tipo === 'error' && r.mensaje).toContain('choca con lo que cambiaron los commits de después')
    expect(await leer('docs/estado.md')).toBe('otro camino\n')
    expect(git('status', '--porcelain')).toBe('')
    expect(await leerGuardado(base)).toHaveLength(1)
  })

  it('borra uno solo y no acepta lo que no es un hash', async () => {
    await escribir('docs/estado.md', 'dos\n')
    await descartarArchivo(base, 'docs/estado.md', ahora)
    await escribir('src/a.ts', 'b\n')
    await descartarArchivo(base, 'src/a.ts', ahora)
    const [a, estado] = await leerGuardado(base)
    expect(await borrarGuardado(base, a?.hash ?? '')).toMatchObject({ tipo: 'ok' })
    expect((await leerGuardado(base)).map((x) => x.hash)).toEqual([estado?.hash])
    expect(await recuperarGuardado(base, '--all')).toEqual({
      tipo: 'error',
      mensaje: 'Eso ya no está guardado aparte.',
    })
    expect(await borrarGuardado(base, 'stash@{0}')).toMatchObject({ tipo: 'ok', aviso: null })
    expect(await leerGuardado(base)).toHaveLength(1)
  })
})
