// La Tienda (T-182, D-295): las reglas puras del catálogo. La ficha de cada app y el índice que baja la Tienda, con sus
// esquemas y sus largos máximos (lo de afuera es dato, nunca HTML); armar el índice a partir de las fichas; leer el
// `latest.yml` que publica cada app con electron-builder (la versión y la huella no se guardan en la ficha); las
// direcciones que se aceptan para bajar; y el `id` de una app a partir de su nombre
// (`modulos/tienda/diseno-tecnico.md` › Datos y Seguridad).
import { z } from 'zod'

/** La versión del esquema que entiende esta Iridium. Una ficha más nueva se ve sin Instalar. */
export const VERSION_FICHA = 1

/** Como mucho, el índice (lo único que baja la Tienda al abrir). */
export const LARGO_INDICE = 1024 * 1024
/** Como mucho, el `latest.yml` de una app. */
export const LARGO_LATEST = 64 * 1024
/** Como mucho, una captura y un ícono bajados. */
export const LARGO_CAPTURA = 2 * 1024 * 1024
export const LARGO_ICONO = 512 * 1024
/** Como mucho, un instalador sin `size` en su `latest.yml`. */
export const LARGO_INSTALADOR = 1024 * 1024 * 1024

/** `dueño/repo` de GitHub: el del catálogo y el de las versiones de cada app. */
export const REPO_GITHUB = /^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
/** Un nombre de archivo o carpeta sin rutas: nada de `/`, `\`, `..` ni caracteres que Windows no acepta. */
const NOMBRE_SIMPLE = /^(?!\.)(?!.*\.\.)[^\\/:*?"<>|\p{Cc}]{1,100}$/u
const CUENTA = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/
const DIA = /^\d{4}-\d{2}-\d{2}$/

export const ARCHIVO_ICONO = z.enum(['icono.png', 'icono.svg'])
const ARCHIVO_CAPTURA = z.string().regex(/^captura-[1-6]\.png$/)

const Base = {
  version: z.number().int().min(1),
  id: z.string().max(40).regex(ID),
  nombre: z.string().trim().min(1).max(60),
  descripcion: z.string().max(300),
  icono: ARCHIVO_ICONO.optional(),
  versiones: z.string().max(140).regex(REPO_GITHUB),
  instalada: z.object({
    carpeta: z.string().regex(NOMBRE_SIMPLE),
    exe: z
      .string()
      .regex(NOMBRE_SIMPLE)
      .regex(/\.exe$/i),
  }),
  publica: z.string().regex(CUENTA),
  cambios: z.string().max(2000).default(''),
  publicadaEl: z.string().regex(DIA),
}

/** La ficha (`apps/<id>/ficha.json`). Los campos que no conoce se ignoran. */
export const FichaTienda = z.object({
  ...Base,
  capturas: z.array(ARCHIVO_CAPTURA).max(6),
})
export type FichaTienda = z.infer<typeof FichaTienda>

/** Una app en el índice: la ficha sin las capturas, con cuántas tiene. */
export const AppDelIndice = z.object({ ...Base, capturas: z.number().int().min(0).max(6) })
export type AppDelIndice = z.infer<typeof AppDelIndice>

export interface IndiceTienda {
  version: 1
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
      id: Base.id,
      nombre: Base.nombre,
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
  return r.success && r.data.version === VERSION_FICHA ? { tipo: 'app', app: r.data } : null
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
    return r.success && r.data.version === VERSION_FICHA ? r.data : null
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
    apps.push({ ...resto, capturas: capturas.length })
  }
  apps.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }))
  return { indice: { version: 1, actualizado: marcaDeTiempo(ahora), apps }, saltadas }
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
export function partesDeLaInstalada(app: Pick<AppDelIndice, 'instalada'>): [string, string, string] {
  return ['Programs', app.instalada.carpeta, app.instalada.exe]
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
