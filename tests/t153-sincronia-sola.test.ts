// T-153 (D-222) — Git se sincroniza solo: cada commit sube solo, lo del remoto baja solo y, si las dos PC tienen
// commits distintos, se juntan cuando no tocan las mismas líneas; si chocan, no se toca nada. Con repositorios de
// verdad (un remoto en una carpeta y dos clones: esta PC y la otra), como d159-sincronia.test.ts.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { SincroniaGit } from '../src/compartido/puente'
import { textoDeSincronia } from '../src/compartido/sincronia'
import { avisoDeAlDia, VigiaSincronia } from '../src/main/app/sincronia'
import { sincronizarSolo } from '../src/main/infra/sincronia'
import { CambioPreferencias } from '../src/main/ipc/esquemas'

describe('cómo se dice', () => {
  it('lo que subió solo, y que eso no frena nada', () => {
    const s: SincroniaGit = { cuando: 0, resultado: 'subido', bajados: 0, subidos: 1, motivo: null }
    expect(textoDeSincronia(s, 'GitHub', 'hace 2 min')).toBe('Subió 1 commit hace 2 min')
    expect(textoDeSincronia({ ...s, bajados: 2, subidos: 3 }, 'GitHub', 'recién')).toBe(
      'Subió 3 commits y trajo 2 commits recién',
    )
    expect(avisoDeAlDia(s)).toBeNull()
  })

  it('la lista de proyectos con la sincronización apagada se puede guardar desde Ajustes', () => {
    expect(CambioPreferencias.parse({ sincroniaApagada: ['C:/Alfa'] })).toEqual({
      sincroniaApagada: ['C:/Alfa'],
    })
    expect(() => CambioPreferencias.parse({ sincroniaApagada: [''] })).toThrow()
  })
})

// Con toda la suite en paralelo, cada git tarda más (T-129).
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
  const leer = async (carpeta: string, ruta: string) =>
    (await readFile(join(carpeta, ...ruta.split('/')), 'utf8')).replace(/\r\n/g, '\n')
  const commit = async (carpeta: string, ruta: string, texto: string, mensaje: string) => {
    await escribir(carpeta, ruta, texto)
    git(carpeta, 'add', '--all')
    git(carpeta, 'commit', '-q', '-m', mensaje)
  }
  const enLaNube = (ruta: string) => git(nube, 'show', `main:${ruta}`)

  beforeEach(async () => {
    base = await mkdtemp(join(tmpdir(), 'iridium-t153-'))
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
    await commit(estaPc, 'docs/estado.md', 'uno\ndos\ntres\n', 'Primero')
    git(estaPc, 'push', '-q', '-u', 'origin', 'main')
    git(base, 'clone', '-q', nube, otraPc)
  })
  afterEach(async () => {
    for (const k of ['GIT_AUTHOR_NAME', 'GIT_AUTHOR_EMAIL', 'GIT_COMMITTER_NAME', 'GIT_COMMITTER_EMAIL'])
      delete process.env[k]
    await rm(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  })

  it('un commit de esta PC sube solo; los cambios sin commit, no', async () => {
    await commit(estaPc, 'docs/trabajo.md', 'nuevo\n', 'De esta PC')
    await escribir(estaPc, 'docs/ideas.md', 'sin commit\n')
    const r = await sincronizarSolo(estaPc, 7)
    expect(r).toEqual({ cuando: 7, resultado: 'subido', bajados: 0, subidos: 1, motivo: null })
    expect(git(nube, 'log', '-1', '--format=%s', 'main')).toBe('De esta PC')
    expect(() => enLaNube('docs/ideas.md')).toThrow()
    expect(git(estaPc, 'status', '--porcelain')).toBe('?? docs/ideas.md')
    expect((await sincronizarSolo(estaPc))?.resultado).toBe('al-dia')
  })

  it('lo de la otra PC baja solo', async () => {
    await commit(otraPc, 'docs/trabajo.md', 'de la otra\n', 'Otra')
    git(otraPc, 'push', '-q')
    expect(await sincronizarSolo(estaPc, 1)).toEqual({
      cuando: 1,
      resultado: 'bajado',
      bajados: 1,
      motivo: null,
    })
    expect(await leer(estaPc, 'docs/trabajo.md')).toBe('de la otra\n')
  })

  it('si las dos PC tienen commits que no chocan, los junta y sube', async () => {
    await commit(otraPc, 'docs/trabajo.md', 'de la otra\n', 'Otra')
    git(otraPc, 'push', '-q')
    await commit(estaPc, 'docs/ideas.md', 'de esta\n', 'Esta')
    // Un cambio sin commit en otro archivo no estorba y queda como estaba.
    await escribir(estaPc, 'notas.md', 'a medias\n')
    const r = await sincronizarSolo(estaPc)
    expect(r?.resultado).toBe('subido')
    expect(r?.bajados).toBe(1)
    // Cuenta los commits propios, no el que junta.
    expect(r?.subidos).toBe(1)
    expect(enLaNube('docs/trabajo.md')).toBe('de la otra')
    expect(enLaNube('docs/ideas.md')).toBe('de esta')
    expect(await leer(estaPc, 'notas.md')).toBe('a medias\n')
    // La otra PC lo recibe con su propia vuelta.
    expect((await sincronizarSolo(otraPc))?.resultado).toBe('bajado')
    expect(await leer(otraPc, 'docs/ideas.md')).toBe('de esta\n')
  })

  it('el mismo archivo en líneas distintas también se junta', async () => {
    await commit(otraPc, 'docs/estado.md', 'UNO\ndos\ntres\n', 'Otra')
    git(otraPc, 'push', '-q')
    await commit(estaPc, 'docs/estado.md', 'uno\ndos\nTRES\n', 'Esta')
    expect((await sincronizarSolo(estaPc))?.resultado).toBe('subido')
    expect(enLaNube('docs/estado.md')).toBe('UNO\ndos\nTRES')
  })

  it('si las dos PC cambiaron las mismas líneas, no toca nada y lo dice', async () => {
    await commit(otraPc, 'docs/estado.md', 'uno\nde la otra\ntres\n', 'Otra')
    git(otraPc, 'push', '-q')
    await commit(estaPc, 'docs/estado.md', 'uno\nde esta\ntres\n', 'Esta')
    await escribir(estaPc, 'notas.md', 'a medias\n')
    const antes = git(estaPc, 'rev-parse', 'HEAD')
    const r = await sincronizarSolo(estaPc)
    expect(r?.resultado).toBe('choca')
    expect(r?.motivo).toContain('mismas líneas')
    expect(git(estaPc, 'rev-parse', 'HEAD')).toBe(antes)
    expect(git(estaPc, 'status', '--porcelain')).toBe('?? notas.md')
    expect(git(nube, 'log', '-1', '--format=%s', 'main')).toBe('Otra')
  })

  it('no pisa un cambio sin commit en lo que trae', async () => {
    await commit(otraPc, 'docs/trabajo.md', 'de la otra\n', 'Otra')
    git(otraPc, 'push', '-q')
    await commit(estaPc, 'docs/ideas.md', 'de esta\n', 'Esta')
    await escribir(estaPc, 'docs/trabajo.md', 'mío sin guardar\n')
    const r = await sincronizarSolo(estaPc)
    expect(r?.resultado).toBe('choca')
    expect(await leer(estaPc, 'docs/trabajo.md')).toBe('mío sin guardar\n')
    expect(() => git(estaPc, 'rev-parse', '-q', '--verify', 'MERGE_HEAD')).toThrow()
  })

  it('sin remoto, o con la rama fuera del remoto, no hace nada', async () => {
    git(estaPc, 'checkout', '-q', '-b', 'nueva')
    await commit(estaPc, 'n.md', 'n\n', 'Nueva')
    expect(await sincronizarSolo(estaPc)).toBeNull()
    expect(() => git(nube, 'rev-parse', '--verify', 'nueva')).toThrow()
    expect(await sincronizarSolo(join(base, 'no-existe'))).toBeNull()
  })
})

describe('la vigía', () => {
  it('al terminar un turno mira ya, salvo que recién lo haya hecho; y da lo último de cada proyecto', async () => {
    let ahora = 1_000_000
    const mirados: string[] = []
    const v = new VigiaSincronia({
      proyectos: async () => [],
      traer: async (ruta) => {
        mirados.push(ruta)
        return { cuando: ahora, resultado: 'subido', bajados: 0, subidos: 1, motivo: null }
      },
      ocupado: async () => false,
      ahora: () => ahora,
      registrar: () => {},
    })
    await v.mirarYa('C:/Alfa')
    await v.mirarYa('C:/Alfa')
    expect(mirados).toEqual(['C:/Alfa'])
    ahora += 6_000
    await v.mirarYa('C:/Alfa')
    expect(mirados).toEqual(['C:/Alfa', 'C:/Alfa'])
    expect(v.todos()).toEqual([
      {
        ruta: 'C:/Alfa',
        sincronia: { cuando: ahora, resultado: 'subido', bajados: 0, subidos: 1, motivo: null },
      },
    ])
    v.cerrar()
  })
})
