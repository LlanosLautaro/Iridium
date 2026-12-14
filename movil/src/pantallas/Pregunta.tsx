// Una pregunta (maqueta `movil-bandeja` › una decisión, una prueba): el código, el tipo y si frena; el título; «Qué se
// decide» (D-325); «Mostrar detalles» con el contexto; y la respuesta, con lo mismo que en la PC: las opciones con la recomendada, Otro
// y una nota (cada opción con lo que cambia); las casillas de una prueba con su nota, y Aprobar provisionalmente. El botón de abajo queda fijo. Lo
// escrito y no mandado se guarda en el celular al volver. Lo que cita y se mira (T-250), entre los detalles y la
// respuesta: las maquetas por su nombre y los sitios con su vista previa. Debajo, lo que ya comprobó otra IA (T-262):
// quién, cuántos criterios andan y cada uno con su marca; las casillas del usuario, con «Lo que te toca a ti».
import type {
  BorradorCelular,
  CitadoCelular,
  ComprobadoCelular,
  PreguntaEntera,
  SeDecideCelular,
} from '@iridium/src/compartido/celular'
import { OTRO, puedeEnviar } from '@iridium/src/compartido/respuestas'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import { useEffect, useRef, useState } from 'react'
import { guardarBorrador, leerBorrador } from '../guardado'
import { SinPc } from './SinPc'

/**
 * Lo comprobado por el evaluador aparte (T-262, D-341), con la pieza «Lo comprobado» de la PC: quién lo comprobó,
 * cuántos andan y cuántos quedan para el usuario, y cada criterio con ✓ o ✕ y su porqué. Las capturas se ven en la PC.
 */
function LoComprobado({ c }: { c: ComprobadoCelular }) {
  if (c.falta)
    return (
      <div className="comprobado-q comprobado-cel">
        <div className="cab-citado">
          <span className="que">Lo comprobado</span>
          <span>No se encontró el informe</span>
        </div>
      </div>
    )
  const anda = c.criterios.filter((x) => x.anda).length
  const fotos = c.capturas === 1 ? '1 captura' : `${c.capturas} capturas`
  return (
    <div className="comprobado-q comprobado-cel">
      <div className="cab-citado">
        <span className="que">
          {c.otraIa ? 'Lo comprobó otra IA' : 'Lo comprobó la misma IA que lo hizo'}
        </span>
        <span>
          {anda} de {c.criterios.length} andan
          {c.paraVos > 0 && ` · ${c.paraVos} ${c.paraVos === 1 ? 'queda' : 'quedan'} para ti`}
        </span>
      </div>
      <ul className="criterios-comprobados" aria-label="Lo comprobado">
        {c.criterios.map((x) => (
          <li key={`${x.texto}·${x.nota}`} className={`criterio-comprobado ${x.anda ? 'anda' : 'falla'}`}>
            <span className="marca" aria-hidden="true">
              {x.anda ? '✓' : '✕'}
            </span>
            <span className="texto-criterio">
              {x.texto}
              {x.nota && <span className="nota-criterio">{x.nota}</span>}
            </span>
          </li>
        ))}
      </ul>
      {(c.capturas > 0 || c.fecha) && (
        <span className="donde-comprobado">
          {[c.fecha, c.capturas > 0 && `${fotos}, en la Bandeja de la PC`].filter(Boolean).join(' · ')}
        </span>
      )}
    </div>
  )
}

/** El borrador vacío con tantas casillas como la pregunta. */
export function borradorVacio(puntos: number): BorradorCelular {
  return {
    opcion: null,
    otro: '',
    nota: '',
    marcas: Array.from({ length: puntos }, () => false),
    notas: Array.from({ length: puntos }, () => ''),
  }
}

/** Lo que se muestra al abrir: lo dejado en el celular, lo guardado en la PC o vacío. */
function inicial(q: PreguntaEntera, local: BorradorCelular | null): BorradorCelular {
  const b = local ?? q.borrador
  const n = q.puntos.length
  const ajustar = <T,>(xs: T[], vacio: T) => Array.from({ length: n }, (_, i) => xs[i] ?? vacio)
  return { ...b, marcas: ajustar(b.marcas, false), notas: ajustar(b.notas, '') }
}

/**
 * Lo citado a la vista en el celular (T-222, T-250): las maquetas de Diseño por su nombre (vivas, solo en la PC) y los
 * sitios con la Vista previa de un enlace (PZ-17); tocar un sitio lo abre en el navegador del celular.
 */
/**
 * Lo que se aprueba (T-161, pieza «Lo que se decide» de la PC): el documento o la sección que cita `Decide:`, en texto,
 * hasta una altura; «Mostrar todo» lo abre ahí mismo. Lo que pasó del tope se lee en la PC.
 */
function LoQueSeDecide({ s }: { s: SeDecideCelular }) {
  const [abierto, setAbierto] = useState(false)
  // Lo corto entra entero: «Mostrar todo» solo si pasa de la altura del cuadro (unos doce renglones).
  const largo = s.cortado || s.texto.length > 600 || s.texto.split('\n').length > 12
  return (
    <div className="se-decide se-decide-cel">
      <div className="cab-citado">
        <span className="que">{s.titulo || 'Lo que se aprueba'}</span>
        <code title={s.etiqueta}>{s.etiqueta.split(' › ')[0]}</code>
      </div>
      <p className={abierto || !largo ? 'cuadro-se-decide abierto' : 'cuadro-se-decide cerrado'}>{s.texto}</p>
      {largo && (
        <div className="pie-se-decide">
          <button
            type="button"
            className="boton sin-fondo chico"
            aria-expanded={abierto}
            onClick={() => setAbierto((a) => !a)}
          >
            <Icono nombre="chev" style={abierto ? { transform: 'rotate(90deg)' } : undefined} />
            {abierto ? 'Mostrar menos' : 'Mostrar todo'}
          </button>
          {s.cortado && abierto && <span>Es largo: lo que sigue, en la PC.</span>}
        </div>
      )}
    </div>
  )
}

function LoCitado({ c }: { c: CitadoCelular }) {
  return (
    <div className="citado-q citado-cel">
      {c.maquetas.length > 0 && (
        <ul className="maquetas-cel" aria-label="Maquetas citadas">
          {c.maquetas.map((m) => (
            <li key={`${m.falta}-${m.nombre}`} className={m.falta ? 'falta' : undefined}>
              <span className="maqueta-cel" aria-hidden="true">
                <Icono nombre="diseno" />
              </span>
              {m.falta ? (
                <span className="nombre-maqueta-cel">
                  No se encontró la maqueta: puede que haya cambiado de nombre
                </span>
              ) : (
                <span className="nombre-maqueta-cel">
                  <strong>{m.nombre}</strong>
                  <span className="donde">Maqueta · se ve viva en Diseño, en la PC</span>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      {c.sitios.map((s) => (
        <a
          key={s.url}
          className={s.titulo ? 'nota-vista sitio-citado' : 'nota-vista sitio-citado sin-vista'}
          href={s.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {s.imagen ? (
            <img src={s.imagen} alt="" />
          ) : (
            <span className="sin-imagen" aria-hidden="true">
              {s.titulo ? (s.sitio[0] ?? '?').toUpperCase() : <Icono nombre="abrir" />}
            </span>
          )}
          <div className="vista-texto">
            <span className="vista-titulo">{s.titulo ?? s.url}</span>
            {s.descripcion && <span className="vista-descripcion">{s.descripcion}</span>}
            <span className="vista-sitio">{s.sitio}</span>
          </div>
        </a>
      ))}
    </div>
  )
}

export function Pregunta({
  q,
  enEspera,
  sinPc,
  cargando,
  alVolver,
  alReintentar,
  alEnviar,
}: {
  q: PreguntaEntera
  /** Ya va una respuesta suya en la cola. */
  enEspera: boolean
  sinPc: number | null
  cargando: boolean
  alVolver: () => void
  alReintentar: () => void
  alEnviar: (b: BorradorCelular, provisional: boolean) => void
}) {
  const [b, setB] = useState<BorradorCelular | null>(null)
  const [detalles, setDetalles] = useState(false)
  const clave = `${q.proyecto.id}:${q.codigo}`
  const ultimo = useRef<BorradorCelular | null>(null)
  ultimo.current = b

  // biome-ignore lint/correctness/useExhaustiveDependencies: solo al abrir otra pregunta (su clave), no al llegar datos nuevos.
  useEffect(() => {
    let vivo = true
    void leerBorrador(clave).then((local) => {
      if (vivo) setB(inicial(q, local))
    })
    return () => {
      vivo = false
      // Al volver sin mandar, lo escrito queda en el celular.
      if (ultimo.current) void guardarBorrador(clave, ultimo.current)
    }
  }, [clave])

  const cambiar = (c: Partial<BorradorCelular>) => setB((x) => (x ? { ...x, ...c } : x))
  const esPrueba = q.puntos.length > 0
  const listo = b !== null && puedeEnviar(b, q)
  const enviar = (provisional: boolean) => {
    if (!b) return
    ultimo.current = null
    alEnviar(b, provisional)
  }

  return (
    <div className="pantalla">
      <header className="cab-cel">
        <button type="button" className="boton solo-icono volver" aria-label="Volver" onClick={alVolver}>
          <Icono nombre="izquierda" />
        </button>
        <h1 className="chico">{q.proyecto.nombre}</h1>
      </header>
      <div className="cuerpo-cel">
        {sinPc !== null && <SinPc hora={sinPc} ocupado={cargando} alReintentar={alReintentar} />}
        <div className="cab-preg">
          <span className="linea">
            <span className="cuenta">{q.codigo}</span>
            <span>{q.tipo}</span>
            {q.frena && <span className="senal ambar">Frena</span>}
            {q.frente && <span>{q.frente}</span>}
          </span>
          <h2>{q.pregunta}</h2>
          {q.decide && (
            <div className="decide">
              <span className="rotulo">Qué se decide</span>
              <p>{q.decide}</p>
            </div>
          )}
          {q.seDecide && <LoQueSeDecide s={q.seDecide} />}
          {q.contexto && (
            <button
              type="button"
              className="boton sin-fondo chico detalles"
              aria-expanded={detalles}
              onClick={() => setDetalles((d) => !d)}
            >
              <Icono nombre="chev" style={detalles ? { transform: 'rotate(90deg)' } : undefined} />
              {detalles ? 'Ocultar detalles' : 'Mostrar detalles'}
            </button>
          )}
          {detalles && <p className="contexto">{q.contexto}</p>}
        </div>
        {q.citado && <LoCitado c={q.citado} />}
        {q.comprobado && <LoComprobado c={q.comprobado} />}
        {(enEspera || q.estado === 'respondida') && (
          <div className="recuadro" role="status">
            <Icono nombre={enEspera ? 'reloj' : 'info'} />
            <div className="cuerpo-recuadro">
              <strong>{enEspera ? 'Tu respuesta está en espera' : 'Ya la respondiste'}</strong>
              <span>
                {enEspera
                  ? 'Se manda sola cuando la PC responda. Si la cambias, va la nueva.'
                  : 'La IA todavía no la procesó: si la cambias, reemplaza la anterior.'}
              </span>
            </div>
          </div>
        )}
        {b && q.opciones.length > 0 && (
          <div className="opciones opciones-cel" role="radiogroup" aria-label="Opciones">
            {q.opciones.map((o) => (
              <label key={o.letra} className="opcion">
                <input
                  type="radio"
                  name={`op-${q.codigo}`}
                  checked={b.opcion === o.letra}
                  onChange={() => cambiar({ opcion: o.letra })}
                />
                <span>
                  {o.letra}) {o.texto}
                  {o.recomendada && (
                    <>
                      {' '}
                      <span className="estrella" title="Recomendada">
                        ★
                      </span>
                    </>
                  )}
                  {o.cambia && <span className="cambia">{o.cambia}</span>}
                </span>
              </label>
            ))}
            <label className="opcion">
              <input
                type="radio"
                name={`op-${q.codigo}`}
                checked={b.opcion === OTRO}
                onChange={() => cambiar({ opcion: OTRO })}
              />
              <span>Otro</span>
            </label>
            {b.opcion === OTRO && (
              <textarea
                className="area"
                aria-label="Otro"
                placeholder="Lo que prefieres, con tus palabras"
                value={b.otro}
                onChange={(e) => cambiar({ otro: e.target.value })}
              />
            )}
          </div>
        )}
        {b && esPrueba && q.comprobado && !q.comprobado.falta && (
          <div className="cab-citado te-toca">
            <span className="que">Lo que te toca a ti</span>
          </div>
        )}
        {b && esPrueba && (
          <div className="casillas-cel">
            {q.puntos.map((p, i) => (
              <div key={p} className="item-prueba">
                <label className="casilla">
                  <input
                    type="checkbox"
                    checked={b.marcas[i] ?? false}
                    onChange={(e) =>
                      cambiar({ marcas: b.marcas.map((m, j) => (j === i ? e.target.checked : m)) })
                    }
                  />
                  <span>{p}</span>
                </label>
                <input
                  className="campo chico"
                  aria-label={`Nota de «${p}»`}
                  placeholder="Nota, si falló"
                  value={b.notas[i] ?? ''}
                  onChange={(e) => cambiar({ notas: b.notas.map((n, j) => (j === i ? e.target.value : n)) })}
                />
              </div>
            ))}
          </div>
        )}
        {b && (
          <label className="etiqueta-campo">
            {q.opciones.length === 0 && !esPrueba ? 'Tu respuesta' : 'Nota'}
            <textarea
              className="area"
              placeholder={q.opciones.length === 0 && !esPrueba ? '' : 'Opcional'}
              value={b.nota}
              onChange={(e) => cambiar({ nota: e.target.value })}
            />
          </label>
        )}
      </div>
      <div className="pie-cel">
        {esPrueba && (
          <button type="button" className="boton secundario" disabled={!b} onClick={() => enviar(true)}>
            Aprobar provisionalmente
          </button>
        )}
        <button type="button" className="boton principal" disabled={!listo} onClick={() => enviar(false)}>
          Enviar
        </button>
      </div>
    </div>
  )
}
