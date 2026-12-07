// Nuevo proyecto (R-7, C-10, D-089, R-14): el nombre y el tipo (D-221, TP-H1). Iridium crea la carpeta con la plantilla básica del framework
// y la abre; la idea, la ficha y el ícono se hacen después, conversando con la IA (D-101).
import { useEffect, useRef, useState } from 'react'
import { DATOS_TIPO, TIPOS_PROYECTO, type TipoProyecto } from '../../../compartido/tipos-proyecto'
import { usarDemo } from '../../marco/demo/estadoDemo'
import { Icono } from '../../ui/Icono'

export function NuevoProyecto({ cerrar, listo }: { cerrar: () => void; listo: (ruta: string) => void }) {
  const [nombre, setNombre] = useState('')
  const [tipo, setTipo] = useState<TipoProyecto>('app')
  const [creando, setCreando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const campo = useRef<HTMLInputElement>(null)

  useEffect(() => campo.current?.focus(), [])
  // La demo espera ver este cuadro abierto en su paso 1 (D-269): el globo pasa al nombre.
  const demoEnPaso1 = usarDemo((s) => s.demo?.enCurso?.paso === 1)
  useEffect(() => {
    if (demoEnPaso1) void window.iridium.demoVio('nuevo-proyecto')
  }, [demoEnPaso1])
  useEffect(() => {
    const alTeclado = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !creando) {
        e.preventDefault()
        cerrar()
      }
    }
    window.addEventListener('keydown', alTeclado)
    return () => window.removeEventListener('keydown', alTeclado)
  }, [cerrar, creando])

  const crear = async () => {
    setCreando(true)
    setError(null)
    try {
      const r = await window.iridium.nuevoProyecto(nombre, tipo)
      if (r.tipo === 'error') {
        setError(r.mensaje)
        campo.current?.focus()
        return
      }
      listo(r.ruta)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setCreando(false)
    }
  }

  return (
    <div className="velo capa-cuadro">
      <form
        className="cuadro"
        role="dialog"
        aria-modal="true"
        aria-labelledby="nuevo-t"
        aria-describedby="nuevo-d"
        onSubmit={(e) => {
          e.preventDefault()
          if (nombre.trim() && !creando) void crear()
        }}
      >
        <h2 id="nuevo-t">Nuevo proyecto</h2>
        <p id="nuevo-d">
          Se crea la carpeta en tu carpeta de proyectos con la plantilla básica. Después le cuentas a la IA de
          qué se trata, en la conversación.
        </p>
        <label className="etiqueta-campo">
          Nombre
          <input
            ref={campo}
            className="campo"
            data-demo="nombre-proyecto"
            value={nombre}
            maxLength={80}
            spellCheck={false}
            aria-invalid={error !== null}
            aria-describedby={error ? 'nuevo-error' : undefined}
            onChange={(e) => {
              setNombre(e.target.value)
              setError(null)
            }}
          />
        </label>
        {error && (
          <div id="nuevo-error" className="recuadro error" role="alert">
            <Icono nombre="error" />
            <div className="cuerpo-recuadro">{error}</div>
          </div>
        )}
        <p className="etiqueta-campo" id="nuevo-tipo">
          Tipo
        </p>
        {/* Con el mouse o las flechas; Enter crea, como siempre (TP-H1). */}
        <div className="opciones" role="radiogroup" aria-labelledby="nuevo-tipo">
          {TIPOS_PROYECTO.map((t) => (
            // El nombre es el del tipo y la explicación, su descripción: el lector dice «Herramienta personal», no
            // la frase entera pegada (calidad de Tipos, paso 8).
            <label key={t} className="opcion">
              <input
                type="radio"
                name="tipo"
                checked={tipo === t}
                disabled={creando}
                aria-labelledby={`nuevo-tipo-${t}`}
                aria-describedby={`nuevo-tipo-${t}-expl`}
                onChange={() => setTipo(t)}
              />
              <span>
                <span id={`nuevo-tipo-${t}`}>{DATOS_TIPO[t].nombre}</span>
                <span className="expl" id={`nuevo-tipo-${t}-expl`}>
                  {DATOS_TIPO[t].explicacion}
                </span>
              </span>
            </label>
          ))}
        </div>
        <div className="pie">
          <button type="button" className="boton sin-fondo" disabled={creando} onClick={cerrar}>
            Cancelar
          </button>
          <button type="submit" className="boton principal" disabled={!nombre.trim() || creando}>
            {creando ? 'Creando…' : 'Crear'}
          </button>
        </div>
      </form>
    </div>
  )
}
