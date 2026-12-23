// La biblioteca vista desde Iridium (frente Biblioteca, PL-I4, D-236): lee la skill `biblioteca` que trae esta versión
// (en las pruebas, `IRIDIUM_BIBLIOTECA`) y arma lo que muestra la sección: las entradas con sus datos y lo que el
// control marca en cada una (BI-1), y una entrada abierta como documento (BI-2). Solo lee.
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
  AREAS,
  entradaDeArchivo,
  entradasDelIndice,
  fechaValida,
  leerEntrada,
  revisarBiblioteca,
  sinBom,
} from '../core/biblioteca'
import type { EntradaParaIa } from '../core/mcp-iridium'

async function textoSiExiste(ruta: string): Promise<string | null> {
  try {
    return await readFile(ruta, 'utf8')
  } catch {
    return null
  }
}

/** Los `.md` de la carpeta y sus subcarpetas (o, con `otros`, los demás archivos), con la ruta relativa y `/`. */
async function markdowns(
  raiz: string,
  carpeta: string,
  otros = false,
): Promise<{ ruta: string; texto: string }[]> {
  const r: { ruta: string; texto: string }[] = []
  const hijos = await readdir(carpeta, { withFileTypes: true }).catch(() => [])
  for (const e of hijos.sort((a, b) => a.name.localeCompare(b.name))) {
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

/** Todo lo de la biblioteca, cada vez (son pocas entradas). Sin el índice ni entradas: `falta`. */
async function leerTodo(carpeta: string): Promise<{
  entradas: EntradaVista[]
  textos: Map<string, string>
  archivos: { ruta: string; texto: string }[]
} | null> {
  const indice = await textoSiExiste(join(carpeta, 'SKILL.md'))
  const leidas = (await markdowns(carpeta, carpeta)).filter((d) => d.ruta !== 'SKILL.md')
  if (indice === null) return null
  // Los archivos de una entrada (los `.css` de un catálogo), al lado de ella: la IA los pide por su ruta.
  const archivos = await markdowns(carpeta, carpeta, true)
  const problemas = revisarBiblioteca(
    indice,
    leidas,
    archivos.map((a) => a.ruta),
  )
  const de = (ruta: string) => problemas.filter((p) => p.archivo === ruta).map((p) => p.texto)
  // Lo que está fuera de un área no es una entrada: el control ya lo marca en el repo de Iridium.
  // En el orden del índice: las áreas como sus filtros y, en cada una, como las nombra; las que no nombra, al final.
  const enIndice = entradasDelIndice(indice).map((n) => n.archivo)
  const lugar = (ruta: string) => {
    const area = (AREAS as readonly string[]).indexOf(ruta.split('/')[0] ?? '')
    const i = enIndice.indexOf(ruta)
    return (area < 0 ? AREAS.length : area) * 10000 + (i < 0 ? 9999 : i)
  }
  const entradas = leidas
    .filter((d) => d.ruta.includes('/'))
    .sort((a, b) => lugar(a.ruta) - lugar(b.ruta))
    .map((d) => vistaDe(d.ruta, d.texto, de(d.ruta)))
  return { entradas, textos: new Map(leidas.map((d) => [d.ruta, d.texto])), archivos }
}

export async function leerBibliotecaVista(carpeta: string): Promise<LecturaBiblioteca> {
  const todo = await leerTodo(carpeta)
  return todo ? { tipo: 'ok', entradas: todo.entradas } : { tipo: 'falta' }
}

const md = new MarkdownIt({ html: false, linkify: true, typographer: false, breaks: false })
// Los enlaces se abren en el navegador (la ventana nunca navega): solo http y https.
md.validateLink = (url) => /^https?:\/\//i.test(url)
md.renderer.rules.table_open = () => '<div class="gp-tabla-caja"><table>\n'
md.renderer.rules.table_close = () => '</table></div>\n'
md.renderer.rules.link_open = (tokens, i, opciones, _env, self) => {
  const t = tokens[i]
  if (t) {
    const href = t.attrGet('href') ?? ''
    t.attrSet('href', '#')
    t.attrSet('data-externo', href)
    t.attrSet('title', href)
  }
  return self.renderToken(tokens, i, opciones)
}

/** El texto de la entrada sin el título ni los datos de arriba, que la pantalla muestra en su línea (BI-2). */
export function cuerpoDeEntrada(texto: string): string {
  const lineas = sinBom(texto).split(/\r?\n/)
  let desde = /^# /.test(lineas[0] ?? '') ? 1 : 0
  for (let i = desde; i < Math.min(lineas.length, 12); i++)
    if (/^\*\*(Clase|Para|Se aplica|Fuente|Revisada):\*\*/.test(lineas[i] ?? '')) desde = i + 1
  return lineas.slice(desde).join('\n').trim()
}

export function htmlDeEntrada(texto: string): string {
  return md.render(cuerpoDeEntrada(texto))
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
    html: htmlDeEntrada(texto),
    muestras: muestrasDeEntrada(ruta, texto, todo.archivos).map((m) =>
      m.que === 'movimiento' ? { ...m, css: `${tokens}\n${m.css}` } : m,
    ),
  }
}

/**
 * Las entradas como las usa el conector de Iridium (T-118): sus datos, lo que dice de cada una el índice y su texto
 * entero. null sin la biblioteca.
 */
export async function leerBibliotecaParaIa(carpeta: string): Promise<EntradaParaIa[] | null> {
  const todo = await leerTodo(carpeta)
  if (!todo) return null
  const indice = sinBom((await textoSiExiste(join(carpeta, 'SKILL.md'))) ?? '').split(/\r?\n/)
  const resumenes = new Map(
    entradasDelIndice(indice.join('\n')).map((n) => [
      n.archivo,
      (indice[n.linea - 1] ?? '').replace(/^- `[^`]+`:?\s*/, '').trim() || null,
    ]),
  )
  return todo.entradas.map((e) => ({
    ruta: e.ruta,
    titulo: e.titulo,
    clase: e.clase,
    para: e.para,
    seAplica: e.seAplica,
    resumen: resumenes.get(e.ruta) ?? null,
    texto: todo.textos.get(e.ruta) ?? '',
    archivos: todo.archivos.filter((a) => entradaDeArchivo(a.ruta) === e.ruta),
  }))
}
