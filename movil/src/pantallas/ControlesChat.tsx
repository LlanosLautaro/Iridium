// Los controles del Chat (T-320, maqueta `movil-chat-ia`): la línea de arriba del cuadro, con qué modelo y esfuerzo
// trabaja la conversación y cuánto se usó, y las hojas que abren desde abajo. Las cuentas son las de la PC
// (`compartido/modelos-ia.ts`) y el detalle del uso, el de su barra de estado (`ui/DetalleUso.tsx`).
import type { IaCelular, UsoCelular } from '@iridium/src/compartido/celular'
import {
  ajusteAlElegir,
  descripcionModelo,
  detalleCodex,
  elegidoDe,
  NOMBRE_ESFUERZO,
  nombreModelo,
} from '@iridium/src/compartido/modelos-ia'
import {
  type AjusteIa,
  esDeCodex,
  type ModeloIa,
  nombreDeVentana,
  type VentanaUso,
} from '@iridium/src/compartido/puente'
import { DetalleUso, nivel } from '@iridium/src/renderer/ui/DetalleUso'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import { type ReactNode, useEffect, useRef } from 'react'
import { horaDe } from '../celular'

/** Las hojas que se abren desde el Chat. */
export type HojaChat = 'modelo' | 'uso'

/** Las ventanas que se ven en la línea: las de la IA que trabaja, dos como mucho. */
export function ventanasALaVista(uso: UsoCelular, conCodex: boolean): { nombre: string; v: VentanaUso }[] {
  const claude = [
    ...(uso.claude?.cincoHoras ? [{ nombre: '5 h', v: uso.claude.cincoHoras }] : []),
    ...(uso.claude?.semana ? [{ nombre: 'Semana', v: uso.claude.semana }] : []),
  ]
  const codex = uso.codex.map((v) => ({ nombre: nombreDeVentana(v.minutos), v }))
  const primero = conCodex ? codex : claude
  return (primero.length ? primero : conCodex ? claude : codex).slice(0, 2)
}

export function LineaIa({
  ia,
  ajuste,
  conversacion,
  uso,
  apagado,
  alAbrir,
}: {
  ia: IaCelular | undefined
  /** Con qué trabaja la que se ve, o lo elegido para la nueva. */
  ajuste: AjusteIa | undefined
  conversacion: string | null
  uso: UsoCelular | undefined
  /** Sin la PC: el modelo no se cambia; el uso se mira igual. */
  apagado: boolean
  alAbrir: (h: HojaChat) => void
}) {
  const con = ia && ajuste ? elegidoDe(ia.modelos, ajuste, conversacion) : null
  const ventanas = uso ? ventanasALaVista(uso, esDeCodex(con?.modelo.id)) : []
  if (!con && ventanas.length === 0) return null
  const texto = con && [con.nombre, con.esfuerzoQueSeUsa && NOMBRE_ESFUERZO[con.esfuerzoQueSeUsa]]
  return (
    <div className="linea-ia">
      {texto && (
        <button
          type="button"
          className="boton sin-fondo"
          aria-label={`Modelo: ${texto.filter(Boolean).join(', ')}`}
          disabled={apagado}
          onClick={() => alAbrir('modelo')}
        >
          <Icono nombre="atomo" />
          <span className="nom">{texto.filter(Boolean).join(' · ')}</span>
        </button>
      )}
      {ventanas.length > 0 && (
        <button
          type="button"
          className="boton sin-fondo uso-linea"
          aria-label="Uso de la suscripción"
          onClick={() => alAbrir('uso')}
        >
          {ventanas.map(({ nombre, v }) => (
            <span key={nombre} data-nivel={nivel(v)}>
              {nombre} {v.agotada ? 'agotado' : `${Math.round(v.usado)} %`}
            </span>
          ))}
        </button>
      )}
    </div>
  )
}

/** Una hoja que sube desde abajo; tocar afuera la cierra, y Atrás también (es una capa de la app). */
function Hoja({ titulo, alCerrar, children }: { titulo: string; alCerrar: () => void; children: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null)
  useEffect(() => caja.current?.focus(), [])
  return (
    <div className="velo-hoja">
      <button type="button" className="fuera-hoja" aria-label="Cerrar" onClick={alCerrar} />
      <div className="hoja" role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1} ref={caja}>
        <header>
          <h2>{titulo}</h2>
          <button type="button" className="boton solo-icono" aria-label="Cerrar la hoja" onClick={alCerrar}>
            <Icono nombre="x" />
          </button>
        </header>
        {children}
      </div>
    </div>
  )
}

export function HojaModelo({
  ia,
  ajuste,
  conversacion,
  uso,
  soloEsta,
  alElegir,
  alCerrar,
}: {
  ia: IaCelular
  ajuste: AjusteIa
  conversacion: string | null
  uso: UsoCelular | undefined
  /** La de un frente en paralelo: no se empieza otra, así que solo se ofrecen los de su IA. */
  soloEsta: boolean
  /** `otraIa`: es de la otra IA y hace falta una conversación nueva. */
  alElegir: (a: AjusteIa, otraIa: boolean) => void
  alCerrar: () => void
}) {
  const con = elegidoDe(ia.modelos, ajuste, conversacion)
  if (!con) return null
  const conCodex = esDeCodex(con.modelo.id)
  const otra = (m: ModeloIa) => conversacion !== null && esDeCodex(m.id) !== conCodex
  const grupos = [
    { nombre: 'Claude', modelos: ia.modelos.filter((m) => m.motor !== 'codex') },
    { nombre: 'OpenAI · Codex', modelos: ia.modelos.filter((m) => m.motor === 'codex') },
  ].filter((g) => g.modelos[0] && !(soloEsta && otra(g.modelos[0])))
  const deSiempre = con.modelo.esfuerzoPredeterminado
  return (
    <Hoja titulo="Con qué trabaja" alCerrar={alCerrar}>
      <p>{conversacion === null ? 'Para esta conversación nueva.' : 'Vale desde el próximo mensaje.'}</p>
      {con.modelo.esfuerzos.length > 0 && (
        <>
          <h3 id="esfuerzo-hoja">Esfuerzo</h3>
          <div className="esfuerzos" role="radiogroup" aria-labelledby="esfuerzo-hoja">
            {[null, ...con.modelo.esfuerzos].map((e) => (
              // biome-ignore lint/a11y/useSemanticElements: es un botón que elige, como los filtros.
              <button
                key={e ?? 'siempre'}
                type="button"
                role="radio"
                aria-checked={e === con.esfuerzo}
                className={e === con.esfuerzo ? 'filtro elegido' : 'filtro'}
                onClick={() => alElegir({ modelo: ajusteDe(con.modelo), esfuerzo: e }, false)}
              >
                {e
                  ? NOMBRE_ESFUERZO[e]
                  : `Predeterminado${deSiempre ? ` (${NOMBRE_ESFUERZO[deSiempre]})` : ''}`}
              </button>
            ))}
          </div>
        </>
      )}
      {grupos.map((g) => (
        <section key={g.nombre}>
          <h3>{g.nombre}</h3>
          {g.nombre !== 'Claude' && (
            <p>{detalleCodex(uso?.planCodex ?? null, uso?.codex[0]?.usado ?? null)}</p>
          )}
          {g.modelos[0] && otra(g.modelos[0]) && <p>Es otra IA: empieza una conversación nueva.</p>}
          {g.modelos.map((m) => {
            const actual = m.id === con.modelo.id
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={actual}
                className={actual ? 'opcion-hoja actual' : 'opcion-hoja'}
                onClick={() => alElegir(ajusteAlElegir(m, con), otra(m))}
              >
                <span>
                  {nombreModelo(m, ia.modelos)}
                  <small>{descripcionModelo(m)}</small>
                </span>
                {actual && <Icono nombre="check" />}
              </button>
            )
          })}
        </section>
      ))}
    </Hoja>
  )
}

/** El id que se guarda: el de Claude Code es null. */
const ajusteDe = (m: ModeloIa) => (m.id === 'default' ? null : m.id)

export function HojaUso({
  uso,
  sinPc,
  alCerrar,
}: {
  uso: UsoCelular
  /** De cuándo es lo que se ve si la PC no responde (0 si no se sabe). */
  sinPc: number | null
  alCerrar: () => void
}) {
  const leido = uso.claude?.leido
  return (
    <Hoja titulo="Uso" alCerrar={alCerrar}>
      {sinPc !== null && (
        <p>
          {leido || sinPc
            ? `Tu PC no responde: es de las ${horaDe(leido ?? sinPc)}.`
            : 'Tu PC no responde: es lo último que se vio.'}
        </p>
      )}
      <DetalleUso uso={uso.claude} codex={uso.codex} plan={uso.planCodex} />
    </Hoja>
  )
}
