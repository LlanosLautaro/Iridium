// T-174 — Elegir, archivo por archivo, lo mío o lo de la nube. Con repositorios de verdad (un remoto en una carpeta y
// dos clones): lista los archivos que cambiaron las dos PC y junta quedándose con el entero del lado elegido.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { detalleDe } from '../src/compartido/sincronia'
import { avisoDeJunta, choquesConLaNube, juntadoDe, juntarEligiendo } from '../src/main/infra/sincronia'

describe('lo que dice', () => {
  it('cuenta cuántos quedaron de cada lado', () => {
    expect(avisoDeJunta({ mio: 1, nube: 2 })).toBe(
      'Juntado: 1 archivo con lo de esta PC y 2 archivos con lo de la nube.',
    )
    expect(avisoDeJunta({ mio: 0, nube: 0 })).toBe('Juntado.')
  })
  it('lee lo que contesta merge-tree', () => {
    const arbol = 'a'.repeat(40)
    expect(juntadoDe(1, `${arbol}\0docs/x.md\0\0CONFLICT (content)\0`)).toEqual({
      arbol,
      chocan: ['docs/x.md'],
    })
    expect(juntadoDe(0, `${arbol}\0`)).toEqual({ arbol, chocan: [] })
    expect(juntadoDe(129, 'usage')).toBeNull()
  })
  it('describe cada lado sin código', () => {
    const lado = { existe: true, sinCommit: false, mensaje: 'Arreglo', fecha: null }
    expect(detalleDe({ ...lado, existe: false }, 'nube', 0)).toBe('Lo borraron en la otra PC')
    expect(detalleDe({ ...lado, sinCommit: true }, 'mio', 0)).toBe('Cambiado acá, sin commit')
    expect(detalleDe(lado, 'mio', 0)).toBe('«Arreglo»')
  })
})

describe('con repositorios de verdad', { timeout: 20_000 }, () => {
  let base: string
  let nube: string
  let estaPc: string
  let otraPc: string
  const git = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim()
  const escribir = async (carpeta: string, ruta: string, texto: string) => {
    const real = join(carpeta, ...ruta.split('/'))
    await mkdir(join(real, '..'), { recursive: true })
    await writeFile(real, texto)
  }
  const leer = async (ruta: string) =>
    (await readFile(join(estaPc, ...ruta.split('/')), 'utf8')).replace(/\r\n/g, '\n')
  const commit = async (carpeta: string, ruta: string, texto: string, mensaje: string) => {
    await escribir(carpeta, ruta, texto)
    git(carpeta, 'add', '--all')
    git(carpeta, 'commit', '-q', '-m', mensaje)
  }

  beforeEach(async () => {
    base = await mkdtemp(join(tmpdir(), 'iridium-t174-'))
    nube = join(base, 'nube.git')
    estaPc = join(base, 'esta')
    otraPc = join(base, 'otra')
    process.env.GIT_AUTHOR_NAME = 'Prueba'
    process.env.GIT_AUTHOR_EMAIL = 'p@x'
    process.env.GIT_COMMITTER_NAME = 'Prueba'
    process.env.GIT_COMMITTER_EMAIL = 'p@x'
    git(base, 'init', '-q', '--bare', '-b', 'main', nube)
    git(base, 'clone', '-q', nube, estaPc)
    git(estaPc, 'checkout', '-q', '-b', 'main')
    await commit(estaPc, 'docs/estado.md', 'uno\n', 'Primero')
    await writeFile(join(estaPc, '.gitignore'), 'node_modules/\n')
    git(estaPc, 'add', '--all')
    git(estaPc, 'commit', '-q', '-m', 'Ignorar')
    git(estaPc, 'push', '-q', '-u', 'origin', 'main')
    git(base, 'clone', '-q', nube, otraPc)
  })
  afterEach(async () => {
    for (const k of ['GIT_AUTHOR_NAME', 'GIT_AUTHOR_EMAIL', 'GIT_COMMITTER_NAME', 'GIT_COMMITTER_EMAIL'])
      delete process.env[k]
    await rm(base, {
      recursive: true,
      force: true,
      maxRetries: 10,
      retryDelay: 100,
    })
  })

  it('lista los que chocan con lo de cada lado y junta con lo elegido, sin perder nada', async () => {
    await commit(otraPc, 'docs/estado.md', 'de la otra\n', 'Estado en la otra')
    await commit(otraPc, 'docs/trabajo.md', 'trabajo de la otra\n', 'Trabajo en la otra')
    await commit(otraPc, 'docs/solo-otra.md', 'nuevo\n', 'Nuevo en la otra')
    git(otraPc, 'push', '-q')
    await commit(estaPc, 'docs/estado.md', 'de esta\n', 'Estado en esta')
    await escribir(estaPc, 'docs/trabajo.md', 'trabajo sin commit\n')
    await escribir(estaPc, 'docs/solo-esta.md', 'mío\n')
    await escribir(estaPc, 'node_modules/x.js', 'dependencia\n')

    const c = await choquesConLaNube(estaPc)
    expect(c.tipo).toBe('ok')
    if (c.tipo !== 'ok') return
    expect(c.archivos.map((a) => a.ruta).sort()).toEqual(['docs/estado.md', 'docs/trabajo.md'])
    expect(c.sinCommit).toBe(2)
    const estado = c.archivos.find((a) => a.ruta === 'docs/estado.md')
    expect(estado?.mio).toMatchObject({ existe: true, sinCommit: false, mensaje: 'Estado en esta' })
    expect(estado?.nube).toMatchObject({ existe: true, mensaje: 'Estado en la otra' })
    expect(c.archivos.find((a) => a.ruta === 'docs/trabajo.md')?.mio.sinCommit).toBe(true)
    // Mirar no toca nada.
    expect(await leer('docs/estado.md')).toBe('de esta\n')
    expect(git(estaPc, 'status', '--porcelain')).toContain('docs/trabajo.md')

    const r = await juntarEligiendo(estaPc, { 'docs/estado.md': 'mio', 'docs/trabajo.md': 'nube' })
    expect(r).toEqual({
      tipo: 'ok',
      aviso: 'Juntado: 1 archivo con lo de esta PC y 1 archivo con lo de la nube. Subido.',
      web: null,
    })
    expect(await leer('docs/estado.md')).toBe('de esta\n')
    expect(await leer('docs/trabajo.md')).toBe('trabajo de la otra\n')
    // Lo que no chocaba se juntó solo, de los dos lados; lo ignorado no se tocó.
    expect(await leer('docs/solo-otra.md')).toBe('nuevo\n')
    expect(await leer('docs/solo-esta.md')).toBe('mío\n')
    expect(await leer('node_modules/x.js')).toBe('dependencia\n')
    expect(git(estaPc, 'status', '--porcelain')).toBe('')
    // Subido, y lo del lado que no quedó sigue en el historial.
    expect(git(estaPc, 'rev-parse', 'HEAD')).toBe(git(nube, 'rev-parse', 'main'))
    expect(git(estaPc, 'show', 'HEAD^1:docs/trabajo.md').replace(/\r\n/g, '\n')).toBe('trabajo sin commit')
  })

  it('si un lado lo borró y se elige ese, queda borrado', async () => {
    git(otraPc, 'rm', '-q', 'docs/estado.md')
    git(otraPc, 'commit', '-q', '-m', 'Borrado en la otra')
    git(otraPc, 'push', '-q')
    await commit(estaPc, 'docs/estado.md', 'de esta\n', 'Esta')
    const c = await choquesConLaNube(estaPc)
    expect(c.tipo === 'ok' && c.archivos[0]?.nube.existe).toBe(false)
    expect((await juntarEligiendo(estaPc, { 'docs/estado.md': 'nube' })).tipo).toBe('ok')
    expect(existsSync(join(estaPc, 'docs', 'estado.md'))).toBe(false)
    expect(git(estaPc, 'status', '--porcelain')).toBe('')
  })

  it('con un merge a medias, lo deshace y junta con lo elegido', async () => {
    await commit(otraPc, 'docs/estado.md', 'de la otra\n', 'Otra')
    git(otraPc, 'push', '-q')
    await commit(estaPc, 'docs/estado.md', 'de esta\n', 'Esta')
    git(estaPc, 'fetch', '-q')
    expect(() => git(estaPc, 'merge', '-q', '@{u}')).toThrow()
    const c = await choquesConLaNube(estaPc)
    expect(c.tipo === 'ok' && c.archivos.map((a) => a.ruta)).toEqual(['docs/estado.md'])
    expect((await juntarEligiendo(estaPc, { 'docs/estado.md': 'nube' })).tipo).toBe('ok')
    expect(existsSync(join(estaPc, '.git', 'MERGE_HEAD'))).toBe(false)
    expect(await leer('docs/estado.md')).toBe('de la otra\n')
  })

  it('si aparece uno sin elegir, no toca nada', async () => {
    await commit(otraPc, 'docs/estado.md', 'de la otra\n', 'Otra')
    git(otraPc, 'push', '-q')
    await commit(estaPc, 'docs/estado.md', 'de esta\n', 'Esta')
    const antes = git(estaPc, 'rev-parse', 'HEAD')
    const r = await juntarEligiendo(estaPc, {})
    expect(r.tipo).toBe('error')
    expect(git(estaPc, 'rev-parse', 'HEAD')).toBe(antes)
    expect(await leer('docs/estado.md')).toBe('de esta\n')
  })

  it('sin nada que choque, la lista viene vacía', async () => {
    await commit(otraPc, 'docs/otro.md', 'otro\n', 'Otra')
    git(otraPc, 'push', '-q')
    await commit(estaPc, 'docs/estado.md', 'de esta\n', 'Esta')
    expect(await choquesConLaNube(estaPc)).toEqual({ tipo: 'ok', archivos: [], sinCommit: 0 })
  })
})
