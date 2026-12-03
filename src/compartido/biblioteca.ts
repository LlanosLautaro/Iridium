// La biblioteca vista desde Iridium (frente Biblioteca, PL-I4, D-236; ux-biblioteca.md › BI-1 y BI-2): lo que el
// proceso principal lee de la skill `biblioteca` y lo que la sección muestra, sin disco.

/** Las áreas, en el orden de los filtros; la clave es la carpeta de la entrada. */
export const AREAS_BIBLIOTECA = [
  { clave: 'recetas', nombre: 'Recetas' },
  { clave: 'diseno', nombre: 'Diseño' },
  { clave: 'desarrollo', nombre: 'Desarrollo' },
  { clave: 'juegos', nombre: 'Juegos' },
  { clave: 'fuentes', nombre: 'Dónde buscar' },
] as const

/** Una entrada, como la muestra la lista. */
export interface EntradaVista {
  /** Relativa a la carpeta de la biblioteca, con `/`: `recetas/pruebas-sin-ventanas.md`. */
  ruta: string
  /** La carpeta de su área (`recetas`, `diseno`…). */
  area: string
  /** El título; sin título, el nombre del archivo. */
  titulo: string
  clase: string | null
  para: string | null
  seAplica: string | null
  fuente: string | null
  /** AAAA-MM-DD, o null si falta o está mal escrita. */
  revisada: string | null
  /** Lo que marca el control en esta entrada (BI-2: una entrada mal escrita dice qué falló). */
  problemas: string[]
}

export type LecturaBiblioteca = { tipo: 'ok'; entradas: EntradaVista[] } | { tipo: 'falta' }

export type EntradaAbierta =
  | { tipo: 'ok'; entrada: EntradaVista; html: string }
  | { tipo: 'error'; texto: string }

/** «Solo a pedido» si su **Se aplica:** lo dice. */
export function soloAPedido(e: Pick<EntradaVista, 'seAplica'>): boolean {
  return /\bsolo\b[^.;]*\b(pedido|pide)\b/i.test(e.seAplica ?? '')
}

/** De afuera: la fuente no es `propia`. */
export function esDeAfuera(e: Pick<EntradaVista, 'fuente'>): boolean {
  return e.fuente !== null && !/^propia\b/i.test(e.fuente)
}

/**
 * **para revisar** (BI-1): una entrada de afuera revisada hace más de un año (la regla del índice de la biblioteca:
 * «Una de afuera con más de un año se vuelve a revisar»).
 */
export function paraRevisar(e: Pick<EntradaVista, 'fuente' | 'revisada'>, hoy: Date): boolean {
  if (!esDeAfuera(e) || !e.revisada) return false
  const [a, m, d] = e.revisada.split('-').map(Number)
  if (!a || !m || !d) return false
  const haceUnAnio = new Date(hoy.getFullYear() - 1, hoy.getMonth(), hoy.getDate())
  return new Date(a, m - 1, d) < haceUnAnio
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic']

/** «revisada el 27 nov»; de otro año, con el año: «revisada el 14 oct 2025». */
export function revisadaEnPalabras(revisada: string | null, hoy: Date): string | null {
  const [a, m, d] = (revisada ?? '').split('-').map(Number)
  if (!a || !m || !d) return null
  return `revisada el ${d} ${MESES[m - 1]}${a === hoy.getFullYear() ? '' : ` ${a}`}`
}

/** Para qué vale, sin las aclaraciones entre paréntesis: «app, herramienta · escritorio». */
export function paraEnPalabras(para: string | null): string | null {
  if (!para) return null
  return para
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** La línea de debajo del título (BI-1): la clase, para qué, si es solo a pedido y cuándo se revisó. */
export function detalleDeEntrada(e: EntradaVista, hoy: Date): string {
  return [
    e.clase,
    paraEnPalabras(e.para),
    soloAPedido(e) ? 'solo a pedido' : null,
    revisadaEnPalabras(e.revisada, hoy),
  ]
    .filter(Boolean)
    .join(' · ')
}

/** Sin tildes ni mayúsculas, para buscar «diseno» y encontrar «Diseño». */
function plano(t: string): string {
  return t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

/** Las entradas del área elegida (`''`: todas) que tienen lo buscado en el título o en la línea de abajo. */
export function filtrarEntradas(
  entradas: readonly EntradaVista[],
  area: string,
  busqueda: string,
  hoy: Date,
): EntradaVista[] {
  const q = plano(busqueda.trim())
  return entradas.filter(
    (e) => (!area || e.area === area) && (!q || plano(`${e.titulo} ${detalleDeEntrada(e, hoy)}`).includes(q)),
  )
}

/** Los filtros: Todas y las áreas con alguna entrada, cada una con su número (un área vacía no aparece). */
export function areasConEntradas(
  entradas: readonly EntradaVista[],
): { clave: string; nombre: string; n: number }[] {
  return [
    { clave: '', nombre: 'Todas', n: entradas.length },
    ...AREAS_BIBLIOTECA.map((a) => ({
      clave: a.clave as string,
      nombre: a.nombre as string,
      n: entradas.filter((e) => e.area === a.clave).length,
    })).filter((a) => a.n > 0),
  ]
}
