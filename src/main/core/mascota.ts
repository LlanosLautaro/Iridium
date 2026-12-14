// El dibujo de una mascota (frente Mascotas, `diseno-tecnico.md` › El repaso de lo que sobra y Servir una mascota,
// D-352): el repaso por lista de lo permitido y lo que Iridium le agrega al servirlo (los colores del tema y, con
// «menos movimiento», la regla quieta). Puro, sin disco. El repaso es para avisar, no la defensa: la mascota se muestra
// siempre como imagen, que no corre nada ni pide nada afuera (S-15).
import { DOMParser } from '@xmldom/xmldom'
import { ANIMACIONES, type Animacion } from '../../compartido/mascotas'

/** Más que esto es «demasiado grande». */
export const TAMANO_MAXIMO = 256 * 1024

/** El nombre visible, cortado. */
export const LARGO_NOMBRE = 40

export const NOMBRE_SIN_TITULO = 'Mi mascota'

const PERMITIDOS = new Set([
  'svg',
  'g',
  'defs',
  'symbol',
  'use',
  'title',
  'desc',
  'style',
  'path',
  'circle',
  'ellipse',
  'rect',
  'line',
  'polyline',
  'polygon',
  'text',
  'tspan',
  'lineargradient',
  'radialgradient',
  'stop',
  'clippath',
  'mask',
])

export interface RepasoMascota {
  /** Se pudo leer como SVG. */
  legible: boolean
  /** Lo que sobra en palabras del usuario, sin repetir («un programa»). */
  sobra: string[]
  /** La lista exacta, para la cita a la IA («el elemento <script>», «el atributo onload de <rect>»). */
  detalle: string[]
  faltan: Animacion[]
  /** El de `<title>`, cortado; null si no tiene. */
  nombre: string | null
}

const PALABRAS: Record<string, string> = {
  script: 'un programa',
  foreignobject: 'una página dentro del dibujo',
  iframe: 'una página dentro del dibujo',
  image: 'una imagen de afuera',
  a: 'un enlace a una página de afuera',
  animate: 'una animación que no es CSS',
  animatetransform: 'una animación que no es CSS',
  animatemotion: 'una animación que no es CSS',
  set: 'una animación que no es CSS',
}

interface Nodo {
  nodeType: number
  nodeName: string
  localName?: string | null
  textContent?: string | null
  childNodes?: ArrayLike<Nodo>
  attributes?: ArrayLike<{ name: string; value: string }>
  getAttribute?(n: string): string | null
}

/** El repaso de un dibujo: qué sobra, qué animaciones faltan y su nombre. */
export function repasarMascota(texto: string): RepasoMascota {
  const roto: RepasoMascota = {
    legible: false,
    sobra: [],
    detalle: [],
    faltan: [...ANIMACIONES],
    nombre: null,
  }
  if (Buffer.byteLength(texto, 'utf8') > TAMANO_MAXIMO)
    return { ...roto, legible: true, sobra: ['un dibujo demasiado grande'], detalle: ['pesa más de 256 KB'] }
  let fallo = false
  const marcar = () => {
    fallo = true
  }
  let doc: { documentElement: Nodo | null } | null = null
  try {
    doc = new DOMParser({
      errorHandler: { warning: () => {}, error: marcar, fatalError: marcar },
    }).parseFromString(texto, 'image/svg+xml') as unknown as { documentElement: Nodo | null }
  } catch {
    fallo = true
  }
  const raiz = doc?.documentElement
  if (fallo || !raiz || (raiz.localName ?? raiz.nodeName).toLowerCase() !== 'svg') return roto

  const sobra = new Set<string>()
  const detalle: string[] = []
  const ids = new Set<string>()
  let nombre: string | null = null
  const sumar = (palabra: string, exacto: string) => {
    sobra.add(palabra)
    if (!detalle.includes(exacto)) detalle.push(exacto)
  }
  const revisarCss = (css: string, donde: string) => {
    if (/@import/i.test(css)) sumar('un estilo de afuera', `un @import en ${donde}`)
    for (const m of css.matchAll(/url\(\s*(['"]?)([^'")]*)\1\s*\)/gi))
      if (!(m[2] ?? '').trim().startsWith('#')) sumar('una imagen de afuera', `url(${m[2]}) en ${donde}`)
    if (/expression\s*\(|javascript:/i.test(css)) sumar('un programa', `código en ${donde}`)
  }
  const recorrer = (n: Nodo) => {
    if (n.nodeType !== 1) return
    const nombreEl = (n.localName ?? n.nodeName).toLowerCase()
    if (!PERMITIDOS.has(nombreEl)) {
      sumar(PALABRAS[nombreEl] ?? 'algo que no es dibujo', `el elemento <${n.nodeName}>`)
      return
    }
    for (const a of Array.from(n.attributes ?? [])) {
      const an = a.name.toLowerCase()
      if (an.startsWith('on')) sumar('un programa', `el atributo ${a.name} de <${n.nodeName}>`)
      else if ((an === 'href' || an === 'xlink:href') && !a.value.trim().startsWith('#'))
        sumar('un enlace a una página de afuera', `el ${a.name}="${a.value}" de <${n.nodeName}>`)
      else if (an === 'style') revisarCss(a.value, `el style de <${n.nodeName}>`)
      else if (/url\(/i.test(a.value)) revisarCss(a.value, `el ${a.name} de <${n.nodeName}>`)
    }
    if (nombreEl === 'style') revisarCss(n.textContent ?? '', '<style>')
    if (nombreEl === 'title' && nombre === null) {
      const t = (n.textContent ?? '').replace(/\s+/g, ' ').trim()
      if (t) nombre = t.length > LARGO_NOMBRE ? `${t.slice(0, LARGO_NOMBRE - 1)}…` : t
    }
    if (nombreEl === 'g') {
      const id = n.getAttribute?.('id')
      const clase = n.getAttribute?.('class') ?? ''
      if (id && /(^|\s)estado(\s|$)/.test(clase)) ids.add(id)
    }
    for (const h of Array.from(n.childNodes ?? [])) recorrer(h)
  }
  recorrer(raiz)
  return {
    legible: true,
    sobra: [...sobra],
    detalle,
    faltan: ANIMACIONES.filter((a) => !ids.has(a)),
    nombre,
  }
}

/** Si pasa el repaso: se puede leer y no sobra nada. */
export const estaLimpia = (r: RepasoMascota): boolean => r.legible && r.sobra.length === 0

/** La regla que deja todo quieto con «menos movimiento» (la pose quieta es la del dibujo sin animar). */
export const REGLA_QUIETA = '*{animation:none!important;transition:none!important}'

/**
 * Lo que Iridium sirve: el dibujo con los colores del tema (`:root { … }`) y, si va quieta, la regla quieta, antes del
 * cierre `</svg>`; el resto no se toca.
 */
export function servirMascota(svg: string, temaCss: string, quieta: boolean): string {
  // En CDATA: un `<` o un `&` del tema no rompe el dibujo (es XML).
  const css = `${temaCss}${quieta ? REGLA_QUIETA : ''}`.replaceAll(']]>', ']] >')
  const extra = `<style><![CDATA[${css}]]></style>`
  const i = svg.lastIndexOf('</svg>')
  return i < 0 ? svg : `${svg.slice(0, i)}${extra}${svg.slice(i)}`
}

/**
 * Los colores del tema actual como `:root { … }`: los tokens de Iridium, el acento elegido y, si está prendido, el tema
 * propio limpio (que pisa los anteriores y, si elige el acento, manda el suyo), como en la ventana (`App.tsx`).
 */
export function temaParaMascota(
  tokensDeIridium: string,
  acento: string,
  temaPropio: { css: string; cambiaAcento: boolean } | null,
): string {
  const conTema = temaPropio !== null && temaPropio.css !== ''
  const acentoCss = conTema && temaPropio.cambiaAcento ? '' : `:root{--acento:var(--acento-${acento})}`
  return `${tokensDeIridium}${acentoCss}${conTema ? temaPropio.css : ''}`
}

/** La política de lo que sirve el protocolo: sin red, solo sus estilos. */
export const POLITICA_MASCOTA = "default-src 'none'; style-src 'unsafe-inline'"
