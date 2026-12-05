// Quedarme con lo de la nube (T-171), con confirmación: para cuando la IA no está y lo de esta PC no importa. Dice qué
// se descarta (los commits sin subir y los cambios sin guardar) y que queda guardado aparte; solo con el botón rojo se
// toca. Como Eliminar un proyecto, el foco empieza en Cancelar: Enter no descarta nada.
import { useEffect, useRef, useState } from 'react'
import type { ResultadoGit } from '../../../compartido/puente'
import { Icono } from '../../ui/Icono'

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

export function QuedarmeConLaNube({
  ruta,
  donde,
  sinSubir,
  sinGuardar,
  sinBajar,
  cerrar,
  listo,
}: {
  ruta: string
  /** «GitHub» o «el remoto». */
  donde: string
  sinSubir: number
  sinGuardar: number
  sinBajar: number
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
      const r = await window.iridium.quedarmeConElRemoto(ruta)
      if (r.tipo === 'ok') listo(r)
      else setError(r.mensaje)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setHaciendo(false)
    }
  }

  const pierde = [
    sinSubir > 0 ? `${plural(sinSubir, 'commit', 'commits')} sin subir` : '',
    sinGuardar > 0 ? `${plural(sinGuardar, 'archivo cambiado', 'archivos cambiados')} sin commit` : '',
  ].filter(Boolean)
  return (
    <div className="velo capa-cuadro">
      <div
        className="cuadro quedarme-nube"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="quedarme-t"
        aria-describedby="quedarme-d"
      >
        <h2 id="quedarme-t">¿Quedarte con lo de la nube?</h2>
        <div id="quedarme-d">
          <p>
            El proyecto queda igual que en {donde}
            {sinBajar > 0 ? `, con ${plural(sinBajar, 'commit nuevo', 'commits nuevos')}` : ''}. Se descarta
            lo de esta PC{pierde.length ? `: ${pierde.join(' y ')}` : ''}.
          </p>
          <p>
            Sirve cuando la IA no está y lo de esta PC no importa. Por las dudas, nada se pierde: los cambios
            quedan en Guardado aparte y los commits, en una rama que la IA puede recuperar. Las dependencias y
            los archivos con claves no se tocan.
          </p>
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
            {haciendo ? 'Descartando…' : 'Descartar lo de esta PC'}
          </button>
        </div>
      </div>
    </div>
  )
}
