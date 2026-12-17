// Los plugins de cada proyecto en la ventana (frente Plugins, PG-I1): la última lista que mandó el proceso principal,
// los avisos de lo que aparece (W-4) y el «Prender» que un aviso pide abrir en Ajustes. Lo usan la barra, la vista del
// proyecto, Ajustes › Este proyecto y los avisos.
import { useEffect, useState } from 'react'
import { create } from 'zustand'
import {
  type AvisoPlugin,
  type ConfirmarPlugin,
  PANEL_VACIO,
  type PanelPluginVista,
  type PluginVista,
} from '../../../compartido/plugins'
import type { SeccionProyecto } from '../../estado'
import { usarEstado, vistaDe } from '../../estado'

interface AvisoConId extends AvisoPlugin {
  id: number
}

interface EstadoPlugins {
  porRuta: Record<string, PluginVista[]>
  avisos: AvisoConId[]
  /** La fila de Ajustes que un aviso pidió abrir con su «Prender» a la vista. */
  abrirEnAjustes: { ruta: string; carpeta: string } | null
  /** Lo que piden los plugins con `$.confirmar` (D-268): se muestra el primero; los demás esperan. */
  confirmaciones: ConfirmarPlugin[]
  /** Cuántas veces el anfitrión cerró la vista propia de cada plugin (`<ruta>|<carpeta>`): cambia y se vuelve a montar. */
  montajes: Record<string, number>
  pedirConfirmar(c: ConfirmarPlugin): void
  responderConfirmar(id: number, si: boolean): void
  remontar(ruta: string, carpeta: string): void
  poner(ruta: string, lista: PluginVista[]): void
  avisar(a: AvisoPlugin): void
  quitarAviso(id: number): void
  pedirAjustes(p: { ruta: string; carpeta: string } | null): void
}

let siguiente = 1

export const usarPlugins = create<EstadoPlugins>((set) => ({
  porRuta: {},
  avisos: [],
  abrirEnAjustes: null,
  confirmaciones: [],
  montajes: {},
  pedirConfirmar: (c) => set((s) => ({ confirmaciones: [...s.confirmaciones, c] })),
  responderConfirmar: (id, si) => {
    window.iridium.responderConfirmarPlugin(id, si)
    set((s) => ({ confirmaciones: s.confirmaciones.filter((c) => c.id !== id) }))
  },
  remontar: (ruta, carpeta) =>
    set((s) => {
      const k = `${ruta}|${carpeta}`
      return { montajes: { ...s.montajes, [k]: (s.montajes[k] ?? 0) + 1 } }
    }),
  poner: (ruta, lista) => set((s) => ({ porRuta: { ...s.porRuta, [ruta]: lista } })),
  avisar: (a) =>
    set((s) => ({
      // Uno por plugin: el más nuevo reemplaza al de antes.
      avisos: [
        ...s.avisos.filter((x) => x.ruta !== a.ruta || x.carpeta !== a.carpeta),
        { ...a, id: siguiente++ },
      ],
    })),
  quitarAviso: (id) => set((s) => ({ avisos: s.avisos.filter((a) => a.id !== id) })),
  pedirAjustes: (p) => set({ abrirEnAjustes: p }),
}))

const SIN_PLUGINS: PluginVista[] = []

/** Relee los plugins de un proyecto y los deja en el almacén. */
export function leerPlugins(ruta: string): Promise<PluginVista[]> {
  return window.iridium.plugins(ruta).then(
    (l) => {
      usarPlugins.getState().poner(ruta, l)
      return l
    },
    () => SIN_PLUGINS,
  )
}

/** Los plugins de un proyecto, al día: se leen al entrar y cada vez que el proceso principal avisa un cambio. */
export function usePlugins(ruta: string | null): PluginVista[] {
  const lista = usarPlugins((s) => (ruta ? s.porRuta[ruta] : undefined))
  useEffect(() => {
    if (ruta) void leerPlugins(ruta)
  }, [ruta])
  return lista ?? SIN_PLUGINS
}

/** Los prendidos, que tienen su sección en la barra (`ux.md` › El panel: por nombre). */
export function prendidos(lista: readonly PluginVista[]): PluginVista[] {
  return lista
    .filter((p) => p.estado === 'prendido')
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es') || a.carpeta.localeCompare(b.carpeta))
}

/** La carpeta del plugin de una sección (`plugin:pruebas`), o null si es otra sección. */
export function carpetaDeSeccion(s: SeccionProyecto): string | null {
  return s.startsWith('plugin:') ? s.slice('plugin:'.length) : null
}

/** Escucha al proceso principal una sola vez (lo monta el marco): los cambios y los avisos. */
export function useEscucharPlugins(): void {
  useEffect(() => {
    const dejar = window.iridium.alCambiarPlugins((ruta) => void leerPlugins(ruta))
    const dejarAvisos = window.iridium.alAvisoPlugin((a) => usarPlugins.getState().avisar(a))
    // D-268: `$.confirmar`, `$.abrir` y la vista propia que el anfitrión cerró (se vuelve a montar).
    const dejarConfirmar = window.iridium.alConfirmarPlugin((c) => usarPlugins.getState().pedirConfirmar(c))
    const dejarAbrir = window.iridium.alAbrirArchivoPlugin(({ ruta, archivo }) =>
      usarEstado.getState().abrirArchivo(ruta, archivo),
    )
    const dejarVista = window.iridium.alCerrarVistaPlugin(({ ruta, carpeta }) =>
      usarPlugins.getState().remontar(ruta, carpeta),
    )
    return () => {
      dejar()
      dejarAvisos()
      dejarConfirmar()
      dejarAbrir()
      dejarVista()
    }
  }, [])
}

/**
 * El panel de un plugin con código (PG-I2): lo último que mostró al instante y lo nuevo cuando llega. Mientras está
 * montado, avisa que se ve (el plugin se despierta y se pone al día); al irse, que dejó de verse.
 */
export function usePanelPlugin(ruta: string, carpeta: string, conCodigo: boolean): PanelPluginVista {
  const [panel, setPanel] = useState<PanelPluginVista>(PANEL_VACIO)
  useEffect(() => {
    if (!conCodigo) return
    let vigente = true
    setPanel(PANEL_VACIO)
    const dejar = window.iridium.alCambiarPanelPlugin((c) => {
      if (c.ruta === ruta && c.carpeta === carpeta) setPanel(c.panel)
    })
    void window.iridium.panelPlugin(ruta, carpeta).then((p) => {
      if (vigente && p) setPanel((ya) => (ya === PANEL_VACIO ? p : ya))
    })
    window.iridium.panelPluginVisible(ruta, carpeta, true)
    return () => {
      vigente = false
      dejar()
      window.iridium.panelPluginVisible(ruta, carpeta, false)
    }
  }, [ruta, carpeta, conCodigo])
  // Montada no es a la vista: las secciones quedan montadas y escondidas al cambiar de una a otra (T-283).
  const aLaVista = usarEstado(
    (s) =>
      s.seccion === 'proyecto' &&
      s.proyectoAbierto === ruta &&
      vistaDe(s.vistas, ruta).seccion === `plugin:${carpeta}`,
  )
  useEffect(() => {
    if (!conCodigo || !aLaVista) return
    window.iridium.pluginALaVista(ruta, carpeta, true)
    return () => window.iridium.pluginALaVista(ruta, carpeta, false)
  }, [ruta, carpeta, conCodigo, aLaVista])
  return panel
}

/** Ver, desde un aviso:
 abre el proyecto y su panel (prendido) o Ajustes › Este proyecto con su fila (para prender). */
export function verPlugin(a: Pick<AvisoPlugin, 'ruta' | 'carpeta'>, prendido: boolean): void {
  const e = usarEstado.getState()
  e.abrirProyecto(a.ruta)
  if (prendido) {
    e.irASeccion(a.ruta, `plugin:${a.carpeta}`)
    return
  }
  usarPlugins.getState().pedirAjustes({ ruta: a.ruta, carpeta: a.carpeta })
  e.abrirAjustes('proyecto')
}
