// La papelera de las copias en paralelo (T-340, D-407, `modulos/paralelo/director.md` › 5): lo que se calcula sin tocar
// el disco. Al cerrar una copia, lo que git ignora y alguien hizo ahí (un modelo, un nivel) va un mes a la papelera,
// porque git no tiene otra versión. Lo que se vuelve a generar no se guarda.
import type { EnPapelera } from '../../compartido/puente'
import { esRegenerable } from './regenerables'

const DIA_MS = 24 * 60 * 60_000
/** Cuánto queda cada cosa en la papelera. */
export const DIAS_EN_PAPELERA = 30
/** Con la papelera llena, lo que lleva menos que esto no se borra para hacer lugar. */
export const DIAS_INTOCABLES = 7
/** Cuánto puede ocupar la papelera entre todos los proyectos. */
export const TOPE_PAPELERA = 20 * 1024 ** 3
/** Cuántos nombres de archivos se anotan de cada copia (la carpeta los tiene todos). */
export const MAXIMO_NOMBRES = 40

/** Lo anotado de una copia cerrada: `<papelera>/<proyecto>/<id>.json`, al lado de la carpeta `<id>` con los archivos. */
export interface FichaPapelera extends EnPapelera {
  proyecto: string
  /** Cuándo se le dijo por primera vez a la IA del proyecto. */
  dicha?: number
  /** Es la copia de antes de dar la carpeta a este encargo (T-339), no lo que quedó al cerrar una copia. */
  antes?: string
}

const SALIDAS_NODE = new Set(['release', 'release-tmp', 'test-results', 'playwright-report'])
const DE_UNREAL = new Set(['intermediate', 'deriveddatacache', 'binaries'])
/** De `Saved` de Unreal, lo que el motor vuelve a hacer; las partidas y los autoguardados se cuidan. */
const DE_SAVED = new Set(['cooked', 'stagedbuilds', 'logs', 'shaderdebuginfo', 'crashes'])
const ARCHIVOS_DE_PASO = /(\.tsbuildinfo|\.pyc)$|^(\.eslintcache|thumbs\.db|desktop\.ini|\.ds_store)$/i

/** Si un archivo suelto es de paso (una caché, algo de Windows). */
export function esDePaso(nombre: string): boolean {
  return ARCHIVOS_DE_PASO.test(nombre)
}

/**
 * Si una carpeta ignorada se vuelve a generar. Por su nombre y lo que tiene al lado, como al eliminar un proyecto
 * (D-006), más los motores de juego: un `build` sin nada que lo arme al lado se guarda. Ante la duda, se guarda.
 * @param alLado lo que hay en la carpeta que la contiene (archivos y carpetas).
 * @param arriba lo que hay una carpeta más arriba.
 */
export function seVuelveAGenerar(c: {
  nombre: string
  propios: string[]
  alLado: string[]
  padre: string
  arriba: string[]
}): boolean {
  const n = c.nombre.toLowerCase()
  if (n === 'node_modules' || n === '.tmp') return true
  const alLado = c.alLado.map((a) => a.toLowerCase())
  const hay = (lista: string[], ...fines: string[]) => lista.some((a) => fines.some((f) => a.endsWith(f)))
  if (SALIDAS_NODE.has(n) && alLado.includes('package.json')) return true
  if (DE_UNREAL.has(n) && hay(alLado, '.uproject', '.uplugin')) return true
  if (DE_SAVED.has(n) && c.padre.toLowerCase() === 'saved')
    return hay(
      c.arriba.map((a) => a.toLowerCase()),
      '.uproject',
    )
  if (n === '.godot' && alLado.includes('project.godot')) return true
  if (n === 'library' && alLado.includes('projectsettings')) return true
  if ((n === 'bin' || n === 'obj') && hay(alLado, '.csproj')) return true
  if ((n === 'build' || n === '.gradle') && hay(alLado, 'build.gradle', 'build.gradle.kts')) return true
  return esRegenerable({
    nombre: c.nombre,
    archivosDelPadre: c.alLado,
    archivosPropios: c.propios,
    ignoradaPorGit: true,
  })
}

/** Las rutas ignoradas de `git status --porcelain -z --ignored=matching` (las carpetas, sin la barra del final). */
export function ignoradasDeEstado(texto: string): string[] {
  return texto.split('\0').flatMap((l) => (l.startsWith('!! ') ? [l.slice(3).replace(/\/+$/, '')] : []))
}

/** Lo que git no tiene guardado, de la misma salida: lo ignorado y lo cambiado o nuevo sin commit (la ruta de ahora). */
export function sinGitDeEstado(texto: string): string[] {
  const partes = texto.split('\0')
  const salen: string[] = []
  for (let i = 0; i < partes.length; i++) {
    const l = partes[i] ?? ''
    if (l.length < 4) continue
    salen.push(l.slice(3).replace(/\/+$/, ''))
    // En un renombre o una copia, la entrada que sigue es la ruta vieja.
    if (/^(?:[RC].|.[RC])/.test(l)) i++
  }
  return salen
}

/** Si un archivo es de un nivel del juego: la copia de antes los guarda siempre. Los autoguardados de Unreal, no. */
export function esNivel(ruta: string): boolean {
  if (/(?:^|\/)saved\//i.test(ruta)) return false
  return (
    /\.(?:umap|unity|tscn|scn)$/i.test(ruta) ||
    /_builtdata\.uasset$/i.test(ruta) ||
    /\/__external(?:actors|objects)__\//i.test(ruta)
  )
}

/** El nombre de la copia de antes de una entrega: uno por turno, así la segunda no pisa la primera. */
export function idDeAntes(frente: string, encargo: string, desde: number): string {
  return `${idEnPapelera(`${frente}-${encargo}`, desde)}-${String(new Date(desde).getMilliseconds()).padStart(3, '0')}`
}

/** El nombre de la carpeta de una copia en la papelera: siempre el mismo para la misma copia, así un reintento no la repite. */
export function idEnPapelera(frente: string, desde: number): string {
  const d = new Date(desde)
  const dos = (n: number) => String(n).padStart(2, '0')
  return `${frente}-${d.getFullYear()}${dos(d.getMonth() + 1)}${dos(d.getDate())}-${dos(d.getHours())}${dos(d.getMinutes())}${dos(d.getSeconds())}`
}

/** Hasta cuándo está algo que entró en `cuando`. */
export const venceEn = (cuando: number): number => cuando + DIAS_EN_PAPELERA * DIA_MS

/**
 * Qué se borra para que entren `bytes`: lo vencido y, si no alcanza, lo más viejo que lleva más de una semana. `entra`
 * es false si ni así alcanza; con la papelera vacía entra siempre (los archivos ya están en el mismo disco), salvo que
 * se copien de verdad (`deVerdad`), que sí ocupan.
 */
export function hacerLugar<T extends { cuando: number; bytes: number }>(
  fichas: readonly T[],
  bytes: number,
  ahora: number,
  tope: number,
  deVerdad = false,
): { sobran: T[]; entra: boolean } {
  const sobran = fichas.filter((f) => venceEn(f.cuando) <= ahora)
  const quedan = fichas.filter((f) => !sobran.includes(f)).sort((a, b) => a.cuando - b.cuando)
  let ocupa = quedan.reduce((t, f) => t + f.bytes, 0)
  const viejas: T[] = []
  while (ocupa + bytes > tope && quedan[0] && ahora - quedan[0].cuando > DIAS_INTOCABLES * DIA_MS) {
    const f = quedan.shift() as T
    viejas.push(f)
    ocupa -= f.bytes
  }
  if (ocupa + bytes <= tope || (quedan.length === 0 && !deVerdad))
    return { sobran: [...sobran, ...viejas], entra: true }
  // Si no entra igual, lo viejo no se borra en vano.
  return { sobran, entra: false }
}

/** La ficha leída de su archivo; null si no se entiende. */
export function leerFichaPapelera(texto: string): FichaPapelera | null {
  try {
    const j = JSON.parse(texto) as Record<string, unknown>
    const esTexto = (v: unknown): v is string => typeof v === 'string' && v !== ''
    const esNumero = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
    if (![j.id, j.proyecto, j.frente].every(esTexto)) return null
    if (![j.cuando, j.vence, j.archivos, j.bytes].every(esNumero)) return null
    return {
      id: j.id as string,
      proyecto: j.proyecto as string,
      frente: j.frente as string,
      cuando: j.cuando as number,
      vence: j.vence as number,
      archivos: j.archivos as number,
      bytes: j.bytes as number,
      nombres: Array.isArray(j.nombres) ? j.nombres.filter(esTexto) : [],
      ...(j.descartada === true ? { descartada: true } : {}),
      ...(esNumero(j.dicha) ? { dicha: j.dicha } : {}),
      ...(esTexto(j.antes) ? { antes: j.antes } : {}),
    }
  } catch {
    return null
  }
}

/**
 * Lo que la IA del proyecto todavía no contó: lo que no se le dijo, o lo dicho sin un commit de `estado.md` después. Un
 * commit de antes de decírselo no cuenta: la copia se pudo cerrar mientras ella trabajaba (lo encontró el evaluador).
 */
export function sinContar<T extends FichaPapelera>(fichas: readonly T[], ultimoEstado: number | null): T[] {
  if (ultimoEstado === null) return []
  return fichas.filter((f) => !f.descartada && !f.antes && (f.dicha === undefined || f.dicha > ultimoEstado))
}

/** Lo que se suma a la instrucción del chat del proyecto: qué quedó en la papelera al cerrar copias, y dónde. */
export function instruccionPapelera(nuevas: readonly (FichaPapelera & { carpeta: string })[]): string | null {
  if (nuevas.length === 0) return null
  const cada = nuevas.map((f) => {
    const nombres = f.nombres.slice(0, 8).map((n) => `\`${n}\``)
    const mas = f.archivos - nombres.length
    return `${f.frente}, en \`${f.carpeta}\`: ${nombres.join(', ')}${mas > 0 ? ` y ${mas} más` : ''}`
  })
  return (
    'Al cerrar copias en paralelo quedaron en la papelera de Iridium archivos que git ignora y nadie llevó al ' +
    `proyecto (${cada.join('; ')}). Si alguno es trabajo que el proyecto necesita, cópialo a la misma ruta del ` +
    'proyecto sin pisar uno distinto, y cuéntalo en el `estado.md` general.'
  )
}
