// Las imágenes de un documento se abren en grande (R-220): en Docs, el chat, la Bandeja y donde se lea el HTML de un
// documento, un clic (o Enter) sobre una imagen la muestra en el visor de los adjuntos. Se escucha en toda la ventana
// porque ese HTML llega armado, sin piezas de React adentro. Una maqueta que nombra la IA en el chat (T-322) se abre
// viva, como las que cita una pregunta; la que no se pudo dibujar se saca, y queda su ruta en el texto.
import { useEffect, useState } from 'react'
import { usarEstado } from '../estado'
import { MaquetaGrande } from '../secciones/pendientes/Citado'
import { type EnVisor, Visor } from '../secciones/proyecto/Adjuntos'

/** La imagen que se tocó, o null; la que está dentro de un enlace sigue siendo el enlace. */
function imagenTocada(e: Event): HTMLImageElement | null {
  const t = e.target
  return t instanceof HTMLImageElement && t.matches('img[data-ruta], img[data-agranda]') && !t.closest('a')
    ? t
    : null
}

interface Maqueta {
  base: string
  archivo: string
  nombre: string
  /** La conversación donde se tocó: su carpeta. */
  carpeta: string | null
  volver: HTMLImageElement
}

/** `maqueta://<id>/pantallas/x.html` → su base y su archivo. */
function maquetaDe(img: HTMLImageElement): Maqueta | null {
  const m = /^(maqueta:\/\/[^/]+\/)(.+)$/.exec(img.dataset.maqueta ?? '')
  if (!m?.[1] || !m[2]) return null
  const archivo = decodeURIComponent(m[2])
  return {
    base: m[1],
    archivo,
    nombre: archivo.split('/').at(-1) ?? archivo,
    carpeta: img.closest<HTMLElement>('[data-carpeta]')?.dataset.carpeta ?? null,
    volver: img,
  }
}

export function ImagenEnGrande() {
  const [que, setQue] = useState<EnVisor | null>(null)
  const [maqueta, setMaqueta] = useState<Maqueta | null>(null)
  const proyecto = usarEstado((s) => (s.seccion === 'proyecto' ? s.proyectoAbierto : null))
  const abrirMaqueta = usarEstado((s) => s.abrirMaqueta)
  useEffect(() => {
    const abrir = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== 'Enter' && e.key !== ' ') return
      const img = imagenTocada(e)
      if (!img) return
      // Lo que la rodea (una casilla de la Bandeja, una fila que se pliega) no se entera.
      e.preventDefault()
      e.stopPropagation()
      img.focus({ preventScroll: true })
      const viva = maquetaDe(img)
      if (viva) return setMaqueta(viva)
      const archivo = (img.dataset.ruta ?? '').split(/[\\/]/).at(-1) ?? ''
      setQue({ tipo: 'foto-leida', src: img.src, nombre: img.alt || archivo || 'Imagen' })
    }
    const fallo = (e: Event) => {
      const t = e.target
      if (t instanceof HTMLImageElement && t.matches('.mirar-chat img')) t.hidden = true
    }
    document.addEventListener('click', abrir, true)
    document.addEventListener('keydown', abrir, true)
    document.addEventListener('error', fallo, true)
    return () => {
      document.removeEventListener('click', abrir, true)
      document.removeEventListener('keydown', abrir, true)
      document.removeEventListener('error', fallo, true)
    }
  }, [])
  const suya = maqueta !== null && proyecto !== null && maqueta.carpeta === proyecto
  return (
    <>
      {que && <Visor que={que} cerrar={() => setQue(null)} />}
      {maqueta && (
        <MaquetaGrande
          base={maqueta.base}
          maquetas={[{ archivo: maqueta.archivo, nombre: maqueta.nombre, falta: false }]}
          inicial={0}
          cerrar={() => {
            setMaqueta(null)
            maqueta.volver.focus({ preventScroll: true })
          }}
          abrirEnDiseno={
            suya
              ? (archivo) => {
                  setMaqueta(null)
                  abrirMaqueta(proyecto, archivo)
                }
              : null
          }
        />
      )}
    </>
  )
}
