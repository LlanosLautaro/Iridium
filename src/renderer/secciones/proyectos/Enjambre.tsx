// El enjambre (frente En paralelo, T-197, D-284; `modulos/paralelo/ux.md` › Parte 5; rehecho con Q-419): **Enjambre**,
// en la cabecera de Proyectos, abre un cartel en el centro que dice qué hace, con su tope (de 1 a 6 IA a la vez), y se
// confirma o se cancela. Mientras corre, el botón late y dice cuántas trabajan; tocarlo abre el mismo cartel, que
// pregunta si cerrar todas las sesiones que abrió o solo dejar de tomar. Al terminar, el aviso de la grilla dice cómo.
import { useEffect, useRef, useState } from 'react'
import type { EstadoEnjambre, VistaEnjambre } from '../../../compartido/puente'
import { usarEstado } from '../../estado'
import { Icono } from '../../ui/Icono'
import { EstadoDelAvance } from './EstadoDelAvance'
import {
  datosDe,
  pasos,
  porQueNoTomo,
  porQueNoVa,
  resumenDeLaVista,
  textoDelFin,
  textoDelFreno,
} from './enjambre-textos'
import type { AvisoGrilla } from './MenuTarjeta'

/** Los límites de `core/avance.ts` (LIMITES_AVANCE.enjambre): la ventana no importa del proceso principal. */
const TOPE = { minimo: 1, maximo: 6 } as const

export function BotonEnjambre({ avisar }: { avisar: (a: AvisoGrilla) => void }) {
  const [estado, setEstado] = useState<EstadoEnjambre | null>(null)
  const [cartel, setCartel] = useState<'lanzar' | 'corriendo' | null>(null)
  /** El fin que ya se avisó (o el que había al abrir, que no se avisa): un fin más nuevo lleva su aviso. */
  const finVisto = useRef<number | null>(null)

  useEffect(() => {
    let vigente = true
    void window.iridium.enjambre().then((e) => vigente && setEstado(e))
    const dejar = window.iridium.alCambiarEnjambre(setEstado)
    return () => {
      vigente = false
      dejar()
    }
  }, [])
  // Cada fin nuevo, su aviso en la grilla; por la fecha del fin y no por «antes estaba lanzado», que se pierde si
  // termina en el acto y los dos cambios llegan juntos.
  useEffect(() => {
    if (!estado) return
    const cuando = estado.fin?.cuando ?? 0
    if (finVisto.current === null) finVisto.current = cuando
    else if (estado.fin && cuando > finVisto.current) {
      finVisto.current = cuando
      avisar(textoDelFin(estado.fin))
    }
  }, [estado, avisar])

  const activo = estado?.activo === true
  // Sin ninguna trabajando, está buscando dónde (R-182): al lanzarlo tarda unos segundos en tomar la primera.
  const buscando = activo && estado !== null && estado.trabajando === 0
  const porQue = estado && activo ? porQueNoTomo(estado.esperan, estado.freno) : ''
  // Si termina solo con el cartel de cerrarlo abierto, el cartel ya no tiene qué preguntar.
  useEffect(() => {
    if (cartel === 'corriendo' && !activo) setCartel(null)
  }, [cartel, activo])
  return (
    <>
      <button
        type="button"
        className={`boton secundario enjambre${activo ? ' activo' : ''}`}
        title={
          buscando
            ? 'El enjambre está buscando en tus proyectos qué tomar'
            : activo
              ? `El enjambre está trabajando${porQue ? `. No tomó: ${porQue}` : ''}. Toca para ver cómo va o cerrarlo`
              : 'Lanzar el avance solo en todos tus proyectos a la vez'
        }
        aria-haspopup="dialog"
        onClick={() => setCartel(activo ? 'corriendo' : 'lanzar')}
      >
        {activo ? <span className="latido" aria-hidden="true" /> : <Icono nombre="play" />}
        {buscando
          ? 'Enjambre · buscando…'
          : activo && estado
            ? `Enjambre · ${estado.trabajando} de ${estado.tope}`
            : 'Enjambre'}
      </button>
      {/* El lector de pantalla oye cuando empieza a buscar y cuántas toma (R-182). */}
      <span className="solo-lector" role="status">
        {buscando
          ? 'El enjambre está buscando qué tomar'
          : activo && estado
            ? `El enjambre trabaja con ${estado.trabajando}`
            : ''}
      </span>
      {cartel === 'corriendo' && activo && estado && (
        <CartelCorriendo
          estado={estado}
          cerrar={() => setCartel(null)}
          hecho={(e) => {
            setCartel(null)
            setEstado(e)
          }}
        />
      )}
      {cartel === 'lanzar' && (
        <CartelLanzar
          cerrar={() => setCartel(null)}
          lanzado={(e) => {
            setCartel(null)
            setEstado(e)
          }}
        />
      )}
    </>
  )
}

/** Escape cierra el cartel, salvo mientras espera la respuesta. */
function useEscape(cerrar: () => void, ocupado: boolean) {
  useEffect(() => {
    const alTeclado = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !ocupado) {
        e.preventDefault()
        cerrar()
      }
    }
    window.addEventListener('keydown', alTeclado)
    return () => window.removeEventListener('keydown', alTeclado)
  }, [cerrar, ocupado])
}

/**
 * La vista previa (lo que pediste al ver que no arrancaba): qué tomaría ahora en cada proyecto y qué no, con su porqué.
 * La arma el mismo motor que después toma, sin tomar ni gastar nada; tarda unos segundos en leer los proyectos.
 */
function VistaPrevia({ titulo, cambio }: { titulo: string; cambio?: unknown }) {
  const [vista, setVista] = useState<VistaEnjambre | null>(null)
  const [error, setError] = useState<string | null>(null)
  // `cambio`: mientras corre, se vuelve a mirar cuando el enjambre toma o termina algo.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `cambio` solo dispara otra lectura
  useEffect(() => {
    let vigente = true
    window.iridium.vistaEnjambre().then(
      (v) => {
        if (!vigente) return
        setVista(v)
        setError(null)
      },
      (e: unknown) => vigente && setError(e instanceof Error ? e.message : String(e)),
    )
    return () => {
      vigente = false
    }
  }, [cambio])

  return (
    <section className="enjambre-vista" aria-labelledby="enjambre-v" aria-busy={!vista && !error}>
      <h3 id="enjambre-v">{titulo}</h3>
      {error ? (
        <p className="senal rojo" role="alert">
          No se pudo mirar: {error}
        </p>
      ) : !vista ? (
        <p className="nota" role="status">
          Mirando tus proyectos…
        </p>
      ) : (
        <>
          {vista.freno && (
            <p className="senal ambar freno" role="status">
              Ahora no tomaría nada: {textoDelFreno(vista.freno)}.
            </p>
          )}
          <p className="nota" role="status">
            {resumenDeLaVista(vista)}
            {vista.libre !== null && ` Queda ${vista.libre} % del período para tomar.`}
          </p>
          {vista.proyectos.length > 0 && (
            <ul className="enjambre-proyectos">
              {vista.proyectos.map((p) => (
                <li key={p.nombre}>
                  <strong>{p.nombre}</strong>
                  <ul>
                    {p.candidatos.map((c, i) => (
                      // biome-ignore lint/suspicious/noArrayIndexKey: la lista no se reordena entre lecturas
                      <li key={i} className={c.motivo ? 'no' : 'va'}>
                        <Icono nombre={c.motivo ? 'x' : 'check'} etiqueta={c.motivo ? 'No va:' : 'Va:'} />
                        <span className="que" title={c.que}>
                          {c.que}
                        </span>
                        <span className="dato">{datosDe(c)}</span>
                        {c.motivo && <span className="porque">{porQueNoVa(c)}</span>}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
          {vista.afuera.length > 0 && (
            <p className="nota">
              Sin mirar: {vista.afuera.join(', ')} (su conversación se usó fuera de Iridium hace poco).
            </p>
          )}
        </>
      )}
    </section>
  )
}

function CartelLanzar({ cerrar, lanzado }: { cerrar: () => void; lanzado: (e: EstadoEnjambre) => void }) {
  const ajuste = usarEstado((s) => s.preferencias.avanceSolo)
  const conAvance = usarEstado((s) => {
    const e = s.arranque?.avance
    return ajuste.prendido && !!e && e.freno?.motivo !== 'apagado' && !!(e.freno || e.antes || e.trabajando)
  })
  const cambiarAjustes = usarEstado((s) => s.cambiarAjustes)
  const [tope, setTope] = useState(String(ajuste.enjambre))
  const [lanzando, setLanzando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const lanzar = useRef<HTMLButtonElement>(null)

  useEffect(() => lanzar.current?.focus(), [])
  useEscape(cerrar, lanzando)

  const n = Number(tope)
  const valido = Number.isInteger(n) && n >= TOPE.minimo && n <= TOPE.maximo
  const ir = async () => {
    if (!valido) return
    setLanzando(true)
    setError(null)
    try {
      // El tope se guarda antes: el avance lo lee al lanzarse.
      if (n !== ajuste.enjambre && !(await cambiarAjustes({ avanceSolo: { ...ajuste, enjambre: n } })))
        throw new Error('No se pudo guardar el tope')
      lanzado(await window.iridium.ponerEnjambre(true))
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setLanzando(false)
    }
  }

  return (
    <div className="velo capa-cuadro">
      <div
        className="cuadro enjambre-cuadro"
        role="dialog"
        aria-modal="true"
        aria-labelledby="enjambre-t"
        aria-describedby="enjambre-d"
      >
        <h2 id="enjambre-t">¿Lanzar el enjambre?</h2>
        <p id="enjambre-d">
          Varias IA trabajan a la vez en todos tus proyectos: procesan tus respuestas, revisan las ideas
          nuevas y siguen los pasos que pueden ir solos. No inventan trabajo nuevo y terminan solas cuando no
          queda nada.
        </p>
        <label className="enjambre-tope">
          Hasta
          <input
            type="number"
            className="campo chico numero"
            min={TOPE.minimo}
            max={TOPE.maximo}
            value={tope}
            aria-describedby="enjambre-nota"
            aria-invalid={!valido}
            onChange={(e) => setTope(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && void ir()}
          />
          IA a la vez
        </label>
        <p className="nota" id="enjambre-nota">
          De {TOPE.minimo} a {TOPE.maximo}. Con más, el período de 5 horas se gasta más rápido. Respeta el uso
          que dejas libre, el proyecto que estás usando y lo que apagaste.
        </p>
        {conAvance && (
          <section className="enjambre-vista" aria-labelledby="enjambre-a">
            <h3 id="enjambre-a">El avance solo, sin el enjambre</h3>
            <EstadoDelAvance />
          </section>
        )}
        <VistaPrevia titulo="Qué tomaría ahora" />
        {error && (
          <p className="senal rojo" role="alert">
            {error}
          </p>
        )}
        <div className="pie">
          <button type="button" className="boton secundario" onClick={cerrar} disabled={lanzando}>
            Cancelar
          </button>
          <button
            ref={lanzar}
            type="button"
            className="boton principal"
            onClick={() => void ir()}
            disabled={!valido || lanzando}
          >
            <Icono nombre="play" />
            {lanzando ? 'Lanzando…' : 'Lanzar'}
          </button>
        </div>
      </div>
    </div>
  )
}

function CartelCorriendo({
  estado,
  cerrar,
  hecho,
}: {
  estado: EstadoEnjambre
  cerrar: () => void
  hecho: (e: EstadoEnjambre) => void
}) {
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const seguir = useRef<HTMLButtonElement>(null)

  useEffect(() => seguir.current?.focus(), [])
  useEscape(cerrar, ocupado)

  const terminar = async (cortar: boolean) => {
    setOcupado(true)
    setError(null)
    try {
      hecho(await window.iridium.ponerEnjambre(false, cortar))
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setOcupado(false)
    }
  }

  return (
    <div className="velo capa-cuadro">
      <div
        className="cuadro enjambre-cuadro"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="enjambre-t"
        aria-describedby="enjambre-d"
      >
        <h2 id="enjambre-t">¿Cerrar el enjambre?</h2>
        <p id="enjambre-d">
          {estado.trabajando === 0
            ? 'Está buscando en tus proyectos qué tomar.'
            : `Está trabajando con ${estado.trabajando} de ${estado.tope} IA a la vez y tomó ${pasos(estado.tomados)}.`}{' '}
          Si lo cierras, se detienen todas sus sesiones; lo que alcanzaron a hacer queda en cada proyecto.
        </p>
        <VistaPrevia titulo="Qué le queda por tomar" cambio={`${estado.tomados}-${estado.trabajando}`} />
        {error && (
          <p className="senal rojo" role="alert">
            {error}
          </p>
        )}
        <div className="pie">
          <button ref={seguir} type="button" className="boton secundario" onClick={cerrar} disabled={ocupado}>
            Seguir
          </button>
          <button
            type="button"
            className="boton secundario"
            title="No toma nada más; las sesiones que trabajan terminan lo suyo"
            onClick={() => void terminar(false)}
            disabled={ocupado}
          >
            Que terminen lo suyo
          </button>
          <button
            type="button"
            className="boton principal peligroso"
            onClick={() => void terminar(true)}
            disabled={ocupado}
          >
            Cerrar todas
          </button>
        </div>
      </div>
    </div>
  )
}
