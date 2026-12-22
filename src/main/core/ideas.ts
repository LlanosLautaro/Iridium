// La sección Ideas (frente Ideas, D-128 a D-130; `modulos/ideas/diseno-tecnico.md`): de los `T-n` de `trabajo.md` a
// la lista, y los cambios que hace Iridium en el texto de `trabajo.md`. Reglas puras: reciben y devuelven texto.

import { esDireccion } from '../../compartido/enlaces'
import {
  type DeQuienIdea,
  type EstadoIdea,
  esLineaDeRechazo,
  type IdeaVista,
  lineaDeRechazo,
  rechazoDe,
  sinRecomendacion,
} from '../../compartido/ideas'
import { diaDe } from '../../compartido/notas'
import type { Estado } from './estados'
import { type ItemTrabajo, leerTrabajo } from './trabajo'
import { partirLineas } from './visor/lineas'

// Lo que también usa la pantalla vive en `compartido/ideas.ts`.
export { contarPorFiltro, entraEnFiltro, nombreDeEnlace } from '../../compartido/ideas'

/** Lo que se escribía al rechazar antes de T-248, sin fecha: se sigue sacando al volver la idea a sin evaluar. */
export const MOTIVO_RECHAZO = 'Rechazada por el usuario.'

const ESTADO_IDEA: Record<Estado, EstadoIdea> = {
  nueva: 'sin-evaluar',
  pendiente: 'aprobada',
  'en curso': 'aprobada',
  'en pausa': 'aprobada',
  descartado: 'rechazada',
  hecho: 'hecha',
}

/** Un `Idea: enlace` de antes de Enlaces (D-380): con su dirección, vive en Enlaces y no en la lista de Ideas. */
export const esEnlaceDeAntes = (i: Pick<ItemTrabajo, 'idea' | 'enlace'>): boolean =>
  i.idea === 'enlace' && esDireccion(i.enlace ?? '')

/**
 * Los `T-n` que son ideas: los que tienen `Idea:` y los `nueva` sin él (se leen como de la IA, D-130), sin los enlaces,
 * que están en Enlaces (uno sin una dirección que se entienda se ve como de la IA: no se pierde). Lo más nuevo primero:
 * por fecha y, el mismo día, por código.
 */
export function ideasDe(
  items: readonly ItemTrabajo[],
  conNota: ReadonlySet<string> = new Set(),
): IdeaVista[] {
  const ideas: IdeaVista[] = []
  for (const i of items) {
    if (esEnlaceDeAntes(i)) continue
    const de =
      i.idea === 'enlace' ? 'IA' : (i.idea ?? (i.ideaTexto === null && i.estado === 'nueva' ? 'IA' : null))
    if (!de) continue
    ideas.push({
      codigo: i.codigo,
      titulo: i.titulo,
      de,
      estado: i.estado ? ESTADO_IDEA[i.estado] : 'sin-evaluar',
      fecha: i.fecha,
      ...(de === 'pedido' ? { pedidoDe: i.de } : {}),
      texto: i.texto.replace(/^(\s*)\\#/gm, '$1#'),
      conNota: de === 'usuario' && conNota.has(i.codigo),
    })
  }
  const numero = (c: string) => Number(c.slice(2))
  return ideas.sort(
    (a, b) => (b.fecha ?? '').localeCompare(a.fecha ?? '') || numero(b.codigo) - numero(a.codigo),
  )
}

/** Lo que se escribió en el campo de arriba (ID-1, ID-4). */
export type Anotado =
  | { tipo: 'idea'; titulo: string; nota: string }
  | { tipo: 'enlace'; url: string; descripcion: string }

const DIRECCION = /^<?(https?:\/\/[^\s<>]+?)>?$/i
/** La dirección al empezar y, en el mismo renglón, lo que se escribió después. */
const DIRECCION_Y_NOTA = /^<?(https?:\/\/[^\s<>]+?)>?\s+(\S.*)$/i

/**
 * Una línea que es solo una dirección, o empezar con ella, si es la única dirección de lo escrito, lo vuelve un enlace
 * para revisar (lo demás es su descripción, que va a su nota en Enlaces). Una frase que la nombra es una idea. Si no, la primera línea es el título y el resto, la nota. null si no hay nada.
 */
export function leerAnotado(texto: string): Anotado | null {
  const lineas = partirLineas(texto.trim()).map((l) => l.trimEnd())
  if (!lineas.join('').trim()) return null
  const sola = lineas.findIndex((l) => DIRECCION.test(l.trim()))
  const direcciones = (texto.match(/https?:\/\//gi) ?? []).length
  if (sola >= 0 && direcciones === 1) {
    const url = DIRECCION.exec(lineas[sola]?.trim() ?? '')?.[1] ?? ''
    const descripcion = lineas
      .filter((_, n) => n !== sola)
      .join('\n')
      .trim()
    return { tipo: 'enlace', url, descripcion }
  }
  const [primera = '', ...resto] = lineas
  const alEmpezar = direcciones === 1 ? DIRECCION_Y_NOTA.exec(primera) : null
  if (alEmpezar?.[1])
    return { tipo: 'enlace', url: alEmpezar[1], descripcion: [alEmpezar[2], ...resto].join('\n').trim() }
  return { tipo: 'idea', titulo: limpiarTitulo(primera), nota: resto.join('\n').trim() }
}

/** Un título que no rompe la línea `## T-n — título`: sin saltos ni `#` al principio, con los espacios juntos. */
export function limpiarTitulo(texto: string): string {
  return texto
    .replace(/\s+/g, ' ')
    .replace(/^[#\s]+/, '')
    .trim()
}

/** Un valor de la línea de datos (`De: Alfa`): en una línea, sin el separador ` · ` ni las marcas de Markdown. */
export function limpiarDato(texto: string): string {
  return texto
    .replace(/[·*_`]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** El código que sigue: el más alto + 1 (también los que no se pudieron leer bien). */
export function siguienteCodigo(texto: string): string {
  let mayor = 0
  for (const m of texto.matchAll(/^##\s+T-0*(\d{1,4})\b/gm)) mayor = Math.max(mayor, Number(m[1]))
  return `T-${mayor + 1}`
}

const numeroDe = (codigo: string) => Number(/^T-(\d+)$/.exec(codigo)?.[1] ?? 0)

export interface IdeaNueva {
  titulo: string
  de: DeQuienIdea
  fecha: string
  /** Solo en un pedido a Iridium (D-374): el proyecto que lo pide. */
  pedidoDe?: string
  /** El texto debajo de la línea de datos (el porqué de un pedido); vacío en las del usuario. */
  texto?: string
}

function finDeLinea(texto: string): string {
  return texto.includes('\r\n') ? '\r\n' : '\n'
}

/**
 * Agrega la idea al final de `trabajo.md` (o crea su título, `encabezado`: el de `sueltas.md` es otro) y devuelve el
 * texto nuevo con su código.
 */
export function agregarIdea(
  texto: string,
  idea: IdeaNueva,
  encabezado = '# Trabajo',
  dado: string | null = null,
): { texto: string; codigo: string } {
  const eol = finDeLinea(texto)
  // El que dio Iridium (D-254), salvo que el archivo ya tenga uno mayor (escrito a mano después de pedirlo).
  const propio = siguienteCodigo(texto)
  const codigo = dado && numeroDe(dado) > numeroDe(propio) ? dado : propio
  const datos = [
    'Estado: nueva',
    `Idea: ${idea.de}`,
    `Fecha: ${idea.fecha}`,
    ...(idea.de === 'pedido' && idea.pedidoDe?.trim() ? [`De: ${limpiarDato(idea.pedidoDe)}`] : []),
  ].join(' · ')
  // Una línea que empieza con # (un título copiado de una página) se escribe como \#: si no, sería un título de
  // `trabajo.md`, y con «## T-n —» un ítem más.
  const cuerpo = idea.texto?.trim()
    ? partirLineas(idea.texto.trim()).map((l) => l.replace(/^(\s*)#/, '$1\\#'))
    : []
  const bloque = [`## ${codigo} — ${limpiarTitulo(idea.titulo)}`, datos, ...cuerpo]
  const base = texto.trim() ? texto.replace(/\s+$/, '') : encabezado
  return { texto: `${base}${eol}${eol}${bloque.join(eol)}${eol}`, codigo }
}

const DATOS = /^\s*[*_]*\p{L}+[*_]*:/u

/** Dónde termina el ítem que empieza en `desde`: la línea del título siguiente, o el final. */
function finDeItem(lineas: readonly string[], desde: number): number {
  let fin = desde + 1
  while (fin < lineas.length && !/^#{1,2}\s/.test(lineas[fin] ?? '')) fin++
  return fin
}

/** El ítem y dónde está su línea de datos (la primera no vacía después del título); null si no está. */
function ubicar(
  lineas: readonly string[],
  codigo: string,
): { item: ItemTrabajo; datos: number | null } | null {
  const item = leerTrabajo(lineas.join('\n')).items.find((i) => i.codigo === codigo)
  if (!item) return null
  for (let n = item.linea + 1; n < lineas.length; n++) {
    const l = lineas[n] ?? ''
    if (!l.trim()) continue
    return { item, datos: DATOS.test(l) && !l.startsWith('#') ? n : null }
  }
  return { item, datos: null }
}

/**
 * Cambia el estado de una idea (ID-3). Al pasarla a `descartado` suma al final `Rechazada el <dia> por el usuario.`
 * (T-248; el porqué lo pone `cambiarMotivo`); al sacarla, borra esa línea. A una idea sin `Idea:` le agrega `Idea: IA`, para que siga en Ideas
 * fuera de `nueva` (D-130). null si el código no está.
 */
export function cambiarEstado(
  texto: string,
  codigo: string,
  estado: Estado,
  dia = diaDe(new Date()),
): string | null {
  const lineas = partirLineas(texto)
  const u = ubicar(lineas, codigo)
  if (!u) return null
  // Ya estaba rechazada (la descartó la IA mientras tanto): no se le pisa el motivo.
  if (estado === 'descartado' && u.item.estado === 'descartado') return texto
  const nuevo = [`Estado: ${estado}`, ...(u.item.ideaTexto === null ? ['Idea: IA'] : [])]
  let n = u.datos
  if (n === null) {
    n = u.item.linea + 1
    lineas.splice(n, 0, nuevo.join(' · '))
  } else {
    const partes = (lineas[n] ?? '').split(/\s*·\s*/)
    const i = partes.findIndex((p) => /^\s*[*_]*estado[*_]*:/i.test(p))
    if (i >= 0) partes.splice(i, 1, ...nuevo)
    else partes.unshift(...nuevo)
    lineas[n] = partes.join(' · ')
  }
  // Un comentario (R-218) no cuenta como motivo escrito: el que puso Iridium se va igual.
  if (estado !== 'descartado' && sinRecomendacion(u.item.texto) === MOTIVO_RECHAZO) {
    const k = lineas.findIndex((l, j) => j > (n ?? 0) && l.trim() === MOTIVO_RECHAZO)
    if (k >= 0) lineas.splice(k, 1)
  }
  for (let k = finDeItem(lineas, u.item.linea) - 1; k > n; k--)
    if (esLineaDeRechazo(lineas[k] ?? '')) lineas.splice(k, 1)
  const nuevoTexto = lineas.join(finDeLinea(texto))
  return estado === 'descartado' ? sumarLinea(nuevoTexto, codigo, lineaDeRechazo(dia)) : nuevoTexto
}

/**
 * Anota por qué se rechazó una idea (T-248), o lo saca si llega vacío; la fecha del rechazo no cambia. null si el
 * código no está o la idea no tiene su rechazo escrito (volvió a sin evaluar, o es de antes).
 */
export function cambiarMotivo(texto: string, codigo: string, motivo: string): string | null {
  const lineas = partirLineas(texto)
  const u = ubicar(lineas, codigo)
  const rechazo = u?.item.estado === 'descartado' ? rechazoDe(u.item.texto) : null
  if (!u || !rechazo) return null
  const fin = finDeItem(lineas, u.item.linea)
  const k = lineas.findIndex((l, j) => j > u.item.linea && j < fin && esLineaDeRechazo(l))
  if (k < 0) return null
  lineas[k] = lineaDeRechazo(rechazo.fecha, motivo)
  return lineas.join(finDeLinea(texto))
}

/** Cambia el título de una idea (ID-2: la primera línea de la nota). null si el código no está o queda vacío. */
export function cambiarTitulo(texto: string, codigo: string, titulo: string): string | null {
  const limpio = limpiarTitulo(titulo)
  const lineas = partirLineas(texto)
  const u = ubicar(lineas, codigo)
  if (!u || !limpio) return null
  lineas[u.item.linea] = `## ${codigo} — ${limpio}`
  return lineas.join(finDeLinea(texto))
}

/** Suma una línea al final del texto de un ítem, sin tocar lo demás. null si el código no está. */
export function sumarLinea(texto: string, codigo: string, linea: string): string | null {
  const lineas = partirLineas(texto)
  const u = ubicar(lineas, codigo)
  if (!u) return null
  let fin = finDeItem(lineas, u.item.linea)
  while (fin > u.item.linea + 1 && !lineas[fin - 1]?.trim()) fin--
  lineas.splice(fin, 0, linea)
  return lineas.join(finDeLinea(texto))
}

/** Saca el ítem entero, hasta el título siguiente (ID-8; quién puede borrar lo decide quien llama). null si no está. */
export function quitarIdea(texto: string, codigo: string): string | null {
  const lineas = partirLineas(texto)
  const u = ubicar(lineas, codigo)
  if (!u) return null
  const fin = finDeItem(lineas, u.item.linea)
  lineas.splice(u.item.linea, fin - u.item.linea)
  while (lineas.length > 1 && !lineas.at(-1)?.trim() && !lineas.at(-2)?.trim()) lineas.pop()
  return lineas.join(finDeLinea(texto))
}

/**
 * La nota de una idea que pasa de `de` a `a` (Mover a un proyecto, ID-7): sus imágenes están en la carpeta con el
 * código (`T-3/AAAA-MM-DD-n.png`), así que cada línea de imagen que apunta ahí pasa a la carpeta del código nuevo. El
 * resto del texto no se toca.
 */
export function notaConOtroCodigo(nota: string, de: string, a: string): string {
  return nota.replace(
    // También la imagen de una vista previa (T-76), que va en la cita: `> ![](T-n/…)`.
    new RegExp(`^(\\s*(?:>\\s?)?!\\[[^\\]]*\\]\\(<?)${de}/`, 'gm'),
    (_, inicio: string) => `${inicio}${a}/`,
  )
}
