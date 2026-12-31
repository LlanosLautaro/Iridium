// Las pestañas del chat de un proyecto (En paralelo, PA-23, T-354, D-420): el Director fijo y una por frente. Aquí, las
// reglas: qué marca lleva cada una, cuáles se ven y en qué orden. Lo que se recuerda de cada conversación son momentos
// (ms): con ellos se sabe si algo se movió después de verla o de cerrarla, también al volver a abrir Iridium.
export interface MovimientoChat {
  /** La última vez que empezó o terminó de trabajar: da el orden. */
  movio: number
  /** La última vez que terminó: después de `visto`, falta leerla. */
  termino: number
  visto: number
  /** Cuándo se cerró su pestaña: vuelve con lo que pase después. */
  cerrada: number
}

export const SIN_MOVIMIENTO: MovimientoChat = { movio: 0, termino: 0, visto: 0, cerrada: 0 }

/** Cuántas conversaciones se recuerdan; se olvidan las que hace más que no se mueven. */
export const CHATS_RECORDADOS = 200

/** La misma carpeta sin importar mayúsculas ni el tipo de barra. */
export const claveChat = (ruta: string): string =>
  ruta
    .replace(/[\\/]+$/, '')
    .replace(/\//g, '\\')
    .toLowerCase()

export type Movimientos = Record<string, MovimientoChat>

/** Anota algo de una conversación, sin pasar del tope. */
export function conMovimiento(
  todos: Movimientos,
  ruta: string,
  cambio: Partial<MovimientoChat>,
): Movimientos {
  const clave = claveChat(ruta)
  const { [clave]: antes = SIN_MOVIMIENTO, ...otros } = todos
  const filas = Object.entries(otros)
  if (filas.length >= CHATS_RECORDADOS)
    filas.sort((a, b) => a[1].movio - b[1].movio).splice(0, filas.length - CHATS_RECORDADOS + 1)
  return { ...Object.fromEntries(filas), [clave]: { ...antes, ...cambio } }
}

/** Lo que se anota al cambiar el estado de una sesión: null si no empezó ni terminó. */
export function movimientoDe(
  antes: string | undefined,
  despues: string | undefined,
  ahora: number,
): Partial<MovimientoChat> | null {
  if (antes !== 'trabajando' && despues === 'trabajando') return { movio: ahora }
  if (antes === 'trabajando' && despues !== 'trabajando') return { movio: ahora, termino: ahora }
  return null
}

/** Trabaja, espera algo que dejó en marcha, falta leerla, o ya se leyó y está quieta. */
export type MarcaChat = 'trabaja' | 'espera' | 'leer' | 'quieta'

export interface DatosPestana {
  trabaja: boolean
  espera: boolean
  /** Es la conversación que se está viendo: lo que llega ahí ya se lee. */
  abierta: boolean
  movimiento: MovimientoChat
  /** Cuándo no se pudo juntar con el proyecto, si está así: también hay que mirarla. */
  choca: number | null
}

/** Falta leer lo último que pasó, sin mirar si está abierta. */
export const faltaLeer = (d: Pick<DatosPestana, 'movimiento' | 'choca'>): boolean =>
  Math.max(d.movimiento.termino, d.choca ?? 0) > d.movimiento.visto

/** Tiene algo sin leer y no es la que se está viendo. */
export const porLeer = (d: DatosPestana): boolean => !d.abierta && faltaLeer(d)

/** Trabajar o esperar manda siempre; el punto, solo para la que ya no hace nada (R-247). */
export function marcaDe(d: DatosPestana): MarcaChat {
  if (d.trabaja) return 'trabaja'
  if (d.espera) return 'espera'
  return porLeer(d) ? 'leer' : 'quieta'
}

/** Si se puede cerrar: la que ya se leyó, también si espera algo (Q-585). La marca sola no alcanza: no dice si falta leerla. */
export const seCierra = (d: DatosPestana): boolean => !d.trabaja && !porLeer(d)

/** Si su pestaña se ve: la cerrada vuelve cuando trabaja, falta leerla o se abre. */
export function seVe(d: DatosPestana): boolean {
  if (d.abierta || !seCierra(d)) return true
  return d.movimiento.cerrada === 0 || d.movimiento.movio > d.movimiento.cerrada
}

/**
 * El orden: primero la que empezó o terminó hace menos. Con el mouse encima no se corren (`fijas`, el orden que se veía)
 * y las nuevas van al final, para no tocar otra sin querer.
 */
export function ordenar<T extends { clave: string; movio: number }>(lista: T[], fijas: string[] | null): T[] {
  const porMovimiento = [...lista].sort((a, b) => b.movio - a.movio)
  if (!fijas) return porMovimiento
  const lugar = (x: T) => {
    const i = fijas.indexOf(x.clave)
    return i < 0 ? fijas.length : i
  }
  return porMovimiento.sort((a, b) => lugar(a) - lugar(b))
}
