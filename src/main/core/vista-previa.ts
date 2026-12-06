// La vista previa de un enlace pegado en una idea (T-76): de la página del sitio, su título, su descripción y su
// imagen, como las muestran WhatsApp o Reddit (las etiquetas `og:` de Open Graph, las de Twitter y, si no hay, el
// `<title>` y la descripción de siempre). Reglas puras: sin red ni disco.

export interface DatosDeVista {
  titulo: string | null
  descripcion: string | null
  /** La dirección completa de la imagen (resuelta contra la página), solo `http` o `https`. */
  imagen: string | null
}

/** Lo más largo que se guarda de cada cosa: una tarjeta, no la página. */
export const LARGO_TITULO = 200
export const LARGO_DESCRIPCION = 300

const ENTIDADES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  hellip: '…',
  mdash: '—',
  ndash: '–',
  laquo: '«',
  raquo: '»',
  ldquo: '“',
  rdquo: '”',
  lsquo: '‘',
  rsquo: '’',
}

/** El texto de un atributo o de `<title>`, con sus entidades (`&amp;`, `&#39;`, `&#x27;`) leídas. */
export function sinEntidades(texto: string): string {
  return texto.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (todo, e: string) => {
    if (e[0] === '#') {
      const n =
        e[1] === 'x' || e[1] === 'X' ? Number.parseInt(e.slice(2), 16) : Number.parseInt(e.slice(1), 10)
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : todo
    }
    return ENTIDADES[e.toLowerCase()] ?? todo
  })
}

/** Los atributos de una etiqueta (`<meta property="og:title" content="…">`), con los nombres en minúscula. */
function atributos(etiqueta: string): Record<string, string> {
  const salida: Record<string, string> = {}
  for (const m of etiqueta.matchAll(/([a-zA-Z_:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)) {
    const nombre = m[1]?.toLowerCase()
    if (nombre && !(nombre in salida)) salida[nombre] = m[2] ?? m[3] ?? m[4] ?? ''
  }
  return salida
}

const limpio = (texto: string | undefined, largo: number): string | null => {
  if (!texto) return null
  const t = sinEntidades(texto).replace(/\s+/g, ' ').trim()
  if (!t) return null
  return t.length > largo ? `${t.slice(0, largo - 1).trimEnd()}…` : t
}

/** Una dirección `http` o `https` resuelta contra la página; null si no es una de esas. */
export function direccionDe(valor: string | undefined, base: string): string | null {
  if (!valor?.trim()) return null
  try {
    const u = new URL(sinEntidades(valor.trim()), base)
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : null
  } catch {
    return null
  }
}

/** Lee la vista previa de una página: lo de Open Graph primero, después Twitter y lo de siempre. */
export function leerVistaPrevia(html: string, url: string): DatosDeVista {
  // El título y la base, de la cabecera (si la página la cierra; un `<title>` del cuerpo es de un dibujo). Las etiquetas
  // `<meta>`, de toda la página: YouTube las pone en el cuerpo. Vale la primera de cada una.
  const fin = html.search(/<\/head\s*>/i)
  const cabeza = fin >= 0 ? html.slice(0, fin) : html
  const meta: Record<string, string> = {}
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const a = atributos(m[0])
    const clave = (a.property ?? a.name ?? '').toLowerCase()
    if (clave && a.content !== undefined && !(clave in meta)) meta[clave] = a.content
  }
  const titulo = /<title\b[^>]*>([\s\S]*?)<\/title\s*>/i.exec(cabeza)?.[1]
  let base = url
  const etiquetaBase = /<base\b[^>]*>/i.exec(cabeza)?.[0]
  if (etiquetaBase) base = direccionDe(atributos(etiquetaBase).href, url) ?? url
  return {
    titulo: limpio(meta['og:title'] ?? meta['twitter:title'] ?? titulo, LARGO_TITULO),
    descripcion: limpio(
      meta['og:description'] ?? meta['twitter:description'] ?? meta.description,
      LARGO_DESCRIPCION,
    ),
    imagen:
      direccionDe(meta['og:image:secure_url'], base) ??
      direccionDe(meta['og:image'], base) ??
      direccionDe(meta['og:image:url'], base) ??
      direccionDe(meta['twitter:image'], base) ??
      direccionDe(meta['twitter:image:src'], base),
  }
}

/** La codificación de la página, de su cabecera `Content-Type` o de su `<meta charset>`; utf-8 si no dice. */
export function codificacionDe(tipo: string | null, principio: string): string {
  const deTipo = /charset\s*=\s*["']?([\w-]+)/i.exec(tipo ?? '')?.[1]
  const deMeta = /<meta\b[^>]*charset\s*=\s*["']?([\w-]+)/i.exec(principio)?.[1]
  return (deTipo ?? deMeta ?? 'utf-8').toLowerCase()
}

/**
 * Si se puede pedir esa dirección para una vista previa: solo `http` o `https`, y nunca la PC ni la red de la casa
 * (`localhost`, `127.x`, `10.x`, `192.168.x`, `172.16–31.x`, `169.254.x`, `::1`, `fc00::/7`, `fe80::`): lo que se pega
 * es un sitio de internet, y una redirección no lleva a Iridium ni a otro programa de la PC. Por nombre, no por DNS.
 */
export function sePuedePedir(direccion: string): boolean {
  let u: URL
  try {
    u = new URL(direccion)
  } catch {
    return false
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return false
  if (u.username || u.password) return false
  const host = u.hostname.toLowerCase().replace(/^\[|\]$/g, '')
  if (!host || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) return false
  if (host.includes(':')) {
    // IPv6: la PC, las direcciones de la red de la casa y las de enlace local.
    return !(
      host === '::' ||
      host === '::1' ||
      /^f[cd]/.test(host) ||
      /^fe[89ab]/.test(host) ||
      host.startsWith('::ffff:')
    )
  }
  const ip = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(host)
  if (!ip) return !/^\d+$/.test(host) // un número solo es una IP escrita de otra forma
  const [a, b] = [Number(ip[1]), Number(ip[2])]
  return !(
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) || // la red de Tailscale
    a >= 224
  )
}
