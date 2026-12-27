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
  | {
      tipo: 'ok'
      entrada: EntradaVista
      html: string
      muestras: MuestraCatalogo[]
      /** Las entradas que la nombran, en el orden de la lista (T-376). */
      laNombran: { ruta: string; titulo: string }[]
    }
  | { tipo: 'error'; texto: string }

/** Una opción de un catálogo de diseño, viva (T-289, BI-3): sale de su mismo archivo `.css`, al lado de la entrada. */
export interface MuestraCatalogo {
  /** `estilo`: un archivo de tokens (`:root`). `movimiento`: una pieza con su ficha (`Grupo: movimiento`). */
  que: 'estilo' | 'movimiento'
  ruta: string
  /** La clase de la pieza y la clave de su escena: el nombre del archivo (`luz-que-cruza`). */
  clave: string
  nombre: string
  detalle: string
  /** Sin comentarios y sin su bloque de menos movimiento. */
  css: string
  /** Las reglas de su `@media (prefers-reduced-motion: reduce)`: la versión quieta. */
  quieto: string
  /** Se mueve una sola vez (nada `infinite`): la muestra la repite para poder verla. */
  unaVez: boolean
}

const mayusculaInicial = (t: string) => (t[0]?.toUpperCase() ?? '') + t.slice(1)

/** Separa las reglas de menos movimiento del resto, contando llaves (adentro puede haber `@keyframes`). */
export function separarQuieto(css: string): { css: string; quieto: string } {
  let resto = css.replace(/\/\*[\s\S]*?\*\//g, '')
  let quieto = ''
  for (;;) {
    const m = /@media\s*\(\s*prefers-reduced-motion:\s*reduce\s*\)\s*\{/.exec(resto)
    if (!m) return { css: resto.trim(), quieto: quieto.trim() }
    const desde = m.index + m[0].length
    let i = desde
    for (let abiertas = 1; i < resto.length; i++) {
      if (resto[i] === '{') abiertas++
      else if (resto[i] === '}' && --abiertas === 0) break
    }
    quieto += `${resto.slice(desde, i)}\n`
    resto = resto.slice(0, m.index) + resto.slice(i + 1)
  }
}

/** La muestra de un archivo de un catálogo, o null si no es un estilo ni un movimiento. */
export function muestraDeArchivo(ruta: string, texto: string): MuestraCatalogo | null {
  if (!/\.css$/i.test(ruta)) return null
  const clave = (ruta.split('/').pop() ?? ruta).replace(/\.css$/i, '')
  const ficha = /\/\*([\s\S]*?)\*\//.exec(texto)?.[1] ?? ''
  const partes = separarQuieto(texto)
  const unaVez = !/\binfinite\b/.test(partes.css)
  if (/^\s*Grupo:\s*movimiento\s*$/m.test(ficha)) {
    const nombre = /^\s*MV-\d+ · (.+?)\s*$/m.exec(ficha)?.[1] ?? clave
    // De la ficha, la primera frase de `Para qué:`; el resto (cuándo no) está en el texto de la entrada.
    const paraQue = /^\s*Para qué:\s*(.+?)\s*$/m.exec(ficha)?.[1] ?? ''
    const frase = paraQue.split(/\.(?:\s|$)/)[0] ?? ''
    return { que: 'movimiento', ruta, clave, nombre, detalle: mayusculaInicial(frase), ...partes, unaVez }
  }
  if (!/:root\s*\{/.test(partes.css)) return null
  const [, nombre = clave, frase = ''] = /^\s*([^:]+):\s*([\s\S]*?)\.?\s*$/.exec(ficha) ?? []
  return { que: 'estilo', ruta, clave, nombre, detalle: mayusculaInicial(frase), ...partes, unaVez }
}

/** Por qué un archivo `.css` de un catálogo no se puede mostrar (sin aviso, su muestra faltaría y nadie lo sabría), o null. */
export function problemaDeMuestra(ruta: string, texto: string): string | null {
  if (!/\.css$/i.test(ruta)) return null
  const reglas = texto.replace(/\/\*[\s\S]*?\*\//g, '')
  if (reglas.split('{').length !== reglas.split('}').length)
    return `\`${ruta}\` tiene una llave sin cerrar o de más: su muestra no se ve bien`
  if (!muestraDeArchivo(ruta, texto))
    return `\`${ruta}\` no se puede mostrar: un estilo lleva sus tokens en \`:root\` y un movimiento, su ficha con \`Grupo: movimiento\``
  return null
}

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
