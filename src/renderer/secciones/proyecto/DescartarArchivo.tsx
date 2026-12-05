// Descartar los cambios de un archivo (T-172), como VS Code, con confirmación: vuelve ese archivo a como está en el
// último commit (un archivo nuevo se quita) sin tocar los demás. Lo de antes queda guardado aparte. Como Quedarme con
// lo de la nube, el foco empieza en Cancelar: Enter no descarta nada.
import { useEffect, useRef, useState } from 'react'
import type { ArchivoGit, ResultadoGit } from '../../../compartido/puente'
import { Icono } from '../../ui/Icono'

export function DescartarArchivo({
  ruta,
  archivo,
  cerrar,
  listo,
}: {
  ruta: string
  archivo: ArchivoGit
  cerrar: () => void
  listo: (r: ResultadoGit) => void
}) {
  const [error, setError] = useState<string | null>(null)
  const [haciendo, setHaciendo] = useState(false)
  const cancelar = useRef<HTMLButtonElement>(null)

  useEffect(() => cancelar.current?.focus(), [])
  useEffect(() => {
    const alTeclado = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !haciendo) {
        e.preventDefault()
        cerrar()
      }
    }
    window.addEventListener('keydown', alTeclado)
    return () => window.removeEventListener('keydown', alTeclado)
  }, [cerrar, haciendo])

  const hacer = async () => {
    setHaciendo(true)
    setError(null)
    try {
      const r = await window.iridium.descartarArchivo(ruta, archivo.ruta)
      if (r.tipo === 'ok') listo(r)
      else setError(r.mensaje)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setHaciendo(false)
    }
  }

  const nombre = archivo.ruta.split('/').at(-1) ?? archivo.ruta
  const queHace =
    archivo.cambio === 'nuevo'
      ? 'Es un archivo nuevo: se quita.'
      : archivo.cambio === 'borrado'
        ? 'Estaba borrado: vuelve a estar, como en el último commit.'
        : 'Vuelve a como está en el último commit.'
  return (
    <div className="velo capa-cuadro">
      <div
        className="cuadro"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="descartar-t"
        aria-describedby="descartar-d"
      >
        <h2 id="descartar-t">¿Descartar los cambios de {nombre}?</h2>
        <div id="descartar-d">
          <p>{queHace} Los demás archivos no se tocan.</p>
          <p>Por las dudas, lo de ahora queda guardado aparte y la IA lo puede recuperar si hiciera falta.</p>
        </div>
        {error && (
          <div className="recuadro error" role="alert">
            <Icono nombre="error" />
            <div className="cuerpo-recuadro">{error}</div>
          </div>
        )}
        <div className="pie">
          <button
            ref={cancelar}
            type="button"
            className="boton sin-fondo"
            disabled={haciendo}
            onClick={cerrar}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="boton principal peligroso"
            disabled={haciendo}
            onClick={() => void hacer()}
          >
            {haciendo ? 'Descartando…' : 'Descartar'}
          </button>
        </div>
      </div>
    </div>
  )
}
