// Cuánto hay sin ver en las novedades de cada proyecto (frente Novedades, NV-I2): el punto de la barra. Se cuenta al
// cambiar el último commit del proyecto abierto y cuando el avance solo anota los suyos; null = sin git o sin commits
// (la sección no está en la barra).
import { create } from 'zustand'

interface EstadoNovedadesProyecto {
  /** Lo sin ver de cada proyecto; sin la clave, todavía no se contó. */
  porRuta: Record<string, number | null>
  contar(ruta: string): Promise<void>
  /** Al abrir la sección: el punto se va (lo de ahora queda visto). */
  vistas(ruta: string): void
}

export const usarNovedadesProyecto = create<EstadoNovedadesProyecto>((set) => ({
  porRuta: {},
  async contar(ruta) {
    const n = await window.iridium.novedadesProyecto(ruta).catch(() => null)
    set((s) => ({ porRuta: { ...s.porRuta, [ruta]: n ? n.sinVer : null } }))
  },
  vistas(ruta) {
    set((s) => ({ porRuta: { ...s.porRuta, [ruta]: s.porRuta[ruta] === null ? null : 0 } }))
    void window.iridium.novedadesProyectoVistas(ruta).catch(() => {})
  },
}))
