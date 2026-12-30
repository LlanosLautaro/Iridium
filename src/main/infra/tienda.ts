// La Tienda (T-182, D-295): leer el catálogo. Baja el índice de `raw.githubusercontent.com` con su `ETag` y lo recuerda
// para mostrarlo sin internet; baja el `latest.yml` de cada app de `github.com/<versiones>/releases/latest/download/`
// y los íconos y las capturas a los datos de Iridium (la ventana los muestra desde ahí, sin cargar nada de internet).
// Sin sesión, sin la API de GitHub y sin cookies; cada redirección se sigue a mano y se revisa
// (`modulos/tienda/diseno-tecnico.md` › Ver la Tienda y Seguridad).
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, open, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import {
  type AndroidPublicado,
  type AppDelCatalogo,
  direccionEnCatalogo,
  direccionEnInstaladores,
  direccionLatest,
  type FichaTienda,
  interpretarFicha,
  interpretarIndice,
  LARGO_ANDROID_JSON,
  LARGO_CAPTURA,
  LARGO_ICONO,
  LARGO_INDICE,
  LARGO_INSTALADOR,
  LARGO_LATEST,
  leerAndroidJson,
  leerLatestYml,
  marcaDeInternet,
  seAceptaParaBajar,
  type VersionPublicada,
} from '../core/tienda'
import { escribirAtomico, leerDatos } from './escritura'

/** El `fetch` que usa (las pruebas pasan otro). */
export type Pedir = (url: string, opciones: RequestInit) => Promise<Response>

export const TIEMPO_MAXIMO_MS = 8000
/** Bajando el instalador: si pasa este tiempo sin que llegue nada, se corta (el total puede tardar lo que haga falta). */
export const SIN_NOVEDAD_MS = 30_000
const REDIRECCIONES = 5
const AGENTE = 'Iridium (Tienda)'

/** Lo que muestra la Tienda: las apps, de dónde salieron y cuándo se vieron. */
export interface CatalogoVisto {
  apps: AppDelCatalogo[]
  /** `internet`: recién bajado (o confirmado con 304); `recordado`: lo último visto, porque no se pudo bajar. */
  origen: 'internet' | 'recordado'
  /** Cuándo se bajó por última vez (ISO). */
  vistoEl: string
  /** Por qué no se pudo bajar, si es lo recordado. */
  motivo?: string
  /** Las apps rotas que se saltaron (se registra; las demás se ven). */
  saltadas: number
}

interface Recordado {
  version: 1
  etag: string | null
  vistoEl: string
  texto: string
  /** Cuándo se vio cambiar el índice por última vez: las imágenes bajadas antes se piden de nuevo. */
  cambioEl?: string
}

function interpretarRecordado(texto: string): Recordado {
  const o = JSON.parse(texto) as Partial<Recordado>
  if (o.version !== 1 || typeof o.texto !== 'string' || typeof o.vistoEl !== 'string')
    throw new Error('el catálogo recordado está roto')
  interpretarIndice(o.texto)
  return {
    version: 1,
    etag: typeof o.etag === 'string' ? o.etag : null,
    vistoEl: o.vistoEl,
    texto: o.texto,
    ...(typeof o.cambioEl === 'string' && !Number.isNaN(Date.parse(o.cambioEl))
      ? { cambioEl: o.cambioEl }
      : {}),
  }
}

/** Pide la dirección siguiendo las redirecciones a mano, cada una revisada. Devuelve también los 304. */
export async function pedir(
  url: string,
  para: 'catalogo' | 'versiones',
  pedirCon: Pedir,
  encabezados: Record<string, string> = {},
  senal: AbortSignal = AbortSignal.timeout(TIEMPO_MAXIMO_MS),
): Promise<Response> {
  let actual = url
  for (let i = 0; i <= REDIRECCIONES; i++) {
    if (!seAceptaParaBajar(actual, para)) throw new Error('la Tienda no baja de esa dirección')
    const respuesta = await pedirCon(actual, {
      redirect: 'manual',
      credentials: 'omit',
      signal: senal,
      headers: { 'User-Agent': AGENTE, ...encabezados },
    })
    const destino = respuesta.headers.get('location')
    if (respuesta.status >= 300 && respuesta.status < 400 && respuesta.status !== 304 && destino) {
      await respuesta.body?.cancel().catch(() => undefined)
      actual = new URL(destino, actual).href
      continue
    }
    if (respuesta.status === 304) return respuesta
    if (!respuesta.ok) {
      await respuesta.body?.cancel().catch(() => undefined)
      throw new Error(`GitHub respondió ${respuesta.status}`)
    }
    return respuesta
  }
  throw new Error('demasiadas redirecciones')
}

/** El cuerpo entero si no pasa de `largo`; si pasa, error (no se usa a medias). */
export async function leerEntero(respuesta: Response, largo: number): Promise<Buffer> {
  const dice = Number(respuesta.headers.get('content-length') ?? '')
  if (Number.isFinite(dice) && dice > largo) {
    await respuesta.body?.cancel().catch(() => undefined)
    throw new Error('pesa demasiado')
  }
  const lector = respuesta.body?.getReader()
  if (!lector) return Buffer.alloc(0)
  const partes: Uint8Array[] = []
  let total = 0
  for (;;) {
    const { done, value } = await lector.read()
    if (done) return Buffer.concat(partes)
    total += value.length
    if (total > largo) {
      await lector.cancel().catch(() => undefined)
      throw new Error('pesa demasiado')
    }
    partes.push(value)
  }
}

/** Lo que dice el error, en corto, para el usuario y el registro. */
export function motivoDe(e: unknown): string {
  const nombre = (e as { name?: string })?.name
  if (nombre === 'TimeoutError' || nombre === 'AbortError') return 'GitHub no respondió a tiempo'
  const m = e instanceof Error ? e.message : String(e)
  return /fetch failed|ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ECONNRESET|network/i.test(m) ? 'sin internet' : m
}

/**
 * GitHub sigue dando la copia vieja de un archivo unos 5 minutos después de cambiarlo: una imagen bajada en ese rato
 * no se da por buena.
 */
const COPIA_VIEJA_MS = 10 * 60_000

export class LectorTienda {
  private readonly archivoRecordado: string
  private readonly carpetaImagenes: string

  constructor(
    /** `tienda/` en los datos de Iridium. */
    private readonly carpeta: string,
    /** `dueño/repo` del catálogo. */
    private readonly repo: string,
    private readonly pedirCon: Pedir = fetch,
    private readonly ahora: () => Date = () => new Date(),
  ) {
    this.archivoRecordado = join(carpeta, 'catalogo.json')
    this.carpetaImagenes = join(carpeta, 'imagenes')
  }

  /**
   * El catálogo: lo baja preguntando con el `ETag` de lo recordado (304, lo recordado sigue valiendo) y lo recuerda.
   * Sin internet o con error, lo recordado con el motivo; sin recordado, error «No se pudo ver la Tienda: …».
   */
  async catalogo(): Promise<CatalogoVisto> {
    const recordado = await leerDatos(this.archivoRecordado, interpretarRecordado)
    try {
      const respuesta = await pedir(
        direccionEnCatalogo(this.repo, 'catalogo.json'),
        'catalogo',
        this.pedirCon,
        recordado?.etag ? { 'If-None-Match': recordado.etag } : {},
      )
      const vistoEl = this.ahora().toISOString()
      if (respuesta.status === 304 && recordado) {
        await this.recordar({ ...recordado, vistoEl, cambioEl: recordado.cambioEl ?? vistoEl })
        return { ...interpretarIndice(recordado.texto), origen: 'internet', vistoEl }
      }
      if (respuesta.status === 304) throw new Error('GitHub respondió 304 sin nada recordado')
      const texto = (await leerEntero(respuesta, LARGO_INDICE)).toString('utf8')
      const indice = interpretarIndice(texto)
      const cambioEl = recordado?.texto === texto ? (recordado.cambioEl ?? vistoEl) : vistoEl
      await this.recordar({ version: 1, etag: respuesta.headers.get('etag'), vistoEl, texto, cambioEl })
      await this.limpiarImagenes(indice.apps.map((a) => (a.tipo === 'app' ? a.app.id : a.id)))
      return { ...indice, origen: 'internet', vistoEl }
    } catch (e) {
      const motivo = motivoDe(e)
      // Sin `catalogo.json`, el catálogo todavía no existe (se crea al publicar la primera app): la Tienda está vacía.
      if (motivo === 'GitHub respondió 404') {
        const vistoEl = this.ahora().toISOString()
        const texto = JSON.stringify({ version: 1, actualizado: '', apps: [] })
        await this.recordar({ version: 1, etag: null, vistoEl, texto })
        await this.limpiarImagenes([])
        return { ...interpretarIndice(texto), origen: 'internet', vistoEl }
      }
      if (!recordado) throw new Error(`No se pudo ver la Tienda: ${motivo}`)
      return {
        ...interpretarIndice(recordado.texto),
        origen: 'recordado',
        vistoEl: recordado.vistoEl,
        motivo,
      }
    }
  }

  /** Si el catálogo existe (tiene `catalogo.json`): false si GitHub dice que no; null si no se pudo saber. */
  async existeCatalogo(): Promise<boolean | null> {
    try {
      const r = await pedir(direccionEnCatalogo(this.repo, 'catalogo.json'), 'catalogo', this.pedirCon)
      await r.body?.cancel().catch(() => undefined)
      return true
    } catch (e) {
      return motivoDe(e) === 'GitHub respondió 404' ? false : null
    }
  }

  /** Borra las imágenes bajadas de una app (después de ponerla al día, para que se vean las nuevas). */
  async olvidarImagenes(id: string): Promise<void> {
    if (!/^[a-z0-9-]{1,40}$/.test(id)) return
    await rm(join(this.carpetaImagenes, id), { recursive: true, force: true }).catch(() => undefined)
  }

  private async recordar(r: Recordado): Promise<void> {
    await mkdir(this.carpeta, { recursive: true })
    await escribirAtomico(this.archivoRecordado, JSON.stringify(r))
  }

  /** La ficha entera de una app (con sus capturas), de `apps/<id>/ficha.json`. */
  async ficha(id: string): Promise<FichaTienda> {
    const respuesta = await pedir(
      direccionEnCatalogo(this.repo, 'apps', id, 'ficha.json'),
      'catalogo',
      this.pedirCon,
    )
    const f = interpretarFicha((await leerEntero(respuesta, 64 * 1024)).toString('utf8'))
    if (!f || f.id !== id) throw new Error('la ficha de esa app está rota')
    return f
  }

  /** La última versión que ofrece una app, de su `latest.yml`. */
  async version(versiones: string): Promise<VersionPublicada> {
    const respuesta = await pedir(direccionLatest(versiones), 'versiones', this.pedirCon)
    const v = leerLatestYml((await leerEntero(respuesta, LARGO_LATEST)).toString('utf8'))
    if (!v) throw new Error('la app no dice bien cuál es su última versión')
    return v
  }

  /** El último instalador de escritorio de una app pública, de su `latest.yml` en el repo de instaladores (D-338). */
  async versionEnInstaladores(instaladores: string, id: string): Promise<VersionPublicada> {
    const respuesta = await pedir(
      direccionEnInstaladores(instaladores, id, 'latest.yml'),
      'versiones',
      this.pedirCon,
    )
    const v = leerLatestYml((await leerEntero(respuesta, LARGO_LATEST)).toString('utf8'))
    if (!v) throw new Error('la app no dice bien cuál es su última versión')
    return v
  }

  /** El último APK que ofrece una app pública, de su `android.json` en el repo de instaladores (D-338). */
  async android(instaladores: string, id: string): Promise<AndroidPublicado> {
    const respuesta = await pedir(
      direccionEnInstaladores(instaladores, id, 'android.json'),
      'versiones',
      this.pedirCon,
    )
    const a = leerAndroidJson((await leerEntero(respuesta, LARGO_ANDROID_JSON)).toString('utf8'))
    if (!a) throw new Error('la app no dice bien cuál es su último APK')
    return a
  }

  /**
   * Baja el instalador de la versión `v` a `destino` y devuelve su SHA-512 (en base64, como `latest.yml`), calculado
   * mientras baja. Corta si pasa del tamaño que dice `latest.yml` (o de 1 GB sin él), si pasan 30 s sin que llegue
   * nada o si se cancela con `senal`; en esos casos borra lo bajado. `alAvanzar` recibe los bytes bajados.
   */
  async bajarInstalador(
    /** De dónde: `direccionInstalador` (versión 1 de la ficha) o `direccionEnInstaladores` (versión 2). */
    url: string,
    v: VersionPublicada,
    destino: string,
    alAvanzar: (bajado: number) => void,
    senal: AbortSignal,
    /** La huella que se calcula: SHA-512 en base64 (`latest.yml`) o SHA-256 en hex (`android.json`, un APK). */
    huellaComo: 'sha512' | 'sha256' = 'sha512',
  ): Promise<string> {
    const tope = v.tamano ?? LARGO_INSTALADOR
    const quieto = new AbortController()
    let reloj: NodeJS.Timeout | undefined
    const esperar = () => {
      clearTimeout(reloj)
      reloj = setTimeout(
        () => quieto.abort(new DOMException('GitHub no respondió a tiempo', 'TimeoutError')),
        SIN_NOVEDAD_MS,
      )
    }
    esperar()
    const corte = AbortSignal.any([senal, quieto.signal])
    const archivo = await open(destino, 'w')
    let bien = false
    let soltar = () => {}
    try {
      const respuesta = await pedir(url, 'versiones', this.pedirCon, {}, corte)
      const dice = Number(respuesta.headers.get('content-length') ?? '')
      if (Number.isFinite(dice) && dice > tope)
        throw new Error('el instalador pesa más de lo que dice su versión')
      const lector = respuesta.body?.getReader()
      if (!lector) throw new Error('GitHub no mandó el instalador')
      // Cancelar o la conexión quieta cortan también una lectura que espera (no todos los cuerpos miran la señal).
      const cortar = () => void lector.cancel().catch(() => undefined)
      corte.addEventListener('abort', cortar, { once: true })
      soltar = () => corte.removeEventListener('abort', cortar)
      const huella = createHash(huellaComo)
      let bajado = 0
      for (;;) {
        const { done, value } = await lector.read()
        corte.throwIfAborted()
        if (done) break
        esperar()
        bajado += value.length
        if (bajado > tope) {
          await lector.cancel().catch(() => undefined)
          throw new Error('el instalador pesa más de lo que dice su versión')
        }
        huella.update(value)
        await archivo.write(value)
        alAvanzar(bajado)
      }
      bien = true
      return huella.digest(huellaComo === 'sha512' ? 'base64' : 'hex')
    } finally {
      soltar()
      clearTimeout(reloj)
      await archivo.close().catch(() => undefined)
      if (!bien) await rm(destino, { force: true }).catch(() => undefined)
    }
  }

  /**
   * Un ícono o una captura de una app, bajado a `imagenes/<id>/`; devuelve dónde quedó. Se vuelve a pedir si el
   * catálogo cambió después de bajarlo (su dueño pudo cambiar la imagen, que conserva el nombre); si no se puede, vale
   * la de antes. El nombre del archivo lo valida el esquema de la ficha (`icono.png`, `captura-1.png`…); acá se vuelve a revisar.
   */
  async imagen(id: string, archivo: string): Promise<string> {
    if (!/^(?:icono\.(?:png|svg)|captura-[1-6]\.png)$/.test(archivo))
      throw new Error('esa imagen no es de la ficha')
    const url = direccionEnCatalogo(this.repo, 'apps', id, archivo)
    const destino = join(this.carpetaImagenes, id, archivo)
    const guardada = await stat(destino).catch(() => null)
    const hay = !!guardada && guardada.size > 0
    if (hay) {
      const recordado = await leerDatos(this.archivoRecordado, interpretarRecordado)
      const cambio = recordado?.cambioEl ? Date.parse(recordado.cambioEl) : 0
      if (guardada.mtimeMs >= cambio + COPIA_VIEJA_MS) return destino
    }
    try {
      return await this.bajarImagen(url, id, archivo, destino)
    } catch (e) {
      if (hay) return destino
      throw e
    }
  }

  private async bajarImagen(url: string, id: string, archivo: string, destino: string): Promise<string> {
    const respuesta = await pedir(url, 'catalogo', this.pedirCon)
    const bytes = await leerEntero(respuesta, archivo.startsWith('icono') ? LARGO_ICONO : LARGO_CAPTURA)
    if (!esLaImagen(bytes, archivo)) throw new Error('esa imagen no es lo que dice ser')
    await mkdir(join(this.carpetaImagenes, id), { recursive: true })
    await escribirAtomico(destino, bytes)
    return destino
  }

  /** Borra las imágenes de las apps que ya no están en el índice. */
  async limpiarImagenes(ids: string[]): Promise<void> {
    const quedan = new Set(ids)
    let carpetas: string[] = []
    try {
      carpetas = await readdir(this.carpetaImagenes)
    } catch {
      return
    }
    for (const c of carpetas)
      if (!quedan.has(c))
        await rm(join(this.carpetaImagenes, c), { recursive: true, force: true }).catch(() => {})
  }
}

/** Un PNG empieza con su firma; un SVG es texto con `<svg`. Lo demás no se guarda. */
function esLaImagen(bytes: Buffer, archivo: string): boolean {
  if (archivo.endsWith('.png'))
    return bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  return /<svg[\s>]/i.test(bytes.subarray(0, 4096).toString('utf8'))
}

/**
 * Le pone la marca de internet al instalador bajado (D-312): el flujo `Zone.Identifier` con la dirección de donde
 * salió, como hace el navegador. Así Windows lo revisa con SmartScreen y el antivirus antes de correrlo.
 */
export async function marcarDeInternet(ruta: string, url: string): Promise<void> {
  await writeFile(`${ruta}:Zone.Identifier`, marcaDeInternet(url), 'utf8')
}

/**
 * Corre el instalador como un doble clic (con `Start-Process`, que pasa por el Shell de Windows: sin eso, SmartScreen
 * no mira la marca de internet) y espera a que termine. Error si Windows no lo dejó arrancar o si lo cancelaste en
 * el cartel. Lo que hizo se mira después: si quedó el `.exe` de la app.
 */
export function correrInstalador(ruta: string): Promise<void> {
  const powershell = join(
    process.env.SystemRoot ?? 'C:\\Windows',
    'System32',
    'WindowsPowerShell',
    'v1.0',
    'powershell.exe',
  )
  return new Promise((resolver, fallar) => {
    execFile(
      powershell,
      [
        '-NoProfile',
        '-NonInteractive',
        '-ExecutionPolicy',
        'Bypass',
        '-Command',
        '$p = Start-Process -FilePath $env:IRIDIUM_INSTALADOR -PassThru -ErrorAction Stop; $p.WaitForExit()',
      ],
      {
        env: { ...process.env, IRIDIUM_INSTALADOR: ruta },
        windowsHide: true,
        timeout: 30 * 60_000,
      },
      (e) => (e ? fallar(new Error('Windows no dejó correr el instalador')) : resolver()),
    )
  })
}

/**
 * La versión de cada app instalada, de su `.exe` (el `ProductVersion` que escribe electron-builder con la versión de la
 * app): una sola llamada a PowerShell para todas, sin ventana. La que no está o no la dice, no va en el resultado.
 */
export function versionesDeLosExe(exes: readonly string[]): Promise<Map<string, string>> {
  if (!exes.length) return Promise.resolve(new Map())
  const powershell = join(
    process.env.SystemRoot ?? 'C:\\Windows',
    'System32',
    'WindowsPowerShell',
    'v1.0',
    'powershell.exe',
  )
  return new Promise((resolver) => {
    execFile(
      powershell,
      [
        '-NoProfile',
        '-NonInteractive',
        '-ExecutionPolicy',
        'Bypass',
        '-Command',
        '[Console]::OutputEncoding = [Text.Encoding]::UTF8; $env:IRIDIUM_EXES -split "`n" | ForEach-Object { if ($_ -and (Test-Path -LiteralPath $_)) { $v = (Get-Item -LiteralPath $_).VersionInfo.ProductVersion; if ($v) { "$_`t$v" } } }',
      ],
      { env: { ...process.env, IRIDIUM_EXES: exes.join('\n') }, windowsHide: true, timeout: 20_000 },
      (e, salida) => {
        const r = new Map<string, string>()
        if (!e)
          for (const linea of String(salida).split(/\r?\n/)) {
            const [exe, v] = linea.split('\t')
            if (exe && v && exes.includes(exe)) r.set(exe, v.trim())
          }
        resolver(r)
      },
    )
  })
}

/**
 * Si la app de ese `.exe` está abierta: Windows tiene su `.exe` trabado y no deja abrirlo para escribir (como lo mira la
 * receta `actualizacion-en-esta-pc.md`). Si no está, no está abierta.
 */
export async function estaAbierta(exe: string): Promise<boolean> {
  try {
    await (await open(exe, 'r+')).close()
    return false
  } catch (e) {
    return (e as { code?: string }).code === 'EBUSY'
  }
}
