// La barra de abajo (`ux.md` › Pantallas): cuatro pestañas fijas a mano del pulgar, Proyectos, Bandeja (con la cuenta
// de lo que frena, en naranja), Ideas y Apps (las de tus proyectos, T-236; con la cuenta de las que se pueden actualizar). Lo que se abre desde una lista la tapa y vuelve con la flecha.
import { Icono } from '@iridium/src/renderer/ui/Icono'

export type Pestana = 'proyectos' | 'bandeja' | 'ideas' | 'apps'

export function Abajo({
  elegida,
  frenan,
  actualizables = 0,
  alElegir,
}: {
  elegida: Pestana
  /** Las preguntas que frenan, para la cuenta de la Bandeja. */
  frenan: number
  /** Las apps de tus proyectos con una versión nueva en la PC, para la cuenta de Apps. */
  actualizables?: number
  alElegir: (p: Pestana) => void
}) {
  const boton = (
    p: Pestana,
    nombre: string,
    icono: 'proyectos' | 'pendientes' | 'ideas' | 'tienda',
    cuenta?: number,
    clase = 'cuenta frena',
  ) => (
    <button
      type="button"
      className={elegida === p ? 'elegida' : undefined}
      aria-current={elegida === p ? 'page' : undefined}
      onClick={() => alElegir(p)}
    >
      <Icono nombre={icono} />
      {nombre}
      {cuenta ? <span className={clase}>{cuenta}</span> : null}
    </button>
  )
  return (
    <nav className="abajo-cel" aria-label="Secciones">
      {boton('proyectos', 'Proyectos', 'proyectos')}
      {boton('bandeja', 'Bandeja', 'pendientes', frenan)}
      {boton('ideas', 'Ideas', 'ideas')}
      {boton('apps', 'Apps', 'tienda', actualizables, 'cuenta')}
    </nav>
  )
}
