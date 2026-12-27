// Ajustes › Capacidades › Avance solo (frente Frentes, FS-2, D-177, D-217, D-220; En paralelo, PA-1): el interruptor,
// cómo empiezan los proyectos nuevos, con qué modelo (OpenAI, T-177, D-252) y sus condiciones. Apagado, solo se ve el interruptor (R-135). Se guarda solo; un número fuera de rango vuelve
// al anterior.
import { useEffect, useState } from 'react'
import {
  type AjusteAvance,
  ajustePreferido,
  esDeCodex,
  type GastoTamanos,
  PREFIJO_CODEX,
  type TamanoPaso,
} from '../../../compartido/puente'
import { usarEstado } from '../../estado'
import { EstadoDelAvance } from '../../secciones/proyectos/EstadoDelAvance'
import { Icono } from '../../ui/Icono'
import type { PropsSeccion } from '../Ajustes'
import { Ajuste } from './Ajuste'

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/

/** Cómo se ve un plan: «Pro», «Max 5x» (D-366; como `core/tamanos` › `nombreDelPlan`). */
const nombrePlan = (plan: string) =>
  plan
    .split('-')
    .map((x) => x.charAt(0).toUpperCase() + x.slice(1))
    .join(' ')

/** Los límites de `core/avance.ts` (LIMITES_AVANCE): la ventana no importa del proceso principal. */
const LIMITES = {
  minutosSinUsar: { minimo: 1, maximo: 240 },
  libre: { minimo: 0, maximo: 90 },
  semana: { minimo: 10, maximo: 100 },
  aLaVez: { minimo: 1, maximo: 4 },
} as const

const TAMANOS: { id: TamanoPaso; nombre: string }[] = [
  { id: 'chico', nombre: 'Chicos' },
  { id: 'mediano', nombre: 'Medianos' },
  { id: 'grande', nombre: 'Grandes' },
]

/**
 * Lo que gastó de verdad cada tamaño (T-122): la mediana de los pasos que sirven para medir, de los últimos 7 días, y el
 * aviso si no coincide con lo que dice el framework. Sin ningún paso medido, nada.
 */
export function GastoDeTamanos({ gasto }: { gasto: GastoTamanos | undefined }) {
  if (!gasto || gasto.desde === null) return null
  const nombre = (t: TamanoPaso) => TAMANOS.find((x) => x.id === t)?.nombre.toLowerCase() ?? t
  const partes = gasto.porTamano
    .filter((p) => p.pasos > 0)
    .map((p) =>
      p.veredicto === 'pocos'
        ? `${nombre(p.tamano)}: ${p.pasos === 1 ? 'un paso' : `${p.pasos} pasos`}, pocos para medir`
        : `${nombre(p.tamano)} ${p.mediana} % (${p.pasos} pasos)`,
    )
  // Lo que pide libre cada tamaño para empezar (D-299): de lo medido, o el número de siempre.
  const pide = gasto.porTamano.map(
    (p) => `${nombre(p.tamano)} ${p.reserva} %${p.medida ? '' : ' (sin medidas)'}`,
  )
  // Lo medido es del plan de hoy (T-213): lo del otro plan queda guardado para cuando vuelvas a él. Lo de Codex va
  // aparte, en su ventana y con su plan (T-227): el plan llega como «codex:plus».
  const deCodex = gasto.ia === 'codex'
  const plan = gasto.plan?.replace(/^codex:/, '') ?? null
  const cuando = plan
    ? `con tu plan ${nombrePlan(plan)}${deCodex ? ' de Codex' : ''} (los últimos 10 de cada tamaño; lo de otro plan queda guardado)`
    : 'en los últimos 7 días'
  const periodo = deCodex ? 'del período de Codex' : 'del período'
  return (
    <div className="gasto-tamanos" data-ia={deCodex ? 'codex' : 'claude'}>
      <span className="expl">
        {deCodex ? 'Con Codex, lo' : 'Lo'} que gasta un paso solo, {cuando}: {partes.join(' · ')} {periodo}.
        Cuenta los que trabajaron sin ti; los que van a la vez se reparten lo gastado según cuánto duró cada
        uno.
      </span>
      <span className="expl">
        Para empezar uno, pide que quede libre {periodo}: {pide.join(' · ')}. Con 2 pasos medidos, el doble de
        lo que más gastó.
      </span>
      {gasto.aviso && (
        <div className="recuadro aviso" role="note">
          <Icono nombre="espera" />
          <div className="cuerpo-recuadro">
            <strong>{gasto.aviso}</strong>
            {gasto.excedidos.slice(0, 3).map((e) => (
              <span key={e.cuando}>
                «{e.texto}» ({e.tamano}) gastó {e.gasto} %
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/** Un número del ajuste: se escribe libre y se guarda al salir si está en rango; si no, vuelve al guardado. */
function Numero({
  valor,
  limites,
  etiqueta,
  apagado,
  guardar,
}: {
  valor: number
  limites: { minimo: number; maximo: number }
  etiqueta: string
  apagado: boolean
  guardar: (n: number) => Promise<boolean>
}) {
  const [texto, setTexto] = useState(String(valor))
  useEffect(() => setTexto(String(valor)), [valor])
  const fijar = () => {
    const n = Number(texto)
    if (!Number.isInteger(n) || n < limites.minimo || n > limites.maximo || n === valor) {
      setTexto(String(valor))
      return
    }
    void guardar(n).then((ok) => !ok && setTexto(String(valor)))
  }
  return (
    <input
      type="number"
      className="campo chico numero"
      min={limites.minimo}
      max={limites.maximo}
      value={texto}
      disabled={apagado}
      aria-label={etiqueta}
      onChange={(e) => setTexto(e.target.value)}
      onBlur={fijar}
      onKeyDown={(e) => e.key === 'Enter' && fijar()}
    />
  )
}

export function AvanceSolo({ cambiar }: PropsSeccion) {
  const a = usarEstado((s) => s.preferencias.avanceSolo)
  const gasto = usarEstado((s) => s.arranque?.tamanos)
  // Lo de Codex, aparte (T-227): se ve solo con algún paso de Codex medido.
  const gastoCodex = usarEstado((s) => s.arranque?.tamanosCodex)
  // Con qué modelo (D-252): los que ofrece hoy la verificación, los de Claude y, con Codex en la PC, los de Codex.
  const modelos = usarEstado((s) => (s.motor.tipo === 'listo' ? s.motor.modelos : s.motor.modelosCodex)) ?? []
  const noContesta = usarEstado((s) => s.motor.codexFalla !== undefined)
  const codexFalla = noContesta && esDeCodex(a.modelo)
  const deClaude = modelos.filter((m) => m.motor !== 'codex' && m.id !== 'default')
  const deCodex = modelos.filter((m) => m.motor === 'codex')
  const noEsta = a.modelo !== null && modelos.length > 0 && !modelos.some((m) => m.id === a.modelo)
  // Sin uno elegido acá, el preferido de Ajustes › IA (T-229).
  const preferida = usarEstado((s) => s.preferencias.iaPreferida)
  const modeloQueUsa =
    a.modelo ?? ajustePreferido(preferida, modelos.length > 0 && !noContesta ? modelos : null).modelo
  const poner = (cambio: Partial<AjusteAvance>) => cambiar({ avanceSolo: { ...a, ...cambio } })
  const apagado = !a.prendido
  const horario = a.horario ?? { desde: '23:00', hasta: '07:00' }
  const [desde, setDesde] = useState(horario.desde)
  const [hasta, setHasta] = useState(horario.hasta)
  useEffect(() => {
    setDesde(horario.desde)
    setHasta(horario.hasta)
  }, [horario.desde, horario.hasta])
  const ponerHora = (cual: 'desde' | 'hasta', valor: string) => {
    ;(cual === 'desde' ? setDesde : setHasta)(valor)
    if (HORA.test(valor)) void poner({ horario: { ...horario, [cual]: valor } })
  }
  return (
    <Ajuste
      titulo="Avance solo"
      detalle="Si la IA se pone a trabajar sola en los proyectos que no estás usando"
      id="ajuste-avance"
      clase={apagado ? 'avance-solo apagado' : 'avance-solo'}
    >
      <label className="interruptor">
        <input
          type="checkbox"
          role="switch"
          aria-checked={a.prendido}
          aria-labelledby="ajuste-avance"
          checked={a.prendido}
          onChange={(e) => void poner({ prendido: e.target.checked })}
        />
        {a.prendido ? 'Prendido' : 'Apagado'}
      </label>
      <EstadoDelAvance />
      {a.prendido && (
        <>
          {/* R-176: en grupos con su rótulo, cada fila «qué · control» alineada. */}
          <section className="grupo-avance" aria-labelledby="avance-con-que">
            <h4 id="avance-con-que">Con qué</h4>
            <div className="filas-avance">
              <label className="rot" htmlFor="modelo-avance">
                Trabaja con
              </label>
              <div className="fila-cond">
                <select
                  id="modelo-avance"
                  className="selector"
                  value={a.modelo ?? ''}
                  onChange={(e) => void poner({ modelo: e.target.value || null })}
                >
                  <option value="">el preferido (Ajustes › IA)</option>
                  {deClaude.length > 0 && (
                    <optgroup label="Claude">
                      {deClaude.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.nombre}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {deCodex.length > 0 && (
                    <optgroup label="OpenAI · Codex">
                      {deCodex.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.nombre}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {noEsta && a.modelo && (
                    <option value={a.modelo}>
                      {a.modelo.replace(PREFIJO_CODEX, '')}{' '}
                      {codexFalla
                        ? '(Codex no contesta: espera a que vuelva)'
                        : '(no está: trabaja con Claude)'}
                    </option>
                  )}
                </select>
              </div>
              <span className="rot" id="avance-nuevos">
                Proyectos nuevos
              </span>
              <div
                className="fila-cond eleccion"
                role="radiogroup"
                aria-label="Los proyectos nuevos empiezan"
              >
                <label className="opcion">
                  <input
                    type="radio"
                    name="nuevos"
                    checked={!a.nuevosApagados}
                    onChange={() => void poner({ nuevosApagados: false })}
                  />
                  empiezan prendidos
                </label>
                <label className="opcion">
                  <input
                    type="radio"
                    name="nuevos"
                    checked={a.nuevosApagados}
                    onChange={() => void poner({ nuevosApagados: true })}
                  />
                  empiezan apagados
                </label>
              </div>
            </div>
          </section>
          <fieldset className="condiciones" disabled={apagado}>
            <legend className="solo-lector">Cuándo avanza sola</legend>
            <section className="grupo-avance" aria-labelledby="avance-cuantos">
              <h4 id="avance-cuantos">Cuántos a la vez</h4>
              <div className="filas-avance">
                <span className="rot">A la vez</span>
                <div className="fila-cond">
                  <Numero
                    valor={a.aLaVez}
                    limites={LIMITES.aLaVez}
                    etiqueta="Pasos a la vez"
                    apagado={apagado}
                    guardar={(n) => poner({ aLaVez: n })}
                  />
                  <span className="nota">
                    {a.frentesEnParalelo
                      ? 'IA a la vez, contando las copias'
                      : 'pasos a la vez, cada uno en un proyecto distinto'}
                  </span>
                </div>
                {/* Frentes en paralelo (T-189, D-274): dos frentes del mismo proyecto, cada uno en su copia. */}
                <span className="rot">En paralelo</span>
                <div className="fila-cond con-nota">
                  <label className="interruptor">
                    <input
                      type="checkbox"
                      role="switch"
                      aria-checked={a.frentesEnParalelo}
                      aria-describedby="nota-frentes-paralelo"
                      checked={a.frentesEnParalelo}
                      onChange={(e) => void poner({ frentesEnParalelo: e.target.checked })}
                    />
                    Frentes en paralelo
                  </label>
                  <span className="nota" id="nota-frentes-paralelo">
                    Dos frentes del mismo proyecto, cada uno en su copia; no si cambian el mismo nivel, modelo
                    o textura
                  </span>
                </div>
              </div>
            </section>
            <section className="grupo-avance" aria-labelledby="avance-cuando">
              <h4 id="avance-cuando">Cuándo</h4>
              <div className="filas-avance">
                <span className="rot">Horario</span>
                <div className="fila-cond" role="radiogroup" aria-label="Cuándo">
                  <label className="opcion">
                    <input
                      type="radio"
                      name="horario"
                      checked={a.horario === null}
                      onChange={() => void poner({ horario: null })}
                    />
                    Siempre
                  </label>
                  <label className="opcion">
                    <input
                      type="radio"
                      name="horario"
                      checked={a.horario !== null}
                      aria-label="De una hora a otra"
                      onChange={() => void poner({ horario: { desde, hasta } })}
                    />
                    De
                  </label>
                  <span className="horas">
                    <input
                      type="time"
                      className="campo chico"
                      value={desde}
                      disabled={apagado || a.horario === null}
                      aria-label="Desde qué hora"
                      onChange={(e) => ponerHora('desde', e.target.value)}
                    />
                    a
                    <input
                      type="time"
                      className="campo chico"
                      value={hasta}
                      disabled={apagado || a.horario === null}
                      aria-label="Hasta qué hora"
                      onChange={(e) => ponerHora('hasta', e.target.value)}
                    />
                  </span>
                </div>
                <span className="rot">Mientras usas Iridium</span>
                <div className="fila-cond con-nota">
                  <label className="interruptor">
                    <input
                      type="checkbox"
                      role="switch"
                      aria-checked={a.soloSinUsar}
                      checked={a.soloSinUsar}
                      onChange={(e) => void poner({ soloSinUsar: e.target.checked })}
                    />
                    Solo cuando no uso Iridium
                  </label>
                  <span className={a.soloSinUsar ? 'fila-cond' : 'fila-cond inactiva'}>
                    Después de
                    <Numero
                      valor={a.minutosSinUsar}
                      limites={LIMITES.minutosSinUsar}
                      etiqueta="Minutos sin usar Iridium"
                      apagado={apagado || !a.soloSinUsar}
                      guardar={(n) => poner({ minutosSinUsar: n })}
                    />
                    minutos sin usar Iridium
                  </span>
                </div>
              </div>
            </section>
            <section className="grupo-avance" aria-labelledby="avance-gasto">
              <h4 id="avance-gasto">Cuánto gasta</h4>
              <div className="filas-avance">
                <span className="rot">Deja libre</span>
                <div className="fila-cond">
                  <Numero
                    valor={a.libre}
                    limites={LIMITES.libre}
                    etiqueta="Porcentaje del período que deja libre"
                    apagado={apagado}
                    guardar={(n) => poner({ libre: n })}
                  />
                  % del período
                </div>
                <span className="rot">Hasta el</span>
                <div className="fila-cond">
                  <Numero
                    valor={a.semana}
                    limites={LIMITES.semana}
                    etiqueta="Porcentaje de la semana"
                    apagado={apagado}
                    guardar={(n) => poner({ semana: n })}
                  />
                  % de la semana
                </div>
                <span className="rot">Pasos que toma</span>
                <fieldset className="fila-cond tamanos">
                  <legend className="solo-lector">Tamaños</legend>
                  {TAMANOS.map((t) => (
                    <label key={t.id} className="casilla">
                      <input
                        type="checkbox"
                        checked={a.tamanos.includes(t.id)}
                        onChange={(e) =>
                          void poner({
                            tamanos: e.target.checked
                              ? TAMANOS.map((x) => x.id).filter((x) => x === t.id || a.tamanos.includes(x))
                              : a.tamanos.filter((x) => x !== t.id),
                          })
                        }
                      />
                      {t.nombre}
                    </label>
                  ))}
                </fieldset>
              </div>
              <GastoDeTamanos gasto={gasto} />
              <GastoDeTamanos gasto={gastoCodex} />
            </section>
          </fieldset>
          <section className="grupo-avance" aria-labelledby="avance-como">
            <h4 id="avance-como">Cómo elige</h4>
            <ul className="como-elige">
              <li>
                Toma los pasos que la IA marcó para seguir sola: primero tus respuestas, después lo chico más
                viejo, después el frente en curso.
              </li>
              <li>
                Hasta {a.aLaVez} a la vez, cada uno en un proyecto distinto
                {a.frentesEnParalelo
                  ? ' o en otro frente del mismo, en una copia que se borra sola al terminar'
                  : ''}
                . No toca el proyecto que estás usando.
              </li>
              <li>Un paso grande, solo con el período recién abierto. Necesita Iridium abierta.</li>
              <li>
                Cada proyecto se prende o se apaga en Ajustes › Este proyecto; los que ya existen no cambian
                al elegir cómo empiezan los nuevos.
              </li>
              {esDeCodex(modeloQueUsa) && (
                <li>
                  Con un modelo de Codex, todos los proyectos trabajan con Codex y miran su uso, no el de
                  Claude: el % del período y el de la semana valen para su único período.
                </li>
              )}
            </ul>
          </section>
        </>
      )}
    </Ajuste>
  )
}
