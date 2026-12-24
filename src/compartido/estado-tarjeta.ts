// Lo que una tarjeta dice de un proyecto: su estado y su tipo, nunca su hito, su frente ni lo que falta (D-408).
// Lo usan la grilla y la fila del celular. Sin React, para probarlo solo.
import type { TarjetaProyecto } from './puente'
import { NOMBRE_ESTADO } from './tipos'
import { DATOS_TIPO } from './tipos-proyecto'

type ConTipo = Pick<TarjetaProyecto, 'tipo' | 'hito' | 'framework'>

/**
 * «app», «juego», «espacio»…; null sin ficha o en una carpeta simple (sin `docs/estado.md`), que no es un proyecto
 * aunque su ficha tenga un tipo escrito.
 */
export const tipoDeTarjeta = (p: ConTipo): string | null =>
  p.tipo && (p.framework !== null || p.hito !== null) ? DATOS_TIPO[p.tipo].corto : null

/** «en desarrollo · app»; null sin ficha. */
export function textoEstado(p: ConTipo & Pick<TarjetaProyecto, 'estado'>): string | null {
  if (!p.estado) return null
  return [NOMBRE_ESTADO[p.estado].toLowerCase(), tipoDeTarjeta(p)].filter(Boolean).join(' · ')
}
