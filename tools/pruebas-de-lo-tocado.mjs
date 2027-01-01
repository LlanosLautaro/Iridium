// Las pruebas de lo que cambió desde `dev` (E-195, D-483): escribe la orden que las corre, para `correr`. Son las que
// cambiaron y las que usan directo un archivo que cambió, o lo nombran por su ruta. Las que solo llegan a él pasando por
// otros las cubre la completa, que corre Iridium.
//   node tools/pruebas-de-lo-tocado.mjs [desde]
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { posix } from 'node:path'
import { pathToFileURL } from 'node:url'

const DE_PRUEBA = /^tests\/.*\.test\.ts$/
/** Las que no corre Vitest: abren la app o el teléfono. */
const CON_VENTANA = /^tests\/(?:e2e|telefono)\//

/** Los archivos del proyecto que trae ese texto, sin la extensión. */
function trae(archivo, texto) {
  const rutas = [...texto.matchAll(/(?:from|import|import\()\s*['"](\.{1,2}\/[^'"]+)['"]/g)]
  return rutas.map((m) => sinExtension(posix.join(posix.dirname(archivo), m[1])))
}
const sinExtension = (r) => r.replace(/\.(?:[cm]?[jt]sx?)$/, '')

/** `pruebas`: lo de `tests/`, con su texto. Lo que ayuda a una prueba (`.partes.ts`) la hace depender de lo que trae. */
export function pruebasDeLoTocado(cambiados, pruebas) {
  const tocados = new Set(cambiados.map(sinExtension))
  const salen = new Set()
  const toca = ([archivo, texto]) =>
    tocados.has(sinExtension(archivo)) ||
    trae(archivo, texto).some((r) => tocados.has(r)) ||
    cambiados.some((c) => c.includes('/') && texto.includes(c))
  for (const p of pruebas) if (toca(p)) salen.add(p[0])
  const ayudas = new Set([...salen].filter((a) => !DE_PRUEBA.test(a)).map(sinExtension))
  for (const [archivo, texto] of pruebas)
    if (trae(archivo, texto).some((r) => ayudas.has(r))) salen.add(archivo)
  return [...salen].filter((a) => DE_PRUEBA.test(a)).sort()
}

const git = (...args) =>
  execFileSync('git', ['-c', 'core.quotepath=off', ...args], { encoding: 'utf8' })
    .split(/\r?\n/)
    .filter(Boolean)

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const desde = git('merge-base', process.argv[2] ?? 'dev', 'HEAD')[0]
  const cambiados = [
    ...git('diff', '--name-only', desde),
    ...git('ls-files', '--others', '--exclude-standard'),
  ]
  const pruebas = readdirSync('tests', { recursive: true, encoding: 'utf8' })
    .map((a) => `tests/${a.replaceAll('\\', '/')}`)
    .filter((a) => a.endsWith('.ts') && !CON_VENTANA.test(a))
    .map((a) => [a, readFileSync(a, 'utf8')])
  const salen = pruebasDeLoTocado(cambiados, pruebas).filter((a) => existsSync(a))
  console.log(
    salen.length ? `npx vitest run ${salen.join(' ')}` : 'Ninguna prueba usa directo lo que cambiaste.',
  )
}
