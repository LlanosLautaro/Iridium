import { type ColaConversacion, type EnCola, resumenDe } from '../../cola'
import { Icono } from '../../ui/Icono'

const CABECERA = {
  espera: 'En cola: sale cuando la IA termine',
  detenida: 'Sin mandar: detuviste a la IA',
  error: 'Sin mandar: el turno terminó con un error',
} as const

/**
 * Los mensajes en cola arriba del cuadro (T-138, `modulos/paridad/ux.md` › Mensajes en cola): uno por renglón, con su
 * primera línea y cuántos adjuntos lleva. **Mandar ahora** lo suma a lo que está haciendo la IA (o, si ya no trabaja,
 * lo manda); **Editar** lo devuelve al cuadro; la ✕ lo quita.
 */
export function ColaDeMensajes({
  cola,
  trabajando,
  mandar,
  editar,
  quitar,
}: {
  cola: ColaConversacion
  trabajando: boolean
  mandar: (m: EnCola) => void
  editar: (m: EnCola) => void
  quitar: (m: EnCola) => void
}) {
  const cortada = cola.sinMandar !== null
  return (
    <section className={`cola${cortada ? ' cortada' : ''}`} aria-label="Mensajes en cola">
      <p className="linea-cmd" role="status">
        <Icono nombre={cortada ? 'pausa' : 'reloj'} />
        <span>{CABECERA[cola.sinMandar ?? 'espera']}</span>
      </p>
      <ul>
        {cola.mensajes.map((m) => {
          const resumen = resumenDe(m)
          const conTexto = m.texto.trim() !== ''
          return (
            <li key={m.id}>
              <span className="texto-cola" title={m.texto || undefined}>
                {resumen}
              </span>
              {conTexto && m.adjuntos.length > 0 && (
                <span className="meta-cola">
                  · {m.adjuntos.length === 1 ? '1 adjunto' : `${m.adjuntos.length} adjuntos`}
                </span>
              )}
              <button
                type="button"
                className="boton solo-icono chico"
                title={
                  trabajando
                    ? 'Mandar ahora: se suma a lo que está haciendo la IA'
                    : 'Mandar: sale ahora como un mensaje'
                }
                aria-label={trabajando ? 'Mandar ahora' : 'Mandar'}
                onClick={() => mandar(m)}
              >
                <Icono nombre="enviar" />
              </button>
              <button
                type="button"
                className="boton sin-fondo chico"
                title="Volver a ponerlo en el cuadro para cambiarlo"
                onClick={() => editar(m)}
              >
                Editar
              </button>
              <button
                type="button"
                className="boton solo-icono chico"
                title="Quitar de la cola"
                aria-label={`Quitar de la cola: ${resumen}`}
                onClick={() => quitar(m)}
              >
                <Icono nombre="x" />
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
