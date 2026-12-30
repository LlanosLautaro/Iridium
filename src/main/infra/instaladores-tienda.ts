// El repo de instaladores de la Tienda (T-237, D-338 › El repo de instaladores): público, en la cuenta del catálogo y
// con su nombre más `-apps`. Tiene un solo archivo en git (`LEEME.md`) y una versión de GitHub por app, con la etiqueta
// igual a su `id`, que guarda solo su último APK (y, más adelante, su último instalador de escritorio) con su archivo de
// datos. Subir sigue el orden del diseño para que lo de arriba nunca quede a medias: el APK nuevo, el archivo de datos
// nuevo como `.nuevo`, el cambio de nombre y al final borrar lo viejo; si algo falla en el medio, la próxima vez se
// retoma. Con la sesión de git en memoria, como al crear un repo (D-081); nunca se guarda ni va al registro.
import { mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { LEEME_INSTALADORES, planDeSubida, REPO_GITHUB } from '../core/tienda'
import { type Credencial, credencial, ErrorGithub, recordar } from './github'
import type { Pedir } from './tienda'

/** Un archivo de una versión de GitHub. */
export interface ArchivoDeVersion {
  id: string
  nombre: string
  bytes: number
}

/** Lo que se hace con el repo de instaladores, de a una llamada de la API. Hay uno de verdad y uno en una carpeta. */
export interface ApiDeInstaladores {
  /** `dueño/repo`. */
  repo: string
  existeRepo(): Promise<boolean>
  /** Crea el repo público con su `LEEME.md` (sin él no hay commit donde poner las etiquetas). */
  crearRepo(): Promise<void>
  /** La versión de una app con sus archivos; null si no está. */
  version(id: string): Promise<{ ref: string; archivos: ArchivoDeVersion[] } | null>
  /** La última versión publicada del repo; null si no hay ninguna. */
  ultima(): Promise<{ ref: string; archivos: ArchivoDeVersion[] } | null>
  crearVersion(id: string, nombre: string): Promise<{ ref: string; archivos: ArchivoDeVersion[] }>
  subir(ref: string, nombre: string, contenido: string | Buffer): Promise<ArchivoDeVersion>
  renombrar(ref: string, archivo: ArchivoDeVersion, nombre: string): Promise<void>
  borrarArchivo(ref: string, archivo: ArchivoDeVersion): Promise<void>
  /** Borra la versión y su etiqueta. */
  borrarVersion(id: string): Promise<void>
}

/** El APK (o el instalador) que se sube: dónde está, con qué nombre y su archivo de datos ya escrito. */
export interface ApkParaSubir {
  ruta: string
  archivo: string
  bytes: number
  datos: string
}
/** El instalador de escritorio que se sube, con su `latest.yml` ya escrito. */
export type InstaladorParaSubir = ApkParaSubir

/** Crea el repo de instaladores si no está. Devuelve si lo creó. */
export async function prepararRepo(api: ApiDeInstaladores): Promise<boolean> {
  if (await api.existeRepo()) return false
  await api.crearRepo()
  return true
}

/**
 * Sube el último APK de una app (`diseno-tecnico.md` › Subir una versión): crea su versión si falta, sube el APK si no
 * está (o está con otro tamaño), cambia `android.json` por el nuevo con el hueco más corto posible y borra los APK
 * viejos. Retoma lo que quedó a medias de una vez anterior (un `android.json.nuevo` colgado se borra primero).
 */
export const subirApk = (api: ApiDeInstaladores, id: string, nombre: string, apk: ApkParaSubir) =>
  subirConDatos(api, id, nombre, apk, 'android.json')

/** Sube el último instalador de escritorio de una app con su `latest.yml`, igual que un APK; el APK, si está, queda. */
export const subirInstalador = (
  api: ApiDeInstaladores,
  id: string,
  nombre: string,
  instalador: InstaladorParaSubir,
) => subirConDatos(api, id, nombre, instalador, 'latest.yml')

async function subirConDatos(
  api: ApiDeInstaladores,
  id: string,
  nombre: string,
  apk: ApkParaSubir,
  DATOS: 'android.json' | 'latest.yml',
): Promise<void> {
  const v = (await api.version(id)) ?? (await api.crearVersion(id, nombre))
  const plan = planDeSubida(
    v.archivos.map((a) => ({ nombre: a.nombre, bytes: a.bytes })),
    { nombre: apk.archivo, bytes: apk.bytes },
    DATOS,
  )
  const buscar = (n: string) => v.archivos.find((a) => a.nombre === n)
  const colgado = buscar(`${DATOS}.nuevo`)
  if (colgado) await api.borrarArchivo(v.ref, colgado)
  if (plan.reemplazarAntes) {
    const viejo = buscar(apk.archivo)
    if (viejo) await api.borrarArchivo(v.ref, viejo)
  }
  if (plan.subir) await api.subir(v.ref, apk.archivo, await readFile(apk.ruta))
  const nuevo = await api.subir(v.ref, `${DATOS}.nuevo`, apk.datos)
  const viejo = buscar(DATOS)
  if (viejo) await api.borrarArchivo(v.ref, viejo)
  await api.renombrar(v.ref, nuevo, DATOS)
  for (const n of plan.borrarDespues) {
    const a = buscar(n)
    if (a) await api.borrarArchivo(v.ref, a)
  }
}

/** Volver a privada: borra la versión de la app y su etiqueta. Si no estaba, no hace nada. */
export async function borrarDeInstaladores(api: ApiDeInstaladores, id: string): Promise<void> {
  if (await api.version(id)) await api.borrarVersion(id)
}

// ---------- La API de GitHub de verdad ----------

const API = 'https://api.github.com'
const SUBIDAS = 'https://uploads.github.com'
/** Subir un APK grande puede tardar. */
const ESPERA_SUBIDA_MS = 30 * 60_000

interface AssetGithub {
  id?: unknown
  name?: unknown
  size?: unknown
}

const archivosDe = (assets: unknown): ArchivoDeVersion[] =>
  (Array.isArray(assets) ? (assets as AssetGithub[]) : []).flatMap((a) =>
    typeof a.id === 'number' && typeof a.name === 'string' && typeof a.size === 'number'
      ? [{ id: String(a.id), nombre: a.name, bytes: a.size }]
      : [],
  )

/**
 * La API de GitHub con la sesión de git (la pide una vez y la recuerda mientras dura la operación). `con`: las pruebas
 * ponen un GitHub de mentira y su sesión.
 */
export function apiDeGithub(
  repo: string,
  con: { pedir: Pedir; sesion: () => Promise<Credencial> } = { pedir: fetch, sesion: credencial },
): ApiDeInstaladores {
  if (!REPO_GITHUB.test(repo)) throw new Error('el repo de instaladores no es un repo de GitHub')
  const [dueno = '', nombre = ''] = repo.split('/')
  let sesion: Promise<Credencial> | null = null
  const llave = () => {
    sesion ??= con.sesion().catch((e: unknown) => {
      sesion = null
      throw e
    })
    return sesion
  }
  const pedir = async (
    metodo: string,
    url: string,
    cuerpo?: unknown,
    o: { binario?: Buffer | string; espera?: number } = {},
  ): Promise<Response> => {
    const c = await llave()
    let r: Response
    try {
      r = await con.pedir(url, {
        method: metodo,
        headers: {
          Authorization: `Bearer ${c.clave}`,
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
          'User-Agent': 'Iridium (Tienda)',
          ...(o.binario !== undefined
            ? { 'Content-Type': 'application/octet-stream' }
            : cuerpo !== undefined
              ? { 'Content-Type': 'application/json' }
              : {}),
        },
        body:
          o.binario !== undefined
            ? new Uint8Array(Buffer.isBuffer(o.binario) ? o.binario : Buffer.from(o.binario, 'utf8'))
            : cuerpo !== undefined
              ? JSON.stringify(cuerpo)
              : null,
        signal: AbortSignal.timeout(o.espera ?? 30_000),
      })
    } catch {
      throw new ErrorGithub('No se pudo conectar con GitHub. ¿Hay internet?')
    }
    if (r.status === 401) {
      if (con.sesion === credencial) await recordar(c, false)
      sesion = null
      throw new ErrorGithub(
        'GitHub no aceptó la sesión guardada. Prueba de nuevo: se abre la ventana para iniciarla.',
      )
    }
    return r
  }
  const bien = async (r: Response, que: string): Promise<Response> => {
    if (r.ok) return r
    await r.body?.cancel().catch(() => undefined)
    if (r.status === 403) throw new ErrorGithub(`La sesión de GitHub no tiene permiso para ${que}.`)
    throw new ErrorGithub(`GitHub respondió con un error (${r.status}) al ${que}.`)
  }
  const etiqueta = (id: string) => encodeURIComponent(id)
  return {
    repo,
    async existeRepo() {
      const r = await pedir('GET', `${API}/repos/${repo}`)
      await r.body?.cancel().catch(() => undefined)
      if (r.status === 404) return false
      await bien(r, 'mirar el repo de instaladores')
      return true
    },
    async crearRepo() {
      const r = await pedir('POST', `${API}/user/repos`, {
        name: nombre,
        private: false,
        auto_init: false,
        description: 'Los instaladores de la Tienda de Iridium',
      })
      // 422: ya existe (se creó antes y no llegó a tener su LEEME): se sigue con ese.
      if (r.status !== 422) await bien(r, 'crear el repo de instaladores')
      else await r.body?.cancel().catch(() => undefined)
      const leeme = await pedir('PUT', `${API}/repos/${dueno}/${nombre}/contents/LEEME.md`, {
        message: 'Los instaladores de la Tienda de Iridium',
        content: Buffer.from(LEEME_INSTALADORES, 'utf8').toString('base64'),
      })
      // 422: el LEEME ya está.
      if (leeme.status !== 422) await bien(leeme, 'escribir el LEEME del repo de instaladores')
      else await leeme.body?.cancel().catch(() => undefined)
    },
    async version(id) {
      const r = await pedir('GET', `${API}/repos/${repo}/releases/tags/${etiqueta(id)}`)
      if (r.status === 404) {
        await r.body?.cancel().catch(() => undefined)
        return null
      }
      const d = (await (await bien(r, 'leer la versión de la app')).json()) as {
        id?: unknown
        assets?: unknown
      }
      if (typeof d.id !== 'number') throw new ErrorGithub('GitHub no dijo cuál es la versión de la app.')
      return { ref: String(d.id), archivos: archivosDe(d.assets) }
    },
    async ultima() {
      const r = await pedir('GET', `${API}/repos/${repo}/releases/latest`)
      if (r.status === 404) {
        await r.body?.cancel().catch(() => undefined)
        return null
      }
      const d = (await (await bien(r, 'leer la última versión')).json()) as { id?: unknown; assets?: unknown }
      if (typeof d.id !== 'number') throw new ErrorGithub('GitHub no dijo cuál es la última versión.')
      return { ref: String(d.id), archivos: archivosDe(d.assets) }
    },
    async crearVersion(id, titulo) {
      const r = await pedir('POST', `${API}/repos/${repo}/releases`, {
        tag_name: id,
        name: titulo,
        body: `${titulo}, en la Tienda de Iridium.`,
        make_latest: 'false',
      })
      const d = (await (await bien(r, 'crear la versión de la app')).json()) as { id?: unknown }
      if (typeof d.id !== 'number') throw new ErrorGithub('GitHub creó la versión pero no dijo cuál es.')
      return { ref: String(d.id), archivos: [] }
    },
    async subir(ref, archivo, contenido) {
      const r = await pedir(
        'POST',
        `${SUBIDAS}/repos/${repo}/releases/${ref}/assets?name=${encodeURIComponent(archivo)}`,
        undefined,
        { binario: contenido, espera: ESPERA_SUBIDA_MS },
      )
      const d = (await (await bien(r, `subir ${archivo}`)).json()) as AssetGithub
      const [a] = archivosDe([d])
      if (!a) throw new ErrorGithub(`GitHub recibió ${archivo} pero no dijo cuál es.`)
      return a
    },
    async renombrar(_ref, a, nuevo) {
      const r = await pedir('PATCH', `${API}/repos/${repo}/releases/assets/${a.id}`, { name: nuevo })
      await bien(r, `cambiarle el nombre a ${a.nombre}`)
      await r.body?.cancel().catch(() => undefined)
    },
    async borrarArchivo(_ref, a) {
      const r = await pedir('DELETE', `${API}/repos/${repo}/releases/assets/${a.id}`)
      await r.body?.cancel().catch(() => undefined)
      if (r.status !== 404) await bien(r, `borrar ${a.nombre}`)
    },
    async borrarVersion(id) {
      const v = await this.version(id)
      if (v) {
        const r = await pedir('DELETE', `${API}/repos/${repo}/releases/${v.ref}`)
        await r.body?.cancel().catch(() => undefined)
        if (r.status !== 404) await bien(r, 'borrar la versión de la app')
      }
      const t = await pedir('DELETE', `${API}/repos/${repo}/git/refs/tags/${etiqueta(id)}`)
      await t.body?.cancel().catch(() => undefined)
      if (t.status !== 404 && t.status !== 422) await bien(t, 'borrar la etiqueta de la app')
    },
  }
}

// ---------- En una carpeta (las pruebas y la Tienda de muestra) ----------

/**
 * El repo de instaladores en una carpeta: `<carpeta>/<dueño>/<repo>/` con una carpeta por app y sus archivos adentro,
 * que es lo que lee `pedirDeMuestra` en `releases/download/<id>/<archivo>`. `fallarEn` hace fallar una llamada (para
 * probar lo que queda a medias).
 */
export function apiEnCarpeta(
  carpeta: string,
  repo: string,
  fallarEn?: { llamada: keyof ApiDeInstaladores; nombre?: string },
): ApiDeInstaladores & { llamadas: string[] } {
  const base = join(carpeta, ...repo.split('/'))
  const llamadas: string[] = []
  const anotar = (llamada: keyof ApiDeInstaladores, nombre = '') => {
    llamadas.push(nombre ? `${llamada} ${nombre}` : llamada)
    if (fallarEn && fallarEn.llamada === llamada && (!fallarEn.nombre || fallarEn.nombre === nombre))
      throw new Error(`falla de prueba en ${llamada}`)
  }
  const leer = async (id: string) => {
    const dir = join(base, id)
    try {
      const nombres = await readdir(dir)
      const archivos: ArchivoDeVersion[] = []
      for (const n of nombres) archivos.push({ id: n, nombre: n, bytes: (await stat(join(dir, n))).size })
      return { ref: id, archivos }
    } catch {
      return null
    }
  }
  return {
    repo,
    llamadas,
    async existeRepo() {
      anotar('existeRepo')
      try {
        return (await stat(join(base, 'LEEME.md'))).isFile()
      } catch {
        return false
      }
    },
    async crearRepo() {
      anotar('crearRepo')
      await mkdir(base, { recursive: true })
      await writeFile(join(base, 'LEEME.md'), LEEME_INSTALADORES)
    },
    async version(id) {
      anotar('version', id)
      return leer(id)
    },
    async ultima() {
      anotar('ultima')
      return leer('ultima')
    },
    async crearVersion(id) {
      anotar('crearVersion', id)
      await mkdir(join(base, id), { recursive: true })
      return { ref: id, archivos: [] }
    },
    async subir(ref, nombre, contenido) {
      anotar('subir', nombre)
      const bytes = Buffer.isBuffer(contenido) ? contenido : Buffer.from(contenido, 'utf8')
      await writeFile(join(base, ref, nombre), bytes)
      return { id: nombre, nombre, bytes: bytes.length }
    },
    async renombrar(ref, a, nuevo) {
      anotar('renombrar', nuevo)
      await rename(join(base, ref, a.nombre), join(base, ref, nuevo))
    },
    async borrarArchivo(ref, a) {
      anotar('borrarArchivo', a.nombre)
      await rm(join(base, ref, a.nombre), { force: true })
    },
    async borrarVersion(id) {
      anotar('borrarVersion', id)
      await rm(join(base, id), { recursive: true, force: true })
    },
  }
}
