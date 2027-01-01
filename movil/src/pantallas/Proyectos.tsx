// Proyectos (maqueta `movil-inicio`): la grilla de la PC, una fila por proyecto con su hito o frente, cuántas
// preguntas te esperan (en naranja si alguna frena), en verde «Trabajando» si una IA tuya trabaja ahí (T-240) y, con
// el robot, lo que avanza solo ahora. El logo es el ícono de la ficha (T-241) o la inicial. Sin la PC, lo último visto
// con su hora y Reintentar. Antes de la lista, el chat general (T-320). Arriba, lo que se ofrece (la versión nueva, los avisos); abajo, cómo están los avisos.
import type { ProyectoCelular } from '@iridium/src/compartido/celular'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import type { ReactNode } from 'react'
import { SinPc } from './SinPc'

export function Proyectos({
  proyectos,
  general,
  sinPc,
  cargando,
  alAbrir,
  alAbrirGeneral,
  alReintentar,
  arriba,
  abajo,
}: {
  proyectos: ProyectoCelular[] | null
  /** El chat general (T-320); null si la PC no lo ofrece. */
  general: ProyectoCelular | null
  /** La hora de lo que se ve si la PC no responde; null si respondió. */
  sinPc: number | null
  cargando: boolean
  alAbrir: (p: ProyectoCelular) => void
  alAbrirGeneral: (g: ProyectoCelular) => void
  alReintentar: () => void
  /** Lo que va antes de la lista: el aviso de la versión nueva de la app (AN-I4). */
  arriba?: ReactNode
  /** Lo que va después de la lista: cómo están los avisos (AN-I3). */
  abajo?: ReactNode
}) {
  const visibles = proyectos?.filter((p) => !p.archivado) ?? null
  return (
    <div className="pantalla con-abajo">
      <header className="cab-cel">
        <h1>Proyectos</h1>
      </header>
      <div className="cuerpo-cel">
        {arriba}
        {sinPc !== null && <SinPc hora={sinPc} ocupado={cargando} alReintentar={alReintentar} />}
        {general && (
          <button type="button" className="proy de-general" onClick={() => alAbrirGeneral(general)}>
            <span className="logo">
              <Icono nombre="comentar" />
            </span>
            <span className="cuerpo-p">
              <span className="nombre">{general.nombre}</span>
              <span className="linea">Ideas sueltas y varios proyectos a la vez</span>
              {sinPc === null && (general.trabajando ?? 0) > 0 && (
                <span className="senal verde trabaja">
                  <Icono nombre="sync" gira />
                  <span>Trabajando</span>
                </span>
              )}
            </span>
            <Icono nombre="izquierda" style={{ transform: 'scaleX(-1)' }} />
          </button>
        )}
        {visibles === null ? (
          cargando && <p className="gris">Buscando tu PC…</p>
        ) : visibles.length === 0 ? (
          <div className="recuadro vacio">
            <strong>Todavía no hay proyectos</strong>
            <span>Los que crees en Iridium, en tu PC, aparecen aquí.</span>
          </div>
        ) : (
          <ul className="proyectos">
            {visibles.map((p) => {
              const cuenta = p.preguntas.sinResponder
              // Sin la PC, lo que se ve es de antes: nada trabaja (T-351).
              const enVivo = sinPc === null
              const trabajan = enVivo ? (p.trabajando ?? 0) : 0
              return (
                <li key={p.id}>
                  <button type="button" className="proy" onClick={() => alAbrir(p)}>
                    <span className="logo">{p.icono ? <img src={p.icono} alt="" /> : p.inicial}</span>
                    <span className="cuerpo-p">
                      <span className="nombre">{p.nombre}</span>
                      {p.detalle && <span className="linea">{p.detalle}</span>}
                      {trabajan > 0 && (
                        <span className="senal verde trabaja">
                          <Icono nombre="sync" gira />
                          <span>{trabajan === 1 ? 'Trabajando' : `${trabajan} trabajando`}</span>
                        </span>
                      )}
                      {enVivo && p.espera && trabajan === 0 && !p.avanza && (
                        <span className="senal trabaja">
                          <Icono nombre="reloj" />
                          <span>Espera algo que dejó corriendo</span>
                        </span>
                      )}
                      {enVivo && p.avanza && (
                        <span className="senal verde avanza">
                          <Icono nombre="robot" />
                          <span>Avanza solo: {p.avanza}</span>
                        </span>
                      )}
                    </span>
                    {cuenta > 0 && (
                      <span
                        className={p.preguntas.frenan > 0 ? 'cuenta frena' : 'cuenta'}
                        title={`${cuenta} ${cuenta === 1 ? 'pregunta te espera' : 'preguntas te esperan'}`}
                      >
                        {cuenta}
                      </span>
                    )}
                    <Icono nombre="izquierda" style={{ transform: 'scaleX(-1)' }} />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        {abajo}
      </div>
    </div>
  )
}
