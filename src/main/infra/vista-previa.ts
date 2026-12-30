// Bajar la vista previa de un enlace pegado en una idea (T-76): la página del sitio (solo el principio, donde van sus
// etiquetas) y su imagen. Es una conexión al sitio que pegó el usuario y al de su imagen, nada más (P2): sin cookies,
// con un tiempo máximo, un tamaño máximo y siguiendo a mano las redirecciones, que tampoco pueden ir a la PC ni a la red
// de la casa (`core/vista-previa.ts` › sePuedePedir).
import { codificacionDe, sePuedePedir } from '../core/vista-previa'

/** El `fetch` que usa (las pruebas pasan otro). */
export type Pedir = (url: string, opciones: RequestInit) => Promise<Response>

export const TIEMPO_MAXIMO_MS = 8000
/** De la página se lee hasta acá: YouTube pone sus etiquetas pasando los 850 KB. */
export const LARGO_PAGINA = 2 * 1024 * 1024
/** La imagen del sitio, como mucho (después se achica). */
export const LARGO_IMAGEN = 5 * 1024 * 1024
const REDIRECCIONES = 5
// Un programa que dice qué es, sin hacerse pasar por un navegador: Wikimedia, por ejemplo, frena al que finge ser Chrome
// (probado con `tools/probar-vista-previa.ts`). Reddit da su vista previa solo a los programas que conoce.
const AGENTE = 'Iridium (vista previa de enlaces)'

/** Las pruebas sin un sitio de prueba: es como no tener internet. */
export class SinInternet extends Error {}

/** Si el error es que no contestó nadie (sin conexión, el dominio ya no existe, tardó demasiado) y no lo que dijo el sitio. */
export function nadieContesto(e: unknown): boolean {
  return (
    e instanceof SinInternet ||
    e instanceof TypeError ||
    (e instanceof Error && (e.name === 'TimeoutError' || e.name === 'AbortError'))
  )
}

/**
 * Si hay internet (T-313): se le pregunta a GitHub, de donde Iridium ya baja sus versiones, sin mandarle nada. Cualquier
 * respuesta alcanza. Que Windows diga que hay red no sirve: una red virtual la da por conectada sin internet.
 */
export async function hayInternet(url = 'https://github.com/', pedirCon: Pedir = fetch): Promise<boolean> {
  try {
    const r = await pedirCon(url, {
      method: 'HEAD',
      redirect: 'manual',
      credentials: 'omit',
      signal: AbortSignal.timeout(TIEMPO_MAXIMO_MS),
      headers: { 'User-Agent': AGENTE },
    })
    await r.body?.cancel().catch(() => undefined)
    return true
  } catch {
    return false
  }
}

/** Pide la dirección siguiendo las redirecciones a mano, cada una revisada. */
async function pedir(
  url: string,
  acepta: string,
  pedirCon: Pedir,
): Promise<{ respuesta: Response; url: string }> {
  let actual = url
  for (let i = 0; i <= REDIRECCIONES; i++) {
    if (!sePuedePedir(actual)) throw new Error('esa dirección no es de un sitio de internet')
    const respuesta = await pedirCon(actual, {
      redirect: 'manual',
      credentials: 'omit',
      signal: AbortSignal.timeout(TIEMPO_MAXIMO_MS),
      headers: { 'User-Agent': AGENTE, Accept: acepta, 'Accept-Language': 'es,en;q=0.8' },
    })
    const destino = respuesta.headers.get('location')
    if (respuesta.status >= 300 && respuesta.status < 400 && destino) {
      await respuesta.body?.cancel().catch(() => undefined)
      actual = new URL(destino, actual).href
      continue
    }
    if (!respuesta.ok) {
      await respuesta.body?.cancel().catch(() => undefined)
      throw new Error(`el sitio respondió ${respuesta.status}`)
    }
    return { respuesta, url: actual }
  }
  throw new Error('el sitio redirige demasiadas veces')
}

/** Lee el cuerpo hasta `largo` bytes; `entero` dice si llegó al final. */
async function leerHasta(respuesta: Response, largo: number): Promise<{ bytes: Buffer; entero: boolean }> {
  const lector = respuesta.body?.getReader()
  if (!lector) return { bytes: Buffer.alloc(0), entero: true }
  const partes: Uint8Array[] = []
  let total = 0
  for (;;) {
    const { done, value } = await lector.read()
    if (done) return { bytes: Buffer.concat(partes), entero: true }
    partes.push(value)
    total += value.length
    if (total >= largo) {
      await lector.cancel().catch(() => undefined)
      return { bytes: Buffer.concat(partes).subarray(0, largo), entero: false }
    }
  }
}

/** El principio de la página (como texto) y la dirección donde terminó, después de las redirecciones. */
export async function traerPagina(
  url: string,
  pedirCon: Pedir = fetch,
): Promise<{ html: string; url: string }> {
  const { respuesta, url: final } = await pedir(
    url,
    'text/html,application/xhtml+xml;q=0.9,*/*;q=0.5',
    pedirCon,
  )
  const tipo = respuesta.headers.get('content-type')
  if (tipo && !/html|xml/i.test(tipo)) {
    await respuesta.body?.cancel().catch(() => undefined)
    throw new Error('la dirección no es una página')
  }
  const { bytes } = await leerHasta(respuesta, LARGO_PAGINA)
  const principio = bytes.subarray(0, 2048).toString('latin1')
  let decodificador: TextDecoder
  try {
    decodificador = new TextDecoder(codificacionDe(tipo, principio))
  } catch {
    decodificador = new TextDecoder('utf-8')
  }
  return { html: decodificador.decode(bytes), url: final }
}

/** La imagen del sitio: sus bytes y su tipo según la respuesta; error si pesa demasiado o no es una imagen. */
export async function traerImagen(
  url: string,
  pedirCon: Pedir = fetch,
): Promise<{ bytes: Buffer; mime: string }> {
  const { respuesta } = await pedir(url, 'image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8', pedirCon)
  const mime = (respuesta.headers.get('content-type') ?? '').split(';')[0]?.trim().toLowerCase() ?? ''
  if (!mime.startsWith('image/')) {
    await respuesta.body?.cancel().catch(() => undefined)
    throw new Error('la imagen del sitio no es una imagen')
  }
  const { bytes, entero } = await leerHasta(respuesta, LARGO_IMAGEN)
  if (!entero) throw new Error('la imagen del sitio pesa demasiado')
  return { bytes, mime }
}
