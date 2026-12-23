// El uso de la suscripción en la barra de estado (H-12, D-045): la ventana de 5 horas y la semana con medidores finos
// (D-032). Tocándolos se despliega el detalle (R-1, `ui/DetalleUso.tsx`): cuándo se libera cada una y si el ritmo
// alcanza hasta el reinicio. Con Codex, sus ventanas van al lado con el nombre de cada IA, y su detalle debajo del de
// Claude (R-185).
import type { CSSProperties } from 'react'
import { nombreDeVentana, type VentanaUso, ventanasCodex } from '../../compartido/puente'
import { usarEstado } from '../estado'
import { DetalleUso, nivel } from '../ui/DetalleUso'
import { Menu } from '../ui/Menu'
import { cuandoSera, pc } from '../ui/tiempo'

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
      {() => <DetalleUso uso={uso} codex={codex} plan={motor.codex?.plan ?? null} />}
    </Menu>
  )
}
