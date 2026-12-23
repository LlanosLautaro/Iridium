// Un espacio (frente Tipos de proyecto, T-278, D-395; `modulos/tipos/sin-hitos.md`): el proyecto sin hitos, que se
// trabaja por tareas sueltas. Lo que muestra en su lugar sale de `trabajo.md`: lo de ahora, lo que falta y lo hecho.
import type { TrabajoDelEspacio, TrabajoEspacio } from '../../compartido/puente'
import type { ItemTrabajo } from './trabajo'

const HECHO_EL = /^\s*[*_]*Hech[oa] el (\d{4}-\d{2}-\d{2})/gim

const numero = (codigo: string) => Number(codigo.slice(2))

/** El trabajo de un espacio, también el de sus frentes. Las ideas sin aprobar están en Ideas; lo pausado, en Docs. */
export function trabajoDelEspacio(items: readonly ItemTrabajo[]): TrabajoDelEspacio {
  const de = (i: ItemTrabajo): TrabajoEspacio => ({
    codigo: i.codigo,
    titulo: i.titulo,
    frente: i.frente,
    tamano: i.tamano,
    sola: i.sola,
    hechoEl: i.estado === 'hecho' ? ([...i.texto.matchAll(HECHO_EL)].at(-1)?.[1] ?? null) : null,
  })
  const con = (estado: ItemTrabajo['estado']) => items.filter((i) => i.estado === estado).map(de)
  return {
    ahora: con('en curso'),
    porHacer: con('pendiente'),
    // Los que no dicen el día, al final; a igual día, el número más alto primero.
    hecho: con('hecho').sort(
      (a, b) => (b.hechoEl ?? '').localeCompare(a.hechoEl ?? '') || numero(b.codigo) - numero(a.codigo),
    ),
  }
}
