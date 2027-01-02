// «Quiero probar» (T-472, AB-I4, `modulos/abrir/turno-usuario.md`): el botón que está siempre abajo a la izquierda, con su
// panel, y los avisos de que la PC es tuya o de si sigues probando. Los datos llegan cuando algo cambia
// (`compartido/turno-usuario.ts`); los minutos corren acá.
import { useEffect, useRef, useState } from 'react'
import { create } from 'zustand'
import {
  AVISOS_DEL_TURNO,
  avanceDe,
  cuandoTeToca,
  type EnLaPc,
  faltaEnTexto,
  mientrasEsperas,
  type QueHacerConElTurno,
  quienesEsperan,
  type TurnoUsuarioVisto,
  textoDeLaPregunta,
  textoDelBoton,
} from '../../compartido/turno-usuario'
import { Icono } from '../ui/Icono'

const usarTurno = create<{ turno: TurnoUsuarioVisto | null; abierto: boolean }>(() => ({
  turno: null,
  abierto: false,
}))
const abrir = (abierto: boolean) => usarTurno.setState({ abierto })
const hacer = (que: QueHacerConElTurno) => void window.iridium.hacerTurnoUsuario(que)

/** Lo escucha el marco, una sola vez. */
export function useEscucharTurno(): void {
  useEffect(() => {
    const quitar = [
      window.iridium.alCambiarTurnoUsuario((turno) => usarTurno.setState({ turno })),
      window.iridium.alAbrirTurnoUsuario(() => abrir(true)),
    ]
    void window.iridium
      .turnoUsuario()
      .then((turno) => usarTurno.setState({ turno }))
      .catch(() => {})
    return () => {
      for (const q of quitar) q()
    }
  }, [])
}

/** La hora, al día mientras haya un tiempo a la vista. */
function useAhora(corre: boolean): number {
  const [ahora, setAhora] = useState(() => Date.now())
  useEffect(() => {
    setAhora(Date.now())
    if (!corre) return
    const t = setInterval(() => setAhora(Date.now()), 10_000)
    return () => clearInterval(t)
  }, [corre])
  return ahora
}

function Corre({ c, ahora }: { c: EnLaPc; ahora: number }) {
  const van = avanceDe(c, ahora)
  return (
    <div className="tu-corre">
      <span className="que">{c.que}</span>
      <span className="meta">
        {c.cerrando ? faltaEnTexto(c, ahora) : `${c.de} · ${faltaEnTexto(c, ahora)}`}
      </span>
      {van !== null && (
        <div
          className="tu-avance"
          role="progressbar"
          aria-valuenow={van}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="De lo que suele tardar"
        >
          <span style={{ width: `${van}%` }} />
        </div>
      )}
    </div>
  )
}

const Boton = (p: { que: QueHacerConElTurno; clase: string; children: string }) => (
  <button type="button" className={`boton ${p.clase}`} onClick={() => hacer(p.que)}>
    {p.children}
  </button>
)

/** Lo que dice el panel en cada momento: el título, lo que explica y lo que se puede tocar. */
function Contenido({ v, ahora }: { v: TurnoUsuarioVisto; ahora: number }) {
  const corren = v.corre.length > 0 && (
    <div className="tu-corren">
      {v.corre.map((c) => (
        <Corre key={`${c.de}|${c.que}|${c.desde}`} c={c} ahora={ahora} />
      ))}
    </div>
  )
  const esperan = quienesEsperan(v.esperan)
  if (v.pregunta)
    return (
      <>
        <h2>¿Sigues probando?</h2>
        <p>{textoDeLaPregunta(v, ahora)}</p>
        <div className="pie">
          <Boton que="sigo" clase="secundario">
            Sigo probando
          </Boton>
          <Boton que="soltar" clase="secundario">
            Soltar la PC
          </Boton>
        </div>
      </>
    )
  if (v.estado === 'tuyo')
    return (
      <>
        <h2>La PC es tuya</h2>
        <p>
          {esperan
            ? `${esperan} y siguen en su orden cuando la sueltes.`
            : 'No empieza nada pesado hasta que la sueltes. Las IA siguen leyendo y escribiendo.'}
        </p>
        <p>Si alguien la espera y parece que ya no pruebas, te preguntamos antes de soltarla.</p>
        <div className="pie">
          <Boton que="soltar" clase="secundario">
            Soltar la PC
          </Boton>
        </div>
      </>
    )
  if (v.estado === 'espera')
    return (
      <>
        <h2>{cuandoTeToca(v, ahora)}</h2>
        {corren}
        <p>Vas primero. {mientrasEsperas(v.corre, ahora)} Te avisamos aquí y con un aviso de Windows.</p>
        <div className="pie">
          <Boton que="soltar" clase="secundario">
            Dejar de esperar
          </Boton>
        </div>
      </>
    )
  return (
    <>
      <h2>{v.corre.length ? 'La PC está ocupada' : 'La PC está libre'}</h2>
      {corren}
      <p>
        {v.corre.length
          ? `Si la pides, vas primero. ${mientrasEsperas(v.corre, ahora)}`
          : 'Pídela para probar tranquilo: no empieza nada pesado hasta que la sueltes.'}
      </p>
      <div className="pie">
        <Boton que="pedir" clase="principal">
          Quiero probar
        </Boton>
      </div>
    </>
  )
}

export function QuieroProbar() {
  const v = usarTurno((s) => s.turno)
  const abierto = usarTurno((s) => s.abierto)
  const ahora = useAhora(v !== null && (v.estado !== 'sin-pedir' || v.corre.length > 0))
  const caja = useRef<HTMLDivElement>(null)
  const boton = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!abierto) return
    panel.current?.focus()
    const afuera = (e: PointerEvent) => {
      if (!caja.current?.contains(e.target as Node)) abrir(false)
    }
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return
      e.preventDefault()
      boton.current?.focus()
      abrir(false)
    }
    document.addEventListener('pointerdown', afuera)
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('pointerdown', afuera)
      document.removeEventListener('keydown', tecla)
    }
  }, [abierto])
  if (!v) return null
  const clase = v.pregunta ? ' pregunta-uso' : v.estado === 'tuyo' ? ' mio' : ''
  return (
    <div className="tu-turno" ref={caja}>
      <button
        ref={boton}
        type="button"
        className={`tu-boton${clase}`}
        aria-expanded={abierto}
        aria-controls="tu-panel"
        title="Pedir la PC para probar"
        onClick={() => abrir(!abierto)}
      >
        <Icono nombre={v.estado === 'espera' ? 'reloj' : 'play'} />
        {textoDelBoton(v, ahora)}
      </button>
      {abierto && (
        <section
          ref={panel}
          className="tu-panel"
          id="tu-panel"
          role="dialog"
          aria-label="Tu turno con la PC"
          tabIndex={-1}
          onBlur={(e) => {
            if (e.relatedTarget && !caja.current?.contains(e.relatedTarget)) abrir(false)
          }}
        >
          <Contenido v={v} ahora={ahora} />
        </section>
      )}
    </div>
  )
}

/** Si hay algo del turno para avisar; con el panel abierto ya se está viendo. */
export const useAvisoDelTurno = (): boolean =>
  usarTurno((s) => !s.abierto && !!(s.turno?.pregunta || s.turno?.aviso))

/** Los avisos del turno, con los demás de abajo a la derecha. Quedan hasta que se contestan o dejan de valer. */
export function AvisoDelTurnoUsuario() {
  const v = usarTurno((s) => s.turno)
  const ahora = useAhora(!!v?.pregunta)
  if (!v) return null
  if (v.pregunta)
    return (
      <div className="aviso-flotante fijo" data-estado="espera" role="alert" data-aviso-turno="pregunta">
        <Icono nombre="espera" />
        <b className="t">¿Sigues probando?</b>
        <span className="d">{textoDeLaPregunta(v, ahora)}</span>
        <div className="pie">
          <Boton que="soltar" clase="sin-fondo chico">
            Soltar la PC
          </Boton>
          <Boton que="sigo" clase="principal chico">
            Sigo probando
          </Boton>
        </div>
      </div>
    )
  if (!v.aviso) return null
  const { titulo, texto } = AVISOS_DEL_TURNO[v.aviso]
  return (
    <div className="aviso-flotante fijo" role="status" data-aviso-turno={v.aviso}>
      <Icono nombre={v.aviso === 'te-toca' ? 'check' : 'reloj'} />
      <b className="t">{titulo}</b>
      <button type="button" className="x" aria-label="Cerrar el aviso" onClick={() => hacer('visto')}>
        <Icono nombre="x" />
      </button>
      <span className="d">{texto}</span>
      {v.aviso === 'te-toca' && (
        <div className="pie">
          <Boton que="soltar" clase="secundario chico">
            Soltar la PC
          </Boton>
        </div>
      )}
    </div>
  )
}
