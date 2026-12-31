// La papelera de las copias en paralelo (T-340, D-407, `modulos/paralelo/director.md` › 5): lo que se calcula sin tocar
// el disco. Al cerrar una copia, lo que git ignora y alguien hizo ahí (un modelo, un nivel) va un mes a la papelera,
// porque git no tiene otra versión. Lo que se vuelve a generar no se guarda.
import type { VezBorrada } from '../../compartido/encargos-vista'
import type { EnPapelera } from '../../compartido/puente'
import { esRegenerable } from './regenerables'

const DIA_MS = 24 * 60 * 60_000
/** Cuánto queda cada cosa en la papelera. */
export const DIAS_EN_PAPELERA = 30
/** Con la papelera llena, primero se borra lo que lleva más que esto; de lo demás, solo copias de antes (T-407). */
export const DIAS_INTOCABLES = 7
/** Cuántas de las últimas de cada proyecto no se borran nunca para hacer lugar (T-407). */
export const RECIENTES = 3
/** De cada encargo abierto se cuidan la primera y estas últimas; las del medio se pueden borrar solas (T-429). */
export const ULTIMAS_DEL_ENCARGO = 2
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

/** Desde qué parte del tope se dice quién ocupa más (T-431). */
const CERCA_DEL_TOPE = 0.8

/** El encargo cuyas copias de antes ocupan más, con la papelera cerca de su tope. */
export interface OcupaMas {
  proyecto: string
  encargo: string
  /** Lo que ocupan todas las suyas; lo que comparten entre ellas, una vez. */
  bytes: number
  copias: number
  /** Lo que ocupa la papelera entera. */
  total: number
  tope: number
}

/** Si lo que dicen las fichas, sin contar lo compartido, ya alcanza para estar cerca: si no, no hace falta medir. */
export const puedeEstarCerca = (fichas: readonly Ocupa[], tope: number): boolean =>
  fichas.reduce((t, f) => t + f.bytes, 0) >= tope * CERCA_DEL_TOPE

/** Quién ocupa más; null lejos del tope, o si nada es de un encargo. */
export function elQueMasOcupa(fichas: readonly EnLista[], tope: number): OcupaMas | null {
  const total = new Cuenta()
  for (const f of fichas) total.sumar(f)
  if (total.total < tope * CERCA_DEL_TOPE) return null
  const suyas = new Map<string, { proyecto: string; encargo: string; copias: number; cuenta: Cuenta }>()
  for (const f of fichas) {
    // Las vacías (lo suyo ya va en `arma`) no ocupan: tampoco se cuentan.
    if (f.antes === undefined || f.proyecto === undefined || f.bytes === 0) continue
    const k = `${f.proyecto.toLowerCase()}|${f.antes}`
    const s = suyas.get(k) ?? { proyecto: f.proyecto, encargo: f.antes, copias: 0, cuenta: new Cuenta() }
    s.cuenta.sumar(f)
    s.copias++
    suyas.set(k, s)
  }
  const [mas] = [...suyas.values()].sort((a, b) => b.cuenta.total - a.cuenta.total)
  if (!mas?.cuenta.total) return null
  const { cuenta, ...de } = mas
  return { ...de, bytes: cuenta.total, total: total.total, tope }
}

/** Lo que hace falta de una copia para saber si se puede borrar sola. */
export interface EnLista extends Ocupa {
  proyecto?: string
  /** El encargo del que es copia de antes; sin esto, es lo que quedó al cerrar una copia. */
  antes?: string
}

/** Si una copia de antes es de un encargo que sigue abierto; `sin-saber`, si no se pudo leer: se cuida siempre. */
export type EsAbierta<T> = (f: T) => boolean | 'sin-saber'

/** Dónde entra una copia nueva. */
export interface ParaHacerLugar<T> {
  /** Lo que la copia nueva usa de las que ya están: borrar esas no lo libera. */
  comparte?: ReadonlyMap<string, number>
  abierta?: EsAbierta<T>
  /** También lo que Iridium no borra solo: para decirle al usuario qué puede borrar él. */
  aMano?: boolean
}

/** Del más viejo al más nuevo. */
const porFecha = (a: Ocupa, b: Ocupa) => a.cuando - b.cuando

/** Las copias de antes de cada encargo abierto, de la más vieja a la más nueva. */
export function porEncargoAbierto<T extends EnLista>(fichas: readonly T[], abierta: EsAbierta<T>): T[][] {
  const grupos = new Map<string, T[]>()
  for (const f of fichas.toSorted(porFecha)) {
    if (f.antes === undefined || abierta(f) !== true) continue
    const k = `${f.proyecto?.toLowerCase() ?? ''}|${f.antes}`
    grupos.set(k, [...(grupos.get(k) ?? []), f])
  }
  return [...grupos.values()]
}

/**
 * Lo que Iridium puede borrar solo para hacer lugar, en el orden en que lo borra (T-407): lo de más de una semana y,
 * después, las copias de antes de esta semana. Nunca las `RECIENTES` últimas de cada proyecto (las de antes y lo que quedó
 * al cerrar, por separado: unas no dejan sin cuidar a las otras) ni, de cada encargo abierto, la primera (cómo estaba el
 * proyecto antes de que empezara) y las `ULTIMAS_DEL_ENCARGO` (T-429): cuidarlas todas dejaba que uno solo llenara la
 * papelera. Lo que quedó al cerrar una copia puede ser trabajo que nadie entregó: conserva su semana. Lo vencido va aparte.
 */
export function seBorranSolas<T extends EnLista>(
  fichas: readonly T[],
  ahora: number,
  abierta: EsAbierta<T> = () => false,
): T[] {
  const vivas = fichas.filter((f) => venceEn(f.cuando) > ahora).sort(porFecha)
  const cuidadas = new Set([
    ...vivas.filter((f) => f.antes !== undefined && abierta(f) === 'sin-saber'),
    ...porEncargoAbierto(vivas, abierta).flatMap((g) => [...g.slice(0, 1), ...g.slice(-ULTIMAS_DEL_ENCARGO)]),
  ])
  const vistas = new Map<string, number>()
  const libres = vivas
    .toReversed()
    .filter((f) => {
      const grupo = `${f.antes === undefined}|${f.proyecto?.toLowerCase() ?? ''}`
      const n = (vistas.get(grupo) ?? 0) + 1
      vistas.set(grupo, n)
      return n > RECIENTES && !cuidadas.has(f)
    })
    .reverse()
  const deLaSemana = (f: T) => ahora - f.cuando <= DIAS_INTOCABLES * DIA_MS
  return [
    ...libres.filter((f) => !deLaSemana(f)),
    ...libres.filter((f) => deLaSemana(f) && f.antes !== undefined),
  ]
}

/**
 * Qué se borra para que entren `bytes`: lo vencido y, si no alcanza, lo justo de `seBorranSolas`. `entra` es false si ni
 * así alcanza, y entonces no se borra nada más que lo vencido; con la papelera vacía entra siempre (los archivos ya están
 * en el mismo disco), salvo que se copien de verdad (`deVerdad`), que sí ocupan.
 */
export function hacerLugar<T extends EnLista>(
  fichas: readonly T[],
  bytes: number,
  ahora: number,
  tope: number,
  deVerdad = false,
  { comparte, abierta, aMano = false }: ParaHacerLugar<T> = {},
): { sobran: T[]; entra: boolean } {
  const sobran = fichas.filter((f) => venceEn(f.cuando) <= ahora)
  const vivas = fichas.filter((f) => !sobran.includes(f))
  const solas = seBorranSolas(fichas, ahora, abierta)
  // A mano, primero lo que solo sirve para volver atrás; lo que quedó al cerrar puede ser trabajo sin entregar.
  const resto = aMano ? vivas.filter((f) => !solas.includes(f)).sort(porFecha) : []
  const candidatas = [
    ...solas,
    ...resto.filter((f) => f.antes !== undefined),
    ...resto.filter((f) => f.antes === undefined),
  ]
  const cuenta = new Cuenta()
  if (comparte) cuenta.sumar({ cuando: ahora, bytes: 0, partes: comparte })
  for (const f of vivas) cuenta.sumar(f)
  const sacadas: T[] = []
  for (const f of candidatas) {
    if (cuenta.total + bytes <= tope) break
    sacadas.push(f)
    cuenta.sacar(f)
  }
  if (cuenta.total + bytes > tope && (sacadas.length < vivas.length || deVerdad))
    // Si no entra igual, nada se borra en vano.
    return { sobran, entra: false }
  // Las justas: la que no hacía falta (chica, o que comparte todo con otra que queda) vuelve, la última en salir primero.
  const vuelven = new Set<T>()
  for (const f of sacadas.toReversed()) {
    cuenta.sumar(f)
    if (cuenta.total + bytes <= tope) vuelven.add(f)
    else cuenta.sacar(f)
  }
  return { sobran: [...sobran, ...sacadas.filter((f) => !vuelven.has(f))], entra: true }
}

/** Cuánto libera de verdad borrar cada una de `sobran`, en ese orden: lo que comparte con otra que queda, nada. */
export function cuantoLibera<T extends Ocupa>(
  fichas: readonly T[],
  sobran: readonly T[],
  comparte?: ReadonlyMap<string, number>,
): number[] {
  const cuenta = new Cuenta()
  if (comparte) cuenta.sumar({ cuando: 0, bytes: 0, partes: comparte })
  for (const f of fichas) cuenta.sumar(f)
  return sobran.map((f) => cuenta.sacar(f))
}

/** Por qué está frenado un encargo cuando su copia de antes no entra (T-382, T-407). */
export const PAPELERA_LLENA = 'Frenado porque la papelera de Iridium está llena'

const NO_CABE = 'Frenado porque su copia de seguridad es más grande que la papelera de Iridium'

/** Lo que se le cuenta al usuario cuando la copia de antes de una entrega no entra (T-382). */
export interface PapeleraSinLugar {
  /** Los bytes nuevos que hacen falta. */
  pide: number
  tope: number
  /** Lo que alcanza con que borre él, de lo que Iridium no borra solo (`<proyecto>\<copia>`); vacía si ni así entra. */
  borrar: string[]
  /** De esas, las que quedaron al cerrar una copia: pueden tener trabajo que nadie entregó. */
  mirar?: string[]
  /** Cuándo se hace lugar sola, a más tardar, si nadie la toca; sin esto, nunca. */
  sola?: number
}

/**
 * Qué puede hacer el usuario cuando borrar solo no alcanza, y hasta cuándo esperaría si no hace nada.
 * @param otros los bytes que esperan los demás encargos frenados por lo mismo.
 */
export function queHacerSinLugar<T extends EnLista>(
  fichas: readonly T[],
  bytes: number,
  ahora: number,
  tope: number,
  nombre: (f: T) => string,
  {
    comparte,
    abierta,
    otros = 0,
    deVerdad = true,
  }: Pick<ParaHacerLugar<T>, 'comparte' | 'abierta'> & { otros?: number; deVerdad?: boolean } = {},
): PapeleraSinLugar {
  const como = { ...(comparte ? { comparte } : {}), ...(abierta ? { abierta } : {}) }
  const aMano = (b: number) => hacerLugar(fichas, b, ahora, tope, deVerdad, { ...como, aMano: true })
  // Con otros esperando lo mismo, se pide de una vez el lugar de todos; si juntos no entran, el de este.
  const hacen = otros > 0 && aMano(bytes + otros).entra ? bytes + otros : bytes
  const ya = aMano(hacen)
  const base = { pide: bytes, tope }
  if (!ya.entra) return { ...base, borrar: [] }
  // La última que hay que soltar es la que marca el día: cumple su semana o, si está entre las cuidadas, su mes.
  const sola = fichas
    .flatMap((f) => [f.cuando + DIAS_INTOCABLES * DIA_MS + 1, venceEn(f.cuando)])
    .filter((c) => c > ahora)
    .sort((a, b) => a - b)
    .find((c) => hacerLugar(fichas, hacen, c, tope, deVerdad, como).entra)
  // Se le pide lo que Iridium no borra; lo demás se va solo si eso alcanza. Al borrar él las últimas de un proyecto, las
  // que siguen pasan a serlo y ya no se van solas: esas también se le piden.
  const solas = seBorranSolas(fichas, ahora, abierta)
  const todas = ya.sobran.filter((f) => venceEn(f.cuando) > ahora)
  const pedidas = new Set(todas.filter((f) => !solas.includes(f)))
  for (const f of todas) {
    const quedan = fichas.filter((x) => !pedidas.has(x))
    if (hacerLugar(quedan, hacen, ahora, tope, deVerdad, como).entra) break
    pedidas.add(f)
  }
  const suyas = todas.filter((f) => pedidas.has(f))
  const mirar = suyas.filter((f) => f.antes === undefined).map(nombre)
  return {
    ...base,
    borrar: suyas.map(nombre),
    ...(mirar.length ? { mirar } : {}),
    ...(sola ? { sola } : {}),
  }
}

/** Un tamaño como se le dice al usuario. */
export const enGB = (bytes: number): string =>
  `${(bytes / 1024 ** 3).toLocaleString('es', { maximumFractionDigits: 1 })} GB`

/** Por qué está frenado, en su renglón. Con una copia más grande que la papelera, decir «está llena» mandaría a borrar en vano. */
export const porQueNoEntra = (f: PapeleraSinLugar): string => (f.borrar.length ? PAPELERA_LLENA : NO_CABE)

const entreComillas = (xs: readonly string[]) => xs.map((x) => `«${x}»`).join(', ')

/** De lo que hay que borrar, lo que conviene abrir antes. */
function mirarAntes(f: PapeleraSinLugar): string {
  const m = (f.mirar ?? []).filter((x) => f.borrar.includes(x))
  if (!m.length) return ''
  return m.length === 1
    ? ` Antes de borrar ${entreComillas(m)}, ábrela: quedó al cerrar la copia de un frente y puede tener trabajo que no está en el proyecto.`
    : ` Antes de borrar ${entreComillas(m)}, ábrelas: quedaron al cerrar la copia de un frente y pueden tener trabajo que no está en el proyecto.`
}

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
  const dia = f.sola
    ? ` Si no borras nada, esperan como mucho hasta el ${new Date(f.sola).toLocaleDateString('es', { day: 'numeric', month: 'long' })}, cuando se hace lugar solo.`
    : ''
  return (
    `${que}Cuando falta lugar borra solo las viejas, pero esta vez no alcanza. Lo que no borra sin ti son las ` +
    `${RECIENTES} últimas de cada proyecto, la primera y las ${ULTIMAS_DEL_ENCARGO} últimas de cada encargo abierto, y lo ` +
    'que quedó esta semana al cerrar una copia. ' +
    `Abre la papelera y borra ${n === 1 ? 'esta copia' : `estas ${n} copias`}: ${entreComillas(f.borrar)}. El proyecto ` +
    `no cambia; lo que pierdes es poder volver a como estaba ese día.${mirarAntes(f)} Después siguen solos, en unos ` +
    `minutos.${dia}${grande}`
  )
}

/** Por qué no se pudo cerrar una copia y qué puede hacer el usuario: lo que tiene sigue ahí. */
export const comoCerrarla = (f: PapeleraSinLugar): string =>
  `La papelera está llena y borrar solo lo viejo no alcanza. Ábrela y borra ${entreComillas(f.borrar)}: la copia sigue ` +
  `entera.${mirarAntes(f)}`

// ── Lo que se borró solo (T-407) ─────────────────────────────────────────────────────────────────────────────────

/** Una copia que Iridium borró para hacer lugar, como queda anotada. */
export interface Borrada {
  proyecto: string
  id: string
  frente: string
  /** De cuándo era. */
  cuando: number
  antes?: string
  borrada: number
  /** Los bytes que liberó de verdad. */
  libero: number
  /** Para qué hizo falta el lugar: un encargo o, sin él, lo que quedó al cerrar la copia de un frente. */
  para: { proyecto: string; frente: string; encargo?: string }
}

/** Lo anotado; lo que no se entiende no está. */
export function leerBorradas(texto: string): Borrada[] {
  let j: unknown
  try {
    j = JSON.parse(texto)
  } catch {
    return []
  }
  const esTexto = (v: unknown): v is string => typeof v === 'string' && v !== ''
  const esNumero = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
  return (Array.isArray(j) ? (j as Partial<Borrada>[]) : []).flatMap((b) => {
    if (!b || typeof b !== 'object' || !b.para || typeof b.para !== 'object') return []
    if (![b.proyecto, b.id, b.frente, b.para.proyecto, b.para.frente].every(esTexto)) return []
    return [b.cuando, b.borrada, b.libero].every(esNumero) ? [b as Borrada] : []
  })
}

/** Lo que sigue a la vista: un mes, como lo que hay en la papelera. */
export const borradasDelMes = (todas: readonly Borrada[], ahora: number): Borrada[] =>
  todas.filter((b) => venceEn(b.borrada) > ahora)

const ultimaCarpeta = (ruta: string) =>
  ruta
    .replace(/[\\/]+$/, '')
    .split(/[\\/]/)
    .at(-1) ?? ruta

/** Para mostrar: cada vez que hizo falta lugar, con lo que se borró; la última primero. */
export function verBorradas(todas: readonly Borrada[], ahora: number): VezBorrada[] {
  const veces = new Map<string, VezBorrada>()
  for (const b of borradasDelMes(todas, ahora)) {
    const k = `${b.borrada}|${b.para.proyecto}|${b.para.encargo ?? b.para.frente}`
    const v = veces.get(k) ?? {
      cuando: b.borrada,
      libero: 0,
      para: b.para.encargo
        ? `para el encargo ${b.para.encargo} de ${ultimaCarpeta(b.para.proyecto)}`
        : `al cerrar una copia de ${ultimaCarpeta(b.para.proyecto)}`,
      copias: [],
    }
    v.libero += b.libero
    v.copias.push({ proyecto: ultimaCarpeta(b.proyecto), id: b.id, cuando: b.cuando, libero: b.libero })
    veces.set(k, v)
  }
  return [...veces.values()].sort((a, b) => b.cuando - a.cuando)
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
