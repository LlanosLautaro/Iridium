// Pendientes, la sección con que abre un proyecto (maqueta `movil-proyecto` › Pendientes, T-274, D-355): Ahora (su hito
// o frente y el Próximo paso), Te esperan (sus preguntas, que se abren para contestarlas, AN-I2) y el avance
// solo (`AvanceSolo.tsx`). Anotar y la conversación están en su barra de abajo (Ideas y Chat).
import type {
  PedidoAvance,
  PreguntaCelular,
  ProyectoAbierto,
  ProyectoCelular,
} from '@iridium/src/compartido/celular'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import { AvanceSolo } from './AvanceSolo'
import { SinPc } from './SinPc'

/** Las preguntas que frenan y todavía no tienen respuesta (ni una en espera en el celular): la cuenta de Pendientes. */
export function preguntasQueFrenan(
  preguntas: PreguntaCelular[],
  esperando: (codigo: string) => boolean,
): number {
  return preguntas.filter((q) => q.frena && q.estado !== 'respondida' && !esperando(q.codigo)).length
}

export function Proyecto({
  fila,
  abierto,
  sinPc,
  cargando,
  alVolver,
  alReintentar,
  alAbrirPregunta,
  esperando,
  alManejarAvance,
  alVerDias,
  alVerFrentes,
  alVerChat,
}: {
  fila: ProyectoCelular
  abierto: ProyectoAbierto | null
  sinPc: number | null
  cargando: boolean
  alVolver: () => void
  alReintentar: () => void
  alAbrirPregunta: (q: PreguntaCelular) => void
  /** Si una pregunta ya tiene su respuesta en espera, en el celular. */
  esperando: (codigo: string) => boolean
  /** Prende, apaga o frena el avance solo (T-320); cuántos pasos frenó, o por qué no se pudo. */
  alManejarAvance: (accion: PedidoAvance['accion']) => Promise<number | string>
  /** Abre lo que avanzó solo los días anteriores. */
  alVerDias: () => void
  /** Abre los frentes con su camino (T-320). */
  alVerFrentes: () => void
  /** Tocar lo que trabaja ahora lleva al chat (T-351). */
  alVerChat: () => void
}) {
  const preguntas = abierto?.preguntas ?? []
  const trabajan = fila.trabajando ?? 0
  const frenan = preguntasQueFrenan(preguntas, esperando)
  return (
    <div className="pantalla con-abajo">
      <header className="cab-cel">
        <button type="button" className="boton solo-icono volver" aria-label="Volver" onClick={alVolver}>
          <Icono nombre="izquierda" />
        </button>
        <h1 className="chico">{fila.nombre}</h1>
      </header>
      <div className="cuerpo-cel">
        {sinPc !== null && <SinPc hora={sinPc} ocupado={cargando} alReintentar={alReintentar} />}
        <section className="bloque">
          <h2 className="bloque-titulo">Ahora</h2>
          {/* Sin la PC, lo que se ve es de antes: nada trabaja. */}
          {sinPc === null && (trabajan > 0 || fila.avanza || fila.espera) && (
            <button type="button" className="ahora-trabaja" onClick={alVerChat}>
              {trabajan > 0 && (
                <span className="vivo">{trabajan === 1 ? 'Trabajando' : `${trabajan} trabajando`}</span>
              )}
              {fila.avanza && <span className="vivo">Avanza solo: {fila.avanza}</span>}
              {fila.espera && trabajan === 0 && !fila.avanza && (
                <span className="gris">Espera algo que dejó corriendo</span>
              )}
            </button>
          )}
          {fila.detalle && <p>{fila.detalle}</p>}
          {abierto?.proximoPaso && <p className="gris">{abierto.proximoPaso}</p>}
          {!abierto && cargando && <p className="gris">Cargando…</p>}
          {abierto?.conFrentes && (
            <button type="button" className="boton sin-fondo ver-dias" onClick={alVerFrentes}>
              Ver los frentes
              <Icono nombre="izquierda" style={{ transform: 'scaleX(-1)' }} />
            </button>
          )}
        </section>
        {abierto && (
          <section className="bloque">
            <h2 className="bloque-titulo">
              Te esperan
              {frenan > 0 && <span className="cuenta frena">{frenan}</span>}
            </h2>
            {preguntas.length === 0 ? (
              <p className="gris">Nada te espera en este proyecto.</p>
            ) : (
              <ul className="preguntas">
                {preguntas.map((q) => (
                  <li key={q.codigo}>
                    <button type="button" className="preg" onClick={() => alAbrirPregunta(q)}>
                      <span className="linea">
                        <span className="codigo">{q.codigo}</span>
                        <span className="gris">{q.tipo}</span>
                        {q.frena && q.estado !== 'respondida' && <span className="senal ambar">frena</span>}
                        {esperando(q.codigo) ? (
                          <span className="senal">
                            <Icono nombre="reloj" />
                            En espera
                          </span>
                        ) : (
                          q.estado === 'respondida' && <span className="senal verde">respondida</span>
                        )}
                      </span>
                      <span>{q.pregunta}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
        {abierto && (
          <AvanceSolo
            abierto={abierto}
            sinPc={sinPc !== null}
            alManejar={alManejarAvance}
            alVerDias={alVerDias}
          />
        )}
      </div>
    </div>
  )
}
