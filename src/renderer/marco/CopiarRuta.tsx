// El clic derecho sobre un archivo que se nombra copia su ruta entera (R-225), para pegarla en otro proyecto. Vale en la
// Bandeja, el chat, Docs, Scripts y Archivos. Se escucha en toda la ventana porque los enlaces de un documento llegan
// armados, sin piezas de React adentro: `data-doc` y `data-archivo` son los suyos; `data-copiar`, lo que marca una
// sección. La carpeta sale del `data-carpeta` que los rodea: sin él, no hay menú.
import { useCallback, useEffect, useState } from 'react'
import { rutaEntera } from '../secciones/proyecto/enlaces'
import { Icono } from '../ui/Icono'
import { MenuContextual, type Punto, puntoDelMenu } from '../ui/MenuContextual'

const ARCHIVO = 'a[data-doc], a[data-archivo], [data-copiar]'
/** Cuánto queda a la vista «Ruta copiada» antes de cerrarse. */
const SE_VE = 900

/** El archivo sobre el que se tocó, con su ruta entera; null si no es uno. */
function archivoTocado(e: Event): { el: HTMLElement; ruta: string } | null {
  const el = e.target instanceof Element ? e.target.closest<HTMLElement>(ARCHIVO) : null
  const carpeta = el?.closest<HTMLElement>('[data-carpeta]')?.dataset.carpeta
  const archivo = el?.dataset.copiar ?? el?.dataset.doc ?? el?.dataset.archivo
  return el && carpeta && archivo ? { el, ruta: rutaEntera(carpeta, archivo) } : null
}

export function CopiarRuta() {
  const [menu, setMenu] = useState<{ en: Punto; ruta: string } | null>(null)
  const [copia, setCopia] = useState<'nada' | 'hecha' | 'fallo'>('nada')
  const cerrar = useCallback(() => setMenu(null), [])
  useEffect(() => {
    const abrir = (e: MouseEvent) => {
      const a = archivoTocado(e)
      if (!a) return
      e.preventDefault()
      e.stopPropagation()
      setCopia('nada')
      setMenu({
        en: puntoDelMenu({ clientX: e.clientX, clientY: e.clientY, currentTarget: a.el }),
        ruta: a.ruta,
      })
    }
    document.addEventListener('contextmenu', abrir, true)
    return () => document.removeEventListener('contextmenu', abrir, true)
  }, [])
  useEffect(() => {
    if (copia !== 'hecha' || !menu) return
    const t = setTimeout(cerrar, SE_VE)
    return () => clearTimeout(t)
  }, [copia, menu, cerrar])
  if (!menu) return null
  const copiar = () =>
    void navigator.clipboard.writeText(menu.ruta).then(
      () => setCopia('hecha'),
      () => setCopia('fallo'),
    )
  return (
    <MenuContextual en={menu.en} etiqueta="Acciones del archivo" cerrar={cerrar}>
      <button type="button" role="menuitem" title={menu.ruta} onClick={copiar}>
        <Icono nombre={copia === 'hecha' ? 'check' : 'copiar'} />
        <span aria-live="polite">
          {copia === 'hecha'
            ? 'Ruta copiada'
            : copia === 'fallo'
              ? 'No se pudo copiar. Reintentar'
              : 'Copiar la ruta'}
        </span>
      </button>
    </MenuContextual>
  )
}
