// T-327: cada corrida de Vitest usa su propia carpeta temporal, que se borra entera al terminar. Antes cada prueba
// dejaba lo suyo en la de Windows: con 12.000 restos ahí, lo que mira las carpetas de al lado (`nombresDeProyectos`)
// tardaba segundos y las pruebas se pasaban de tiempo.
import { mkdtemp, readdir, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const PREFIJO = 'iridium-vitest-'
const UN_DIA_MS = 24 * 60 * 60_000

const borrar = (carpeta: string) =>
  rm(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }).catch(() => {
    // Un proceso que todavía la usa: la borra una corrida de otro día.
  })

export default async function preparar(): Promise<() => Promise<void>> {
  const deWindows = tmpdir()
  // Las de corridas cortadas a la mitad; las de hoy pueden ser de otra corrida que sigue.
  for (const n of await readdir(deWindows)) {
    if (!n.startsWith(PREFIJO)) continue
    const s = await stat(join(deWindows, n)).catch(() => null)
    if (s && Date.now() - s.mtimeMs > UN_DIA_MS) await borrar(join(deWindows, n))
  }
  const propia = await mkdtemp(join(deWindows, PREFIJO))
  const antes = { TEMP: process.env.TEMP, TMP: process.env.TMP }
  // Los procesos de las pruebas, y los que ellas abren, la heredan.
  process.env.TEMP = propia
  process.env.TMP = propia
  return async () => {
    for (const [k, v] of Object.entries(antes)) {
      if (v === undefined) delete process.env[k]
      else process.env[k] = v
    }
    await borrar(propia)
  }
}
