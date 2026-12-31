// El repaso de privacidad (D-082, T-205): busca en lo que sale de la PC (lo armado de Iridium, sus notas de versión y,
// con la Tienda, lo de cualquier app) lo que no tiene que salir: la carpeta de proyectos, la carpeta del usuario, su
// correo, los nombres de sus otros proyectos y formas de clave. Puro: lo que se busca lo arma quien llama
// (`tools/repaso.ts`) y no sale de la PC. El resultado nunca lleva el texto encontrado, solo el tipo, el archivo y
// cuántas veces (`modulos/tienda/diseno-tecnico.md` › El repaso de privacidad).
// Con la extensión: `tools/publicar.ts` y `tools/armado.ts` lo cargan con Node solo, que no la adivina.
import { tieneClaves } from './github.ts'
import { esDeDiccionario } from './palabras-comunes.ts'

export type TipoDeHallazgo =
  | 'carpeta-proyectos'
  | 'carpeta-usuario'
  | 'otra-carpeta-usuario'
  | 'correo'
  | 'proyecto'
  | 'clave'
  | 'archivo-sensible'

export interface Regla {
  tipo: TipoDeHallazgo
  re: RegExp
  /** Lo que `re` encuentra y no cuenta se descarta acá: «mi faro», con un proyecto «Mi Faro» (T-412). */
  vale?: (encontrado: string) => boolean
  /** Si no, solo avisa (una ruta de usuario que no es la tuya puede ser de un ejemplo). */
  frena: boolean
}

export interface Hallazgo {
  tipo: TipoDeHallazgo
  archivo: string
  veces: number
  frena: boolean
}

/** Lo que se repasa: un archivo (o las notas de versión) y su texto. Con `frena: false`, lo que encuentra solo avisa. */
export interface TextoARepasar {
  archivo: string
  texto: string
  frena?: boolean
}

export interface Privado {
  /** La carpeta de proyectos, absoluta. */
  carpetaProyectos?: string
  /** El nombre de usuario de Windows. */
  usuario?: string
  /** El correo de git. */
  correo?: string
  /** Los nombres de los otros proyectos, ya sin las palabras comunes (`proyectosDistintivos`). */
  proyectos: string[]
}

/** Lo que dice cada tipo, para mostrarlo sin el texto encontrado. */
export const NOMBRE_DEL_TIPO: Record<TipoDeHallazgo, string> = {
  'carpeta-proyectos': 'la carpeta de proyectos',
  'carpeta-usuario': 'la carpeta de tu usuario',
  'otra-carpeta-usuario': 'la carpeta de otro usuario',
  correo: 'tu correo',
  proyecto: 'el nombre de otro proyecto',
  clave: 'una clave',
  'archivo-sensible': 'un archivo con claves',
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Una ruta escrita con `\`, con `/` o con `\\` (como queda dentro de un texto de JavaScript o JSON). */
function rutaEnTodasSusFormas(ruta: string): string {
  const partes = ruta
    .replace(/[\\/]+$/, '')
    .split(/[\\/]+/)
    .map(esc)
  return partes.join('(?:\\\\\\\\|\\\\|/)')
}

/** Las palabras que cortan un nombre: letras y números de cualquier idioma, para que «Alfa» no esté en «Alfabeto». */
const borde = (s: string) => `(?<![\\p{L}\\p{N}_])${s}(?![\\p{L}\\p{N}_])`

/** Lo que va delante de un nombre en una frase: «mi faro», «the game». */
const DELANTE = /^(?:(?:mis?|tus?|sus?|nuestr[ao]s?|el|la|l[ao]s|un[ao]?s?|my|your|our|the|an?)\s+)+(?=\S)/iu

/**
 * Si un nombre de proyecto es también una forma común de hablar: una sola palabra del diccionario, con o sin un «mi» o
 * un «el» delante. Dos palabras propias («Alfa Studio») ya no se juntan por casualidad.
 */
export function esNombreComun(nombre: string): boolean {
  const palabra = nombre.trim().replace(DELANTE, '')
  return /^\p{L}+$/u.test(palabra) && esDeDiccionario(palabra)
}

/** Cómo se escribe como nombre: tal cual; si va todo en minúsculas, con mayúscula en cada palabra. */
const comoNombre = (nombre: string) =>
  nombre === nombre.toLowerCase() ? nombre.replace(/(?<!\p{L})\p{L}/gu, (l) => l.toUpperCase()) : nombre

/**
 * Qué de lo encontrado es de verdad el nombre de un proyecto (T-412). Uno distintivo cuenta escrito de cualquier forma;
 * uno común, solo escrito como nombre: con «Mi Faro», «mi faro» es una frase. En la duda («Cebra» al empezar una
 * oración) cuenta: frenar de más se corrige, publicar de más no.
 */
function valeComoProyecto(proyectos: string[]): (encontrado: string) => boolean {
  const comunes = new Map<string, Set<string>>()
  for (const n of proyectos.filter(esNombreComun)) {
    const clave = n.toLowerCase()
    comunes.set(clave, (comunes.get(clave) ?? new Set()).add(comoNombre(n)))
  }
  return (encontrado) => comunes.get(encontrado.toLowerCase())?.has(encontrado) ?? true
}

export function reglasDeRepaso(p: Privado): Regla[] {
  const reglas: Regla[] = []
  if (p.carpetaProyectos)
    reglas.push({
      tipo: 'carpeta-proyectos',
      re: new RegExp(rutaEnTodasSusFormas(p.carpetaProyectos), 'giu'),
      frena: true,
    })
  if (p.usuario)
    reglas.push({
      tipo: 'carpeta-usuario',
      re: new RegExp(
        `[A-Za-z]:(?:\\\\\\\\|\\\\|/)Users(?:\\\\\\\\|\\\\|/)${esc(p.usuario)}(?![\\p{L}\\p{N}_])`,
        'giu',
      ),
      frena: true,
    })
  // La de otro usuario (no la tuya, que ya frena, ni las de ejemplo).
  const comunes = [
    'Public',
    'Default',
    'runneradmin',
    'USERNAME',
    'username',
    'name',
    'user',
    ...(p.usuario ? [esc(p.usuario)] : []),
  ]
  reglas.push({
    tipo: 'otra-carpeta-usuario',
    re: new RegExp(
      `[A-Za-z]:(?:\\\\\\\\|\\\\|/)Users(?:\\\\\\\\|\\\\|/)(?!(?:${comunes.join('|')})(?![A-Za-z0-9._-]))[A-Za-z0-9][A-Za-z0-9._-]+`,
      'gi',
    ),
    frena: false,
  })
  if (p.correo) reglas.push({ tipo: 'correo', re: new RegExp(esc(p.correo), 'gi'), frena: true })
  const proyectos = [...new Set(p.proyectos)].sort((a, b) => b.length - a.length)
  if (proyectos.length)
    reglas.push({
      tipo: 'proyecto',
      re: new RegExp(borde(`(?:${proyectos.map(esc).join('|')})`), 'giu'),
      vale: valeComoProyecto(proyectos),
      frena: true,
    })
  reglas.push({
    tipo: 'clave',
    re: /\b(?:ghp_[A-Za-z0-9]{36}|gho_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{60,}|sk-ant-[A-Za-z0-9_-]{32,}|sk-[A-Za-z0-9_-]{32,}|AKIA[0-9A-Z]{16})\b|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----\s*[A-Za-z0-9+/=]{20}/g,
    frena: true,
  })
  return reglas
}

/** Lo que encuentra, ordenado por lo que frena primero y después por cuántas veces. Sin el texto encontrado. */
export function repasar(textos: TextoARepasar[], reglas: Regla[]): Hallazgo[] {
  const hallazgos: Hallazgo[] = []
  for (const { archivo, texto, frena = true } of textos)
    for (const r of reglas) {
      const { vale } = r
      const encontrados = texto.match(r.re) ?? []
      const veces = vale ? encontrados.filter((e) => vale(e)).length : encontrados.length
      if (veces) hallazgos.push({ tipo: r.tipo, archivo, veces, frena: frena && r.frena })
    }
  return hallazgos.sort((a, b) => Number(b.frena) - Number(a.frena) || b.veces - a.veces)
}

/**
 * Los nombres de proyectos que vale la pena buscar: de 4 letras o más y que no aparecen en lo de terceros (el código
 * de las dependencias): ahí son palabras comunes («Scripts», «Tests») y buscarlos frenaría por cualquier cosa (S-12).
 */
export function proyectosDistintivos(nombres: string[], terceros: string): string[] {
  return [...new Set(nombres.map((n) => n.trim()))].filter(
    (n) => n.length >= 4 && !new RegExp(borde(esc(n)), 'iu').test(terceros),
  )
}

/** Cambia el nombre de otro proyecto por «otro proyecto» (los mensajes de commit que lleva lo armado, T-205). */
export function taparProyectos(texto: string, proyectos: string[]): string {
  const regla = reglasDeRepaso({ proyectos }).find((r) => r.tipo === 'proyecto')
  return regla ? texto.replace(regla.re, (e) => (regla.vale?.(e) === false ? e : 'otro proyecto')) : texto
}

/** «el nombre de otro proyecto, 2 veces, en `out/main/index.js`»: lo que se muestra de un hallazgo. */
export function describirHallazgo(h: Hallazgo): string {
  return `${NOMBRE_DEL_TIPO[h.tipo]}, ${h.veces === 1 ? 'una vez' : `${h.veces} veces`}, en ${h.archivo}`
}

/**
 * El texto de un archivo cualquiera para el repaso: como UTF-8 y como UTF-16 (las rutas dentro de los binarios de
 * Windows van en UTF-16). Leído de las dos formas, un texto no se cuenta dos veces: lo UTF-8 leído como UTF-16 (y al
 * revés) no forma palabras.
 */
export function textoDeBytes(bytes: Uint8Array): string {
  const b = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  if (b.length < 2) return b.toString('utf8')
  // Las dos alineaciones: una cadena UTF-16 puede empezar en un byte impar del archivo.
  return [b.toString('utf8'), b.toString('utf16le'), b.subarray(1).toString('utf16le')].join('\n')
}

/** Los tramos en que se lee un archivo grande, con un solape para que nada quede cortado entre dos. */
export function tramos(
  largo: number,
  tramo = 16 * 1024 * 1024,
  solape = 4096,
): { desde: number; hasta: number }[] {
  if (largo <= tramo) return [{ desde: 0, hasta: largo }]
  const r: { desde: number; hasta: number }[] = []
  for (let desde = 0; desde < largo; desde += tramo - solape) {
    const hasta = Math.min(largo, desde + tramo)
    r.push({ desde, hasta })
    if (hasta === largo) break
  }
  return r
}

/** Los archivos con nombre de clave (`.env`, `.pem`, `id_rsa`…): frenan en lo propio, en lo de terceros avisan. */
export function repasarNombres(archivos: { archivo: string; frena?: boolean }[]): Hallazgo[] {
  return archivos
    .filter(({ archivo }) => tieneClaves(archivo.replace(/\\/g, '/')))
    .map(({ archivo, frena = true }) => ({ tipo: 'archivo-sensible' as const, archivo, veces: 1, frena }))
}

/**
 * De quién es un archivo de una app armada con electron-builder, por su ruta dentro de la carpeta instalada
 * (`resources/app.asar/out/main/index.js`): propio es lo de `resources/` fuera de cualquier `node_modules/` y del
 * `default_app.asar` y el `elevate.exe` de Electron; lo demás (los `.exe`, `.dll` y `.pak` de Electron y las
 * dependencias) es de terceros, que solo avisa.
 */
export function origenEnLaApp(ruta: string): 'propio' | 'terceros' {
  const r = ruta.replace(/\\/g, '/').replace(/^\/+/, '')
  if (!/^resources\//i.test(r)) return 'terceros'
  if (/(?:^|\/)node_modules\//i.test(r)) return 'terceros'
  if (/^resources\/(?:default_app\.asar|elevate\.exe)(?:\/|$)/i.test(r)) return 'terceros'
  return 'propio'
}

/**
 * De quién es un archivo de adentro de un APK (D-338 › Lo que se sube): `res/`, el manifiesto y lo que no es código de
 * `assets/` (las páginas, los datos) son propios; el código (`classes*.dex`, y el `.js` de `assets/` en las apps hechas
 * con web) lleva lo propio empaquetado junto con sus bibliotecas (`codigo`: las rutas, el correo y las claves frenan;
 * los nombres de proyectos, que ahí también son palabras comunes como «Scripts», solo avisan, D-345); lo demás
 * (`lib/`, `kotlin/`, `META-INF/`…) es de terceros.
 */
export function origenEnElApk(ruta: string): 'propio' | 'codigo' | 'terceros' {
  const r = ruta.replace(/\\/g, '/').replace(/^\/+/, '')
  if (/^classes\d*\.dex$/i.test(r)) return 'codigo'
  if (/^assets\/.*\.(?:m?js|cjs)$/i.test(r)) return 'codigo'
  if (/^(?:assets|res)\//i.test(r) || /^AndroidManifest\.xml$/i.test(r)) return 'propio'
  return 'terceros'
}

/** Lo que va al registro: cuántos hallazgos de cada tipo y cuántos frenan; nunca los archivos ni lo encontrado. */
export function resumenDelRepaso(hallazgos: Hallazgo[]): {
  frenan: number
  avisan: number
  tipos: Partial<Record<TipoDeHallazgo, number>>
} {
  const tipos: Partial<Record<TipoDeHallazgo, number>> = {}
  for (const h of hallazgos) tipos[h.tipo] = (tipos[h.tipo] ?? 0) + h.veces
  return {
    frenan: hallazgos.filter((h) => h.frena).length,
    avisan: hallazgos.filter((h) => !h.frena).length,
    tipos,
  }
}
