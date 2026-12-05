// Elegir archivo por archivo (T-174): cuando esta PC y la nube cambiaron los mismos archivos, en vez de descartar todo,
// la lista de los que chocan y, en cada uno, el entero de esta PC o el de la nube. No hace falta leer código: cada lado
// dice quién lo cambió por última vez y cuándo. Con todos elegidos, Juntar y subir junta lo demás solo, hace el commit y
// lo sube; lo del lado que no queda sigue en el historial.
import { useEffect, useRef, useState } from 'react'
import { fechaExacta } from '../../../compartido/fechas'
import type { ArchivoQueChoca, ChoquesGit, EleccionArchivo, ResultadoGit } from '../../../compartido/puente'
import { detalleDe } from '../../../compartido/sincronia'
import { Icono } from '../../ui/Icono'

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

export function ElegirArchivos({
  ruta,
  donde,
  cerrar,
  listo,
}: {
  ruta: string
  /** «GitHub» o «el remoto». */
  donde: string
  cerrar: () => void
  listo: (r: ResultadoGit) => void
}) {
  const [choques, setChoques] = useState<ChoquesGit | null>(null)
  const [elegidos, setElegidos] = useState<Record<string, EleccionArchivo>>({})
  const [error, setError] = useState<string | null>(null)
  const [haciendo, setHaciendo] = useState(false)
  const cancelar = useRef<HTMLButtonElement>(null)
  const ahora = Date.now()

  useEffect(() => {
    let vivo = true
    window.iridium
      .choquesGit(ruta)
      .then((c) => {
        if (vivo) setChoques(c)
      })
      .catch((e: unknown) => {
        if (vivo) setChoques({ tipo: 'error', mensaje: e instanceof Error ? e.message : String(e) })
      })
    return () => {
      vivo = false
    }
  }, [ruta])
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

  const archivos: ArchivoQueChoca[] = choques?.tipo === 'ok' ? choques.archivos : []
  const faltan = archivos.filter((a) => !elegidos[a.ruta]).length
  const todos = (e: EleccionArchivo) => setElegidos(Object.fromEntries(archivos.map((a) => [a.ruta, e])))
  const juntar = async () => {
    setHaciendo(true)
    setError(null)
    try {
      const r = await window.iridium.juntarEligiendo(ruta, elegidos)
      if (r.tipo === 'ok') listo(r)
      else setError(r.mensaje)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setHaciendo(false)
    }
  }

  return (
    <div className="velo capa-cuadro">
      <div
        className="cuadro elegir-archivos"
        role="dialog"
        aria-modal="true"
        aria-labelledby="elegir-t"
        aria-describedby="elegir-d"
        aria-busy={choques === null}
      >
        <h2 id="elegir-t">Elegir archivo por archivo</h2>
        <div id="elegir-d">
          {choques === null && <p>Mirando qué archivos cambiaron esta PC y {donde} a la vez…</p>}
          {choques?.tipo === 'ok' && archivos.length === 0 && (
            <p>
              Ningún archivo choca: lo de esta PC y lo de {donde} se juntan solos. Sincronizar lo hace sin
              preguntar.
            </p>
          )}
          {archivos.length > 0 && (
            <>
              <p>
                {archivos.length === 1
                  ? 'Este archivo lo cambiaron esta PC y '
                  : `Estos ${archivos.length} archivos los cambiaron esta PC y `}
                {donde}. De cada uno queda entero el que elijas; lo demás se junta solo y se sube.
              </p>
              <p>
                Lo del otro lado no se pierde: queda en el historial.
                {choques?.tipo === 'ok' && choques.sinCommit > 0
                  ? ` Tus ${plural(choques.sinCommit, 'cambio sin commit entra', 'cambios sin commit entran')} en un commit antes de juntar.`
                  : ''}
              </p>
            </>
          )}
        </div>
        {choques?.tipo === 'error' && (
          <div className="recuadro error" role="alert">
            <Icono nombre="error" />
            <div className="cuerpo-recuadro">{choques.mensaje}</div>
          </div>
        )}
        {archivos.length > 1 && (
          <div className="elegir-todos">
            <span>A todos:</span>
            <button
              type="button"
              className="boton sin-fondo chico"
              disabled={haciendo}
              onClick={() => todos('mio')}
            >
              Los de esta PC
            </button>
            <button
              type="button"
              className="boton sin-fondo chico"
              disabled={haciendo}
              onClick={() => todos('nube')}
            >
              Los de la nube
            </button>
          </div>
        )}
        {archivos.length > 0 && (
          <ul className="elegir-lista">
            {archivos.map((a) => {
              const partes = a.ruta.split('/')
              return (
                <li key={a.ruta}>
                  <fieldset className="elegir-archivo" disabled={haciendo}>
                    <legend title={a.ruta}>
                      <span className="nombre">{partes.at(-1)}</span>
                      {partes.length > 1 && <span className="ruta">{partes.slice(0, -1).join('/')}</span>}
                    </legend>
                    <div className="elegir-lados">
                      {(['mio', 'nube'] as const).map((e) => {
                        const lado = e === 'mio' ? a.mio : a.nube
                        return (
                          <label
                            key={e}
                            className="opcion"
                            title={lado.fecha ? fechaExacta(lado.fecha) : undefined}
                          >
                            <input
                              type="radio"
                              name={`elegir-${a.ruta}`}
                              checked={elegidos[a.ruta] === e}
                              onChange={() => setElegidos((x) => ({ ...x, [a.ruta]: e }))}
                            />
                            <span>
                              {e === 'mio' ? 'El de esta PC' : 'El de la nube'}
                              <span className="expl">{detalleDe(lado, e, ahora)}</span>
                            </span>
                          </label>
                        )
                      })}
                    </div>
                  </fieldset>
                </li>
              )
            })}
          </ul>
        )}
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
            {archivos.length > 0 ? 'Cancelar' : 'Cerrar'}
          </button>
          {archivos.length > 0 && (
            <button
              type="button"
              className="boton principal"
              disabled={haciendo || faltan > 0}
              title={faltan > 0 ? `Falta elegir ${plural(faltan, 'archivo', 'archivos')}.` : undefined}
              onClick={() => void juntar()}
            >
              {haciendo ? 'Juntando…' : 'Juntar y subir'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
