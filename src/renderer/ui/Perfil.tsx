// La imagen de perfil de la IA (T-72, D-223): la que se eligió en Ajustes › IA o, sin imagen, su inicial sobre su
// color. El color, el elegido o el naranja de Claude (el token --ia-claude).
import type { CSSProperties } from 'react'
import { usarEstado } from '../estado'

export function Perfil({ nombre, grande = false }: { nombre: string; grande?: boolean }) {
  const imagen = usarEstado((s) => s.preferencias.imagenIa)
  const color = usarEstado((s) => s.preferencias.colorIa)
  const estilo = color ? ({ '--color-perfil': color } as CSSProperties) : undefined
  const clase = `perfil${imagen ? ' con-imagen' : ''}${grande ? ' grande' : ''}`
  return (
    <span className={clase} style={estilo} aria-hidden="true">
      {imagen ? <img src={imagen} alt="" /> : (nombre.trim()[0] ?? 'I').toUpperCase()}
    </span>
  )
}
