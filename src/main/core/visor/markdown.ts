// Copiado de la app anterior de proyectos (D-026).
// Markdown → HTML del visor (D-027, D-031). markdown-it con `html: false`: el HTML incrustado queda como texto y
// los enlaces peligrosos (`javascript:`, `file:`…) no se crean. Encima, reglas propias: anclas en los títulos,
// códigos y citas como enlaces, enlaces e imágenes del proyecto, casillas y lugares para las tarjetas de pregunta.
// Todo el HTML propio se arma acá y se escapa; la pestaña solo lo inserta.
// Iridium exporta `documentoCitado` y `seccionCitada` para las citas de Pendientes (core/citas.ts).
import MarkdownIt, { type StateCore, type Token } from 'markdown-it'
import { textoDeVer } from '../../../compartido/plugins'
import type { ScriptVista } from '../../../compartido/visor'
import { esDePlugin, leerDestino } from '../cita-plugin'
import { rutasQueSeMiran, TOPE_EN_EL_CHAT } from '../citado'
import { CITA, type Encabezado, type Indice, normalizarCodigo, resolverCodigo } from './codigos'

/** Una imagen o una maqueta de un proyecto, para mostrarla en el chat (T-322). */
export interface ParaMirar {
  src: string
  /** Relativa a la carpeta del proyecto. */
  ruta: string
  /** Si es una maqueta, su dirección viva (`maqueta://…`), que se abre al tocarla. */
  maqueta?: string
}

export interface EntornoRender {
  /** Documento que se convierte, relativo a la carpeta abierta. */
  ruta: string
  indice: Indice
  /** ¿Existe este `.md` (relativo a la carpeta)? */
  existe: (ruta: string) => boolean
  /** Dirección para mostrar una imagen del proyecto (relativa a la carpeta, o completa); null si no se puede. */
  imagen: (ruta: string) => string | null
  /**
   * En el chat (T-322): cómo se muestra la imagen o la maqueta de esa ruta (relativa a la carpeta, o completa); null si
   * no está. Con esto, lo que nombra un renglón se ve en chico debajo.
   */
  mirar?: (ruta: string) => ParaMirar | null
  /** En una pregunta (D-491): la ruta de la imagen o la maqueta que nombra el texto, si está; queda como un enlace. */
  enlazar?: (ruta: string) => string | null
  /** En el chat (T-369): cómo se llama un plugin del proyecto, por su carpeta; null si no está. */
  plugin?: (carpeta: string) => string | null
  /** En el chat (T-401): los scripts de `docs/scripts.md` que nombra un renglón; cada uno lleva su botón debajo. */
  scriptsDe?: (texto: string) => ScriptVista[]
  /** Marcar las preguntas de "Preguntas abiertas" para montar sus tarjetas (solo al mostrar un `estado.md`). */
  preguntas: boolean
  /** Scripts de `docs/scripts.md` (D-039): el cuerpo de cada sección se reemplaza por el lugar de su tarjeta. */
  scripts?: { linea: number; hasta: number; id: string }[]
}

const md = new MarkdownIt({ html: false, linkify: true, typographer: false, breaks: true })
// Una dirección suelta con `http(s)://` es un enlace (R-144); sin eso no: `estado.md` no es el sitio de Moldavia.
md.linkify.set({ fuzzyLink: false, fuzzyEmail: false, fuzzyIP: false })
const esc = md.utils.escapeHtml

md.renderer.rules.table_open = () => '<div class="gp-tabla-caja"><table>\n'
md.renderer.rules.table_close = () => '</table></div>\n'

md.core.ruler.push('gp_bloques', (state) => {
  const env = state.env.gp as EntornoRender | undefined
  if (!env?.indice) return
  marcarTitulosYFilas(state.tokens, env)
  if (env.preguntas) marcarPreguntas(state, env)
  if (env.scripts?.length) marcarScripts(state, env.scripts)
  marcarCasillas(state)
})

md.core.ruler.push('gp_enlaces', (state) => {
  const env = state.env.gp as EntornoRender | undefined
  if (!env?.indice) return
  let codigoPropio: string | null = null
  for (const [i, bloque] of state.tokens.entries()) {
    if (bloque.type === 'heading_open')
      codigoPropio = (bloque.meta?.codigo as string | null | undefined) ?? null
    if (bloque.type !== 'inline' || !bloque.children) continue
    bloque.children = enlazar(
      state,
      bloque.children,
      env,
      state.tokens[i - 1]?.type === 'heading_open' ? codigoPropio : null,
    )
  }
})

md.core.ruler.push('gp_mirar', (state) => {
  const env = state.env.gp as EntornoRender | undefined
  if (env?.mirar) mostrarLoNombrado(state, env.mirar, env.plugin)
  if (env?.scriptsDe) mostrarScripts(state, env.scriptsDe)
})

/** Convierte un documento entero. */
export function renderizar(texto: string, entorno: EntornoRender): string {
  return md.render(texto, { gp: entorno })
}

/** Convierte un tramo en línea (el contexto de una pregunta), sin párrafo alrededor. */
export function renderizarEnLinea(texto: string, entorno: EntornoRender): string {
  return md.renderInline(texto, { gp: entorno })
}

// ---------- Bloques ----------

function marcarTitulosYFilas(tokens: Token[], env: EntornoRender): void {
  const encabezados = env.indice.encabezados.get(env.ruta) ?? []
  const porLinea = new Map(encabezados.map((e) => [e.n, e]))
  const filas = env.indice.filas.get(env.ruta)
  for (const t of tokens) {
    if (t.type === 'heading_open' && t.map) {
      const e = porLinea.get(t.map[0])
      if (!e) continue
      t.attrSet('id', e.ancla)
      if (e.slug !== e.ancla) t.attrSet('data-slug', e.slug)
      t.meta = { codigo: e.codigo }
    } else if (t.type === 'tr_open' && t.map && filas) {
      const ancla = filas.get(t.map[0])
      if (ancla) t.attrSet('id', ancla)
    }
  }
}

/** Cada ítem `Q-n` de "Preguntas abiertas" se reemplaza por el lugar donde la pestaña monta su tarjeta. */
function marcarPreguntas(state: StateCore, env: EntornoRender): void {
  const preguntas = env.indice.preguntas.get(env.ruta)
  if (!preguntas?.length) return
  const porLinea = new Map(preguntas.map((q) => [q.linea, q.codigo]))
  const tokens = state.tokens
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]
    if (t?.type === 'heading_open' && t.map) {
      // Una Q-n escrita como título queda como título, con el ancla para los enlaces.
      const codigo = porLinea.get(t.map[0])
      if (codigo) t.attrSet('id', codigo.toLowerCase())
      continue
    }
    if (t?.type !== 'list_item_open' || !t.map) continue
    const codigo = porLinea.get(t.map[0])
    if (!codigo) continue
    let fin = i + 1
    while (
      fin < tokens.length &&
      !(tokens[fin]?.type === 'list_item_close' && tokens[fin]?.level === t.level)
    )
      fin++
    const lugar = new state.Token('html_block', '', 0)
    lugar.content = `<li class="gp-pregunta" id="${esc(codigo.toLowerCase())}" data-pregunta="${esc(codigo)}"></li>\n`
    tokens.splice(i, fin - i + 1, lugar)
  }
}

/** Después del título de cada script, su sección (descripción y acción) pasa a ser el lugar de su tarjeta. */
function marcarScripts(state: StateCore, scripts: NonNullable<EntornoRender['scripts']>): void {
  const porLinea = new Map(scripts.map((s) => [s.linea, s]))
  const tokens = state.tokens
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]
    if (t?.type !== 'heading_open' || !t.map) continue
    const s = porLinea.get(t.map[0])
    if (!s) continue
    const desde = i + 3 // heading_open, inline, heading_close
    let fin = desde
    while (fin < tokens.length) {
      const x = tokens[fin]
      if (!x || x.type === 'heading_open' || (x.level === 0 && x.map && x.map[0] > s.hasta)) break
      fin++
    }
    const lugar = new state.Token('html_block', '', 0)
    lugar.content = `<div class="gp-script" data-script="${esc(s.id)}"></div>
`
    tokens.splice(desde, fin - desde, lugar)
  }
}

/**
 * `- [ ] tarea`, `- [x] hecha` y `- [-] afuera` (lo descartado de una ruta, o lo que el evaluador no pudo comprobar,
 * D-341): casilla dibujada (no es un control).
 */
function marcarCasillas(state: StateCore): void {
  const tokens = state.tokens
  for (let i = 0; i < tokens.length; i++) {
    const li = tokens[i]
    if (li?.type !== 'list_item_open') continue
    const inline = tokens[i + 1]?.type === 'paragraph_open' ? tokens[i + 2] : undefined
    const primero = inline?.children?.[0]
    if (!inline?.children || primero?.type !== 'text') continue
    const m = /^\[([ xX-])\][ \t]+/.exec(primero.content)
    if (!m) continue
    const hecha = m[1] === 'x' || m[1] === 'X'
    const fuera = m[1] === '-'
    primero.content = primero.content.slice(m[0].length)
    li.attrJoin('class', hecha ? 'casilla-doc hecha' : fuera ? 'casilla-doc fuera' : 'casilla-doc')
    const abre = new state.Token('html_inline', '', 0)
    abre.content = `<span class="casilla-doc-caja" role="img" aria-label="${hecha ? 'Hecho' : fuera ? 'Afuera' : 'Pendiente'}"></span><span>`
    const cierra = new state.Token('html_inline', '', 0)
    cierra.content = '</span>'
    inline.children = [abre, ...inline.children, cierra]
  }
}

// ---------- En línea ----------

function enlazar(state: StateCore, hijos: Token[], env: EntornoRender, codigoPropio: string | null): Token[] {
  const conCitas = citasDeDocumentos(state, hijos, env)
  const salida: Token[] = []
  let dentroDeEnlace = 0
  for (const t of conCitas) {
    if (t.type === 'link_open') {
      if (!t.meta?.gp) clasificarEnlace(t, env)
      dentroDeEnlace++
      salida.push(t)
    } else if (t.type === 'link_close') {
      dentroDeEnlace = Math.max(0, dentroDeEnlace - 1)
      salida.push(t)
    } else if (t.type === 'image') {
      salida.push(imagen(state, t, env, dentroDeEnlace > 0))
    } else if (t.type === 'text' && dentroDeEnlace === 0) {
      salida.push(...citasDeCodigos(state, t.content, env, codigoPropio))
    } else salida.push(t)
  }
  return salida
}

function texto(state: StateCore, contenido: string): Token {
  const t = new state.Token('text', '', 0)
  t.content = contenido
  return t
}

function enlace(state: StateCore, atributos: Record<string, string>, contenido: Token[]): Token[] {
  const abre = new state.Token('link_open', 'a', 1)
  abre.attrSet('href', '#')
  abre.meta = { gp: true }
  for (const [k, v] of Object.entries(atributos)) abre.attrSet(k, v)
  return [abre, ...contenido, new state.Token('link_close', 'a', -1)]
}

/** Cada código citado que nace en el proyecto pasa a ser un enlace; los demás quedan como texto (D-028). */
function citasDeCodigos(
  state: StateCore,
  contenido: string,
  env: EntornoRender,
  propio: string | null,
): Token[] {
  const r: Token[] = []
  let ultimo = 0
  for (const m of contenido.matchAll(CITA)) {
    if (!m[1] || !m[2] || m.index === undefined) continue
    const codigo = normalizarCodigo(m[1], m[2])
    if (codigo === propio) continue
    const e = resolverCodigo(env.indice, codigo, env.ruta)
    if (!e) continue
    if (m.index > ultimo) r.push(texto(state, contenido.slice(ultimo, m.index)))
    r.push(
      ...enlace(
        state,
        { class: 'gp-codigo-enlace', 'data-codigo': codigo, 'data-doc': e.ruta, 'data-ancla': e.ancla },
        [texto(state, m[0])],
      ),
    )
    ultimo = m.index + m[0].length
  }
  if (ultimo === 0) return [texto(state, contenido)]
  if (ultimo < contenido.length) r.push(texto(state, contenido.slice(ultimo)))
  return r
}

/** `` `archivo.md` `` → enlace al documento; `` `archivo.md` › Sección `` → además, enlace a la sección. */
function citasDeDocumentos(state: StateCore, hijos: Token[], env: EntornoRender): Token[] {
  const r: Token[] = []
  for (let i = 0; i < hijos.length; i++) {
    const t = hijos[i]
    if (!t) continue
    const destino = t.type === 'code_inline' ? documentoCitado(t.content, env) : null
    if (!destino) {
      const nombrada =
        t.type === 'code_inline' && env.enlazar ? rutasQueSeMiran(t.content, true)[0] : undefined
      const archivo = nombrada ? env.enlazar?.(nombrada) : null
      if (archivo) {
        const [abre, cierra] = [new state.Token('html_inline', '', 0), new state.Token('html_inline', '', 0)]
        abre.content = '<code>'
        cierra.content = '</code>'
        r.push(abre, ...enlace(state, { 'data-archivo': archivo }, [texto(state, t.content)]), cierra)
      } else r.push(t)
      continue
    }
    const abre = new state.Token('html_inline', '', 0)
    abre.content = '<code>'
    const cierra = new state.Token('html_inline', '', 0)
    cierra.content = '</code>'
    r.push(
      abre,
      ...enlace(state, { 'data-doc': destino, 'data-ancla': '' }, [texto(state, t.content)]),
      cierra,
    )
    const siguiente = hijos[i + 1]
    const flecha = siguiente?.type === 'text' ? /^(\s*›\s*)/.exec(siguiente.content) : null
    if (!siguiente || !flecha?.[1]) continue
    const resto = siguiente.content.slice(flecha[1].length)
    const seccion = seccionCitada(resto, env.indice.encabezados.get(destino) ?? [])
    if (!seccion) continue
    r.push(texto(state, flecha[1]))
    r.push(
      ...enlace(state, { 'data-doc': destino, 'data-ancla': seccion.ancla }, [texto(state, seccion.texto)]),
    )
    siguiente.content = resto.slice(seccion.texto.length)
    if (siguiente.content === '') i++
  }
  return r
}

const MD = /\.md$/i

/** Documento al que apunta una ruta citada: relativa al documento, a `docs/` o a la raíz. */
export function documentoCitado(
  contenido: string,
  env: Pick<EntornoRender, 'ruta' | 'existe'>,
): string | null {
  const c = contenido.trim()
  if (!MD.test(c) || /\s/.test(c) || /^[a-z]+:/i.test(c)) return null
  for (const base of [dirname(env.ruta), 'docs', '']) {
    const ruta = unir(base, c)
    if (ruta && env.existe(ruta)) return ruta
  }
  return null
}

/** Un nombre entre comillas (o en negrita, o como código) al empezar: `«Jugar el borrador»`. */
const ENTRE_COMILLAS = /^(?:«([^«»]+)»|“([^“”]+)”|"([^"]+)"|\*\*([^*]+)\*\*|`([^`]+)`)/

/** El nombre entre comillas con el que empieza un texto, y lo que ocupa con ellas; null si no empieza así. */
export function nombreEntreComillas(resto: string): { nombre: string; largo: number } | null {
  const m = ENTRE_COMILLAS.exec(resto)
  const nombre = m?.slice(1).find((x) => x !== undefined)
  return m && nombre ? { nombre: nombre.replace(/\s+/g, ' ').trim(), largo: m[0].length } : null
}

/** Un título sin su aclaración final entre paréntesis (R-169). */
export const sinAclaracion = (titulo: string) => titulo.replace(/\s*\([^()]*\)\s*$/, '')

/** El comienzo de un título, hasta su primer corte: `Etapa 3. Aguantar la noche` → `Etapa 3`; null si no tiene. */
const comienzoDe = (titulo: string) => /^(.*?\S)(?:[.:]\s|\s[—–-]\s)/.exec(titulo)?.[1] ?? null

/** El único título que se llama así: entero, sin su aclaración o, si no, por su comienzo (T-400). */
function tituloLlamado(nombre: string, encabezados: readonly Encabezado[]): Encabezado | null {
  const n = nombre.toLowerCase()
  const entero = encabezados.find((e) => [e.texto, sinAclaracion(e.texto)].some((t) => t.toLowerCase() === n))
  if (entero) return entero
  const cortados = encabezados.filter((e) => comienzoDe(e.texto)?.toLowerCase() === n)
  if (cortados.length > 0) return cortados.length === 1 ? (cortados[0] ?? null) : null
  if (n.length < 3) return null
  const empiezan = encabezados.filter(
    (e) => e.texto.toLowerCase().startsWith(n) && !/[\p{L}\p{N}]/u.test(e.texto.charAt(n.length)),
  )
  return empiezan.length === 1 ? (empiezan[0] ?? null) : null
}

/** Título del documento citado que coincide con el texto más largo posible después de ›. */
export function seccionCitada(
  resto: string,
  encabezados: Encabezado[],
): { ancla: string; texto: string } | null {
  const comillas = nombreEntreComillas(resto)
  if (comillas) {
    const e = tituloLlamado(comillas.nombre, encabezados)
    if (e) return { ancla: e.ancla, texto: resto.slice(0, comillas.largo) }
  }
  let mejor: { ancla: string; texto: string } | null = null
  const minus = resto.toLowerCase()
  for (const e of encabezados) {
    // Un título con una aclaración al final (`## La marca de internet (`investigacion.md` › punto 6)`) se cita
    // por su nombre, sin ella (R-169).
    for (const t of new Set([e.texto, sinAclaracion(e.texto)])) {
      if (t === '' || !minus.startsWith(t.toLowerCase())) continue
      if (/[\p{L}\p{N}]/u.test(resto.charAt(t.length))) continue
      if (!mejor || t.length > mejor.texto.length) mejor = { ancla: e.ancla, texto: resto.slice(0, t.length) }
    }
  }
  if (mejor) return mejor
  // `ux.md › W-14 (…)`: el código de un título de ese documento.
  const m = /^([A-Z]{1,4})-?(\d{1,4})(?![\w-])/.exec(resto)
  if (m?.[1] && m[2]) {
    const codigo = normalizarCodigo(m[1], m[2])
    const e = encabezados.find((x) => x.codigo === codigo)
    if (e) return { ancla: e.ancla, texto: m[0] }
  }
  // `diseno.md › Etapa 3`, con el título «Etapa 3. Aguantar la noche»: su comienzo, si es el de uno solo (T-400).
  // Lo citado hasta el primer signo («Log.» por «Log de iteraciones») o, si la frase sigue, hasta el corte del título.
  const frase = (/^[^.,;:()\n]+/.exec(resto)?.[0] ?? '').trimEnd()
  const comienzos = encabezados
    .flatMap((e) => comienzoDe(e.texto) ?? [])
    .filter((c) => minus.startsWith(c.toLowerCase()) && !/^[.,]?[\p{L}\p{N}]/u.test(resto.slice(c.length)))
    .sort((a, b) => b.length - a.length)
  for (const c of [frase, ...comienzos.slice(0, 1)]) {
    const e = c === '' ? null : tituloLlamado(c, encabezados)
    if (e) return { ancla: e.ancla, texto: resto.slice(0, c.length) }
  }
  return null
}

/** Enlaces Markdown: a un `.md` → visor; a otro archivo del proyecto → editor; a internet → navegador. */
function clasificarEnlace(t: Token, env: EntornoRender): void {
  const destino = String(t.attrGet('href') ?? '')
  const href = decodificar(destino)
  t.attrSet('href', '#')
  // Algo de un plugin (T-369): al tocarlo se abre ahí; sin `data-que`, la cita está mal escrita y se dice.
  if (esDePlugin(destino)) {
    const c = leerDestino(destino)
    t.attrSet('data-plugin', c?.carpeta ?? '')
    if (c) t.attrSet('data-que', c.que)
    return
  }
  if (/^(https?:|mailto:)/i.test(href)) {
    t.attrSet('data-externo', href)
    t.attrSet('title', href)
    return
  }
  if (href.startsWith('#')) {
    t.attrSet('data-doc', env.ruta)
    t.attrSet('data-ancla', href.slice(1))
    return
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return
  const [camino = '', fragmento = ''] = href.split('#', 2)
  const ruta = unir(camino.startsWith('/') ? '' : dirname(env.ruta), camino.replace(/^\/+/, ''))
  if (ruta === null) return
  if (MD.test(ruta) && env.existe(ruta)) {
    t.attrSet('data-doc', ruta)
    t.attrSet('data-ancla', fragmento)
  } else {
    t.attrSet('data-archivo', ruta)
    t.attrSet('title', ruta)
  }
}

const ICONO_IMAGEN = '<span class="gp-ico codicon codicon-file-media" aria-hidden="true"></span>'

/** Una imagen se abre en grande con un clic o Enter (R-220); la de un enlace, no: lleva a donde dice el enlace. */
const SE_AGRANDA = ' tabindex="0" role="button" title="Ver en grande"'

/** Imágenes relativas → dirección de la pestaña; de internet → recuadro con el enlace (no se cargan). */
function imagen(state: StateCore, t: Token, env: EntornoRender, enEnlace: boolean): Token {
  const src = decodificar(String(t.attrGet('src') ?? ''))
  const alt = t.content
  const html = new state.Token('html_inline', '', 0)
  if (/^https?:/i.test(src)) {
    html.content = `<span class="gp-imagen-falta">${ICONO_IMAGEN}Imagen externa: no se carga · <a href="#" data-externo="${esc(src)}">${esc(src)}</a></span>`
    return html
  }
  if (/^data:image\//i.test(src)) {
    html.content = `<img src="${esc(src)}" alt="${esc(alt)}">`
    return html
  }
  // La IA a veces cita en el chat la ruta completa (`D:/…/captura.png`): quien da la dirección ve si es del proyecto.
  const ruta = /^[a-z]:\//i.test(src.replace(/\\/g, '/'))
    ? src
    : /^[a-z][a-z0-9+.-]*:/i.test(src)
      ? null
      : unir(dirname(env.ruta), src.split('#')[0] ?? '')
  const uri = ruta === null ? null : env.imagen(ruta)
  html.content =
    uri === null
      ? `<span class="gp-imagen-falta">${ICONO_IMAGEN}Imagen no encontrada: <span class="gp-meta">${esc(src)}</span></span>`
      : `<img src="${esc(uri)}" alt="${esc(alt)}" data-ruta="${esc(src)}" loading="lazy"${enEnlace ? '' : SE_AGRANDA}>`
  return html
}

/** El texto de un enlace que abre en `hijos[n]`. */
function textoDelEnlace(hijos: readonly Token[], n: number): string {
  const fin = hijos.findIndex((t, i) => i > n && t.type === 'link_close')
  return hijos
    .slice(n + 1, fin < 0 ? undefined : fin)
    .map((t) => (t.type === 'text' || t.type === 'code_inline' ? t.content : ''))
    .join('')
    .trim()
}

/** El botón que abre un plugin en lo que nombró la IA (T-369); lo atiende la ventana (`tocarPlugin`). */
const botonDePlugin = (carpeta: string, que: string, nombre: string, plugin: string): string =>
  `<button type="button" class="boton secundario chico" data-plugin="${esc(carpeta)}" data-que="${esc(que)}" data-nombre="${esc(nombre)}">${esc(textoDeVer(nombre, plugin))}</button>`

/**
 * Lo que nombra cada renglón y se mira (T-322), en chico debajo: una imagen o una maqueta del proyecto, una vez por
 * mensaje. Lo que no está no agrega nada: queda su ruta. Lo que el mensaje ya muestra como imagen no se repite.
 */
function mostrarLoNombrado(
  state: StateCore,
  mirar: NonNullable<EntornoRender['mirar']>,
  plugin: EntornoRender['plugin'],
): void {
  const vistas = new Set<string>()
  const buscar = (ruta: string): ParaMirar | null => mirar(ruta) ?? mirar(`docs/${ruta}`)
  const hijosDe = state.tokens.map((t) => (t.type === 'inline' ? (t.children ?? []) : []))
  for (const t of hijosDe.flat())
    if (t.type === 'html_inline')
      for (const m of t.content.matchAll(/<img [^>]*data-ruta="([^"]*)"/g)) {
        const ya = buscar(md.utils.unescapeAll(m[1] ?? ''))
        if (ya) vistas.add(ya.ruta.toLowerCase())
      }
  let quedan = TOPE_EN_EL_CHAT
  for (const [i, hijos] of hijosDe.entries()) {
    const bloque = state.tokens[i]
    if (!bloque || hijos.length === 0) continue
    const html: string[] = []
    // Lo de un plugin (T-369): su captura, la primera imagen que sigue en su renglón, con el botón que lo abre ahí.
    const tarjetas: { boton: string; captura: string }[] = []
    let abierta: (typeof tarjetas)[number] | null = null
    for (const [n, t] of hijos.entries()) {
      if (t.type === 'softbreak' || t.type === 'hardbreak') abierta = null
      const carpeta = t.type === 'link_open' ? String(t.attrGet('data-plugin') ?? '') : ''
      const que = carpeta ? String(t.attrGet('data-que') ?? '') : ''
      if (carpeta && que) {
        abierta = null
        const clave = `plugin:${carpeta}/${que}`
        if (vistas.has(clave) || quedan <= 0) continue
        vistas.add(clave)
        quedan--
        const nombre = textoDelEnlace(hijos, n) || que
        abierta = { boton: botonDePlugin(carpeta, que, nombre, plugin?.(carpeta) ?? carpeta), captura: '' }
        tarjetas.push(abierta)
        continue
      }
      const nombradas =
        t.type === 'code_inline' || t.type === 'text'
          ? rutasQueSeMiran(t.content, t.type === 'code_inline')
          : t.type === 'link_open'
            ? rutasQueSeMiran(String(t.attrGet('data-archivo') ?? ''), true)
            : []
      for (const nombrada of nombradas) {
        const p = quedan > 0 ? buscar(nombrada) : null
        if (!p || vistas.has(p.ruta.toLowerCase())) continue
        vistas.add(p.ruta.toLowerCase())
        if (!abierta || abierta.captura) quedan--
        const nombre = p.ruta.split('/').pop() ?? p.ruta
        const [que, vivo] = p.maqueta
          ? [`Maqueta ${nombre}`, ` data-maqueta="${esc(p.maqueta)}"`]
          : [nombre, '']
        const img = `<img src="${esc(p.src)}" alt="${esc(que)}" data-ruta="${esc(p.ruta)}"${vivo} loading="lazy"${SE_AGRANDA}>`
        if (abierta && !abierta.captura) abierta.captura = img
        else html.push(img)
      }
    }
    if (html.length + tarjetas.length === 0) continue
    const abajo = new state.Token('html_inline', '', 0)
    abajo.content = [
      ...tarjetas.map((x) => `<span class="mirar-chat en-plugin">${x.captura}${x.boton}</span>`),
      ...(html.length > 0 ? [`<span class="mirar-chat">${html.join('')}</span>`] : []),
    ].join('')
    bloque.children = [...hijos, abajo]
  }
}

const TRAZO_SCRIPT = {
  comando: '<path d="M7 5v14l11-7z"/>',
  abrir:
    '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
}

/** El botón que corre un script que nombró la IA (T-401); lo atiende la ventana (`tocarScript`). */
function botonDeScript(s: ScriptVista): string {
  const abrir = s.modo === 'abrir'
  const que = s.falta ?? (abrir ? `Abre ${s.valor}` : `Corre «${s.valor}» en una ventana de consola`)
  const icono = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${TRAZO_SCRIPT[abrir ? 'abrir' : 'comando']}</svg>`
  const falta = s.falta ? '<span class="senal rojo">No se encuentra</span>' : ''
  return `<span class="corre-chat"><button type="button" class="boton secundario chico" data-correr="${esc(s.id)}" title="${esc(que)}"${s.falta ? ' disabled' : ''}>${icono}${esc(s.nombre)}</button>${falta}</span>`
}

/** Debajo de cada renglón, el botón de los scripts que nombra, una vez por mensaje. */
function mostrarScripts(state: StateCore, scriptsDe: NonNullable<EntornoRender['scriptsDe']>): void {
  const vistos = new Set<string>()
  for (const bloque of state.tokens) {
    if (bloque.type !== 'inline' || !bloque.children || !/scripts/i.test(bloque.content)) continue
    const nuevos = scriptsDe(bloque.content).filter((s) => !vistos.has(s.id))
    if (nuevos.length === 0) continue
    for (const s of nuevos) vistos.add(s.id)
    const abajo = new state.Token('html_inline', '', 0)
    abajo.content = nuevos.map(botonDeScript).join('')
    bloque.children = [...bloque.children, abajo]
  }
}

// ---------- Rutas (siempre con `/`, relativas a la carpeta abierta) ----------

function decodificar(s: string): string {
  try {
    return decodeURI(s)
  } catch {
    return s
  }
}

export function dirname(ruta: string): string {
  const i = ruta.lastIndexOf('/')
  return i < 0 ? '' : ruta.slice(0, i)
}

/** Une y normaliza; null si la ruta sale de la carpeta abierta. */
export function unir(base: string, relativa: string): string | null {
  const partes: string[] = []
  for (const p of `${base}/${relativa}`.replace(/\\/g, '/').split('/')) {
    if (p === '' || p === '.') continue
    if (p === '..') {
      if (partes.length === 0) return null
      partes.pop()
    } else partes.push(p)
  }
  return partes.length ? partes.join('/') : null
}
