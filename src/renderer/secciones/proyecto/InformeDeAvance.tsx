// El informe de avance en el chat del proyecto (T-389): cuándo fue el último y si hay algo nuevo, el botón que deja el
// pedido citado sin enviar (D-196) y los anteriores, para leerlos o pedirlos otra vez.
import { useCallback, useEffect, useState } from 'react'
import {
  CLAVE_INFORME,
  citaInforme,
  citaRepetirInforme,
  type VistaInforme,
} from '../../../compartido/informe'
import { fichaDe, usarEstado } from '../../estado'
import { Icono } from '../../ui/Icono'
import { Menu } from '../../ui/Menu'
import { cuandoFue } from '../../ui/tiempo'
import type { EnVisor } from './Adjuntos'

/** Varios cambios seguidos (una cola de encargos) se miran una vez. */
const ESPERA_MS = 600

const periodo = (i: { desde: number; hasta: number }) =>
  `desde ${cuandoFue(i.desde)} hasta ${cuandoFue(i.hasta)}`

export function InformeDeAvance({ ruta, ver }: { ruta: string; ver: (que: EnVisor | null) => void }) {
  const [vista, setVista] = useState<VistaInforme | null>(null)
  const [fallo, setFallo] = useState(false)
  const citar = usarEstado((s) => s.citar)
  const citado = usarEstado((s) => s.citas[ruta]?.some((c) => c.clave === CLAVE_INFORME) ?? false)
  const encargos = usarEstado((s) => s.encargos)
  const trabajando = usarEstado((s) => fichaDe(s.fichas, ruta)?.estado === 'trabajando')

  const mirar = useCallback(() => {
    let vigente = true
    window.iridium.informe(ruta).then(
      (v) => {
        if (!vigente) return
        setVista(v)
        setFallo(false)
      },
      () => vigente && setFallo(true),
    )
    return () => {
      vigente = false
    }
  }, [ruta])
  useEffect(() => {
    setVista(null)
    return mirar()
  }, [mirar])
  // biome-ignore lint/correctness/useExhaustiveDependencies: lo nuevo cambia con los encargos y con cada turno.
  useEffect(() => {
    let soltar = () => {}
    const reloj = setTimeout(() => {
      soltar = mirar()
    }, ESPERA_MS)
    return () => {
      clearTimeout(reloj)
      soltar()
    }
  }, [encargos, trabajando, mirar])
  useEffect(() => {
    const quitar = window.iridium.alCambiarInforme((c) => {
      if (c.ruta === ruta) mirar()
    })
    window.addEventListener('focus', mirar)
    return () => {
      quitar()
      window.removeEventListener('focus', mirar)
    }
  }, [ruta, mirar])

  const leer = async (n: number) => {
    const i = await window.iridium.leerInforme(ruta, n).catch(() => null)
    if (!i) return
    ver({
      tipo: 'documento',
      nombre: `Informe de avance nº ${n}, ${periodo(i)}`,
      contenido: (
        <>
          {/* biome-ignore lint/security/noDangerouslySetInnerHtml: es el Markdown seguro de la conversación. */}
          <div className="texto-doc conversacion" dangerouslySetInnerHTML={{ __html: i.html }} />
          <details>
            <summary>La lista que juntó Iridium</summary>
            {/* biome-ignore lint/security/noDangerouslySetInnerHtml: es el Markdown seguro de la conversación. */}
            <div className="texto-doc conversacion" dangerouslySetInnerHTML={{ __html: i.listaHtml }} />
          </details>
        </>
      ),
      acciones: (
        <button
          type="button"
          className="boton secundario"
          title="Deja citado el pedido de este mismo período, sin enviar"
          onClick={() => {
            citar(ruta, citaRepetirInforme(n, periodo(i)))
            ver(null)
          }}
        >
          Pedirlo otra vez
        </button>
      ),
    })
  }

  if (!vista && !fallo) return null
  const estado = !vista
    ? 'No se pudo mirar qué hay de nuevo'
    : vista.ultimo === null
      ? 'Todavía no pediste un informe'
      : `Último informe: ${cuandoFue(vista.ultimo)}`
  return (
    <div className="fila-informe">
      <span className="estado-informe" title={vista?.nuevas ? `Lo nuevo: ${vista.resumen}` : undefined}>
        {estado}
        {vista && vista.ultimo !== null && (vista.nuevas ? ' · hay novedades' : ' · nada nuevo')}
      </span>
      {vista && vista.nuevas > 0 && <span className="punto acento" aria-hidden="true" />}
      <button
        type="button"
        className="boton secundario chico"
        disabled={citado}
        title={
          citado
            ? 'El pedido ya está citado en el cuadro: mándalo cuando quieras'
            : `Deja citado el pedido, sin enviar${vista?.nuevas ? `. Lo nuevo: ${vista.resumen}` : ''}`
        }
        onClick={() => citar(ruta, citaInforme(vista?.ultimo ? cuandoFue(vista.ultimo) : null))}
      >
        <Icono nombre="novedades" />
        Pedir informe
      </button>
      {vista && vista.anteriores.length > 0 && (
        <Menu
          clase="anteriores"
          claseBoton="boton solo-icono chico"
          enLista
          titulo="Informes anteriores"
          boton={<Icono nombre="reloj" etiqueta="Informes anteriores" />}
        >
          {(cerrar) => (
            <>
              <h4 className="titulo-menu">Informes anteriores</h4>
              {vista.anteriores.map((i) => (
                <button
                  key={i.n}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    cerrar()
                    void leer(i.n)
                  }}
                >
                  <span className="principal-fila">
                    <span className="titulo-fila">Informe nº {i.n}</span>
                    <span className="detalle">{periodo(i)}</span>
                  </span>
                </button>
              ))}
            </>
          )}
        </Menu>
      )}
    </div>
  )
}
