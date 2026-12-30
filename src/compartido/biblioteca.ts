// La biblioteca vista desde Iridium (frente Biblioteca, PL-I4, D-236; ux-biblioteca.md › BI-1 y BI-2): lo que el
// proceso principal lee de la carpeta Biblioteca y lo que la sección muestra, sin disco.

import { tieneLoBuscado } from './buscar-palabras.ts'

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

export type LecturaBiblioteca =
  | {
      tipo: 'ok'
      entradas: EntradaVista[]
      /** Lo que cambió; null si se lee una que no se cambia (la que trae la app, la fija de las pruebas). */
      cambios: CambiosBiblioteca | null
    }
  | { tipo: 'falta' }

/** Lo que cambió en la Biblioteca (PL-I29, D-447), sin la llegada de la primera. */
export interface CambiosBiblioteca {
  /** Lo último primero. */
  renglones: RenglonCambios[]
  /** Las que tocaste y también cambiaron en la publicada: esperan que elijas. */
  esperan: EsperaBiblioteca[]
}
export interface EsperaBiblioteca {
  ruta: string
  titulo: string
  /** De cuándo es la biblioteca publicada que la trajo (ISO). */
  fecha: string | null
}
/** Un cambio, o los que llegaron juntos con una biblioteca publicada. */
export interface RenglonCambios {
  id: string
  cambios: CambioVisto[]
}

/** Qué se hizo con la entrada. */
export type QueCambio = 'sumada' | 'corregida' | 'borrada' | 'volvio' | 'recuperada' | 'usa-nueva'

/** Un cambio de una entrada, como lo muestran Cambios y sus versiones. */
export interface CambioVisto {
  id: string
  ruta: string
  titulo: string
  /** ISO. */
  fecha: string
  de: 'publicada' | 'ia' | 'usuario' | 'a-mano'
  que: QueCambio
  proyecto: string | null
  porque: string | null
  /** Al volver: de cuándo es la versión a la que se volvió; null si no se sabe. */
  version: string | null
  /** De cuándo es la versión que había antes de este cambio; null si no había o no se sabe. */
  anterior: string | null
  /** Es el último de su entrada: se puede volver a la anterior sin perder nada por el camino. */
  ultimo: boolean
  /** La nombra el framework: no se borra. */
  fija: boolean
}

/** Una versión de una entrada: cómo quedó después de un cambio. */
export interface VersionVista extends CambioVisto {
  /** La que se usa ahora. */
  deAhora: boolean
  /** No es la última, y dice lo mismo que la de ahora. */
  igual: boolean
  /** La primera de todas. */
  primera: boolean
}
export interface VersionesDeEntrada {
  titulo: string
  /** Lo último primero. */
  versiones: VersionVista[]
  fija: boolean
}

/** Lo que cambió, de a un trozo: lo que decía y lo que dice; null si no había o ya no está. */
export interface TrozoCambio {
  /** El archivo de la entrada, si no es su texto (un estilo). */
  archivo: string | null
  antes: string | null
  ahora: string | null
}

/** La tuya y la nueva, donde no dicen lo mismo. */
export interface ParDeVersiones {
  titulo: string
  archivo: string | null
  /** Quién lo cambió. */
  de: 'tuya' | 'nueva' | 'dos'
  tuya: string | null
  nueva: string | null
}
export type VersionNuevaBiblioteca =
  | {
      tipo: 'ok'
      pares: ParDeVersiones[]
      dosTextos: boolean
      /** La habías sumado tú, y la publicada trajo otra con el mismo nombre. */
      laSumaste: boolean
      /** La que se miró: se elige esa y no otra que haya llegado después. */
      huella: string
    }
  | { tipo: 'no' }

/** Lo que pasó al volver, borrar, elegir o deshacer. */
export type HechoBiblioteca =
  | { tipo: 'ok'; cambio: string | null; version: string | null }
  /** Le pasó algo mientras la mirabas: no se tocó nada. */
  | { tipo: 'cambio' }
  /** Otras la nombran: se pregunta antes de borrarla. */
  | { tipo: 'nombrada'; por: { ruta: string; titulo: string }[] }
  | { tipo: 'error'; texto: string }

// ---------- Publicar (PL-I30, D-430, D-447) ----------

/** Una entrada que cambió desde la última vez que se publicó. */
export interface RenglonPublicar {
  ruta: string
  titulo: string
  /** Cuántos cambios tuvo desde entonces; 0 si no se sabe. */
  cuantos: number
  /** El último; null si no se sabe. */
  ultimo: CambioVisto | null
  /** Los programas de la entrada que cambiaron, por su nombre: otra IA los corre (D-440). */
  programas: string[]
}
export type PorPublicar =
  | {
      tipo: 'ok'
      /** La marca de lo que se mira: se publica eso y no lo que haya cambiado después. */
      foto: string
      /** Cuántas entradas tiene la biblioteca. */
      total: number
      /** Cuándo se publicó por última vez (ISO); null si nunca. */
      publicada: string | null
      nuevas: RenglonPublicar[]
      corregidas: RenglonPublicar[]
      borradas: RenglonPublicar[]
    }
  /** No se sabe qué hay publicado (sin internet y sin la última guardada), o falta la carpeta. */
  | { tipo: 'error'; motivo: string }

/** Lo que encontró el repaso en una entrada. */
export interface Hallado {
  ruta: string
  titulo: string
  /** Los dos sin lo privado que digan: así se la nombra en el pedido y en el registro. */
  sinDato: { ruta: string; titulo: string }
  /** Si no, solo avisa. */
  frena: boolean
  /** La entrada está y se puede abrir. */
  abre: boolean
  que: LoHallado[]
}
export interface LoHallado {
  /** En palabras, sin lo encontrado: «Dice el nombre de uno de tus proyectos, en la línea 12». */
  texto: string
  /** Los renglones, solo para mirarlos en la pantalla: no van en ningún pedido ni al registro. */
  renglones: { linea: number; texto: string }[]
}
export type RepasoPublicar =
  | {
      tipo: 'ok'
      foto: string
      hallados: Hallado[]
      /** Se publicó antes, y la última versión de Iridium en GitHub no la tiene. */
      falta: boolean
    }
  | { tipo: 'error'; motivo: string }

export type HechoPublicar =
  | { tipo: 'ok'; publicada: string; entradas: number }
  /** Cambió después del repaso: no se subió nada, se repasa otra vez. */
  | { tipo: 'cambio' }
  /** `aMedias`: se cortó cambiando los archivos, y en internet no está entera. */
  | { tipo: 'error'; motivo: string; aMedias: boolean }

/** Quién y cuándo, para una que se va a publicar: «2 cambios · el último, de la IA de Alfa, hoy, 18:40». */
export function detalleDePublicar(
  r: RenglonPublicar,
  que: 'nueva' | 'corregida' | 'borrada',
  hoy: Date,
): string {
  const c = r.ultimo
  const cuando = c ? cuandoCambio(c.fecha, hoy) : ''
  const deQuien = !c
    ? ''
    : c.de === 'ia'
      ? `de ${c.proyecto ? `la IA de ${c.proyecto}` : 'una IA'}`
      : c.de === 'a-mano'
        ? 'a mano'
        : c.de === 'usuario'
          ? 'tuyo'
          : 'con la que trae Iridium'
  const partes =
    que === 'borrada'
      ? [
          c?.de === 'usuario' ? 'La borraste tú' : c?.de === 'a-mano' ? 'Borrada a mano' : 'Ya no está',
          cuando,
          'también se saca de las demás copias, salvo donde alguien la haya cambiado',
        ]
      : que === 'nueva'
        ? [c?.de === 'usuario' ? 'La sumaste tú' : mayusculaInicial(deQuien), cuando]
        : [
            r.cuantos > 1 ? `${r.cuantos} cambios` : r.cuantos === 1 ? '1 cambio' : '',
            [r.cuantos > 1 ? 'el último' : '', deQuien, cuando].filter(Boolean).join(', '),
          ]
  return [...partes, programasEnPalabras(r.programas)].filter(Boolean).join(' · ')
}
const programasEnPalabras = (p: readonly string[]) =>
  p.length === 0 ? '' : `cambia ${p.length === 1 ? 'el programa' : 'los programas'} ${p.join(', ')}`

const mismoDia = (a: Date, b: Date) => a.toDateString() === b.toDateString()

/** Cuándo, corto: «hoy, 9:02», «ayer, 11:05», «26 dic, 9:00»; de otro año, con el año. */
export function cuandoCambio(iso: string, hoy: Date): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return 'sin fecha'
  const hora = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
  if (mismoDia(d, hoy)) return `hoy, ${hora}`
  if (mismoDia(d, new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - 1))) return `ayer, ${hora}`
  const anio = d.getFullYear() === hoy.getFullYear() ? '' : ` ${d.getFullYear()}`
  return `${d.getDate()} ${MESES[d.getMonth()]}${anio}, ${hora}`
}

/** «de hoy, 9:02», «de ayer, 11:05», «del 26 dic, 9:00». */
export function deCuando(iso: string, hoy: Date): string {
  const c = cuandoCambio(iso, hoy)
  return /^\d/.test(c) ? `del ${c}` : `de ${c}`
}

const MESES_ENTEROS =
  'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ')
/** El título de un día en Cambios: «Hoy», «Ayer», «26 de diciembre». */
export function diaDeCambio(iso: string, hoy: Date): string {
  const c = cuandoCambio(iso, hoy)
  if (!/^\d/.test(c)) return mayusculaInicial(c.split(',')[0] ?? c)
  const d = new Date(iso)
  const anio = d.getFullYear() === hoy.getFullYear() ? '' : ` de ${d.getFullYear()}`
  return `${d.getDate()} de ${MESES_ENTEROS[d.getMonth()]}${anio}`
}

/** Qué se hizo y quién, sin cuándo: «La corrigió la IA de Alfa». */
export function fraseDeCambio(c: CambioVisto, hoy: Date): string {
  const ia = c.proyecto ? `la IA de ${c.proyecto}` : 'una IA'
  if (c.de === 'ia') return c.que === 'sumada' ? `Entrada nueva, de ${ia}` : `La corrigió ${ia}`
  if (c.de === 'a-mano')
    return `${c.que === 'sumada' ? 'Sumada' : c.que === 'borrada' ? 'Borrada' : 'Editada'} a mano, fuera de Iridium`
  if (c.de === 'publicada')
    return c.que === 'sumada'
      ? 'Llegó con la biblioteca publicada'
      : c.que === 'borrada'
        ? 'Ya no viene en la biblioteca publicada'
        : 'Puesta al día con la biblioteca publicada'
  const cual = c.version ? `la versión ${deCuando(c.version, hoy)}` : 'otra versión'
  if (c.que === 'borrada') return 'La borraste tú'
  if (c.que === 'recuperada') return `La recuperaste: ${cual}`
  if (c.que === 'volvio') return `Volviste a ${cual}`
  if (c.que === 'usa-nueva') return 'Elegiste la nueva de la biblioteca publicada'
  return c.que === 'sumada' ? 'La sumaste tú' : 'La cambiaste tú'
}

/** Los filtros de Cambios: quién lo hizo. */
export const QUIENES = [
  { clave: '', nombre: 'Todos', de: null },
  { clave: 'ia', nombre: 'De las IA', de: 'ia' },
  { clave: 'usuario', nombre: 'Tuyos', de: 'usuario' },
  { clave: 'publicada', nombre: 'Publicados', de: 'publicada' },
  { clave: 'a-mano', nombre: 'A mano', de: 'a-mano' },
] as const

/** Lo investigado que nadie usó todavía en un proyecto: su **Fuente:** termina en ` · sin probar` (D-443). */
export const sinProbar = (fuente: string | null): boolean => / · sin probar\.?$/i.test(fuente ?? '')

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
 * **para revisar** (BI-1): una entrada de afuera revisada hace más de un año (la regla de la skill `biblioteca` › Cómo es una entrada:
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
    sinProbar(e.fuente) ? 'sin probar' : null,
    revisadaEnPalabras(e.revisada, hoy),
  ]
    .filter(Boolean)
    .join(' · ')
}

/** Las entradas del área elegida (`''`: todas) que tienen cada palabra buscada en el título o en la línea de abajo. */
export function filtrarEntradas(
  entradas: readonly EntradaVista[],
  area: string,
  busqueda: string,
  hoy: Date,
): EntradaVista[] {
  return entradas.filter(
    (e) => (!area || e.area === area) && tieneLoBuscado(`${e.titulo} ${detalleDeEntrada(e, hoy)}`, busqueda),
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
