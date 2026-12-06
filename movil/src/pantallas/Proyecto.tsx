// Un proyecto (maqueta `movil-inicio` › un proyecto): Ahora (su hito o frente y el Próximo paso) y Te esperan (sus
// preguntas, que se abren para contestarlas, AN-I2). Arriba a la derecha, anotar una idea en este proyecto.
import type { PreguntaCelular, ProyectoAbierto, ProyectoCelular } from '@iridium/src/compartido/celular'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import { SinPc } from './SinPc'

export function Proyecto({
  fila,
  abierto,
  sinPc,
  cargando,
  alVolver,
  alReintentar,
  alAbrirPregunta,
  alAnotar,
  esperando,
}: {
  fila: ProyectoCelular
  abierto: ProyectoAbierto | null
  sinPc: number | null
  cargando: boolean
  alVolver: () => void
  alReintentar: () => void
  alAbrirPregunta: (q: PreguntaCelular) => void
  alAnotar: () => void
  /** Si una pregunta ya tiene su respuesta en espera, en el celular. */
  esperando: (codigo: string) => boolean
}) {
  const preguntas = abierto?.preguntas ?? []
  return (
    <div className="pantalla">
      <header className="cab-cel">
        <button type="button" className="boton solo-icono volver" aria-label="Volver" onClick={alVolver}>
          <Icono nombre="izquierda" />
        </button>
        <h1 className="chico">{fila.nombre}</h1>
        <button type="button" className="boton secundario chico" onClick={alAnotar}>
          <Icono nombre="mas" />
          Idea
        </button>
      </header>
      <div className="cuerpo-cel">
        {sinPc !== null && <SinPc hora={sinPc} ocupado={cargando} alReintentar={alReintentar} />}
        <section className="bloque">
          <h2 className="bloque-titulo">Ahora</h2>
          {fila.detalle && <p>{fila.detalle}</p>}
          {abierto?.proximoPaso && <p className="gris">{abierto.proximoPaso}</p>}
          {!abierto && cargando && <p className="gris">Cargando…</p>}
        </section>
        {abierto && (
          <section className="bloque">
            <h2 className="bloque-titulo">Te esperan</h2>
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
      </div>
    </div>
  )
}
