// Lo que la ventana muestra de un paso del avance solo que trabaja (frente En paralelo, PA-3, D-229 › 6): la tarjeta de
// Inicio, su menú (Frenar el avance) y la cuenta de la cabecera.
import type { Entrada, FichaSesion } from './puente'

/** Si la sesión es un paso del avance solo trabajando: su texto; si no (o la abrió el usuario), null. */
export function avanceDe(ficha: FichaSesion | null): string | null {
  return ficha?.estado === 'trabajando' && ficha.avance ? ficha.avance : null
}

/** Cuántas IA de las copias en paralelo de un proyecto trabajan (D-254 › 2), para su tarjeta de Inicio. */
export function enParaleloDe(fichas: readonly FichaSesion[], ruta: string): number {
  const r = ruta.toLowerCase()
  return fichas.filter((f) => f.estado === 'trabajando' && f.deProyecto?.toLowerCase() === r).length
}

/**
 * Cuántas IA trabajan en un proyecto sin contar el avance solo, que tiene su señal: la del chat del proyecto y las de
 * sus copias en paralelo («● 2 trabajando», PA-7).
 */
export function trabajandoEn(ficha: FichaSesion | null, enParalelo: number): number {
  const propia = ficha?.estado === 'trabajando' && !avanceDe(ficha) ? 1 : 0
  return propia + enParalelo
}

/** «Avanzando sola · Ver las fotos» con uno; «2 avanzando solas · Ver las fotos, Pegar imágenes» con varios (PA-12). */
export function textoAvances(avances: readonly string[]): string {
  return avances.length === 1
    ? `Avanzando sola · ${avances[0]}`
    : `${avances.length} avanzando solas · ${avances.join(', ')}`
}

/**
 * Las conversaciones del avance solo que trabajan en un proyecto: la de su carpeta y las de sus copias (D-274 › 8).
 * Frenar el avance las detiene todas.
 */
export function rutasDelAvance(fichas: readonly FichaSesion[], ruta: string): string[] {
  const r = ruta.toLowerCase()
  return fichas
    .filter((f) => avanceDe(f) !== null && (f.ruta.toLowerCase() === r || f.deProyecto?.toLowerCase() === r))
    .map((f) => f.ruta)
}

/**
 * Un programa de un encargo que sigue corriendo (T-348): el frente espera a que termine (compilar, abrir el motor) sin
 * ninguna IA escribiendo. `copia`, la carpeta de su IA; sin `frente`, lo lanzó el chat del proyecto.
 */
export interface ProgramaEnMarcha {
  proyecto: string
  copia: string
  frente: string | null
  titulo: string
  /** La orden entera, como la lanzó. */
  orden: string
  /** Con qué turno corre. */
  turno: 'motor' | 'pruebas'
  /** Cuándo empezó. */
  desde: number
  /** Cuánto suele tardar esa misma orden (ms), por sus corridas anteriores; falta si es la primera. */
  suele?: number
  /** Su IA sigue sola cuando termine: no la detuvo el usuario ni está frenada la cola (T-391). */
  sigue: boolean
}

/** Lo que hace una IA que trabaja, con las palabras de su chat: «Corriendo las pruebas», o «Trabajando» entre pasos. */
export function loQueHace(entradas: readonly Entrada[] | undefined): string {
  const ultima = entradas?.at(-1)
  if (!ultima) return 'Trabajando'
  return ultima.tipo === 'herramienta' ? (ultima.ahora ?? ultima.accion) : 'Trabajando'
}
