// Lo citado a la vista (T-222, D-332): lo que una `Q-n` ya cita y se mira, sin formato nuevo. Iridium reconoce en el
// contexto y en las casillas las maquetas de Diseño (por su ruta, `diseno/pantallas/tienda.html`), los enlaces enteros
// (`https://…`) y, en las secciones citadas, un diagrama (un bloque `mermaid`) o un dibujo en texto (un bloque con
// líneas de cuadro). La tarjeta los muestra, cada cosa en su cuadro, con topes para que no se vuelva un documento
// (`modulos/orden/propuesta-lo-que-cita.md` › Qué se muestra). Reglas puras: el disco y el índice entran de afuera.

import { esCaptura, maquetaDeCaptura } from '../../compartido/captura-juego'

/** Cuántas se muestran como mucho de cada cosa (la propuesta › Topes). */
export const TOPE_MAQUETAS = 4
export const TOPE_DIBUJOS = 2
export const TOPE_SITIOS = 3
export const TOPE_CAPTURAS_CITADAS = 6

/**
 * `diseno/pantallas/tienda.html` o `docs/diseno/versiones/tienda/b.html` → `pantallas/tienda.html`…; también la captura
 * de una pantalla en el juego, `diseno/app-hoy/menu.jpg` (T-347).
 */
const MAQUETA =
  /(?<![\w/.-])(?:docs\/)?diseno\/((?:pantallas|versiones)\/[^\s`'"()<>[\]|,;*]+?\.html?|app-hoy\/[^\s`'"()<>[\]|,;*/]+?\.(?:png|jpe?g|webp))(?![\w-]|\.\w)/gi

/** Un enlace entero; lo que lo cierra (un punto, una coma, un paréntesis) no es parte de él. */
const SITIO = /https:\/\/[^\s`'"<>()[\]|*]+/gi

/** Las líneas de cuadro de los dibujos en texto (formatos/dibujos.md del framework). */
const CUADRO = /[─│┌┐└┘├┤┬┴┼]/

/** El comienzo de un diagrama de Mermaid sin la marca `mermaid` (como en `renderer/ui/diagramas.ts`). */
const DIAGRAMA =
  /^\s*(flowchart|graph)\s+(TD|TB|BT|RL|LR)\b|^\s*(sequenceDiagram|stateDiagram(-v2)?|classDiagram|erDiagram|gantt|pie|mindmap|journey|timeline|gitGraph|quadrantChart)\b/

/** Las maquetas citadas, relativas a `docs/diseno/`, en el orden en que aparecen y sin repetir (sin tope). */
export function maquetasCitadas(textos: readonly string[]): string[] {
  const r: string[] = []
  for (const texto of textos)
    for (const m of texto.matchAll(MAQUETA)) {
      const archivo = m[1]
      if (archivo && !r.some((x) => x.toLowerCase() === archivo.toLowerCase())) r.push(archivo)
    }
  return r
}

/** Los enlaces enteros, en el orden en que aparecen y sin repetir (sin tope). */
export function sitiosCitados(textos: readonly string[]): string[] {
  const r: string[] = []
  for (const texto of textos)
    for (const m of texto.matchAll(SITIO)) {
      const url = m[0].replace(/[.,;:!?»”’]+$/, '')
      try {
        if (!new URL(url).hostname.includes('.')) continue
      } catch {
        continue
      }
      if (!r.includes(url)) r.push(url)
    }
  return r
}

/** El sitio de una dirección, como se muestra: `tailscale.com`. */
export function sitioDe(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

export interface BloqueDibujo {
  tipo: 'diagrama' | 'dibujo'
  /** El bloque de código entero, con sus cercas, listo para mostrarse como Markdown. */
  markdown: string
}

/** El primer diagrama o dibujo en texto de una sección (su Markdown), o null si no tiene. */
export function dibujoDe(markdown: string): BloqueDibujo | null {
  const lineas = markdown.split(/\r?\n/)
  for (let i = 0; i < lineas.length; i++) {
    const apertura = /^ {0,3}(`{3,}|~{3,})\s*([\w-]*)/.exec(lineas[i] ?? '')
    if (!apertura?.[1]) continue
    const cerca = apertura[1]
    const lenguaje = (apertura[2] ?? '').toLowerCase()
    let fin = i + 1
    while (
      fin < lineas.length &&
      !new RegExp(`^ {0,3}${cerca[0]}{${cerca.length},}\\s*$`).test(lineas[fin] ?? '')
    )
      fin++
    const cuerpo = lineas.slice(i + 1, fin).join('\n')
    const bloque = [`${cerca}${lenguaje}`, cuerpo, cerca].join('\n')
    if (lenguaje === 'mermaid' || DIAGRAMA.test(cuerpo)) return { tipo: 'diagrama', markdown: bloque }
    if (CUADRO.test(cuerpo)) return { tipo: 'dibujo', markdown: bloque }
    i = fin
  }
  return null
}

/** Cuántas imágenes y maquetas se muestran como mucho en un mensaje del chat (T-322); las demás, solo su ruta. */
export const TOPE_EN_EL_CHAT = 8

const SE_MIRA = /\.(?:png|jpe?g|gif|webp|svg|html?)$/i

/** Una ruta suelta en el texto: con una carpeta al menos y sin espacios; la de una dirección de internet no. */
const RUTA_SUELTA =
  /(?<![\w/\\.:-])(?:[\w.~-]+[\\/])+[\w.~-]+\.(?:png|jpe?g|gif|webp|svg|html?)(?![\w/\\-]|\.\w)/gi

/**
 * Las rutas de imágenes y maquetas que nombra un tramo de un mensaje de la IA (T-322), sin mirar si están. En código
 * (`` `docs/x.png` ``) vale entero, también con espacios o con la ruta completa; en el texto, solo con su carpeta.
 */
export function rutasQueSeMiran(texto: string, esCodigo: boolean): string[] {
  const limpia = (r: string) => r.replace(/\\/g, '/').replace(/^\.\//, '')
  if (!esCodigo) return [...texto.matchAll(RUTA_SUELTA)].map((m) => limpia(m[0]))
  const c = limpia(texto.trim())
  if (!SE_MIRA.test(c) || /^[a-z][a-z0-9+.-]+:/i.test(c) || /[<>"|*?\n]/.test(c)) return []
  return [c]
}

/**
 * Las imágenes del proyecto que cita una pregunta por su ruta (`research/capturas/claro.jpg`, T-352, R-234), sin
 * repetir; las de Diseño no: van con las maquetas. Sin mirar si están.
 */
export function capturasCitadas(textos: readonly string[]): string[] {
  const r: string[] = []
  for (const texto of textos)
    for (const [i, tramo] of texto.split('`').entries())
      for (const ruta of rutasQueSeMiran(tramo, i % 2 === 1)) {
        // Un nombre suelto (`foto.png`) no dice dónde está.
        if (/\.html?$/i.test(ruta) || !ruta.includes('/')) continue
        if (!r.some((x) => x.toLowerCase() === ruta.toLowerCase())) r.push(ruta)
      }
  return r
}

/** Si esa ruta de un proyecto es una maqueta de Diseño, cuál (relativa a `docs/diseno/`); si no, null. */
export const maquetaEn = (ruta: string): string | null =>
  /^docs\/diseno\/((?:pantallas|versiones)\/.+\.html?)$/i.exec(ruta)?.[1] ?? null

/** El nombre de una maqueta para mostrar: el del índice; el de una versión, el de su maqueta con la letra. */
export function nombreDeMaqueta(archivo: string, nombres: ReadonlyMap<string, string>): string {
  const del = (a: string) => nombres.get(a.toLowerCase())
  const propio = del(archivo)
  if (propio) return propio
  if (esCaptura(archivo)) {
    const pantalla = del(maquetaDeCaptura(archivo) ?? '')
    return pantalla ? `${pantalla} · en el juego` : (archivo.split('/').pop() ?? '').replace(/\.\w+$/, '')
  }
  const version = /^versiones\/([^/]+)\/([^/]+)\.html?$/i.exec(archivo)
  if (version?.[1] && version[2]) {
    const base = del(`pantallas/${version[1]}.html`) ?? version[1]
    return `${base} · versión ${version[2].toUpperCase()}`
  }
  return (archivo.split('/').pop() ?? archivo).replace(/\.html?$/i, '')
}

// ---------- Lo que se decide, a la vista (T-161, R-119) ----------
// Una aprobación («¿Aprobás la definición de…?») cita en `Decide:` lo que se aprueba: un documento o una sección. La
// tarjeta lo muestra entero y en su forma (el texto, sus tablas, su diagrama o su dibujo), sin abrir nada. Lo que el
// usuario ya eligió (una `D-n`), lo que pregunta o anota (`Q-n`, `T-n`) y un comentario (`R-n`) no se despliegan
// (D-325): van en lo citado, en una línea.

/** Hasta cuántas líneas del documento o la sección se muestran; lo demás, en Docs. */
export const TOPE_LINEAS_DECIDE = 400

/** Los códigos que nunca son «lo que se decide»: lo ya elegido, lo preguntado, lo anotado y los comentarios. */
const NO_SE_DECIDE = /^(D|Q|T|R)-/

/** Una cita como la arma `core/citas.ts`: lo que hace falta para elegir. */
interface CitaElegible {
  tipo: 'seccion' | 'documento' | 'falta'
  codigo?: string
}

/** La primera cita de `Decide:` que es lo que se decide (un documento o una sección), o null si no cita ninguna. */
export function loQueSeDecide<C extends CitaElegible>(citasDelDecide: readonly C[]): C | null {
  return (
    citasDelDecide.find(
      (c) => c.tipo === 'documento' || (c.tipo === 'seccion' && !(c.codigo && NO_SE_DECIDE.test(c.codigo))),
    ) ?? null
  )
}

/** El Markdown hasta el tope de líneas; si corta un bloque de código, lo cierra para que no se rompa lo que sigue. */
export function recortarParaVer(
  markdown: string,
  tope = TOPE_LINEAS_DECIDE,
): { markdown: string; cortado: boolean } {
  const lineas = markdown.replace(/\s+$/, '').split(/\r?\n/)
  if (lineas.length <= tope) return { markdown: lineas.join('\n'), cortado: false }
  const dentro = lineas.slice(0, tope)
  let abierta: string | null = null
  for (const l of dentro) {
    const cerca = /^ {0,3}(`{3,}|~{3,})/.exec(l)?.[1]
    if (!cerca) continue
    if (abierta === null) abierta = cerca
    else if (cerca[0] === abierta[0] && cerca.length >= abierta.length) abierta = null
  }
  if (abierta !== null) dentro.push(abierta)
  return { markdown: dentro.join('\n'), cortado: true }
}
