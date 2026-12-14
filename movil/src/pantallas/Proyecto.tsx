// Un proyecto (maqueta `movil-inicio` › un proyecto): Ahora (su hito o frente y el Próximo paso), Te esperan (sus
// preguntas, que se abren para contestarlas, AN-I2) y Avanzó solo (lo que trabaja ahora y los pasos de hoy con su
// hora). Arriba a la derecha, anotar una idea en este proyecto; en Ahora, la Conversación con la IA (T-267).
import type {
  PasoAvanzado,
  PreguntaCelular,
  ProyectoAbierto,
  ProyectoCelular,
} from '@iridium/src/compartido/celular'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import { horaDe } from '../celular'
import { SinPc } from './SinPc'

/** Un paso de Avanzó solo: el robot si trabaja ahora, el tilde si terminó; la hora y, si no terminó bien, por qué. */
function Paso({ paso }: { paso: PasoAvanzado }) {
  const enCurso = paso.estado === 'en-curso'
  const hora = paso.cuando !== null ? horaDe(paso.cuando) : ''
  const meta = enCurso
    ? 'en curso'
    : paso.estado === 'cortado'
      ? `${hora} · se cortó`
      : paso.estado === 'sin-uso'
        ? `${hora} · sin uso`
        : hora
  return (
    <li className="paso-hecho">
      <span className={paso.estado === 'hecho' || enCurso ? 'senal verde' : 'senal ambar'}>
        <Icono nombre={enCurso ? 'robot' : paso.estado === 'hecho' ? 'tilde' : 'espera'} />
      </span>
      <span className="que">{enCurso ? `Ahora: ${paso.texto}` : paso.texto}</span>
      <span className="meta">{meta}</span>
    </li>
  )
}

export function Proyecto({
  fila,
  abierto,
  sinPc,
  cargando,
  alVolver,
  alReintentar,
  alAbrirPregunta,
  alAnotar,
  alConversacion,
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
  /** Abre la conversación del proyecto (T-267). */
  alConversacion: () => void
  /** Si una pregunta ya tiene su respuesta en espera, en el celular. */
  esperando: (codigo: string) => boolean
}) {
  const preguntas = abierto?.preguntas ?? []
  // Lo último visto por una versión anterior de la app no trae Avanzó solo.
  const avanzo = abierto?.avanzo ?? []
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
          <button type="button" className="boton secundario abrir-conv" onClick={alConversacion}>
            <Icono nombre="comentar" />
            Conversación
            {(fila.trabajando ?? 0) > 0 && <span className="trabaja-conv">Trabajando</span>}
          </button>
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
        {avanzo.length > 0 && (
          <section className="bloque">
            <h2 className="bloque-titulo">Avanzó solo</h2>
            <ul className="pasos">
              {avanzo.map((p) => (
                <Paso key={`${p.cuando ?? 'ahora'}-${p.texto}`} paso={p} />
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  )
}
