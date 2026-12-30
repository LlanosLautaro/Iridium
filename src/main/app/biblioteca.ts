// La biblioteca vista desde Iridium (frente Biblioteca, PL-I4, D-236): lee la carpeta Biblioteca (D-429; en las pruebas,
// `IRIDIUM_BIBLIOTECA`) y arma lo que muestra la sección: las entradas con sus datos y lo que el
// control marca en cada una (BI-1), y una entrada abierta como documento (BI-2). Y lo que guarda una IA desde cualquier
// proyecto (E-83), con el único que escribe.
import { readdir, readFile } from 'node:fs/promises'
import { join, relative } from 'node:path'
import MarkdownIt from 'markdown-it'
import {
  type EntradaAbierta,
  type EntradaVista,
  type LecturaBiblioteca,
  type MuestraCatalogo,
  muestraDeArchivo,
} from '../../compartido/biblioteca'
import {
  enOrden,
  entradaDeArchivo,
  entradasNombradas,
  fechaValida,
  leerEntrada,
  RUTA_DE_ENTRADA,
  revisarBiblioteca,
  sinBom,
} from '../core/biblioteca'
import {
  comprobar,
  entradasParecidas,
  lasOtras,
  leerPedido,
  reglasPrivadas,
  textoDeCambio,
  textoDeGuardada,
} from '../core/biblioteca-guardar'
import type { EntradaParaIa } from '../core/mcp-iridium'
import type { Privado } from '../core/repaso'
import type { CarpetaBiblioteca } from '../infra/biblioteca'
import { CandadoTomado } from '../infra/candado'
import { existeCarpeta } from '../infra/raiz'
import { leerCambiosVista, type ParaCambios } from './biblioteca-cambios'

async function textoSiExiste(ruta: string): Promise<string | null> {
  try {
    return await readFile(ruta, 'utf8')
  } catch {
    return null
  }
}

/**
 * Los `.md` de la carpeta y sus subcarpetas (o, con `otros`, los demás archivos), con la ruta relativa y `/`. Lo que
 * empieza con un punto no es de la biblioteca: `.iridium` lleva las versiones.
 */
async function markdowns(
  raiz: string,
  carpeta: string,
  otros = false,
): Promise<{ ruta: string; texto: string }[]> {
  const r: { ruta: string; texto: string }[] = []
  const hijos = await readdir(carpeta, { withFileTypes: true }).catch(() => [])
  for (const e of hijos.sort((a, b) => a.name.localeCompare(b.name))) {
    if (e.name.startsWith('.')) continue
    const completa = join(carpeta, e.name)
    if (e.isDirectory()) r.push(...(await markdowns(raiz, completa, otros)))
    else if (e.isFile() && e.name.toLowerCase().endsWith('.md') !== otros) {
      const texto = await textoSiExiste(completa)
      if (texto !== null) r.push({ ruta: relative(raiz, completa).replaceAll('\\', '/'), texto })
    }
  }
  return r
}

/** La entrada con sus datos; el título que falta, el nombre del archivo. */
function vistaDe(ruta: string, texto: string, problemas: string[]): EntradaVista {
  const e = leerEntrada(texto)
  return {
    ruta,
    area: ruta.split('/')[0] ?? '',
    titulo: e.titulo ?? (ruta.split('/').pop() ?? ruta).replace(/\.md$/i, ''),
    clase: e.clase,
    para: e.para,
    seAplica: e.seAplica,
    fuente: e.fuente,
    // Una fecha que no existe no se muestra («revisada el 45 undefined»); el control la marca.
    revisada: e.revisada && fechaValida(e.revisada) ? e.revisada : null,
    problemas,
  }
}

/** Todo lo de la biblioteca, cada vez (son pocas entradas). Sin la carpeta: `falta`. */
async function leerTodo(carpeta: string): Promise<{
  entradas: EntradaVista[]
  textos: Map<string, string>
  archivos: { ruta: string; texto: string }[]
} | null> {
  if (!(await existeCarpeta(carpeta))) return null
  const leidas = await markdowns(carpeta, carpeta)
  // Los archivos de una entrada (los `.css` de un catálogo), al lado de ella: la IA los pide por su ruta.
  const archivos = await markdowns(carpeta, carpeta, true)
  const problemas = revisarBiblioteca(leidas, archivos)
  const de = (ruta: string) => problemas.filter((p) => p.archivo === ruta).map((p) => p.texto)
  // Lo que está fuera de un área no es una entrada: el control ya lo marca en el repo de Iridium.
  const entradas = enOrden(leidas.filter((d) => d.ruta.includes('/'))).map((d) =>
    vistaDe(d.ruta, d.texto, de(d.ruta)),
  )
  return { entradas, textos: new Map(leidas.map((d) => [d.ruta, d.texto])), archivos }
}

/** `conCambios`: la carpeta es la que se escribe, y se muestra también lo que cambió en ella (PL-I29). */
export async function leerBibliotecaVista(
  carpeta: string,
  conCambios?: ParaCambios,
): Promise<LecturaBiblioteca> {
  const todo = await leerTodo(carpeta)
  if (!todo) return { tipo: 'falta' }
  return {
    tipo: 'ok',
    entradas: todo.entradas,
    cambios: conCambios ? await leerCambiosVista(conCambios, titulosPorRuta(todo.entradas)) : null,
  }
}

const titulosPorRuta = (entradas: readonly EntradaVista[]) => new Map(entradas.map((e) => [e.ruta, e.titulo]))

const md = new MarkdownIt({ html: false, linkify: true, typographer: false, breaks: false })
// Los de la web se abren en el navegador (la ventana nunca navega): solo http y https. Los de otra entrada, en la sección.
md.validateLink = (url) => /^https?:\/\//i.test(url) || RUTA_DE_ENTRADA.test(url)
/** Los títulos de las entradas que hay, por su ruta: a una que no está no se enlaza. */
type Titulos = ReadonlyMap<string, string>
const titulosDe = (env: unknown): Titulos => (env as { titulos?: Titulos } | undefined)?.titulos ?? new Map()
md.renderer.rules.table_open = () => '<div class="gp-tabla-caja"><table>\n'
md.renderer.rules.table_close = () => '</table></div>\n'
md.renderer.rules.link_open = (tokens, i, opciones, env, self) => {
  const t = tokens[i]
  if (t) {
    const href = String(t.attrGet('href') ?? '')
    if (RUTA_DE_ENTRADA.test(href)) {
      const titulo = titulosDe(env).get(href)
      // Sin `href` no se toca ni recibe el foco: queda como texto, y el control ya marcó que falta.
      if (titulo === undefined) t.attrs = []
      else t.attrs = [...ENLACE_A_ENTRADA(href), ['title', titulo]]
      return self.renderToken(tokens, i, opciones)
    }
    t.attrSet('href', '#')
    t.attrSet('data-externo', href)
    t.attrSet('title', href)
  }
  return self.renderToken(tokens, i, opciones)
}

const ENLACE_A_ENTRADA = (ruta: string): [string, string][] => [
  ['href', '#'],
  ['data-entrada', ruta],
]
const codigoSuelto = md.renderer.rules.code_inline
// La ruta de otra entrada entre comillas invertidas (así la nombran las que ya estaban) también lleva a ella, con su título.
md.renderer.rules.code_inline = (tokens, i, opciones, env, self) => {
  const ruta = tokens[i]?.content ?? ''
  const titulo = titulosDe(env).get(ruta)
  // Adentro de un enlace no va otro.
  const enEnlace =
    tokens.slice(0, i).reduce((n, t) => n + (t.type.startsWith('link_') ? t.nesting : 0), 0) > 0
  if (titulo === undefined || enEnlace)
    return codigoSuelto ? codigoSuelto(tokens, i, opciones, env, self) : md.utils.escapeHtml(ruta)
  const texto = md.utils.escapeHtml(titulo)
  return `<a href="#" data-entrada="${md.utils.escapeHtml(ruta)}">${texto}</a>`
}

/** El texto de la entrada sin el título ni los datos de arriba, que la pantalla muestra en su línea (BI-2). */
export function cuerpoDeEntrada(texto: string): string {
  const lineas = sinBom(texto).split(/\r?\n/)
  let desde = /^# /.test(lineas[0] ?? '') ? 1 : 0
  for (let i = desde; i < Math.min(lineas.length, 12); i++)
    if (/^\*\*(Resumen|Clase|Para|Se aplica|Fuente|Revisada):\*\*/.test(lineas[i] ?? '')) desde = i + 1
  return lineas.slice(desde).join('\n').trim()
}

export function htmlDeEntrada(texto: string, titulos: Titulos = new Map()): string {
  return md.render(cuerpoDeEntrada(texto), { titulos })
}

/**
 * Las opciones vivas de un catálogo (T-289), en el orden en que su texto las presenta: la última vez que nombra cada
 * archivo (antes puede salir uno como ejemplo, en «Cómo se usa»).
 */
export function muestrasDeEntrada(
  ruta: string,
  texto: string,
  archivos: readonly { ruta: string; texto: string }[],
): MuestraCatalogo[] {
  const lugar = (r: string) => {
    const i = texto.lastIndexOf(`\`${r}\``)
    return i < 0 ? texto.length : i
  }
  return archivos
    .filter((a) => entradaDeArchivo(a.ruta) === ruta)
    .sort((a, b) => lugar(a.ruta) - lugar(b.ruta))
    .flatMap((a) => muestraDeArchivo(a.ruta, a.texto) ?? [])
}

/** Los movimientos usan los tokens de los estilos: se muestran sobre el primero del catálogo (el de Iridium). */
const RUTA_ESTILOS = 'diseno/estilos.md'

/** Una entrada abierta; `ruta` tiene que ser una de las que se leyeron (no se lee nada fuera de la biblioteca). */
export async function abrirEntradaBiblioteca(carpeta: string, ruta: string): Promise<EntradaAbierta> {
  const todo = await leerTodo(carpeta)
  if (!todo) return { tipo: 'error', texto: 'No se encontró la biblioteca de Iridium.' }
  const entrada = todo.entradas.find((e) => e.ruta === ruta)
  const texto = todo.textos.get(ruta)
  if (!entrada || texto === undefined)
    return { tipo: 'error', texto: `La entrada ${ruta} ya no está en la biblioteca.` }
  const estilos = muestrasDeEntrada(RUTA_ESTILOS, todo.textos.get(RUTA_ESTILOS) ?? '', todo.archivos)
  const tokens = estilos.find((m) => m.que === 'estilo')?.css ?? ''
  return {
    tipo: 'ok',
    entrada,
    // A sí misma no se enlaza.
    html: htmlDeEntrada(
      texto,
      new Map(todo.entradas.filter((e) => e.ruta !== ruta).map((e) => [e.ruta, e.titulo])),
    ),
    laNombran: todo.entradas
      .filter((e) => e.ruta !== ruta && entradasNombradas(todo.textos.get(e.ruta) ?? '').rutas.includes(ruta))
      .map((e) => ({ ruta: e.ruta, titulo: e.titulo })),
    muestras: muestrasDeEntrada(ruta, texto, todo.archivos).map((m) =>
      m.que === 'movimiento' ? { ...m, css: `${tokens}\n${m.css}` } : m,
    ),
  }
}

/**
 * Las entradas como las usa el conector de Iridium (T-118): sus datos, su línea del índice y su texto
 * entero. null sin la biblioteca.
 */
export async function leerBibliotecaParaIa(carpeta: string): Promise<EntradaParaIa[] | null> {
  const todo = await leerTodo(carpeta)
  if (!todo) return null
  return todo.entradas.map((e) => ({
    ruta: e.ruta,
    titulo: e.titulo,
    clase: e.clase,
    para: e.para,
    seAplica: e.seAplica,
    resumen: leerEntrada(todo.textos.get(e.ruta) ?? '').resumen,
    texto: todo.textos.get(e.ruta) ?? '',
    archivos: todo.archivos.filter((a) => entradaDeArchivo(a.ruta) === e.ruta),
  }))
}

/** Lo que hace falta para que una IA escriba en la Biblioteca (E-83). */
export interface ParaGuardar {
  escritor: Pick<CarpetaBiblioteca, 'guardar'>
  /** La carpeta Biblioteca. */
  carpeta: string
  /** La que trae la app, ya publicada: un nombre de proyecto que aparece ahí es una palabra común. */
  semilla: string
  /** El nombre del proyecto de la conversación. */
  proyecto: string
  privado: Privado
}

/** `biblioteca_guardar`: suma o corrige una entrada, o dice por qué no. Lo que vuelve es lo que lee la IA. */
export async function guardarDesdeIa(
  p: ParaGuardar,
  args: Record<string, unknown>,
): Promise<{ ok: boolean; texto: string }> {
  const pedido = leerPedido(args)
  if ('error' in pedido) return { ok: false, texto: `No se guardó: ${pedido.error}.` }
  const publicadas = [
    ...(await markdowns(p.semilla, p.semilla)),
    ...(await markdowns(p.semilla, p.semilla, true)),
  ]
  const reglas = reglasPrivadas(p.privado, publicadas.map((x) => x.texto).join('\n'))
  let parecidas: { ruta: string; titulo: string }[] = []
  let otras: { ruta: string; titulo: string }[] = []
  let faltan: string[] = []
  const guardar = p.escritor.guardar(p.carpeta, {
    ruta: pedido.ruta,
    huella: pedido.huella,
    de: 'ia',
    proyecto: p.proyecto,
    porque: pedido.porque,
    texto: (hay) => {
      const c = comprobar(pedido, hay, reglas)
      if ('error' in c) return c
      faltan = c.faltan
      if (!pedido.huella && pedido.ruta.endsWith('.md')) {
        parecidas = entradasParecidas(pedido.ruta, c.texto, hay)
        otras = lasOtras(pedido.ruta, hay)
      }
      return { texto: c.texto }
    },
  })
  const r = await guardar.catch((e: unknown) => ({
    falla: e instanceof CandadoTomado ? 'antes' : 'medio',
    e,
  }))
  if ('falla' in r) {
    const motivo = r.e instanceof Error ? r.e.message : String(r.e)
    return {
      ok: false,
      // Si falló al escribir, el cambio puede terminarse solo la próxima vez: que mire antes de repetirlo.
      texto:
        r.falla === 'antes'
          ? `No se guardó: ${motivo}. Prueba de nuevo en un momento.`
          : `No se pudo terminar de guardar: ${motivo}. Antes de repetirlo, lee \`${pedido.ruta}\` con biblioteca_leer: puede haber entrado.`,
    }
  }
  if (r.tipo === 'error')
    return { ok: false, texto: `No se guardó: ${r.texto}${/[.:]$/.test(r.texto) ? '' : '.'}` }
  if (r.tipo === 'cambio')
    return { ok: false, texto: textoDeCambio({ ruta: pedido.ruta, pedida: pedido.huella, ahora: r.huella }) }
  if (r.huella === pedido.huella)
    return { ok: true, texto: `\`${pedido.ruta}\` ya decía eso: no cambió nada.` }
  return {
    ok: true,
    texto: textoDeGuardada({
      ruta: pedido.ruta,
      nueva: pedido.huella === null,
      huella: r.huella ?? '',
      parecidas,
      otras,
      faltan,
    }),
  }
}
