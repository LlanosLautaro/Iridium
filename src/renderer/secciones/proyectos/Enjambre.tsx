// El enjambre (frente En paralelo, T-197, D-284; `modulos/paralelo/ux.md` › Parte 5; rehecho con Q-419): **Enjambre**,
// en la cabecera de Proyectos, abre un cartel en el centro que dice qué hace, con su tope (de 1 a 6 IA a la vez), y se
// confirma o se cancela. Mientras corre, el botón late y dice cuántas trabajan; tocarlo abre el mismo cartel, que
// pregunta si cerrar todas las sesiones que abrió o solo dejar de tomar. Al terminar, el aviso de la grilla dice cómo.
import { useEffect, useRef, useState } from 'react'
import type { EstadoEnjambre } from '../../../compartido/puente'
import { usarEstado } from '../../estado'
import { Icono } from '../../ui/Icono'
import type { AvisoGrilla } from './MenuTarjeta'

/** Los límites de `core/avance.ts` (LIMITES_AVANCE.enjambre): la ventana no importa del proceso principal. */
const TOPE = { minimo: 1, maximo: 6 } as const

const pasos = (n: number) => (n === 1 ? '1 paso' : `${n} pasos`)

/** Lo que dice el aviso de la grilla cuando el enjambre termina. */
export function textoDelFin(fin: NonNullable<EstadoEnjambre['fin']>): AvisoGrilla {
  switch (fin.motivo) {
    case 'listo':
      return {
        texto: `El enjambre terminó: tomó ${pasos(fin.tomados)} y no queda nada que pueda ir solo. Lo hecho está en cada proyecto.`,
        error: false,
      }
    case 'nada':
      return {
        texto:
          'El enjambre no encontró nada que pueda ir solo ahora: ningún paso marcado para ir solo que entre en el uso que queda, o ya se tomó hace poco.',
        error: false,
      }
    case 'quieto':
      return {
        texto:
          'El enjambre no tomó nada: está armado Cerrar o Apagar al terminar, o Iridium espera para actualizarse.',
        error: true,
      }
    case 'a-mano':
      return {
        texto: `Terminaste el enjambre: tomó ${pasos(fin.tomados)}. Lo que está trabajando sigue hasta terminar.`,
        error: false,
      }
    case 'cortado':
      return {
        texto: `Cerraste el enjambre: tomó ${pasos(fin.tomados)} y se detuvieron sus sesiones. Lo que alcanzaron a hacer queda en cada proyecto.`,
        error: false,
      }
  }
}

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
          activo
            ? 'El enjambre está trabajando: toca para ver cómo va o cerrarlo'
            : 'Lanzar el avance solo en todos tus proyectos a la vez'
        }
        aria-haspopup="dialog"
        onClick={() => setCartel(activo ? 'corriendo' : 'lanzar')}
      >
        {activo ? <span className="latido" aria-hidden="true" /> : <Icono nombre="play" />}
        {activo && estado ? `Enjambre · ${estado.trabajando} de ${estado.tope}` : 'Enjambre'}
      </button>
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

function CartelLanzar({ cerrar, lanzado }: { cerrar: () => void; lanzado: (e: EstadoEnjambre) => void }) {
  const ajuste = usarEstado((s) => s.preferencias.avanceSolo)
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
          Está trabajando con {estado.trabajando} de {estado.tope} IA a la vez y tomó {pasos(estado.tomados)}.
          Si lo cierras, se detienen todas sus sesiones; lo que alcanzaron a hacer queda en cada proyecto.
        </p>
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
