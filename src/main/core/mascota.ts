// El dibujo de una mascota (frente Mascotas, `diseno-tecnico.md` › El repaso de lo que sobra y Servir una mascota,
// D-352): el repaso por lista de lo permitido y lo que Iridium le agrega al servirlo (los colores del tema y, con
// «menos movimiento», la regla quieta). Puro, sin disco. El repaso es para avisar, no la defensa: la mascota se muestra
// siempre como imagen, que no corre nada ni pide nada afuera (S-15).
import { DOMParser } from '@xmldom/xmldom'
import { ANIMACIONES, type Animacion, DATOS_ANIMACION } from '../../compartido/mascotas'

/** Más que esto es «demasiado grande». */
export const TAMANO_MAXIMO = 256 * 1024

/** El nombre visible, cortado. */
export const LARGO_NOMBRE = 40

export const NOMBRE_SIN_TITULO = 'Mi mascota'

/** Cuántos elementos uno dentro de otro se aceptan (las de Iridium usan 5 o 6). */
export const PROFUNDIDAD_MAXIMA = 64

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
  // Sin recursión: un dibujo con miles de grupos uno dentro de otro desbordaba la pila y tiraba abajo la lista entera
  // de mascotas y las pestañas (calidad del frente). Más hondo que PROFUNDIDAD_MAXIMA no se muestra.
  const pendientes: { n: Nodo; hondo: number }[] = [{ n: raiz, hondo: 1 }]
  const recorrer = (n: Nodo, hondo: number) => {
    if (n.nodeType !== 1) return
    const nombreEl = (n.localName ?? n.nodeName).toLowerCase()
    if (!PERMITIDOS.has(nombreEl)) {
      sumar(PALABRAS[nombreEl] ?? 'algo que no es dibujo', `el elemento <${n.nodeName}>`)
      return
    }
    if (hondo > PROFUNDIDAD_MAXIMA) {
      sumar('un dibujo con demasiados niveles', `más de ${PROFUNDIDAD_MAXIMA} elementos uno dentro de otro`)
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
    // Al revés, para recorrerlos en el orden del archivo (el primer `<title>` es el nombre).
    const hijos = Array.from(n.childNodes ?? [])
    for (let i = hijos.length - 1; i >= 0; i--) pendientes.push({ n: hijos[i] as Nodo, hondo: hondo + 1 })
  }
  for (let p = pendientes.pop(); p; p = pendientes.pop()) recorrer(p.n, p.hondo)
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

/** Las reglas de la IA en la carpeta de una mascota propia (MS-9), como las de `Tema`: las escribe Iridium. */
export const AGENTS_MASCOTA = `# Tu mascota de Iridium

Esta carpeta guarda una mascota del usuario: el dibujo que lo acompaña en el chat de Iridium mientras la IA trabaja. No es una app ni sigue el framework de Iridium. Este archivo y \`GUIA.md\` los escribe Iridium en cada versión: no los edites.

## Qué se puede tocar
- Solo \`mascota.svg\`: un único SVG con las diez animaciones, como dice \`GUIA.md\`. Iridium lo muestra en cuanto lo guardas.
- No toques \`limpia.svg\`: es la última versión que pasó el repaso, la escribe Iridium.
- Nada de programas, enlaces, imágenes ni letras de afuera: el dibujo se muestra como imagen y lo que no es dibujo no se ve (Iridium dice qué sobra).

## Cómo trabajar
- Pregúntale al usuario qué es, cómo se mueve y cómo se llama, y propón una idea corta antes de dibujar.
- Dibuja las diez animaciones en la primera versión, aunque sean simples, y después mejora las que pida.
- El nombre va en \`<title>\`. El usuario la elige con **Usar esta mascota**, arriba de la vista previa.
- Responde en el chat y, si necesitas algo de él, pregúntalo ahí, al final y en pocas palabras; no dejes preguntas en un estado.md.
`

/** La guía de cómo se dibuja (MS-9), al día con la versión; trae de ejemplo una de las de Iridium. */
export function guiaDeMascota(ejemplo: string, version: string): string {
  return [
    '# Guía de la mascota',
    '',
    `> La escribe Iridium ${version}: es lo que tiene que cumplir \`mascota.svg\` para verse en esta versión. No la edites; se rehace sola.`,
    '',
    '## El archivo',
    `- Uno solo, \`mascota.svg\`, de hasta 256 KB y hasta ${PROFUNDIDAD_MAXIMA} elementos uno dentro de otro. El nombre de la mascota va en \`<title>\` (hasta 40 letras).`,
    '- `viewBox` cuadrado (por ejemplo `0 0 64 64`) y el cuerpo llenando al menos la mitad del alto: en el chat se ve a 32 px y un dibujo chico no se distingue. Tiene que leerse sobre el negro.',
    '',
    '## Las diez animaciones',
    'Cada una es un grupo `<g class="estado" id="…">` con estos ids, en este orden:',
    '',
    '| id | Se ve cuando |',
    '|---|---|',
    ...ANIMACIONES.map((a) => `| \`${a}\` | ${DATOS_ANIMACION[a].nombre}: ${DATOS_ANIMACION[a].cuando} |`),
    '',
    'Iridium elige cuál se ve con el final de la dirección (`mascota.svg#leyendo`). Por eso el dibujo lleva estas tres reglas, tal cual:',
    '',
    '```css',
    '.estado { display: none; }',
    '.estado:target { display: inline; }',
    'svg:not(:has(.estado:target)) #dormida { display: inline; }',
    '```',
    '',
    'Si falta una, Iridium muestra Pensando en su lugar (y Dormida si falta Pensando).',
    '',
    '## Cómo se mueve',
    '- Solo animaciones CSS (`@keyframes` en el `<style>` del dibujo). Nada de `<animate>`, `<script>` ni eventos (`onload`…).',
    '- Cada animación quieta tiene que leerse igual: con «menos movimiento» de Windows, Iridium la muestra sin animar.',
    '',
    '## Los colores',
    '- Los del personaje son del dibujo.',
    '- Lo que dice algo usa los del tema, con su color de reserva: el tilde de Probando `var(--bien, #4cc38a)`, el aviso de Te espera `var(--espera, #ff9f1c)`, lo que va sobre el fondo `var(--fondo, #000000)`, las líneas `var(--texto-2, #a3a3a3)`.',
    '',
    '## Lo que no se puede',
    'Iridium repasa el dibujo cada vez que se guarda y no lo muestra si trae algo de esto: `<script>`, `<foreignObject>`, `<iframe>`, `<image>`, `<a>`, `<animate>`, atributos `on…`, `href` que no empiece con `#`, `@import` o `url(…)` que no empiece con `#`. Solo valen `svg`, `g`, `defs`, `symbol`, `use`, `title`, `desc`, `style`, `path`, `circle`, `ellipse`, `rect`, `line`, `polyline`, `polygon`, `text`, `tspan`, los degradados (`linearGradient`, `radialGradient`, `stop`), `clipPath` y `mask`.',
    '',
    '## Un ejemplo',
    'Una de las de Iridium, entera:',
    '',
    '```svg',
    ejemplo.trim(),
    '```',
    '',
  ].join('\n')
}
