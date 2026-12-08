// Retomar la demo (frente Demo, DE-I2, `ux.md` › Puntos de entrada): al abrir Iridium con una demo a medio hacer, antes
// del globo, un cuadro dice en qué paso quedó, con Seguir y Salir de la demo (que abre el cuadro final: Borrar o
// Quedármelo, o termina sin preguntar si todavía no había proyecto).
import { useEffect, useRef } from 'react'
import { parteDe } from '../../../compartido/demo'
import { usarDemo } from './estadoDemo'

export function RetomarDemo() {
  const retomar = usarDemo((s) => s.retomar)
  const enCurso = usarDemo((s) => s.demo?.enCurso ?? null)
  const seguir = usarDemo((s) => s.seguir)
  const abrirFin = usarDemo((s) => s.abrirFin)
  const boton = useRef<HTMLButtonElement>(null)
  const visible = retomar && enCurso !== null
  useEffect(() => {
    if (visible) boton.current?.focus()
  }, [visible])
  if (!visible || !enCurso) return null
  const { parte, n, de } = parteDe(enCurso.paso)
  const salir = () => {
    seguir()
    if (enCurso.ruta) abrirFin()
    else void window.iridium.demoTerminar()
  }
  return (
    <div className="velo capa-cuadro">
      <div className="cuadro" role="dialog" aria-modal="true" aria-labelledby="retomar-demo-t">
        <h2 id="retomar-demo-t">Dejaste la demo en el paso {n}</h2>
        <p>
          Ibas por «{parte}», paso {n} de {de}
          {enCurso.modo === 'grabada' ? ', con la versión grabada' : ''}. Sigue desde ahí o sal de la demo.
        </p>
        <div className="pie">
          <button type="button" className="boton secundario" onClick={salir}>
            Salir de la demo
          </button>
          <button ref={boton} type="button" className="boton principal" onClick={seguir}>
            Seguir
          </button>
        </div>
      </div>
    </div>
  )
}
