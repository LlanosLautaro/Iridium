// Por qué el avance solo no toma nada (T-358): lo de ahora y el último rato largo, que es lo que explica la noche.
import { usarEstado } from '../../estado'
import { textoDeAntes, textoDelAvance } from './avance-textos'

export function EstadoDelAvance() {
  const estado = usarEstado((s) => s.arranque?.avance)
  const prendido = usarEstado((s) => s.preferencias.avanceSolo.prendido)
  if (!prendido || !estado || estado.freno?.motivo === 'apagado') return null
  const ahora = textoDelAvance(estado)
  const antes = textoDeAntes(estado)
  if (!ahora && !antes) return null
  return (
    <div className="estado-avance">
      {ahora && (
        <p className="nota" role="status">
          {ahora}
        </p>
      )}
      {antes && <p className="nota">{antes}</p>}
    </div>
  )
}
