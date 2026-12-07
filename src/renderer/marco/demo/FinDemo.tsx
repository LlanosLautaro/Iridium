// El cuadro del final de la demo (frente Demo, `ux.md` › Estados › Al terminar o al saltar): una frase de lo que es
// Iridium, Borrar (el proyecto a la papelera de Windows, R-180) y Quedármelo, que lo deja como uno más, con su marca.
import { useEffect, useRef, useState } from 'react'
import { PASOS_DEMO } from '../../../compartido/demo'
import { usarEstado } from '../../estado'
import { Icono } from '../../ui/Icono'
import { usarDemo } from './estadoDemo'

export function FinDemo() {
  const fin = usarDemo((s) => s.fin)
  const cerrarFin = usarDemo((s) => s.cerrarFin)
  const paso = usarDemo((s) => s.demo?.enCurso?.paso ?? 0)
  const ruta = usarDemo((s) => s.demo?.enCurso?.ruta ?? null)
  const ponerLista = usarEstado((s) => s.ponerLista)
  const cerrarPestana = usarEstado((s) => s.cerrarPestana)
  const irA = usarEstado((s) => s.irA)
  const [borrando, setBorrando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const boton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (fin) {
      setError(null)
      boton.current?.focus()
    }
  }, [fin])
  if (!fin) return null
  const termino = paso >= PASOS_DEMO
  const quedar = async () => {
    await window.iridium.demoTerminar()
    cerrarFin()
  }
  // Borrar: lo mismo que Eliminar en Proyectos (R-10, D-090): se mira la carpeta y va a la papelera de Windows.
  const borrar = async () => {
    if (!ruta) return
    setBorrando(true)
    setError(null)
    try {
      const plan = await window.iridium.planEliminarProyecto(ruta)
      if (plan.tipo !== 'ok') {
        setError(plan.mensaje)
        return
      }
      const r = await window.iridium.eliminarProyecto(ruta)
      if (r.tipo === 'error') {
        setError(r.mensaje)
        return
      }
      await window.iridium.demoTerminar()
      cerrarPestana(ruta)
      if (r.tipo === 'ok') ponerLista(r.lista)
      irA('proyectos')
      cerrarFin()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBorrando(false)
    }
  }
  return (
    <div className="velo capa-cuadro">
      <div className="cuadro" role="dialog" aria-modal="true" aria-labelledby="fin-demo-t">
        <h2 id="fin-demo-t">{termino ? 'Listo' : 'Salir de la demo'}</h2>
        <p>Así se trabaja en Iridium: tú cuentas, decides y pruebas; la IA construye.</p>
        <p>
          {ruta
            ? 'Quédatelo y queda en Proyectos con la marca «demo», como uno más; o bórralo: va a la papelera de Windows.'
            : 'Puedes volver a verla en Ajustes › Capacidades › Demo.'}
        </p>
        {error && (
          <div className="recuadro error" role="alert">
            <Icono nombre="error" />
            <div className="cuerpo-recuadro">{error}</div>
          </div>
        )}
        <div className="pie">
          {!termino && (
            <button type="button" className="boton sin-fondo" disabled={borrando} onClick={cerrarFin}>
              Seguir con la demo
            </button>
          )}
          {ruta && (
            <button
              type="button"
              className="boton secundario"
              data-demo="borrar"
              disabled={borrando}
              onClick={() => void borrar()}
            >
              {borrando ? 'Borrando…' : 'Borrar'}
            </button>
          )}
          <button
            ref={boton}
            type="button"
            className="boton principal"
            disabled={borrando}
            onClick={() => void quedar()}
          >
            {ruta ? 'Quedármelo' : 'Cerrar'}
          </button>
        </div>
      </div>
    </div>
  )
}
