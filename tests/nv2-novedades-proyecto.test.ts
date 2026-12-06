// NV-I2 (frente Novedades, D-251, D-253) — Las novedades de cada proyecto: de quién es cada commit (esta PC, el avance
// solo, la otra PC), lo no visto y lo que se guarda en `novedades-proyectos.json`. Las reglas, y un repositorio de
// prueba de verdad: un commit hecho acá y otro traído de un remoto con un avance rápido se distinguen por el reflog.
import { execFileSync } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import {
  armarNovedadesProyecto,
  type CommitProyecto,
  hechosDesde,
  hechosEnReflog,
  porDia,
  soloRespuestas,
} from '../src/compartido/novedades'
import { archivoNovedadesProyectos, commitsDe } from '../src/main/infra/novedades-proyectos'

const commit = (c: string, horas: number, mensaje = `Frente: cambio ${c}.`, archivos = ['src/a.ts']) =>
  ({ commit: c, fecha: Date.UTC(2026, 11, 5, horas), mensaje, archivos }) satisfies CommitProyecto

/** Del más nuevo al más viejo: e (otra PC), d (sola), c (acá), b y a (acá, ya vistos). */
const COMMITS = [commit('e', 10), commit('d', 9), commit('c', 8), commit('b', 7), commit('a', 6)]

describe('las reglas', () => {
  it('sin ver queda lo del avance solo y lo de la otra PC más nuevo que lo visto; lo de tu chat entra visto', () => {
    const n = armarNovedadesProyecto({
      commits: COMMITS,
      visto: { commit: 'b', fecha: 0 },
      aca: new Set(['a', 'b', 'c', 'd']),
      sola: new Set(['d']),
    })
    expect(n.cambios.map((c) => [c.commit, c.quien, c.sinVer])).toEqual([
      ['e', 'otra-pc', true],
      ['d', 'sola', true],
      ['c', 'aca', false],
      ['b', 'aca', false],
      ['a', 'aca', false],
    ])
    expect(n.sinVer).toBe(2)
    expect(n.cambios[0]?.frente).toBe('Frente')
    expect(n.cambios[0]?.frase).toBe('Cambio e.')
  })

  it('la primera vez (sin visto) no hay nada sin ver', () => {
    const n = armarNovedadesProyecto({ commits: COMMITS, visto: null, aca: new Set(), sola: new Set() })
    expect(n.sinVer).toBe(0)
  })

  it('si lo visto ya no está (un reset, otra rama), cuenta lo más nuevo que su fecha', () => {
    const n = armarNovedadesProyecto({
      commits: COMMITS,
      visto: { commit: 'zz', fecha: Date.UTC(2026, 11, 5, 8, 30) },
      aca: new Set(),
      sola: new Set(),
    })
    expect(n.cambios.filter((c) => c.sinVer).map((c) => c.commit)).toEqual(['e', 'd'])
  })

  it('las respuestas no aparecen', () => {
    expect(soloRespuestas(['docs/respuestas/Q-4.md', 'docs/respuestas/Q-4/foto.png'])).toBe(true)
    expect(soloRespuestas(['docs/respuestas/Q-4.md', 'docs/estado.md'])).toBe(false)
    const n = armarNovedadesProyecto({
      commits: [commit('r', 11, 'Respuesta a Q-4', ['docs/respuestas/Q-4.md']), ...COMMITS],
      visto: { commit: 'a', fecha: 0 },
      aca: new Set(),
      sola: new Set(),
    })
    expect(n.cambios.map((c) => c.commit)).not.toContain('r')
  })

  it('el reflog: lo hecho acá tiene su commit; lo traído, un merge, pull o reset', () => {
    const reflog = [
      'h1\tcommit: Algo',
      'h2\tcommit (amend): Algo',
      'h3\tmerge origin/main: Fast-forward',
      'h4\tpull: Fast-forward',
      'h5\treset: moving to HEAD~1',
      'h6\tcherry-pick: Otra',
      'h7\tcheckout: moving from a to b',
      'h8\tcommit (initial): Primero',
    ].join('\n')
    expect(hechosEnReflog(reflog)).toEqual(['h1', 'h2', 'h6', 'h8'])
  })

  it('el turno del avance solo: solo lo hecho desde que empezó', () => {
    const reflog = [
      'h3\tHEAD@{2000}\tcommit: Nuevo',
      'h2\tHEAD@{1500}\tmerge x: Fast-forward',
      'h1\tHEAD@{900}\tcommit: Viejo',
    ].join('\n')
    expect(hechosDesde(reflog, 1_000_000)).toEqual(['h3'])
  })

  it('un día por bloque, del más nuevo al más viejo', () => {
    const n = armarNovedadesProyecto({
      commits: [commit('b', 10), commit('a', 10 - 24)],
      visto: null,
      aca: new Set(),
      sola: new Set(),
    })
    expect(porDia(n.cambios).map((d) => d.cambios.length)).toEqual([1, 1])
  })

  it('lee el git log con sus archivos', () => {
    const salida =
      '\x1eaaa\x1f1700000000\x1fT-1: hola\n\nCuerpo\x1f\n\nsrc/a.ts\ndocs/b.md\n\x1ebbb\x1f1690000000\x1fOtro\x1f\n'
    expect(commitsDe(salida)).toEqual([
      {
        commit: 'aaa',
        fecha: 1_700_000_000_000,
        mensaje: 'T-1: hola\n\nCuerpo',
        archivos: ['src/a.ts', 'docs/b.md'],
      },
      { commit: 'bbb', fecha: 1_690_000_000_000, mensaje: 'Otro', archivos: [] },
    ])
  })
})

describe('en un repositorio de verdad', { timeout: 30_000 }, () => {
  const carpetas: string[] = []
  const VARIABLES = ['GIT_AUTHOR_NAME', 'GIT_AUTHOR_EMAIL', 'GIT_COMMITTER_NAME', 'GIT_COMMITTER_EMAIL']
  beforeAll(() => {
    process.env.GIT_AUTHOR_NAME = 'Prueba'
    process.env.GIT_AUTHOR_EMAIL = 'p@x'
    process.env.GIT_COMMITTER_NAME = 'Prueba'
    process.env.GIT_COMMITTER_EMAIL = 'p@x'
  })
  afterAll(() => {
    for (const k of VARIABLES) delete process.env[k]
  })
  afterEach(async () => {
    for (const c of carpetas.splice(0)) await rm(c, { recursive: true, force: true, maxRetries: 5 })
  })
  const temporal = async () => {
    const c = await mkdtemp(join(tmpdir(), 'iridium-nv2-'))
    carpetas.push(c)
    return c
  }
  const git = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim()
  const commitear = async (cwd: string, archivo: string, mensaje: string) => {
    await writeFile(join(cwd, archivo), mensaje)
    git(cwd, 'add', '-A')
    git(cwd, 'commit', '-q', '-m', mensaje)
    return git(cwd, 'rev-parse', 'HEAD')
  }

  it('distingue lo hecho acá, lo del avance solo y lo traído de la otra PC; abrir lo deja visto', async () => {
    const base = await temporal()
    const remoto = join(base, 'remoto.git')
    const otra = join(base, 'otra')
    const proyecto = join(base, 'Alfa')
    git(base, 'init', '-q', '--bare', '-b', 'main', remoto)
    git(base, 'clone', '-q', remoto, otra)
    await commitear(otra, 'a.txt', 'Inicio: el primero.')
    git(otra, 'push', '-q', 'origin', 'main')
    git(base, 'clone', '-q', remoto, proyecto)

    const archivo = join(base, 'datos', 'novedades-proyectos.json')
    const nov = archivoNovedadesProyectos({ archivo })
    // La primera vez: lo de ahora queda visto, nada resaltado.
    expect((await nov.leer(proyecto))?.sinVer).toBe(0)

    // Un commit de tu chat acá, uno del avance solo acá y uno de la otra PC que llega con un avance rápido.
    const tuyo = await commitear(proyecto, 'b.txt', 'Tuyo: hecho en el chat.')
    // El reflog guarda segundos: el turno del avance solo empieza en el segundo siguiente.
    await new Promise((r) => setTimeout(r, 1050 - (Date.now() % 1000)))
    const desde = Date.now()
    const sola = await commitear(proyecto, 'c.txt', 'Sola: lo hizo el avance solo.')
    expect(await nov.anotarSola(proyecto, proyecto, desde)).toBeGreaterThan(0)
    git(proyecto, 'push', '-q', 'origin', 'main')
    git(otra, 'pull', '-q', 'origin', 'main')
    const deOtra = await commitear(otra, 'd.txt', 'Otra: desde la notebook.')
    git(otra, 'push', '-q', 'origin', 'main')
    git(proyecto, 'fetch', '-q', 'origin')
    git(proyecto, 'merge', '-q', '--ff-only', 'origin/main')

    const n = await nov.leer(proyecto)
    const quien = Object.fromEntries((n?.cambios ?? []).map((c) => [c.commit, [c.quien, c.sinVer]]))
    expect(quien[deOtra]).toEqual(['otra-pc', true])
    expect(quien[sola]).toEqual(['sola', true])
    expect(quien[tuyo]).toEqual(['aca', false])
    expect(n?.sinVer).toBe(2)
    // El commit del avance solo de antes de su turno no cuenta: el de tu chat no está en la lista `sola`.
    const guardado = JSON.parse(await readFile(archivo, 'utf8'))
    expect(Object.values(guardado.proyectos).flatMap((p) => (p as { sola: string[] }).sola)).toEqual([sola])

    await nov.vistas(proyecto)
    expect((await nov.leer(proyecto))?.sinVer).toBe(0)
  })

  it('los commits juntados de una copia en paralelo cuentan como hechos acá', async () => {
    const base = await temporal()
    const proyecto = join(base, 'Beta')
    git(base, 'init', '-q', '-b', 'main', proyecto)
    await commitear(proyecto, 'a.txt', 'Inicio.')
    const nov = archivoNovedadesProyectos({ archivo: join(base, 'n.json') })
    await nov.leer(proyecto)
    // La copia: una rama que se junta con un avance rápido (sin la entrada «commit» en el reflog del proyecto).
    git(proyecto, 'branch', 'otra')
    const copia = join(base, 'copia')
    git(proyecto, 'worktree', 'add', '-q', copia, 'otra')
    const hecho = await commitear(copia, 'b.txt', 'Copia: hecho en paralelo.')
    git(proyecto, 'merge', '-q', '--ff-only', 'otra')
    git(proyecto, 'worktree', 'remove', '--force', copia)
    git(proyecto, 'branch', '-D', 'otra')
    // Sin `copias.json`, parece de la otra PC; con lo que anotó En paralelo, es de acá.
    expect((await nov.leer(proyecto))?.cambios[0]).toMatchObject({ commit: hecho, quien: 'otra-pc' })
    const conCopias = archivoNovedadesProyectos({
      archivo: join(base, 'n.json'),
      hechosDeCopias: async () => [hecho],
    })
    expect((await conCopias.leer(proyecto))?.cambios[0]).toMatchObject({
      commit: hecho,
      quien: 'aca',
      sinVer: false,
    })
  })

  it('sin commits o sin git, no hay sección', async () => {
    const base = await temporal()
    const nov = archivoNovedadesProyectos({ archivo: join(base, 'n.json') })
    expect(await nov.leer(base)).toBeNull()
    git(base, 'init', '-q')
    expect(await nov.leer(base)).toBeNull()
  })
})
