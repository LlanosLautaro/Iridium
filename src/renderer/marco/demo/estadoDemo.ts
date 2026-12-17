// La demo en la ventana (frente Demo, D-264): lo que dice el proceso principal (`demoEstado` y su evento) y si está
// abierto el cuadro del final. La máquina de pasos vive allá; acá solo se muestra. Al abrir Iridium con una demo a medio
// hacer, primero el cuadro «Dejaste la demo en el paso N» (retomar, DE-I2).
import { useEffect } from 'react'
import { create } from 'zustand'
import type { EstadoDemo } from '../../../compartido/demo'
import type { IdGuia } from '../../../compartido/guias'
import { usarEstado } from '../../estado'

/** La guía de una sección que se está mirando (T-216): cuál, en qué paso y sobre qué proyecto. */
export interface GuiaEnCurso {
  id: IdGuia
  /** 1 a n. */
  paso: number
  /** El proyecto sobre el que se mira; null en Biblioteca y Ajustes. */
  ruta: string | null
  /** Con la sección vacía, la guía es de un solo globo; null hasta que se sabe. */
  vacia: boolean | null
}

interface EstadoDemoVentana {
  demo: EstadoDemo | null
  /** El cuadro final (Terminar o Saltar la demo). */
  fin: boolean
  /** El cuadro de retomar: al abrir Iridium había una demo a medio hacer y todavía no se eligió Seguir o Salir. */
  retomar: boolean
  /** Ya se leyó la demo al abrir (retomar se decide una sola vez). */
  leida: boolean
  poner(e: EstadoDemo): void
  abrirFin(): void
  cerrarFin(): void
  seguir(): void
  /** La guía de una sección que se mira ahora; no se guarda: dura un minuto. */
  guia: GuiaEnCurso | null
  verGuia(id: IdGuia, ruta: string | null): void
  pasoGuia(paso: number): void
  guiaVacia(vacia: boolean): void
  salirGuia(): void
}

export const usarDemo = create<EstadoDemoVentana>((set) => ({
  demo: null,
  fin: false,
  retomar: false,
  leida: false,
  poner: (demo) => set((s) => (s.leida ? { demo } : { demo, leida: true, retomar: demo.enCurso !== null })),
  abrirFin: () => set({ fin: true }),
  cerrarFin: () => set({ fin: false }),
  seguir: () => set({ retomar: false }),
  guia: null,
  verGuia: (id, ruta) => set({ guia: { id, paso: 1, ruta, vacia: null } }),
  pasoGuia: (paso) => set((s) => (s.guia ? { guia: { ...s.guia, paso } } : {})),
  guiaVacia: (vacia) => set((s) => (s.guia ? { guia: { ...s.guia, vacia } } : {})),
  salirGuia: () => set({ guia: null }),
}))

/**
 * Lo lee al abrir y escucha cada cambio (una vez, en el marco). Lo relee cuando cambia el motor: el modelo recomendado
 * sale de los que hay, y al abrir todavía se está verificando la sesión.
 */
export function useEscucharDemo(): void {
  const poner = usarDemo((s) => s.poner)
  const motor = usarEstado((s) => s.motor)
  useEffect(() => window.iridium.alCambiarDemo(poner), [poner])
  // biome-ignore lint/correctness/useExhaustiveDependencies: se relee cuando cambia el motor.
  useEffect(() => {
    let vivo = true
    void window.iridium.demoEstado().then((e) => vivo && poner(e))
    return () => {
      vivo = false
    }
  }, [poner, motor])
}
