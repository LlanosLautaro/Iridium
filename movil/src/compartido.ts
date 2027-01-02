// Lo que llega de otra app al compartir con Iridium (AN-I17) y qué pasa con eso en cada destino (T-479). Reglas puras.
import { comoEnlace, comoIdea, leerAnotado } from '../../src/compartido/anotado'
import { MAXIMO_FOTOS, type ProyectoCelular } from '../../src/compartido/celular'

/** Lo que mandó la otra app; las fotos, por la clave con que se piden. */
export interface Compartido {
  texto: string
  /** El título que le puso la otra app («Asunto»), si le puso uno. */
  asunto: string
  fotos: string[]
  /** Cuántas fotos más venían, que no entran. */
  demas: number
}

export interface Preparado {
  texto: string
  /** Lo que no entró, para decirlo; null si entró todo. */
  aviso: string | null
}

/** Lo que se puede escribir en Anotar: la PC acepta 20.000 letras y algo se suma si un enlace lleva fotos. */
export const MAXIMO_ESCRITO = 19_800
/** La nota que se suma al enviar, y lo que entra de lo compartido para que siempre haya lugar para ella. */
export const MAXIMO_NOTA = 2000
export const MAXIMO_COMPARTIDO = MAXIMO_ESCRITO - MAXIMO_NOTA - 1

const limpio = (t: unknown) => (typeof t === 'string' ? t.replace(/\r\n?/g, '\n').trim() : '')

/**
 * El título de la otra app va primero y el texto queda como nota. No se repite si ya es la primera línea del texto, y un
 * enlace solo va sin título (la PC le pone el de la página). Con un enlace, uno que termina en dos puntos es un rótulo, no un título: Chrome manda «Incluye el
 * vínculo:» con lo seleccionado en una página.
 */
export function preparar(c: Partial<Compartido>): Preparado {
  const texto = limpio(c.texto)
  const titulo = limpio(c.asunto).replace(/\s+/g, ' ')
  const a = leerAnotado(texto)
  const asunto = a?.tipo === 'enlace' && titulo.endsWith(':') ? '' : titulo
  const enlaceSolo = a?.tipo === 'enlace' && a.descripcion === ''
  const yaEsta = texto.split('\n')[0]?.replace(/\s+/g, ' ').trim() === asunto
  const entero = !asunto || enlaceSolo || yaEsta ? texto : [asunto, texto].filter(Boolean).join('\n')
  const avisos: string[] = []
  if (entero.length > MAXIMO_COMPARTIDO) avisos.push('El texto era muy largo: entró solo el principio.')
  if ((c.demas ?? 0) > 0) avisos.push(`Van hasta ${MAXIMO_FOTOS} fotos por idea: entraron las primeras.`)
  if (!entero && !c.fotos?.length)
    avisos.push('Lo que compartiste no trae nada que se pueda enviar: van textos, enlaces y fotos.')
  return { texto: entero.slice(0, MAXIMO_COMPARTIDO), aviso: avisos.join(' ') || null }
}

/** Los destinos que no son de un proyecto; los demás, por el id del proyecto. */
export const SUELTAS = 'sueltas'
export const ENLACES = 'enlaces'

export interface Destino {
  id: string
  nombre: string
  /** Un proyecto: su fila, con su ícono. */
  proyecto?: ProyectoCelular
}

/** Ideas sueltas y Enlaces por revisar. */
export const SIN_PROYECTO: Destino[] = [
  { id: SUELTAS, nombre: 'Ideas sueltas' },
  { id: ENLACES, nombre: 'Enlaces por revisar' },
]

/** Los proyectos sin archivar: los últimos usados primero y el resto en el orden de la PC. */
export function proyectosParaEnviar(proyectos: ProyectoCelular[], recientes: string[]): Destino[] {
  const puesto = (id: string) => {
    const i = recientes.indexOf(id)
    return i < 0 ? recientes.length : i
  }
  return proyectos
    .filter((p) => !p.archivado)
    .sort((a, b) => puesto(a.id) - puesto(b.id))
    .map((p) => ({ id: p.id, nombre: p.nombre, proyecto: p }))
}

export type ComoQueda = { como: 'idea' | 'enlace'; texto: string } | { como: null; porQue: string }

/**
 * Cómo queda lo compartido, con su nota, en un destino, y lo que se le manda a la PC, que vuelve a mirar si es una idea
 * o un enlace con la misma regla (`leerAnotado`). `como: null`, ese destino no lo puede recibir.
 */
export function comoQueda(d: Destino, trae: { texto: string; nota: string; fotos: number }): ComoQueda {
  const junto = [trae.texto, trae.nota.trim()].filter(Boolean).join('\n')
  if (d.proyecto?.sinIdeas) return { como: null, porQue: 'No recibe ideas: no sigue el framework de Iridium' }
  if (d.id === ENLACES) {
    if (trae.fotos > 0) return { como: null, porQue: 'Solo para enlaces, sin fotos' }
    const texto = comoEnlace(junto)
    if (texto !== null) return { como: 'enlace', texto }
    const varios = /https?:\/\//i.test(junto)
    return { como: null, porQue: varios ? 'Solo para un enlace por vez' : 'Solo para enlaces' }
  }
  const texto = trae.fotos > 0 ? comoIdea(junto) : d.id === SUELTAS ? comoIdea(junto, 'Enlace') : junto
  return { como: leerAnotado(texto)?.tipo ?? 'idea', texto }
}
