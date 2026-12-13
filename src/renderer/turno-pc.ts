// Una IA por vez usa la PC (T-166, D-279): quién la tiene y quiénes esperan, como lo manda el proceso principal. Lo
// usan la conversación que espera («Esperando la PC: la tiene Alfa») y Ajustes › Capacidades.
import { useEffect } from 'react'
import { create } from 'zustand'
import { type EstadoTurnoPc, nombrePc, type QuienPc, TURNO_PC_LIBRE } from '../compartido/turno-pc'
import { tarjetaDe, usarEstado } from './estado'

export const usarTurnoPc = create<{ estado: EstadoTurnoPc }>(() => ({ estado: TURNO_PC_LIBRE }))

let escuchando = false

/** Lo pide una vez y escucha los cambios mientras la ventana esté abierta. */
export function useTurnoPc(): EstadoTurnoPc {
  useEffect(() => {
    if (escuchando) return
    escuchando = true
    window.iridium.alCambiarTurnoPc((estado) => usarTurnoPc.setState({ estado }))
    void window.iridium
      .turnoPc()
      .then((estado) => usarTurnoPc.setState({ estado }))
      .catch(() => {})
  }, [])
  return usarTurnoPc((s) => s.estado)
}

/** El nombre del proyecto como lo muestra Iridium; null si no está en la lista. */
export function nombreDeRuta(ruta: string): string | null {
  return tarjetaDe(usarEstado.getState().lista, ruta)?.nombre ?? null
}

/** «Alfa» o «Alfa · paridad», con el nombre de la lista. */
export function nombreQuienPc(q: QuienPc): string {
  return nombrePc(q, nombreDeRuta)
}
