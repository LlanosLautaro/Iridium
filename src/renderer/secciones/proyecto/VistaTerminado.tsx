// La conversación de un frente cuya copia ya se cerró (PA-23, T-354): queda en su pestaña para leerla hasta que el usuario
// la cierra. No se sigue: lo que haga falta se le pide al Director.
import { useEffect, useState } from 'react'
import type { ChatTerminado, ConversacionLeida } from '../../../compartido/puente'
import { usarEstado } from '../../estado'
import { Icono } from '../../ui/Icono'
import { cuandoFue } from '../../ui/tiempo'
import { HiloLeido } from './Conversacion'

export function VistaTerminado({ proyecto, t }: { proyecto: string; t: ChatTerminado }) {
  const cambiarVista = usarEstado((s) => s.cambiarVista)
  // undefined, todavía leyendo; null, no quedó ninguna.
  const [l, setL] = useState<ConversacionLeida | null | undefined>(undefined)
  useEffect(() => {
    let vigente = true
    void window.iridium
      .leerChatTerminado(proyecto, t.carpeta)
      .catch(() => null)
      .then((x) => vigente && setL(x))
    return () => {
      vigente = false
    }
  }, [proyecto, t.carpeta])
  const titulo = l?.titulo ?? t.nombre
  return (
    <>
      <div className="cab-conv">
        <div className="nombre-conv">
          <b title={titulo}>{titulo}</b>
          <span>Terminó {cuandoFue(t.cuando)}</span>
        </div>
      </div>
      {l ? (
        <HiloLeido l={l} ruta={proyecto} />
      ) : (
        <section className="hilo" aria-label="Conversación abierta para leer" aria-busy={l === undefined}>
          <p className={l === undefined ? 'nota cargando' : 'nota'}>
            {l === undefined ? 'Leyendo la conversación…' : 'No quedó ninguna conversación para leer.'}
          </p>
        </section>
      )}
      <div className="recuadro retomar chat-terminado" role="note">
        <Icono nombre="info" />
        <div className="cuerpo-recuadro">
          <span>
            {t.nombre} ya terminó: esta conversación se lee, no se sigue. Si falta algo, pídeselo al Director.
          </span>
          <div className="acciones-recuadro">
            <button
              type="button"
              className="boton secundario chico"
              onClick={() => cambiarVista(proyecto, { chatEn: null })}
            >
              Ir al Director
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
