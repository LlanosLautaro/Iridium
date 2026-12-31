// T-303: lo que hacía esperar a la rueda y a los pedidos de un plugin sale del proceso principal (git, las tarjetas y
// el control, en un hilo) y lo que queda no se repite de más. La medición entera: `tools/medir-plugin.ts`.
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { Worker } from 'node:worker_threads'
import { build } from 'esbuild'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { compararNatural, compararNaturalSinAcentos, mismoNombre } from '../src/compartido/orden'
import { controlarAca, controlarProyecto } from '../src/main/app/control'
import { listarProyectos } from '../src/main/app/proyectos'
import { construirIndice, type RecuerdoIndice } from '../src/main/core/visor/codigos'
import { Hilo, HiloCaido } from '../src/main/infra/hilo'
import { fijarHiloProyectos } from '../src/main/infra/hilo-proyectos'
import { fijarCarpetaFramework } from '../src/main/infra/novedades-framework'
import { execFileAparte } from '../src/main/infra/programas-aparte'

let base: string
let raiz: string
let armado: string

beforeAll(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-t303-'))
  raiz = join(base, 'PROYECTOS')
  for (const p of ['Alfa', 'Beta']) {
    await mkdir(join(raiz, p, 'docs'), { recursive: true })
    await writeFile(join(raiz, p, 'docs', 'README.md'), '# Docs\n\n**Framework:** 2026-12-01\n')
    // Una Q-n sin su tipo: el control la marca.
    await writeFile(
      join(raiz, p, 'docs', 'estado.md'),
      '# Estado\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n- **Q-1 — ¿Va?**\n  Contexto: sin tipo.\n\n## Próximo paso\nSeguir.\n',
    )
  }
  // El hilo de verdad, armado como lo arma `pnpm build`.
  armado = join(process.cwd(), 'node_modules', '.cache', `iridium-t303-${process.pid}`, 'hilo-proyectos.mjs')
  await build({
    entryPoints: ['src/main/hilo-proyectos.ts'],
    bundle: true,
    platform: 'node',
    format: 'esm',
    packages: 'external',
    outfile: armado,
    logLevel: 'silent',
  })
}, 60_000)

afterAll(async () => {
  fijarHiloProyectos(null)
  fijarCarpetaFramework(null)
  for (const c of [base, join(armado, '..')]) await rm(c, { recursive: true, force: true, maxRetries: 5 })
})

describe('las tarjetas y el control, en un hilo aparte', () => {
  it('dan lo mismo que en el proceso principal', async () => {
    fijarHiloProyectos(null)
    const aca = { lista: await listarProyectos(raiz), avisos: await controlarAca(join(raiz, 'Alfa')) }
    expect(aca.avisos?.length).toBeGreaterThan(0)
    const caidas: string[] = []
    fijarHiloProyectos(armado, (t) => caidas.push(t))
    expect(await listarProyectos(raiz)).toEqual(aca.lista)
    expect(await controlarProyecto(join(raiz, 'Alfa'))).toEqual(aca.avisos)
    expect(caidas).toEqual([])
  })

  it('si el hilo no arranca, se leen igual y queda anotado', async () => {
    const caidas: string[] = []
    fijarHiloProyectos(join(base, 'no-esta.mjs'), (t) => caidas.push(t))
    expect((await controlarProyecto(join(raiz, 'Alfa')))?.length).toBeGreaterThan(0)
    expect(caidas).toHaveLength(1)
  })
})

describe('un hilo', () => {
  const ECO = `const { parentPort } = require('node:worker_threads')
    parentPort.on('message', ({ id, dato }) => {
      if (dato === 'morir') process.exit(3)
      parentPort.postMessage(dato === 'mal' ? { id, ok: false, error: 'mal' } : { id, ok: true, valor: dato })
    })`

  it('contesta cada pedido, da el error del trabajo y vuelve a arrancar si se cae', async () => {
    let veces = 0
    const h = new Hilo(() => {
      veces++
      return new Worker(ECO, { eval: true })
    })
    expect(await Promise.all([h.pedir(1), h.pedir('dos')])).toEqual([1, 'dos'])
    await expect(h.pedir('mal')).rejects.toThrow('mal')
    const caida = await h.pedir('morir').catch((e: unknown) => e)
    expect(caida).toBeInstanceOf(HiloCaido)
    expect((caida as HiloCaido).entregado).toBe(true)
    expect(await h.pedir('sigue')).toBe('sigue')
    expect(veces).toBe(2)
  })
})

describe('lanzar un programa desde el hilo', () => {
  type Dado = { e: (Error & { code?: unknown }) | null; texto: string; error: string }
  const correr = (programa: string, args: string[], opciones = {}) =>
    new Promise<Dado>((listo) =>
      execFileAparte(programa, args, { windowsHide: true, ...opciones }, (e, texto, error) =>
        listo({ e, texto, error }),
      ),
    )

  it('da el texto, el código de salida, el error y el programa que no está, como execFile', async () => {
    expect(await correr(process.execPath, ['-e', 'process.stdout.write("ñandú")'])).toEqual({
      e: null,
      texto: 'ñandú',
      error: '',
    })
    const mal = await correr(process.execPath, ['-e', 'console.error("uy"); process.exit(7)'])
    expect(mal.e?.code).toBe(7)
    expect(mal.error).toContain('uy')
    expect((await correr('no-existe-este-programa', [])).e?.code).toBe('ENOENT')
    const largo = await correr(process.execPath, ['-e', 'console.log("x".repeat(5000))'], { maxBuffer: 1000 })
    expect(largo.e?.code).toBe('ERR_CHILD_PROCESS_STDIO_MAXBUFFER')
  })

  it('corre en la carpeta y con el entorno que se le dan', async () => {
    const r = await correr(process.execPath, ['-p', 'process.cwd() + "|" + process.env.T303'], {
      cwd: raiz,
      env: { ...process.env, T303: 'si' },
    })
    expect(r.texto.trim().toLowerCase()).toBe(`${raiz}|si`.toLowerCase())
  })

  it('ningún módulo de los que corren git seguido lo lanza desde el proceso principal', async () => {
    for (const m of ['git', 'copias', 'armados', 'sincronia', 'sin-armar'])
      expect(await readFile(`src/main/infra/${m}.ts`, 'utf8'), m).not.toMatch(/\bexecFile\(\s*'git'/)
  })

  it('git, desde los módulos de siempre, sale por el hilo y anda', async () => {
    const { correr: git } = await import('../src/main/infra/git')
    await promisify(execFile)('git', ['init', '-q', join(raiz, 'Beta')])
    expect(await git(join(raiz, 'Beta'), ['rev-parse', '--is-inside-work-tree'])).toContain('true')
  })
})

describe('lo que se repite en cada cambio', () => {
  it('comparar con el comparador guardado da el mismo orden que localeCompare', () => {
    const textos = [
      'a10',
      'a2',
      'Á1',
      'a1',
      'ñ',
      'n',
      'O',
      'docs/10.md',
      'docs/9.md',
      'Plugins',
      'plugíns',
      '',
    ]
    for (const a of textos)
      for (const b of textos) {
        expect(Math.sign(compararNatural(a, b))).toBe(Math.sign(a.localeCompare(b, 'es', { numeric: true })))
        expect(Math.sign(compararNaturalSinAcentos(a, b))).toBe(
          Math.sign(a.localeCompare(b, 'es', { numeric: true, sensitivity: 'base' })),
        )
        expect(mismoNombre(a, b)).toBe(a.localeCompare(b, 'es', { sensitivity: 'base' }) === 0)
      }
  })

  it('el índice con recuerdo da lo mismo que sin él, y relee solo el documento que cambió', () => {
    const docs = [
      { ruta: 'docs/a.md', texto: '# D-1 — Uno\n\n| H-3 | Historia |\n' },
      { ruta: 'docs/b.md', texto: '# Dos\n\n| H-4 | Otra |\n' },
      { ruta: 'docs/estado.md', texto: '# Estado\n\n## Preguntas abiertas\n- **Q-1 — ¿Va?**\n' },
    ]
    const recuerdo: RecuerdoIndice = new Map()
    expect(construirIndice(docs, recuerdo)).toEqual(construirIndice(docs))
    const deB = recuerdo.get('docs/b.md')
    const otros = [{ ruta: 'docs/a.md', texto: '# D-2 — Cambió\n\n| H-4 | Repetida |\n' }, docs[1]].filter(
      (d) => d !== undefined,
    )
    expect(construirIndice(otros, recuerdo)).toEqual(construirIndice(otros))
    expect(recuerdo.get('docs/b.md')).toBe(deB)
    expect([...recuerdo.keys()].sort()).toEqual(['docs/a.md', 'docs/b.md'])
  })
})
