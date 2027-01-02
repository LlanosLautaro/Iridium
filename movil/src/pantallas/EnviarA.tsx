// Lo que comparte otra app (maqueta `movil-compartir`, AN-I17, T-479): qué traes, a dónde va y, si quieres, una nota.
// Cada destino dice cómo queda ahí. Nada se envía hasta tocar Enviar; después, a dónde fue y cómo ir a verlo.
import { leerAnotado } from '@iridium/src/compartido/anotado'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import { useEffect, useState } from 'react'
import {
  type ComoQueda,
  comoQueda,
  type Destino,
  ENLACES,
  MAXIMO_NOTA,
  SIN_PROYECTO,
  SUELTAS,
} from '../compartido'
import type { FotoLista } from '../fotos'
import { Miniaturas, useFotos } from './Fotos'

/** Lo de un Enviar a… abierto, que sigue ahí si otra cosa se abre encima. */
export interface BorradorEnviar {
  texto: string
  nota: string
  destino: string | null
  /** Lo que no entró de lo compartido. */
  aviso: string | null
  /** Las fotos que todavía no se leyeron: se leen una sola vez. */
  porSumar: (() => Promise<Blob | null>)[]
  /** Los últimos lugares usados al abrirlo: la lista no se reordena mientras se elige. */
  recientes: string[]
}

/** Lo que se envió, para decir a dónde fue. */
export interface Envio {
  /** El de la cola. */
  id: string
  destino: Destino
  como: 'idea' | 'enlace'
  texto: string
  fotos: FotoLista[]
  borrador: BorradorEnviar
}

/** Enviándose, En espera de la PC, ya en la PC, o por qué la PC no lo aceptó. */
export type EstadoEnvio = 'enviando' | 'espera' | 'llego' | { problema: string }

const COMO = { idea: 'idea', enlace: 'enlace por revisar' } as const

const sitioDe = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return 'una página'
  }
}

/** El texto o el enlace que traes, cortado si es largo. */
function LoQueTraes({ texto }: { texto: string }) {
  const [entero, setEntero] = useState(false)
  const a = leerAnotado(texto)
  if (!a) return null
  const largo = texto.length > 240 || texto.split('\n').length > 5
  const nota = a.tipo === 'enlace' ? a.descripcion : a.nota
  return (
    <div className="traes">
      {a.tipo === 'enlace' ? (
        <>
          <span className="gris">Un enlace de {sitioDe(a.url)}</span>
          <p className={entero ? '' : 'cortado'}>{a.url}</p>
        </>
      ) : (
        <p className={`${nota ? 'titulo' : ''}${entero ? '' : ' cortado'}`}>{a.titulo}</p>
      )}
      {nota && <p className={entero ? 'nota-t' : 'nota-t cortado'}>{nota}</p>}
      {largo && (
        <button type="button" className="boton sin-fondo chico" onClick={() => setEntero(!entero)}>
          {entero ? 'Ver menos' : 'Ver todo'}
        </button>
      )}
    </div>
  )
}

function FilaDestino({
  d,
  queda,
  elegido,
  alElegir,
}: {
  d: Destino
  queda: ComoQueda
  elegido: boolean
  alElegir: () => void
}) {
  const p = d.proyecto
  return (
    <button
      type="button"
      className="destino"
      aria-pressed={elegido}
      disabled={queda.como === null}
      onClick={alElegir}
    >
      <span className="logo">
        {p ? (
          p.icono ? (
            <img src={p.icono} alt="" />
          ) : (
            p.inicial
          )
        ) : (
          <Icono nombre={d.id === ENLACES ? 'enlace' : 'ideas'} />
        )}
      </span>
      <span className="cuerpo-p">
        <span className="nombre">{d.nombre}</span>
        <span className="linea">{queda.como === null ? queda.porQue : `Queda como ${COMO[queda.como]}`}</span>
      </span>
      {elegido && <Icono nombre="check" />}
    </button>
  )
}

export function EnviarA({
  proyectos,
  claveFotos,
  borrador,
  alCerrar,
  alEnviar,
}: {
  /** Tus proyectos, los últimos usados primero. */
  proyectos: Destino[]
  /** Dónde se recuerdan sus fotos mientras otra pantalla está encima. */
  claveFotos: string
  /** Se pone al día con cada cambio. */
  borrador: BorradorEnviar
  alCerrar: () => void
  alEnviar: (destino: Destino, como: 'idea' | 'enlace', texto: string, fotos: FotoLista[]) => void
}) {
  const [elegido, setElegido] = useState(borrador.destino)
  const [nota, setNota] = useState(borrador.nota)
  const f = useFotos(claveFotos, 'idea')
  const { fotos, achicando } = f
  // biome-ignore lint/correctness/useExhaustiveDependencies: una sola vez, al abrir con lo compartido.
  useEffect(() => {
    void f.sumar(borrador.porSumar.splice(0))
  }, [])
  // Mientras se preparan, ya se sabe que trae fotos: los destinos no cambian de golpe al terminar.
  const conFotos = fotos.length > 0 || achicando
  const hayAlgo = borrador.texto !== '' || conFotos
  const queda = (d: Destino) =>
    comoQueda(d, { texto: borrador.texto, nota, fotos: conFotos ? Math.max(1, fotos.length) : 0 })
  const destino = [...SIN_PROYECTO, ...proyectos].find((d) => d.id === elegido)
  const final = destino && queda(destino)
  const puede = hayAlgo && !achicando && final !== undefined && final.como !== null
  const grupo = (titulo: string, destinos: Destino[]) => (
    <section className="destinos" aria-label={titulo}>
      <h2>{titulo}</h2>
      {destinos.map((d) => (
        <FilaDestino
          key={d.id}
          d={d}
          queda={queda(d)}
          elegido={d.id === elegido}
          alElegir={() => {
            borrador.destino = d.id
            setElegido(d.id)
          }}
        />
      ))}
    </section>
  )

  return (
    <div className="pantalla">
      <header className="cab-cel">
        <button
          type="button"
          className="boton solo-icono volver"
          aria-label="Cerrar sin enviar"
          onClick={alCerrar}
        >
          <Icono nombre="x" />
        </button>
        <h1 className="chico">Enviar a…</h1>
      </header>
      <div className="cuerpo-cel">
        <div className="anotar-cel">
          <LoQueTraes texto={borrador.texto} />
          <Miniaturas f={f} sacar="Quitar la foto" />
          {achicando && <p className="gris nota">Preparando las fotos…</p>}
          {borrador.aviso && <p className="gris nota">{borrador.aviso}</p>}
          {f.aviso && <p className="gris nota">{f.aviso}</p>}
          {!hayAlgo && !borrador.aviso && <p className="gris nota">No queda nada para enviar.</p>}
        </div>
        {hayAlgo && grupo('Sin proyecto', SIN_PROYECTO)}
        {hayAlgo && proyectos.length > 0 && grupo('Tus proyectos', proyectos)}
      </div>
      {hayAlgo && (
        <div className="pie-cel de-compartir">
          <input
            className="campo"
            aria-label="Nota"
            placeholder="Sumar una nota (opcional)"
            value={nota}
            maxLength={MAXIMO_NOTA}
            onChange={(e) => {
              borrador.nota = e.target.value
              setNota(e.target.value)
            }}
          />
          <button
            type="button"
            className="boton principal"
            disabled={!puede}
            onClick={() => {
              if (destino && final?.como) alEnviar(destino, final.como, final.texto, fotos)
            }}
          >
            <span>
              {achicando
                ? 'Preparando las fotos…'
                : destino && final?.como
                  ? `Enviar a ${destino.nombre}`
                  : 'Elige a dónde va'}
            </span>
          </button>
        </div>
      )}
    </div>
  )
}

/** Dónde se encuentra en la PC. */
const enLaPc = (d: Destino) =>
  d.proyecto ? `${d.nombre} › Ideas` : d.id === SUELTAS ? 'Iridium › Ideas' : 'Iridium › Enlaces'

export function Enviado({
  envio,
  estado,
  alVer,
  alListo,
  alElegirOtro,
}: {
  envio: Envio
  estado: EstadoEnvio
  alVer: () => void
  alListo: () => void
  /** Vuelve a elegir con todo lo compartido puesto. */
  alElegirOtro: () => void
}) {
  const { destino, como, texto, fotos } = envio
  const a = leerAnotado(texto)
  const problema = typeof estado === 'object' ? estado.problema : null
  const titulo = problema
    ? `No se pudo enviar a ${destino.nombre}`
    : estado === 'llego'
      ? `Enviado a ${destino.nombre}`
      : estado === 'espera'
        ? `En espera para ${destino.nombre}`
        : `Enviando a ${destino.nombre}…`
  const detalle =
    problema ??
    (estado === 'llego'
      ? `Ya está en tu PC, en ${enLaPc(destino)}.`
      : estado === 'espera'
        ? 'Tu PC no responde. Queda guardado en el celular y sale solo cuando Iridium encuentre tu PC.'
        : 'Pasando a tu PC.')
  return (
    <div className="pantalla">
      <div
        className={`enviado ${problema || estado === 'espera' ? 'ambar' : estado === 'llego' ? 'bien' : ''}`}
      >
        <Icono
          nombre={problema ? 'error' : estado === 'llego' ? 'check' : estado === 'espera' ? 'reloj' : 'sync'}
          gira={estado === 'enviando'}
        />
        <h1 aria-live="polite">{titulo}</h1>
        <div className="traes">
          <span className="gris">
            {estado === 'llego' ? 'Quedó' : 'Queda'} como {COMO[como]}
          </span>
          {a && <p className="cortado">{a.tipo === 'enlace' ? a.url : a.titulo}</p>}
          {fotos.length > 0 && (
            <div className="fotos">
              {fotos.map((x, i) => (
                <span key={x.vista.slice(-40) + String(i)} className="foto">
                  <img src={x.vista} alt={`Foto ${i + 1}`} />
                </span>
              ))}
            </div>
          )}
        </div>
        <p className="gris">{detalle}</p>
      </div>
      <div className="pie-cel de-compartir">
        {problema ? (
          <button type="button" className="boton principal" onClick={alElegirOtro}>
            <span>Elegir otro destino</span>
          </button>
        ) : (
          <button type="button" className="boton principal" onClick={alVer}>
            <span>Ver en {destino.nombre}</span>
          </button>
        )}
        <button type="button" className="boton secundario" onClick={alListo}>
          Listo
        </button>
      </div>
    </div>
  )
}
