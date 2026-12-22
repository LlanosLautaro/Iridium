// Q-290 (D-192) — Lo que siguió a T-132: lo nuevo de cada versión, las versiones viejas que se borran de GitHub, y que
// una respuesta sin commitear en `docs/` ya no frene la publicación sola (D-191). Desde NV-I1 (D-253), lo nuevo es el
// changelog de Ajustes › Acerca de: los cambios por las versiones abiertas en esta PC, con lo no visto resaltado.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { armarChangelog, type CambioArmado, frenteDe, sinVerDesde } from '../src/compartido/novedades'
import { VERSIONES_PUBLICADAS, versionesParaBorrar } from '../src/compartido/versiones'
import { archivoNovedades } from '../src/main/infra/novedades'
import { armado } from '../tools/armado'

const carpetas: string[] = []
afterEach(async () => {
  for (const c of carpetas.splice(0)) await rm(c, { recursive: true, force: true, maxRetries: 5 })
})

async function temporal(): Promise<string> {
  const c = await mkdtemp(join(tmpdir(), 'iridium-q290-'))
  carpetas.push(c)
  return c
}

/** Cinco commits, del más nuevo (e5) al más viejo (a1), uno por día; e5 y d4 son de la 1.9, los demás de la 1.8. */
const VERSIONES = ['1.9.4', '1.9.2', '1.8.7', '1.8.3', '1.8.1']
const CAMBIOS: CambioArmado[] = ['e5', 'd4', 'c3', 'b2', 'a1'].map((c, i) => ({
  commit: `${c}00000`,
  fecha: Date.UTC(2026, 10, 20 - i),
  mensaje: `${i % 2 === 0 ? 'En paralelo: ' : ''}Cambio ${c}. Con más detalle.`,
  version: VERSIONES[i] ?? '',
}))

describe('lo no visto', () => {
  it('son los commits más nuevos que el último visto', () => {
    expect([...sinVerDesde(CAMBIOS, { commit: 'c300000', fecha: 0 })]).toEqual(['e500000', 'd400000'])
  })

  it('reconoce el commit aunque su código corto tenga otro largo', () => {
    expect(sinVerDesde(CAMBIOS, { commit: 'd40000012', fecha: 0 }).size).toBe(1)
  })

  it('la primera vez en una PC, o con lo último visto, no hay nada', () => {
    expect(sinVerDesde(CAMBIOS, null).size).toBe(0)
    expect(sinVerDesde(CAMBIOS, { commit: 'e500000', fecha: 0 }).size).toBe(0)
  })

  it('si el visto quedó más atrás que la lista, todos; si es más nuevo (pnpm volver), ninguno', () => {
    expect(sinVerDesde(CAMBIOS, { commit: 'ffff', fecha: Date.UTC(2026, 9, 1) }).size).toBe(5)
    expect(sinVerDesde(CAMBIOS, { commit: 'f600000', fecha: Date.UTC(2026, 10, 21) }).size).toBe(0)
  })
})

describe('el changelog de Acerca de', () => {
  it('el frente es lo de antes de «:», si son una o dos palabras', () => {
    expect(frenteDe('OpenAI: Codex avanza solo.')).toEqual({ frente: 'OpenAI', resto: 'Codex avanza solo.' })
    expect(frenteDe('En paralelo: copias.').frente).toBe('En paralelo')
    // Con su iteración detrás (T-308), sigue siendo el frente.
    expect(frenteDe('Enlaces EN-I3: lo pegado va a Enlaces')).toEqual({
      frente: 'Enlaces',
      resto: 'Lo pegado va a Enlaces',
    })
    expect(frenteDe('El enjambre (PA-I10, T-197): lanza ya.').frente).toBeNull()
    expect(frenteDe('Respuestas a Q-414, Q-415 y Q-417').frente).toBeNull()
    // Un código delante no es un frente: se saca, y lo que sigue empieza con mayúscula.
    expect(frenteDe('T-202: la cuenta de Codex.')).toEqual({ frente: null, resto: 'La cuenta de Codex.' })
    expect(frenteDe('T-195 (R-155, D-285): en Revisión.')).toEqual({ frente: null, resto: 'En Revisión.' })
    expect(frenteDe('Publicar sola: un archivo nuevo.').resto).toBe('Un archivo nuevo.')
  })

  it('cada cambio va en la primera versión abierta que lo trae; lo de antes, por línea', () => {
    const c = armarChangelog({
      cambios: CAMBIOS,
      abiertas: [
        { version: '1.9.4', commit: 'e500000', fecha: 3 },
        // Sin cambios propios (se armó de nuevo): no aparece.
        { version: '1.8.9', commit: 'x', fecha: 2 },
        { version: '1.8.8', commit: 'y', fecha: 1 },
      ],
      visto: { commit: 'd400000', fecha: 0 },
    })
    expect(c.versiones.map((g) => [g.version, g.cambios.map((x) => x.commit)])).toEqual([
      ['1.9.4', ['e500000', 'd400000']],
      ['1.8.8', ['c300000', 'b200000', 'a100000']],
    ])
    expect(c.anteriores).toEqual([])
    expect(c.sinVer).toBe(1)
    const e5 = c.versiones[0]?.cambios[0]
    expect(e5).toMatchObject({ frente: 'En paralelo', frase: 'Cambio e5.', sinVer: true })
  })

  it('lo más nuevo que todas las abiertas va en la más nueva (armada con un número viejo)', () => {
    const c = armarChangelog({
      cambios: CAMBIOS,
      abiertas: [{ version: '1.9.0', commit: 'x', fecha: 1 }],
      visto: null,
    })
    expect(c.versiones.map((g) => [g.version, g.cambios.length])).toEqual([['1.9.0', 2]])
    expect(c.anteriores.map((g) => g.version)).toEqual(['1.8'])
  })

  it('la más vieja abierta se queda con los de su línea; los de líneas anteriores van plegados aparte', () => {
    const c = armarChangelog({
      cambios: CAMBIOS,
      abiertas: [{ version: '1.9.4', commit: 'e500000', fecha: 3 }],
      visto: null,
    })
    expect(c.versiones.map((g) => [g.version, g.cambios.length])).toEqual([['1.9.4', 2]])
    expect(c.anteriores.map((g) => [g.version, g.cambios.length, g.fecha])).toEqual([
      ['1.8', 3, CAMBIOS[2]?.fecha],
    ])
    expect(c.sinVer).toBe(0)
  })

  it('lo que no se vio va a la vista aunque sea de una línea anterior, no plegado (T-316)', () => {
    const c = armarChangelog({
      cambios: CAMBIOS,
      abiertas: [{ version: '1.9.4', commit: 'e500000', fecha: 3 }],
      visto: { commit: 'b200000', fecha: 0 },
    })
    expect(c.sinVer).toBe(3)
    expect(c.versiones.map((g) => [g.version, g.cambios.filter((x) => x.sinVer).length])).toEqual([
      ['1.9.4', 3],
    ])
    expect(c.anteriores.map((g) => [g.version, g.cambios.length])).toEqual([['1.8', 2]])
  })
})

describe('novedades.json', () => {
  const armadoDe = (n: number) => ({
    version: VERSIONES[n] ?? '',
    commit: `${'edcba'[n]}`,
    cambios: CAMBIOS.slice(n),
  })

  it('la primera vez anota lo de ahora sin nada sin ver; la versión nueva marca lo suyo hasta salir de Acerca de', async () => {
    const archivo = join(await temporal(), 'datos', 'novedades.json')
    const vieja = archivoNovedades(archivo, armadoDe(2), () => 100)
    expect((await vieja.leer())?.sinVer).toBe(0)
    const guardado = JSON.parse(await readFile(archivo, 'utf8'))
    expect(guardado).toMatchObject({
      version: 2,
      commit: 'c300000',
      versiones: [{ version: '1.8.7', fecha: 100 }],
    })

    const nueva = archivoNovedades(archivo, armadoDe(0), () => 200)
    const c = await nueva.leer()
    expect(c?.sinVer).toBe(2)
    expect(c?.versiones.map((g) => g.version)).toEqual(['1.9.4', '1.8.7'])
    // Sin salir de Acerca de (cerró Iridium antes), sigue sin ver.
    expect((await nueva.leer())?.sinVer).toBe(2)
    await nueva.vistas()
    expect((await nueva.leer())?.sinVer).toBe(0)
    expect(JSON.parse(await readFile(archivo, 'utf8')).versiones).toHaveLength(2)
  })

  it('el de antes (version 1) se lee: la versión de ahora queda como la primera abierta', async () => {
    const archivo = join(await temporal(), 'novedades.json')
    await writeFile(archivo, JSON.stringify({ version: 1, commit: 'c300000', fecha: 0 }))
    const c = await archivoNovedades(archivo, armadoDe(0)).leer()
    expect(c?.sinVer).toBe(2)
    expect(c?.versiones.map((g) => g.version)).toEqual(['1.9.4'])
    expect(c?.anteriores.map((g) => g.version)).toEqual(['1.8'])
  })

  it('uno roto se toma como la primera vez', async () => {
    const archivo = join(await temporal(), 'novedades.json')
    await writeFile(archivo, '{ roto')
    expect((await archivoNovedades(archivo, armadoDe(0)).leer())?.sinVer).toBe(0)
    expect(JSON.parse(await readFile(archivo, 'utf8')).commit).toBe('e500000')
  })
})

describe('las versiones viejas de GitHub', () => {
  const version = (n: number, draft = false) => ({
    tag_name: `v1.0.${n}`,
    draft,
    published_at: new Date(Date.UTC(2026, 10, 1, n)).toISOString(),
  })

  it(`quedan las ${VERSIONES_PUBLICADAS} publicadas más nuevas; las de antes de D-182 también se van`, () => {
    const lista = [
      ...Array.from({ length: VERSIONES_PUBLICADAS + 2 }, (_, i) => version(i + 1)),
      // De antes de D-182: su número parece más alto, pero se publicó antes.
      { tag_name: 'v2026.1122.1004', draft: false, published_at: '2026-10-22T10:04:00Z' },
      { tag_name: 'iridium-2026-11-04-1908-c012989', draft: false, published_at: '2026-10-04T19:08:00Z' },
    ]
    const borrar = versionesParaBorrar(lista).map((v) => v.tag_name)
    expect(borrar).toEqual(['v1.0.2', 'v1.0.1', 'v2026.1122.1004', 'iridium-2026-11-04-1908-c012989'])
  })

  it('un borrador (la que se está subiendo) no se toca ni cuenta', () => {
    const lista = [
      ...Array.from({ length: VERSIONES_PUBLICADAS }, (_, i) => version(i + 1)),
      version(VERSIONES_PUBLICADAS + 1, true),
    ]
    expect(versionesParaBorrar(lista)).toEqual([])
  })
})

describe('cambios sin commitear', () => {
  const git = (carpeta: string, ...args: string[]) =>
    execFileSync('git', args, { cwd: carpeta, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })

  it('lo de docs/ no cuenta (no va en la app); lo demás sí', async () => {
    const repo = await temporal()
    git(repo, 'init', '-q')
    git(repo, 'config', 'user.email', 'a@b.c')
    git(repo, 'config', 'user.name', 'Alfa')
    await writeFile(join(repo, 'a.ts'), 'export {}\n')
    await writeFile(join(repo, 'package.json'), '{\n  "version": "1.4.0"\n}\n')
    git(repo, 'add', '.')
    git(repo, 'commit', '-q', '-m', 'Primero. Con detalle.')
    await mkdir(join(repo, 'docs', 'respuestas'), { recursive: true })
    await writeFile(join(repo, 'docs', 'respuestas', 'Q-1.md'), '# Q-1\n')
    const a = armado(repo)
    expect(a.sinGuardar).toBe(false)
    expect(a.cambios).toEqual([
      { commit: a.commit, fecha: expect.any(Number), mensaje: 'Primero. Con detalle.', version: '1.4.0' },
    ])
    await writeFile(join(repo, 'a.ts'), 'export const x = 1\n')
    expect(armado(repo).sinGuardar).toBe(true)
  }, 20_000)

  it('cada cambio lleva su número de versión, como tools/version.ts; los que solo tocan docs/ no entran', async () => {
    const repo = await temporal()
    git(repo, 'init', '-q')
    git(repo, 'config', 'user.email', 'a@b.c')
    git(repo, 'config', 'user.name', 'Alfa')
    const commit = async (archivo: string, texto: string, mensaje: string) => {
      await mkdir(join(repo, archivo, '..'), { recursive: true })
      await writeFile(join(repo, archivo), texto)
      git(repo, 'add', '.')
      git(repo, 'commit', '-q', '-m', mensaje)
    }
    await commit('package.json', '{\n  "version": "1.4.0"\n}\n', 'Uno.')
    await commit('a.ts', 'export {}\n', 'Dos.')
    await commit('docs/estado.md', '# Estado\n', 'Solo el plan.')
    await commit('package.json', '{\n  "version": "1.5.0"\n}\n', 'Frente cerrado (1.5.0).')
    await commit('a.ts', 'export const x = 1\n', 'Tres.')
    expect(armado(repo).cambios.map((c) => [c.mensaje, c.version])).toEqual([
      ['Tres.', '1.5.1'],
      ['Frente cerrado (1.5.0).', '1.5.0'],
      ['Dos.', '1.4.1'],
      ['Uno.', '1.4.0'],
    ])
  }, 20_000)
})
