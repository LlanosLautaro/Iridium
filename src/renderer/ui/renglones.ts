// Cuántos renglones ocupa un texto en la pantalla (T-401, PR-I10): de eso depende si el contexto de una pregunta va a la
// vista, en la Bandeja y en el celular. Se vuelve a medir si cambia de ancho.
import { type RefObject, useLayoutEffect, useRef } from 'react'

/** Hasta cuántos renglones del contexto se ven en una decisión sin abrir nada. */
export const RENGLONES_DECISION = 3
/** Hasta cuántos se ven de las instrucciones; los demás, con «Mostrar todo» (el mismo número está en `.instrucciones-pz.cerrado`). */
export const RENGLONES_INSTRUCCIONES = 8

export function useRenglones(
  ref: RefObject<HTMLElement | null>,
  texto: string,
  alMedir: (renglones: number) => void,
): void {
  const avisar = useRef(alMedir)
  avisar.current = alMedir
  // biome-ignore lint/correctness/useExhaustiveDependencies: con otro texto se mide de nuevo.
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const medir = () => {
      // Plegada la sección, no mide nada: vale lo de antes.
      if (el.clientWidth === 0) return
      avisar.current(Math.ceil(el.scrollHeight / Number.parseFloat(getComputedStyle(el).lineHeight) - 0.25))
    }
    medir()
    const o = new ResizeObserver(medir)
    o.observe(el)
    return () => o.disconnect()
  }, [ref, texto])
}
