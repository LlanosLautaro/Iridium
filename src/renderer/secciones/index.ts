// Las secciones de la barra de íconos (05-arquitectura.md › Puntos de extensión, B-11). Sumar una sección es
// agregar su carpeta y una línea acá; las demás no se tocan. La barra cambia según dónde se esté (D-041): en el
// inicio, Proyectos, Skills e Ideas (sin la Bandeja de todos, D-111); dentro de un proyecto, las suyas.
import type { ComponentType } from 'react'
import type { TarjetaProyecto } from '../../compartido/puente'
import type { SeccionProyecto } from '../estado'
import type { NombreIcono } from '../ui/Icono'
import { Biblioteca } from './biblioteca/Biblioteca'
import { Enlaces } from './enlaces/Enlaces'
import { Ideas } from './ideas/Ideas'
import { Proyectos } from './proyectos/Proyectos'
import { Skills } from './skills/Skills'
import { Tienda } from './tienda/Tienda'

export interface Seccion {
  id: 'proyectos' | 'skills' | 'ideas' | 'biblioteca' | 'tienda' | 'enlaces'
  nombre: string
  icono: NombreIcono
  /** Tecla con Ctrl (04-ux.md › Principios de interacción). */
  atajo: string
  Vista: ComponentType
  /** Solo si esta Iridium la tiene (la Tienda, sin catálogo, no aparece). */
  soloConTienda?: boolean
}

export const SECCIONES: readonly Seccion[] = [
  {
    id: 'proyectos',
    nombre: 'Proyectos',
    icono: 'proyectos',
    atajo: '1',
    Vista: Proyectos,
  },
  // Las skills de la PC y el chat de Skills (modulos/skills/, D-068).
  {
    id: 'skills',
    nombre: 'Skills',
    icono: 'skills',
    atajo: '2',
    Vista: Skills,
  },
  // Las ideas de la carpeta Ideas con el chat general al lado (modulos/inicio/, Q-113).
  {
    id: 'ideas',
    nombre: 'Ideas',
    icono: 'ideas',
    atajo: '3',
    Vista: Ideas,
  },
  // Lo que sabe Iridium, con el chat de Skills al lado (frente Biblioteca, D-236).
  {
    id: 'biblioteca',
    nombre: 'Biblioteca',
    icono: 'biblioteca',
    atajo: '4',
    Vista: Biblioteca,
  },
  // Las apps hechas con Iridium (T-182, `modulos/tienda/ux.md`); sin catálogo, no aparece.
  {
    id: 'tienda',
    nombre: 'Tienda',
    icono: 'tienda',
    atajo: '5',
    Vista: Tienda,
    soloConTienda: true,
  },
  // Los enlaces que juntás, para todos los proyectos (frente Enlaces, D-376, D-382): al final, con Ctrl+6.
  {
    id: 'enlaces',
    nombre: 'Enlaces',
    icono: 'enlace',
    atajo: '6',
    Vista: Enlaces,
  },
]

export interface SeccionDeProyecto {
  id: SeccionProyecto
  nombre: string
  icono: NombreIcono
  /**
   * W-3: arriba, lo que se sigue; abajo, separado por una línea, el proyecto por dentro. `pie`: al fondo de la barra,
   * encima de los Ajustes, lo que es de Iridium y no del proyecto.
   */
  grupo: 'sigue' | 'dentro' | 'pie'
  /** Si está solo en algunos proyectos: cuándo sale en la barra. */
  soloSi?: (p: TarjetaProyecto) => boolean
  /** Cómo se llama en un espacio, que no tiene hitos (D-395). */
  enEspacio?: string
}

/** El nombre de una sección en ese proyecto. */
export const nombreDeSeccion = (s: SeccionDeProyecto, p: TarjetaProyecto | null | undefined): string =>
  (p?.tipo === 'espacio' && s.enEspacio) || s.nombre

/** Una carpeta simple (D-095, W-3) no tiene `docs/estado.md`: no hay nada que seguir, ni Mapa ni preguntas. */
const sigue = (p: TarjetaProyecto) => p.framework !== null
/** La carpeta de una mascota propia (MS-W3) tiene solo su vista previa y sus archivos, como la carpeta Tema. */
const noEsMascota = (p: TarjetaProyecto) => !p.mascota

/**
 * Dentro de un proyecto (W-3, D-041; Ideas, D-128; Revisión, D-046; Skills, R-8; Diseño, DS-8; sin Trabajo, D-112), en dos grupos. Lo que se sigue y
 * Docs, solo si no es una carpeta simple; Skills, solo si el proyecto tiene alguna propia.
 */
export const SECCIONES_PROYECTO: readonly SeccionDeProyecto[] = [
  { id: 'mascota', nombre: 'Mascota', icono: 'mascota', grupo: 'dentro', soloSi: (p) => p.mascota === true },
  { id: 'pendientes', nombre: 'Bandeja de entrada', icono: 'pendientes', grupo: 'sigue', soloSi: sigue },
  { id: 'mapa', nombre: 'Frentes', enEspacio: 'Trabajo', icono: 'mapa', grupo: 'sigue', soloSi: sigue },
  // Las ideas y los enlaces para revisar (frente Ideas, D-128 a D-130): `T-n` de `trabajo.md` con `Idea:`.
  { id: 'ideas', nombre: 'Ideas', icono: 'ideas', grupo: 'sigue', soloSi: sigue },
  { id: 'revision', nombre: 'Revisión', icono: 'revision', grupo: 'sigue', soloSi: sigue },
  // Las maquetas de `docs/diseno/` (frente Diseño, DS-8): de mirar y decidir, como el Mapa y la Revisión.
  { id: 'diseno', nombre: 'Diseño', icono: 'diseno', grupo: 'sigue', soloSi: sigue },
  // Lo que pasó en el proyecto mientras no estabas (frente Novedades, NV-I3, D-309), debajo de Diseño (R-141). Está en
  // todos los proyectos, con o sin git.
  { id: 'novedades', nombre: 'Novedades', icono: 'novedades', grupo: 'sigue', soloSi: noEsMascota },
  { id: 'docs', nombre: 'Docs', icono: 'docs', grupo: 'dentro', soloSi: sigue },
  { id: 'archivos', nombre: 'Archivos', icono: 'archivos', grupo: 'dentro' },
  { id: 'git', nombre: 'Git', icono: 'git', grupo: 'dentro', soloSi: noEsMascota },
  { id: 'scripts', nombre: 'Scripts', icono: 'scripts', grupo: 'dentro', soloSi: noEsMascota },
  {
    id: 'skills',
    nombre: 'Skills del proyecto',
    icono: 'skills',
    grupo: 'dentro',
    soloSi: (p) => p.skills > 0,
  },
  // La Biblioteca, a mano desde cualquier proyecto (T-383, R-241): la misma del inicio, con el chat de este proyecto.
  { id: 'biblioteca', nombre: 'Biblioteca', icono: 'biblioteca', grupo: 'pie' },
]
