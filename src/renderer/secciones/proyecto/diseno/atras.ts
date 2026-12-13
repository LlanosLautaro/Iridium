import { useEffect } from 'react'

/**
 * Con una maqueta agrandada o las versiones lado a lado, el botón «atrás» del mouse y Alt+← vuelven al lienzo de Diseño
 * (R-189), no a la sección anterior: se escuchan antes que los de la vista del proyecto (F-4) y no les llegan.
 * Adentro de la maqueta grande el clic no llega acá: lo avisa la maqueta, como Esc.
 */
export function useAtrasAlLienzo(volver: () => void, quieto: boolean): void {
  useEffect(() => {
    if (quieto) return
    const alMouse = (e: MouseEvent) => {
      if (e.button !== 3) return
      e.preventDefault()
      e.stopImmediatePropagation()
      if (e.type === 'mouseup') volver()
    }
    const alTeclado = (e: KeyboardEvent) => {
      if (!(e.altKey && e.key === 'ArrowLeft')) return
      e.preventDefault()
      e.stopImmediatePropagation()
      volver()
    }
    document.addEventListener('mousedown', alMouse, true)
    document.addEventListener('mouseup', alMouse, true)
    document.addEventListener('keydown', alTeclado, true)
    return () => {
      document.removeEventListener('mousedown', alMouse, true)
      document.removeEventListener('mouseup', alMouse, true)
      document.removeEventListener('keydown', alTeclado, true)
    }
  }, [volver, quieto])
}
