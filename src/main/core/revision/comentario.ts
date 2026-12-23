// El comentario de la Revisión como archivo: `docs/revision/R-n.md` (modulos/revision/diseno-tecnico.md › Datos).
// Se escribe con un formato fijo y se lee con tolerancia, como el resto de `docs/` (D-019).

/**
 * `anotado` (R-9): la IA no lo resolvió todavía, lo dejó anotado en un plan (el Backlog, una iteración). No espera a
 * la IA en cada sesión como un abierto, pero tampoco cuenta como cerrado: se cierra cuando se hace de verdad.
 */
export type EstadoComentario = 'abierto' | 'anotado' | 'cerrado'

export interface DatosComentario {
  numero: number
  /** El id que puso la extensión: va escrito como comentario HTML para reconocer un envío repetido. */
  id: string
  texto: string
  /** Archivo relativo a la carpeta del proyecto, con barras `/`, y su línea. */
  archivo: { ruta: string; linea: number } | null
  componentes: string[]
  url: string
  elemento: { etiqueta: string; texto: string; selector: string; ref?: string | undefined }
  conCaptura: boolean
  /** Hecho sobre una maqueta de Diseño (D-105): relativa al proyecto, `docs/diseno/pantallas/bandeja.html`. */
  maqueta?: string | null
  /** Hecho sobre un plugin del proyecto (D-387): su carpeta en `.iridium/plugins/`. */
  plugin?: string | null
  /** Cuándo se dejó, en la hora local. */
  fecha: Date
}

export interface Comentario {
  codigo: string
  numero: number
  id: string | null
  titulo: string
  estado: EstadoComentario
  texto: string
  archivo: { ruta: string; linea: number } | null
  componentes: string[]
  pagina: string | null
  /** La maqueta de Diseño sobre la que se hizo, o null (`**Maqueta:**`). */
  maqueta: string | null
  /** La carpeta del plugin sobre el que se hizo, o null (`**Plugin:**`, D-387). */
  plugin: string | null
  elemento: string | null
  captura: string | null
  historia: { fecha: string; texto: string }[]
}

export const CARPETA_REVISION = ['docs', 'revision'] as const

const LARGO_TITULO = 60

/** «2026-10-28 14:32», en la hora local. */
export function fechaComentario(f: Date): string {
  const d = (n: number) => String(n).padStart(2, '0')
  return `${f.getFullYear()}-${d(f.getMonth() + 1)}-${d(f.getDate())} ${d(f.getHours())}:${d(f.getMinutes())}`
}

/** Las primeras palabras del comentario, en una línea y hasta 60 caracteres, sin cortar una palabra. */
export function tituloDe(texto: string): string {
  const linea = texto.replace(/\s+/g, ' ').trim()
  if (linea.length <= LARGO_TITULO) return linea
  const corte = linea.slice(0, LARGO_TITULO + 1)
  const espacio = corte.lastIndexOf(' ')
  return `${(espacio > 20 ? corte.slice(0, espacio) : corte.slice(0, LARGO_TITULO)).replace(/[\s,;:.]+$/, '')}…`
}

/** Un texto entre comillas angulares, sin saltos de línea. */
const enLinea = (t: string) => t.replace(/\s+/g, ' ').trim()

/** El código entre comillas invertidas, sin romperlas si el texto ya trae alguna. */
function codigo(t: string): string {
  const limpio = enLinea(t)
  return limpio.includes('`') ? `\`\` ${limpio} \`\`` : `\`${limpio}\``
}

/**
 * Un renglón del comentario que empieza con `#` se escribe con `\` adelante (Markdown lo muestra igual): si no, un
 * «## Historia» escrito por el usuario cortaría el comentario y pasaría por la historia del archivo (hito 8, Defecto 9).
 */
const escaparTitulos = (t: string) => t.replace(/^(\s{0,3})#/gm, '$1\\#')
const desescaparTitulos = (t: string) => t.replace(/^(\s{0,3})\\#/gm, '$1#')

/**
 * La página como se guarda (T-34, D-082): una `file://` dentro del proyecto queda relativa a él
 * (`release/win-unpacked/…/index.html?tema=iridium`); fuera de él, sin las carpetas de la PC (`…/app.asar/out/…` o
 * `…/index.html`). Una dirección (`http://localhost:5173/…`, `luna-app://…`) queda como viene.
 */
export function paginaCorta(url: string, carpetaProyecto: string): string {
  let ruta: string
  let resto: string
  try {
    const u = new URL(url)
    if (u.protocol !== 'file:') return url
    ruta = decodeURIComponent(u.pathname).replace(/^\/([a-z]:)/i, '$1')
    resto = u.search + u.hash
  } catch {
    return url
  }
  const base = `${carpetaProyecto.replace(/\\/g, '/').replace(/\/+$/, '')}/`
  if (ruta.toLowerCase().startsWith(base.toLowerCase())) return ruta.slice(base.length) + resto
  const asar = ruta.toLowerCase().lastIndexOf('/app.asar/')
  if (asar >= 0) return `…${ruta.slice(asar)}${resto}`
  return `…/${ruta.slice(ruta.lastIndexOf('/') + 1)}${resto}`
}

/** Lo que queda en lugar del nombre de otro proyecto (T-301). */
export const OTRO_PROYECTO = 'un proyecto'

const escaparRegex = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Cambia por «un proyecto» los nombres de los otros proyectos del usuario (T-301, D-082, D-381): el texto de la pantalla
 * de Iridium los muestra (la barra de proyectos, la Bandeja) y un comentario no los guarda en el repo. Palabra entera y
 * sin mayúsculas (con `exacto`, respetándolas: en un selector, `.scripts` es una clase y no un proyecto); los nombres
 * de menos de tres letras no se tocan (cambiarían palabras sueltas), y el más largo va primero («Alfa Beta» antes que
 * «Alfa»).
 */
export function sinOtrosProyectos(texto: string, nombres: readonly string[], exacto = false): string {
  const lista = [...new Set(nombres.map((n) => n.trim()).filter((n) => n.length >= 3))].sort(
    (a, b) => b.length - a.length,
  )
  if (!lista.length || !texto) return texto
  const patron = new RegExp(
    `(?<![\\p{L}\\p{N}_])(?:${lista.map(escaparRegex).join('|')})(?![\\p{L}\\p{N}_])`,
    exacto ? 'gu' : 'giu',
  )
  return texto.replace(patron, OTRO_PROYECTO)
}

/**
 * Los nombres que el proyecto que recibe no usa en sus propios documentos. Una carpeta de proyectos puede tener uno que
 * es una palabra común de la app que se comenta (una carpeta «Notas» y una sección «Notas»): si el proyecto ya la
 * escribe en sus documentos, es una palabra suya y no se cambia. En Iridium, sus documentos no nombran otros proyectos
 * (D-082), así que lo que aparece en ellos es siempre una palabra de Iridium. Cuenta solo la prosa: lo citado como
 * código (entre comillas invertidas, como el valor de un ajuste) no hace propia una palabra.
 */
export function nombresQueNoUsa(nombres: readonly string[], textoPropio: string): string[] {
  const prosa = textoPropio.replace(/```[\s\S]*?```/g, ' ').replace(/`[^`\n]*`/g, ' ')
  return nombres.filter((n) => sinOtrosProyectos(prosa, [n]) === prosa)
}

/**
 * Sin la carpeta de proyectos (D-082): una ruta que empieza con ella queda desde la carpeta del proyecto
 * (`D:/…/PROYECTOS/Alfa/src` → `…/Alfa/src`), con barras de cualquier lado y sin mayúsculas.
 */
export function sinCarpetaDeProyectos(texto: string, carpeta: string | null | undefined): string {
  const base = (carpeta ?? '').replace(/[\\/]+$/, '')
  if (base.length < 3 || !texto) return texto
  const partes = base.split(/[\\/]+/).map(escaparRegex)
  return texto.replace(new RegExp(`${partes.join('[\\\\/]+')}(?=[\\\\/])`, 'gi'), '…')
}

/** Lo que se quita de lo que un comentario copia de la pantalla (T-301). */
export interface Privado {
  nombres: readonly string[]
  /** La carpeta de proyectos, o null. */
  carpeta?: string | null
}

const limpiarTexto = (t: string, p: Privado) =>
  sinCarpetaDeProyectos(sinOtrosProyectos(t, p.nombres), p.carpeta)
const limpiarSelector = (t: string, p: Privado) =>
  sinCarpetaDeProyectos(sinOtrosProyectos(t, p.nombres, true), p.carpeta)

/** El comentario sin nombres de otros proyectos ni la carpeta de proyectos en el elemento y su selector. */
export function datosSinOtrosProyectos(d: DatosComentario, p: Privado): DatosComentario {
  return {
    ...d,
    elemento: {
      ...d.elemento,
      texto: limpiarTexto(d.elemento.texto, p),
      selector: limpiarSelector(d.elemento.selector, p),
      ...(d.elemento.ref ? { ref: limpiarSelector(d.elemento.ref, p) } : {}),
    },
  }
}

/** Lo mismo sobre un `R-n.md` ya escrito: solo su línea **Elemento** (para limpiar los de antes). */
export function comentarioSinOtrosProyectos(texto: string, p: Privado): string {
  return texto.replace(/^(\*\*Elemento:\*\*)(.*)$/m, (_, rotulo: string, resto: string) => {
    // El selector va al final, entre comillas invertidas: con las mayúsculas exactas.
    const i = resto.lastIndexOf(' · selector ')
    if (i < 0) return `${rotulo}${limpiarTexto(resto, p)}`
    return `${rotulo}${limpiarTexto(resto.slice(0, i), p)}${limpiarSelector(resto.slice(i), p)}`
  })
}

/** Los nombres de los otros proyectos (carpeta y ficha), sin los del que recibe el comentario. */
export function nombresDeOtros(
  destino: { nombre: string; ruta: string; visible?: string | null },
  todos: readonly { nombre: string; ruta: string; visible?: string | null }[],
): string[] {
  const clave = (r: string) => r.replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase()
  const propios = new Set([destino.nombre, destino.visible ?? ''].map((n) => n.trim().toLowerCase()))
  return todos
    .filter((p) => clave(p.ruta) !== clave(destino.ruta))
    .flatMap((p) => [p.nombre, p.visible ?? ''])
    .filter((n) => n.trim() && !propios.has(n.trim().toLowerCase()))
}

export function armarComentario(d: DatosComentario): string {
  const r = `R-${d.numero}`
  const lineas = [`# ${r} — ${tituloDe(d.texto)}`, `<!-- id: ${d.id} -->`, '', '**Estado:** abierto']
  if (d.archivo) lineas.push(`**Dónde:** \`${d.archivo.ruta}\`, línea ${d.archivo.linea}`)
  if (d.maqueta) lineas.push(`**Maqueta:** \`${d.maqueta}\``)
  if (d.plugin) lineas.push(`**Plugin:** \`${d.plugin}\``)
  if (d.componentes.length) lineas.push(`**Componentes:** ${d.componentes.join(' › ')}`)
  lineas.push(`**Página:** ${d.url}`)
  const elemento = [codigo(d.elemento.etiqueta)]
  if (d.elemento.ref?.trim()) elemento.push(`ref ${codigo(d.elemento.ref)}`)
  if (d.elemento.texto.trim()) elemento.push(`texto «${enLinea(d.elemento.texto)}»`)
  if (d.elemento.selector) elemento.push(`selector ${codigo(d.elemento.selector)}`)
  lineas.push(`**Elemento:** ${elemento.join(' · ')}`)
  if (d.conCaptura) lineas.push(`**Captura:** ![${r}](${r}.png)`)
  lineas.push(
    '',
    '## Comentario',
    escaparTitulos(d.texto.trim()),
    '',
    '## Historia',
    `- ${fechaComentario(d.fecha)} — dejado`,
    '',
  )
  return lineas.join('\n')
}

/**
 * El último número usado, en `docs/revision/.ultimo` (T-195): se escribe al eliminar un comentario, para que el
 * número del borrado no vuelva a usarse aunque fuera el más alto.
 */
export const ARCHIVO_ULTIMO = '.ultimo'

/** El próximo número: el mayor de la carpeta (o el último usado, si es más) más uno: los huecos no se reusan. */
export function proximoNumero(nombres: string[], ultimo = 0): number {
  let mayor = Number.isFinite(ultimo) && ultimo > 0 ? Math.floor(ultimo) : 0
  for (const n of nombres) {
    const m = /^R-(\d+)\.md$/i.exec(n)
    if (m) mayor = Math.max(mayor, Number(m[1]))
  }
  return mayor + 1
}

/** El id escrito en el archivo; null si no lo tiene. */
export function idDe(texto: string): string | null {
  return /<!--\s*id:\s*([\w-]+)\s*-->/.exec(texto)?.[1] ?? null
}

function campo(texto: string, nombre: string): string | null {
  const m = new RegExp(`^\\*\\*${nombre}:\\*\\*\\s*(.+)$`, 'mi').exec(texto)
  return m?.[1]?.trim() ?? null
}

function seccion(texto: string, nombre: string): string | null {
  const lineas = texto.split(/\r?\n/)
  const inicio = lineas.findIndex((l) => new RegExp(`^##\\s+${nombre}\\s*$`, 'i').test(l))
  if (inicio < 0) return null
  const fin = lineas.findIndex((l, i) => i > inicio && /^##\s/.test(l))
  return lineas
    .slice(inicio + 1, fin < 0 ? undefined : fin)
    .join('\n')
    .trim()
}

/**
 * Lee un `R-n.md` con tolerancia: lo que falte queda vacío. Devuelve null si no se puede saber ni el número ni el
 * estado (el archivo no es un comentario). Un estado que no es «cerrado» ni «anotado» cuenta como abierto: si la IA
 * escribió otra palabra, el comentario sigue a la vista.
 */
export function leerComentario(nombreArchivo: string, texto: string): Comentario | null {
  const numero = Number(/^R-(\d+)\.md$/i.exec(nombreArchivo)?.[1])
  const estadoTexto = campo(texto, 'Estado')
  if (!numero || estadoTexto === null) return null
  const codigoR = `R-${numero}`
  const titulo = /^#\s+R-\d+\s*[—-]\s*(.+)$/m.exec(texto)?.[1]?.trim() ?? ''
  const donde = campo(texto, 'Dónde')
  const archivoM = donde ? /`([^`]+)`\s*,\s*línea\s+(\d+)/i.exec(donde) : null
  const captura = campo(texto, 'Captura')
  const historia = (seccion(texto, 'Historia') ?? '')
    .split(/\r?\n/)
    .map((l) => /^[-*]\s*(\d{4}-\d{2}-\d{2}(?:\s+\d{1,2}:\d{2})?)\s*[—-]\s*(.+)$/.exec(l.trim()))
    .filter((m) => m !== null)
    .map((m) => ({ fecha: m[1] ?? '', texto: (m[2] ?? '').trim() }))
  return {
    codigo: codigoR,
    numero,
    id: idDe(texto),
    titulo,
    estado: estadoDe(estadoTexto),
    texto: desescaparTitulos(seccion(texto, 'Comentario') ?? titulo),
    archivo: archivoM ? { ruta: archivoM[1] ?? '', linea: Number(archivoM[2]) } : null,
    componentes: (campo(texto, 'Componentes') ?? '')
      .split('›')
      .map((c) => c.trim())
      .filter(Boolean),
    pagina: campo(texto, 'Página'),
    maqueta: campo(texto, 'Maqueta')?.replace(/`/g, '').trim() || null,
    plugin: /^`?([\w-]+)`?$/.exec(campo(texto, 'Plugin') ?? '')?.[1] ?? null,
    elemento: campo(texto, 'Elemento'),
    captura: captura ? (/\(([^)]+)\)/.exec(captura)?.[1] ?? null) : null,
    historia,
  }
}

function estadoDe(texto: string): EstadoComentario {
  const t = texto.replace(/[`*]/g, '').trim()
  return /^cerrad/i.test(t) ? 'cerrado' : /^anotad/i.test(t) ? 'anotado' : 'abierto'
}

/** Cambia la línea **Estado** (si falta, la agrega debajo del título). */
export function conEstado(texto: string, estado: EstadoComentario): string {
  const linea = /^\*\*Estado:\*\*.*$/m
  if (linea.test(texto)) return texto.replace(linea, `**Estado:** ${estado}`)
  return texto.replace(/^(#\s+R-\d+.*)$/m, `$1\n\n**Estado:** ${estado}`)
}

/** Suma una línea al final de **Historia** (si no hay sección, la crea al final). */
export function conHistoria(texto: string, fecha: Date, que: string): string {
  const item = `- ${fechaComentario(fecha)} — ${enLinea(que)}`
  const lineas = texto.replace(/\s+$/, '').split(/\r?\n/)
  const inicio = lineas.findIndex((l) => /^##\s+Historia\s*$/i.test(l))
  if (inicio < 0) return `${lineas.join('\n')}\n\n## Historia\n${item}\n`
  let fin = lineas.findIndex((l, i) => i > inicio && /^##\s/.test(l))
  if (fin < 0) fin = lineas.length
  // Después del último renglón con texto de la sección (no después de las líneas en blanco).
  let donde = fin
  while (donde > inicio + 1 && (lineas[donde - 1] ?? '').trim() === '') donde--
  lineas.splice(donde, 0, item)
  return `${lineas.join('\n')}\n`
}

/** Reabrir desde Iridium (H-R5): vuelve a abierto y la historia dice por qué. */
export function reabierto(texto: string, fecha: Date, nota: string): string {
  const limpia = enLinea(nota)
  return conHistoria(conEstado(texto, 'abierto'), fecha, limpia ? `reabierto: ${limpia}` : 'reabierto')
}

/**
 * Corregir la nota desde Iridium (T-195, R-155): cambia «## Comentario» y el título, y la historia lo dice. El estado
 * no cambia: si la IA ya lo había cerrado, el usuario lo reabre aparte si hace falta.
 */
export function corregido(texto: string, fecha: Date, nuevo: string): string {
  const limpio = nuevo.replace(/\r\n/g, '\n').trim()
  let lineas = texto.replace(/\s+$/, '').split(/\r?\n/)
  lineas = lineas.map((l) =>
    /^#\s+R-\d+\s*[—-]/.test(l) ? l.replace(/^(#\s+R-\d+)\s*[—-].*$/, `$1 — ${tituloDe(limpio)}`) : l,
  )
  const inicio = lineas.findIndex((l) => /^##\s+Comentario\s*$/i.test(l))
  const cuerpo = escaparTitulos(limpio).split('\n')
  if (inicio < 0) {
    const historia = lineas.findIndex((l) => /^##\s+Historia\s*$/i.test(l))
    const donde = historia < 0 ? lineas.length : historia
    lineas.splice(donde, 0, '## Comentario', ...cuerpo, '')
  } else {
    let fin = lineas.findIndex((l, i) => i > inicio && /^##\s/.test(l))
    if (fin < 0) fin = lineas.length
    lineas.splice(inicio + 1, fin - inicio - 1, ...cuerpo, '')
  }
  return conHistoria(`${lineas.join('\n')}\n`, fecha, 'corregido por el usuario')
}

/** Lo que dice la historia del cierre: la última línea «cerrado…», con su fecha y lo que hizo la IA. */
export function cierreDe(c: Comentario): { fecha: string; que: string } | null {
  if (c.estado !== 'cerrado') return null
  const h = [...c.historia].reverse().find((x) => /^cerrad/i.test(x.texto))
  if (!h) return null
  return { fecha: h.fecha, que: h.texto.replace(/^cerrad[oa]\s*(por la IA)?\s*:?\s*/i, '').trim() }
}

/** Dónde quedó anotado (R-9): la última línea «anotado…» de la historia, con su fecha y lo que dice. */
export function anotacionDe(c: Comentario): { fecha: string; que: string } | null {
  if (c.estado !== 'anotado') return null
  const h = [...c.historia].reverse().find((x) => /^anotad/i.test(x.texto))
  if (!h) return null
  return { fecha: h.fecha, que: h.texto.replace(/^anotad[oa]\s*(por la IA)?\s*:?\s*/i, '').trim() }
}

/** ¿Se reabrió y sigue abierto? */
export function fueReabierto(c: Comentario): boolean {
  return c.estado === 'abierto' && c.historia.some((x) => /^reabierto/i.test(x.texto))
}
