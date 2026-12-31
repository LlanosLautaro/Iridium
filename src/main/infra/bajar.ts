// Bajar algo de GitHub (D-295, D-430): sin sesión ni cookies, con cada redirección seguida a mano y revisada, y con un tope
// de tamaño. Lo usan la Tienda, la Biblioteca publicada y el armado de Iridium, que lo carga con Node solo.
import { seAceptaParaBajar } from '../core/tienda.ts'

/** El `fetch` que usa (las pruebas pasan otro). */
export type Pedir = (url: string, opciones: RequestInit) => Promise<Response>

export const TIEMPO_MAXIMO_MS = 8000
const REDIRECCIONES = 5
const AGENTE = 'Iridium (Tienda)'

/** Pide la dirección siguiendo las redirecciones a mano, cada una revisada. Devuelve también los 304. */
export async function pedir(
  url: string,
  para: 'catalogo' | 'versiones',
  pedirCon: Pedir,
  encabezados: Record<string, string> = {},
  senal: AbortSignal = AbortSignal.timeout(TIEMPO_MAXIMO_MS),
): Promise<Response> {
  let actual = url
  for (let i = 0; i <= REDIRECCIONES; i++) {
    if (!seAceptaParaBajar(actual, para)) throw new Error('la Tienda no baja de esa dirección')
    const respuesta = await pedirCon(actual, {
      redirect: 'manual',
      credentials: 'omit',
      signal: senal,
      headers: { 'User-Agent': AGENTE, ...encabezados },
    })
    const destino = respuesta.headers.get('location')
    if (respuesta.status >= 300 && respuesta.status < 400 && respuesta.status !== 304 && destino) {
      await respuesta.body?.cancel().catch(() => undefined)
      actual = new URL(destino, actual).href
      continue
    }
    if (respuesta.status === 304) return respuesta
    if (!respuesta.ok) {
      await respuesta.body?.cancel().catch(() => undefined)
      throw new Error(`GitHub respondió ${respuesta.status}`)
    }
    return respuesta
  }
  throw new Error('demasiadas redirecciones')
}

/** El cuerpo entero si no pasa de `largo`; si pasa, error (no se usa a medias). */
export async function leerEntero(respuesta: Response, largo: number): Promise<Buffer> {
  const dice = Number(respuesta.headers.get('content-length') ?? '')
  if (Number.isFinite(dice) && dice > largo) {
    await respuesta.body?.cancel().catch(() => undefined)
    throw new Error('pesa demasiado')
  }
  const lector = respuesta.body?.getReader()
  if (!lector) return Buffer.alloc(0)
  const partes: Uint8Array[] = []
  let total = 0
  for (;;) {
    const { done, value } = await lector.read()
    if (done) return Buffer.concat(partes)
    total += value.length
    if (total > largo) {
      await lector.cancel().catch(() => undefined)
      throw new Error('pesa demasiado')
    }
    partes.push(value)
  }
}
