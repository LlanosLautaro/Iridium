// El reloj de la conversación (T-267, maqueta `movil-chat`): las conversaciones guardadas del proyecto, la más nueva
// primero, como la lista de anteriores de la PC (H-17), y una de ellas abierta para leer. Desde el celular se leen: se
// le escribe solo a la de ahora (la que tiene abierta la PC), así lo que mandás nunca cambia de conversación la
// ventana de la PC; para seguir una vieja, se elige en la PC.
import type { AnteriorCelular, LeidaCelular, ProyectoCelular } from '@iridium/src/compartido/celular'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import { useEffect, useRef } from 'react'
import { horaDe } from '../celular'
import { Entradas } from './Conversacion'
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
  sinPc,
  cargando,
  alVolver,
  alReintentar,
  alAbrir,
}: {
  fila: ProyectoCelular
  /** null mientras llega; `vieja`, la Iridium de la PC todavía no las da. */
  lista: AnteriorCelular[] | null | 'vieja'
  sinPc: number | null
  cargando: boolean
  alVolver: () => void
  alReintentar: () => void
  alAbrir: (a: AnteriorCelular) => void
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
        {lista === 'vieja' ? (
          <p className="gris vacio-conv">
            La Iridium de tu PC todavía no muestra las conversaciones anteriores en el celular. Actualízala en
            la PC (abajo a la izquierda, Actualizar) y vuelve a abrir esta pantalla.
          </p>
        ) : lista === null ? (
          <p className="gris">{sinPc === null ? 'Cargando…' : 'Sin la PC no se ven las anteriores.'}</p>
        ) : lista.length === 0 ? (
          <p className="gris vacio-conv">Este proyecto todavía no tiene conversaciones.</p>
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
  alVolver,
  alReintentar,
}: {
  fila: ProyectoCelular
  /** La fila de la lista que se tocó: el título y la hora se ven mientras llega lo demás. */
  anterior: AnteriorCelular
  /** null mientras llega; `no-esta`, la PC ya no la tiene. */
  datos: LeidaCelular | null | 'no-esta'
  sinPc: number | null
  cargando: boolean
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
        {l && <Entradas entradas={l.entradas} quien={l.quien} enVivo={false} />}
      </div>
      {datos !== 'no-esta' && (
        <p className="pie-leida">
          Aquí se lee. Para seguirla, elígela en la PC; lo que escribas en Conversación va a la de ahora.
        </p>
      )}
    </div>
  )
}
