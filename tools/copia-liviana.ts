// Una copia de la carpeta de proyectos con solo lo que Iridium muestra (las fichas, docs/, los plugins y la carpeta
// .iridium), para mirar la app con los datos reales sin que escriba en ellos: desde EN-I3 la app muda sola los enlaces
// de Ideas al abrir, y la sección Enlaces anota lo que se copia. La hace auditoria-ux.ts; no copia el código.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { copyFile, cp, mkdir } from 'node:fs/promises'
import { basename, join, resolve } from 'node:path'

/** Lo que pesa más que esto dentro de docs/ (videos, instaladores) no hace falta para las capturas. */
const TOPE = 2_000_000
const liviano = (ruta: string) => {
  const s = statSync(ruta)
  return s.isDirectory() ? !['node_modules', '.git', 'evidencia'].includes(basename(ruta)) : s.size < TOPE
}

export async function copiaLiviana(raiz: string, destino: string, este: string): Promise<void> {
  await mkdir(destino, { recursive: true })
  if (existsSync(join(raiz, '.iridium')))
    await cp(join(raiz, '.iridium'), join(destino, '.iridium'), { recursive: true, filter: liviano })
  const carpetas = readdirSync(raiz, { withFileTypes: true }).filter(
    (e) => e.isDirectory() && !e.name.startsWith('.'),
  )
  await Promise.all(
    carpetas.map(async ({ name }) => {
      const de = join(raiz, name)
      const a = join(destino, name)
      if (resolve(de) === resolve(este)) {
        // Este proyecto, con su historial para Git: comparte los objetos y va sin remoto, así nada sale de la copia.
        execFileSync('git', ['clone', '--quiet', '--shared', '--no-tags', de, a])
        execFileSync('git', ['-C', a, 'remote', 'remove', 'origin'])
        const cambiados = execFileSync('git', ['-C', de, 'diff', '--name-only', '-z', 'HEAD'], {
          encoding: 'utf8',
        })
        for (const f of cambiados.split('\0').filter((f) => f && existsSync(join(de, f))))
          await copyFile(join(de, f), join(a, f))
      } else {
        await mkdir(a, { recursive: true })
        for (const f of readdirSync(de, { withFileTypes: true }))
          if (
            f.isFile() &&
            (/^\.proyecto/.test(f.name) || /\.md$/i.test(f.name) || f.name === 'package.json')
          )
            await copyFile(join(de, f.name), join(a, f.name))
        if (existsSync(join(de, 'docs')))
          await cp(join(de, 'docs'), join(a, 'docs'), { recursive: true, filter: liviano })
      }
      const plugins = join('.iridium', 'plugins')
      if (existsSync(join(de, plugins)))
        await cp(join(de, plugins), join(a, plugins), { recursive: true, filter: liviano })
    }),
  )
}

/** Un archivo de datos de Iridium con las rutas de los proyectos llevadas a la copia. */
export function conRutas(archivo: string, raiz: string, destino: string): string {
  const enJson = (r: string) => JSON.stringify(r).slice(1, -1)
  return readFileSync(archivo, 'utf8').replaceAll(enJson(raiz), enJson(destino))
}
