// La demo en la ventana (frente Demo, D-264): lo que dice el proceso principal (`demoEstado` y su evento) y si está
// abierto el cuadro del final. La máquina de pasos vive allá; acá solo se muestra.
import { useEffect } from 'react'
import { create } from 'zustand'
import type { EstadoDemo } from '../../../compartido/demo'
import { usarEstado } from '../../estado'

interface EstadoDemoVentana {
  demo: EstadoDemo | null
  /** El cuadro final (Terminar o Saltar la demo). */
  fin: boolean
  poner(e: EstadoDemo): void
  abrirFin(): void
  cerrarFin(): void
}

export const usarDemo = create<EstadoDemoVentana>((set) => ({
  demo: null,
  fin: false,
  poner: (demo) => set({ demo }),
  abrirFin: () => set({ fin: true }),
  cerrarFin: () => set({ fin: false }),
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
