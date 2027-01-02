// Ideas (maqueta `movil-ideas` › la lista): las ideas de un proyecto (o las sueltas), como en la PC: las de la IA con
// el robot, las aprobadas en verde y los enlaces para revisar. Arriba, los lugares (el último elegido primero) y Anotar.
// Tocar una la abre entera (`IdeaAbierta`, T-320) si la PC sabe hacerlo; hablar de ella sigue en la PC. Lo anotado sin la PC va arriba, con «En espera». Dentro de un
// proyecto (`movil-proyecto` › Ideas, T-274) es la misma lista con el lugar ya puesto: sin los lugares y con la flecha.
import type { IdeaCelular, IdeasCelular, ProyectoCelular } from '@iridium/src/compartido/celular'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import { useCallback } from 'react'
import { horaDe } from '../celular'
import type { DecisionEnEspera, EnEspera } from '../cola'
import { SUELTAS } from '../compartido'
import { decisionesDe, estadoConCola } from '../idea-abierta'
import { SinPc } from './SinPc'

/** Los lugares para elegir, el último usado primero: los proyectos no archivados y «Sueltas». */
export function lugares(
  proyectos: ProyectoCelular[],
  ultimo: string | null,
): { id: string; nombre: string }[] {
  const todos = [
    ...proyectos.filter((p) => !p.archivado).map((p) => ({ id: p.id, nombre: p.nombre })),
    { id: SUELTAS, nombre: 'Sueltas' },
  ]
  const i = todos.findIndex((l) => l.id === ultimo)
  const primero = todos[i]
  return i > 0 && primero ? [primero, ...todos.slice(0, i), ...todos.slice(i + 1)] : todos
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

/** «28 nov» de `2026-11-28`. */
export function dia(fecha: string | null): string | null {
  const m = fecha ? /^\d{4}-(\d{2})-(\d{2})$/.exec(fecha) : null
  return m ? `${Number(m[2])} ${MESES[Number(m[1]) - 1] ?? ''}` : null
}

function lineaDe(i: IdeaCelular): string {
  const partes: string[] = []
  if (i.de === 'enlace') partes.push(...[i.sitio, 'para revisar'].filter((x): x is string => Boolean(x)))
  else if (i.de === 'IA') partes.push('de la IA')
  if (i.estado === 'aprobada') partes.push('aprobada')
  if (i.estado === 'rechazada') partes.push('rechazada')
  if (i.estado === 'hecha') partes.push('hecha')
  if (i.de !== 'enlace') partes.push(i.codigo)
  const d = dia(i.fecha)
  if (d) partes.push(d)
  return partes.join(' · ')
}

/** Un renglón de la lista: se toca para abrirla, menos un enlace o con una PC que todavía no las abre. */
function Fila({
  i,
  decisiones,
  recien,
  alAbrir,
}: {
  i: IdeaCelular
  decisiones: DecisionEnEspera[]
  /** La que se acaba de enviar desde otra app (T-479). */
  recien: boolean
  alAbrir: (() => void) | null
}) {
  const estado = estadoConCola(i.estado, decisiones)
  const clase = `idea${estado === 'aprobada' ? ' aprobada' : ''}`
  const aLaVista = useCallback(
    (e: HTMLElement | null) => {
      if (recien) e?.scrollIntoView({ block: 'nearest' })
    },
    [recien],
  )
  const adentro = (
    <>
      <span className="ic-idea">
        <Icono nombre={i.de === 'enlace' ? 'abrir' : i.de === 'IA' ? 'robot' : 'ideas'} />
      </span>
      <span className="cuerpo-i">
        <span>{i.titulo}</span>
        <span className="linea">
          {recien && <span className="senal verde">Recién enviado</span>}
          <span>{lineaDe({ ...i, estado })}</span>
          {i.conviene && estado === 'sin-evaluar' && (
            <span className="senal conviene">
              <Icono nombre="estrella" />
              Conviene {i.conviene}
            </span>
          )}
          {i.comentada && (
            <span className="senal">{i.comentada === 'espera' ? 'Comentada' : 'Con respuesta'}</span>
          )}
          {decisiones.some((d) => !d.problema) && (
            <span className="senal">
              <Icono nombre="reloj" />
              En espera
            </span>
          )}
        </span>
      </span>
    </>
  )
  return alAbrir ? (
    <button ref={aLaVista} type="button" className={clase} onClick={alAbrir}>
      {adentro}
    </button>
  ) : (
    <div ref={aLaVista} className={clase}>
      {adentro}
    </div>
  )
}

export function Ideas({
  opciones,
  lugar,
  ideas,
  cola,
  sinPc,
  cargando,
  alElegir,
  alAnotar,
  alReintentar,
  alDescartar,
  alAbrir,
  proyecto,
  recien = null,
}: {
  opciones: { id: string; nombre: string }[]
  lugar: string | null
  /** Las del lugar elegido; null mientras no llegan. */
  ideas: IdeasCelular | null
  cola: EnEspera[]
  sinPc: number | null
  cargando: boolean
  alElegir: (lugar: string) => void
  /** Sin esto, el lugar se mira y no se anota ahí. */
  alAnotar?: () => void
  alReintentar: () => void
  alDescartar: (id: string) => void
  alAbrir: (i: IdeaCelular) => void
  /** Dentro de un proyecto: su nombre arriba, la flecha que vuelve a la lista y sin elegir el lugar. */
  proyecto?: { nombre: string; alVolver: () => void }
  /** El código de lo que se acaba de enviar desde otra app, para marcarlo (T-479). */
  recien?: string | null
}) {
  const enCola = cola.filter(
    (e): e is Extract<EnEspera, { tipo: 'idea' }> =>
      e.tipo === 'idea' && (e.proyecto?.id ?? SUELTAS) === lugar,
  )
  // Lo decidido en una idea que la PC no aceptó: arriba, por si la idea ya no está para abrirla.
  const noAceptadas = cola.filter(
    (e): e is DecisionEnEspera => e.tipo === 'decision' && e.lugar === lugar && Boolean(e.problema),
  )
  return (
    <div className="pantalla con-abajo">
      <header className="cab-cel">
        {proyecto ? (
          <>
            <button
              type="button"
              className="boton solo-icono volver"
              aria-label="Volver"
              onClick={proyecto.alVolver}
            >
              <Icono nombre="izquierda" />
            </button>
            <h1 className="chico">{proyecto.nombre}</h1>
          </>
        ) : (
          <h1>Ideas</h1>
        )}
        {alAnotar && (
          <button type="button" className="boton secundario chico" onClick={alAnotar}>
            <Icono nombre="mas" />
            Anotar
          </button>
        )}
      </header>
      <div className="cuerpo-cel">
        {sinPc !== null && <SinPc hora={sinPc} ocupado={cargando} alReintentar={alReintentar} enEspera />}
        {!proyecto && (
          <div className="filtros filtros-cel">
            {opciones.map((l) => (
              <button
                key={l.id}
                type="button"
                className={l.id === lugar ? 'filtro elegido' : 'filtro'}
                onClick={() => alElegir(l.id)}
              >
                {l.nombre}
              </button>
            ))}
          </div>
        )}
        <div className="ideas-lista">
          {noAceptadas.map((e) => (
            <div key={e.id} className="idea">
              <span className="ic-idea">
                <Icono nombre="ideas" />
              </span>
              <span className="cuerpo-i">
                <span>{e.titulo}</span>
                <span className="linea">
                  <span className="problema-idea">{e.problema}</span>
                  <button type="button" className="boton sin-fondo chico" onClick={() => alDescartar(e.id)}>
                    Descartar
                  </button>
                </span>
              </span>
            </div>
          ))}
          {enCola.map((e) => (
            <div key={e.id} className="idea">
              <span className="ic-idea">
                <Icono nombre="ideas" />
              </span>
              <span className="cuerpo-i">
                <span>{e.titulo}</span>
                <span className="linea">
                  {e.problema ? (
                    <>
                      <span className="senal ambar">{e.problema}</span>
                      <button
                        type="button"
                        className="boton sin-fondo chico"
                        onClick={() => alDescartar(e.id)}
                      >
                        Descartar
                      </button>
                    </>
                  ) : (
                    <span className="senal">
                      <Icono nombre="reloj" />
                      En espera · {horaDe(e.cuando)}
                    </span>
                  )}
                </span>
              </span>
              {e.pedido.fotos[0] && (
                <img
                  className="mini"
                  alt="Foto"
                  src={`data:${e.pedido.fotos[0].mime};base64,${e.pedido.fotos[0].base64}`}
                />
              )}
            </div>
          ))}
          {ideas?.ideas.map((i) => (
            <Fila
              key={i.codigo}
              i={i}
              recien={i.codigo === recien}
              decisiones={lugar ? decisionesDe(cola, lugar, i.codigo) : []}
              alAbrir={ideas.seAbren && i.de !== 'enlace' ? () => alAbrir(i) : null}
            />
          ))}
        </div>
        {ideas?.sinFramework && (
          <div className="recuadro vacio">
            <strong>Este proyecto no tiene ideas</strong>
            <span>No sigue el framework de Iridium: sus ideas se anotan en la PC.</span>
          </div>
        )}
        {ideas && !ideas.sinFramework && ideas.ideas.length === 0 && enCola.length === 0 && (
          <div className="recuadro vacio">
            <strong>Todavía no hay ideas</strong>
            <span>Toca Anotar para escribir una, con foto si quieres.</span>
          </div>
        )}
        {!ideas && cargando && <p className="gris">Cargando…</p>}
      </div>
    </div>
  )
}
