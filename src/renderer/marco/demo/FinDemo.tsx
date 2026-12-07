// El cuadro del final de la demo (frente Demo, `ux.md` › Estados › Al terminar o al saltar): una frase de lo que es
// Iridium y Quedármelo, que deja el proyecto como uno más, con su marca. Borrar llega con DE-I2.
import { useEffect, useRef } from 'react'
import { PASOS_DEMO } from '../../../compartido/demo'
import { usarDemo } from './estadoDemo'

export function FinDemo() {
  const fin = usarDemo((s) => s.fin)
  const cerrarFin = usarDemo((s) => s.cerrarFin)
  const paso = usarDemo((s) => s.demo?.enCurso?.paso ?? 0)
  const boton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (fin) boton.current?.focus()
  }, [fin])
  if (!fin) return null
  const termino = paso >= PASOS_DEMO
  const quedar = async () => {
    await window.iridium.demoTerminar()
    cerrarFin()
  }
  return (
    <div className="velo capa-cuadro">
      <div className="cuadro" role="dialog" aria-modal="true" aria-labelledby="fin-demo-t">
        <h2 id="fin-demo-t">{termino ? 'Listo' : 'Salir de la demo'}</h2>
        <p>Así se trabaja en Iridium: tú cuentas, decides y pruebas; la IA construye.</p>
        <p>El proyecto queda en Proyectos con la marca «demo», como uno más.</p>
        <div className="pie">
          {!termino && (
            <button type="button" className="boton sin-fondo" onClick={cerrarFin}>
              Seguir con la demo
            </button>
          )}
          <button ref={boton} type="button" className="boton principal" onClick={() => void quedar()}>
            Quedármelo
          </button>
        </div>
      </div>
    </div>
  )
}
