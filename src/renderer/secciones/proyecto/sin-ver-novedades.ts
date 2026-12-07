// Hasta dónde se miró Novedades en cada proyecto (frente Novedades, T-214): con el arranque (lo que muestra el cartel
// «Mientras no estabas»), da lo sin ver de cada proyecto y el punto de la barra.
import { create } from 'zustand'
import {
  claveDeRuta,
  type NovedadesDeProyecto,
  novedadesDeProyecto,
} from '../../../compartido/novedades-proyecto'
import { usarEstado } from '../../estado'

interface EstadoNovedadesProyecto {
  /** Hasta cuándo se vio cada proyecto (por `claveDeRuta`); null hasta leerlo. */
  vistos: Record<string, number> | null
  cargar(): Promise<void>
  /** Al abrir la sección: lo que pasó hasta `hasta` queda visto. */
  vistas(ruta: string, hasta: number): void
}

export const usarNovedadesProyecto = create<EstadoNovedadesProyecto>((set, get) => ({
  vistos: null,
  async cargar() {
    const vistos = await window.iridium.novedadesProyectos().catch(() => ({}))
    set({ vistos })
  },
  vistas(ruta, hasta) {
    const clave = claveDeRuta(ruta)
    const antes = get().vistos ?? {}
    if ((antes[clave] ?? Number.NEGATIVE_INFINITY) >= hasta) return
    set({ vistos: { ...antes, [clave]: hasta } })
    void window.iridium.novedadesProyectoVistas(ruta, hasta).catch(() => {})
  },
}))

/** Las novedades de un proyecto, al día con el arranque y con lo visto. */
export function useNovedadesDe(ruta: string | null): NovedadesDeProyecto {
  const arranque = usarEstado((s) => s.arranque)
  const vistos = usarNovedadesProyecto((s) => s.vistos)
  if (!ruta) return { renglones: [], sinVer: 0 }
  // Hasta leer lo visto, nada sale sin ver (no aparece un punto que enseguida se va).
  if (vistos === null) return novedadesDeProyecto(ruta, arranque, Number.POSITIVE_INFINITY)
  return novedadesDeProyecto(ruta, arranque, vistos[claveDeRuta(ruta)] ?? null)
}
