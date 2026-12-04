// El panel de un plugin prendido (frente Plugins, PG-I1; `modulos/plugins/ux.md` › El panel de un plugin): la cabecera
// con su nombre y su botón principal y, para un plugin sin código, la lista de sus botones como en Scripts (W-16):
// Ejecutar, lo que corre y su texto. Un comando corre en la consola de abajo; un `abrir`, como Scripts.
import { useEffect, useState } from 'react'
import type { ResultadoScript } from '../../../compartido/puente'
import { Cabecera } from '../../ui/Cabecera'
import { Icono, type NombreIcono } from '../../ui/Icono'
import { usePlugins } from './plugins'

/** Cuánto queda a la vista que algo corrió bien (un error queda hasta volver a tocarlo). */
const AVISO_MS = 8000

type Corrida = { id: string; estado: 'corriendo' | ResultadoScript }

export function PanelPlugin({ ruta, carpeta }: { ruta: string; carpeta: string }) {
  const p = usePlugins(ruta).find((x) => x.carpeta === carpeta)
  const [ultima, setUltima] = useState<Corrida | null>(null)
  useEffect(() => {
    if (!ultima || ultima.estado === 'corriendo' || ultima.estado.tipo === 'error') return
    const t = setTimeout(() => setUltima(null), AVISO_MS)
    return () => clearTimeout(t)
  }, [ultima])
  if (!p?.pide) return null
  const botones = p.pide.botones
  const correr = async (id: string) => {
    setUltima({ id, estado: 'corriendo' })
    try {
      setUltima({ id, estado: await window.iridium.botonPlugin(ruta, carpeta, id) })
    } catch (e) {
      setUltima({ id, estado: { tipo: 'error', mensaje: e instanceof Error ? e.message : String(e) } })
    }
  }
  const principal = botones[0]
  return (
    <>
      <Cabecera
        titulo={p.nombre}
        icono={<Icono nombre={p.icono as NombreIcono} />}
        sub={p.descripcion ?? undefined}
        acciones={
          principal && (
            <button
              type="button"
              className="boton principal chico"
              disabled={ultima?.id === principal.id && ultima.estado === 'corriendo'}
              title={principal.tipo === 'comando' ? `Corre «${principal.valor}»` : `Abre ${principal.valor}`}
              onClick={() => void correr(principal.id)}
            >
              <Icono nombre={principal.tipo === 'comando' ? 'play' : 'abrir'} />
              {principal.texto}
            </button>
          )
        }
        vacia={botones.length === 0 ? <>{p.nombre} todavía no mostró nada ni tiene botones.</> : undefined}
      />
      <div className="scripts panel-plugin" data-plugin={carpeta}>
        {p.conCodigo && (
          <div className="recuadro" role="note">
            <Icono nombre="info" />
            <span>
              Este plugin tiene código, que esta versión de Iridium todavía no corre: por ahora, sus botones.
            </span>
          </div>
        )}
        {botones.length > 0 && (
          <div className="scripts-col filas con-lineas">
            {botones.map((b) => {
              const corrida = ultima?.id === b.id ? ultima.estado : null
              const abrir = b.tipo === 'abrir'
              const que = abrir ? `Abre ${b.valor}` : `Corre «${b.valor}» en la consola de abajo`
              const error =
                corrida !== null && corrida !== 'corriendo' && corrida.tipo === 'error' ? corrida : null
              return (
                <div key={b.id} className="fila con-detalle" data-boton={b.id}>
                  <button
                    type="button"
                    className="boton solo-icono ejecutar"
                    disabled={corrida === 'corriendo'}
                    title={que}
                    aria-label={`${abrir ? 'Abrir' : 'Ejecutar'} «${b.texto}»`}
                    onClick={() => void correr(b.id)}
                  >
                    <Icono nombre={abrir ? 'abrir' : 'play'} />
                  </button>
                  <span className="principal-fila">
                    <span className="titulo-fila">{b.texto}</span>
                    <span className="detalle" title={b.valor}>
                      {b.valor}
                    </span>
                  </span>
                  {corrida === 'corriendo' && (
                    <span className="senal">{abrir ? 'Abriendo…' : 'Ejecutando…'}</span>
                  )}
                  {corrida !== null && corrida !== 'corriendo' && corrida.tipo === 'ok' && (
                    <span className="senal verde" role="status">
                      <Icono nombre="check" />
                      {corrida.mensaje.replace(/\.$/, '')}
                    </span>
                  )}
                  {error && (
                    <span className="senal rojo" role="alert" title={error.mensaje}>
                      <Icono nombre="error" />
                      {error.mensaje}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}
