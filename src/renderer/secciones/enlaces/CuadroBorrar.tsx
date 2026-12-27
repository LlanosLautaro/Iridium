// «¿Borrar este enlace del todo?» en el cuadro del centro (EN-5, EN-8): el mismo desde la ficha de Enlaces y desde «Para
// revisar» de Ideas. El foco empieza en No, Esc cancela y, si el enlace está en varios proyectos, lo dice antes.
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { type Enlace, tituloDe } from '../../../compartido/enlaces'
import { useFocoEnVentana } from '../../ui/focoEnVentana'

const enLista = new Intl.ListFormat('es', { type: 'conjunction' })

export function CuadroBorrar({
  e,
  cerrar,
  listo,
  alFallo,
}: {
  e: Enlace
  cerrar: () => void
  listo: () => void
  alFallo: (mensaje: string) => void
}) {
  const no = useRef<HTMLButtonElement>(null)
  const cuadro = useRef<HTMLDivElement>(null)
  // Uno por carpeta: el mismo proyecto puede estar dos veces, con otro detalle.
  const proyectos = [...new Map(e.proyectos.map((p) => [p.carpeta, p.nombre])).values()]
  useFocoEnVentana(cuadro)
  useEffect(() => no.current?.focus(), [])
  useEffect(() => {
    const tecla = (x: globalThis.KeyboardEvent) => {
      if (x.key !== 'Escape') return
      x.preventDefault()
      x.stopPropagation()
      cerrar()
    }
    window.addEventListener('keydown', tecla, true)
    return () => window.removeEventListener('keydown', tecla, true)
  }, [cerrar])
  const borrar = async () => {
    try {
      await window.iridium.borrarEnlace(e.id)
    } catch (x) {
      alFallo(
        x instanceof Error
          ? x.message.replace(/^Error invoking remote method '[^']+': (Error: )?/, '')
          : String(x),
      )
      return
    }
    listo()
  }
  return createPortal(
    <div className="velo capa-cuadro">
      <div
        ref={cuadro}
        className="cuadro"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="borrar-enlace-t"
        aria-describedby="borrar-enlace-d borrar-enlace-varios"
      >
        <h2 id="borrar-enlace-t">¿Borrar este enlace del todo?</h2>
        <p id="borrar-enlace-d">
          <strong>{tituloDe(e)}</strong> no va a reconocerse si vuelve.
        </p>
        {proyectos.length > 1 && (
          <p id="borrar-enlace-varios">
            Está en {proyectos.length} proyectos ({enLista.format(proyectos)}): se borra para todos.
          </p>
        )}
        <div className="pie">
          <button ref={no} type="button" className="boton sin-fondo" onClick={cerrar}>
            No
          </button>
          <button type="button" className="boton peligroso" onClick={() => void borrar()}>
            Sí, borrar
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
