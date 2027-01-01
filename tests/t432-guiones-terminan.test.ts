// T-432: los guiones y las pruebas que abren Iridium o un navegador terminan siempre (`tools/guion.ts`).
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

const raiz = join(import.meta.dirname, '..')
const archivos = (carpeta: string): string[] =>
  readdirSync(join(raiz, carpeta), { recursive: true, encoding: 'utf8' })
    .map((r) => `${carpeta}/${r.replace(/\\/g, '/')}`)
    .filter((r) => /\.(ts|mjs|cjs)$/.test(r) && !/\/(salida|node_modules|\.tmp)\//.test(r))
const leer = (ruta: string) => readFileSync(join(raiz, ruta), 'utf8')

describe('nadie abre una app sin anotarla', () => {
  const guiones = [...archivos('tools'), ...archivos('docs/evidencia')].filter(
    (r) => r !== 'tools/abiertas.ts',
  )
  const pruebas = archivos('tests/e2e')
  const abre = (r: string) => /\b(electron|chromium)\s*\.launch\w*\(/.test(leer(r))

  it('electron.launch es siempre el de tools/abiertas.ts, que anota la app apenas se lanza', () => {
    const sueltos = [...guiones, ...pruebas].filter((r) => /_electron\b/.test(leer(r)))
    expect(sueltos, 'usa `electron` de tools/abiertas.ts en vez de `_electron` de Playwright').toEqual([])
  })

  it('cada guion que abre algo tiene su tope y lo cierra en su finally', () => {
    const abren = guiones.filter(abre)
    expect(abren.length).toBeGreaterThan(15)
    const mal = abren.filter((r) => {
      const t = leer(r)
      return !(
        /from '[./]*(tools\/)?abiertas\.ts'/.test(t) &&
        /^conTope\(/m.test(t) &&
        /finally \{[^}]*await terminar\(\)/.test(t)
      )
    })
    expect(mal, 'le falta conTope(…) o `finally { await terminar() }` (tools/guion.ts)').toEqual([])
  })

  it('cada prueba que abre Iridium cierra todas antes de borrar sus carpetas', () => {
    const abren = pruebas.filter((r) => r.endsWith('.spec.ts') && /\belectron\.launch\(/.test(leer(r)))
    expect(abren.length).toBeGreaterThan(150)
    const mal = abren.filter(
      (r) =>
        !/^test\.after(Each|All)\((cerrarAbiertas\)|async \(\) => \{\n\s*await cerrarAbiertas\(\))/m.test(
          leer(r).replace(/\r\n/g, '\n'),
        ),
    )
    expect(mal, 'su afterEach empieza con `await cerrarAbiertas()` (tools/abiertas.ts)').toEqual([])
  })

  it('el navegador de una prueba del celular o de la Revisión queda en su variable y se cierra al final', () => {
    const mal = pruebas
      .filter((r) => /\bchromium\.launch\w*\(/.test(leer(r)))
      .filter((r) => {
        const t = leer(r)
        return !(
          /^ {2}navegador = await chromium\.launch/m.test(t) &&
          /^test\.afterAll\(async \(\) => \{[^}]*await navegador\?\.close\(\)/m.test(t)
        )
      })
    expect(mal).toEqual([])
  })
})

describe('el guion (tools/guion.ts)', () => {
  let carpeta: string
  beforeEach(() => {
    carpeta = mkdtempSync(join(tmpdir(), 'iridium-t432-'))
  })
  afterEach(() => rmSync(carpeta, { recursive: true, force: true }))

  /** Corre un guion chico que lanza un programa que no termina y escribe su número; dice cómo salió y si sigue vivo. */
  function guion(cuerpo: string, tope: string) {
    const archivo = join(carpeta, 'guion.mjs')
    writeFileSync(
      archivo,
      `import { spawn } from 'node:child_process'
import { alTerminar, anotarProceso, conTope, enPaso } from ${JSON.stringify(pathToFileURL(join(raiz, 'tools/guion.ts')).href)}
conTope(5)
const terminar = alTerminar(() => console.log('limpio'))
try {
  const hijo = anotarProceso(spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { stdio: 'ignore' }))
  console.log('hijo ' + hijo.pid)
${cuerpo}
} finally {
  await terminar()
}
`,
    )
    const r = spawnSync(process.execPath, ['--experimental-strip-types', archivo], {
      encoding: 'utf8',
      timeout: 25_000,
      windowsHide: true,
      env: { ...process.env, IRIDIUM_TOPE_MIN: tope },
    })
    const hijo = Number(/hijo (\d+)/.exec(r.stdout)?.[1])
    let vivo = true
    try {
      process.kill(hijo, 0)
    } catch {
      vivo = false
    }
    return { codigo: r.status, salida: r.stdout + r.stderr, hijo, vivo }
  }

  it('al pasar su tope dice en qué paso estaba, cierra lo suyo, limpia y sale con error', () => {
    const r = guion("  enPaso('dormir')\n  await new Promise((r) => setInterval(r, 2 ** 30))", '0.02')
    expect(r.salida).toContain('Pasó el tope de 0.02 min en el paso «dormir»')
    expect(r.salida.match(/limpio/g)).toHaveLength(1)
    expect(r.codigo).toBe(1)
    expect(r.hijo).toBeGreaterThan(0)
    expect(r.vivo).toBe(false)
  }, 30_000)

  it('sale con error aunque al cortarlo el guion termine por su lado', () => {
    const r = guion(
      "  enPaso('esperar')\n  await new Promise((r) => hijo.once('exit', r))\n  process.exit(0)",
      '0.02',
    )
    expect(r.salida).toContain('en el paso «esperar»')
    expect(r.codigo).toBe(1)
  }, 30_000)

  it('si falla a mitad cierra lo suyo; si termina bien, el tope no lo demora', () => {
    const falla = guion("  throw new Error('a mitad')", '5')
    expect(falla.codigo).toBe(1)
    expect(falla.vivo).toBe(false)
    const bien = guion('', '5')
    expect(bien.codigo).toBe(0)
    expect(bien.vivo).toBe(false)
  }, 60_000)
})
