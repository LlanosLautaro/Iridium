// T-172 — Descartar los cambios de un archivo: con un repositorio de verdad, vuelve ese archivo al último commit (un
// archivo nuevo se quita), no toca los demás y guarda lo de antes en un stash para recuperarlo.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { descartarArchivo } from '../src/main/infra/sincronia'

describe('descartar un archivo', { timeout: 20_000 }, () => {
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
    base = await mkdtemp(join(tmpdir(), 'iridium-t172-'))
    process.env.GIT_AUTHOR_NAME = 'Prueba'
    process.env.GIT_AUTHOR_EMAIL = 'p@x'
    process.env.GIT_COMMITTER_NAME = 'Prueba'
    process.env.GIT_COMMITTER_EMAIL = 'p@x'
    git('init', '-q', '-b', 'main')
    git('config', 'core.autocrlf', 'false')
    await escribir('docs/estado.md', 'uno\n')
    await escribir('src/a b.ts', 'a\n')
    await escribir('src/[a] b.ts', 'corchetes\n')
    git('add', '--all')
    git('commit', '-q', '-m', 'Primero')
  })
  afterEach(async () => {
    await rm(base, { recursive: true, force: true })
  })

  it('vuelve un archivo modificado al último commit y deja los demás como estaban', async () => {
    await escribir('docs/estado.md', 'dos\n')
    await escribir('src/a b.ts', 'cambiado\n')
    await escribir('nuevo.txt', 'hola\n')
    const r = await descartarArchivo(base, 'docs/estado.md', ahora)
    expect(r).toMatchObject({ tipo: 'ok' })
    expect(r.tipo === 'ok' && r.aviso).toContain('estado.md volvió a como está en el último commit')
    expect(await leer('docs/estado.md')).toBe('uno\n')
    expect(await leer('src/a b.ts')).toBe('cambiado\n')
    expect(await leer('nuevo.txt')).toBe('hola\n')
    // Lo de antes, guardado aparte: el stash tiene solo ese archivo.
    expect(git('stash', 'list')).toContain('Iridium: descartado docs/estado.md (20261204-100000)')
    expect(git('stash', 'show', '--name-only', 'stash@{0}')).toBe('docs/estado.md')
    expect(git('show', 'stash@{0}:docs/estado.md')).toBe('dos')
  })

  it('quita un archivo nuevo (también uno preparado) y lo guarda aparte', async () => {
    await escribir('nuevo.txt', 'hola\n')
    await escribir('otro.txt', 'sigue\n')
    const r = await descartarArchivo(base, 'nuevo.txt', ahora)
    expect(r.tipo === 'ok' && r.aviso).toContain('Se quitó nuevo.txt, que era nuevo')
    expect(existsSync(join(base, 'nuevo.txt'))).toBe(false)
    expect(await leer('otro.txt')).toBe('sigue\n')
    expect(git('stash', 'list')).toContain('descartado nuevo.txt')

    await escribir('preparado.txt', 'x\n')
    git('add', 'preparado.txt')
    expect((await descartarArchivo(base, 'preparado.txt', ahora)).tipo).toBe('ok')
    expect(existsSync(join(base, 'preparado.txt'))).toBe(false)
    expect(git('status', '--porcelain')).toBe('?? otro.txt')
  })

  it('devuelve un archivo borrado y no interpreta la ruta como patrón', async () => {
    await rm(join(base, 'src', 'a b.ts'))
    expect((await descartarArchivo(base, 'src/a b.ts', ahora)).tipo).toBe('ok')
    expect(await leer('src/a b.ts')).toBe('a\n')
    // «[a] b.ts» como patrón también nombraría a «a b.ts»: se descarta solo el de ese nombre.
    await escribir('src/a b.ts', 'cambiado\n')
    await escribir('src/[a] b.ts', 'cambiado\n')
    expect((await descartarArchivo(base, 'src/[a] b.ts', ahora)).tipo).toBe('ok')
    expect(await leer('src/[a] b.ts')).toBe('corchetes\n')
    expect(await leer('src/a b.ts')).toBe('cambiado\n')
  })

  it('no toca nada con una ruta que no está entre los cambios ni en un conflicto', async () => {
    expect(await descartarArchivo(base, 'docs/estado.md', ahora)).toEqual({
      tipo: 'ok',
      aviso: 'Ese archivo ya no tenía cambios.',
      web: null,
    })
    expect(await descartarArchivo(base, '../afuera.txt', ahora)).toMatchObject({ tipo: 'ok' })
    expect(git('stash', 'list')).toBe('')

    // Un conflicto: dos ramas cambian la misma línea.
    git('checkout', '-q', '-b', 'otra')
    await escribir('docs/estado.md', 'de la otra\n')
    git('commit', '-q', '-am', 'Otra')
    git('checkout', '-q', 'main')
    await escribir('docs/estado.md', 'de main\n')
    git('commit', '-q', '-am', 'Main')
    try {
      git('merge', '-q', 'otra')
    } catch {
      // choca, como se espera
    }
    const r = await descartarArchivo(base, 'docs/estado.md', ahora)
    expect(r).toMatchObject({ tipo: 'error' })
    expect(git('stash', 'list')).toBe('')
  })

  it('sin ningún commit no hay a qué volver', async () => {
    await rm(join(base, '.git'), { recursive: true, force: true })
    git('init', '-q', '-b', 'main')
    expect(await descartarArchivo(base, 'docs/estado.md', ahora)).toEqual({
      tipo: 'error',
      mensaje: 'Todavía no hay ningún commit: no hay a qué volver.',
    })
    expect(await leer('docs/estado.md')).toBe('uno\n')
  })
})
