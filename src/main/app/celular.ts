// Lo que ve el celular (frente Android, D-255 › 3): las respuestas en su formato, armadas con lo mismo que usa la
// pantalla de la PC. Sin rutas: cada proyecto va con su identificador (`idDeProyecto`).
import type { ProyectoCelular, ProyectosCelular } from '../../compartido/celular'
import type { ListaProyectos, TarjetaProyecto } from '../../compartido/puente'
import { idDeProyecto } from '../core/celular'

/** Lo que dice la fila debajo del nombre, como la tarjeta (W-2): el frente y su paso, el hito o el Próximo paso. */
export function detalleDeTarjeta(t: TarjetaProyecto): string | null {
  const h = t.hito
  if (!h) return t.descripcion || null
  if (h.frente) return h.frente.paso ? `${h.frente.nombre} · ${h.frente.paso}` : h.frente.nombre
  if (h.numero !== null && h.nombre) return `${h.numero} — ${h.nombre}`
  return h.proximoPaso
}

export function proyectoCelular(t: TarjetaProyecto): ProyectoCelular {
  return {
    id: idDeProyecto(t.ruta),
    nombre: t.nombre,
    inicial: t.inicial,
    estado: t.estado,
    detalle: detalleDeTarjeta(t),
    preguntas: { sinResponder: t.preguntas.sinResponder, frenan: t.preguntas.frenan },
    archivado: t.archivado,
  }
}

/** La grilla de la PC para el celular, en el mismo orden; sin la carpeta de proyectos, vacía. */
export function proyectosCelular(lista: ListaProyectos): ProyectosCelular {
  return { proyectos: lista.tipo === 'lista' ? lista.proyectos.map(proyectoCelular) : [] }
}
