// La barra de abajo (`ux.md` › Pantallas): tres pestañas fijas a mano del pulgar, Proyectos, Bandeja (con la cuenta de
// lo que frena, en naranja) e Ideas. Lo que se abre desde una lista la tapa y vuelve con la flecha.
import { Icono } from '@iridium/src/renderer/ui/Icono'

export type Pestana = 'proyectos' | 'bandeja' | 'ideas'

export function Abajo({
  elegida,
  frenan,
  alElegir,
}: {
  elegida: Pestana
  /** Las preguntas que frenan, para la cuenta de la Bandeja. */
  frenan: number
  alElegir: (p: Pestana) => void
}) {
  const boton = (
    p: Pestana,
    nombre: string,
    icono: 'proyectos' | 'pendientes' | 'ideas',
    cuenta?: number,
  ) => (
    <button
      type="button"
      className={elegida === p ? 'elegida' : undefined}
      aria-current={elegida === p ? 'page' : undefined}
      onClick={() => alElegir(p)}
    >
      <Icono nombre={icono} />
      {nombre}
      {cuenta ? <span className="cuenta frena">{cuenta}</span> : null}
    </button>
  )
  return (
    <nav className="abajo-cel" aria-label="Secciones">
      {boton('proyectos', 'Proyectos', 'proyectos')}
      {boton('bandeja', 'Bandeja', 'pendientes', frenan)}
      {boton('ideas', 'Ideas', 'ideas')}
    </nav>
  )
}
