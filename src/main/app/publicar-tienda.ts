// Publicar y Sacar de la Tienda (T-182, D-295 › Publicar en la tienda y Sacar de la tienda, D-312; `modulos/tienda/ux.md`
// › En la tienda y La vista previa de Publicar): los casos de uso detrás de Ajustes › Este proyecto › En la tienda.
// Qué muestra el bloque, la vista previa (lo editado queda guardado en esta PC para la próxima vez), el repaso de
// privacidad por partes (la ficha, el instalador de la última versión y las capturas), Publicar (solo si nada frena,
// comprobado de nuevo acá: la ventana no decide) y Sacar. Nada sale sin el botón del usuario (Won't de la definición).
import { createHash, randomBytes } from 'node:crypto'
import { existsSync } from 'node:fs'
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
  armarFichaAndroid,
  armarFichaParaPublicar,
  DatosDePublicar,
  escribirAndroidJson,
  esDuenoDelCatalogo,
  type Instalada,
  idDeNombre,
  instaladaDelBuilder,
  LARGO_CAPTURA,
  paqueteDe,
  productNameDelBuilder,
  type VersionPublicada,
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
  /** El último APK de cada proyecto (`.iridium/apk/`, D-333). */
  apks: LectorApks
  /** El repo de instaladores (D-338), donde van las apps de Android públicas. */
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

/**
 * El proyecto de esta PC que publica sus versiones en ese repo: el de una app de la Tienda, para **Poner al día** desde
 * su ficha (`ux.md` › Puntos de entrada). Null si ninguno.
 */
export async function proyectoDeLaApp(
  rutas: string[],
  de: { versiones: string | null; paquete: string | null },
  apks?: LectorApks,
): Promise<string | null> {
  for (const ruta of rutas) {
    if (de.paquete && apks) {
      const apk = await apks(ruta).catch(() => null)
      if (apk?.ficha.paquete === de.paquete) return ruta
    }
    if (de.versiones) {
      const app = await leerAppDelProyecto(ruta).catch(() => null)
      if (app?.versiones && mismoRepo(app.versiones, de.versiones)) return ruta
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
 * catálogo nuevo, y mientras tanto el bloque diría lo de antes. Por repo de versiones; null, sacada.
 */
const recientes = new Map<string, { app: AppDelIndice | null; hasta: number }>()
const RECIENTE_MS = 10 * 60_000

/** La app del catálogo que publica desde ese repo de versiones, si está. */
async function publicadaDesde(lector: LectorTienda, versiones: string): Promise<AppDelIndice | null> {
  const reciente = recientes.get(versiones.toLowerCase())
  if (reciente && reciente.hasta > Date.now()) return reciente.app
  const c = await lector.catalogo().catch(() => null)
  for (const a of c?.apps ?? [])
    if (a.tipo === 'app' && a.app.version === 1 && mismoRepo(a.app.versiones, versiones)) return a.app
  return null
}

const claveAndroid = (paquete: string) => `android:${paquete}`

/** La app del catálogo que trae ese id de Android, si está (D-338: así se junta con el proyecto de esta PC). */
async function publicadaComoAndroid(lector: LectorTienda, paquete: string): Promise<AppDelIndice | null> {
  const reciente = recientes.get(claveAndroid(paquete))
  if (reciente && reciente.hasta > Date.now()) return reciente.app
  const c = await lector.catalogo().catch(() => null)
  for (const a of c?.apps ?? []) if (a.tipo === 'app' && paqueteDe(a.app) === paquete) return a.app
  return null
}

/** El bloque «En la tienda» de Ajustes › Este proyecto. */
export async function enLaTienda(p: ParaPublicar, ruta: string): Promise<EnLaTienda> {
  // Con una app de Android, el bloque es el de lo privado o lo público (D-338); el escritorio se junta en la misma
  // ficha con lo que sigue de T-237.
  const android = await leerAndroidDelProyecto(p, ruta)
  if (android) {
    if (!(await cuentaDuena(p))) return { tipo: 'no' }
    const ya = await publicadaComoAndroid(p.lector, android.apk.ficha.paquete)
    const version = android.apk.ficha.version
    if (ya?.version !== 2) return { tipo: 'android-privada', nombre: android.nombre, version }
    const publicada = ya.ultima.android ?? version
    return {
      tipo: 'android-publica',
      nombre: ya.nombre,
      id: ya.id,
      publicadaEl: ya.publicadaEl,
      version: publicada,
      armaste: publicada === version ? null : version,
    }
  }
  const app = await leerAppDelProyecto(ruta)
  if (!app || !(await cuentaDuena(p))) return { tipo: 'no' }
  if (!app.versiones || !app.instalada) return { tipo: 'sin-versiones', nombre: app.nombre }
  const ya = await publicadaDesde(p.lector, app.versiones)
  return ya
    ? { tipo: 'publicada', nombre: ya.nombre, id: ya.id, publicadaEl: ya.publicadaEl }
    : { tipo: 'sin-publicar', nombre: app.nombre }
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

const versionVista = (v: VersionPublicada) => ({
  numero: v.version,
  ...(v.fecha ? { fecha: v.fecha } : {}),
  ...(v.tamano ? { tamano: v.tamano } : {}),
})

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

/**
 * Abre la vista previa: lo editado (lo guardado en esta PC; si no hay, lo publicado; si no, lo del proyecto), las
 * capturas elegidas, el ícono y la versión que se ofrece. Si la app no publica sus versiones en un repo público, lo dice.
 */
export async function prepararPublicacion(p: ParaPublicar, ruta: string): Promise<VistaPublicar> {
  try {
    const android = await leerAndroidDelProyecto(p, ruta)
    if (android) return await prepararAndroid(p, ruta, android)
    const app = await leerAppDelProyecto(ruta)
    if (!app) return { tipo: 'error', motivo: 'Este proyecto no abre una app de escritorio' }
    const publica = await cuentaDuena(p)
    if (!publica) return { tipo: 'error', motivo: 'Solo la cuenta dueña de la Tienda publica en ella' }
    if (!app.versiones || !app.instalada)
      return {
        tipo: 'sin-versiones',
        nombre: app.nombre,
        motivo: app.versiones ? 'No se sabe cómo se llama su programa' : 'No publica sus versiones en GitHub',
      }
    let version: VersionPublicada
    try {
      version = await p.lector.version(app.versiones)
    } catch (e) {
      const motivo = motivoDe(e)
      if (motivo === 'sin internet' || motivo === 'GitHub no respondió a tiempo')
        return { tipo: 'error', motivo: `No se pudo bajar el instalador: ${motivo}` }
      return {
        tipo: 'sin-versiones',
        nombre: app.nombre,
        motivo: `No se encontró su última versión (${motivo})`,
      }
    }
    const ya = await publicadaDesde(p.lector, app.versiones)
    const b = await leerBorrador(p, ruta)
    let datos: DatosFichaTienda = b.datos ?? {
      nombre: ya?.nombre ?? app.nombre,
      descripcion: ya?.descripcion ?? app.descripcion,
      cambios: ya?.cambios ?? '',
    }
    datos = { nombre: datos.nombre, descripcion: datos.descripcion, cambios: datos.cambios }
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
    const icono = await iconoParaLaFicha(p.imagenes, app.icono)
    const nuevo = await catalogoNuevo(p.lector)
    return {
      tipo: 'ok',
      id: ya?.id ?? (await idLibre(p.lector, datos.nombre)),
      datos,
      capturas: await capturasElegidas(p, ruta, b.capturas),
      icono: icono
        ? `data:${icono.archivo.endsWith('.svg') ? 'image/svg+xml' : 'image/png'};base64,${icono.bytes.toString('base64')}`
        : null,
      version: versionVista(version),
      publica,
      catalogoNuevo: nuevo ? (p.catalogo.split('/')[1] ?? p.catalogo) : null,
      yaPublicada: !!ya,
    }
  } catch (e) {
    return { tipo: 'error', motivo: motivoDe(e) }
  }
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

/** La vista previa de Hacer pública la app de Android (D-338): su APK de `.iridium/apk/`, que se sube al repo de instaladores. */
async function prepararAndroid(
  p: ParaPublicar,
  ruta: string,
  android: AndroidDelProyecto,
): Promise<VistaPublicar> {
  const publica = await cuentaDuena(p)
  if (!publica) return { tipo: 'error', motivo: 'Solo la cuenta dueña de la Tienda publica en ella' }
  const ya = await publicadaComoAndroid(p.lector, android.apk.ficha.paquete)
  const { datos, b } = await datosAlAbrir(p, ruta, ya, android)
  const icono = await iconoParaLaFicha(p.imagenes, android.icono)
  const nuevo = await catalogoNuevo(p.lector)
  const instaladoresNuevo = (await p.instaladores.existeRepo().catch(() => true))
    ? null
    : (p.instaladores.repo.split('/')[1] ?? p.instaladores.repo)
  return {
    tipo: 'ok',
    id: ya?.id ?? (await idLibre(p.lector, datos.nombre)),
    datos,
    capturas: await capturasElegidas(p, ruta, b.capturas),
    icono: icono
      ? `data:${icono.archivo.endsWith('.svg') ? 'image/svg+xml' : 'image/png'};base64,${icono.bytes.toString('base64')}`
      : null,
    version: { numero: android.apk.ficha.version, tamano: android.apk.bytes },
    publica,
    catalogoNuevo: nuevo ? (p.catalogo.split('/')[1] ?? p.catalogo) : null,
    yaPublicada: !!ya,
    android: { instaladoresNuevo },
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

/** El último repaso del instalador de cada proyecto: la huella repasada y si frenó (Publicar lo comprueba). */
const repasados = new Map<string, { sha512: string; lineas: LineaDelRepaso[] }>()

/**
 * El repaso del instalador de la última versión publicada, bajado y comprobado como en Instalar: lo propio frena y lo
 * de terceros avisa. Recuerda el resultado por su huella (repasar de nuevo la misma versión no la baja otra vez, salvo
 * con `deNuevo`). `avisar` dice en qué va.
 */
export async function repasarElInstalador(
  p: ParaPublicar,
  ruta: string,
  avisar: (e: RepasandoTienda) => void,
  deNuevo = false,
): Promise<LineaDelRepaso[]> {
  const android = await leerAndroidDelProyecto(p, ruta)
  if (android) return repasarElApk(p, ruta, android, avisar, deNuevo)
  const titulo = (v?: string) => (v ? `El instalador ${v}` : 'El instalador')
  const noPudo = (resumen: string, v?: string): LineaDelRepaso[] => [
    { clave: 'instalador', titulo: titulo(v), estado: 'no-pudo', resumen, detalle: [] },
  ]
  const app = await leerAppDelProyecto(ruta)
  if (!app?.versiones) return noPudo('no publica sus versiones')
  let v: VersionPublicada
  try {
    v = await p.lector.version(app.versiones)
  } catch (e) {
    return noPudo(`No se pudo bajar el instalador: ${motivoDe(e)}`)
  }
  const ya = repasados.get(ruta)
  if (ya && ya.sha512 === v.sha512 && !deNuevo) return ya.lineas
  const carpeta = join(p.temporal, `repaso-${createHash('sha1').update(ruta).digest('hex').slice(0, 8)}`)
  try {
    await rm(carpeta, { recursive: true, force: true })
    await mkdir(carpeta, { recursive: true })
    const destino = join(carpeta, v.archivo)
    avisar({ ruta, texto: `Bajando el instalador ${v.version}…` })
    let ultimo = -1
    const huella = await p.lector.bajarInstalador(
      app.versiones,
      v,
      destino,
      (bajado) => {
        const n = v.tamano ? Math.min(99, Math.floor((bajado / v.tamano) * 100)) : -1
        if (n !== ultimo && n >= 0) {
          ultimo = n
          avisar({ ruta, texto: `Bajando el instalador ${v.version}… ${n} %` })
        }
      },
      AbortSignal.timeout(30 * 60_000),
    )
    if (huella !== v.sha512)
      return noPudo('el instalador bajado no es el publicado (la huella no coincide)', v.version)
    avisar({ ruta, texto: 'Mirando adentro del instalador…' })
    const r = await p.repasarInstalador(destino, ruta)
    const lineas = lineasDelRepaso(r, titulo(v.version), (a) => origenEnLaApp(a) === 'terceros')
    repasados.set(ruta, { sha512: v.sha512, lineas })
    return lineas
  } catch (e) {
    return noPudo(`no se pudo repasar: ${e instanceof Error ? e.message : String(e)}`, v.version)
  } finally {
    avisar({ ruta, texto: '' })
    await rm(carpeta, { recursive: true, force: true, maxRetries: 3 }).catch(() => undefined)
  }
}

/** Las líneas de un repaso: lo propio (frena) y lo de terceros (avisa). */
function lineasDelRepaso(r: RepasoDeInstalador, titulo: string, terceros: (archivo: string) => boolean) {
  const deTerceros = r.hallazgos.filter((h) => !h.frena && terceros(h.archivo))
  const propios = r.hallazgos.filter((h) => !deTerceros.includes(h))
  const lineas = [linea('instalador', titulo, propios)]
  if (deTerceros.length) lineas.push(linea('terceros', `Lo de terceros (${deTerceros.length})`, deTerceros))
  return lineas
}

/**
 * Lo que identifica el APK repasado: su huella y su archivo con su versión. Con la misma huella y otra versión, el
 * repaso se repite para que su línea diga la versión que se sube (lo encontró el evaluador de T-257).
 */
const huellaDelApk = (apk: ApkDeProyecto) => `${apk.sha256}:${apk.ficha.archivo}:${apk.ficha.version}`

/**
 * El repaso del APK de la app de Android (D-338), el mismo archivo que se va a subir: no se baja nada. Se recuerda por
 * su huella, como el del instalador.
 */
async function repasarElApk(
  p: ParaPublicar,
  ruta: string,
  android: AndroidDelProyecto,
  avisar: (e: RepasandoTienda) => void,
  deNuevo: boolean,
): Promise<LineaDelRepaso[]> {
  const titulo = `El APK ${android.apk.ficha.version}`
  const ya = repasados.get(ruta)
  if (ya && ya.sha512 === huellaDelApk(android.apk) && !deNuevo) return ya.lineas
  try {
    avisar({ ruta, texto: 'Mirando adentro del APK…' })
    const r = await p.repasarApk(android.apk.ruta, ruta)
    const lineas = lineasDelRepaso(r, titulo, (a) => origenEnElApk(a) === 'terceros')
    repasados.set(ruta, { sha512: huellaDelApk(android.apk), lineas })
    return lineas
  } catch (e) {
    return [
      {
        clave: 'instalador',
        titulo,
        estado: 'no-pudo',
        resumen: `no se pudo repasar: ${e instanceof Error ? e.message : String(e)}`,
        detalle: [],
      },
    ]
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

/**
 * Publica (o pone al día) la app del proyecto con lo editado, siempre por el botón del usuario. Antes comprueba de
 * nuevo que nada frene: la ficha se repasa otra vez y el instalador tiene que ser el repasado (si salió una versión
 * nueva en el medio, hay que repasar de nuevo). La primera vez crea el repo público del catálogo.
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
    const android = await leerAndroidDelProyecto(p, ruta)
    if (android) return await publicarAndroid(p, ruta, datos, cuenta, android)
    const app = await leerAppDelProyecto(ruta)
    if (!app?.versiones || !app.instalada)
      return { tipo: 'error', motivo: 'La app no publica sus versiones en GitHub' }
    if (repasarFicha(p, ruta, datos).estado === 'frena')
      return { tipo: 'error', motivo: 'La ficha lleva algo privado: el repaso frena' }
    const v = await p.lector.version(app.versiones)
    const repaso = repasados.get(ruta)
    if (!repaso || repaso.sha512 !== v.sha512)
      return { tipo: 'error', motivo: `Hay que repasar el instalador ${v.version} antes de publicarlo` }
    if (repaso.lineas.some((l) => l.estado === 'frena' || l.estado === 'no-pudo'))
      return { tipo: 'error', motivo: 'El instalador lleva algo privado: el repaso frena' }
    const b = await leerBorrador(p, ruta)
    const capturas: Buffer[] = []
    for (const c of b.capturas) capturas.push(await readFile(join(carpetaDelBorrador(p, ruta), c)))
    const icono = await iconoParaLaFicha(p.imagenes, app.icono)
    const ya = await publicadaDesde(p.lector, app.versiones)
    const id = ya?.id ?? (await idLibre(p.lector, datos.nombre))
    const ficha = armarFichaParaPublicar({
      id,
      datos,
      icono: icono?.archivo ?? null,
      capturas: capturas.length,
      versiones: app.versiones,
      instalada: app.instalada,
      publica: cuenta,
      hoy: p.ahora(),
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
      `${ya ? 'Poner al día' : 'Publicar'} ${ficha.nombre} en la tienda`,
      cuenta,
      p.ahora,
    )
    await guardarBorrador(p, ruta, { ...b, datos })
    await p.lector.olvidarImagenes(id)
    const { capturas: _, ...enIndice } = ficha
    recientes.set(app.versiones.toLowerCase(), {
      app: { ...enIndice, capturas: capturas.length },
      hasta: Date.now() + RECIENTE_MS,
    })
    return { tipo: 'ok' }
  } catch (e) {
    if (e instanceof ChoqueEnElCatalogo) return { tipo: 'error', motivo: e.message, choque: true }
    return { tipo: 'error', motivo: `No se pudo publicar: ${motivoDe(e)}` }
  }
}

/**
 * Hace pública (o pone al día) la app de Android del proyecto (D-338): comprueba de nuevo que nada frene (la ficha y
 * que el APK sea el repasado), crea la primera vez el repo de instaladores (y el catálogo), sube el APK con su
 * `android.json` a la versión de la app y después escribe la ficha versión 2 en el catálogo. Si algo falla antes de la
 * ficha, la app sigue privada y lo subido se retoma la próxima vez.
 */
async function publicarAndroid(
  p: ParaPublicar,
  ruta: string,
  datos: DatosDePublicar,
  cuenta: string,
  android: AndroidDelProyecto,
): Promise<ResultadoTienda> {
  if (repasarFicha(p, ruta, datos).estado === 'frena')
    return { tipo: 'error', motivo: 'La ficha lleva algo privado: el repaso frena' }
  const { apk } = android
  const repaso = repasados.get(ruta)
  if (!repaso || repaso.sha512 !== huellaDelApk(apk))
    return { tipo: 'error', motivo: `Hay que repasar el APK ${apk.ficha.version} antes de publicarlo` }
  if (repaso.lineas.some((l) => l.estado === 'frena' || l.estado === 'no-pudo'))
    return { tipo: 'error', motivo: 'El APK lleva algo privado: el repaso frena' }
  const b = await leerBorrador(p, ruta)
  const capturas: Buffer[] = []
  for (const c of b.capturas) capturas.push(await readFile(join(carpetaDelBorrador(p, ruta), c)))
  const icono = await iconoParaLaFicha(p.imagenes, android.icono)
  const ya = await publicadaComoAndroid(p.lector, apk.ficha.paquete)
  const id = ya?.id ?? (await idLibre(p.lector, datos.nombre))
  const ficha = armarFichaAndroid({
    id,
    datos,
    icono: icono?.archivo ?? null,
    capturas: capturas.length,
    instaladores: p.instaladores.repo,
    paquete: apk.ficha.paquete,
    version: apk.ficha.version,
    publica: cuenta,
    hoy: p.ahora(),
  })
  await prepararRepo(p.instaladores)
  await subirApk(p.instaladores, id, ficha.nombre, {
    ruta: apk.ruta,
    archivo: apk.ficha.archivo,
    bytes: apk.bytes,
    datos: escribirAndroidJson({ ...apk.ficha, sha256: apk.sha256, bytes: apk.bytes }),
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
  recientes.set(claveAndroid(apk.ficha.paquete), {
    app: { ...enIndice, capturas: capturas.length },
    hasta: Date.now() + RECIENTE_MS,
  })
  return { tipo: 'ok' }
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
    if (app.tipo === 'app' && app.app.version === 1)
      recientes.set(app.app.versiones.toLowerCase(), { app: null, hasta: Date.now() + RECIENTE_MS })
    if (app.tipo === 'app' && app.app.version === 2) {
      // Volver a privada (D-338): sin la ficha, la versión del repo de instaladores se borra con su etiqueta.
      const paquete = paqueteDe(app.app)
      if (paquete) recientes.set(claveAndroid(paquete), { app: null, hasta: Date.now() + RECIENTE_MS })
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
}
