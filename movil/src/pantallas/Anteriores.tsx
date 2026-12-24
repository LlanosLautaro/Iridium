// El reloj de la conversación (T-267, maqueta `movil-chat`): las conversaciones guardadas del proyecto, la más nueva
// primero, como la lista de anteriores de la PC (H-17), y una de ellas abierta para leer. «Seguir esta conversación»
// (T-320) la vuelve la de ahora, también en la ventana de la PC; la de un frente terminado solo se lee. Arriba de la
// lista, los frentes que trabajan en paralelo: tocar uno abre su conversación en vivo.
import type {
  AnteriorCelular,
  FrenteEnParalelo,
  LeidaCelular,
  ProyectoCelular,
} from '@iridium/src/compartido/celular'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import { useEffect, useRef } from 'react'
import { horaDe } from '../celular'
import { Entradas, type ImagenesDelChat } from './Conversacion'
import { SinPc } from './SinPc'

/** La línea de debajo del título de una conversación de la lista: cuándo, y si la empezó Iridium solo o un frente. */
export function detalleDeAnterior(a: AnteriorCelular, ahora = Date.now()): string {
  const partes = [horaDe(a.modificada, ahora)]
  if (a.paralelo) partes.push(`en paralelo: ${a.paralelo}`)
  if (a.sola) partes.push('la empezó Iridium solo')
  return partes.join(' · ')
}

export function Anteriores({
  fila,
  lista,
  frentes,
  sinPc,
  cargando,
  alVolver,
  alReintentar,
  alAbrir,
  alAbrirFrente,
}: {
  fila: ProyectoCelular
  /** null mientras llega; `vieja`, la Iridium de la PC todavía no las da. */
  lista: AnteriorCelular[] | null | 'vieja'
  /** Los que trabajan ahora en una copia en paralelo. */
  frentes: FrenteEnParalelo[]
  sinPc: number | null
  cargando: boolean
  alVolver: () => void
  alReintentar: () => void
  alAbrir: (a: AnteriorCelular) => void
  alAbrirFrente: (f: FrenteEnParalelo) => void
}) {
  return (
    <div className="pantalla">
      <header className="cab-cel">
        <button type="button" className="boton solo-icono volver" aria-label="Volver" onClick={alVolver}>
          <Icono nombre="izquierda" />
        </button>
        <span className="nombre-conv">
          <b>Conversaciones</b>
          <span>{fila.nombre}</span>
        </span>
      </header>
      {sinPc !== null && (
        <div className="aviso-cel">
          <SinPc hora={sinPc} ocupado={cargando} alReintentar={alReintentar} />
        </div>
      )}
      <div className="cuerpo-cel">
        {frentes.length > 0 && (
          <section>
            <h2 className="rotulo-conv">Frentes en paralelo</h2>
            <ul className="proyectos anteriores-conv">
              {frentes.map((f) => (
                <li key={f.clave}>
                  <button type="button" className="proy" onClick={() => alAbrirFrente(f)}>
                    <span className="cuerpo-p">
                      <span className="nombre">{f.nombre}</span>
                      {f.sola && <span className="linea">lo abrió Iridium solo</span>}
                      {f.trabajando && sinPc === null ? (
                        <span className="senal verde trabaja">
                          <Icono nombre="sync" gira />
                          <span>Trabajando</span>
                        </span>
                      ) : (
                        <span className="linea">{f.trabajando ? 'Trabajaba la última vez' : 'Quieto'}</span>
                      )}
                    </span>
                    <Icono nombre="izquierda" style={{ transform: 'scaleX(-1)' }} />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
        {frentes.length > 0 && Array.isArray(lista) && <h2 className="rotulo-conv">Del proyecto</h2>}
        {lista === 'vieja' ? (
          <p className="gris vacio-conv">
            La Iridium de tu PC todavía no muestra las conversaciones anteriores en el celular. Actualízala en
            la PC (abajo a la izquierda, Actualizar) y vuelve a abrir esta pantalla.
          </p>
        ) : lista === null ? (
          <p className="gris">{sinPc === null ? 'Cargando…' : 'Sin la PC no se ven las anteriores.'}</p>
        ) : lista.length === 0 ? (
          <p className="gris vacio-conv">
            {fila.general
              ? 'Todavía no hay conversaciones.'
              : 'Este proyecto todavía no tiene conversaciones.'}
          </p>
        ) : (
          <ul className="proyectos anteriores-conv">
            {lista.map((a) => (
              <li key={a.id}>
                <button type="button" className="proy" onClick={() => alAbrir(a)}>
                  <span className="cuerpo-p">
                    <span className="nombre">{a.titulo}</span>
                    <span className="linea">{detalleDeAnterior(a)}</span>
                    {a.trabajando && (
                      <span className="senal verde trabaja">
                        <Icono nombre="sync" gira />
                        <span>Trabajando</span>
                      </span>
                    )}
                    {a.actual && <span className="actual-conv">La de ahora: aquí le escribes</span>}
                  </span>
                  <Icono nombre="izquierda" style={{ transform: 'scaleX(-1)' }} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export function Leida({
  fila,
  anterior,
  datos,
  sinPc,
  cargando,
  siguiendo,
  error,
  imagenes,
  alSeguir,
  alVolver,
  alReintentar,
}: {
  fila: ProyectoCelular
  /** La fila de la lista que se tocó: el título y la hora se ven mientras llega lo demás. */
  anterior: AnteriorCelular
  /** null mientras llega; `no-esta`, la PC ya no la tiene. */
  datos: LeidaCelular | null | 'no-esta'
  imagenes: ImagenesDelChat
  sinPc: number | null
  cargando: boolean
  /** Se le está pidiendo a la PC que siga esta. */
  siguiendo: boolean
  /** Por qué no se pudo seguir. */
  error: string | null
  alSeguir: () => void
  alVolver: () => void
  alReintentar: () => void
}) {
  const hilo = useRef<HTMLDivElement>(null)
  const l = datos === 'no-esta' ? null : datos
  // Abre en lo último, como la conversación.
  useEffect(() => {
    const h = hilo.current
    if (h && l) h.scrollTop = h.scrollHeight
  }, [l])
  return (
    <div className="pantalla">
      <header className="cab-cel">
        <button type="button" className="boton solo-icono volver" aria-label="Volver" onClick={alVolver}>
          <Icono nombre="izquierda" />
        </button>
        <span className="nombre-conv">
          <b>{l?.titulo ?? anterior.titulo}</b>
          <span>
            {fila.nombre} · {horaDe(l?.modificada ?? anterior.modificada)}
          </span>
        </span>
      </header>
      {sinPc !== null && (
        <div className="aviso-cel">
          <SinPc hora={sinPc} ocupado={cargando} alReintentar={alReintentar} />
        </div>
      )}
      <div className="hilo" ref={hilo}>
        {datos === 'no-esta' && <p className="gris vacio-conv">Esta conversación ya no está en la PC.</p>}
        {datos === null && sinPc === null && <p className="gris vacio-conv">Cargando…</p>}
        {l?.hayAnteriores && <span className="anteriores">Lo anterior se lee en la PC</span>}
        {l && <Entradas entradas={l.entradas} quien={l.quien} enVivo={false} imagenes={imagenes} />}
      </div>
      {datos !== 'no-esta' && (
        <div className="pie-leida">
          {error && <p className="error-leida">{error}</p>}
          {l?.seSigue ? (
            <>
              <button
                type="button"
                className="boton principal"
                disabled={siguiendo || sinPc !== null}
                onClick={alSeguir}
              >
                Seguir esta conversación
              </button>
              <p>Pasa a ser la de ahora, también en la PC. La otra queda en el reloj.</p>
            </>
          ) : (l?.paralelo ?? anterior.paralelo) ? (
            <p>Es de un frente en paralelo que ya terminó: se lee, no se sigue.</p>
          ) : (
            l && (
              <p>Aquí se lee. Para seguirla, elígela en la PC; lo que escribas en Chat va a la de ahora.</p>
            )
          )}
        </div>
      )}
    </div>
  )
}
