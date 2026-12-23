// Lo que llega de otra app al compartir con Iridium (AN-I17), vuelto lo escrito en Anotar. Reglas puras.
import { leerAnotado } from '../../src/compartido/anotado'
import { MAXIMO_FOTOS } from '../../src/compartido/celular'

/** Lo que mandó la otra app; las fotos, por la clave con que se piden. */
export interface Compartido {
  texto: string
  /** El título que le puso la otra app («Asunto»), si le puso uno. */
  asunto: string
  fotos: string[]
  /** Cuántas fotos más venían, que no entran. */
  demas: number
}

export interface PreparadoParaAnotar {
  texto: string
  /** Lo que no entró, para decirlo; null si entró todo. */
  aviso: string | null
}

/** Lo que se puede escribir en Anotar: la PC acepta 20.000 letras y algo se suma si un enlace lleva fotos. */
export const MAXIMO_ESCRITO = 19_800

const limpio = (t: unknown) => (typeof t === 'string' ? t.replace(/\r\n?/g, '\n').trim() : '')

/**
 * El título de la otra app va primero y el texto queda como nota. No se repite si ya es la primera línea del texto, y un
 * enlace solo va sin título (la PC le pone el de la página). Con un enlace, uno que termina en dos puntos es un rótulo, no un título: Chrome manda «Incluye el
 * vínculo:» con lo seleccionado en una página.
 */
export function preparar(c: Partial<Compartido>): PreparadoParaAnotar {
  const texto = limpio(c.texto)
  const titulo = limpio(c.asunto).replace(/\s+/g, ' ')
  const a = leerAnotado(texto)
  const asunto = a?.tipo === 'enlace' && titulo.endsWith(':') ? '' : titulo
  const enlaceSolo = a?.tipo === 'enlace' && a.descripcion === ''
  const yaEsta = texto.split('\n')[0]?.replace(/\s+/g, ' ').trim() === asunto
  const entero = !asunto || enlaceSolo || yaEsta ? texto : [asunto, texto].filter(Boolean).join('\n')
  const avisos: string[] = []
  if (entero.length > MAXIMO_ESCRITO) avisos.push('El texto era muy largo: entró solo el principio.')
  if ((c.demas ?? 0) > 0) avisos.push(`Van hasta ${MAXIMO_FOTOS} fotos por idea: entraron las primeras.`)
  if (!entero && !c.fotos?.length)
    avisos.push('Lo que compartiste no trae nada que se pueda anotar: van textos, enlaces y fotos.')
  return { texto: entero.slice(0, MAXIMO_ESCRITO), aviso: avisos.join(' ') || null }
}
