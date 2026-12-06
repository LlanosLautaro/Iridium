// Lo que busca el repaso de privacidad en esta PC (`src/main/core/repaso.ts`, T-205): la carpeta de proyectos (la que
// tiene la carpeta del repo), los nombres de los otros proyectos (sus carpetas y el `nombre` de su ficha), el usuario de
// Windows y el correo de git. Lo usan `tools/armado.ts` (tapa los nombres en los mensajes de commit que lleva la app)
// y `tools/publicar.ts` (repasa lo armado antes de subirlo). Nada de esto se guarda ni se muestra.
import { execFileSync } from 'node:child_process'
import { type Dirent, existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { userInfo } from 'node:os'
import { dirname, extname, join, resolve } from 'node:path'
import asar from '@electron/asar'
import {
  type Hallazgo,
  type Privado,
  proyectosDistintivos,
  reglasDeRepaso,
  repasar,
  type TextoARepasar,
  taparProyectos,
} from '../src/main/core/repaso.ts'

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

const TEXTO = new Set(['.js', '.cjs', '.mjs', '.ts', '.json', '.md', '.txt', '.yml', '.html', '.css'])

/**
 * El texto de las dependencias que lleva la app (las de `dependencies`): lo de terceros, para saber qué nombres son
 * palabras comunes. Hasta 40 MB, para que armar no tarde.
 */
export function textoDeDependencias(repo: string, tope = 40 * 1024 * 1024): string {
  const paquete = JSON.parse(readFileSync(join(repo, 'package.json'), 'utf8')) as {
    dependencies?: Record<string, string>
  }
  const partes: string[] = []
  let total = 0
  const vistos = new Set<string>()
  const recorrer = (dir: string) => {
    if (total > tope) return
    let real: string
    try {
      real = realpathSync(dir)
    } catch {
      return
    }
    if (vistos.has(real)) return
    vistos.add(real)
    for (const d of readdirSync(real, { withFileTypes: true })) {
      if (total > tope) return
      const p = join(real, d.name)
      if (d.isDirectory() || d.isSymbolicLink()) {
        try {
          if (statSync(p).isDirectory()) recorrer(p)
        } catch {
          // Un enlace roto.
        }
      } else if (TEXTO.has(extname(d.name))) {
        const t = readFileSync(p, 'utf8')
        total += t.length
        partes.push(t)
      }
    }
  }
  for (const dep of Object.keys(paquete.dependencies ?? {})) {
    const dir = join(repo, 'node_modules', dep)
    if (existsSync(dir)) recorrer(dir)
  }
  return partes.join('\n')
}

/** Lo privado de esta PC para el repaso, con los nombres ya filtrados contra lo de terceros. */
export function privadoDeEstaPC(repo: string, terceros: string): Privado {
  let correo = ''
  try {
    correo = execFileSync('git', ['config', 'user.email'], {
      cwd: repo,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
  } catch {
    // Sin git, sin correo.
  }
  return {
    carpetaProyectos: dirname(resolve(repo)),
    usuario: userInfo().username,
    ...(correo ? { correo } : {}),
    proyectos: proyectosDistintivos(nombresDeProyectos(repo), terceros),
  }
}

/** Lo que en `resources/` es de terceros: las dependencias y el `default_app.asar` de Electron. */
const DE_TERCEROS = /^(?:app\.asar\.unpacked|default_app\.asar|app\.asar)$/

/**
 * Repasa la app armada antes de publicarla (T-205): lo propio de `resources/app.asar` (sin `node_modules/`), lo demás
 * propio de `resources/` (la extensión, los plugins, las herramientas) y las notas de la versión. Los nombres de
 * proyectos que aparecen en las dependencias del mismo `app.asar` son palabras comunes y no se buscan.
 */
export function repasarApp(o: { repo: string; app: string; notas: string }): {
  hallazgos: Hallazgo[]
  /** Las notas con los nombres de otros proyectos tapados: las que se publican. */
  notas: string
} {
  const recursos = join(o.app, 'resources')
  const archivoAsar = join(recursos, 'app.asar')
  const propios: TextoARepasar[] = []
  const terceros: string[] = []
  for (const f of asar.listPackage(archivoAsar, { isPack: false })) {
    const rel = f.replace(/^[\\/]+/, '')
    let st: ReturnType<typeof asar.statFile> | undefined
    try {
      st = asar.statFile(archivoAsar, rel, false)
    } catch {
      continue
    }
    if (!st || 'files' in st || 'link' in st || ('unpacked' in st && st.unpacked)) continue
    const texto = asar.extractFile(archivoAsar, rel).toString('utf8')
    if (/^node_modules[\\/]/.test(rel)) terceros.push(texto)
    else propios.push({ archivo: `app.asar/${rel.replace(/\\/g, '/')}`, texto })
  }
  const recorrer = (dir: string, rel: string) => {
    for (const d of readdirSync(dir, { withFileTypes: true })) {
      const r = rel ? `${rel}/${d.name}` : d.name
      if (!rel && DE_TERCEROS.test(d.name)) continue
      if (d.isDirectory()) recorrer(join(dir, d.name), r)
      else
        propios.push({ archivo: `resources/${r}`, texto: readFileSync(join(dir, d.name)).toString('utf8') })
    }
  }
  recorrer(recursos, '')
  const privado = privadoDeEstaPC(o.repo, terceros.join('\n'))
  const notas = taparProyectos(o.notas, privado.proyectos)
  propios.push({ archivo: 'las notas de la versión', texto: notas })
  return { hallazgos: repasar(propios, reglasDeRepaso(privado)), notas }
}
