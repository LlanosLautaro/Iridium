// El enjambre (frente En paralelo, T-197, D-284; `modulos/paralelo/ux.md` › Parte 5): **Enjambre ahora**, en la cabecera
// de Proyectos, abre un cuadro con su tope (de 1 a 6 IA a la vez) y lo lanza; mientras dura, el botón dice cuántas
// trabajan y su ✕ lo termina. Al terminar, el aviso de la grilla dice cómo terminó.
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
  }
}

export function BotonEnjambre({ avisar }: { avisar: (a: AvisoGrilla) => void }) {
  const [estado, setEstado] = useState<EstadoEnjambre | null>(null)
  const [cuadro, setCuadro] = useState(false)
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

  if (estado?.activo)
    return (
      <button
        type="button"
        className="boton secundario enjambre activo"
        title="Terminar el enjambre: no toma nada más; lo que está trabajando sigue hasta terminar"
        onClick={() => void window.iridium.ponerEnjambre(false).then(setEstado)}
      >
        <Icono nombre="play" />
        Enjambre · {estado.trabajando} de {estado.tope}
        <Icono nombre="x" />
      </button>
    )
  return (
    <>
      <button
        type="button"
        className="boton secundario enjambre"
        title="Lanzar ya el avance solo en todos los proyectos, hasta un tope de IA a la vez"
        onClick={() => setCuadro(true)}
      >
        <Icono nombre="play" />
        Enjambre ahora
      </button>
      {cuadro && (
        <CuadroEnjambre
          cerrar={() => setCuadro(false)}
          lanzado={(e) => {
            setCuadro(false)
            setEstado(e)
          }}
        />
      )}
    </>
  )
}

function CuadroEnjambre({ cerrar, lanzado }: { cerrar: () => void; lanzado: (e: EstadoEnjambre) => void }) {
  const ajuste = usarEstado((s) => s.preferencias.avanceSolo)
  const cambiarAjustes = usarEstado((s) => s.cambiarAjustes)
  const [tope, setTope] = useState(String(ajuste.enjambre))
  const [lanzando, setLanzando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const lanzar = useRef<HTMLButtonElement>(null)

  useEffect(() => lanzar.current?.focus(), [])
  useEffect(() => {
    const alTeclado = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !lanzando) {
        e.preventDefault()
        cerrar()
      }
    }
    window.addEventListener('keydown', alTeclado)
    return () => window.removeEventListener('keydown', alTeclado)
  }, [cerrar, lanzando])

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
        <h2 id="enjambre-t">Enjambre ahora</h2>
        <div id="enjambre-d" className="enjambre-texto">
          <p>
            Lanza ya el avance solo en todos tus proyectos, sin esperar a «Cuándo»: procesa tus respuestas, se
            pone al día con el framework, revisa las ideas sueltas y propone a qué frente va cada una, y sigue
            los pasos que pueden ir solos, con varios frentes a la vez donde no se pisan. No inventa trabajo
            nuevo.
          </p>
          <p>
            Respeta lo que dejás libre del uso, el proyecto que estás usando y lo que apagaste. Termina solo
            cuando no queda nada.
          </p>
        </div>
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
          De {TOPE.minimo} a {TOPE.maximo}. Con más, el período de 5 horas se gasta más rápido y la PC trabaja
          más.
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
