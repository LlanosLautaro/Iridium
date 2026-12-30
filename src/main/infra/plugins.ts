// Los plugins en el disco (frente Plugins, PG-I1; `modulos/plugins/diseno-tecnico.md` › Datos): las fichas de
// `.iridium/plugins/*/` de un proyecto, lo que dice git de cada carpeta (de dónde vino, D-262) y `plugins.json`, lo
// prendido de esta PC en los datos de Iridium.
import { execFile, spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { copyFile, mkdir, readdir, readFile, rm, stat } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import {
  ARCHIVO_FICHA,
  ARCHIVOS_FONDO,
  type ArchivoFondo,
  type ArchivoPlugins,
  CARPETA_PLUGINS,
  type EntradaPlugin,
  entradaDeAca,
  esquemaArchivoPlugins,
  firmaDe,
  type GitDePlugin,
  LINEAS_CORRER,
  leerFicha,
  MAX_GUARDADO,
  NOMBRE_CARPETA,
  TIEMPO_CORRER_MS,
  ultimasLineas,
} from '../../compartido/plugins'
import type { Pieza } from '../../compartido/plugins-piezas'
import { escribirAtomico, leerDatos } from './escritura'
import { correr, tieneRepo } from './git'

/** Una ficha como está en el disco, sin revisar. */
export interface FichaEnDisco {
  carpeta: string
  /** El texto de `plugin.json`; null si la carpeta no lo tiene o no se pudo leer. */
  texto: string | null
  conCodigo: boolean
  /** Su parte de fondo con Node (D-373): `fondo.js` o `fondo.mjs`, o null si no tiene. */
  fondo: ArchivoFondo | null
  /** Su código recibe qué mostrar, `$.al('ver', …)` (T-369): lo mira el control. */
  recibeVer?: boolean
  /** La firma de su ficha y su código (PG-I2): si cambia, se recarga y uno apagado solo vuelve a probar. */
  firma: string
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
    // La firma lee la ficha y el código de la carpeta (lo que puede importar `plugin.js` o `fondo.js`).
    const codigo: string[] = []
    let fondo: ArchivoFondo | null = null
    try {
      const archivos = await readdir(carpeta)
      fondo = ARCHIVOS_FONDO.find((a) => archivos.includes(a)) ?? null
      for (const a of archivos.filter((x) => /\.(c|m)?js$/.test(x)).sort())
        codigo.push(a, await readFile(join(carpeta, a), 'utf8').catch(() => ''))
    } catch {
      // Sin permiso para listar: la firma es la de la ficha.
    }
    r.push({
      carpeta: e.name,
      texto,
      conCodigo: await existe(join(carpeta, 'plugin.js')),
      fondo,
      recibeVer: codigo.some((x) => /\bal\(\s*(['"`])ver\1/.test(x)),
      firma: firmaDe([texto ?? '', ...codigo]),
    })
  }
  return r.sort((a, b) => a.carpeta.localeCompare(b.carpeta))
}

/** Cómo se llama un plugin del proyecto, por su carpeta (T-369); null si no está o no carga. En el momento, para el chat. */
export function nombreDePlugin(proyecto: string, carpeta: string): string | null {
  if (!NOMBRE_CARPETA.test(carpeta)) return null
  try {
    const l = leerFicha(
      readFileSync(join(proyecto, ...CARPETA_PLUGINS.split('/'), carpeta, ARCHIVO_FICHA), 'utf8'),
    )
    return l.tipo === 'ok' ? l.ficha.nombre : l.nombre
  } catch {
    return null
  }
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

/** Lo de un plugin en los datos de Iridium de esta PC: lo que guarda con `$.guardar` y su último panel. */
interface DatosDeUno {
  version: 1
  guardado: Record<string, unknown>
  panel: { piezas: Pieza[]; fecha: number } | null
}

const SIN_DATOS: DatosDeUno = { version: 1, guardado: {}, panel: null }

/** Cuántos respaldos diarios de lo guardado se quedan por plugin (los más nuevos). */
export const RESPALDOS_POR_PLUGIN = 14

/** El día de hoy en esta PC, `AAAA-MM-DD`. */
function diaDe(ms: number): string {
  const d = new Date(ms)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/**
 * `plugins-datos/<huella de la ruta>/<carpeta>.json` (diseño técnico › Datos): no viaja; quitar el plugin lo borra.
 * Con `respaldos` (T-283), antes del primer cambio de cada día se copia lo que había a
 * `respaldos/<huella>/<carpeta>/AAAA-MM-DD.json`, con los últimos `RESPALDOS_POR_PLUGIN` días: quitar el plugin, un
 * arreglo que salga mal o un borrado no se llevan lo guardado.
 */
export class DatosDePlugins {
  private cache = new Map<string, DatosDeUno>()
  private colas = new Map<string, Promise<unknown>>()
  /** El día del último respaldo de cada archivo, para no mirar el disco en cada cambio. */
  private respaldado = new Map<string, string>()

  constructor(
    private readonly carpeta: string,
    private readonly respaldos?: string,
    private readonly ahora: () => number = Date.now,
  ) {}

  /** Copia lo que había hoy antes de cambiarlo, una vez por día, y deja los últimos días. Si falla, sigue: es un extra. */
  private async respaldar(a: string): Promise<void> {
    if (!this.respaldos) return
    const dia = diaDe(this.ahora())
    if (this.respaldado.get(a) === dia) return
    this.respaldado.set(a, dia)
    try {
      const rel = a
        .slice(this.carpeta.length)
        .replace(/^[\\/]+/, '')
        .replace(/\.json$/, '')
      const destino = join(this.respaldos, rel)
      await stat(a)
      await mkdir(destino, { recursive: true })
      await copyFile(a, join(destino, `${dia}.json`))
      const viejos = (await readdir(destino)).filter((n) => /^\d{4}-\d{2}-\d{2}\.json$/.test(n)).sort()
      for (const n of viejos.slice(0, Math.max(0, viejos.length - RESPALDOS_POR_PLUGIN)))
        await rm(join(destino, n), { force: true })
    } catch {
      // Sin archivo todavía (nada que respaldar) o sin poder escribir: lo guardado sigue igual.
    }
  }

  private archivo(ruta: string, plugin: string): string {
    const h = createHash('sha256').update(ruta.toLowerCase()).digest('hex').slice(0, 16)
    return join(this.carpeta, h, `${plugin}.json`)
  }

  private async leer(ruta: string, plugin: string): Promise<DatosDeUno> {
    const a = this.archivo(ruta, plugin)
    const c = this.cache.get(a)
    if (c) return c
    const d =
      (await leerDatos(a, (t) => {
        const j = JSON.parse(t) as DatosDeUno
        if (j?.version !== 1 || typeof j.guardado !== 'object' || j.guardado === null)
          throw new Error('otra forma')
        return { version: 1, guardado: j.guardado, panel: j.panel ?? null } satisfies DatosDeUno
      })) ?? SIN_DATOS
    this.cache.set(a, d)
    return d
  }

  private cambiar(ruta: string, plugin: string, f: (d: DatosDeUno) => DatosDeUno): Promise<void> {
    const a = this.archivo(ruta, plugin)
    const hecho = (this.colas.get(a) ?? Promise.resolve()).then(async () => {
      const nuevo = f(await this.leer(ruta, plugin))
      await this.respaldar(a)
      this.cache.set(a, nuevo)
      await mkdir(dirname(a), { recursive: true })
      await escribirAtomico(a, JSON.stringify(nuevo))
    })
    this.colas.set(
      a,
      hecho.catch(() => {}),
    )
    return hecho
  }

  async recuperar(ruta: string, plugin: string, clave: string): Promise<unknown> {
    const v = (await this.leer(ruta, plugin)).guardado[clave]
    return v === undefined ? null : v
  }

  /** Guarda un valor (JSON); con más de 1 MB en total, no guarda y lo dice. */
  guardar(ruta: string, plugin: string, clave: string, valor: unknown): Promise<void> {
    return this.cambiar(ruta, plugin, (d) => {
      const guardado = { ...d.guardado }
      if (valor === null || valor === undefined) delete guardado[clave]
      else guardado[clave] = JSON.parse(JSON.stringify(valor)) as unknown
      if (JSON.stringify(guardado).length > MAX_GUARDADO)
        throw new Error('lo guardado pasaría de 1 MB: guarda menos o borra algo con guardar(clave, null)')
      return { ...d, guardado }
    })
  }

  async panel(ruta: string, plugin: string): Promise<{ piezas: Pieza[]; fecha: number } | null> {
    return (await this.leer(ruta, plugin)).panel
  }

  guardarPanel(ruta: string, plugin: string, piezas: Pieza[], fecha: number): Promise<void> {
    return this.cambiar(ruta, plugin, (d) => ({ ...d, panel: { piezas, fecha } }))
  }

  async borrar(ruta: string, plugin: string): Promise<void> {
    const a = this.archivo(ruta, plugin)
    this.cache.delete(a)
    await rm(a, { force: true })
  }
}

/** Lo que devuelve `$.correr`. */
export interface ResultadoCorrer {
  ok: boolean
  codigo: number
  salida: string
}

/** Corta un proceso y sus hijos (como Detener en las consolas). */
function cortar(pid: number | undefined): void {
  if (!pid) return
  execFile('taskkill', ['/pid', String(pid), '/t', '/f'], { windowsHide: true }, () => {})
}

/**
 * Corre un comando escondido para un plugin con acceso completo (D-262, diseño técnico › `$` › `correr`): `cmd` o
 * PowerShell, en `cwd`, hasta 10 minutos, con las últimas 2000 líneas. `senal` lo frena (el plugin se apagó o se recargó).
 */
export function correrEscondido(
  comando: string,
  shell: 'cmd' | 'powershell',
  cwd: string,
  senal: AbortSignal,
  tope = TIEMPO_CORRER_MS,
): Promise<ResultadoCorrer> {
  const env: Record<string, string> = {}
  for (const [k, v] of Object.entries(process.env))
    if (v !== undefined && k !== 'ELECTRON_RUN_AS_NODE') env[k] = v
  return new Promise((resolver) => {
    const hijo =
      shell === 'powershell'
        ? spawn(
            'powershell.exe',
            [
              '-NoProfile',
              '-NonInteractive',
              '-ExecutionPolicy',
              'Bypass',
              '-Command',
              // La salida en UTF-8, para que los acentos lleguen bien.
              `[Console]::OutputEncoding = [Text.Encoding]::UTF8; ${comando}`,
            ],
            { cwd, env, windowsHide: true },
          )
        : spawn('cmd.exe', ['/d', '/s', '/c', `"${comando}"`], {
            cwd,
            env,
            windowsHide: true,
            windowsVerbatimArguments: true,
          })
    let salida = ''
    const sumar = (d: Buffer) => {
      salida += d.toString('utf8')
      if (salida.length > 4_000_000) salida = ultimasLineas(salida, LINEAS_CORRER)
    }
    hijo.stdout?.on('data', sumar)
    hijo.stderr?.on('data', sumar)
    let motivo: string | null = null
    const frenar = (m: string) => {
      if (motivo) return
      motivo = m
      cortar(hijo.pid)
    }
    const reloj = setTimeout(() => frenar('pasó el tope de 10 minutos'), tope)
    const alFrenar = () => frenar('el plugin se apagó o se recargó')
    senal.addEventListener('abort', alFrenar, { once: true })
    let listo = false
    const terminar = (codigo: number, error?: string) => {
      if (listo) return
      listo = true
      clearTimeout(reloj)
      senal.removeEventListener('abort', alFrenar)
      const texto = ultimasLineas(salida, LINEAS_CORRER)
      const nota = motivo ?? error
      resolver({
        ok: codigo === 0 && !nota,
        codigo,
        salida: nota ? `${texto}${texto ? '\n' : ''}[Iridium: ${nota}]` : texto,
      })
    }
    hijo.once('error', (e) => terminar(-1, `no se pudo correr: ${e.message}`))
    hijo.once('close', (c) => terminar(c ?? -1))
    if (senal.aborted) alFrenar()
  })
}
