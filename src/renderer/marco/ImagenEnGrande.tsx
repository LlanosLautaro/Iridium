// Las imágenes de un documento se abren en grande (R-220): en Docs, el chat, la Bandeja y donde se lea el HTML de un
// documento, un clic (o Enter) sobre una imagen la muestra en el visor de los adjuntos. Se escucha en toda la ventana
// porque ese HTML llega armado, sin piezas de React adentro.
import { useEffect, useState } from 'react'
import { type EnVisor, Visor } from '../secciones/proyecto/Adjuntos'

/** La imagen de un documento que se tocó, o null; la que está dentro de un enlace sigue siendo el enlace. */
function imagenTocada(e: Event): HTMLImageElement | null {
  const t = e.target
  return t instanceof HTMLImageElement && t.matches('img[data-ruta]') && !t.closest('a') ? t : null
}

export function ImagenEnGrande() {
  const [que, setQue] = useState<EnVisor | null>(null)
  useEffect(() => {
    const abrir = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== 'Enter' && e.key !== ' ') return
      const img = imagenTocada(e)
      if (!img) return
      // Lo que la rodea (una casilla de la Bandeja, una fila que se pliega) no se entera.
      e.preventDefault()
      e.stopPropagation()
      img.focus({ preventScroll: true })
      const archivo = (img.dataset.ruta ?? '').split(/[\\/]/).at(-1) ?? ''
      setQue({ tipo: 'foto-leida', src: img.src, nombre: img.alt || archivo || 'Imagen' })
    }
    document.addEventListener('click', abrir, true)
    document.addEventListener('keydown', abrir, true)
    return () => {
      document.removeEventListener('click', abrir, true)
      document.removeEventListener('keydown', abrir, true)
    }
  }, [])
  return que && <Visor que={que} cerrar={() => setQue(null)} />
}
