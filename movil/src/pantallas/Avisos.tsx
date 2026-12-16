// Los avisos al celular (AN-I3, D-360; `ux.md` › Los avisos). Arriba de Proyectos, mientras no estén activados y no se
// haya dicho «Ahora no», el recuadro que los ofrece; si Android no dejó mostrarlos, cómo permitirlos. Al final de la
// lista, una línea con cómo están y el botón para apagarlos (o volver a activarlos).
import { Icono } from '@iridium/src/renderer/ui/Icono'
import type { EstadoAvisos } from '../avisos'

export function OfrecerAvisos({
  estado,
  descartado,
  negado,
  ocupado,
  alActivar,
  alAhoraNo,
  alAjustes,
}: {
  estado: EstadoAvisos | null
  /** Se dijo «Ahora no». */
  descartado: boolean
  /** Se pidió el permiso y Android no lo dio. */
  negado: boolean
  ocupado: boolean
  alActivar: () => void
  alAhoraNo: () => void
  alAjustes: () => void
}) {
  if (!estado || estado.activos) return null
  if (negado && !estado.permiso)
    return (
      <div className="recuadro aviso avisos-recuadro" role="status">
        <Icono nombre="espera" />
        <div className="cuerpo-recuadro">
          <strong>Android no deja mostrar los avisos</strong>
          <span>Permite las notificaciones de Iridium en Ajustes y vuelve a tocar Activar.</span>
          <div className="acciones-recuadro">
            <button type="button" className="boton secundario chico" onClick={alAjustes}>
              Abrir Ajustes
            </button>
            <button type="button" className="boton principal chico" onClick={alActivar} disabled={ocupado}>
              Activar
            </button>
          </div>
        </div>
      </div>
    )
  if (descartado) return null
  return (
    <div className="recuadro avisos-recuadro" role="status">
      <Icono nombre="celular" />
      <div className="cuerpo-recuadro">
        <strong>Avisos en este celular</strong>
        <span>
          Te aviso cuando una pregunta frena un proyecto, un paso termina solo o hay un APK listo, aunque la
          app esté cerrada. Mientras escucho a tu PC, Android muestra un aviso fijo.
        </span>
        <div className="acciones-recuadro">
          <button type="button" className="boton principal chico" onClick={alActivar} disabled={ocupado}>
            Activar
          </button>
          <button type="button" className="boton sin chico" onClick={alAhoraNo}>
            Ahora no
          </button>
        </div>
      </div>
    </div>
  )
}

/** La línea del final de Proyectos: cómo están los avisos y el botón para cambiarlo. */
export function PieAvisos({
  estado,
  descartado,
  ocupado,
  alActivar,
  alApagar,
}: {
  estado: EstadoAvisos | null
  descartado: boolean
  ocupado: boolean
  alActivar: () => void
  alApagar: () => void
}) {
  if (!estado) return null
  if (estado.activos)
    return (
      <div className="pie-avisos">
        <span className="gris">Avisos activados. Llegan en la Wi-Fi de tu casa.</span>
        <button type="button" className="boton sin chico" onClick={alApagar} disabled={ocupado}>
          Apagar
        </button>
      </div>
    )
  if (!descartado) return null
  return (
    <div className="pie-avisos">
      <span className="gris">Avisos apagados en este celular.</span>
      <button type="button" className="boton sin chico" onClick={alActivar} disabled={ocupado}>
        Activar
      </button>
    </div>
  )
}
