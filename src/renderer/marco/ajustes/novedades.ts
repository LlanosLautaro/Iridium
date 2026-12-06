// Las novedades de Iridium en la ventana (frente Novedades, NV-I1): se piden al arrancar; si hay algo sin ver, el punto
// del acento va en el ⚙ y en la pestaña Acerca de (en lugar del aviso flotante de antes, D-192). Al salir de Acerca de
// queda visto: mientras estás ahí sigue resaltado y la próxima vez ya no (D-251).
import { create } from 'zustand'
import type { Changelog } from '../../../compartido/novedades'

interface EstadoNovedades {
  changelog: Changelog | null
  cargar(): Promise<void>
  /** Al salir de Acerca de: el punto se va y la próxima vez nada sale resaltado. */
  vistas(): void
}

export const usarNovedades = create<EstadoNovedades>((set, get) => ({
  changelog: null,
  async cargar() {
    const changelog = await window.iridium.novedades().catch(() => null)
    set({ changelog })
  },
  vistas() {
    const c = get().changelog
    if (!c || c.sinVer === 0) return
    const sinResaltar = (g: Changelog['versiones'][number]) => ({
      ...g,
      cambios: g.cambios.map((x) => ({ ...x, sinVer: false })),
    })
    set({
      changelog: {
        versiones: c.versiones.map(sinResaltar),
        anteriores: c.anteriores.map(sinResaltar),
        sinVer: 0,
      },
    })
    void window.iridium.novedadesVistas().catch(() => {})
  },
}))

/** Si hay novedades sin ver: el punto del ⚙ y de la pestaña. */
export const useHayNovedades = () => usarNovedades((s) => (s.changelog?.sinVer ?? 0) > 0)
