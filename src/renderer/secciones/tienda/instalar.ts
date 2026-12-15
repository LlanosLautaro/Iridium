// Instalar desde la Tienda, del lado de la ventana (T-182, D-312; `modulos/tienda/ux.md` › La ficha de una app): en qué
// va cada app que se está instalando, aunque cambies de sección y vuelvas (no se corta), y el aviso de cuando termina
// si no estás mirando su ficha (W-4). El trabajo lo hace el proceso principal; acá solo se escucha y se muestra.
import { create } from 'zustand'
import type { InstalandoTienda } from '../../../compartido/tienda'

export interface AvisoTienda {
  id: string
  nombre: string
  titulo: string
  detalle: string | null
  error: boolean
  /** Un aviso de Publicar o Sacar («Alfa está en la tienda»): sin Abrir. */
  sinAbrir?: boolean
}

interface EstadoInstalar {
  /** El último paso de cada app que se instaló o se está instalando en esta sesión. */
  porApp: Record<string, InstalandoTienda>
  /** El nombre de cada app que se mandó a instalar (para el aviso). */
  nombres: Record<string, string>
  /** La ficha que está a la vista (su aviso no hace falta). */
  mirando: string | null
  aviso: AvisoTienda | null
  ponerMirando(id: string | null): void
  quitarAviso(): void
  /** La lista se leyó de nuevo: lo terminado ya lo dice ella (así «Versión nueva» no queda tapada por «Instalada»). */
  olvidarTerminadas(): void
  recibir(e: InstalandoTienda): void
}

export const usarInstalar = create<EstadoInstalar>((set, get) => ({
  porApp: {},
  nombres: {},
  mirando: null,
  aviso: null,
  ponerMirando: (mirando) => set({ mirando }),
  quitarAviso: () => set({ aviso: null }),
  olvidarTerminadas: () =>
    set(({ porApp }) => ({
      porApp: Object.fromEntries(Object.entries(porApp).filter(([, e]) => e.estado !== 'instalada')),
    })),
  recibir: (e) => {
    const { porApp, nombres, mirando } = get()
    const fin = e.estado === 'instalada' || e.estado === 'error'
    const motivo = e.estado === 'error' ? e.motivo : null
    const nombre = nombres[e.id] ?? e.id
    set({
      porApp: { ...porApp, [e.id]: e },
      ...(fin && mirando !== e.id
        ? {
            aviso:
              e.estado === 'instalada'
                ? { id: e.id, nombre, titulo: `${nombre} quedó instalada`, detalle: null, error: false }
                : { id: e.id, nombre, titulo: `${nombre} no se instaló`, detalle: motivo, error: true },
          }
        : {}),
    })
  },
}))

let escuchando = false

/** Empieza a escuchar en qué va Instalar (una vez por ventana). */
export function escucharInstalar(): void {
  if (escuchando || !window.iridium?.alInstalarTienda) return
  escuchando = true
  window.iridium.alInstalarTienda((e) => usarInstalar.getState().recibir(e))
}

/** Instala una app (siempre por el clic de quien instala); si el pedido mismo falla, lo deja como error. */
export function instalarApp(id: string, nombre: string): void {
  escucharInstalar()
  const s = usarInstalar.getState()
  usarInstalar.setState({
    nombres: { ...s.nombres, [id]: nombre },
    porApp: { ...s.porApp, [id]: { id, estado: 'bajando', porcentaje: null } },
    aviso: s.aviso?.id === id ? null : s.aviso,
  })
  window.iridium.instalarTienda(id).catch((e: unknown) =>
    usarInstalar.getState().recibir({
      id,
      estado: 'error',
      motivo: `No se instaló: ${e instanceof Error ? e.message : String(e)}`,
    }),
  )
}
