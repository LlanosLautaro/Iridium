// Ideas (maqueta `movil-ideas` › la lista): las ideas de un proyecto (o las sueltas), como en la PC: las de la IA con
// el robot, las aprobadas en verde y los enlaces para revisar. Arriba, los lugares (el último elegido primero) y Anotar.
// Revisar, aprobar o hablar de una idea sigue en la PC. Lo anotado sin la PC va arriba, con «En espera». Dentro de un
// proyecto (`movil-proyecto` › Ideas, T-274) es la misma lista con el lugar ya puesto: sin los lugares y con la flecha.
import type { IdeaCelular, IdeasCelular, ProyectoCelular } from '@iridium/src/compartido/celular'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import { horaDe } from '../celular'
import type { EnEspera } from '../cola'
import { SinPc } from './SinPc'

/** Un lugar de ideas: un proyecto (su id) o las sueltas del inicio. */
export const SUELTAS = 'sueltas'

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
function dia(fecha: string | null): string | null {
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
  proyecto,
}: {
  opciones: { id: string; nombre: string }[]
  lugar: string | null
  /** Las del lugar elegido; null mientras no llegan. */
  ideas: IdeasCelular | null
  cola: EnEspera[]
  sinPc: number | null
  cargando: boolean
  alElegir: (lugar: string) => void
  alAnotar: () => void
  alReintentar: () => void
  alDescartar: (id: string) => void
  /** Dentro de un proyecto: su nombre arriba, la flecha que vuelve a la lista y sin elegir el lugar. */
  proyecto?: { nombre: string; alVolver: () => void }
}) {
  const enCola = cola.filter(
    (e): e is Extract<EnEspera, { tipo: 'idea' }> =>
      e.tipo === 'idea' && (e.proyecto?.id ?? SUELTAS) === lugar,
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
        <button type="button" className="boton secundario chico" onClick={alAnotar}>
          <Icono nombre="mas" />
          Anotar
        </button>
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
            <div key={i.codigo} className={i.estado === 'aprobada' ? 'idea aprobada' : 'idea'}>
              <span className="ic-idea">
                <Icono nombre={i.de === 'enlace' ? 'abrir' : i.de === 'IA' ? 'robot' : 'ideas'} />
              </span>
              <span className="cuerpo-i">
                <span>{i.titulo}</span>
                <span className="linea">{lineaDe(i)}</span>
              </span>
            </div>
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
