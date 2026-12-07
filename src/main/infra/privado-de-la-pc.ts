// Lo privado de esta PC para el repaso de privacidad (T-205, T-182): la carpeta de proyectos (la que tiene la carpeta
// del repo), el usuario de Windows, el correo de git y los nombres de los otros proyectos (sus carpetas y el `nombre`
// de su ficha). Lo usan `tools/repaso.ts` (el repaso de Iridium al publicar) y el comando `iridium-repaso` (el de cada
// app, D-304). Nada de esto se guarda ni se muestra. Solo usa lo de Node: corre también fuera de Iridium.
import { execFileSync } from 'node:child_process'
import { type Dirent, readdirSync, readFileSync } from 'node:fs'
import { userInfo } from 'node:os'
import { dirname, join, resolve } from 'node:path'

/** Los nombres de las otras carpetas de la carpeta de proyectos y los de sus fichas, sin el propio. */
export function nombresDeProyectos(repo: string): string[] {
  const propio = resolve(repo)
  const carpeta = dirname(propio)
  const nombres: string[] = []
  let entradas: Dirent[] = []
  try {
    entradas = readdirSync(carpeta, { withFileTypes: true })
  } catch {
    return []
  }
  for (const d of entradas) {
    if (!d.isDirectory() || d.name.startsWith('.') || join(carpeta, d.name) === propio) continue
    nombres.push(d.name)
    try {
      const ficha = JSON.parse(readFileSync(join(carpeta, d.name, '.proyecto.json'), 'utf8')) as {
        nombre?: unknown
      }
      if (typeof ficha.nombre === 'string' && ficha.nombre.trim()) nombres.push(ficha.nombre.trim())
    } catch {
      // Sin ficha, solo la carpeta.
    }
  }
  const propia = (() => {
    try {
      return (JSON.parse(readFileSync(join(propio, '.proyecto.json'), 'utf8')) as { nombre?: string }).nombre
    } catch {
      return undefined
    }
  })()
  return nombres.filter((n) => n !== propia)
}

/** El correo de git del repo, o nada. */
export function correoDeGit(repo: string): string {
  try {
    return execFileSync('git', ['config', 'user.email'], {
      cwd: repo,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      windowsHide: true,
    }).trim()
  } catch {
    return ''
  }
}

/** La carpeta del repo que tiene a `carpeta` (una app en `app/` es parte de su proyecto), o la misma si no es git. */
export function raizDelRepo(carpeta: string): string {
  try {
    const raiz = execFileSync('git', ['rev-parse', '--show-toplevel'], {
      cwd: carpeta,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      windowsHide: true,
    }).trim()
    return raiz ? resolve(raiz) : resolve(carpeta)
  } catch {
    return resolve(carpeta)
  }
}

/** Lo que se busca sin los nombres de proyectos (esos se filtran contra lo de terceros de lo que se repasa). */
export function datosDeLaPC(repo: string): { carpetaProyectos: string; usuario: string; correo?: string } {
  const correo = correoDeGit(repo)
  return {
    carpetaProyectos: dirname(resolve(repo)),
    usuario: userInfo().username,
    ...(correo ? { correo } : {}),
  }
}
