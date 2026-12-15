// La Tienda (T-182, D-295): las reglas puras del catálogo. La ficha de cada app y el índice que baja la Tienda, con sus
// esquemas y sus largos máximos (lo de afuera es dato, nunca HTML); armar el índice a partir de las fichas; leer el
// `latest.yml` que publica cada app con electron-builder (la versión y la huella no se guardan en la ficha); las
// direcciones que se aceptan para bajar; y el `id` de una app a partir de su nombre
// (`modulos/tienda/diseno-tecnico.md` › Datos y Seguridad).
import { z } from 'zod'

/**
 * La versión del esquema que entiende esta Iridium. Una ficha más nueva se ve sin Instalar. La 1 (las versiones en el
 * repo público de cada app) se sigue leyendo; la 2 (D-338) baja del repo de instaladores y puede traer una app de Android.
 */
export const VERSION_FICHA = 2

/** Como mucho, el índice (lo único que baja la Tienda al abrir). */
export const LARGO_INDICE = 1024 * 1024
/** Como mucho, el `latest.yml` de una app. */
export const LARGO_LATEST = 64 * 1024
/** Como mucho, una captura y un ícono bajados. */
export const LARGO_CAPTURA = 2 * 1024 * 1024
export const LARGO_ICONO = 512 * 1024
/** Como mucho, un instalador sin `size` en su `latest.yml`. */
export const LARGO_INSTALADOR = 1024 * 1024 * 1024
/** Como mucho, el `android.json` de una app. */
export const LARGO_ANDROID_JSON = 4 * 1024
/** Como mucho, un APK (el de la app de Iridium del celular pesa unos 40 MB). */
export const LARGO_APK = 512 * 1024 * 1024

/** `dueño/repo` de GitHub: el del catálogo y el de las versiones de cada app. */
export const REPO_GITHUB = /^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
/** Un nombre de archivo o carpeta sin rutas: nada de `/`, `\`, `..` ni caracteres que Windows no acepta. */
const NOMBRE_SIMPLE = /^(?!\.)(?!.*\.\.)[^\\/:*?"<>|\p{Cc}]{1,100}$/u
const CUENTA = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/
const DIA = /^\d{4}-\d{2}-\d{2}$/

export const ARCHIVO_ICONO = z.enum(['icono.png', 'icono.svg'])
const ARCHIVO_CAPTURA = z.string().regex(/^captura-[1-6]\.png$/)

const Comun = {
  id: z.string().max(40).regex(ID),
  nombre: z.string().trim().min(1).max(60),
  descripcion: z.string().max(300),
  icono: ARCHIVO_ICONO.optional(),
  publica: z.string().regex(CUENTA),
  cambios: z.string().max(2000).default(''),
  publicadaEl: z.string().regex(DIA),
}
const Instalada = z.object({
  carpeta: z.string().regex(NOMBRE_SIMPLE),
  exe: z
    .string()
    .regex(NOMBRE_SIMPLE)
    .regex(/\.exe$/i),
})
/** El id de una app de Android (`applicationId`). */
const PAQUETE = /^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z][A-Za-z0-9_]*)+$/
const VERSION_APP = z.string().trim().min(1).max(40)

/** La versión 1: el instalador de escritorio sale del repo público de versiones de la app. */
const BaseV1 = {
  ...Comun,
  version: z.literal(1),
  versiones: z.string().max(140).regex(REPO_GITHUB),
  instalada: Instalada,
}
/**
 * La versión 2 (D-338): el último instalador y el último APK están en el repo de instaladores, en una versión de GitHub
 * con la etiqueta igual al `id`. Tiene escritorio, Android o los dos.
 */
const BaseV2 = {
  ...Comun,
  version: z.literal(2),
  instaladores: z.string().max(140).regex(REPO_GITHUB),
  escritorio: z.object({ instalada: Instalada }).optional(),
  android: z.object({ paquete: z.string().max(200).regex(PAQUETE) }).optional(),
  ultima: z.object({ escritorio: VERSION_APP.optional(), android: VERSION_APP.optional() }),
}
const conAlgunaApp = (f: { escritorio?: unknown; android?: unknown }) => !!f.escritorio || !!f.android
const CAPTURAS = z.array(ARCHIVO_CAPTURA).max(6)
const CUANTAS = z.number().int().min(0).max(6)

/** La ficha (`apps/<id>/ficha.json`). Los campos que no conoce se ignoran. */
export const FichaTienda = z.union([
  z.object({ ...BaseV1, capturas: CAPTURAS }),
  z.object({ ...BaseV2, capturas: CAPTURAS }).refine(conAlgunaApp),
])
export type FichaTienda = z.infer<typeof FichaTienda>
export type FichaV2 = Extract<FichaTienda, { version: 2 }>

/** Una app en el índice: la ficha sin las capturas, con cuántas tiene. */
export const AppDelIndice = z.union([
  z.object({ ...BaseV1, capturas: CUANTAS }),
  z.object({ ...BaseV2, capturas: CUANTAS }).refine(conAlgunaApp),
])
export type AppDelIndice = z.infer<typeof AppDelIndice>

/** Dónde queda instalada la app de escritorio de una ficha; null si no trae escritorio. */
export const instaladaDeLaFicha = (f: FichaTienda | AppDelIndice): Instalada | null =>
  f.version === 1 ? f.instalada : (f.escritorio?.instalada ?? null)

/** El id de Android de una ficha; null si no trae app de Android. */
export const paqueteDe = (f: FichaTienda | AppDelIndice): string | null =>
  f.version === 2 ? (f.android?.paquete ?? null) : null

export interface IndiceTienda {
  version: 1 | 2
  /** `AAAA-MM-DDTHH:MM`. */
  actualizado: string
  apps: AppDelIndice[]
}

/** Lo que se sabe de una app del índice: lista para Instalar, o de una Iridium más nueva (se ve, sin Instalar). */
export type AppDelCatalogo =
  | { tipo: 'app'; app: AppDelIndice }
  | { tipo: 'mas-nueva'; id: string; nombre: string; descripcion: string }

/** Una app que dice ser de un esquema más nuevo: lo poco que se puede mostrar, si tiene forma. */
function masNueva(o: unknown): AppDelCatalogo | null {
  const r = z
    .object({
      version: z.number().int().gt(VERSION_FICHA),
      id: Comun.id,
      nombre: Comun.nombre,
      descripcion: z.string().max(300).catch(''),
    })
    .safeParse(o)
  return r.success
    ? { tipo: 'mas-nueva', id: r.data.id, nombre: r.data.nombre, descripcion: r.data.descripcion }
    : null
}

/** Una app del índice tal como llegó: buena, más nueva o rota (null, se salta). */
export function interpretarApp(o: unknown): AppDelCatalogo | null {
  const nueva = masNueva(o)
  if (nueva) return nueva
  const r = AppDelIndice.safeParse(o)
  return r.success ? { tipo: 'app', app: r.data } : null
}

/**
 * El índice bajado: las apps que se pueden mostrar, en orden por nombre, y cuántas se saltaron por rotas (se registra,
 * las demás se ven). Una misma `id` dos veces: queda la primera. Error si no es un índice.
 */
export function interpretarIndice(texto: string): {
  actualizado: string
  apps: AppDelCatalogo[]
  saltadas: number
} {
  if (texto.length > LARGO_INDICE) throw new Error('el índice de la Tienda es demasiado grande')
  const o = JSON.parse(texto) as unknown
  const forma = z
    .object({ version: z.number().int().min(1), actualizado: z.string().max(40), apps: z.array(z.unknown()) })
    .safeParse(o)
  if (!forma.success) throw new Error('el índice de la Tienda no tiene la forma de un índice')
  const apps: AppDelCatalogo[] = []
  const ids = new Set<string>()
  let saltadas = 0
  for (const a of forma.data.apps) {
    const app = interpretarApp(a)
    const id = app?.tipo === 'app' ? app.app.id : app?.id
    if (!app || !id || ids.has(id)) {
      saltadas++
      continue
    }
    ids.add(id)
    apps.push(app)
  }
  const nombre = (a: AppDelCatalogo) => (a.tipo === 'app' ? a.app.nombre : a.nombre)
  apps.sort((a, b) => nombre(a).localeCompare(nombre(b), 'es', { sensitivity: 'base' }))
  return { actualizado: forma.data.actualizado, apps, saltadas }
}

/** La ficha de una app (`ficha.json`), validada; null si está rota o es de un esquema más nuevo. */
export function interpretarFicha(texto: string): FichaTienda | null {
  try {
    const r = FichaTienda.safeParse(JSON.parse(texto))
    return r.success ? r.data : null
  } catch {
    return null
  }
}

const dosCifras = (n: number) => String(n).padStart(2, '0')
export const marcaDeTiempo = (d: Date) =>
  `${d.getFullYear()}-${dosCifras(d.getMonth() + 1)}-${dosCifras(d.getDate())}T${dosCifras(d.getHours())}:${dosCifras(d.getMinutes())}`

/**
 * El índice a partir de todas las fichas del catálogo (`apps/*\/ficha.json`), como lo rehacen Publicar y Sacar en el
 * mismo commit: así nunca se desacomodan. Las fichas que no pasan el esquema no entran y se dicen por su carpeta.
 */
export function armarIndice(
  fichas: { carpeta: string; texto: string }[],
  ahora: Date,
): { indice: IndiceTienda; saltadas: string[] } {
  const apps: AppDelIndice[] = []
  const saltadas: string[] = []
  for (const { carpeta, texto } of fichas) {
    const f = interpretarFicha(texto)
    if (!f || f.id !== carpeta || apps.some((a) => a.id === f.id)) {
      saltadas.push(carpeta)
      continue
    }
    const { capturas, ...resto } = f
    apps.push({ ...resto, capturas: capturas.length } as AppDelIndice)
  }
  apps.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }))
  return { indice: { version: 2, actualizado: marcaDeTiempo(ahora), apps }, saltadas }
}

/** El `LEEME.md` del catálogo: qué es y una línea por app. */
export function leemeDelCatalogo(indice: IndiceTienda): string {
  const lineas = indice.apps.map(
    (a) =>
      `- **${a.nombre.replace(/[*_`[\]]/g, '')}**: ${a.descripcion.replace(/\s+/g, ' ').replace(/[*_`[\]]/g, '')}`,
  )
  return [
    '# Tienda de Iridium',
    '',
    'Las apps hechas con Iridium que sus autores publicaron. Se ven y se instalan desde la sección Tienda de Iridium.',
    '',
    ...(lineas.length ? lineas : ['Todavía no hay apps.']),
    '',
  ].join('\n')
}

/** Lo que importa del `latest.yml` de una app (electron-builder): la versión que se ofrece y cómo comprobarla. */
export interface VersionPublicada {
  version: string
  /** El nombre del instalador, sin carpetas. */
  archivo: string
  /** SHA-512 en base64, como lo escribe electron-builder. */
  sha512: string
  /** En bytes, si lo dice. */
  tamano?: number
  /** `releaseDate`, si lo dice. */
  fecha?: string
}

/**
 * Lee el `latest.yml` sin una biblioteca de YAML: solo las claves de primer nivel (las de `files:` van con sangría y se
 * ignoran), con o sin comillas. Null si falta algo de lo que importa o si `path` no es un `.exe` sin carpetas.
 */
export function leerLatestYml(texto: string): VersionPublicada | null {
  if (texto.length > LARGO_LATEST) return null
  const campos = new Map<string, string>()
  for (const linea of texto.split(/\r?\n/)) {
    const m = /^([A-Za-z][A-Za-z0-9]*):[ \t]*(.*?)[ \t]*$/.exec(linea)
    if (!m?.[1] || campos.has(m[1])) continue
    let valor = m[2] ?? ''
    const comillas = /^(['"])(.*)\1$/.exec(valor)
    if (comillas) valor = comillas[2] ?? ''
    campos.set(m[1], valor)
  }
  const version = campos.get('version') ?? ''
  const archivo = campos.get('path') ?? ''
  const sha512 = campos.get('sha512') ?? ''
  if (!/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(version)) return null
  if (!NOMBRE_SIMPLE.test(archivo) || !/\.exe$/i.test(archivo)) return null
  if (!/^[A-Za-z0-9+/]{86}==$/.test(sha512)) return null
  const tamanoTexto = campos.get('size')
  const tamano = tamanoTexto && /^\d{1,12}$/.test(tamanoTexto) ? Number(tamanoTexto) : undefined
  const fecha = campos.get('releaseDate')
  return {
    version,
    archivo,
    sha512,
    ...(tamano !== undefined ? { tamano } : {}),
    ...(fecha && fecha.length <= 40 ? { fecha } : {}),
  }
}

/** El `dueño/repo` del catálogo si tiene esa forma (`package.json` › `iridium.tienda`, o `IRIDIUM_TIENDA`); si no, null. */
export function repoDelCatalogo(valor: unknown): string | null {
  return typeof valor === 'string' && REPO_GITHUB.test(valor.trim()) ? valor.trim() : null
}

/** Un archivo del catálogo, en `raw.githubusercontent.com`, sin la API de GitHub. */
export function direccionEnCatalogo(repo: string, ...partes: string[]): string {
  if (!REPO_GITHUB.test(repo)) throw new Error('el catálogo no es un repo de GitHub')
  if (!partes.length || partes.some((p) => !NOMBRE_SIMPLE.test(p)))
    throw new Error('ese archivo no es del catálogo')
  return `https://raw.githubusercontent.com/${repo}/main/${partes.map(encodeURIComponent).join('/')}`
}

/** El `latest.yml` de la última versión de una app. */
export function direccionLatest(versiones: string): string {
  if (!REPO_GITHUB.test(versiones)) throw new Error('las versiones no son de un repo de GitHub')
  return `https://github.com/${versiones}/releases/latest/download/latest.yml`
}

/** El instalador que nombra su `latest.yml`. */
export function direccionInstalador(versiones: string, archivo: string): string {
  if (!NOMBRE_SIMPLE.test(archivo) || !/\.exe$/i.test(archivo)) throw new Error('el instalador no es un .exe')
  return direccionLatest(versiones).replace(/latest\.yml$/, encodeURIComponent(archivo))
}

/** Dónde se puede bajar cada cosa: el catálogo solo de `raw`; las versiones, de GitHub y sus dos dominios de archivos. */
const DOMINIOS = {
  catalogo: new Set(['raw.githubusercontent.com']),
  versiones: new Set(['github.com', 'objects.githubusercontent.com', 'release-assets.githubusercontent.com']),
}

/**
 * Si se acepta bajar de esa dirección (también cada redirección, que se sigue a mano): solo `https`, sin puerto ni
 * usuario, y solo de los dominios de GitHub de cada caso. Nunca la PC ni la red de la casa.
 */
export function seAceptaParaBajar(url: string, para: keyof typeof DOMINIOS): boolean {
  let u: URL
  try {
    u = new URL(url)
  } catch {
    return false
  }
  return (
    u.protocol === 'https:' &&
    !u.port &&
    !u.username &&
    !u.password &&
    DOMINIOS[para].has(u.hostname.toLowerCase())
  )
}

/** El `id` de una app a partir de su nombre: minúsculas, sin acentos y con guiones (`Alfa Ñandú` → `alfa-nandu`). */
export function idDeNombre(nombre: string): string {
  const id = nombre
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/, '')
  return id || 'app'
}

/** La ruta donde queda instalada una app por usuario (`%LOCALAPPDATA%\Programs\<carpeta>\<exe>`), en partes. */
export function partesDeLaInstalada(instalada: { carpeta: string; exe: string }): [string, string, string] {
  return ['Programs', instalada.carpeta, instalada.exe]
}

/**
 * La marca de internet (D-312): el flujo `Zone.Identifier` que escribe el navegador a lo que baja. Con ella, Windows
 * revisa el instalador como si viniera del navegador (SmartScreen y el antivirus). `ZoneId=3` es «Internet».
 */
export function marcaDeInternet(url: string): string {
  if (!seAceptaParaBajar(url, 'versiones'))
    throw new Error('la marca de internet es solo para lo bajado de GitHub')
  return `[ZoneTransfer]\r\nZoneId=3\r\nHostUrl=${url}\r\n`
}

/** En qué va Bajando: el porcentaje entero si se sabe el tamaño (nunca 100 antes de terminar); si no, null. */
export function porcentajeBajado(bajado: number, tamano: number | undefined): number | null {
  if (!tamano || tamano <= 0) return null
  return Math.min(99, Math.floor((bajado / tamano) * 100))
}

// ---------- Publicar en la tienda (D-295 › Publicar en la tienda, D-312) ----------

/**
 * De dónde publica sus versiones una app de electron-builder: el `owner/repo` de su `publish` de GitHub, en su
 * `electron-builder.yml` (o `.yaml`) o en el `build` de su `package.json`. Sin una biblioteca de YAML: busca el bloque
 * `publish:` (de una línea, `{ provider: github, owner: X, repo: Y }`, o con sangría, también como lista) y lee
 * `provider`, `owner` y `repo`. Null si no publica en GitHub.
 */
export function versionesDelBuilder(texto: string, formato: 'yml' | 'json'): string | null {
  const armar = (o: { provider?: unknown; owner?: unknown; repo?: unknown }) => {
    if (o.provider !== undefined && o.provider !== 'github') return null
    const r = `${String(o.owner ?? '')}/${String(o.repo ?? '')}`
    return typeof o.owner === 'string' && typeof o.repo === 'string' && REPO_GITHUB.test(r) ? r : null
  }
  if (formato === 'json') {
    try {
      const pkg = JSON.parse(texto) as { build?: { publish?: unknown } }
      const p = pkg.build?.publish
      for (const o of Array.isArray(p) ? p : [p])
        if (o && typeof o === 'object') {
          const r = armar(o as Record<string, unknown>)
          if (r) return r
        }
    } catch {
      // No es JSON: no publica.
    }
    return null
  }
  const lineas = texto.split(/\r?\n/)
  const i = lineas.findIndex((l) => /^publish:/.test(l))
  if (i < 0) return null
  const sacarComillas = (v: string) => v.trim().replace(/^(['"])(.*)\1$/, '$2')
  const leer = (bloque: string) => {
    const o: Record<string, string> = {}
    for (const m of bloque.matchAll(/(?:^|[\s,{-])(provider|owner|repo)\s*:\s*([^,}\r\n#]+)/g))
      if (m[1] && m[2] && !(m[1] in o)) o[m[1]] = sacarComillas(m[2])
    return o
  }
  const primera = (lineas[i] ?? '').replace(/^publish:/, '')
  if (primera.trim() && !primera.trim().startsWith('#')) return armar(leer(primera))
  const bloque: string[] = []
  for (const l of lineas.slice(i + 1)) {
    if (/^\S/.test(l)) break
    bloque.push(l)
  }
  // Como lista, cada `- provider:` empieza otra; la primera de GitHub con dueño y repo sirve.
  for (const parte of bloque.join('\n').split(/\n\s*-\s+(?=\w)/)) {
    const r = armar(leer(parte))
    if (r) return r
  }
  return null
}

/** El `productName` de primer nivel de un `electron-builder.yml`, si está. */
export function productNameDelBuilder(texto: string): string | null {
  const m = /^productName:[ \t]*(.+?)[ \t]*$/m.exec(texto)
  const v = m?.[1]?.replace(/^(['"])(.*)\1$/, '$2').trim()
  return v ? v : null
}

/**
 * Dónde queda instalada una app por usuario, como lo hace el instalador de electron-builder de la receta:
 * `%LOCALAPPDATA%\Programs\<name>\<productName>.exe`. Null si los nombres no sirven para una carpeta.
 */
export function instaladaDelBuilder(name: string, productName: string | null): Instalada | null {
  const r = Instalada.safeParse({ carpeta: name, exe: `${productName ?? name}.exe` })
  return r.success ? r.data : null
}
export type Instalada = z.infer<typeof Instalada>

/**
 * Si una app de la tienda se arma en esta PC: la receta «se pone al día en esta PC» deja sus versiones en
 * `%LOCALAPPDATA%\<name>-versiones` (`recetas/actualizacion-en-esta-pc.md`), y `instalada.carpeta` es ese `name`.
 */
export function partesDeLasVersionesLocales(instalada: { carpeta: string }): [string] {
  return [`${instalada.carpeta}-versiones`]
}

/** Lo que se edita en la vista previa (y queda guardado para la próxima vez en esta PC). */
export const DatosDePublicar = z.object({
  nombre: Comun.nombre,
  descripcion: Comun.descripcion,
  cambios: Comun.cambios,
})
export type DatosDePublicar = z.infer<typeof DatosDePublicar>

/** La ficha que se publica: lo editado, lo que sale del proyecto y lo que ya tenía si se publicó antes. */
export function armarFichaParaPublicar(o: {
  id: string
  datos: DatosDePublicar
  icono: 'icono.png' | 'icono.svg' | null
  capturas: number
  versiones: string
  instalada: Instalada
  publica: string
  hoy: Date
}): FichaTienda {
  return FichaTienda.parse({
    version: 1,
    id: o.id,
    nombre: o.datos.nombre.trim(),
    descripcion: o.datos.descripcion.trim(),
    ...(o.icono ? { icono: o.icono } : {}),
    versiones: o.versiones,
    instalada: o.instalada,
    publica: o.publica,
    cambios: o.datos.cambios.trim(),
    publicadaEl: marcaDeTiempo(o.hoy).slice(0, 10),
    capturas: Array.from({ length: o.capturas }, (_, i) => `captura-${i + 1}.png`),
  })
}

/** El dueño de un `dueño/repo`. */
export const duenoDe = (repo: string) => repo.split('/')[0] ?? ''

/** Si una cuenta de GitHub es la dueña del catálogo (GitHub no distingue mayúsculas en las cuentas). */
export function esDuenoDelCatalogo(catalogo: string, cuentas: readonly string[]): string | null {
  const dueno = duenoDe(catalogo).toLowerCase()
  return cuentas.find((c) => c.toLowerCase() === dueno) ?? null
}

// ---------- Lo público: el repo de instaladores (D-338) ----------

/** El repo de instaladores: el del catálogo con `-apps` (`dueño/iridium-tienda-apps`). */
export const repoDeInstaladores = (catalogo: string) => `${catalogo}-apps`

/** El `LEEME.md` del repo de instaladores, su único archivo en git. */
export const LEEME_INSTALADORES = [
  '# Instaladores de la Tienda de Iridium',
  '',
  'Los instaladores de las apps que sus autores hicieron públicas en la Tienda de Iridium, una versión por app. El código de cada app no está acá.',
  '',
].join('\n')

/** Un archivo de la versión `<id>` del repo de instaladores, que se baja sin sesión. */
export function direccionEnInstaladores(repo: string, id: string, archivo: string): string {
  if (!REPO_GITHUB.test(repo)) throw new Error('los instaladores no son de un repo de GitHub')
  if (!ID.test(id) || !NOMBRE_SIMPLE.test(archivo)) throw new Error('ese archivo no es de los instaladores')
  return `https://github.com/${repo}/releases/download/${id}/${encodeURIComponent(archivo)}`
}

/** La página de la versión `<id>` del repo de instaladores (Ver dónde se publica). */
export function paginaEnInstaladores(repo: string, id: string): string {
  if (!REPO_GITHUB.test(repo) || !ID.test(id)) throw new Error('esa app no es de los instaladores')
  return `https://github.com/${repo}/releases/tag/${id}`
}

/** El `android.json` de una app pública: lo de su `apk.json` más el tamaño y la huella, que calcula Iridium. */
export const AndroidPublicado = z.object({
  paquete: z.string().max(200).regex(PAQUETE),
  version: VERSION_APP,
  codigo: z.number().int().positive().max(2_100_000_000),
  archivo: z
    .string()
    .regex(NOMBRE_SIMPLE)
    .regex(/\.apk$/i),
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
  bytes: z.number().int().positive().max(LARGO_APK),
})
export type AndroidPublicado = z.infer<typeof AndroidPublicado>

/** Lee un `android.json`; null si no tiene la forma (el archivo nunca nombra una carpeta). */
export function leerAndroidJson(texto: string): AndroidPublicado | null {
  if (texto.length > LARGO_ANDROID_JSON) return null
  try {
    const r = AndroidPublicado.safeParse(JSON.parse(texto))
    return r.success ? r.data : null
  } catch {
    return null
  }
}

export const escribirAndroidJson = (a: AndroidPublicado) =>
  `${JSON.stringify(AndroidPublicado.parse(a), null, 2)}\n`

/**
 * Lo que hay que hacer en la versión de una app para dejar `nuevo` como el único de su tipo (APK o instalador `.exe`)
 * con su archivo de datos (`android.json` o `latest.yml`; `diseno-tecnico.md` › Subir una versión): subirlo si falta
 * (o si está con otro tamaño), cambiar el archivo de datos y borrar los viejos del mismo tipo (los del otro tipo, de la
 * misma app, quedan). `assets`: lo que ya está arriba, por nombre y tamaño.
 */
export function planDeSubida(
  assets: readonly { nombre: string; bytes: number }[],
  nuevo: { nombre: string; bytes: number },
  datos: string,
): {
  subir: boolean
  reemplazarAntes: boolean
  borrarDespues: string[]
  datosViejo: boolean
  datosNuevoColgado: boolean
} {
  const ya = assets.find((a) => a.nombre === nuevo.nombre)
  return {
    subir: !ya || ya.bytes !== nuevo.bytes,
    reemplazarAntes: !!ya && ya.bytes !== nuevo.bytes,
    borrarDespues: assets
      .filter((a) => extension(a.nombre) === extension(nuevo.nombre) && a.nombre !== nuevo.nombre)
      .map((a) => a.nombre),
    datosViejo: assets.some((a) => a.nombre === datos),
    datosNuevoColgado: assets.some((a) => a.nombre === `${datos}.nuevo`),
  }
}

const extension = (nombre: string) => /\.[^.]*$/.exec(nombre.toLowerCase())?.[0] ?? ''

/**
 * La ficha versión 2 de una app pública (D-338), con lo editado y lo que sale del proyecto: su app de escritorio (dónde
 * queda instalada y la versión que se sube), su app de Android (el id y la versión) o las dos.
 */
export function armarFichaV2(o: {
  id: string
  datos: DatosDePublicar
  icono: 'icono.png' | 'icono.svg' | null
  capturas: number
  instaladores: string
  escritorio?: { instalada: Instalada; version: string }
  android?: { paquete: string; version: string }
  publica: string
  hoy: Date
}): FichaV2 {
  return FichaTienda.parse({
    version: 2,
    id: o.id,
    nombre: o.datos.nombre.trim(),
    descripcion: o.datos.descripcion.trim(),
    ...(o.icono ? { icono: o.icono } : {}),
    instaladores: o.instaladores,
    ...(o.escritorio ? { escritorio: { instalada: o.escritorio.instalada } } : {}),
    ...(o.android ? { android: { paquete: o.android.paquete } } : {}),
    ultima: {
      ...(o.escritorio ? { escritorio: o.escritorio.version } : {}),
      ...(o.android ? { android: o.android.version } : {}),
    },
    publica: o.publica,
    cambios: o.datos.cambios.trim(),
    publicadaEl: marcaDeTiempo(o.hoy).slice(0, 10),
    capturas: Array.from({ length: o.capturas }, (_, i) => `captura-${i + 1}.png`),
  }) as FichaV2
}

/** La ficha versión 2 de una app de Android sola. */
export const armarFichaAndroid = (o: {
  id: string
  datos: DatosDePublicar
  icono: 'icono.png' | 'icono.svg' | null
  capturas: number
  instaladores: string
  paquete: string
  version: string
  publica: string
  hoy: Date
}): FichaV2 => armarFichaV2({ ...o, android: { paquete: o.paquete, version: o.version } })

/**
 * El `latest.yml` de una app de escritorio pública, en el formato de electron-builder (el que lee `leerLatestYml`):
 * lo escribe Iridium con la huella y el tamaño del instalador que sube.
 */
export function escribirLatestYml(v: Required<Omit<VersionPublicada, 'fecha'>> & { fecha: string }): string {
  const texto = [
    `version: ${v.version}`,
    'files:',
    `  - url: ${v.archivo}`,
    `    sha512: ${v.sha512}`,
    `    size: ${v.tamano}`,
    `path: ${v.archivo}`,
    `sha512: ${v.sha512}`,
    `size: ${v.tamano}`,
    `releaseDate: '${v.fecha}'`,
    '',
  ].join('\n')
  if (!leerLatestYml(texto)) throw new Error('la versión del instalador no se puede publicar')
  return texto
}

/**
 * La versión lista en la carpeta de versiones de esta PC (`%LOCALAPPDATA%\<name>-versiones\lista.json`, la receta
 * `actualizacion-en-esta-pc.md`): la versión y el nombre del instalador, sin carpetas. Null si no tiene esa forma.
 */
export function leerListaDeVersiones(texto: string): { version: string; instalador: string } | null {
  try {
    const o = JSON.parse(texto) as { version?: unknown; instalador?: unknown }
    if (typeof o.version !== 'string' || !/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(o.version))
      return null
    if (
      typeof o.instalador !== 'string' ||
      !NOMBRE_SIMPLE.test(o.instalador) ||
      !/\.exe$/i.test(o.instalador)
    )
      return null
    return { version: o.version, instalador: o.instalador }
  } catch {
    return null
  }
}

/**
 * Si la versión `a` es mayor que `b` (los números de `1.4.27`; lo que sigue a un `-` cuenta como anterior a la misma
 * sin él). Lo que no se entiende no es mayor.
 */
export function esMayor(a: string, b: string): boolean {
  const partes = (v: string) => {
    const m = /^(\d+)\.(\d+)\.(\d+)(?:\.(\d+))?(-.+)?/.exec(v.trim())
    return m ? { n: [m[1], m[2], m[3], m[4] ?? '0'].map(Number), previa: !!m[5] } : null
  }
  const x = partes(a)
  const y = partes(b)
  if (!x || !y) return false
  for (let i = 0; i < 4; i++) if ((x.n[i] ?? 0) !== (y.n[i] ?? 0)) return (x.n[i] ?? 0) > (y.n[i] ?? 0)
  return !x.previa && y.previa
}
