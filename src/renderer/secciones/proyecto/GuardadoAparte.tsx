// Guardado aparte (T-173): lo que Iridium guardó antes de descartar (un archivo, T-172, o lo de esta PC al quedarse con
// lo de la nube, T-171) y lo que guardó la IA, cada uno con cuándo y qué archivos tenía. Recuperar lo vuelve a poner
// como cambios sin commit; Borrar, con confirmación (el foco empieza en Cancelar), lo quita para siempre.
import { useEffect, useRef, useState } from 'react'
import { fechaExacta, fechaRelativa } from '../../../compartido/fechas'
import type { GuardadoGit, ResultadoGit } from '../../../compartido/puente'
import { Icono } from '../../ui/Icono'

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

export function ListaGuardado({
  ruta,
  guardado,
  porQueNo,
  terminar,
}: {
  ruta: string
  guardado: GuardadoGit[]
  /** Por qué no se puede recuperar ni borrar ahora (la IA trabajando); null si se puede. */
  porQueNo: string | null
  terminar: (r: ResultadoGit) => void
}) {
  const [abiertos, setAbiertos] = useState<string[]>([])
  const [haciendo, setHaciendo] = useState<string | null>(null)
  const [borrando, setBorrando] = useState<GuardadoGit | null>(null)
  const ahora = Date.now()

  const recuperar = (g: GuardadoGit) => {
    setHaciendo(g.hash)
    void window.iridium
      .recuperarGuardado(ruta, g.hash)
      .then(terminar)
      .catch((e: unknown) => terminar({ tipo: 'error', mensaje: e instanceof Error ? e.message : String(e) }))
      .finally(() => setHaciendo(null))
  }
  const alternar = (h: string) => setAbiertos((a) => (a.includes(h) ? a.filter((x) => x !== h) : [...a, h]))

  return (
    <>
      <p className="git-nada">
        Lo que se descartó, por si hace falta. Recuperar lo vuelve a poner como cambios.
      </p>
      <div className="git-guardado">
        {guardado.map((g) => {
          const abierto = abiertos.includes(g.hash)
          const bloqueo = porQueNo ?? (haciendo ? 'Espera a que termine lo de antes.' : null)
          return (
            <div key={g.hash} className="git-guardado-item">
              <div className="git-fila">
                <button
                  type="button"
                  className="git-guardado-fila"
                  aria-expanded={abierto}
                  title={`${g.titulo}\n${fechaExacta(g.fecha)} · ${plural(g.archivos.length, 'archivo', 'archivos')}`}
                  onClick={() => alternar(g.hash)}
                >
                  <Icono nombre="chev" />
                  <span className="msj">{g.titulo}</span>
                  <span className="cuando">{fechaRelativa(g.fecha, ahora)}</span>
                </button>
                <button
                  type="button"
                  className="boton solo-icono chico git-descartar"
                  aria-label={`Recuperar: ${g.titulo}`}
                  title={bloqueo ?? 'Recuperar: vuelve a poner esto como cambios sin commit'}
                  disabled={bloqueo !== null}
                  onClick={() => recuperar(g)}
                >
                  <Icono nombre="bajar" />
                </button>
                <button
                  type="button"
                  className="boton solo-icono chico git-descartar"
                  aria-label={`Borrar: ${g.titulo}`}
                  title={bloqueo ?? 'Borrar lo guardado, para siempre'}
                  disabled={bloqueo !== null}
                  onClick={() => setBorrando(g)}
                >
                  <Icono nombre="eliminar" />
                </button>
              </div>
              {abierto && (
                <ul className="git-guardado-archivos">
                  {g.archivos.length === 0 && <li className="git-nada">Sin archivos.</li>}
                  {g.archivos.map((a) => {
                    const partes = a.split('/')
                    return (
                      <li key={a} title={a}>
                        <span className="nombre">{partes.at(-1)}</span>
                        {partes.length > 1 && <span className="ruta">{partes.slice(0, -1).join('/')}</span>}
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          )
        })}
      </div>
      {borrando && (
        <BorrarGuardado
          ruta={ruta}
          g={borrando}
          cerrar={() => setBorrando(null)}
          listo={(r) => {
            setBorrando(null)
            terminar(r)
          }}
        />
      )}
    </>
  )
}

function BorrarGuardado({
  ruta,
  g,
  cerrar,
  listo,
}: {
  ruta: string
  g: GuardadoGit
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
      const r = await window.iridium.borrarGuardado(ruta, g.hash)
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
        className="cuadro"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="borrar-guardado-t"
        aria-describedby="borrar-guardado-d"
      >
        <h2 id="borrar-guardado-t">¿Borrar lo guardado aparte?</h2>
        <div id="borrar-guardado-d">
          <p>
            «{g.titulo}», con {plural(g.archivos.length, 'archivo', 'archivos')}. Después no se puede
            recuperar.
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
            {haciendo ? 'Borrando…' : 'Borrar'}
          </button>
        </div>
      </div>
    </div>
  )
}
