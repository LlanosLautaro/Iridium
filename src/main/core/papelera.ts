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

/** Lo que ocupa una copia. Dos pueden compartir un archivo (D-439): `partes` dice cuáles tiene, por archivo del disco. */
export interface Ocupa {
  cuando: number
  bytes: number
  /** Los bytes de cada archivo del disco que usa; sin esto, no comparte nada y ocupa `bytes`. */
  partes?: ReadonlyMap<string, number>
}

/** La cuenta de lo que ocupan varias copias juntas: lo compartido, una sola vez. */
class Cuenta {
  private readonly usos = new Map<unknown, number>()
  total = 0
  sumar(f: Ocupa): void {
    for (const [k, b] of f.partes ?? [[f, f.bytes] as const]) {
      const n = this.usos.get(k) ?? 0
      if (n === 0) this.total += b
      this.usos.set(k, n + 1)
    }
  }
  /** Devuelve cuánto se liberó. */
  sacar(f: Ocupa): number {
    let libera = 0
    for (const [k, b] of f.partes ?? [[f, f.bytes] as const]) {
      const n = this.usos.get(k) ?? 0
      if (n === 1) libera += b
      this.usos.set(k, n - 1)
    }
    this.total -= libera
    return libera
  }
}

/**
 * Qué se borra para que entren `bytes`: lo vencido y, si no alcanza, lo más viejo que lleva más de una semana. `entra`
 * es false si ni así alcanza; con la papelera vacía entra siempre (los archivos ya están en el mismo disco), salvo que
 * se copien de verdad (`deVerdad`), que sí ocupan.
 * @param comparte lo que la copia nueva usa de las que ya están: borrar esas no lo libera.
 * @param dias desde cuándo se puede borrar algo; solo cambia para decirle al usuario qué alcanza con que borre él.
 */
export function hacerLugar<T extends Ocupa>(
  fichas: readonly T[],
  bytes: number,
  ahora: number,
  tope: number,
  deVerdad = false,
  { comparte, dias = DIAS_INTOCABLES }: { comparte?: ReadonlyMap<string, number>; dias?: number } = {},
): { sobran: T[]; entra: boolean } {
  const sobran = fichas.filter((f) => venceEn(f.cuando) <= ahora)
  const quedan = fichas.filter((f) => !sobran.includes(f)).sort((a, b) => a.cuando - b.cuando)
  const cuenta = new Cuenta()
  if (comparte) cuenta.sumar({ cuando: ahora, bytes: 0, partes: comparte })
  for (const f of quedan) cuenta.sumar(f)
  const viejas: T[] = []
  while (cuenta.total + bytes > tope && quedan[0] && ahora - quedan[0].cuando > dias * DIA_MS) {
    const f = quedan.shift() as T
    viejas.push(f)
    cuenta.sacar(f)
  }
  if (cuenta.total + bytes > tope && (quedan.length > 0 || deVerdad))
    // Si no entra igual, lo viejo no se borra en vano.
    return { sobran, entra: false }
  // Lo que comparte todo con otra que queda no dio lugar: tampoco se borra.
  const enVano = new Set<T>()
  for (const f of [...viejas].reverse()) {
    const antes = cuenta.total
    cuenta.sumar(f)
    if (cuenta.total === antes) enVano.add(f)
    else cuenta.sacar(f)
  }
  return { sobran: [...sobran, ...viejas.filter((f) => !enVano.has(f))], entra: true }
}

/** Qué espera un encargo cuando su copia de antes no entra (T-382). */
export const PAPELERA_LLENA = 'Espera porque la papelera de Iridium está llena'

const NO_CABE = 'Espera porque su copia de seguridad es más grande que la papelera de Iridium'
/** Cuántas carpetas se nombran una por una. */
const MAXIMO_A_BORRAR = 8

/** Lo que se le cuenta al usuario cuando la copia de antes de una entrega no entra (T-382). */
export interface PapeleraSinLugar {
  /** Los bytes nuevos que hacen falta. */
  pide: number
  tope: number
  /** Las que alcanza con borrar, de la más vieja a la más nueva (`<proyecto>\<copia>`); vacía si ni así entra. */
  borrar: string[]
  /** Cuándo se hace lugar sola, si nadie la toca; sin esto, nunca. */
  sola?: number
}

/**
 * Qué puede hacer el usuario, y hasta cuándo esperaría si no hace nada.
 * @param otros los bytes que esperan los demás encargos frenados por lo mismo.
 */
export function queHacerSinLugar<T extends Ocupa>(
  fichas: readonly T[],
  bytes: number,
  ahora: number,
  tope: number,
  comparte: ReadonlyMap<string, number>,
  nombre: (f: T) => string,
  otros = 0,
): PapeleraSinLugar {
  // Con otros esperando lo mismo, se pide de una vez el lugar de todos; si juntos no entran, el de este.
  const suma = otros > 0 && hacerLugar(fichas, bytes + otros, ahora, tope, true, { comparte, dias: -1 }).entra
  const hacen = suma ? bytes + otros : bytes
  const lugar = (cuando: number, dias?: number) =>
    hacerLugar(fichas, hacen, cuando, tope, true, { comparte, ...(dias === undefined ? {} : { dias }) })
  const ya = lugar(ahora, -1)
  const base = { pide: bytes, tope }
  if (!ya.entra) return { ...base, borrar: [] }
  // La última que hay que soltar es la que marca el día.
  const sola = fichas
    .map((f) => f.cuando + DIAS_INTOCABLES * DIA_MS + 1)
    .filter((c) => c > ahora)
    .sort((a, b) => a - b)
    .find((c) => lugar(c).entra)
  return {
    ...base,
    borrar: ya.sobran.filter((f) => venceEn(f.cuando) > ahora).map(nombre),
    ...(sola ? { sola } : {}),
  }
}

/** Un tamaño como se le dice al usuario. */
export const enGB = (bytes: number): string =>
  `${(bytes / 1024 ** 3).toLocaleString('es', { maximumFractionDigits: 1 })} GB`

/** Por qué espera, en su renglón. Con una copia más grande que la papelera, decir «está llena» mandaría a borrar en vano. */
export const porQueNoEntra = (f: PapeleraSinLugar): string => (f.borrar.length ? PAPELERA_LLENA : NO_CABE)

/** Lo que se le dice al usuario, y a la IA de su proyecto: qué pasa y qué puede hacer. De varios, el que más tiene que borrar. */
export function comoHacerLugar(faltas: readonly PapeleraSinLugar[]): string {
  const que =
    'Antes de que un encargo cambie el proyecto, Iridium guarda una copia de seguridad de los archivos que no tienen ' +
    'otra, como modelos o niveles. '
  const f = faltas.filter((x) => x.borrar.length).sort((a, b) => b.borrar.length - a.borrar.length)[0]
  const enorme = faltas.filter((x) => !x.borrar.length).sort((a, b) => b.pide - a.pide)[0]
  const grande = enorme
    ? `${f ? ' Además, hay una' : 'Esta copia es'} de ${enGB(enorme.pide)} y en la papelera entran ${enGB(enorme.tope)}: ahí ` +
      'borrar no alcanza. Pídele a la IA del proyecto que divida ese encargo; mientras tanto, sigue esperando.'
    : ''
  if (!f) return grande && que + grande
  const n = f.borrar.length
  const cuales = f.borrar.slice(0, MAXIMO_A_BORRAR).map((x) => `«${x}»`)
  const mas = n - cuales.length
  const dia = f.sola
    ? ` Si no borras nada, esperan hasta el ${new Date(f.sola).toLocaleDateString('es', { day: 'numeric', month: 'long' })}, cuando se hace lugar solo.`
    : ''
  return (
    `${que}Ya no queda lugar para otra. Abre la papelera y borra ` +
    `${n === 1 ? 'la copia más vieja' : `las ${n} copias más viejas`}: ${cuales.join(', ')}` +
    `${mas > 0 ? ` y las ${mas} que siguen por fecha` : ''}. El proyecto no cambia; lo único que pierdes es poder volver ` +
    `a como estaba ese día. Después siguen solos, en un minuto o dos.${dia}${grande}`
  )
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
