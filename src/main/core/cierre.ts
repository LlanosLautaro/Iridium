// Cómo entrega su trabajo la IA de un encargo (En paralelo, PA-I28; T-365, D-423): las partes que tiene que decir al
// cerrarlo, lo que se saca del informe del evaluador y cómo lo lee el chat del proyecto. Sin disco.
import { avisosDeInforme, leerInforme, rutaEnDocs } from './comprobado'

/** Lo que dice al cerrar. Una parte vacía quiere decir «nada»: la IA la tiene que decir igual. */
export interface Cierre {
  hecho: string
  /** La ruta del informe del evaluador, desde `docs/`. */
  informe?: string
  /** Por qué no lleva informe. */
  sinInforme?: string
  /** El informe lo hizo la misma IA que trabajó. */
  mismaIa?: true
  /** Del informe: lo que falla y lo que no se pudo comprobar. */
  fallan: string[]
  sinComprobar: string[]
  /** Lo que se corrigió después de la última mirada del evaluador. */
  sinVolverAMirar: string
  noAnduvo: string
  falta: string
  paraElChat: string
}

const PARTES = {
  hecho: 'qué quedó',
  sinVolverAMirar: 'lo que corregiste después de la última mirada del evaluador',
  noAnduvo: 'lo que probaste y no anduvo',
  falta: 'lo que falta o espera al usuario',
  paraElChat: 'lo que le toca al chat del proyecto',
} as const

const textoDe = (v: unknown): string => (typeof v === 'string' ? v.trim() : '')
/** «Nada», «ninguno», «-»: lo mismo que vacío. */
const limpio = (v: unknown): string => {
  const t = textoDe(v)
  return /^(nada|ningun[oa]|no|n\/a|-|—)\.?$/i.test(t) ? '' : t
}

/** Las partes que pasó la IA; si falta alguna, cuáles. */
export function leerCierre(args: Record<string, unknown>): { cierre: Cierre } | { falta: string[] } {
  const falta: string[] = []
  for (const k of Object.keys(PARTES) as (keyof typeof PARTES)[])
    if (typeof args[k] !== 'string' || (k === 'hecho' && !textoDe(args[k])))
      falta.push(`\`${k}\` (${PARTES[k]}${k === 'hecho' ? '' : '; si no hay nada, vacío'})`)
  const informe = textoDe(args.informe)
  const sinInforme = limpio(args.sinInforme)
  if (!informe && !sinInforme)
    falta.push('`informe` (la ruta del informe del evaluador) o `sinInforme` (por qué no lleva)')
  if (falta.length) return { falta }
  return {
    cierre: {
      hecho: textoDe(args.hecho),
      ...(informe ? { informe: rutaEnDocs(informe.replace(/\\/g, '/')) } : { sinInforme }),
      fallan: [],
      sinComprobar: [],
      sinVolverAMirar: limpio(args.sinVolverAMirar),
      noAnduvo: limpio(args.noAnduvo),
      falta: limpio(args.falta),
      paraElChat: limpio(args.paraElChat),
    },
  }
}

/** Si esa ruta de `docs/` puede ser un informe: así lo encuentran también el control y la medición. */
export const esRutaDeInforme = (r: string): boolean =>
  /^evidencia\/[^:]+\.md$/i.test(r) && !r.split('/').includes('..')

/** Lo que está mal en el informe, y el cierre con lo que el informe dice que no anda. */
export function conInforme(
  c: Cierre,
  texto: string,
  existe: (rutaEnDocs: string) => boolean,
): { cierre: Cierre; avisos: string[] } {
  const inf = leerInforme(texto)
  const de = (estado: 'falla' | 'no') =>
    inf.criterios.filter((x) => x.estado === estado).map((x) => `${x.texto}${x.nota ? ` (${x.nota})` : ''}`)
  return {
    cierre: {
      ...c,
      fallan: de('falla'),
      sinComprobar: de('no'),
      ...(inf.quien && !inf.otraIa ? { mismaIa: true as const } : {}),
    },
    avisos: avisosDeInforme(texto, existe).map((a) => (a.linea ? `renglón ${a.linea}: ` : '') + a.texto),
  }
}

/** Las `Q-n` que nombra un texto, sin repetir. */
export const preguntasQueNombra = (texto: string): string[] => [
  ...new Set([...texto.matchAll(/\bQ-\d+\b/g)].map((m) => m[0])),
]

/** Lo que un encargo siempre puede tocar aunque no lo diga: los documentos de su frente, su evidencia y las dos listas. */
export function esDeSiempre(frente: string, ruta: string): boolean {
  const r = ruta.replace(/\\/g, '/').toLowerCase()
  return (
    r.startsWith(`docs/modulos/${frente.toLowerCase()}/`) ||
    r.startsWith('docs/evidencia/') ||
    r === 'docs/trabajo.md' ||
    r === 'docs/decisiones.md'
  )
}

const plano = (t: string) => t.replace(/\s*\n\s*/g, ' ')
const recortar = (t: string, n: number) => (t.length > n ? `${t.slice(0, n).trimEnd()}…` : t)

const rutas = (r: readonly string[] = []) =>
  r
    .slice(0, 12)
    .map((x) => `\`${x}\``)
    .join(', ') + (r.length > 12 ? ` y ${r.length - 12} más` : '')

/** Lo que el chat del proyecto necesita para comparar lo entregado con lo que encargó, un renglón por parte. */
export function cierreEnTexto(e: {
  lograr: string
  comprobar: string
  sinEvaluador?: string
  cierre: Cierre
  fuera?: readonly string[]
  mientras?: readonly string[]
}): string[] {
  const c = e.cierre
  const evaluador = c.informe
    ? `${c.mismaIa ? 'lo miró la misma IA que lo hizo, no otra' : 'lo miró otra IA'} (\`docs/${c.informe}\`)` +
      (c.fallan.length ? `. FALLA: ${c.fallan.join('; ')}` : ', sin fallas') +
      (c.sinComprobar.length ? `. No se pudo comprobar: ${c.sinComprobar.join('; ')}` : '')
    : `NO lo miró: ${c.sinInforme}${e.sinEvaluador ? ' (el encargo decía que no llevaba)' : ''}`
  const partes: [string, string][] = [
    ['Le encargaste', recortar(e.lograr, 1500)],
    ['Se comprobaba con', recortar(e.comprobar, 800)],
    ['Qué quedó', c.hecho],
    ['El evaluador', evaluador],
    ['Corregido después, sin que nadie lo volviera a mirar', c.sinVolverAMirar],
    ['Probó y no anduvo', c.noAnduvo],
    ['Falta', c.falta],
    ['Te toca a ti', c.paraElChat],
    ['Cambió archivos que el encargo no nombraba', rutas(e.fuera)],
    ['Mientras tenía la carpeta se guardaron también estos, suyos o de otro', rutas(e.mientras)],
  ]
  return partes.filter(([, t]) => t).map(([que, t]) => `  - ${que}: ${plano(t)}`)
}

/** Lee de `encargos.json` lo que se guardó; null si no se entiende. */
export function leerCierreGuardado(v: unknown): Cierre | null {
  const c = v as Record<string, unknown> | undefined
  if (!c || typeof c !== 'object' || !textoDe(c.hecho)) return null
  const textos = (x: unknown) =>
    Array.isArray(x) ? x.filter((t): t is string => typeof t === 'string' && t !== '') : []
  const informe = textoDe(c.informe)
  return {
    hecho: textoDe(c.hecho),
    ...(informe ? { informe } : { sinInforme: textoDe(c.sinInforme) }),
    ...(c.mismaIa === true ? { mismaIa: true as const } : {}),
    fallan: textos(c.fallan),
    sinComprobar: textos(c.sinComprobar),
    sinVolverAMirar: textoDe(c.sinVolverAMirar),
    noAnduvo: textoDe(c.noAnduvo),
    falta: textoDe(c.falta),
    paraElChat: textoDe(c.paraElChat),
  }
}
