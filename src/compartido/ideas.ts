// Las ideas de un proyecto con framework viejo (R-8), como las recibe la ventana.
import type { Cita } from './citas'
import { type Enlace, partesDe, type ResultadoAnotar, tituloDe } from './enlaces'
import { type Bloque, diaDe, escribirNotas, leerNotas, sinMarcas } from './notas'

/** Una sección de ideas de un proyecto (R-8): `07-construccion.md` › Ideas nuevas o `00-idea.md` › Ideas para después. */
export interface SeccionIdeasProyecto {
  documento: string
  titulo: string
  /** Para abrirla en Docs; null si el índice no la encuentra. */
  ancla: string | null
  /** El cuerpo como HTML (el render de Docs); '' si está vacía. */
  html: string
  cantidad: number
}

/** Las ideas del proyecto, en el orden de `SECCIONES_IDEAS`; sin secciones si no tiene ninguna de las dos. */
export interface IdeasProyecto {
  secciones: SeccionIdeasProyecto[]
}

// La sección Ideas (frente Ideas, D-128 a D-130; `modulos/ideas/diseno-tecnico.md`): cada idea es un `T-n` de
// `trabajo.md` con `Idea:`; la ventana la ve con las palabras del usuario.

/**
 * De quién es: la anotó el usuario, la IA, o es un pedido a Iridium que dejó la IA de otro proyecto (D-374). Los enlaces
 * viven en Enlaces (D-377): Ideas muestra los que están por ver, aparte (`EnlacesDeIdeas`).
 */
export type DeQuienIdea = 'usuario' | 'IA' | 'pedido'

/** Los estados como los ve el usuario (D-129): `nueva`, `pendiente`/`en curso`/`en pausa`, `descartado`, `hecho`. */
export type EstadoIdea = 'sin-evaluar' | 'aprobada' | 'rechazada' | 'hecha'

export interface IdeaVista {
  /** `T-12` */
  codigo: string
  titulo: string
  de: DeQuienIdea
  estado: EstadoIdea
  fecha: string | null
  /**
   * En un pedido (D-374), el proyecto que lo pidió (`De:`); null si no lo dice (un pedido movido a un proyecto, que
   * queda «de otro proyecto»). Falta en las demás.
   */
  pedidoDe?: string | null
  /** El texto de `trabajo.md`: la idea de la IA (Markdown). */
  texto: string
  /** Si tiene nota en `docs/ideas/T-n.md` (solo las del usuario). */
  conNota: boolean
}

export const FILTROS_IDEAS = [
  'todo',
  'para-revisar',
  'pedidos',
  'sin-evaluar',
  'aprobadas',
  'rechazadas',
  'hechas',
] as const
export type FiltroIdeas = (typeof FILTROS_IDEAS)[number]

/** Los enlaces que ve Ideas (EN-8, D-377): los del proyecto o, en el inicio, los que no tienen proyecto. */
export interface EnlacesDeIdeas {
  /** La carpeta del proyecto, como la nombra Enlaces; null en el inicio. */
  carpeta: string | null
  /** En todos sus estados: la pantalla muestra los que están por ver y cuenta los demás. */
  lista: Enlace[]
  /** Enlaces no se pudo leer o guardar (EN-14): qué pasó, en palabras. */
  error: string | null
}

/** Las ideas de un proyecto: solo los que siguen el framework tienen `trabajo.md`. */
export type IdeasDeProyecto =
  | { tipo: 'ok'; ideas: IdeaVista[]; enlaces?: EnlacesDeIdeas }
  | { tipo: 'sin-framework' }
  | { tipo: 'error'; mensaje: string }

/** Lo que devuelve un cambio: el código de la idea, o por qué no se pudo (la pantalla no pierde lo escrito, ID-11). */
export type ResultadoIdea = { tipo: 'ok'; codigo: string } | { tipo: 'error'; mensaje: string }

/** Lo que pasó con un enlace pegado en Ideas: quedó en Enlaces, nuevo o el que ya estaba (EN-8). */
export interface EnlaceAnotado {
  tipo: 'enlace'
  resultado: Exclude<ResultadoAnotar, { tipo: 'no-es' }>
}

/** Anotar en el campo de arriba: una idea (su código) o un enlace. */
export type ResultadoAnotarIdea = ResultadoIdea | EnlaceAnotado

/**
 * La nota de una idea, sin el título; '' si no tiene. `imagenes`: por ruta (`T-n/archivo`, relativa a `docs/ideas/`),
 * la imagen como `data:`; falta la que no está.
 */
export type NotaIdea =
  | { tipo: 'ok'; texto: string; imagenes: Record<string, string> }
  | { tipo: 'error'; mensaje: string }

/** Los estados a los que la pasa Iridium (ID-3): volver a sin evaluar, aprobar y rechazar. */
export const ESTADOS_DESDE_IDEAS = ['nueva', 'pendiente', 'descartado'] as const
export type EstadoDesdeIdeas = (typeof ESTADOS_DESDE_IDEAS)[number]

/** Si la idea entra en el filtro (ID-3): «Todo» no muestra las hechas. «Para revisar» es solo de los enlaces. */
export function entraEnFiltro(idea: IdeaVista, filtro: FiltroIdeas): boolean {
  switch (filtro) {
    case 'todo':
      return idea.estado !== 'hecha'
    case 'para-revisar':
      return false
    case 'pedidos':
      return idea.de === 'pedido' && idea.estado !== 'hecha'
    case 'sin-evaluar':
      return idea.estado === 'sin-evaluar'
    case 'aprobadas':
      return idea.estado === 'aprobada'
    case 'rechazadas':
      return idea.estado === 'rechazada'
    case 'hechas':
      return idea.estado === 'hecha'
  }
}

/** Cuántas hay en cada filtro; `porVer` son los enlaces por ver, que están en «Todo» y en «Para revisar». */
export function contarPorFiltro(ideas: readonly IdeaVista[], porVer = 0): Record<FiltroIdeas, number> {
  const r = {
    todo: porVer,
    'para-revisar': porVer,
    pedidos: 0,
    'sin-evaluar': 0,
    aprobadas: 0,
    rechazadas: 0,
    hechas: 0,
  }
  for (const i of ideas) for (const f of Object.keys(r) as FiltroIdeas[]) if (entraEnFiltro(i, f)) r[f]++
  return r
}

/**
 * El nombre de un enlace, de su dirección y sin leer la página (D-130): en GitHub, `dueño/repo`; si no, el último
 * tramo de la dirección o el sitio. Una dirección que no se entiende, entera.
 */
export function nombreDeEnlace(url: string): { nombre: string; sitio: string | null } {
  try {
    const u = new URL(url)
    const sitio = u.hostname.replace(/^www\./, '')
    const tramos = u.pathname
      .split('/')
      .filter(Boolean)
      .map((t) => {
        try {
          return decodeURIComponent(t)
        } catch {
          return t
        }
      })
    if (sitio === 'github.com' && tramos.length >= 2)
      return { nombre: `${tramos[0]}/${tramos[1]?.replace(/\.git$/, '')}`, sitio }
    const ultimo = tramos.at(-1)?.replace(/\.(html?|php|aspx?)$/i, '')
    return ultimo ? { nombre: ultimo, sitio } : { nombre: sitio, sitio: null }
  } catch {
    return { nombre: url, sitio: null }
  }
}

/** Las líneas que la IA suma a un enlace o una idea al evaluarla o cerrarla («Evaluada el 2026-11-26: …», R-168). */
export const LINEA_DE_LA_IA =
  /^(?:(?:Evaluada|Aprobada|Hecho|Hecha|Construido|Construida|Definida|Revisado|Revisada) el \d{4}-\d{2}-\d{2}|Recomendaci[oó]n:)/

/** Lo que la IA recomienda hacer con una idea evaluada (D-383): el usuario decide. */
export interface Recomendacion {
  que: 'aprobar' | 'rechazar'
  porque: string
}

const RECOMENDACION = /^\s*Recomendaci[oó]n:\s*(.*?)\s*$/m

/**
 * `Recomendación: aprobar — por qué`, debajo de la evaluación (D-383). null si no está; `mal` si está y no se entiende
 * (otra palabra, o sin el porqué): el control lo marca y la pantalla no la muestra.
 */
export function leerRecomendacion(texto: string): Recomendacion | 'mal' | null {
  const linea = RECOMENDACION.exec(texto)
  if (!linea) return null
  const m = /^(aprobar|rechazar)\s*[—–-]\s*(\S.*)$/i.exec(linea[1] ?? '')
  if (!m?.[1] || !m[2]) return 'mal'
  return { que: m[1].toLowerCase() as Recomendacion['que'], porque: m[2] }
}

/** La recomendación que se muestra: la de una idea que el usuario todavía no aprobó ni rechazó. */
export function recomendacionDe(idea: Pick<IdeaVista, 'estado' | 'texto'>): Recomendacion | null {
  if (idea.estado !== 'sin-evaluar') return null
  const r = leerRecomendacion(idea.texto)
  return r === 'mal' ? null : r
}

/** Un comentario del usuario en una idea, o lo que le respondió la IA (R-218). */
export interface ComentarioDeIdea {
  de: 'usuario' | 'IA'
  /** `AAAA-MM-DD` */
  fecha: string
  texto: string
}

const COMENTARIO = /^\s*(Comentario|Respuesta) el (\d{4}-\d{2}-\d{2}):\s*(\S.*?)\s*$/

/** Lo conversado en una idea, en orden: `Comentario el …: …` es del usuario; `Respuesta el …: …`, de la IA. */
export function comentariosDe(texto: string): ComentarioDeIdea[] {
  return texto.split(/\r?\n/).flatMap((l) => {
    const m = COMENTARIO.exec(l)
    return m?.[2] && m[3]
      ? [{ de: m[1] === 'Comentario' ? ('usuario' as const) : ('IA' as const), fecha: m[2], texto: m[3] }]
      : []
  })
}

/** Cuántos comentarios del usuario esperan a la IA: los que están después de su última respuesta. */
export function comentariosSinResponder(texto: string): number {
  const todos = comentariosDe(texto)
  return todos.length - 1 - todos.findLastIndex((c) => c.de === 'IA')
}

/** La línea con que se guarda un comentario: en un solo renglón, para que no rompa `trabajo.md`. null si está vacío. */
export function lineaDeComentario(escrito: string, dia: string): string | null {
  const t = escrito.replace(/\s+/g, ' ').trim()
  return t ? `Comentario el ${dia}: ${t}` : null
}

/** Cuándo rechazó el usuario una idea y, si lo dijo, por qué (T-248). */
export interface RechazoDeIdea {
  /** `AAAA-MM-DD` */
  fecha: string
  motivo: string | null
}

const RECHAZO = /^\s*Rechazada el (\d{4}-\d{2}-\d{2})(?::\s*(\S.*?)| por el usuario\.?|\.)?\s*$/

/** `Rechazada el AAAA-MM-DD: por qué`, o `… por el usuario.` sin motivo; null si no está (las de antes de T-248). */
export function rechazoDe(texto: string): RechazoDeIdea | null {
  for (const l of texto.split(/\r?\n/)) {
    const m = RECHAZO.exec(l)
    if (m?.[1]) return { fecha: m[1], motivo: m[2] ?? null }
  }
  return null
}

/** Si el renglón es el del rechazo, el que escribe Iridium. */
export const esLineaDeRechazo = (linea: string): boolean => RECHAZO.test(linea)

/** La línea con que se guarda un rechazo: el motivo, en un solo renglón, para que no rompa `trabajo.md`. */
export function lineaDeRechazo(dia: string, motivo = ''): string {
  const t = motivo.replace(/\s+/g, ' ').trim()
  return t ? `Rechazada el ${dia}: ${t}` : `Rechazada el ${dia} por el usuario.`
}

/** Pasados estos días, una rechazada se pliega al final de la lista (T-248). */
export const DIAS_RECHAZADA_A_LA_VISTA = 30

/**
 * Si se rechazó hace más de un mes. Las que no dicen cuándo se rechazaron (las de antes de T-248) cuentan desde que se
 * anotaron; sin ninguna fecha, siguen a la vista.
 */
export function rechazadaVieja(idea: Pick<IdeaVista, 'estado' | 'texto' | 'fecha'>, hoy: Date): boolean {
  if (idea.estado !== 'rechazada') return false
  const fecha =
    rechazoDe(idea.texto)?.fecha ??
    /^\s*Descartad[oa] el (\d{4}-\d{2}-\d{2})/m.exec(idea.texto)?.[1] ??
    idea.fecha
  if (!fecha) return false
  const limite = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - DIAS_RECHAZADA_A_LA_VISTA)
  return fecha < diaDe(limite)
}

/** El texto sin lo que se ve aparte: la recomendación, los comentarios y el rechazo. */
export function sinRecomendacion(texto: string): string {
  return texto
    .split(/\r?\n/)
    .filter((l) => !RECOMENDACION.test(l) && !COMENTARIO.test(l) && !RECHAZO.test(l))
    .join('\n')
    .trim()
}

/** Lo que dijo la IA al evaluarla, sin la fecha: se muestra en una idea del usuario, donde el texto es su nota. */
export function evaluacionDe(texto: string): string | null {
  const m = /^\s*Evaluada el \d{4}-\d{2}-\d{2}:?\s*(\S.*)$/m.exec(texto)
  return m?.[1] ? m[1].charAt(0).toUpperCase() + m[1].slice(1) : null
}

/**
 * El texto de un `Idea: enlace` partido en dos: lo que escribió quien lo anotó, que pasa a Enlaces como su nota, y las
 * líneas que sumó la IA («Evaluada el …»), que quedan en `trabajo.md`.
 */
export function partesDeEnlace(texto: string): { escrito: string; deLaIa: string } {
  const lineas = texto.split(/\r?\n/)
  const deLaIa = lineas.filter((l) => LINEA_DE_LA_IA.test(l.trim()))
  const escrito = lineas.filter((l) => !LINEA_DE_LA_IA.test(l.trim()))
  return {
    escrito: escrito
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim(),
    deLaIa: deLaIa.map((l) => l.trim()).join('\n'),
  }
}

/** El detalle de un enlace en «Para revisar» (EN-8): el tipo (o el sitio) y el resumen o, sin él, la nota. */
export function detalleParaRevisar(e: Enlace): string {
  const texto = e.resumen?.trim() || e.nota.trim() || (e.noLeido ? 'no se pudo leer' : 'sin resumen todavía')
  return `${e.tipo ?? partesDe(e.url).sitio} · ${texto.replace(/\s+/g, ' ')}`
}

/**
 * Revisar con la IA (ID-4, ID-9, EN-8): el pedido que queda citado en la conversación (Q-182), con la nota del usuario
 * debajo. El enlace está en Enlaces: cuando la IA anota lo que el usuario elige, lo pasa a absorbido con esas ideas.
 */
export function pedidoRevisar(e: Pick<Enlace, 'url' | 'nota'>, proyecto: string): string {
  const pedido = [
    `Revisa ${e.url} (está en Enlaces): ¿qué podemos sacar de ahí para ${proyecto}?`,
    'Cuando anotes lo que yo elija, márcalo con `enlace_marcar` como absorbido, con los códigos de esas ideas.',
  ].join('\n')
  const nota = e.nota.trim()
  return nota ? `${pedido}\n\nMi nota: ${nota}` : pedido
}

/** Revisar con la IA, como cita del campo de la conversación (Q-182): se envía con lo que escriba el usuario. */
export function citaRevisar(e: Pick<Enlace, 'id' | 'url' | 'nota' | 'titulo'>, proyecto: string): Cita {
  return { clave: `enlace:${e.id}`, tipo: 'Revisar', nombre: tituloDe(e), texto: pedidoRevisar(e, proyecto) }
}

/** La marca de un pedido (D-374): «Pedido de Alfa», o «Pedido de otro proyecto» si ya no dice de cuál. */
export function marcaDePedido(idea: Pick<IdeaVista, 'pedidoDe'>): string {
  return `Pedido de ${idea.pedidoDe?.trim() || 'otro proyecto'}`
}

/** Hablar de esta idea (ID-6, Q-182): la idea queda citada en el campo de la conversación, para escribir sobre ella. */
export function citaHablar(idea: Pick<IdeaVista, 'codigo' | 'titulo'>): Cita {
  return {
    clave: idea.codigo,
    tipo: 'Idea',
    nombre: idea.titulo,
    texto: `Sobre la idea ${idea.codigo} «${idea.titulo}»`,
  }
}

// La nota de una idea abierta (ID-2, ID-I3): una hoja como la del bloc, con el título en el primer párrafo y debajo la
// nota con su formato (párrafos, enlaces e imágenes; `compartido/notas.ts`, sin fechas).

/** Los bloques de la hoja de una idea: el título, y la nota debajo. */
export function bloquesDeIdea(titulo: string, nota: string): Bloque[] {
  return [
    { tipo: 'parrafo', partes: [{ tipo: 'texto', texto: titulo }] },
    ...leerNotas(nota).filter((b) => b.tipo !== 'fecha'),
  ]
}

const comoTitulo = (t: string) => sinMarcas(t.trim()).replace(/\s+/g, ' ').replace(/[.:]$/, '').toLowerCase()

/**
 * Si la nota empieza repitiendo el título (T-312), ese renglón aparte, para no mostrarlo dos veces; si no, `repetido`
 * es ''. No se borra del archivo: `conRepetido` lo vuelve a poner al guardar.
 */
export function separarRepetido(titulo: string, nota: string): { repetido: string; resto: string } {
  const m = /^(?:[ \t]*\r?\n)*([^\r\n]+)((?:\r?\n[ \t]*)*)/.exec(nota)
  if (!m?.[1] || comoTitulo(titulo) === '' || comoTitulo(m[1]) !== comoTitulo(titulo))
    return { repetido: '', resto: nota }
  return { repetido: `${m[1]}${m[2] || '\n\n'}`, resto: nota.slice(m[0].length) }
}

/** Lo escrito en la hoja con el renglón que no se mostró, en su lugar. */
export function conRepetido(escrito: string, repetido: string): string {
  if (!repetido) return escrito
  const [titulo = '', ...cuerpo] = escrito.split('\n')
  return escritoDeIdea(bloquesDeIdea(titulo, `${repetido}${cuerpo.join('\n')}`))
}

/**
 * Lo escrito en la hoja de una idea, como lo guarda Iridium: el título en la primera línea y la nota debajo. Si el
 * primer párrafo tiene más de un renglón, los demás pasan a la nota; si arriba quedó una imagen, no hay título.
 */
export function escritoDeIdea(bloques: readonly Bloque[]): string {
  const [primero, ...resto] = bloques
  let titulo = ''
  const nota: Bloque[] = [...resto]
  if (primero?.tipo === 'parrafo') {
    const [linea = '', ...mas] = escribirNotas([primero]).trimEnd().split('\n')
    titulo = linea.trim()
    if (mas.length) nota.unshift(...leerNotas(mas.join('\n')))
  } else if (primero) nota.unshift(primero)
  const cuerpo = escribirNotas(nota.filter((b) => b.tipo !== 'fecha')).trimEnd()
  return cuerpo ? `${titulo}\n${cuerpo}` : titulo
}
