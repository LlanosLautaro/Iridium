// Qué cambió entre dos versiones de una entrada de la Biblioteca (PL-I29, T-372), para leerlo sin saber de programación:
// renglón por renglón, cada uno con el que lo reemplazó, y sin las marcas de Markdown. Y en qué se distinguen la tuya y
// la nueva publicada, diciendo cuál de las dos lo cambió (se compara contra la última publicada que entró). Sin disco.
import type { ParDeVersiones, TrozoCambio } from '../../compartido/biblioteca'
import { palabrasDe } from '../../compartido/buscar-palabras'
import { leerEntrada, sinBom } from './biblioteca'

/** El texto de cada archivo de una versión, por su ruta. */
export type Textos = ReadonlyMap<string, string>

interface Renglon {
  /** Tal como está escrito, sin los espacios de los bordes. */
  crudo: string
  /** Como se lee. */
  limpio: string
}

/** Un renglón de Markdown como se lee: sin las marcas de título, lista, negrita, código ni enlace. */
export function enLimpio(linea: string): string {
  const celdas = /^\s*\|(.*)\|\s*$/.exec(linea)?.[1]
  if (celdas !== undefined)
    return celdas
      .split('|')
      .map((c) => enLimpio(c))
      .filter(Boolean)
      .join(' · ')
  return linea
    .replace(/^\s*(?:>\s*)*(?:#{1,6}\s+|[-*+]\s+(?:\[[ xX]\]\s+)?)?/, '')
    .replace(/!?\[([^\]]*)\]\([^)\s]*\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .trim()
}

/** Los renglones con algo; los de un bloque de código o de un `.css`, tal cual. */
function renglonesDe(ruta: string, texto: string): Renglon[] {
  let enCodigo = !ruta.endsWith('.md')
  const r: Renglon[] = []
  for (const l of sinBom(texto).split(/\r?\n/)) {
    if (/^\s*```/.test(l) && ruta.endsWith('.md')) {
      enCodigo = !enCodigo
      continue
    }
    const crudo = l.trimEnd()
    if (!crudo.trim() || (!enCodigo && /^\s*\|[\s|:-]+\|\s*$/.test(l))) continue
    r.push({ crudo, limpio: enCodigo ? crudo : enLimpio(l) || crudo.trim() })
  }
  return r
}

/** Más renglones que esto, multiplicados, y no se compara uno por uno: va todo junto. */
const MAXIMO = 9_000_000

/** Los tramos que no coinciden: qué renglones de cada lado, en orden. */
function tramos(a: readonly Renglon[], b: readonly Renglon[]): [Renglon[], Renglon[]][] {
  let desde = 0
  while (desde < a.length && desde < b.length && a[desde]?.crudo === b[desde]?.crudo) desde++
  let hastaA = a.length
  let hastaB = b.length
  while (hastaA > desde && hastaB > desde && a[hastaA - 1]?.crudo === b[hastaB - 1]?.crudo) {
    hastaA--
    hastaB--
  }
  const x = a.slice(desde, hastaA)
  const y = b.slice(desde, hastaB)
  if (!x.length && !y.length) return []
  if (x.length * y.length > MAXIMO) return [[x, y]]
  // La parte común más larga, de atrás para adelante.
  const ancho = y.length + 1
  const largo = new Uint32Array((x.length + 1) * ancho)
  const en = (i: number, j: number) => largo[i * ancho + j] ?? 0
  for (let i = x.length - 1; i >= 0; i--)
    for (let j = y.length - 1; j >= 0; j--)
      largo[i * ancho + j] =
        x[i]?.crudo === y[j]?.crudo ? en(i + 1, j + 1) + 1 : Math.max(en(i + 1, j), en(i, j + 1))
  const r: [Renglon[], Renglon[]][] = []
  let salen: Renglon[] = []
  let entran: Renglon[] = []
  const cerrar = () => {
    if (salen.length || entran.length) r.push([salen, entran])
    salen = []
    entran = []
  }
  let i = 0
  let j = 0
  while (i < x.length || j < y.length) {
    const [p, q] = [x[i], y[j]]
    if (p && q && p.crudo === q.crudo) {
      cerrar()
      i++
      j++
    } else if (q && (!p || en(i, j + 1) > en(i + 1, j))) {
      entran.push(q)
      j++
    } else if (p) {
      salen.push(p)
      i++
    }
  }
  cerrar()
  return r
}

/** Cuánto se parecen dos renglones, de 0 a 1: las palabras que comparten. */
function semejanza(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0
  let comunes = 0
  for (const p of a) if (b.has(p)) comunes++
  return (2 * comunes) / (a.size + b.size)
}
const SE_PARECEN = 0.4
/** Un tramo más largo que esto no se empareja: no se leería de a uno. */
const MAXIMO_TRAMO = 80

/** Parte un tramo en pares: cada renglón con el que lo reemplazó, si se le parece; lo demás, junto. */
function emparejar([salen, entran]: [Renglon[], Renglon[]]): [Renglon[], Renglon[]][] {
  if (!salen.length || !entran.length || salen.length > MAXIMO_TRAMO || entran.length > MAXIMO_TRAMO)
    return [[salen, entran]]
  const [p, q] = [salen, entran].map((l) => l.map((r) => new Set(palabrasDe(r.limpio)))) as [
    Set<string>[],
    Set<string>[],
  ]
  const n = (i: number, j: number) => {
    const s = semejanza(p[i] ?? new Set(), q[j] ?? new Set())
    return s >= SE_PARECEN ? s : 0
  }
  const mejor = Array.from({ length: salen.length + 1 }, () => new Array<number>(entran.length + 1).fill(0))
  const en = (i: number, j: number) => mejor[i]?.[j] ?? 0
  for (let i = salen.length - 1; i >= 0; i--)
    for (let j = entran.length - 1; j >= 0; j--) {
      const s = n(i, j)
      const fila = mejor[i]
      if (fila) fila[j] = Math.max(en(i + 1, j), en(i, j + 1), s ? s + en(i + 1, j + 1) : 0)
    }
  const r: [Renglon[], Renglon[]][] = []
  let sueltos: [Renglon[], Renglon[]] = [[], []]
  const cerrar = () => {
    if (sueltos[0].length || sueltos[1].length) r.push(sueltos)
    sueltos = [[], []]
  }
  let i = 0
  let j = 0
  while (i < salen.length || j < entran.length) {
    const [a, b] = [salen[i], entran[j]]
    const s = a && b ? n(i, j) : 0
    if (a && b && s && en(i, j) === s + en(i + 1, j + 1)) {
      cerrar()
      r.push([[a], [b]])
      i++
      j++
    } else if (a && (!b || en(i + 1, j) >= en(i, j + 1))) {
      sueltos[0].push(a)
      i++
    } else if (b) {
      sueltos[1].push(b)
      j++
    }
  }
  cerrar()
  return r
}

/** Lo que se muestra de cada lado. Si sin las marcas dicen lo mismo, lo que cambió fue una marca: van con ellas. */
function comoSeLee(salen: readonly Renglon[], entran: readonly Renglon[]): [string | null, string | null] {
  const juntar = (l: readonly Renglon[], que: keyof Renglon) =>
    l.length ? l.map((r) => r[que]).join('\n') : null
  const limpios: [string | null, string | null] = [juntar(salen, 'limpio'), juntar(entran, 'limpio')]
  return limpios[0] === limpios[1] ? [juntar(salen, 'crudo'), juntar(entran, 'crudo')] : limpios
}

interface Distinto {
  /** Null: es la entrada misma. */
  archivo: string | null
  salen: Renglon[]
  entran: Renglon[]
}

/** Todo lo distinto entre dos versiones, la entrada primero y después sus archivos. */
function distintos(antes: Textos, ahora: Textos): Distinto[] {
  const rutas = [...new Set([...antes.keys(), ...ahora.keys()])].sort(
    (a, b) => Number(b.endsWith('.md')) - Number(a.endsWith('.md')) || a.localeCompare(b),
  )
  return rutas.flatMap((ruta) => {
    const lados = [antes, ahora].map((t) => renglonesDe(ruta, t.get(ruta) ?? '')) as [Renglon[], Renglon[]]
    const archivo = ruta.endsWith('.md') ? null : (ruta.split('/').pop() ?? ruta)
    return tramos(...lados)
      .flatMap(emparejar)
      .map(([salen, entran]) => ({ archivo, salen, entran }))
  })
}

/** «Ver qué cambió». */
export function queCambio(antes: Textos, ahora: Textos): TrozoCambio[] {
  return distintos(antes, ahora).map(({ archivo, salen, entran }) => {
    const [a, b] = comoSeLee(salen, entran)
    return { archivo, antes: a, ahora: b }
  })
}

/** Cuánto tienen que compartir dos entradas con el mismo nombre para compararlas renglón por renglón. */
const MISMO_TEXTO = 0.5

/** Cómo empieza una entrada: su resumen y su primer párrafo. */
function comienzo(ruta: string, textos: Textos): string {
  const texto = textos.get(ruta) ?? ''
  const primero = renglonesDe(ruta, texto).filter((r) => !/^(?:#|\*\*[\p{L} ]+:\*\*)/u.test(r.crudo))[0]
  return [leerEntrada(texto).resumen, primero?.limpio].filter(Boolean).join('\n') || 'No dice nada.'
}

/**
 * En qué se distinguen la tuya y la nueva. `base`: la última publicada que entró; null si las dos se sumaron por su lado
 * (o si ya no está guardada). `dosTextos`: no son dos versiones de lo mismo, y se muestra cómo empieza cada una.
 */
export function enQueSeDistinguen(
  entrada: string,
  tuya: Textos,
  nueva: Textos,
  base: Textos | null,
): { pares: ParDeVersiones[]; dosTextos: boolean } {
  if (!base) {
    const [a, b] = [tuya, nueva].map(
      (t) => new Set(renglonesDe(entrada, t.get(entrada) ?? '').map((r) => r.crudo)),
    ) as [Set<string>, Set<string>]
    if (semejanza(a, b) < MISMO_TEXTO)
      return {
        dosTextos: true,
        pares: [
          {
            titulo: 'Cómo empieza cada una',
            archivo: null,
            de: 'dos',
            tuya: comienzo(entrada, tuya),
            nueva: comienzo(entrada, nueva),
          },
        ],
      }
  }
  const deLaBase = new Set([...(base ?? [])].flatMap(([r, t]) => renglonesDe(r, t).map((x) => x.crudo)))
  const estaba = (l: readonly Renglon[]) => l.every((r) => deLaBase.has(r.crudo))
  const pares = distintos(tuya, nueva).map(({ archivo, salen, entran }): ParDeVersiones => {
    const [a, b] = comoSeLee(salen, entran)
    const [titulo, de] = ((): [string, ParDeVersiones['de']] => {
      if (!salen.length)
        return base && estaba(entran) ? ['Lo sacaste tú', 'tuya'] : ['Solo está en la nueva', 'nueva']
      if (!entran.length)
        return base && estaba(salen) ? ['La nueva lo saca', 'nueva'] : ['Solo está en la tuya', 'tuya']
      if (!base) return ['Es distinto', 'dos']
      if (estaba(salen) && !estaba(entran)) return ['Cambió en la nueva', 'nueva']
      if (estaba(entran) && !estaba(salen)) return ['Lo cambiaste tú', 'tuya']
      return ['Cambió en las dos', 'dos']
    })()
    return { titulo, archivo, de, tuya: a, nueva: b }
  })
  return { pares, dosTextos: false }
}
