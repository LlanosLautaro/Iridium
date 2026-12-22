// Las ideas de un proyecto con framework viejo (R-8), como las recibe la ventana.
import type { Cita } from './citas'
import { type Bloque, escribirNotas, leerNotas } from './notas'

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
 * De quién es: la anotó el usuario, la IA, es un enlace para revisar o un pedido a Iridium que dejó la IA de otro
 * proyecto (D-374).
 */
export type DeQuienIdea = 'usuario' | 'IA' | 'enlace' | 'pedido'

/** Los estados como los ve el usuario (D-129): `nueva`, `pendiente`/`en curso`/`en pausa`, `descartado`, `hecho`. */
export type EstadoIdea = 'sin-evaluar' | 'aprobada' | 'rechazada' | 'hecha'

export interface IdeaVista {
  /** `T-12` */
  codigo: string
  titulo: string
  de: DeQuienIdea
  estado: EstadoIdea
  fecha: string | null
  /** La dirección de un enlace para revisar; null en las ideas. */
  enlace: string | null
  /**
   * En un pedido (D-374), el proyecto que lo pidió (`De:`); null si no lo dice (un pedido movido a un proyecto, que
   * queda «de otro proyecto»). Falta en las demás.
   */
  pedidoDe?: string | null
  /** El texto de `trabajo.md`: la idea de la IA o la descripción de un enlace (Markdown). */
  texto: string
  /** Si tiene nota en `docs/ideas/T-n.md` (solo las del usuario). */
  conNota: boolean
  /**
   * La vista previa de un enlace para revisar (T-215), guardada en su nota al anotarlo: el título y la descripción del
   * sitio y su imagen como `data:`. Falta si no tiene.
   */
  vista?: { titulo: string; descripcion: string | null; imagen: string | null }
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

/** Las ideas de un proyecto: solo los que siguen el framework tienen `trabajo.md`. */
export type IdeasDeProyecto =
  | { tipo: 'ok'; ideas: IdeaVista[] }
  | { tipo: 'sin-framework' }
  | { tipo: 'error'; mensaje: string }

/** Lo que devuelve un cambio: el código de la idea, o por qué no se pudo (la pantalla no pierde lo escrito, ID-11). */
export type ResultadoIdea = { tipo: 'ok'; codigo: string } | { tipo: 'error'; mensaje: string }

/**
 * La nota de una idea, sin el título; '' si no tiene. `imagenes`: por ruta (`T-n/archivo`, relativa a `docs/ideas/`),
 * la imagen como `data:`; falta la que no está.
 */
export type NotaIdea =
  | { tipo: 'ok'; texto: string; imagenes: Record<string, string> }
  | { tipo: 'error'; mensaje: string }

/** Los estados a los que la pasa Iridium (ID-3): aprobar, rechazar, volver a sin evaluar y marcar revisado. */
export const ESTADOS_DESDE_IDEAS = ['nueva', 'pendiente', 'descartado', 'hecho'] as const
export type EstadoDesdeIdeas = (typeof ESTADOS_DESDE_IDEAS)[number]

/** Si la idea entra en el filtro (ID-3): «Todo» no muestra las hechas; un enlace revisado es una hecha. */
export function entraEnFiltro(idea: IdeaVista, filtro: FiltroIdeas): boolean {
  const enlace = idea.de === 'enlace'
  switch (filtro) {
    case 'todo':
      return idea.estado !== 'hecha'
    case 'para-revisar':
      return enlace && idea.estado !== 'hecha'
    case 'pedidos':
      return idea.de === 'pedido' && idea.estado !== 'hecha'
    case 'sin-evaluar':
      return !enlace && idea.estado === 'sin-evaluar'
    case 'aprobadas':
      return !enlace && idea.estado === 'aprobada'
    case 'rechazadas':
      return !enlace && idea.estado === 'rechazada'
    case 'hechas':
      return idea.estado === 'hecha'
  }
}

export function contarPorFiltro(ideas: readonly IdeaVista[]): Record<FiltroIdeas, number> {
  const r = {
    todo: 0,
    'para-revisar': 0,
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

// Editar un enlace para revisar (T-219): su título y lo que escribió quien lo anotó, sin tocar su vista previa.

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

/** El texto sin la línea de la recomendación, que se ve aparte. */
export function sinRecomendacion(texto: string): string {
  return texto
    .split(/\r?\n/)
    .filter((l) => !RECOMENDACION.test(l))
    .join('\n')
    .trim()
}

/** Lo que dijo la IA al evaluarla, sin la fecha: se muestra en una idea del usuario, donde el texto es su nota. */
export function evaluacionDe(texto: string): string | null {
  const m = /^\s*Evaluada el \d{4}-\d{2}-\d{2}:?\s*(\S.*)$/m.exec(texto)
  return m?.[1] ? m[1].charAt(0).toUpperCase() + m[1].slice(1) : null
}

/**
 * El texto de un enlace partido en dos: lo que escribió quien lo anotó y las líneas que sumó la IA («Evaluada el …»,
 * antes o después), que al editar quedan como estaban, debajo.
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

/** Si el título de un enlace lo puso el usuario: el que sale de la dirección es el automático (D-130). */
export function tituloPropioDeEnlace(idea: Pick<IdeaVista, 'titulo' | 'enlace'>): boolean {
  return Boolean(idea.enlace) && idea.titulo !== nombreDeEnlace(idea.enlace ?? '').nombre
}

/** El título que muestra el renglón de un enlace: el que puso el usuario o, si no, el del sitio (T-215) o el automático. */
export function tituloDeEnlace(idea: Pick<IdeaVista, 'titulo' | 'enlace' | 'vista'>): string {
  return tituloPropioDeEnlace(idea) ? idea.titulo : (idea.vista?.titulo ?? idea.titulo)
}

/**
 * Lo escrito en un enlace abierto para editar (T-219): la primera línea es el título y el resto, lo que se escribió
 * sobre él. Un título vacío, o el mismo que el del sitio, vuelve al automático: el renglón sigue mostrando el del sitio.
 */
export function edicionDeEnlace(
  idea: Pick<IdeaVista, 'titulo' | 'enlace' | 'vista'>,
  escrito: string,
): { titulo: string; descripcion: string } {
  const [primera = '', ...resto] = escrito.split(/\r?\n/)
  const titulo = primera.replace(/\s+/g, ' ').trim()
  const automatico = idea.enlace ? nombreDeEnlace(idea.enlace).nombre : idea.titulo
  const delSitio = !tituloPropioDeEnlace(idea) && titulo === (idea.vista?.titulo ?? idea.titulo)
  return { titulo: !titulo || delSitio ? automatico : titulo, descripcion: resto.join('\n').trim() }
}

/**
 * Revisar con la IA (ID-4, ID-9): el pedido que queda citado en la conversación del proyecto (Q-182), con el código del
 * enlace para que la IA anote lo que salga con ese `Origen:` y lo pase a `hecho`. La descripción, si hay, va debajo.
 */
export function pedidoRevisar(
  idea: Pick<IdeaVista, 'codigo' | 'enlace' | 'texto'>,
  proyecto: string,
): string {
  const pedido = `Revisa ${idea.enlace} (${idea.codigo}): ¿qué podemos sacar de ahí para ${proyecto}?`
  const descripcion = idea.texto.trim()
  return descripcion ? `${pedido}\n\n${descripcion}` : pedido
}

/**
 * Revisar con la IA, como cita del campo de la conversación (Q-182): se envía junto con lo que escriba el usuario. La
 * etiqueta muestra solo el nombre (el código es ruido para el usuario, Q-183); el texto para la IA lo lleva.
 */
export function citaRevisar(
  idea: Pick<IdeaVista, 'codigo' | 'enlace' | 'texto' | 'titulo'>,
  proyecto: string,
): Cita {
  return {
    clave: idea.codigo,
    tipo: 'Revisar',
    nombre: idea.titulo,
    texto: pedidoRevisar(idea, proyecto),
  }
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
