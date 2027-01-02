// Las imágenes de un documento se abren en grande (R-220): en Docs, el chat, la Bandeja y donde se lea el HTML de un
// documento, un clic (o Enter) sobre una imagen la muestra en el visor, y con él se pasa a las demás del mismo texto o
// de la misma tira. Se escucha en toda la ventana porque ese HTML llega armado, sin piezas de React adentro. Una maqueta
// que nombra la IA en el chat (T-322) se abre viva, como las que cita una pregunta; la que no se pudo dibujar se saca,
// y queda su ruta en el texto.
import { useEffect } from 'react'
import { usarEstado } from '../estado'
import { urlDeMaqueta } from '../ui/MaquetaViva'
import { type EnVisor, useVisor } from '../ui/Visor'

/** Las que se abren: las de un documento y las que la app marca con `SE_AGRANDA`. */
const SE_ABREN = 'img[data-ruta], img[data-agranda]'

/** La imagen que se tocó, o null; la que está dentro de un enlace sigue siendo el enlace. */
function imagenTocada(e: Event): HTMLImageElement | null {
  const t = e.target
  return t instanceof HTMLImageElement && t.matches(SE_ABREN) && !t.closest('a') ? t : null
}

/** Las que se miran juntas: las del mismo texto o, si no está en uno, las de su fila; la que no se ve, no. */
function juntas(img: HTMLImageElement): HTMLImageElement[] {
  const grupo =
    img.closest('.texto-doc') ?? img.closest('.suyo, .mirar-chat, .imagenes-q, .idp-pegadas, .tira-capturas')
  const todas = [...(grupo?.querySelectorAll<HTMLImageElement>(SE_ABREN) ?? [])]
  return todas.includes(img)
    ? todas.filter((x) => x === img || (!x.closest('a') && !x.hidden && !(x.complete && !x.naturalWidth)))
    : [img]
}

/** Lo que muestra el visor de una imagen: ella o, si es de una maqueta (`maqueta://<id>/pantallas/x.html`), la maqueta. */
function enVisor(img: HTMLImageElement): EnVisor {
  const m = /^(maqueta:\/\/[^/]+\/)(.+)$/.exec(img.dataset.maqueta ?? '')
  if (!m?.[1] || !m[2]) {
    const archivo = (img.dataset.ruta ?? '').split(/[\\/]/).at(-1)
    return { tipo: 'foto', nombre: img.alt || archivo || 'Imagen', src: img.src }
  }
  const archivo = decodeURIComponent(m[2])
  // La de la copia de un frente no es del proyecto abierto, y Diseño no la tiene (T-322).
  const { seccion, proyectoAbierto, abrirMaqueta } = usarEstado.getState()
  const carpeta = img.closest<HTMLElement>('[data-carpeta]')?.dataset.carpeta
  const suya = seccion === 'proyecto' && proyectoAbierto !== null && carpeta === proyectoAbierto
  return {
    tipo: 'maqueta',
    nombre: archivo.split('/').at(-1) ?? archivo,
    url: urlDeMaqueta(m[1], archivo),
    ...(suya && { abrirEnDiseno: () => abrirMaqueta(proyectoAbierto, archivo) }),
  }
}

export function ImagenEnGrande() {
  const [visor, ver] = useVisor()
  useEffect(() => {
    const abrir = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== 'Enter' && e.key !== ' ') return
      const img = imagenTocada(e)
      if (!img) return
      // Lo que la rodea (una casilla de la Bandeja, una fila que se pliega) no se entera.
      e.preventDefault()
      e.stopPropagation()
      img.focus({ preventScroll: true })
      const todas = juntas(img)
      ver(todas.map(enVisor), todas.indexOf(img), (ultima) => todas[ultima]?.focus())
    }
    const fallo = (e: Event) => {
      const t = e.target
      if (t instanceof HTMLImageElement && t.matches('.texto-doc .mirar-chat img')) t.hidden = true
    }
    document.addEventListener('click', abrir, true)
    document.addEventListener('keydown', abrir, true)
    document.addEventListener('error', fallo, true)
    return () => {
      document.removeEventListener('click', abrir, true)
      document.removeEventListener('keydown', abrir, true)
      document.removeEventListener('error', fallo, true)
    }
  }, [ver])
  return visor
}
