// Publicar y Sacar de la Tienda (T-182, D-295 › Publicar en la tienda y Sacar de la tienda, D-312; `modulos/tienda/ux.md`
// › En la tienda y La vista previa de Publicar): los casos de uso detrás de Ajustes › Este proyecto › En la tienda.
// Qué muestra el bloque, la vista previa (lo editado queda guardado en esta PC para la próxima vez), el repaso de
// privacidad por partes (la ficha, lo que se sube y las capturas), Hacer pública (solo si nada frena, comprobado de
// nuevo acá: la ventana no decide) y Volver a privada. Desde D-338 lo que se sube es lo que ya armó esta PC: el
// instalador de su carpeta de versiones y el APK de `.iridium/apk/`, al repo de instaladores. Nada sale sin el botón del usuario (Won't de la definición).
import { createHash, randomBytes } from 'node:crypto'
import { createReadStream, existsSync } from 'node:fs'
import { mkdir, readdir, readFile, rm, stat } from 'node:fs/promises'
import { basename, extname, join } from 'node:path'
import { z } from 'zod'
import type {
  CapturaElegida,
  DatosFichaTienda,
  EnLaTienda,
  LineaDelRepaso,
  ParteDelRepaso,
  RepasandoTienda,
  ResultadoTienda,
  VistaPublicar,
} from '../../compartido/tienda'
import { MAX_CAPTURAS } from '../../compartido/tienda'
import { scriptQueEjecuta } from '../core/abrir'
import { leerMetadatos, rutaIconoSegura } from '../core/metadatos'
import {
  type Hallazgo,
  NOMBRE_DEL_TIPO,
  origenEnElApk,
  origenEnLaApp,
  type Privado,
  proyectosDistintivos,
  type Regla,
  reglasDeRepaso,
  repasar,
} from '../core/repaso'
import {
  type AppDelIndice,
  armarFichaV2,
  DatosDePublicar,
  escribirAndroidJson,
  escribirLatestYml,
  esDuenoDelCatalogo,
  esMayor,
  type Instalada,
  idDeNombre,
  instaladaDelBuilder,
  LARGO_CAPTURA,
  leerListaDeVersiones,
  paqueteDe,
  partesDeLasVersionesLocales,
  productNameDelBuilder,
  versionesDelBuilder,
} from '../core/tienda'
import { leerScripts, RUTA_SCRIPTS } from '../core/visor/scripts'
import type { ApkDeProyecto, LectorApks } from '../infra/apk-proyectos'
import { ChoqueEnElCatalogo, type ClonCatalogo, type RemotoCatalogo } from '../infra/catalogo-tienda'
import { escribirAtomico, leerDatos } from '../infra/escritura'
import type { Imagenes } from '../infra/fotos'
import {
  type ApiDeInstaladores,
  borrarDeInstaladores,
  prepararRepo,
  subirApk,
  subirInstalador,
} from '../infra/instaladores-tienda'
import type { RepasoDeInstalador } from '../infra/repaso-instalador'
import { type LectorTienda, motivoDe } from '../infra/tienda'

/** Lo que hace falta para publicar; las pruebas y la Tienda de muestra pasan lo suyo. */
export interface ParaPublicar {
  lector: LectorTienda
  /** `dueño/repo` del catálogo. */
  catalogo: string
  clon: ClonCatalogo
  remoto: RemotoCatalogo
  /** Las cuentas de GitHub con sesión en git, sin abrir ninguna ventana. */
  cuentas: () => Promise<string[]>
  /** `tienda/` en los datos de Iridium: ahí van los borradores de cada proyecto. */
  carpeta: string
  /** Dónde se baja el instalador para repasarlo (se borra al terminar). */
  temporal: string
  /** Lo privado de esta PC para un proyecto: lo que se busca (sin los proyectos) y los nombres de los otros. */
  privado: (proyecto: string) => { privado: Omit<Privado, 'proyectos'>; nombres: string[] }
  repasarInstalador: (instalador: string, proyecto: string) => Promise<RepasoDeInstalador>
  /** `%LOCALAPPDATA%`: ahí está la carpeta de versiones de cada app de escritorio que se arma en esta PC (D-338). */
  localAppData: string
  /** El último APK de cada proyecto (`.iridium/apk/`, D-333). */
  apks: LectorApks
  /** El repo de instaladores (D-338), donde van los instaladores y los APK de las apps públicas. */
  instaladores: ApiDeInstaladores
  repasarApk: (apk: string, proyecto: string) => Promise<RepasoDeInstalador>
  /** El texto de las capturas, repasado (solo avisa); sin OCR, `ocr: false` con el motivo. */
  repasarCapturas: (
    imagenes: string[],
    reglas: Regla[],
    nombre: (imagen: string) => string,
  ) => Promise<{ hallazgos: Hallazgo[]; ocr: boolean; motivo?: string }>
  imagenes: Imagenes
  ahora: () => Date
}

// ---------- La app del proyecto ----------

/** Lo que se sabe de la app de escritorio de un proyecto para publicarla. */
export interface AppDelProyecto {
  /** Lo que se ve de entrada: el `productName`, o el nombre de la carpeta. */
  nombre: string
  descripcion: string
  /** `dueño/repo` donde publica sus versiones; null si no publica en GitHub. */
  versiones: string | null
  instalada: Instalada | null
  /** El ícono de la ficha del proyecto, si tiene. */
  icono: string | null
}

async function texto(ruta: string): Promise<string | null> {
  try {
    return await readFile(ruta, 'utf8')
  } catch {
    return null
  }
}

/**
 * La app de escritorio del proyecto (`ejecutar · escritorio` en su `docs/scripts.md`) y su configuración de
 * electron-builder, en la raíz o en `app/`. Null si el proyecto no abre una app de escritorio.
 */
export async function leerAppDelProyecto(ruta: string): Promise<AppDelProyecto | null> {
  const scripts = await texto(join(ruta, ...RUTA_SCRIPTS.split('/')))
  if (scripts === null || scriptQueEjecuta(leerScripts(scripts))?.como !== 'escritorio') return null
  const ficha = await texto(join(ruta, '.proyecto.json'))
  const meta = ficha === null ? null : leerMetadatos(ficha)
  const otros = meta?.tipo === 'ok' ? meta.metadatos.otros : {}
  const nombreFicha = typeof otros.nombre === 'string' && otros.nombre.trim() ? otros.nombre.trim() : null
  const relIcono = meta?.tipo === 'ok' && meta.metadatos.icono ? rutaIconoSegura(meta.metadatos.icono) : null
  const icono = relIcono ? join(ruta, relIcono) : null
  const descripcion = (meta?.tipo === 'ok' ? meta.metadatos.descripcion : '').trim().slice(0, 300)
  for (const carpeta of [ruta, join(ruta, 'app')]) {
    const pkgTexto = await texto(join(carpeta, 'package.json'))
    if (pkgTexto === null) continue
    let pkg: { name?: unknown; productName?: unknown; build?: unknown }
    try {
      pkg = JSON.parse(pkgTexto) as typeof pkg
    } catch {
      continue
    }
    const yml =
      (await texto(join(carpeta, 'electron-builder.yml'))) ??
      (await texto(join(carpeta, 'electron-builder.yaml')))
    if (yml === null && pkg.build === undefined) continue
    const versiones =
      (yml !== null ? versionesDelBuilder(yml, 'yml') : null) ?? versionesDelBuilder(pkgTexto, 'json')
    const productName =
      (yml !== null ? productNameDelBuilder(yml) : null) ??
      (typeof pkg.productName === 'string' && pkg.productName.trim() ? pkg.productName.trim() : null)
    const name = typeof pkg.name === 'string' ? pkg.name : ''
    return {
      nombre: (productName ?? nombreFicha ?? basename(ruta)).slice(0, 60),
      descripcion,
      versiones,
      instalada: name ? instaladaDelBuilder(name, productName) : null,
      icono: icono && existsSync(icono) ? icono : null,
    }
  }
  return {
    nombre: (nombreFicha ?? basename(ruta)).slice(0, 60),
    descripcion,
    versiones: null,
    instalada: null,
    icono: icono && existsSync(icono) ? icono : null,
  }
}

/** Lo que se sabe de la app de Android de un proyecto para publicarla (D-338): su último APK en `.iridium/apk/`. */
export interface AndroidDelProyecto {
  nombre: string
  descripcion: string
  icono: string | null
  apk: ApkDeProyecto
}

/** El nombre, la descripción y el ícono de la ficha del proyecto (`.proyecto.json`), o la carpeta. */
async function datosDeLaFicha(
  ruta: string,
): Promise<{ nombre: string; descripcion: string; icono: string | null }> {
  const ficha = await texto(join(ruta, '.proyecto.json'))
  const meta = ficha === null ? null : leerMetadatos(ficha)
  const otros = meta?.tipo === 'ok' ? meta.metadatos.otros : {}
  const nombre =
    typeof otros.nombre === 'string' && otros.nombre.trim() ? otros.nombre.trim() : basename(ruta)
  const relIcono = meta?.tipo === 'ok' && meta.metadatos.icono ? rutaIconoSegura(meta.metadatos.icono) : null
  const icono = relIcono ? join(ruta, relIcono) : null
  return {
    nombre: nombre.slice(0, 60),
    descripcion: (meta?.tipo === 'ok' ? meta.metadatos.descripcion : '').trim().slice(0, 300),
    icono: icono && existsSync(icono) ? icono : null,
  }
}

/** La app de Android del proyecto, si dejó su APK en `.iridium/apk/` con un `apk.json` bueno. */
export async function leerAndroidDelProyecto(
  p: Pick<ParaPublicar, 'apks'>,
  ruta: string,
): Promise<AndroidDelProyecto | null> {
  const apk = await p.apks(ruta).catch(() => null)
  return apk ? { ...(await datosDeLaFicha(ruta)), apk } : null
}

/** La app de escritorio del proyecto que se arma en esta PC (la receta `actualizacion-en-esta-pc.md`, D-338). */
export interface EscritorioDelProyecto {
  instalada: Instalada
  version: string
  /** El instalador de esa versión, en la carpeta de versiones de esta PC. */
  ruta: string
  archivo: string
  bytes: number
  /** Para reconocer el mismo instalador repasado sin calcular su huella: el archivo, su tamaño y cuándo cambió. */
  marca: string
}

/** Lo que el proyecto puede hacer pública (D-338): su app de escritorio, la de Android o las dos, en una ficha. */
export interface AppsDelProyecto {
  nombre: string
  descripcion: string
  icono: string | null
  escritorio: EscritorioDelProyecto | null
  android: ApkDeProyecto | null
  /** Abre una app de escritorio que no se arma en esta PC con la receta (y no tiene app de Android). */
  sinVersiones: boolean
  /** Cómo se llama su programa, si se sabe (para el motivo de `sinVersiones`). */
  conPrograma: boolean
}

/** La versión lista en la carpeta de versiones de esta PC, con su instalador; null si no está. */
export async function versionEnEstaPC(
  localAppData: string,
  instalada: Instalada,
): Promise<EscritorioDelProyecto | null> {
  const carpeta = join(localAppData, ...partesDeLasVersionesLocales(instalada))
  const lista = await texto(join(carpeta, 'lista.json'))
  const l = lista === null ? null : leerListaDeVersiones(lista)
  if (!l) return null
  const ruta = join(carpeta, l.instalador)
  try {
    const s = await stat(ruta)
    if (!s.isFile()) return null
    return {
      instalada,
      version: l.version,
      ruta,
      archivo: l.instalador,
      bytes: s.size,
      marca: `${l.instalador}:${s.size}:${s.mtimeMs}`,
    }
  } catch {
    return null
  }
}

/** La app de escritorio (si se arma en esta PC) y la de Android del proyecto; null si no tiene ninguna. */
export async function leerAppsDelProyecto(
  p: Pick<ParaPublicar, 'apks' | 'localAppData'>,
  ruta: string,
): Promise<AppsDelProyecto | null> {
  const android = await leerAndroidDelProyecto(p, ruta)
  const app = await leerAppDelProyecto(ruta)
  if (!app && !android) return null
  const escritorio = app?.instalada ? await versionEnEstaPC(p.localAppData, app.instalada) : null
  const base = escritorio && app ? app : (android ?? app)
  if (!base) return null
  return {
    nombre: base.nombre,
    descripcion: base.descripcion,
    icono: base.icono ?? app?.icono ?? android?.icono ?? null,
    escritorio,
    android: android?.apk ?? null,
    sinVersiones: !escritorio && !android,
    conPrograma: !!app?.instalada,
  }
}

/**
 * El proyecto de esta PC de una app de la Tienda, para **Poner al día** desde su ficha (`ux.md` › Puntos de entrada):
 * el que arma su app de escritorio (por la carpeta donde se instala), el que deja su APK (por su id de Android) o, en
 * una ficha versión 1, el que publica sus versiones en ese repo. Null si ninguno.
 */
export async function proyectoDeLaApp(
  rutas: string[],
  de: { versiones: string | null; paquete: string | null; carpeta?: string | null },
  apks?: LectorApks,
): Promise<string | null> {
  for (const ruta of rutas) {
    if (de.paquete && apks) {
      const apk = await apks(ruta).catch(() => null)
      if (apk?.ficha.paquete === de.paquete) return ruta
    }
    if (de.versiones || de.carpeta) {
      const app = await leerAppDelProyecto(ruta).catch(() => null)
      if (de.versiones && app?.versiones && mismoRepo(app.versiones, de.versiones)) return ruta
      if (de.carpeta && app?.instalada && mismoRepo(app.instalada.carpeta, de.carpeta)) return ruta
    }
  }
  return null
}

/** Si quien usa Iridium es el dueño del catálogo: su cuenta, o null. */
export async function cuentaDuena(p: Pick<ParaPublicar, 'catalogo' | 'cuentas'>): Promise<string | null> {
  try {
    return esDuenoDelCatalogo(p.catalogo, await p.cuentas())
  } catch {
    return null
  }
}

function mismoRepo(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase()
}

/**
 * Lo recién publicado o sacado desde esta Iridium: `raw.githubusercontent.com` tarda hasta 5 minutos en mostrar el
 * catálogo nuevo, y mientras tanto el bloque diría lo de antes. Por la carpeta de la app de escritorio y por el id de
 * Android; null, sacada.
 */
const recientes = new Map<string, { app: AppDelIndice | null; hasta: number }>()
const RECIENTE_MS = 10 * 60_000

const claveAndroid = (paquete: string) => `android:${paquete}`
const claveEscritorio = (carpeta: string) => `escritorio:${carpeta.toLowerCase()}`

/** Las claves de lo reciente de una app del proyecto. */
const clavesDe = (apps: Pick<AppsDelProyecto, 'escritorio' | 'android'>) => [
  ...(apps.escritorio ? [claveEscritorio(apps.escritorio.instalada.carpeta)] : []),
  ...(apps.android ? [claveAndroid(apps.android.ficha.paquete)] : []),
]

/**
 * La app pública del catálogo que es la de este proyecto (D-338): la que se instala en la misma carpeta que su app de
 * escritorio o la que trae su id de Android. Solo las de la versión 2: lo de la 1 no se publica más desde acá.
 */
async function publicadaDe(
  lector: LectorTienda,
  apps: Pick<AppsDelProyecto, 'escritorio' | 'android'>,
): Promise<AppDelIndice | null> {
  for (const clave of clavesDe(apps)) {
    const reciente = recientes.get(clave)
    if (reciente && reciente.hasta > Date.now()) return reciente.app
  }
  const c = await lector.catalogo().catch(() => null)
  for (const a of c?.apps ?? []) {
    if (a.tipo !== 'app' || a.app.version !== 2) continue
    const carpeta = a.app.escritorio?.instalada.carpeta
    if (apps.escritorio && carpeta && mismoRepo(carpeta, apps.escritorio.instalada.carpeta)) return a.app
    if (apps.android && paqueteDe(a.app) === apps.android.ficha.paquete) return a.app
  }
  return null
}

/** La versión que se muestra: la de escritorio si la hay; si no, la de Android. */
const versionDe = (apps: Pick<AppsDelProyecto, 'escritorio' | 'android'>) =>
  apps.escritorio?.version ?? apps.android?.ficha.version ?? ''

/** El bloque «En la tienda» de Ajustes › Este proyecto: privada o pública (D-338). */
export async function enLaTienda(p: ParaPublicar, ruta: string): Promise<EnLaTienda> {
  const apps = await leerAppsDelProyecto(p, ruta)
  if (!apps || !(await cuentaDuena(p))) return { tipo: 'no' }
  if (apps.sinVersiones) return { tipo: 'sin-versiones', nombre: apps.nombre }
  const version = versionDe(apps)
  const ya = await publicadaDe(p.lector, apps)
  if (ya?.version !== 2) return { tipo: 'privada', nombre: apps.nombre, version }
  const publicada = (apps.escritorio ? ya.ultima.escritorio : ya.ultima.android) ?? version
  const nueva =
    apps.escritorio && ya.ultima.escritorio !== apps.escritorio.version
      ? apps.escritorio.version
      : apps.android && ya.ultima.android !== apps.android.ficha.version
        ? apps.android.ficha.version
        : null
  const frenada = noSubio.get(ruta)
  return {
    tipo: 'publica',
    nombre: ya.nombre,
    id: ya.id,
    publicadaEl: ya.publicadaEl,
    version: publicada,
    armaste: nueva,
    ...(nueva && frenada?.version === nueva ? { noSubio: frenada.motivo } : {}),
  }
}

// ---------- Lo editado, guardado en esta PC (`tienda/borradores/<proyecto>/`) ----------

const Borrador = z.object({
  version: z.literal(1),
  datos: DatosDePublicar.nullable(),
  capturas: z.array(z.string().regex(/^c-[0-9a-f]{12}\.png$/)).max(MAX_CAPTURAS),
})
type Borrador = z.infer<typeof Borrador>

const carpetaDelBorrador = (p: Pick<ParaPublicar, 'carpeta'>, ruta: string) =>
  join(p.carpeta, 'borradores', createHash('sha1').update(ruta.toLowerCase()).digest('hex').slice(0, 12))

async function leerBorrador(p: Pick<ParaPublicar, 'carpeta'>, ruta: string): Promise<Borrador> {
  const b = await leerDatos(join(carpetaDelBorrador(p, ruta), 'borrador.json'), (t) =>
    Borrador.parse(JSON.parse(t)),
  ).catch(() => null)
  if (!b) return { version: 1, datos: null, capturas: [] }
  // Solo las que siguen en la carpeta.
  const carpeta = carpetaDelBorrador(p, ruta)
  return { ...b, capturas: b.capturas.filter((c) => existsSync(join(carpeta, c))) }
}

async function guardarBorrador(p: Pick<ParaPublicar, 'carpeta'>, ruta: string, b: Borrador): Promise<void> {
  const carpeta = carpetaDelBorrador(p, ruta)
  await mkdir(carpeta, { recursive: true })
  await escribirAtomico(join(carpeta, 'borrador.json'), JSON.stringify(b))
  // Las capturas que ya no están en la lista se borran.
  for (const f of await readdir(carpeta).catch(() => [] as string[]))
    if (/^c-[0-9a-f]{12}\.png$/.test(f) && !b.capturas.includes(f))
      await rm(join(carpeta, f), { force: true }).catch(() => undefined)
}

async function capturasElegidas(p: Pick<ParaPublicar, 'carpeta'>, ruta: string, claves: string[]) {
  const carpeta = carpetaDelBorrador(p, ruta)
  const r: CapturaElegida[] = []
  for (const clave of claves)
    try {
      r.push({
        clave,
        url: `data:image/png;base64,${(await readFile(join(carpeta, clave))).toString('base64')}`,
      })
    } catch {
      // Se borró: no se muestra.
    }
  return r
}

const nuevaClave = () => `c-${randomBytes(6).toString('hex')}.png`

/** Una captura a su tamaño de la ficha: PNG de hasta 1600 px y 2 MB (se achica más si hace falta). Null si no es una imagen. */
export function capturaParaLaFicha(imagenes: Imagenes, bytes: Buffer): Buffer | null {
  for (const lado of [1600, 1280, 1024, 800]) {
    const png = imagenes.achicar(bytes, lado, 'png')
    if (!png) return null
    if (png.length <= LARGO_CAPTURA) return png
  }
  return null
}

/** Guarda lo que se escribió en la vista previa (para la próxima vez en esta PC). */
export async function guardarDatos(p: ParaPublicar, ruta: string, datos: DatosFichaTienda): Promise<void> {
  const b = await leerBorrador(p, ruta)
  await guardarBorrador(p, ruta, { ...b, datos: DatosDePublicar.parse(datos) })
}

/** Suma una captura elegida (de un archivo): la achica y la guarda. Devuelve la lista nueva. */
export async function agregarCaptura(
  p: ParaPublicar,
  ruta: string,
  bytes: Buffer,
): Promise<CapturaElegida[]> {
  const b = await leerBorrador(p, ruta)
  if (b.capturas.length >= MAX_CAPTURAS) throw new Error(`La ficha lleva hasta ${MAX_CAPTURAS} capturas`)
  const png = capturaParaLaFicha(p.imagenes, bytes)
  if (!png) throw new Error('Esa imagen no se pudo leer')
  const clave = nuevaClave()
  const carpeta = carpetaDelBorrador(p, ruta)
  await mkdir(carpeta, { recursive: true })
  await escribirAtomico(join(carpeta, clave), png)
  const capturas = [...b.capturas, clave]
  await guardarBorrador(p, ruta, { ...b, capturas })
  return capturasElegidas(p, ruta, capturas)
}

/** El orden nuevo de las capturas (las que faltan en la lista se sacan). */
export async function ordenarCapturas(
  p: ParaPublicar,
  ruta: string,
  claves: string[],
): Promise<CapturaElegida[]> {
  const b = await leerBorrador(p, ruta)
  const capturas = claves.filter((c, i) => b.capturas.includes(c) && claves.indexOf(c) === i)
  await guardarBorrador(p, ruta, { ...b, capturas })
  return capturasElegidas(p, ruta, capturas)
}

// ---------- La vista previa ----------

/** El ícono para la ficha: PNG a 256 px, o el SVG tal cual si pesa menos de 200 KB. */
async function iconoParaLaFicha(
  imagenes: Imagenes,
  ruta: string | null,
): Promise<{ archivo: 'icono.png' | 'icono.svg'; bytes: Buffer } | null> {
  if (!ruta) return null
  try {
    if ((await stat(ruta)).size > 4 * 1024 * 1024) return null
    const bytes = await readFile(ruta)
    if (extname(ruta).toLowerCase() === '.svg')
      return bytes.length <= 200 * 1024 && /<svg[\s>]/i.test(bytes.subarray(0, 4096).toString('utf8'))
        ? { archivo: 'icono.svg', bytes }
        : null
    const png = imagenes.achicar(bytes, 256, 'png')
    return png ? { archivo: 'icono.png', bytes: png } : null
  } catch {
    return null
  }
}

/** Un `id` para la app nueva que no choque con otro del catálogo. */
async function idLibre(lector: LectorTienda, nombre: string): Promise<string> {
  const c = await lector.catalogo().catch(() => null)
  const usados = new Set((c?.apps ?? []).map((a) => (a.tipo === 'app' ? a.app.id : a.id)))
  const base = idDeNombre(nombre)
  if (!usados.has(base)) return base
  for (let n = 2; ; n++) {
    const id = `${base.slice(0, 36)}-${n}`
    if (!usados.has(id)) return id
  }
}

/** Si el catálogo todavía no existe (no hay `catalogo.json`): la primera app lo crea. */
async function catalogoNuevo(lector: LectorTienda): Promise<boolean> {
  return (await lector.existeCatalogo()) === false
}

/** Lo editado al abrir: lo guardado en esta PC; si no hay, lo publicado; si no, lo del proyecto. */
async function datosAlAbrir(
  p: ParaPublicar,
  ruta: string,
  ya: AppDelIndice | null,
  delProyecto: { nombre: string; descripcion: string },
): Promise<{ datos: DatosFichaTienda; b: Borrador }> {
  const b = await leerBorrador(p, ruta)
  const d: DatosFichaTienda = b.datos ?? {
    nombre: ya?.nombre ?? delProyecto.nombre,
    descripcion: ya?.descripcion ?? delProyecto.descripcion,
    cambios: ya?.cambios ?? '',
  }
  // Poner al día sin nada guardado: empieza con las capturas publicadas.
  if (ya && !b.datos && !b.capturas.length && ya.capturas > 0) {
    const claves: string[] = []
    const carpeta = carpetaDelBorrador(p, ruta)
    await mkdir(carpeta, { recursive: true })
    for (let i = 1; i <= ya.capturas; i++)
      try {
        const bajada = await p.lector.imagen(ya.id, `captura-${i}.png`)
        const clave = nuevaClave()
        await escribirAtomico(join(carpeta, clave), await readFile(bajada))
        claves.push(clave)
      } catch {
        // La que no baja no se suma.
      }
    b.capturas = claves
    await guardarBorrador(p, ruta, b)
  }
  return { datos: { nombre: d.nombre, descripcion: d.descripcion, cambios: d.cambios }, b }
}

/**
 * Abre la vista previa de Hacer pública (D-338): lo editado (lo guardado en esta PC; si no hay, lo publicado; si no, lo
 * del proyecto), las capturas elegidas, el ícono y la versión que se sube, que es la que ya armó esta PC: el instalador
 * de su carpeta de versiones y, si la tiene, el APK de `.iridium/apk/`. Si la app de escritorio no se arma en esta PC
 * con la receta, lo dice.
 */
export async function prepararPublicacion(p: ParaPublicar, ruta: string): Promise<VistaPublicar> {
  try {
    const apps = await leerAppsDelProyecto(p, ruta)
    if (!apps) return { tipo: 'error', motivo: 'Este proyecto no abre una app de escritorio' }
    const publica = await cuentaDuena(p)
    if (!publica) return { tipo: 'error', motivo: 'Solo la cuenta dueña de la Tienda publica en ella' }
    if (apps.sinVersiones)
      return {
        tipo: 'sin-versiones',
        nombre: apps.nombre,
        motivo: apps.conPrograma ? 'No se arma en esta PC' : 'No se sabe cómo se llama su programa',
      }
    const ya = await publicadaDe(p.lector, apps)
    const { datos, b } = await datosAlAbrir(p, ruta, ya, apps)
    const icono = await iconoParaLaFicha(p.imagenes, apps.icono)
    const nuevo = await catalogoNuevo(p.lector)
    const instaladoresNuevo = (await p.instaladores.existeRepo().catch(() => true))
      ? null
      : (p.instaladores.repo.split('/')[1] ?? p.instaladores.repo)
    const { escritorio, android } = apps
    return {
      tipo: 'ok',
      id: ya?.id ?? (await idLibre(p.lector, datos.nombre)),
      datos,
      capturas: await capturasElegidas(p, ruta, b.capturas),
      icono: icono
        ? `data:${icono.archivo.endsWith('.svg') ? 'image/svg+xml' : 'image/png'};base64,${icono.bytes.toString('base64')}`
        : null,
      version: escritorio
        ? { numero: escritorio.version, tamano: escritorio.bytes }
        : { numero: android?.ficha.version ?? '', tamano: android?.bytes ?? 0 },
      publica,
      catalogoNuevo: nuevo ? (p.catalogo.split('/')[1] ?? p.catalogo) : null,
      yaPublicada: !!ya,
      instaladoresNuevo,
      ...(!escritorio ? { android: true } : {}),
      ...(escritorio && android ? { conAndroid: android.ficha.version } : {}),
    }
  } catch (e) {
    return { tipo: 'error', motivo: motivoDe(e) }
  }
}

// ---------- El repaso ----------

const vecesEn = (n: number) => (n === 1 ? 'una vez' : `${n} veces`)
/** «la carpeta de tu usuario · 3 veces · out/main/index.js»: lo que se ve de un hallazgo, sin el texto encontrado. */
export const resumenDeHallazgo = (h: Hallazgo) =>
  `${NOMBRE_DEL_TIPO[h.tipo]} · ${vecesEn(h.veces)} · ${h.archivo}`

function linea(clave: LineaDelRepaso['clave'], titulo: string, hallazgos: Hallazgo[]): LineaDelRepaso {
  const orden = [...hallazgos].sort((a, b) => Number(b.frena) - Number(a.frena) || b.veces - a.veces)
  const primero = orden[0]
  return {
    clave,
    titulo,
    estado: !primero ? 'limpio' : primero.frena ? 'frena' : 'avisa',
    resumen: primero
      ? `${resumenDeHallazgo(primero)}${orden.length > 1 ? ` · y ${orden.length - 1} más` : ''}`
      : 'sin nada',
    detalle: orden.map(resumenDeHallazgo),
  }
}

/** Las reglas para el texto que escribe el usuario (la ficha, las capturas): todos los nombres de proyectos que distinguen. */
function reglasDeTexto(p: ParaPublicar, ruta: string): Regla[] {
  const { privado, nombres } = p.privado(ruta)
  return reglasDeRepaso({ ...privado, proyectos: proyectosDistintivos(nombres, '') })
}

/** El repaso de la ficha y de qué cambió: frena como lo propio. */
export function repasarFicha(p: ParaPublicar, ruta: string, datos: DatosFichaTienda): LineaDelRepaso {
  const reglas = reglasDeTexto(p, ruta)
  return linea(
    'ficha',
    'La ficha y qué cambió',
    repasar(
      [
        { archivo: 'el nombre', texto: datos.nombre },
        { archivo: 'la descripción', texto: datos.descripcion },
        { archivo: 'qué cambió', texto: datos.cambios },
      ],
      reglas,
    ),
  )
}

/**
 * El último repaso de lo que se sube de cada proyecto: qué se repasó (el instalador y el APK, por su marca) y cómo le
 * fue. Publicar lo comprueba: si cambió algo de lo que se sube, hay que repasar de nuevo.
 */
const repasados = new Map<string, { marca: string; lineas: LineaDelRepaso[] }>()

/**
 * Lo que identifica lo que se sube: el instalador (su archivo, tamaño y fecha) y el APK (su huella y su archivo con su
 * versión). Con la misma huella y otra versión, el repaso se repite para que su línea diga la versión que se sube (lo
 * encontró el evaluador de T-257).
 */
const marcaDeLoQueSeSube = (apps: Pick<AppsDelProyecto, 'escritorio' | 'android'>) =>
  [
    apps.escritorio ? `exe:${apps.escritorio.marca}` : '',
    apps.android
      ? `apk:${apps.android.sha256}:${apps.android.ficha.archivo}:${apps.android.ficha.version}`
      : '',
  ].join('|')

/** Las líneas de un repaso: lo propio (frena) y lo de terceros (avisa). */
function lineasDelRepaso(r: RepasoDeInstalador, titulo: string, terceros: (archivo: string) => boolean) {
  const deTerceros = r.hallazgos.filter((h) => !h.frena && terceros(h.archivo))
  const propios = r.hallazgos.filter((h) => !deTerceros.includes(h))
  const lineas = [linea('instalador', titulo, propios)]
  if (deTerceros.length) lineas.push(linea('terceros', `Lo de terceros (${deTerceros.length})`, deTerceros))
  return lineas
}

/** Si no se pudo repasar: una línea con el motivo. */
const noPudo = (titulo: string, e: unknown): LineaDelRepaso => ({
  clave: 'instalador',
  titulo,
  estado: 'no-pudo',
  resumen: `no se pudo repasar: ${e instanceof Error ? e.message : String(e)}`,
  detalle: [],
})

/**
 * El repaso de lo que se sube (D-338), los mismos archivos que armó esta PC, sin bajar nada: el instalador de su
 * carpeta de versiones (lo propio frena y lo de terceros avisa) y el APK de `.iridium/apk/`, cada uno con sus líneas.
 * Se recuerda por lo que se sube (repasar de nuevo lo mismo no vuelve a mirar, salvo con `deNuevo`). `avisar` dice en
 * qué va.
 */
export async function repasarElInstalador(
  p: ParaPublicar,
  ruta: string,
  avisar: (e: RepasandoTienda) => void,
  deNuevo = false,
): Promise<LineaDelRepaso[]> {
  const apps = await leerAppsDelProyecto(p, ruta)
  if (!apps || apps.sinVersiones)
    return [
      {
        clave: 'instalador',
        titulo: 'El instalador',
        estado: 'no-pudo',
        resumen: 'no se arma en esta PC',
        detalle: [],
      },
    ]
  const marca = marcaDeLoQueSeSube(apps)
  const ya = repasados.get(ruta)
  if (ya && ya.marca === marca && !deNuevo) return ya.lineas
  const lineas: LineaDelRepaso[] = []
  try {
    if (apps.escritorio) {
      const titulo = `El instalador ${apps.escritorio.version}`
      avisar({ ruta, texto: 'Mirando adentro del instalador…' })
      try {
        const r = await p.repasarInstalador(apps.escritorio.ruta, ruta)
        lineas.push(...lineasDelRepaso(r, titulo, (a) => origenEnLaApp(a) === 'terceros'))
      } catch (e) {
        lineas.push(noPudo(titulo, e))
      }
    }
    if (apps.android) {
      const titulo = `El APK ${apps.android.ficha.version}`
      avisar({ ruta, texto: 'Mirando adentro del APK…' })
      try {
        const r = await p.repasarApk(apps.android.ruta, ruta)
        lineas.push(...lineasDelRepaso(r, titulo, (a) => origenEnElApk(a) === 'terceros'))
      } catch (e) {
        lineas.push(noPudo(titulo, e))
      }
    }
    repasados.set(ruta, { marca, lineas })
    return lineas
  } finally {
    avisar({ ruta, texto: '' })
  }
}

/** El repaso del texto de las capturas (el OCR se equivoca: solo avisa). Sin OCR, lo dice y no frena. */
export async function repasarLasCapturas(p: ParaPublicar, ruta: string): Promise<LineaDelRepaso> {
  const b = await leerBorrador(p, ruta)
  const titulo = 'Las capturas (texto leído)'
  if (!b.capturas.length)
    return { clave: 'capturas', titulo, estado: 'limpio', resumen: 'sin capturas', detalle: [] }
  const carpeta = carpetaDelBorrador(p, ruta)
  const imagenes = b.capturas.map((c) => join(carpeta, c))
  const r = await p.repasarCapturas(imagenes, reglasDeTexto(p, ruta), (img) => {
    const i = imagenes.indexOf(img)
    return `captura ${i + 1}`
  })
  if (!r.ocr)
    return {
      clave: 'capturas',
      titulo,
      estado: 'no-pudo',
      resumen: 'No se pudo leer el texto de las capturas en esta PC',
      detalle: [],
    }
  return linea(
    'capturas',
    titulo,
    r.hallazgos.map((h) => ({ ...h, frena: false })),
  )
}

/** Una parte del repaso. */
export async function repasarParte(
  p: ParaPublicar,
  ruta: string,
  parte: ParteDelRepaso,
  datos: DatosFichaTienda,
  avisar: (e: RepasandoTienda) => void,
  deNuevo = false,
): Promise<LineaDelRepaso[]> {
  if (parte === 'ficha') return [repasarFicha(p, ruta, datos)]
  if (parte === 'capturas') return [await repasarLasCapturas(p, ruta)]
  return repasarElInstalador(p, ruta, avisar, deNuevo)
}

// ---------- Publicar y Sacar ----------

/** La huella SHA-512 de un archivo, en base64 como la escribe electron-builder, sin cargarlo entero. */
async function sha512De(ruta: string): Promise<string> {
  const h = createHash('sha512')
  for await (const trozo of createReadStream(ruta)) h.update(trozo as Buffer)
  return h.digest('base64')
}

/**
 * Hace pública (o pone al día) la app del proyecto (D-338), siempre por el botón del usuario: comprueba de nuevo que
 * nada frene (la ficha, y que lo que se sube sea lo repasado), crea la primera vez el repo de instaladores (y el
 * catálogo), sube el instalador de esta PC con su `latest.yml` y el APK con su `android.json` a la versión de la app, y
 * después escribe la ficha versión 2 en el catálogo. Si algo falla antes de la ficha, la app sigue privada y lo subido
 * se retoma la próxima vez.
 */
export async function publicar(
  p: ParaPublicar,
  ruta: string,
  datosSinRevisar: unknown,
): Promise<ResultadoTienda> {
  try {
    const datos = DatosDePublicar.parse(datosSinRevisar)
    const cuenta = await cuentaDuena(p)
    if (!cuenta) return { tipo: 'error', motivo: 'Solo la cuenta dueña de la Tienda publica en ella' }
    const apps = await leerAppsDelProyecto(p, ruta)
    if (!apps || apps.sinVersiones) return { tipo: 'error', motivo: 'La app no se arma en esta PC' }
    if (repasarFicha(p, ruta, datos).estado === 'frena')
      return { tipo: 'error', motivo: 'La ficha lleva algo privado: el repaso frena' }
    const { escritorio, android } = apps
    const que = escritorio ? `el instalador ${escritorio.version}` : `el APK ${android?.ficha.version ?? ''}`
    const repaso = repasados.get(ruta)
    if (!repaso || repaso.marca !== marcaDeLoQueSeSube(apps))
      return { tipo: 'error', motivo: `Hay que repasar ${que} antes de publicarlo` }
    if (repaso.lineas.some((l) => l.estado === 'frena' || l.estado === 'no-pudo'))
      return {
        tipo: 'error',
        motivo: `${escritorio ? 'El instalador' : 'El APK'} lleva algo privado: el repaso frena`,
      }
    const b = await leerBorrador(p, ruta)
    const capturas: Buffer[] = []
    for (const c of b.capturas) capturas.push(await readFile(join(carpetaDelBorrador(p, ruta), c)))
    const icono = await iconoParaLaFicha(p.imagenes, apps.icono)
    const ya = await publicadaDe(p.lector, apps)
    const id = ya?.id ?? (await idLibre(p.lector, datos.nombre))
    const ficha = armarFichaV2({
      id,
      datos,
      icono: icono?.archivo ?? null,
      capturas: capturas.length,
      instaladores: p.instaladores.repo,
      ...(escritorio ? { escritorio: { instalada: escritorio.instalada, version: escritorio.version } } : {}),
      ...(android ? { android: { paquete: android.ficha.paquete, version: android.ficha.version } } : {}),
      publica: cuenta,
      hoy: p.ahora(),
    })
    await prepararRepo(p.instaladores)
    if (escritorio)
      await subirInstalador(p.instaladores, id, ficha.nombre, {
        ruta: escritorio.ruta,
        archivo: escritorio.archivo,
        bytes: escritorio.bytes,
        datos: escribirLatestYml({
          version: escritorio.version,
          archivo: escritorio.archivo,
          sha512: await sha512De(escritorio.ruta),
          tamano: escritorio.bytes,
          fecha: p.ahora().toISOString(),
        }),
      })
    if (android)
      await subirApk(p.instaladores, id, ficha.nombre, {
        ruta: android.ruta,
        archivo: android.ficha.archivo,
        bytes: android.bytes,
        datos: escribirAndroidJson({ ...android.ficha, sha256: android.sha256, bytes: android.bytes }),
      })
    if (await catalogoNuevo(p.lector)) await p.remoto.crear()
    await p.clon.publicar(
      {
        id,
        archivos: [
          { nombre: 'ficha.json', bytes: `${JSON.stringify(ficha, null, 2)}\n` },
          ...(icono ? [{ nombre: icono.archivo, bytes: icono.bytes }] : []),
          ...capturas.map((bytes, i) => ({ nombre: `captura-${i + 1}.png`, bytes })),
        ],
      },
      `${ya ? 'Poner al día' : 'Hacer pública'} ${ficha.nombre} en la tienda`,
      cuenta,
      p.ahora,
    )
    await guardarBorrador(p, ruta, { ...b, datos })
    await p.lector.olvidarImagenes(id)
    const { capturas: _, ...enIndice } = ficha
    for (const clave of clavesDe(apps))
      recientes.set(clave, {
        app: { ...enIndice, capturas: capturas.length },
        hasta: Date.now() + RECIENTE_MS,
      })
    return { tipo: 'ok' }
  } catch (e) {
    if (e instanceof ChoqueEnElCatalogo) return { tipo: 'error', motivo: e.message, choque: true }
    return { tipo: 'error', motivo: `No se pudo publicar: ${motivoDe(e)}` }
  }
}

// ---------- Las versiones nuevas, solas (D-339) ----------

/** Cómo terminó una subida sola: no tocaba, subió, el repaso frenó o falló en el medio (se retoma la próxima vez). */
export type SubidaSola =
  | { tipo: 'nada' }
  | { tipo: 'subida'; nombre: string; version: string }
  | { tipo: 'frena'; nombre: string; version: string; motivo: string }
  | { tipo: 'error'; nombre: string; version: string; motivo: string }

/** La versión que esta PC armó y no subió sola porque el repaso frenó, por proyecto: el bloque de Ajustes lo dice. */
const noSubio = new Map<string, { version: string; motivo: string }>()
/** Los proyectos que están subiendo ahora: una sola subida a la vez por proyecto. */
const subiendo = new Set<string>()

/**
 * Sube sola la versión nueva que armó esta PC de una app que ya es pública (D-339): después de cada armado que termina
 * bien y de cada turno de la IA (el APK lo arma su script). Solo si quien usa Iridium es el dueño del catálogo y la
 * versión de esta PC es mayor que la publicada; una app que la ficha no trae (Android sin publicar) no se suma sola.
 * Siempre con el repaso: si frena o no se pudo repasar, no sube. Sube el instalador o el APK al repo de instaladores y
 * en la ficha cambia solo la versión publicada.
 */
export async function subirVersionNueva(p: ParaPublicar, ruta: string): Promise<SubidaSola> {
  if (subiendo.has(ruta)) return { tipo: 'nada' }
  subiendo.add(ruta)
  try {
    const apps = await leerAppsDelProyecto(p, ruta).catch(() => null)
    if (!apps || apps.sinVersiones) return { tipo: 'nada' }
    const ya = await publicadaDe(p.lector, apps)
    if (ya?.version !== 2) return { tipo: 'nada' }
    const { escritorio, android } = apps
    const esc =
      escritorio && ya.ultima.escritorio && esMayor(escritorio.version, ya.ultima.escritorio)
        ? escritorio
        : null
    const apk =
      android && ya.ultima.android && esMayor(android.ficha.version, ya.ultima.android) ? android : null
    if (!esc && !apk) return { tipo: 'nada' }
    const version = esc?.version ?? apk?.ficha.version ?? ''
    const cuenta = await cuentaDuena(p)
    if (!cuenta) return { tipo: 'nada' }
    const nombre = ya.nombre
    const lineas = await repasarElInstalador(p, ruta, () => undefined)
    const malas = lineas.filter((l) => l.estado === 'frena' || l.estado === 'no-pudo')
    if (malas.length) {
      const motivo = malas.map((l) => `${l.titulo}: ${l.resumen}`).join(' · ')
      noSubio.set(ruta, { version, motivo })
      return { tipo: 'frena', nombre, version, motivo }
    }
    noSubio.delete(ruta)
    try {
      await prepararRepo(p.instaladores)
      if (esc)
        await subirInstalador(p.instaladores, ya.id, nombre, {
          ruta: esc.ruta,
          archivo: esc.archivo,
          bytes: esc.bytes,
          datos: escribirLatestYml({
            version: esc.version,
            archivo: esc.archivo,
            sha512: await sha512De(esc.ruta),
            tamano: esc.bytes,
            fecha: p.ahora().toISOString(),
          }),
        })
      if (apk)
        await subirApk(p.instaladores, ya.id, nombre, {
          ruta: apk.ruta,
          archivo: apk.ficha.archivo,
          bytes: apk.bytes,
          datos: escribirAndroidJson({ ...apk.ficha, sha256: apk.sha256, bytes: apk.bytes }),
        })
      const ultima = {
        ...(esc ? { escritorio: esc.version } : {}),
        ...(apk ? { android: apk.ficha.version } : {}),
      }
      const cuales = [esc ? esc.version : '', apk ? `${apk.ficha.version} para el celular` : '']
        .filter(Boolean)
        .join(' y ')
      await p.clon.ponerUltima(ya.id, ultima, `Versión ${cuales} de ${nombre} en la tienda`, cuenta, p.ahora)
      const reciente: AppDelIndice = { ...ya, ultima: { ...ya.ultima, ...ultima }, cambios: '' }
      for (const clave of clavesDe(apps))
        recientes.set(clave, { app: reciente, hasta: Date.now() + RECIENTE_MS })
      return { tipo: 'subida', nombre, version }
    } catch (e) {
      return { tipo: 'error', nombre, version, motivo: motivoDe(e) }
    }
  } finally {
    subiendo.delete(ruta)
  }
}

/** Saca una app de la tienda (con la confirmación ya dada). Lo instalado en otras PC y sus versiones no se tocan. */
export async function sacar(p: ParaPublicar, id: string): Promise<ResultadoTienda> {
  try {
    const cuenta = await cuentaDuena(p)
    if (!cuenta) return { tipo: 'error', motivo: 'Solo la cuenta dueña de la Tienda saca apps' }
    const c = await p.lector.catalogo()
    const app = c.apps.find((a) => (a.tipo === 'app' ? a.app.id : a.id) === id)
    if (!app) return { tipo: 'error', motivo: 'Esa app ya no está en la tienda' }
    const nombre = app.tipo === 'app' ? app.app.nombre : app.nombre
    await p.clon.sacar(id, `Sacar ${nombre} de la tienda`, cuenta, p.ahora)
    if (app.tipo === 'app' && app.app.version === 2) {
      // Volver a privada (D-338): sin la ficha, la versión del repo de instaladores se borra con su etiqueta.
      const paquete = paqueteDe(app.app)
      const carpeta = app.app.escritorio?.instalada.carpeta
      const hasta = Date.now() + RECIENTE_MS
      if (paquete) recientes.set(claveAndroid(paquete), { app: null, hasta })
      if (carpeta) recientes.set(claveEscritorio(carpeta), { app: null, hasta })
      await borrarDeInstaladores(p.instaladores, id)
    }
    return { tipo: 'ok' }
  } catch (e) {
    if (e instanceof ChoqueEnElCatalogo)
      return { tipo: 'error', motivo: 'No se pudo sacar: el catálogo cambió en el medio', choque: true }
    return { tipo: 'error', motivo: `No se pudo sacar: ${motivoDe(e)}` }
  }
}

/** Para las pruebas: olvida lo recién publicado o sacado. */
export function olvidarRecientes(): void {
  recientes.clear()
  noSubio.clear()
}
