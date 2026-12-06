// Un proyecto (maqueta `movil-inicio` › un proyecto): Ahora (su hito o frente y el Próximo paso) y Te esperan (sus
// preguntas). Contestarlas desde el celular llega en la próxima versión (AN-I2).
import type { ProyectoAbierto, ProyectoCelular } from '@iridium/src/compartido/celular'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import { SinPc } from './SinPc'

export function Proyecto({
  fila,
  abierto,
  sinPc,
  cargando,
  alVolver,
  alReintentar,
}: {
  fila: ProyectoCelular
  abierto: ProyectoAbierto | null
  sinPc: number | null
  cargando: boolean
  alVolver: () => void
  alReintentar: () => void
}) {
  const preguntas = abierto?.preguntas ?? []
  return (
    <div className="pantalla">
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
                  <li key={q.codigo} className="preg">
                    <span className="linea">
                      <span className="codigo">{q.codigo}</span>
                      <span className="gris">{q.tipo}</span>
                      {q.frena && <span className="senal ambar">frena</span>}
                      {q.estado === 'respondida' && <span className="senal verde">respondida</span>}
                    </span>
                    <span>{q.pregunta}</span>
                  </li>
                ))}
              </ul>
            )}
            {preguntas.length > 0 && (
              <p className="gris nota">
                Por ahora se contestan en la PC; desde el celular, en la próxima versión.
              </p>
            )}
          </section>
        )}
      </div>
    </div>
  )
}
