// Los plugins en el disco (frente Plugins, PG-I1; `modulos/plugins/diseno-tecnico.md` › Datos): las fichas de
// `.iridium/plugins/*/` de un proyecto, lo que dice git de cada carpeta (de dónde vino, D-262) y `plugins.json`, lo
// prendido de esta PC en los datos de Iridium.
import { mkdir, readdir, readFile, stat } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import {
  ARCHIVO_FICHA,
  type ArchivoPlugins,
  CARPETA_PLUGINS,
  type EntradaPlugin,
  entradaDeAca,
  esquemaArchivoPlugins,
  type GitDePlugin,
} from '../../compartido/plugins'
import { escribirAtomico, leerDatos } from './escritura'
import { correr, tieneRepo } from './git'

/** Una ficha como está en el disco, sin revisar. */
export interface FichaEnDisco {
  carpeta: string
  /** El texto de `plugin.json`; null si la carpeta no lo tiene o no se pudo leer. */
  texto: string | null
  conCodigo: boolean
}

async function existe(ruta: string): Promise<boolean> {
  try {
    await stat(ruta)
    return true
  } catch {
    return false
  }
}

/** Las carpetas de `.iridium/plugins/` de un proyecto, con su ficha. Un proyecto sin plugins da []. */
export async function leerFichas(proyecto: string): Promise<FichaEnDisco[]> {
  const base = join(proyecto, ...CARPETA_PLUGINS.split('/'))
  let entradas: import('node:fs').Dirent[]
  try {
    entradas = await readdir(base, { withFileTypes: true })
  } catch {
    return []
  }
  const r: FichaEnDisco[] = []
  for (const e of entradas) {
    if (!e.isDirectory() || e.name.startsWith('.')) continue
    const carpeta = join(base, e.name)
    let texto: string | null = null
    try {
      texto = await readFile(join(carpeta, ARCHIVO_FICHA), 'utf8')
    } catch {
      texto = null
    }
    r.push({ carpeta: e.name, texto, conCodigo: await existe(join(carpeta, 'plugin.js')) })
  }
  return r.sort((a, b) => a.carpeta.localeCompare(b.carpeta))
}

/** Hasta cuántas entradas del reflog se miran para saber qué trajo un commit (las más viejas, primero). */
const REFLOG_MAX = 2000
/** Hasta cuántas preguntas «¿esto lo trajo?» se le hacen a git por plugin. */
const ANCESTROS_MAX = 200

/**
 * Lo que dice git de la carpeta de un plugin (D-262): si está sin commitear, el último commit que la tocó y la primera
 * entrada del reflog de esta PC desde la que ese commit se ve. Si git falla, «no se puede saber» (de afuera).
 */
export async function gitDePlugin(proyecto: string, carpeta: string): Promise<GitDePlugin> {
  if (!(await tieneRepo(proyecto))) return { conGit: false }
  const donde = `${CARPETA_PLUGINS}/${carpeta}`
  try {
    const estado = await correr(proyecto, ['status', '--porcelain', '--untracked-files=all', '--', donde])
    if (estado.trim() !== '') return { conGit: true, sinCommitear: true, commit: null, trajo: null }
    const commit = (await correr(proyecto, ['log', '-1', '--format=%H', '--', donde])).trim() || null
    if (commit === null) return { conGit: true, sinCommitear: false, commit: null, trajo: null }
    const reflog = (
      await correr(proyecto, ['log', '-g', `-n${REFLOG_MAX}`, '--format=%H%x09%gs', 'HEAD'], [0, 128])
    )
      .split('\n')
      .flatMap((l) => {
        const [hash, ...resto] = l.split('\t')
        return hash ? [{ hash: hash.trim(), mensaje: resto.join('\t').trim() }] : []
      })
      .reverse()
    let preguntas = 0
    for (const e of reflog) {
      if (e.hash === commit) return { conGit: true, sinCommitear: false, commit, trajo: e.mensaje }
      // Un commit hecho acá suma solo el suyo; lo demás (pull, clone, merge, reset, checkout) puede traer muchos.
      if (entradaDeAca(e.mensaje) && !/^merge /i.test(e.mensaje) && !/^rebase/i.test(e.mensaje)) continue
      if (++preguntas > ANCESTROS_MAX) break
      if (await esAncestro(proyecto, commit, e.hash))
        return { conGit: true, sinCommitear: false, commit, trajo: e.mensaje }
    }
    return { conGit: true, sinCommitear: false, commit, trajo: null }
  } catch {
    return { conGit: true, sinCommitear: false, commit: '?', trajo: null }
  }
}

/** `git merge-base --is-ancestor` dice sí con el código 0 y no con el 1. */
async function esAncestro(proyecto: string, commit: string, de: string): Promise<boolean> {
  try {
    await correr(proyecto, ['merge-base', '--is-ancestor', commit, de])
    return true
  } catch {
    return false
  }
}

const VACIO: ArchivoPlugins = { version: 1, proyectos: {} }

/** `plugins.json`: lo prendido y lo aprobado de cada plugin en esta PC. Los cambios van uno detrás del otro. */
export class ArchivoDePlugins {
  private actual: ArchivoPlugins | null = null
  private cola: Promise<unknown> = Promise.resolve()

  constructor(private readonly archivo: string) {}

  private async leer(): Promise<ArchivoPlugins> {
    this.actual ??=
      (await leerDatos(this.archivo, (t) => esquemaArchivoPlugins.parse(JSON.parse(t)))) ?? VACIO
    return this.actual
  }

  async de(ruta: string): Promise<Record<string, EntradaPlugin>> {
    await this.cola
    return { ...((await this.leer()).proyectos[ruta] ?? {}) }
  }

  /** Cambia lo de un proyecto (`cambiar` recibe lo de antes y devuelve lo nuevo); sin cambios, no escribe. */
  cambiar(
    ruta: string,
    cambiar: (antes: Record<string, EntradaPlugin>) => Record<string, EntradaPlugin>,
  ): Promise<Record<string, EntradaPlugin>> {
    const hecho = this.cola.then(async () => {
      const todo = await this.leer()
      const antes = todo.proyectos[ruta] ?? {}
      const despues = cambiar({ ...antes })
      if (JSON.stringify(antes) === JSON.stringify(despues)) return despues
      const proyectos = { ...todo.proyectos }
      if (Object.keys(despues).length === 0) delete proyectos[ruta]
      else proyectos[ruta] = despues
      this.actual = { version: 1, proyectos }
      await mkdir(dirname(this.archivo), { recursive: true })
      await escribirAtomico(this.archivo, `${JSON.stringify(this.actual, null, 2)}\n`)
      return despues
    })
    this.cola = hecho.catch(() => {})
    return hecho
  }

  /** Un proyecto que ya no está se limpia (diseño técnico › Datos). */
  async limpiar(existentes: ReadonlySet<string>): Promise<void> {
    await this.cola
    const todo = await this.leer()
    const fuera = Object.keys(todo.proyectos).filter((r) => !existentes.has(r))
    for (const r of fuera) await this.cambiar(r, () => ({}))
  }
}
