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

/** Las secciones de un proyecto (T-274, `movil-proyecto`): abre en Pendientes (D-355). */
export type SeccionProyecto = 'pendientes' | 'chat' | 'ideas' | 'diseno'

/**
 * La barra de abajo dentro de un proyecto (T-274, maqueta `movil-proyecto`): reemplaza a la de siempre mientras el
 * proyecto está abierto. Pendientes lleva la cuenta de lo que frena, en naranja; Chat, el punto verde que late mientras
 * la IA trabaja, aunque estés en otra sección. La flecha de arriba vuelve a la lista y a la barra de siempre.
 */
export function AbajoProyecto({
  nombre,
  elegida,
  frenan,
  trabajando,
  alElegir,
}: {
  nombre: string
  elegida: SeccionProyecto
  frenan: number
  trabajando: boolean
  alElegir: (s: SeccionProyecto) => void
}) {
  const boton = (s: SeccionProyecto, texto: string, icono: 'trabajo' | 'comentar' | 'ideas' | 'diseno') => (
    <button
      type="button"
      className={elegida === s ? 'elegida' : undefined}
      aria-current={elegida === s ? 'page' : undefined}
      onClick={() => alElegir(s)}
    >
      <Icono nombre={icono} />
      {texto}
      {s === 'pendientes' && frenan > 0 && <span className="cuenta frena">{frenan}</span>}
      {s === 'chat' && trabajando && <span className="punto-vivo" role="img" aria-label="Trabajando" />}
    </button>
  )
  return (
    <nav className="abajo-cel de-proyecto" aria-label={`Secciones de ${nombre}`}>
      {boton('pendientes', 'Pendientes', 'trabajo')}
      {boton('chat', 'Chat', 'comentar')}
      {boton('ideas', 'Ideas', 'ideas')}
      {boton('diseno', 'Diseño', 'diseno')}
    </nav>
  )
}
