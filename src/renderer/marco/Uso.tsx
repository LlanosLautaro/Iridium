// El uso de la suscripción en la barra de estado (H-12, D-045): la ventana de 5 horas y la semana con medidores finos
// (D-032). Tocándolos se despliega el detalle (R-1): cuándo se libera cada una y si el ritmo alcanza hasta el reinicio.
// Con Codex, sus ventanas van al lado con el nombre de cada IA, y su detalle debajo del de Claude (R-185).
import type { CSSProperties } from 'react'
import {
  nombreDeVentana,
  type RitmoSemana,
  type UsoSuscripcion,
  type VentanaCodex,
  type VentanaUso,
  ventanasCodex,
} from '../../compartido/puente'
import { usarEstado } from '../estado'
import { Icono } from '../ui/Icono'
import { Menu } from '../ui/Menu'
import { cuandoSera, duracionDias, pc } from '../ui/tiempo'

/** Desde acá el medidor se marca en naranja, y desde USO_CRITICO en rojo (Q-77). */
export const USO_ALTO = 75
export const USO_CRITICO = 85

export function nivel(v: VentanaUso): 'agotada' | 'critica' | 'alta' | undefined {
  if (v.agotada) return 'agotada'
  if (v.usado >= USO_CRITICO) return 'critica'
  return v.usado >= USO_ALTO ? 'alta' : undefined
}

function Medidor({ etiqueta, v }: { etiqueta: string; v: VentanaUso }) {
  const estilo = { '--v': `${Math.min(100, v.usado)}%` } as CSSProperties
  return (
    <span className="medidor-uso" data-nivel={nivel(v)}>
      {etiqueta}
      <span className="barra" style={estilo}>
        <b />
      </span>
      <span className="pc">{v.agotada ? 'agotado' : pc(v.usado)}</span>
      {v.agotada && v.libera !== null && <span className="libera">· se libera {cuandoSera(v.libera)}</span>}
    </span>
  )
}

function Ventana({ titulo, v }: { titulo: string; v: VentanaUso | null }) {
  if (!v)
    return (
      <div className="ventana-uso">
        <b>{titulo}</b>
        <span className="nota">Claude Code no la informa.</span>
      </div>
    )
  return (
    <div className="ventana-uso" data-nivel={nivel(v)}>
      <b>{titulo}</b>
      <span className="pc">{v.agotada ? 'Agotada' : `${pc(v.usado)} usado`}</span>
      <span className="barra" style={{ '--v': `${Math.min(100, v.usado)}%` } as CSSProperties}>
        <b />
      </span>
      <span className="libera">
        {v.libera === null ? 'No dice cuándo se libera.' : `Se libera ${cuandoSera(v.libera)}.`}
      </span>
    </div>
  )
}

/**
 * El ritmo de la semana en palabras (R-1): lo que se usa por día y si alcanza hasta el reinicio. Dice primero lo usado y
 * en qué día de la semana va (R-134): el promedio es por los días ya empezados, el de hoy entero.
 */
export function Ritmo({ r, semana }: { r: RitmoSemana; semana: VentanaUso }) {
  const queda = Math.max(0, 100 - semana.usado)
  if (semana.agotada || queda === 0)
    return (
      <p className="ritmo" data-alcanza="no">
        <Icono nombre="error" />
        <span>
          La semana está agotada. Mientras tanto, Continuar no funciona en ningún proyecto; las conversaciones
          quedan para después.
        </span>
      </p>
    )
  const alcanza = r.agotaria === null
  // Con menos de un día para el reinicio, «por día» se dispara (17 % en 5 h serían «82 % por día», R-192): se dice lo
  // que queda para las horas que faltan.
  const ultimoDia = r.diasQuedan < 1
  return (
    <p className="ritmo" data-alcanza={alcanza ? 'si' : 'no'}>
      <Icono nombre={alcanza ? 'check' : 'espera'} />
      <span>
        Llevas {pc(semana.usado)} en el día {r.transcurridos} de 7: unos <b>{pc(r.porDia)} por día</b> (el
        ritmo parejo es {pc(r.parejo)}).{' '}
        {alcanza ? (
          <>
            A este ritmo llegas al reinicio: quedan {pc(queda)} para {duracionDias(r.diasQuedan)}
            {ultimoDia ? '.' : <>, hasta {pc(r.alcanzaPorDia)} por día.</>}
          </>
        ) : (
          <>
            A este ritmo se agota {r.agotaria !== null && cuandoSera(r.agotaria)}, antes del reinicio. Para
            llegar,{' '}
            {ultimoDia ? (
              <>
                hasta <b>{pc(queda)}</b> en las {duracionDias(r.diasQuedan)} que faltan.
              </>
            ) : (
              <>
                hasta <b>{pc(r.alcanzaPorDia)} por día</b> en los {duracionDias(r.diasQuedan)} que faltan.
              </>
            )}
          </>
        )}
      </span>
    </p>
  )
}

function DetalleClaude({ uso }: { uso: UsoSuscripcion }) {
  return (
    <>
      <Ventana titulo="Ventana de 5 horas" v={uso.cincoHoras} />
      <Ventana titulo="Semana" v={uso.semana} />
      {uso.ritmo && uso.semana && (
        <>
          <h4 className="titulo-menu">Ritmo de la semana</h4>
          <Ritmo r={uso.ritmo} semana={uso.semana} />
        </>
      )}
    </>
  )
}

const tituloDeVentana = (minutos: number | null) => {
  const n = nombreDeVentana(minutos)
  if (n === 'Uso') return 'Ventana principal'
  return n === 'Semana' ? 'Semana' : `Ventana de ${n.replace(' h', ' horas')}`
}

function Detalle({
  uso,
  codex,
  plan,
}: {
  uso: UsoSuscripcion | null
  codex: VentanaCodex[]
  plan: string | null
}) {
  return (
    <div className="detalle-uso">
      {uso && (
        <>
          <h4 className="titulo-menu">{codex.length ? 'Uso de Claude' : 'Uso de la suscripción'}</h4>
          <DetalleClaude uso={uso} />
        </>
      )}
      {codex.length > 0 && (
        <>
          <h4 className="titulo-menu">Uso de Codex{plan ? ` · plan ${plan}` : ''}</h4>
          {codex.map((v) => (
            <Ventana key={`${v.minutos}`} titulo={tituloDeVentana(v.minutos)} v={v} />
          ))}
        </>
      )}
    </div>
  )
}

/**
 * En la barra de estado: los medidores de Claude y, con Codex, los suyos al lado (R-185); con las dos IA, cada grupo
 * con su nombre. Tocándolos, el detalle.
 */
export function UsoEnLaBarra() {
  const uso = usarEstado((s) => s.uso)
  const motor = usarEstado((s) => s.motor)
  const codex = ventanasCodex(motor.codex)
  if (!uso && codex.length === 0) {
    if (motor.tipo !== 'listo') return null
    return <span className="it nota-uso">Leyendo el uso…</span>
  }
  const dos = Boolean(uso) && codex.length > 0
  const agotada = [uso?.cincoHoras, uso?.semana, ...codex].find((v) => v?.agotada)
  const quien = dos ? 'Uso de Claude y de Codex' : uso ? 'Uso de la suscripción' : 'Uso de Codex'
  return (
    <Menu
      clase="uso"
      titulo={
        agotada
          ? `${quien}: se agotó una ventana, toca para ver cuándo se libera`
          : `${quien}: toca para ver cuándo se libera y si el ritmo alcanza`
      }
      boton={
        <>
          {uso && (
            <span className="grupo-uso" data-ia="claude">
              {dos && <span className="ia-uso">Claude</span>}
              {uso.cincoHoras && <Medidor etiqueta="5 h" v={uso.cincoHoras} />}
              {uso.semana && <Medidor etiqueta="Semana" v={uso.semana} />}
              {!uso.cincoHoras && !uso.semana && 'Uso sin datos'}
            </span>
          )}
          {codex.length > 0 && (
            <span className="grupo-uso" data-ia="codex">
              <span className="ia-uso">Codex</span>
              {codex.map((v) => (
                <Medidor key={`${v.minutos}`} etiqueta={nombreDeVentana(v.minutos)} v={v} />
              ))}
            </span>
          )}
        </>
      }
    >
      {() => <Detalle uso={uso} codex={codex} plan={motor.codex?.plan ?? null} />}
    </Menu>
  )
}
