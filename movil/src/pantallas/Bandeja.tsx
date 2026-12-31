// La Bandeja (maqueta `movil-bandeja`): las preguntas de todos los proyectos, como la Bandeja de la PC, en tres
// grupos (Frenan, Sin responder y Respondidas, sin procesar), con filtros por proyecto que se corren de costado. Lo que
// mandaste y la PC todavía no recibió va con «En espera»; lo que la PC no aceptó, con el porqué y Descartar.
import type { PreguntaEntera } from '@iridium/src/compartido/celular'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import type { EnEspera } from '../cola'
import { SinPc } from './SinPc'

type RespuestaEnEspera = Extract<EnEspera, { tipo: 'respuesta' }>

/** La fila de una pregunta: el proyecto, el código, el tipo y el título. */
function Fila({
  proyecto,
  codigo,
  tipo,
  titulo,
  respondida,
  senal,
  alAbrir,
}: {
  proyecto: string
  codigo: string
  tipo: string
  titulo: string
  respondida?: boolean
  senal?: React.ReactNode
  alAbrir?: () => void
}) {
  return (
    <button type="button" className={respondida ? 'q respondida' : 'q'} onClick={alAbrir} disabled={!alAbrir}>
      <span className="linea">
        <span>{proyecto}</span>
        <span className="cuenta">{codigo}</span>
        <span>{tipo}</span>
        {senal}
      </span>
      <span className="titulo-q">{titulo}</span>
    </button>
  )
}

export function Bandeja({
  preguntas,
  cola,
  filtro,
  sinPc,
  cargando,
  alFiltrar,
  alAbrir,
  alReintentar,
  alDescartar,
}: {
  preguntas: PreguntaEntera[] | null
  cola: EnEspera[]
  /** El proyecto elegido arriba (su id); null, todos. Lo guarda la app: sigue al volver de una pregunta. */
  filtro: string | null
  sinPc: number | null
  cargando: boolean
  alFiltrar: (proyecto: string | null) => void
  alAbrir: (q: PreguntaEntera) => void
  alReintentar: () => void
  alDescartar: (id: string) => void
}) {
  const enCola = cola.filter((e): e is RespuestaEnEspera => e.tipo === 'respuesta')
  const esperando = (q: PreguntaEntera) =>
    enCola.find((e) => e.proyecto.id === q.proyecto.id && e.codigo === q.codigo)
  // Las que van en la cola se ven entre las respondidas, con su señal; la pregunta sigue abriéndose.
  const todas = (preguntas ?? []).filter((q) => !esperando(q))
  const proyectos = new Map<string, { nombre: string; cuenta: number }>()
  for (const q of todas) {
    const p = proyectos.get(q.proyecto.id) ?? { nombre: q.proyecto.nombre, cuenta: 0 }
    p.cuenta++
    proyectos.set(q.proyecto.id, p)
  }
  const elegido = filtro && proyectos.has(filtro) ? filtro : null
  const visibles = todas.filter((q) => !elegido || q.proyecto.id === elegido)
  const colaVisible = enCola.filter((e) => !elegido || e.proyecto.id === elegido)
  const frenan = visibles.filter((q) => q.estado !== 'respondida' && q.frena)
  const sinResponder = visibles.filter((q) => q.estado !== 'respondida' && !q.frena)
  const respondidas = visibles.filter((q) => q.estado === 'respondida')
  const pregDe = (e: RespuestaEnEspera) =>
    preguntas?.find((q) => q.proyecto.id === e.proyecto.id && q.codigo === e.codigo)
  const nada = preguntas !== null && visibles.length === 0 && colaVisible.length === 0

  const fila = (q: PreguntaEntera) => (
    <Fila
      key={`${q.proyecto.id}:${q.codigo}`}
      proyecto={q.proyecto.nombre}
      codigo={q.codigo}
      tipo={q.tipo}
      titulo={q.pregunta}
      respondida={q.estado === 'respondida'}
      senal={q.sinContar && <span className="derecha senal ambar">Su archivo no cuenta</span>}
      alAbrir={() => alAbrir(q)}
    />
  )

  return (
    <div className="pantalla con-abajo">
      <header className="cab-cel">
        <h1>Bandeja</h1>
      </header>
      <div className="cuerpo-cel">
        {sinPc !== null && <SinPc hora={sinPc} ocupado={cargando} alReintentar={alReintentar} enEspera />}
        {proyectos.size > 1 && (
          <div className="filtros filtros-cel">
            <button
              type="button"
              className={elegido ? 'filtro' : 'filtro elegido'}
              onClick={() => alFiltrar(null)}
            >
              Todos <span className="cuenta">{todas.length}</span>
            </button>
            {[...proyectos].map(([id, p]) => (
              <button
                key={id}
                type="button"
                className={elegido === id ? 'filtro elegido' : 'filtro'}
                onClick={() => alFiltrar(id)}
              >
                {p.nombre} <span className="cuenta">{p.cuenta}</span>
              </button>
            ))}
          </div>
        )}
        {preguntas === null && cargando && <p className="gris">Buscando tu PC…</p>}
        {nada && (
          <div className="recuadro vacio">
            <strong>Nada te espera</strong>
            <span>Cuando la IA te pregunte algo en un proyecto, aparece aquí.</span>
          </div>
        )}
        {frenan.length > 0 && (
          <section className="grupo-q">
            <h2 className="bloque-titulo">
              Frenan <span className="cuenta frena">{frenan.length}</span>
            </h2>
            <div>{frenan.map(fila)}</div>
          </section>
        )}
        {sinResponder.length > 0 && (
          <section className="grupo-q">
            <h2 className="bloque-titulo">
              Sin responder <span className="cuenta">{sinResponder.length}</span>
            </h2>
            <div>{sinResponder.map(fila)}</div>
          </section>
        )}
        {(respondidas.length > 0 || colaVisible.length > 0) && (
          <section className="grupo-q">
            <h2 className="bloque-titulo">
              Respondidas, sin procesar{' '}
              <span className="cuenta">{respondidas.length + colaVisible.length}</span>
            </h2>
            <div>
              {colaVisible.map((e) => {
                const q = pregDe(e)
                return (
                  <div key={e.id} className="en-cola">
                    <Fila
                      proyecto={e.proyecto.nombre}
                      codigo={e.codigo}
                      tipo={e.tipoPregunta}
                      titulo={e.pregunta}
                      respondida
                      senal={
                        e.problema ? (
                          <span className="derecha senal ambar">No se guardó</span>
                        ) : (
                          <span className="derecha senal">
                            <Icono nombre="reloj" />
                            En espera
                          </span>
                        )
                      }
                      alAbrir={q && (!e.problema || e.sinContar) ? () => alAbrir(q) : undefined}
                    />
                    {e.problema && (
                      <div className="problema-cola">
                        <span>{e.problema}</span>
                        <button
                          type="button"
                          className="boton sin-fondo chico"
                          onClick={() => alDescartar(e.id)}
                        >
                          Descartar
                        </button>
                      </div>
                    )}
                  </div>
                )
              })}
              {respondidas.map(fila)}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
