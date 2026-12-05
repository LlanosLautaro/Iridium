// T-171 — Quedarme con lo de la nube: para cuando la IA no está y lo de esta PC no importa. Con repositorios de verdad
// (un remoto en una carpeta y dos clones): deja esta PC igual que el remoto y guarda aparte lo que descarta.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { avisoDeRespaldo, quedarmeConElRemoto, ramaDeRespaldo } from '../src/main/infra/sincronia'

describe('lo que dice', () => {
  it('nombra la rama de respaldo con la fecha y la hora', () => {
    expect(ramaDeRespaldo(new Date(2026, 11, 2, 9, 5, 7))).toBe('iridium-respaldo-20261202-090507')
  })
  it('cuenta lo que trajo y dónde quedó lo de esta PC', () => {
    expect(avisoDeRespaldo(0, { rama: null, cambios: false })).toBe('Quedó igual que el remoto.')
    expect(avisoDeRespaldo(2, { rama: 'iridium-respaldo-x', cambios: true })).toBe(
      'Quedó igual que el remoto (trajo 2 commits). Los commits de esta PC quedaron en la rama iridium-respaldo-x: la IA los puede recuperar. Los cambios sin commit quedaron en Guardado aparte, para recuperarlos si hace falta.',
    )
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
  const ahora = new Date(2026, 11, 2, 10, 0, 0)

  beforeEach(async () => {
    base = await mkdtemp(join(tmpdir(), 'iridium-t171-'))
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

  it('con commits y cambios de las dos PC que chocan, queda igual que la nube y guarda lo de esta PC', async () => {
    await commit(otraPc, 'docs/estado.md', 'de la otra\n', 'Otra')
    git(otraPc, 'push', '-q')
    await commit(estaPc, 'docs/estado.md', 'de esta\n', 'Esta')
    await escribir(estaPc, 'docs/trabajo.md', 'sin commit\n')
    await escribir(estaPc, 'node_modules/x.js', 'dependencia\n')
    const r = await quedarmeConElRemoto(estaPc, ahora)
    expect(r.tipo).toBe('ok')
    expect(r.tipo === 'ok' && r.aviso).toContain('trajo 1 commit')
    // Igual que la nube: el mismo commit, sin cambios sin guardar.
    expect(git(estaPc, 'rev-parse', 'HEAD')).toBe(git(nube, 'rev-parse', 'main'))
    expect(await leer('docs/estado.md')).toBe('de la otra\n')
    expect(git(estaPc, 'status', '--porcelain')).toBe('')
    expect(existsSync(join(estaPc, 'docs', 'trabajo.md'))).toBe(false)
    // Lo ignorado no se toca.
    expect(await leer('node_modules/x.js')).toBe('dependencia\n')
    // Lo de esta PC, guardado aparte y recuperable.
    expect(git(estaPc, 'log', '-1', '--format=%s', 'iridium-respaldo-20261202-100000')).toBe('Esta')
    expect(git(estaPc, 'stash', 'list')).toContain('Iridium: respaldo')
    git(estaPc, 'stash', 'pop', '-q')
    expect(await leer('docs/trabajo.md')).toBe('sin commit\n')
    // La rama de respaldo no se sube.
    expect(git(nube, 'branch', '--list')).not.toContain('respaldo')
  })

  it('deshace un merge que quedó a medias antes de descartar', async () => {
    await commit(otraPc, 'docs/estado.md', 'de la otra\n', 'Otra')
    git(otraPc, 'push', '-q')
    await commit(estaPc, 'docs/estado.md', 'de esta\n', 'Esta')
    git(estaPc, 'fetch', '-q')
    expect(() => git(estaPc, 'merge', '-q', '@{u}')).toThrow()
    expect(existsSync(join(estaPc, '.git', 'MERGE_HEAD'))).toBe(true)
    expect((await quedarmeConElRemoto(estaPc, ahora)).tipo).toBe('ok')
    expect(existsSync(join(estaPc, '.git', 'MERGE_HEAD'))).toBe(false)
    expect(await leer('docs/estado.md')).toBe('de la otra\n')
    expect(git(estaPc, 'status', '--porcelain')).toBe('')
  })

  it('si ya estaba igual, no guarda nada; sin remoto, no hace nada', async () => {
    expect(await quedarmeConElRemoto(estaPc, ahora)).toEqual({
      tipo: 'ok',
      aviso: 'Ya estaba igual que el remoto: no había nada que descartar.',
      web: null,
    })
    expect(git(estaPc, 'branch', '--list')).not.toContain('respaldo')
    git(estaPc, 'checkout', '-q', '-b', 'suelta')
    expect((await quedarmeConElRemoto(estaPc, ahora)).tipo).toBe('error')
  })
})
