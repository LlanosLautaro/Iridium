// Una idea entera (maqueta `movil-idea`, T-320), lo mismo que al abrirla en la PC: la nota con su formato y sus fotos,
// lo que recomienda la IA, los comentarios y, abajo a mano del pulgar, Rechazar y Aprobar (el mismo otra vez la deja sin
// evaluar). Rechazada, ofrece decir por qué. Lo decidido se ve en el momento; sin la PC, dice «En espera». Lo escrito y
// no mandado queda en el celular.
import type { IdeaCelular, IdeaEntera, PedidoDecidirIdea } from '@iridium/src/compartido/celular'
import { diaCorto } from '@iridium/src/compartido/fechas'
import { type Bloque, leerNotas } from '@iridium/src/compartido/notas'
import { ConFormato } from '@iridium/src/renderer/ui/ConFormato'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import { useEffect, useRef, useState } from 'react'
import type { DecisionEnEspera } from '../cola'
import { guardarEscrito, leerEscrito } from '../guardado'
import { alTocar, ideaConCola } from '../idea-abierta'
import { SinPc } from './SinPc'

type SinPedido<T> = T extends unknown ? Omit<T, 'pedido'> : never
export type AccionDeIdea = SinPedido<PedidoDecidirIdea>

/** Un campo que guarda en el celular lo que se escribe; `null`, todavía no se tocó. */
function useEscrito(clave: string): [string | null, (t: string | null) => void] {
  const [escrito, setEscrito] = useState<string | null>(null)
  useEffect(() => {
    let vivo = true
    void leerEscrito(clave).then((t) => {
      if (vivo && t) setEscrito((x) => x ?? t)
    })
    return () => {
      vivo = false
    }
  }, [clave])
  return [
    escrito,
    (t) => {
      setEscrito(t)
      void guardarEscrito(clave, t ?? '')
    },
  ]
}

/** Una foto alta no empuja lo demás: se ve hasta media pantalla y se agranda al tocarla. */
function Foto({ src }: { src: string }) {
  const [grande, setGrande] = useState(false)
  return (
    <button
      type="button"
      className={grande ? 'foto-idea grande' : 'foto-idea'}
      aria-label={grande ? 'Achicar la foto' : 'Agrandar la foto'}
      onClick={() => setGrande((g) => !g)}
    >
      <img src={src} alt="Foto de la idea" />
    </button>
  )
}

function Bloques({ idea, sinPc, cargando }: { idea: IdeaEntera; sinPc: boolean; cargando: boolean }) {
  const ver = (b: Bloque, n: number) => {
    if (b.tipo === 'fecha') return null
    if (b.tipo === 'parrafo') {
      const texto = b.partes
        .map((p) => (p.tipo === 'texto' ? p.texto : p.texto ? `[${p.texto}](${p.url})` : p.url))
        .join('')
      return (
        <p key={n}>
          <ConFormato texto={texto} />
        </p>
      )
    }
    if (b.tipo === 'vista') {
      const imagen = b.imagen ? idea.imagenes[b.imagen] : undefined
      return (
        <a key={n} className="nota-vista" href={b.url} target="_blank" rel="noopener noreferrer">
          {imagen && <img src={imagen} alt="" />}
          <div className="vista-texto">
            <span className="vista-titulo">{b.titulo}</span>
            {b.descripcion && <span className="vista-descripcion">{b.descripcion}</span>}
            <span className="vista-sitio">{b.url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]}</span>
          </div>
        </a>
      )
    }
    const foto = idea.imagenes[b.ruta]
    return foto ? (
      <Foto key={n} src={foto} />
    ) : (
      <span key={n} className="falta-foto">
        {sinPc
          ? 'La foto se ve cuando tu PC responda.'
          : cargando
            ? 'Cargando la foto…'
            : 'No se pudo traer esta foto.'}
      </span>
    )
  }
  return <>{leerNotas(idea.texto).map(ver)}</>
}

export function IdeaAbierta({
  lugar,
  nombre,
  fila,
  datos,
  decisiones,
  sinPc,
  cargando,
  alVolver,
  alReintentar,
  alDecidir,
  alDescartar,
}: {
  lugar: string
  /** El proyecto, o «Sueltas». */
  nombre: string
  fila: IdeaCelular
  datos: IdeaEntera | null | 'no-esta'
  /** Lo de esta idea que está en la cola. */
  decisiones: DecisionEnEspera[]
  sinPc: number | null
  cargando: boolean
  alVolver: () => void
  alReintentar: () => void
  alDecidir: (a: AccionDeIdea) => void
  alDescartar: (id: string) => void
}) {
  const clave = `${lugar}:${fila.codigo}`
  const [comentario, setComentario] = useEscrito(`comentario:${clave}`)
  const [porQue, setPorQue] = useEscrito(`motivo:${clave}`)
  const campoMotivo = useRef<HTMLDivElement>(null)
  const [recien, setRecien] = useState(false)
  useEffect(() => {
    if (recien) campoMotivo.current?.scrollIntoView({ block: 'center' })
  }, [recien])

  const entera = datos === 'no-esta' ? null : datos
  const idea = entera && ideaConCola(entera, decisiones)
  const estado = idea?.estado
  const tocar = (boton: 'aprobada' | 'rechazada') => {
    if (!estado || estado === 'hecha') return
    const nuevo = alTocar(estado, boton)
    // El porqué es del rechazo que se deja: no queda para el siguiente.
    setPorQue(null)
    setRecien(nuevo === 'rechazada')
    alDecidir({ accion: 'estado', estado: nuevo, visto: estado })
  }
  const hoy = new Date()
  const de = fila.de === 'IA' ? (idea?.marca ?? 'de la IA') : 'tu idea'
  const motivo = porQue ?? idea?.motivo ?? ''

  return (
    <div className="pantalla">
      <header className="cab-cel">
        <button type="button" className="boton solo-icono volver" aria-label="Volver" onClick={alVolver}>
          <Icono nombre="izquierda" />
        </button>
        <h1 className="chico">{nombre}</h1>
      </header>
      <div className="cuerpo-cel">
        {sinPc !== null && <SinPc hora={sinPc} ocupado={cargando} alReintentar={alReintentar} enEspera />}
        <div className="cab-preg">
          <span className="linea">
            <span className="cuenta">{fila.codigo}</span>
            <span>{de}</span>
            {fila.fecha && <span>{diaCorto(fila.fecha, hoy)}</span>}
            {estado === 'hecha' && <span className="senal">Hecha</span>}
            {idea?.enEspera && (
              <span className="senal">
                <Icono nombre="reloj" />
                En espera
              </span>
            )}
          </span>
          <h2>{idea?.titulo ?? fila.titulo}</h2>
        </div>
        {decisiones
          .filter((d) => d.problema)
          .map((d) => (
            <div key={d.id} className="recuadro aviso" role="alert">
              <Icono nombre="info" />
              <div className="cuerpo-recuadro">
                <strong>{d.problema}</strong>
                {d.porQue && <span>Tu porqué: {d.porQue}</span>}
                {d.pedido.accion === 'comentar' && <span>Tu comentario: {d.pedido.texto}</span>}
                <div className="acciones-recuadro">
                  <button type="button" className="boton secundario chico" onClick={() => alDescartar(d.id)}>
                    Entendido
                  </button>
                </div>
              </div>
            </div>
          ))}
        {datos === 'no-esta' && (
          <div className="recuadro vacio">
            <strong>Esta idea ya no está</strong>
            <span>Se borró o se movió desde la PC.</span>
          </div>
        )}
        {!idea && datos !== 'no-esta' && cargando && <p className="gris">Cargando…</p>}
        {!idea && datos !== 'no-esta' && !cargando && sinPc !== null && (
          <p className="gris">Todavía no la abriste en este celular: el resto se ve cuando tu PC responda.</p>
        )}
        {idea && (
          <>
            {idea.texto && (
              <div className="nota-idea">
                <Bloques idea={idea} sinPc={sinPc !== null} cargando={cargando} />
              </div>
            )}
            {(idea.recomendacion || idea.evaluacion) && (
              <div
                className={idea.recomendacion ? 'recuadro dicho-ia conviene' : 'recuadro dicho-ia'}
                role="note"
                aria-label="Lo que dice la IA de esta idea"
              >
                <Icono nombre={idea.recomendacion ? 'estrella' : 'robot'} />
                <div className="cuerpo-recuadro">
                  {idea.recomendacion && (
                    <>
                      <strong>
                        {idea.recomendacion.que === 'aprobar' ? 'Conviene aprobarla' : 'Conviene rechazarla'}
                      </strong>
                      <span>
                        <ConFormato
                          texto={
                            idea.recomendacion.porque.charAt(0).toUpperCase() +
                            idea.recomendacion.porque.slice(1)
                          }
                        />
                      </span>
                    </>
                  )}
                  {idea.evaluacion && (
                    <span className="evaluacion">
                      <ConFormato texto={idea.evaluacion} />
                    </span>
                  )}
                </div>
              </div>
            )}
            {estado === 'rechazada' && (
              <div className="comentar-cel" ref={campoMotivo}>
                <textarea
                  className="area"
                  aria-label="Por qué la rechazas"
                  placeholder="¿Por qué no? Si quieres, déjalo escrito…"
                  maxLength={4000}
                  value={motivo}
                  onChange={(e) => setPorQue(e.target.value)}
                />
                <button
                  type="button"
                  className="boton secundario chico"
                  disabled={motivo.trim() === idea.motivo}
                  onClick={() => {
                    alDecidir({ accion: 'motivo', motivo })
                    setPorQue(null)
                  }}
                >
                  Guardar
                </button>
              </div>
            )}
            {idea.comentarios.length > 0 && (
              <ul className="comentarios-idea" aria-label="Comentarios">
                {idea.comentarios.map((c, n) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: los comentarios solo se agregan al final.
                  <li key={n}>
                    <span className="quien-c">
                      {c.de === 'IA' ? 'La IA' : 'Tú'} · {c.espera ? 'en espera' : diaCorto(c.fecha, hoy)}
                    </span>
                    <span>
                      <ConFormato texto={c.texto} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <div className="comentar-cel">
              <textarea
                className="area"
                aria-label="Comentar esta idea"
                placeholder="Deja un comentario para la IA…"
                maxLength={4000}
                value={comentario ?? ''}
                onChange={(e) => setComentario(e.target.value)}
              />
              <button
                type="button"
                className="boton secundario chico"
                disabled={!comentario?.trim()}
                onClick={() => {
                  if (!comentario?.trim()) return
                  alDecidir({ accion: 'comentar', texto: comentario.trim() })
                  setComentario(null)
                }}
              >
                Comentar
              </button>
            </div>
          </>
        )}
      </div>
      {idea && estado !== 'hecha' && (
        <div className="pie-cel">
          <button
            type="button"
            className={estado === 'rechazada' ? 'boton secundario elegido-mal' : 'boton secundario'}
            aria-pressed={estado === 'rechazada'}
            onClick={() => tocar('rechazada')}
          >
            <Icono nombre="x" />
            {estado === 'rechazada' ? 'Rechazada' : 'Rechazar'}
          </button>
          <button
            type="button"
            className={estado === 'aprobada' ? 'boton secundario elegido-bien' : 'boton principal'}
            aria-pressed={estado === 'aprobada'}
            onClick={() => tocar('aprobada')}
          >
            <Icono nombre="check" />
            {estado === 'aprobada' ? 'Aprobada' : 'Aprobar'}
          </button>
        </div>
      )}
    </div>
  )
}
