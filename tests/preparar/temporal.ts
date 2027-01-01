// T-327: cada corrida de Vitest usa su propia carpeta temporal, que se borra entera al terminar. Antes cada prueba
// dejaba lo suyo en la de Windows: con 12.000 restos ahí, lo que mira las carpetas de al lado (`nombresDeProyectos`)
// tardaba segundos y las pruebas se pasaban de tiempo.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtemp, readdir, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { delimiter, join, resolve } from 'node:path'

const PREFIJO = 'iridium-vitest-'
const UN_DIA_MS = 24 * 60 * 60_000

const borrar = (carpeta: string) =>
  rm(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }).catch(() => {
    // Un proceso que todavía la usa: la borra una corrida de otro día.
  })

/**
 * T-442: git con menos procesos. Las pruebas le hacen miles de pedidos, y cada uno pasaba antes por el lanzador de
 * `cmd\\git.exe`; tras cada commit o fetch, además, git abría su mantenimiento, que podía seguir con la carpeta ya
 * borrándose. No cambia nada de lo que se prueba: ni las órdenes ni lo que contestan.
 */
function gitLiviano(): Record<string, string> {
  const ajustes = [
    ['maintenance.auto', 'false'],
    ['gc.auto', '0'],
    ['core.fsync', 'none'],
  ] as const
  const r: Record<string, string> = { GIT_CONFIG_COUNT: String(ajustes.length) }
  for (const [i, [clave, valor]] of ajustes.entries()) {
    r[`GIT_CONFIG_KEY_${i}`] = clave
    r[`GIT_CONFIG_VALUE_${i}`] = valor
  }
  if (process.platform !== 'win32') return r
  // `…/mingw64/libexec/git-core` → `…/mingw64/bin`
  const directo = resolve(
    execFileSync('git', ['--exec-path'], { encoding: 'utf8' }).trim(),
    '..',
    '..',
    'bin',
  )
  if (existsSync(join(directo, 'git.exe'))) r.PATH = `${directo}${delimiter}${process.env.PATH ?? ''}`
  return r
}

export default async function preparar(): Promise<() => Promise<void>> {
  const deWindows = tmpdir()
  // Las de corridas cortadas a la mitad; las de hoy pueden ser de otra corrida que sigue.
  for (const n of await readdir(deWindows)) {
    if (!n.startsWith(PREFIJO)) continue
    const s = await stat(join(deWindows, n)).catch(() => null)
    if (s && Date.now() - s.mtimeMs > UN_DIA_MS) await borrar(join(deWindows, n))
  }
  const propia = await mkdtemp(join(deWindows, PREFIJO))
  // Los procesos de las pruebas, y los que ellas abren, la heredan.
  const nuevas = { TEMP: propia, TMP: propia, ...gitLiviano() }
  const antes = Object.fromEntries(Object.keys(nuevas).map((k) => [k, process.env[k]]))
  Object.assign(process.env, nuevas)
  return async () => {
    for (const [k, v] of Object.entries(antes)) {
      if (v === undefined) delete process.env[k]
      else process.env[k] = v
    }
    await borrar(propia)
  }
}
