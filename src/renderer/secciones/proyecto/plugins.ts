// Los plugins de cada proyecto en la ventana (frente Plugins, PG-I1): la última lista que mandó el proceso principal,
// los avisos de lo que aparece (W-4) y el «Prender» que un aviso pide abrir en Ajustes. Lo usan la barra, la vista del
// proyecto, Ajustes › Este proyecto y los avisos.
import { type MouseEvent, useEffect, useState } from 'react'
import { create } from 'zustand'
import {
  type AvisoPlugin,
  type ConfirmarPlugin,
  PANEL_VACIO,
  type PanelPluginVista,
  type PluginVista,
  palabraDeEstado,
  type ResultadoVer,
  seccionDePlugin,
} from '../../../compartido/plugins'
import type { SeccionProyecto } from '../../estado'
import { tarjetaDe, usarEstado, vistaDe } from '../../estado'

interface AvisoConId extends AvisoPlugin {
  id: number
}

/** Lo que nombró la IA y se tocó, para el plugin que lo muestra (T-369). */
interface PedidoVer {
  que: string
  /** Cómo lo llamó la IA. */
  nombre: string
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
  /** Lo que cada plugin tiene que mostrar cuando su sección esté lista (`<ruta>|<carpeta>`, T-369). */
  porVer: Record<string, PedidoVer>
  /** Lo último que no pudo mostrar cada uno, para decirlo en su sección. */
  sinVer: Record<string, { nombre: string; motivo: 'no-sabe' | 'no-esta' }>
  pedirVer(clave: string, p: PedidoVer): void
  /** Saca el pedido para mandarlo; false si ya lo tomó otro. */
  tomarVer(clave: string, p: PedidoVer): boolean
  ponerSinVer(clave: string, s: { nombre: string; motivo: 'no-sabe' | 'no-esta' } | null): void
  pedirConfirmar(c: ConfirmarPlugin): void
  responderConfirmar(id: number, si: boolean): void
  remontar(ruta: string, carpeta: string): void
  poner(ruta: string, lista: PluginVista[]): void
  avisar(a: AvisoPlugin): void
  quitarAviso(id: number): void
  pedirAjustes(p: { ruta: string; carpeta: string } | null): void
}

let siguiente = 1

function sinClave<T>(r: Record<string, T>, clave: string): Record<string, T> {
  const { [clave]: _, ...resto } = r
  return resto
}

export const usarPlugins = create<EstadoPlugins>((set, get) => ({
  porRuta: {},
  avisos: [],
  abrirEnAjustes: null,
  confirmaciones: [],
  montajes: {},
  porVer: {},
  sinVer: {},
  pedirVer: (clave, p) =>
    set((s) => ({
      porVer: { ...s.porVer, [clave]: p },
      sinVer: sinClave(s.sinVer, clave),
      // Ya se puede abrir: el aviso de que no se podía sobra.
      avisos: s.avisos.filter(
        (a) => !((a.tipo === 'sin-abrir' || a.tipo === 'no-hay') && `${a.ruta}|${a.carpeta}` === clave),
      ),
    })),
  tomarVer: (clave, p) => {
    if (get().porVer[clave] !== p) return false
    set((s) => ({ porVer: sinClave(s.porVer, clave) }))
    return true
  },
  ponerSinVer: (clave, v) =>
    set((s) => ({ sinVer: v ? { ...s.sinVer, [clave]: v } : sinClave(s.sinVer, clave) })),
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

/**
 * Abre el plugin en lo que nombró la IA (T-369): su sección queda delante y, cuando está lista, lo recibe. Si no está o
 * no está prendido, lo dice un aviso y no se cambia de sección.
 */
export async function abrirEnPlugin(
  ruta: string,
  carpeta: string,
  que: string,
  nombre: string,
): Promise<void> {
  const { avisar, pedirVer } = usarPlugins.getState()
  const proyecto = tarjetaDe(usarEstado.getState().lista, ruta)?.nombre ?? ruta.split(/[\\/]/).pop() ?? ruta
  const p = carpeta ? (await leerPlugins(ruta)).find((x) => x.carpeta === carpeta) : undefined
  const base = { ruta, carpeta, descripcion: null, nuevo: [] }
  if (!p) {
    avisar({
      ...base,
      nombre: `No se puede abrir ${nombre}`,
      tipo: 'no-hay',
      texto: carpeta
        ? `${proyecto} no tiene un plugin «${carpeta}».`
        : 'La IA lo citó mal: no dice en qué plugin está. Pídele que lo cite de nuevo.',
    })
    return
  }
  if (p.estado !== 'prendido') {
    avisar({
      ...base,
      nombre: `No se puede abrir ${nombre}`,
      tipo: 'sin-abrir',
      texto: `Está en el plugin ${p.nombre}, que no está prendido (${palabraDeEstado(p)}).`,
    })
    return
  }
  pedirVer(`${ruta}|${carpeta}`, { que, nombre })
  const e = usarEstado.getState()
  if (e.seccion !== 'proyecto' || e.proyectoAbierto !== ruta) e.abrirProyecto(ruta)
  e.abrirSeccion(ruta, seccionDePlugin(carpeta))
}

/**
 * Un clic en lo que la IA nombró de un plugin (su enlace o su botón, en el HTML del chat, de una pregunta o de un
 * documento). true si era eso. En la conversación de un frente en paralelo, `ruta` es la de su copia: el plugin que se
 * abre es el del proyecto a la vista.
 */
export function tocarPlugin(e: MouseEvent, ruta: string): boolean {
  const t = (e.target as HTMLElement).closest<HTMLElement>('[data-plugin][data-que], a[data-plugin]')
  if (!t) return false
  e.preventDefault()
  const s = usarEstado.getState()
  const donde = (s.seccion === 'proyecto' ? s.proyectoAbierto : null) ?? ruta
  const { plugin = '', que = '', nombre } = t.dataset
  void abrirEnPlugin(donde, plugin, que, nombre ?? t.textContent ?? que)
  return true
}

/**
 * Le manda al plugin lo que tiene que mostrar, cuando su sección está lista (T-369). Va después de `usePanelPlugin`: el
 * `mostrar` sale primero. Lo que no pudo mostrar queda para decirlo en su sección.
 */
export function useVerEnPlugin(ruta: string, carpeta: string, listo: boolean): void {
  const clave = `${ruta}|${carpeta}`
  const pedido = usarPlugins((s) => s.porVer[clave])
  useEffect(() => {
    if (!pedido || !listo || !usarPlugins.getState().tomarVer(clave, pedido)) return
    void window.iridium
      .verEnPlugin(ruta, carpeta, pedido.que)
      .catch((): ResultadoVer => 'fallo')
      .then((r) => {
        // Si mientras tanto se tocó otra cosa, manda la nueva.
        if ((r === 'no-sabe' || r === 'no-esta') && !usarPlugins.getState().porVer[clave])
          usarPlugins.getState().ponerSinVer(clave, { nombre: pedido.nombre, motivo: r })
      })
  }, [pedido, listo, clave, ruta, carpeta])
}
