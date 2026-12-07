// Cuánto trabajó la IA en un tramo de la conversación (R-172). Aparte del componente: lo usan también las pruebas.
import type { Entrada } from '../../../compartido/puente'

type EntradaIa = Exclude<Entrada, { tipo: 'usuario' }>

/** La hora del último texto de la IA que la tiene. */
export function ultimoCuando(entradas: readonly EntradaIa[]): number | null {
  for (let i = entradas.length - 1; i >= 0; i--) {
    const e = entradas[i]
    if (e?.tipo === 'ia' && e.cuando !== null) return e.cuando
  }
  return null
}

/**
 * Cuánto trabajó la IA en un tramo terminado (R-172): desde el mensaje que lo empezó (o el primer texto de la IA, si
 * retomó sola) hasta su respuesta.
 */
export function duracionDelTramo(entradas: readonly EntradaIa[], desde: number | null): number | null {
  const inicio = desde ?? entradas.find((e) => e.tipo === 'ia' && e.cuando !== null)
  const empezo = typeof inicio === 'number' ? inicio : inicio?.tipo === 'ia' ? inicio.cuando : null
  const termino = ultimoCuando(entradas)
  if (empezo === null || termino === null || termino < empezo) return null
  return termino - empezo
}
