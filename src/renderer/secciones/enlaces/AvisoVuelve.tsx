// «Ya lo tuviste» (EN-2): el aviso de un enlace del historial que se vuelve a copiar en Enlaces o a pegar en Ideas.
import { cuandoFue, type Enlace, fechaCorta, tituloDe } from '../../../compartido/enlaces'
import { Icono } from '../../ui/Icono'

/** «el 20 dic», «hoy» o «ayer» (sin «el»). */
export function elDia(cuando: string, hoy: Date): string {
  const f = fechaCorta(cuando, hoy)
  return f === 'hoy' || f === 'ayer' ? f : `el ${f}`
}

export function AvisoVuelve({
  e,
  hoy,
  volver,
  dejar,
}: {
  e: Enlace
  hoy: Date
  volver: () => void
  dejar: () => void
}) {
  return (
    <div className="recuadro aviso" role="status">
      <Icono nombre="reloj" />
      <div className="cuerpo-recuadro">
        <span>
          Ya lo tuviste: <strong>{tituloDe(e)}</strong>,{' '}
          {e.estado === 'descartado' ? 'descartado' : 'absorbido'} {elDia(cuandoFue(e), hoy)}
          {e.estado === 'descartado' && e.porque ? `: «${e.porque}».` : ''}
          {e.estado === 'absorbido' && e.fue ? ` en ${e.fue}.` : ''}
        </span>
        <div className="acciones-recuadro">
          <button type="button" className="boton secundario chico" onClick={volver}>
            Volver a mirarlo
          </button>
          <button type="button" className="boton sin-fondo chico" onClick={dejar}>
            Dejarlo así
          </button>
        </div>
      </div>
    </div>
  )
}
