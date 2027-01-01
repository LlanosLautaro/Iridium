// La carpeta Biblioteca (`docs/modulos/plantillas/definicion-biblioteca-aparte.md`, D-429, D-430), sin disco: la huella
// de un archivo, qué archivos son de cada entrada, la comparación de tres (la tuya, la base y la nueva) y lo que dice el
// registro de cambios. El único que escribe es `infra/biblioteca.ts`.
import { createHash } from 'node:crypto'
import { AREAS, sinBom } from './biblioteca.ts'

/** Los archivos que lleva la biblioteca: las entradas, los estilos de un catálogo y las herramientas de una guía. */
export const EXTENSIONES_BIBLIOTECA = ['.md', '.css', '.py'] as const

/** La huella de cada archivo, por su ruta desde la carpeta de la biblioteca, con `/`. */
export type Huellas = Readonly<Record<string, string>>

/**
 * La huella de un texto. No cuentan los finales de línea ni la marca BOM: cambian solos (git, el Bloc de notas) y una
 * entrada que nadie tocó no puede pasar por cambiada.
 */
export function huellaDe(texto: string): string {
  return createHash('sha256')
    .update(sinBom(texto).replaceAll('\r\n', '\n'), 'utf8')
    .digest('hex')
    .slice(0, 32)
}

/** ¿Es un archivo de los que lleva la biblioteca? */
export const esDeBiblioteca = (ruta: string): boolean =>
  EXTENSIONES_BIBLIOTECA.some((e) => ruta.toLowerCase().endsWith(e))

const AREA = `(?:${AREAS.join('|')})`
const ENTRADA = new RegExp(`^${AREA}/[\\w-]+\\.md$`)
const ARCHIVO = new RegExp(`^${AREA}/[\\w-]+/[\\w-]+\\.(?:css|py)$`)
/** Los nombres que Windows se guarda para sí (`con.md` no es un archivo). */
const RESERVADO = /^(?:con|prn|aux|nul|com\d|lpt\d)$/i

/** ¿Es la ruta de una entrada o de un archivo suyo, bien escrita y dentro de la biblioteca? */
export function rutaDeBiblioteca(ruta: string): boolean {
  if (!ENTRADA.test(ruta) && !ARCHIVO.test(ruta)) return false
  return ruta.split('/').every((p) => !RESERVADO.test(p.replace(/\..*$/, '')))
}

/** La entrada de la que es un archivo; una entrada es suya. Entrada y archivos van siempre juntos. */
export function entradaDe(ruta: string): string {
  const partes = ruta.split('/')
  return partes.length > 2 ? `${partes[0]}/${partes[1]}.md` : ruta
}

/** Las huellas, juntas por entrada. */
export function porEntrada(huellas: Huellas): Map<string, Record<string, string>> {
  const r = new Map<string, Record<string, string>>()
  for (const [ruta, huella] of Object.entries(huellas)) {
    const entrada = entradaDe(ruta)
    const suyas = r.get(entrada) ?? {}
    suyas[ruta] = huella
    r.set(entrada, suyas)
  }
  return r
}

/** ¿Dicen lo mismo? Dos entradas que no están, también. */
export function iguales(a: Huellas | null | undefined, b: Huellas | null | undefined): boolean {
  if (!a || !b) return !a && !b
  const [x, y] = [Object.keys(a), Object.keys(b)]
  return x.length === y.length && x.every((r) => a[r] === b[r])
}

/**
 * Qué pasa con una entrada al llegar una biblioteca nueva:
 * - `entra`: la nueva reemplaza a la tuya, que estaba sin tocar, o es una que no tenías;
 * - `sale`: ya no está en la nueva y no la habías tocado;
 * - `espera`: la tocaste y cambió; queda la tuya y la nueva espera;
 * - `misma`: la tuya ya dice lo que la nueva;
 * - `queda`: no se toca (la tuya, o que siga borrada).
 */
export type QuePasa = 'entra' | 'sale' | 'espera' | 'misma' | 'queda'

export interface Fila {
  entrada: string
  que: QuePasa
  tuya: Huellas | null
  nueva: Huellas | null
}

/** La comparación de tres (definición › Cómo se pone al día sin pisar lo tuyo), una entrada con sus archivos por fila. */
export function compararDeTres(tuya: Huellas, base: Huellas, nueva: Huellas): Fila[] {
  const [t, b, n] = [porEntrada(tuya), porEntrada(base), porEntrada(nueva)]
  // Para Windows «Mapas.md» y «mapas.md» son el mismo archivo: una nueva no puede caer encima de otra escrita distinto.
  const enMinusculas = new Set([...t.keys()].map((e) => e.toLowerCase()))
  return [...new Set([...t.keys(), ...b.keys(), ...n.keys()])].sort().map((entrada) => {
    const [mia, suya, otra] = [t.get(entrada) ?? null, b.get(entrada) ?? null, n.get(entrada) ?? null]
    const que = (): QuePasa => {
      if (!mia) {
        // Con base y sin la tuya, la borraste: sigue borrada, cambie o no.
        if (suya || !otra) return 'queda'
        return enMinusculas.has(entrada.toLowerCase()) ? 'espera' : 'entra'
      }
      if (iguales(mia, otra)) return 'misma'
      if (iguales(mia, suya)) return otra ? 'entra' : 'sale'
      if (!otra || iguales(otra, suya)) return 'queda'
      return 'espera'
    }
    return { entrada, que: que(), tuya: mia, nueva: otra }
  })
}

/**
 * La base después de aplicar las filas: lo que entró (o ya decía lo mismo) pasa a ser la base, lo que salió deja de
 * estar, y lo demás la conserva. Así una borrada no vuelve y una que espera se compara siempre contra lo que entró.
 */
export function baseDespues(base: Huellas, filas: readonly Fila[]): Record<string, string> {
  const r = porEntrada(base)
  for (const f of filas) {
    if ((f.que === 'entra' || f.que === 'misma') && f.nueva) r.set(f.entrada, { ...f.nueva })
    else if (f.que === 'sale') r.delete(f.entrada)
  }
  return Object.fromEntries([...r.values()].flatMap((h) => Object.entries(h)).sort(porRuta))
}

/**
 * Lo mismo en la PC que publica la Biblioteca (D-470): la carpeta es la oficial, así que nada espera, nada se reemplaza y
 * nada sale. Solo entra una que esa carpeta no tuvo nunca. `conocidas`: las que alguna vez estuvieron, en minúsculas; una
 * que se borró no vuelve.
 */
export function compararOficial(
  tuya: Huellas,
  base: Huellas,
  nueva: Huellas,
  conocidas: ReadonlySet<string>,
): Fila[] {
  return compararDeTres(tuya, base, nueva).map((f) => {
    const primeraVez = f.que === 'entra' && !f.tuya && !conocidas.has(f.entrada.toLowerCase())
    return primeraVez || f.que === 'misma' ? f : { ...f, que: 'queda' }
  })
}

/**
 * La base de la PC que publica: lo nuevo ya se vio, como al elegir «Quedarme con la mía». Si un día deja de ser la que
 * publica, lo de la carpeta se compara como cambiado por el usuario y tampoco se pisa.
 */
export function baseOficial(base: Huellas, filas: readonly Fila[]): Record<string, string> {
  const r = porEntrada(base)
  for (const f of filas) {
    if (f.nueva) r.set(f.entrada, { ...f.nueva })
    // La que está en la carpeta y la nueva no trae pasa a ser una sumada; una borrada sigue anotada.
    else if (f.tuya) r.delete(f.entrada)
  }
  return Object.fromEntries([...r.values()].flatMap((h) => Object.entries(h)).sort(porRuta))
}

const porRuta = ([a]: [string, string], [b]: [string, string]) => (a < b ? -1 : a > b ? 1 : 0)

/** Quién hizo un cambio: la biblioteca publicada, una IA, tú en Iridium, o el archivo editado por fuera. */
export type DeQuien = 'publicada' | 'ia' | 'usuario' | 'a-mano'

/** Un renglón de `.iridium/cambios.jsonl`: una entrada, con todos sus archivos antes y después (null: no estaba). */
export interface CambioBiblioteca {
  id: string
  /** ISO. */
  fecha: string
  entrada: string
  de: DeQuien
  /** El proyecto desde el que se hizo, si lo hizo una IA. */
  proyecto?: string
  porque?: string
  /** Lo que hizo el usuario y no se ve en las huellas: volver a otra versión, o quedarse con la nueva publicada. */
  que?: 'volver' | 'nueva'
  /** Al volver: cuándo había quedado así la versión a la que se volvió (ISO); sin él, no se sabe. */
  version?: string
  /** Lo que llegó junto con una biblioteca publicada lleva el mismo dato. */
  junto?: string
  antes: Huellas | null
  despues: Huellas | null
}

/** Lo que se eligió ante una versión nueva que esperaba, para poder deshacerlo (`.iridium/elegidas.json`). */
export interface Elegida {
  cual: 'mia' | 'nueva'
  /** La base que tenía la entrada; null si la habías sumado tú. */
  base: Huellas | null
  tuya: Huellas
  nueva: Huellas
}

/** Cuándo quedó una entrada como estaba antes de un cambio: la fecha del que la dejó así, o null si no se sabe. */
export function fechaDeLaAnterior(cambios: readonly CambioBiblioteca[], c: CambioBiblioteca): string | null {
  const suyos = cambios.filter((x) => x.entrada === c.entrada)
  const antes = suyos.slice(
    0,
    suyos.findIndex((x) => x.id === c.id),
  )
  return antes.findLast((x) => iguales(x.despues, c.antes))?.fecha ?? null
}

/** Lo que llegó junto sin su dato (antes de PL-I29) se reconoce por la hora: se anotaba todo seguido. */
const SEGUIDO_MS = 60_000

/** Los cambios en grupos: cada uno solo, y los que llegaron con una misma biblioteca publicada, juntos. */
export function juntos(cambios: readonly CambioBiblioteca[]): CambioBiblioteca[][] {
  const r: CambioBiblioteca[][] = []
  for (const c of cambios) {
    const grupo = r.at(-1)
    const previo = grupo?.at(-1)
    const seguido =
      previo?.de === 'publicada' &&
      c.de === 'publicada' &&
      previo.junto === c.junto &&
      (c.junto !== undefined || Math.abs(Date.parse(c.fecha) - Date.parse(previo.fecha)) <= SEGUIDO_MS)
    if (grupo && seguido) grupo.push(c)
    else r.push([c])
  }
  return r
}

/** Los grupos de cambios sin la llegada de la biblioteca: lo primero de todo, si vino publicado y no pisó nada. */
export function sinLaLlegada(grupos: readonly CambioBiblioteca[][]): CambioBiblioteca[][] {
  const llegada = grupos[0]?.every((c) => c.de === 'publicada' && c.antes === null)
  return grupos.slice(llegada ? 1 : 0)
}

const huellasONull = (x: unknown): x is Huellas | null =>
  x === null ||
  (typeof x === 'object' &&
    !Array.isArray(x) &&
    Object.values(x as object).every((h) => typeof h === 'string'))

/** Los renglones que se entienden; uno cortado (se fue la luz al anotarlo) se saltea. */
export function leerCambios(texto: string): CambioBiblioteca[] {
  return texto.split(/\r?\n/).flatMap((l) => {
    if (!l.trim()) return []
    try {
      const c = JSON.parse(l) as CambioBiblioteca
      const bien =
        typeof c.id === 'string' &&
        typeof c.fecha === 'string' &&
        typeof c.entrada === 'string' &&
        huellasONull(c.antes) &&
        huellasONull(c.despues)
      return bien ? [c] : []
    } catch {
      return []
    }
  })
}

/** Lo último que Iridium supo de cada archivo, según los cambios: lo que no coincide con el disco se editó por fuera. */
export function loConocido(cambios: readonly CambioBiblioteca[]): Record<string, string> {
  const r = new Map<string, Huellas>()
  for (const c of cambios) {
    if (c.despues) r.set(c.entrada, c.despues)
    else r.delete(c.entrada)
  }
  return Object.assign({}, ...r.values()) as Record<string, string>
}

/** Las entradas que no dicen lo mismo en los dos lados, con cada uno. */
export function diferencias(
  antes: Huellas,
  despues: Huellas,
): { entrada: string; antes: Huellas | null; despues: Huellas | null }[] {
  const [a, d] = [porEntrada(antes), porEntrada(despues)]
  return [...new Set([...a.keys(), ...d.keys()])]
    .sort()
    .map((entrada) => ({ entrada, antes: a.get(entrada) ?? null, despues: d.get(entrada) ?? null }))
    .filter((x) => !iguales(x.antes, x.despues))
}

/** La ficha de una biblioteca publicada (`biblioteca.json`): cuándo salió y la huella de cada archivo. */
export interface FichaPublicada {
  formato: number
  /** ISO, en UTC: se comparan como texto. */
  publicada: string
  /** La de su zip (SHA-256). Solo la tiene lo que salió con Publicar; la que trae la app armada del repo, no. */
  huella?: string
  archivos: Huellas
}

/** El formato que entiende esta versión; una biblioteca de uno más nuevo no se toca. */
export const FORMATO_BIBLIOTECA = 1

export function leerFicha(texto: string): FichaPublicada {
  const f = JSON.parse(texto) as FichaPublicada
  if (
    typeof f?.formato !== 'number' ||
    typeof f.publicada !== 'string' ||
    (f.huella !== undefined && typeof f.huella !== 'string') ||
    !f.archivos ||
    !huellasONull(f.archivos)
  )
    throw new Error('la ficha de la biblioteca está mal escrita')
  return f
}

/**
 * ¿Esta es de antes de la que ya entró? Lo que salió con Publicar le gana siempre a lo que trae la app armada del repo,
 * que lleva la fecha del armado: si no, cada armado volvería atrás lo publicado.
 */
export function esDeAntes(nueva: FichaPublicada, base: FichaPublicada): boolean {
  if (!nueva.huella !== !base.huella) return !nueva.huella
  return nueva.publicada < base.publicada
}
