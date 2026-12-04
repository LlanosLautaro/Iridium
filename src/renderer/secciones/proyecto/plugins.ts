// Los plugins de cada proyecto en la ventana (frente Plugins, PG-I1): la última lista que mandó el proceso principal,
// los avisos de lo que aparece (W-4) y el «Prender» que un aviso pide abrir en Ajustes. Lo usan la barra, la vista del
// proyecto, Ajustes › Este proyecto y los avisos.
import { useEffect } from 'react'
import { create } from 'zustand'
import type { AvisoPlugin, PluginVista } from '../../../compartido/plugins'
import type { SeccionProyecto } from '../../estado'
import { usarEstado } from '../../estado'

interface AvisoConId extends AvisoPlugin {
  id: number
}

interface EstadoPlugins {
  porRuta: Record<string, PluginVista[]>
  avisos: AvisoConId[]
  /** La fila de Ajustes que un aviso pidió abrir con su «Prender» a la vista. */
  abrirEnAjustes: { ruta: string; carpeta: string } | null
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
    return () => {
      dejar()
      dejarAvisos()
    }
  }, [])
}

/** Ver, desde un aviso: abre el proyecto y su panel (prendido) o Ajustes › Este proyecto con su fila (para prender). */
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
