// El foco en una ventana que tapa lo demás (un `aria-modal`): Tab no sale de ella y, al cerrarla, vuelve a donde estaba.
import { type RefObject, useEffect } from 'react'

const ENFOCABLES =
  'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]'

/** Las abiertas, en orden: con una sobre otra (el visor sobre Publicar), las teclas son de la última. */
const abiertas: RefObject<HTMLElement | null>[] = []

export const esLaVentanaDeArriba = (ventana: RefObject<HTMLElement | null>) => abiertas.at(-1) === ventana

/**
 * Llamarlo antes que el efecto que pone el foco adentro: recuerda quién lo tenía. Si nada de adentro lo tiene, el
 * próximo Tab entra a la ventana en vez de recorrer lo que está tapado.
 */
export function useFocoEnVentana(ventana: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const antes = document.activeElement instanceof HTMLElement ? document.activeElement : null
    abiertas.push(ventana)
    const tecla = (e: KeyboardEvent) => {
      const v = ventana.current
      if (e.key !== 'Tab' || !v || !esLaVentanaDeArriba(ventana)) return
      const todos = [...v.querySelectorAll<HTMLElement>(ENFOCABLES)].filter(
        (x) => x.tabIndex >= 0 && x.getClientRects().length > 0,
      )
      const actual = document.activeElement
      const borde = e.shiftKey ? todos[0] : todos.at(-1)
      if (todos.length > 0 && actual !== borde && actual !== v && v.contains(actual)) return
      e.preventDefault()
      ;(e.shiftKey ? todos.at(-1) : todos[0])?.focus()
    }
    window.addEventListener('keydown', tecla, true)
    return () => {
      window.removeEventListener('keydown', tecla, true)
      abiertas.splice(abiertas.lastIndexOf(ventana), 1)
      // Sin mover lo de abajo: una nota larga saltaría a su comienzo.
      if (antes?.isConnected) antes.focus({ preventScroll: true })
    }
  }, [ventana])
}
