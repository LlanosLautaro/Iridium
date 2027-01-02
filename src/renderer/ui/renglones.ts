// Cuántos renglones ocupa un texto en la pantalla (T-401, PR-I10): de eso depende si el contexto de una pregunta va a la
// vista, en la Bandeja y en el celular. Se vuelve a medir si cambia de ancho.
import { type RefObject, useLayoutEffect, useRef } from 'react'

/** Hasta cuántos renglones del contexto se ven en una decisión sin abrir nada. */
export const RENGLONES_DECISION = 3
/** Hasta cuántos se ven de las instrucciones; los demás, con «Mostrar todo» (el alto lo pone `useRenglones`, para `.instrucciones-pz.cerrado`). */
export const RENGLONES_INSTRUCCIONES = 8

/** El borde de abajo de cada renglón, desde arriba del texto: sin el aire entre párrafos y pasos, que no es un renglón. */
function renglonesDe(el: HTMLElement): { arriba: number; abajo: number }[] {
  const cajas: DOMRect[] = []
  const textos = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const tramo = document.createRange()
  while (textos.nextNode()) {
    tramo.selectNodeContents(textos.currentNode)
    cajas.push(...[...tramo.getClientRects()].filter((c) => c.width > 0 && c.height > 0))
  }
  const techo = el.getBoundingClientRect().top
  const r: { arriba: number; abajo: number }[] = []
  for (const c of cajas.sort((a, b) => a.top - b.top)) {
    const ultimo = r.at(-1)
    // Un código en medio del renglón es más bajo que el texto: es el mismo si se pisan.
    if (ultimo && (c.top + c.bottom) / 2 - techo < ultimo.abajo)
      ultimo.abajo = Math.max(ultimo.abajo, c.bottom - techo)
    else r.push({ arriba: c.top - techo, abajo: c.bottom - techo })
  }
  return r
}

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
      const renglones = renglonesDe(el)
      // El corte va entre dos renglones, no en medio de uno.
      const ultimo = renglones[RENGLONES_INSTRUCCIONES - 1]
      const sigue = renglones[RENGLONES_INSTRUCCIONES]
      if (ultimo && sigue) el.style.setProperty('--alto-recorte', `${(ultimo.abajo + sigue.arriba) / 2}px`)
      avisar.current(renglones.length)
    }
    medir()
    const o = new ResizeObserver(medir)
    o.observe(el)
    return () => o.disconnect()
  }, [ref, texto])
}
