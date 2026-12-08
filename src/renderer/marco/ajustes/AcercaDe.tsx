// Ajustes › Acerca de (CO-I5, Q-103): la versión de Iridium y cuándo se armó (modulos/compartir/ux.md › CO-5), y sus
// novedades (frente Novedades, NV-I1; maqueta docs/diseno/pantallas/novedades-acerca.html): lo que trajo cada versión
// que se abrió en esta PC, con lo no visto resaltado. Al salir queda visto (D-251).
import { useEffect, useRef, useState } from 'react'
import { diaCorto, fechaExacta } from '../../../compartido/fechas'
import type { GrupoDeCambios } from '../../../compartido/novedades'
import { primeraFrase } from '../../../compartido/versiones'
import { Icono } from '../../ui/Icono'
import { Ajuste } from './Ajuste'
import { usarNovedades } from './novedades'

export function AcercaDe() {
  return (
    <>
      <VersionDeIridium />
      <NovedadesDeIridium />
    </>
  )
}

/** La versión de esta app: en desarrollo, los cambios en vivo; armada, su número (1.0.x, D-182, sin el código del
 * commit), cuándo y con qué cambio (la primera frase de su mensaje; el mensaje entero, al pasar el mouse, T-104). */
function VersionDeIridium() {
  const a = __ARMADO__
  const desarrollo = import.meta.env.DEV
  let detalle = 'En modo desarrollo: los cambios en vivo, sin armar.'
  if (!desarrollo)
    detalle = `Armada el ${fechaExacta(a.fecha)}${a.mensaje ? `, con «${primeraFrase(a.mensaje)}»` : ''}${a.sinGuardar ? ' y cambios sin commitear' : ''}.`
  return (
    <Ajuste titulo="Versión" clase="version-iridium">
      <span className="fija">{window.iridium.version}</span>
      <span className="expl" title={!desarrollo && a.mensaje ? a.mensaje : undefined}>
        {detalle}
      </span>
    </Ajuste>
  )
}

/** «hoy», «ayer», «3 dic». */
function cuando(ms: number): string {
  const f = new Date(ms)
  const dia = `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`
  return diaCorto(dia, new Date())
}

/**
 * Las versiones abiertas en esta PC con sus cambios: la más nueva abierta (y las que traen algo sin ver), las demás
 * plegadas; lo de antes, por línea, detrás de «Versiones anteriores».
 */
function NovedadesDeIridium() {
  const changelog = usarNovedades((s) => s.changelog)
  const vistas = usarNovedades((s) => s.vistas)
  const [anteriores, setAnteriores] = useState(false)
  // Al salir de Acerca de (otra pestaña o cerrar Ajustes): mientras estás acá sigue resaltado.
  useEffect(() => () => vistas(), [vistas])
  if (!changelog || (changelog.versiones.length === 0 && changelog.anteriores.length === 0)) return null
  const { versiones, sinVer } = changelog
  return (
    <section className="bloque novedades-iridium" aria-label="Novedades de Iridium">
      <h4 className="bloque-titulo">
        Novedades {sinVer > 0 && <span className="cuenta">{sinVer} sin ver</span>}
      </h4>
      {versiones.map((g, i) => (
        <FilaVersion key={g.version} g={g} abierta={i === 0 || g.cambios.some((c) => c.sinVer)} />
      ))}
      {changelog.anteriores.length > 0 &&
        (anteriores ? (
          // El botón que las trajo se va: el foco pasa a la primera, así el teclado no queda fuera de Ajustes.
          changelog.anteriores.map((g, i) => (
            <FilaVersion key={g.version} g={g} abierta={false} conFoco={i === 0} />
          ))
        ) : (
          <button
            type="button"
            className="boton sin-fondo chico mas-versiones"
            onClick={() => setAnteriores(true)}
          >
            Versiones anteriores
          </button>
        ))}
    </section>
  )
}

function FilaVersion({ g, abierta, conFoco }: { g: GrupoDeCambios; abierta: boolean; conFoco?: boolean }) {
  const [abierto, setAbierto] = useState(abierta)
  const boton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (conFoco) boton.current?.focus()
  }, [conFoco])
  const id = `cambios-${g.version.replace(/\W/g, '-')}`
  return (
    <div className="version">
      <button
        ref={boton}
        type="button"
        className="cab-version"
        aria-expanded={abierto}
        aria-controls={id}
        onClick={() => setAbierto(!abierto)}
      >
        <Icono nombre="chev" />
        <b>{g.version}</b>
        <span className="cuando">{cuando(g.fecha)}</span>
        <span className="cuenta">{g.cambios.length}</span>
      </button>
      {abierto && (
        <ul className="cambios" id={id}>
          {g.cambios.map((c) => (
            <li
              key={c.commit}
              className={['cambio', c.sinVer && 'sin-ver', !c.frente && 'sin-frente']
                .filter(Boolean)
                .join(' ')}
              title={c.mensaje}
            >
              {c.frente && <span className="frente">{c.frente}</span>}
              <span className="que">
                {/* Lo sin ver no se dice solo con el color y el punto. */}
                {c.sinVer && <span className="solo-lector">Sin ver: </span>}
                {c.frase}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
