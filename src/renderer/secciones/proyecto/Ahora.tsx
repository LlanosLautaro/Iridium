// «Ahora» en Frentes, para un proyecto que trabaja por encargos (En paralelo, parte 7; T-339, T-353, PA-I22; maquetas
// `hilos`, `hilos-te-necesita`, `hilos-frenado` y `hilos-hilo`): qué te necesita, qué trabaja, qué espera y por qué, quién
// tiene los turnos y lo que terminó hoy; el encargo de cada frente; y Frenar todo. Qué va en cada lista lo dice
// `main/core/ahora.ts`.
import { type ReactNode, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import {
  type AhoraEncargos,
  type DetenidaVista,
  type EncargoVisto,
  haceCuanto,
  type NecesitaVisto,
  type OcupaMasVisto,
  type OrdenDeCola,
  ordenCorta,
  type RecursoVisto,
  type VezBorrada,
} from '../../../compartido/encargos-vista'
import {
  type AMano,
  detalleDePrograma,
  dicho,
  type EstadoIA,
  esperaAhi,
  estadoDeEncargo,
  nombreDeFila,
  type Programa,
  type RenglonFila,
  repartirAhora,
} from '../../../compartido/estado-ia'
import { tamanoLegible } from '../../../compartido/tamanos'
import { usarEstado } from '../../estado'
import { useIas, useMinutos } from '../../marco/MarcaIA'
import { Icono } from '../../ui/Icono'
import { cuandoFue, hora } from '../../ui/tiempo'
import { lecturaCompartida, quienesTrabajan } from './lectura'

/** La tarjeta de arriba de la columna. Lleva «:», como la de los Hitos: ninguna carpeta se llama así. */
export const AHORA = ':ahora'

const CADA_MS = 30_000

/** Una sola para la conversación, sus pestañas y Frentes (T-457). */
const lectura = lecturaCompartida<AhoraEncargos | null>(
  (ruta) => window.iridium.encargosAhora(ruta),
  (_, releer) => {
    // Los encargos llegan solo cuando cambió algo; las fichas, con cada renglón: de ellas importa quién trabaja.
    const soltar = usarEstado.subscribe((s, antes) => {
      if (
        s.encargos !== antes.encargos ||
        (s.fichas !== antes.fichas && quienesTrabajan(s.fichas) !== quienesTrabajan(antes.fichas))
      )
        releer()
    })
    // Los minutos corren aunque no cambie nada.
    const reloj = setInterval(releer, CADA_MS)
    return () => {
      soltar()
      clearInterval(reloj)
    }
  },
)
const sinMirar = () => () => {}

/** Lo de ahora de un proyecto, al día con cada cambio; null si no trabaja por encargos o todavía no se leyó. */
export function useAhora(ruta: string): AhoraEncargos | null {
  const porEncargos = usarEstado((s) => s.preferencias.porEncargos.includes(ruta))
  const mirar = useCallback((avisar: () => void) => lectura.mirar(ruta, avisar), [ruta])
  // Al cambiar de proyecto, hasta leer el nuevo vale lo último que se leyó de él, nunca lo del anterior (R-232).
  const ahora = useSyncExternalStore(porEncargos ? mirar : sinMirar, () => lectura.ultimo(ruta) ?? null)
  return porEncargos ? ahora : null
}

/** Frenar todo y Reanudar la cola, en la cabecera de Frentes (PA-20): no pide confirmación porque no pierde nada. */
export function BotonFrenar({ ruta, a }: { ruta: string; a: AhoraEncargos }) {
  const [yendo, setYendo] = useState(false)
  if (!a.frenada && a.trabajando.length + a.cola.length === 0) return null
  const tocar = () => {
    setYendo(true)
    void window.iridium
      .frenarEncargos(ruta, !a.frenada)
      .catch(() => {})
      .finally(() => setYendo(false))
  }
  return (
    <button
      type="button"
      className={a.frenada ? 'boton secundario' : 'boton sin-fondo'}
      disabled={yendo}
      title={
        a.frenada
          ? 'Sigue primero lo que quedó a medias'
          : 'Detiene a los frentes y no empieza nada más. No se pierde nada: lo que trabajaba queda a medias.'
      }
      onClick={tocar}
    >
      <Icono nombre={a.frenada ? 'play' : 'pausa'} />
      {a.frenada ? 'Reanudar la cola' : 'Frenar todo'}
    </button>
  )
}

/** Cómo se llama cada frente por su carpeta, y cómo se va a él. */
export interface Frentes {
  nombre: (carpeta: string) => string
  elegir: (carpeta: string) => void
}

function DeFrente({ carpeta, f }: { carpeta: string; f: Frentes }) {
  return (
    <button type="button" className="de-frente" onClick={() => f.elegir(carpeta)}>
      {f.nombre(carpeta)}
    </button>
  )
}

const mover = (ruta: string, id: string, que: 'detener' | 'seguir') =>
  void window.iridium.moverEncargo(ruta, id, que).catch(() => {})

function useCitar(ruta: string): (e: EncargoVisto, texto?: string) => void {
  const citar = usarEstado((s) => s.citar)
  return (e, texto) =>
    citar(ruta, {
      clave: `encargo:${e.id}`,
      tipo: 'Encargo',
      nombre: e.titulo,
      texto: texto ?? `Sobre el encargo ${e.id} «${e.titulo}», del frente ${e.frente}`,
    })
}

function BotonDetener({ ruta, e }: { ruta: string; e: EncargoVisto }) {
  return (
    <button
      type="button"
      className="boton sin-fondo chico"
      title={
        e.programa
          ? 'Lo frena sin borrarlo. El programa que corre termina solo.'
          : 'Lo frena sin borrarlo: después puedes decirle que siga.'
      }
      aria-label={`Detener «${e.titulo}»`}
      onClick={() => mover(ruta, e.id, 'detener')}
    >
      Detener
    </button>
  )
}

const ICONO_ESTADO = {
  trabaja: 'sync',
  programa: 'scripts',
  fila: 'reloj',
  espera: 'reloj',
  frenado: 'pausa',
} as const

/** Cuánto lleva de lo que suele tardar, si se sabe. */
function Avance({ p }: { p: Programa }) {
  const ahora = useMinutos()
  if (!p.suele || p.desde === null) return null
  const van = Math.min(100, Math.round((100 * (ahora - p.desde)) / p.suele))
  return (
    <span
      className="avance-programa"
      role="progressbar"
      aria-valuenow={van}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="De lo que suele tardar"
    >
      <span style={{ width: `${van}%` }} />
    </span>
  )
}

const QUE_PIDIO = { pruebas: 'las pruebas', motor: 'el motor', carpeta: 'la carpeta' } as const
const enMinuscula = (t: string) => t.charAt(0).toLowerCase() + t.slice(1)
/** Cuándo pidió su turno; y lo que la frena, si no es solo que otro lo tiene. */
function pidio(r: RecursoVisto, { p, estado }: RenglonFila): string {
  const porque = p.porque ?? estado?.porque
  return (
    `${estado?.cerrado ? 'terminado, falta juntarlo: ' : ''}pidió ${QUE_PIDIO[r]} a las ${hora(p.desde)}` +
    (porque ? ` · ${enMinuscula(porque)}` : '')
  )
}

/** Cambia la cola con las reglas del Director (E-213); `quedo`, lo que se le dice a quien no ve la pantalla. */
type Conducir = (orden: OrdenDeCola, quedo: string) => void

/** Entre quiénes de su lista se puede mover un encargo: sin uno, ya está en esa punta. */
interface Vecinos {
  antes?: EncargoVisto | undefined
  despues?: EncargoVisto | undefined
}
function vecinosDe(lista: readonly (EncargoVisto | undefined)[], e: EncargoVisto): Vecinos | undefined {
  if (!e.ordena) return undefined
  const suya = lista.filter((x) => x?.ordena === e.ordena)
  const i = suya.indexOf(e)
  return suya.length > 1 ? { antes: suya[i - 1], despues: suya[i + 1] } : undefined
}

/** Pasar antes o después. En la punta el botón queda, apagado: si se fuera, el teclado perdería dónde estaba. */
function Mover({ e, entre, conducir }: { e: EncargoVisto; entre: Vecinos; conducir: Conducir }) {
  return (['antes', 'despues'] as const).map((donde) => {
    const de = entre[donde]
    const dice = donde === 'antes' ? 'antes' : 'después'
    return (
      <button
        key={donde}
        type="button"
        className={`boton solo-icono chico pasar-${donde}${de ? '' : ' apagado'}`}
        title={`Pasar ${dice}`}
        aria-label={`Pasar ${dice} «${e.titulo}»`}
        aria-disabled={!de}
        onClick={() =>
          de &&
          conducir(
            { que: 'mover', id: e.id, donde, de: de.id },
            `«${e.titulo}» quedó ${dice} de «${de.titulo}»`,
          )
        }
      >
        <Icono nombre="flecha" />
      </button>
    )
  })
}

/** Empezarlo a la fuerza o devolverlo a la cola, para uno que no empezó. */
function ComoEmpieza({ e, conducir }: { e: EncargoVisto; conducir: Conducir }) {
  return (
    <>
      {e.arranque !== 'ya' && (
        <button
          type="button"
          className="boton sin-fondo chico"
          title="No espera al tope, al orden ni a sus condiciones"
          aria-label={`Empezar ya «${e.titulo}»`}
          onClick={() => conducir({ que: 'empezar', id: e.id, como: 'ya' }, '')}
        >
          Empezar ya
        </button>
      )}
      {e.arranque && (
        <button
          type="button"
          className="boton sin-fondo chico"
          title="Empieza solo, cuando le toque"
          aria-label={`Pasar a la cola «${e.titulo}»`}
          onClick={() =>
            conducir({ que: 'empezar', id: e.id, como: 'cola' }, `«${e.titulo}» empieza cuando le toque`)
          }
        >
          Pasar a la cola
        </button>
      )}
    </>
  )
}

function FilaEncargo({
  ruta,
  e,
  f,
  estado,
  orden,
  detalle = e.detalle,
  detener = false,
  entre,
  conducir,
  children,
}: {
  ruta: string
  e: EncargoVisto
  f: Frentes
  /** Su marca; el que no empezó no tiene. */
  estado?: EstadoIA
  /** Su lugar en la cola o en la fila de un turno. */
  orden?: number
  detalle?: string
  detener?: boolean
  entre?: Vecinos | undefined
  conducir: Conducir
  children?: ReactNode
}) {
  const citar = useCitar(ruta)
  // Lo que se viene a hacer está siempre a la vista; lo demás, al pasar el mouse o con el foco.
  const empieza = !estado && !e.empezo
  // Encendida o con su programa: lo que hace no dice que está detenida. Los demás ya lo llevan en su detalle.
  const ademas = e.detenido && (estado?.e === 'trabaja' || estado?.e === 'programa') ? e.detenido.por : null
  return (
    <div className="fila con-detalle fila-encargo">
      {orden === undefined && estado ? (
        <Icono nombre={ICONO_ESTADO[estado.e]} gira={estado.e === 'trabaja'} />
      ) : (
        <span className="orden">{orden}</span>
      )}
      <span className="principal-fila">
        <span className="titulo-fila">{e.titulo}</span>
        <span className="detalle" title={e.programa ?? e.espera}>
          <DeFrente carpeta={e.frente} f={f} /> · {detalle}
          {ademas && ` · termina esto y espera, lo detuvo la IA del proyecto: ${ademas}`}
        </span>
        {children}
      </span>
      <span className="acciones">
        {entre && <Mover e={e} entre={entre} conducir={conducir} />}
        <button
          type="button"
          className="boton solo-icono chico"
          title="Citar en el chat"
          aria-label={`Citar «${e.titulo}» en el chat`}
          onClick={() => citar(e)}
        >
          <Icono nombre="comentar" />
        </button>
        {detener && <BotonDetener ruta={ruta} e={e} />}
      </span>
      {(empieza || e.detenido) && (
        <span className="acciones siempre">
          {empieza && <ComoEmpieza e={e} conducir={conducir} />}
          {e.detenido && (
            <button
              type="button"
              className="boton sin-fondo chico"
              aria-label={`Soltar «${e.titulo}»`}
              onClick={() => conducir({ que: 'soltar', ids: [e.id] }, `«${e.titulo}» ya no está detenido`)}
            >
              Soltar
            </button>
          )}
        </span>
      )}
      <span className="meta" title={`Desde las ${hora(e.desde)}`}>
        {haceCuanto(e.desde, Date.now())}
      </span>
    </div>
  )
}

/** Alguien que está en la fila y no es un encargo que espera ahí: por él la lista no salta un lugar (E-213). */
function FilaDeOtro({ r, x, a }: { r: RecursoVisto; x: RenglonFila; a: AhoraEncargos }) {
  const { p } = x
  const cual = p.orden ? `: ${ordenCorta(p.orden)}` : ''
  const sigue = a.trabajando.some((e) => e.id === p.id)
  const [titulo, detalle] =
    p.quien === 'otro'
      ? ['Un frente de otro proyecto', `pidió ${QUE_PIDIO[r]} a las ${hora(p.desde)}`]
      : [
          p.quien === 'encargo'
            ? p.titulo
            : p.quien === 'corrida'
              ? 'Unas pruebas que pidió la IA del proyecto'
              : p.quien === 'completa'
                ? 'Las pruebas completas, que corre Iridium sola'
                : 'La IA del proyecto',
          p.en
            ? `también espera ${QUE_PIDIO[p.en]}, y está en esa fila`
            : `${pidio(r, x)}${cual}${p.quien === 'encargo' && sigue ? ' · su IA todavía trabaja' : ''}`,
        ]
  return (
    <div className={`fila con-detalle fila-encargo${esperaAhi(x) ? '' : ' de-paso'}`}>
      <span className="orden">{p.lugar}</span>
      <span className="principal-fila">
        <span className="titulo-fila">{titulo}</span>
        <span className="detalle" title={p.orden}>
          {detalle}
        </span>
      </span>
      <span className="meta">{haceCuanto(p.desde, Date.now())}</span>
    </div>
  )
}

/** Una IA de un frente abierto a mano, sin encargo: trabaja o corre algo suyo, y se va al apagarse. */
function FilaAMano({ x, f, minuto }: { x: AMano; f: Frentes; minuto: number }) {
  return (
    <div className="fila con-detalle fila-encargo">
      <Icono nombre={ICONO_ESTADO[x.estado.e]} gira={x.estado.e === 'trabaja'} />
      <span className="principal-fila">
        <span className="titulo-fila">
          {x.frente ? <DeFrente carpeta={x.frente} f={f} /> : 'Una copia en paralelo'}
        </span>
        <span className="detalle">
          {x.cerrado ? 'su encargo ya terminó; su IA sigue encendida' : 'abierto a mano, sin encargo'}
          {x.estado.e === 'programa' && ` · ${enMinuscula(detalleDePrograma(x.estado, minuto))}`}
        </span>
        {x.estado.e === 'programa' && <Avance p={x.estado} />}
      </span>
    </div>
  )
}

/** La cola detenida por la IA del proyecto o por una versión que está por entrar (T-441): por qué, y soltarla. */
function Detenida({ x, conducir }: { x: DetenidaVista; conducir: Conducir }) {
  const hace = haceCuanto(x.desde, Date.now()).replace('recién', 'un momento')
  const deVersion = x.quien === 'version'
  return (
    <div className="recuadro cola-detenida">
      <Icono nombre="pausa" />
      <div className="cuerpo-recuadro">
        <strong>
          {deVersion
            ? `La cola está detenida hace ${hace}: entra una versión nueva de Iridium`
            : `La IA del proyecto detuvo la cola hace ${hace}`}
        </strong>
        <span>
          {x.por.replace(/\.$/, '')}.{' '}
          {x.faltan.length > 0
            ? `Falta que termine: ${x.faltan.join('; ')}.`
            : deVersion
              ? 'Ya no falta nada.'
              : 'Ya no corre nada.'}
        </span>
        <span>
          {deVersion
            ? 'Vale para todos los proyectos, y después sigue sola. Si la sueltas, la versión queda para más tarde.'
            : 'Ningún encargo empieza ni recibe un turno hasta que se suelte, y todos conservan su lugar. Las pruebas que pida la IA del proyecto sí corren.'}
        </span>
        <div className="acciones-recuadro">
          <button
            type="button"
            className="boton secundario chico"
            onClick={() => conducir({ que: 'soltar', ids: [] }, 'La cola sigue')}
          >
            Soltar la cola
          </button>
        </div>
      </div>
    </div>
  )
}

function Bloque({
  titulo,
  cuenta,
  children,
}: {
  titulo: ReactNode
  cuenta?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="bloque">
      <h3 className="bloque-titulo">
        {titulo} {cuenta}
      </h3>
      {children}
    </section>
  )
}

function Necesita({ ruta, n }: { ruta: string; n: NecesitaVisto }) {
  const citar = useCitar(ruta)
  const e = n.encargo
  const [error, setError] = useState('')
  const abrirPapelera = () => {
    setError('')
    void window.iridium
      .abrirPapeleraParalelo(ruta, { entera: true })
      .then((r) => r.tipo === 'error' && setError(r.mensaje))
      .catch(() => setError('No se pudo abrir la papelera.'))
  }
  return (
    <div className="fila con-detalle fila-encargo necesita">
      <Icono nombre="espera" />
      <span className="principal-fila">
        <span className="titulo-fila">{n.titulo}</span>
        <span className="detalle">{n.detalle}</span>
        {n.papelera && (
          <span className="botones-encargo">
            <button type="button" className="boton secundario chico" onClick={abrirPapelera}>
              Abrir la papelera
            </button>
            {error && <span role="alert">{error}</span>}
          </span>
        )}
        {e && (
          <span className="botones-encargo">
            <button
              type="button"
              className="boton secundario chico"
              onClick={() => mover(ruta, e.id, 'seguir')}
            >
              Que siga
            </button>
            <button
              type="button"
              className="boton secundario chico"
              title="Queda citado en la conversación, sin enviar"
              onClick={() =>
                citar(
                  e,
                  `Mira qué pasó con el encargo ${e.id} «${e.titulo}», cuéntame y ciérralo conservando lo que sirva`,
                )
              }
            >
              Que la IA lo cierre
            </button>
          </span>
        )}
      </span>
    </div>
  )
}

/** Cuántas veces que se hizo lugar se ven sin tocar nada. */
const VECES_A_LA_VISTA = 3

/** Una vez que Iridium borró copias viejas para hacer lugar: cuándo, cuánto y para qué; al abrirla, cuáles (T-407). */
function Borro({ v }: { v: VezBorrada }) {
  const [cuales, setCuales] = useState(false)
  const n = v.copias.length
  return (
    <div className="fila con-detalle fila-encargo">
      <Icono nombre="eliminar" />
      <span className="principal-fila">
        <span className="titulo-fila">
          {n === 1 ? 'Se borró una copia vieja' : `Se borraron ${n} copias viejas`}
        </span>
        <span className="detalle">
          {cuandoFue(v.cuando)} · liberó {tamanoLegible(v.libero)}, {v.para}
        </span>
        {cuales && (
          <ul className="copias-borradas">
            {v.copias.map((c) => (
              <li key={`${c.proyecto}-${c.id}`}>
                <span className="titulo-fila">{c.id}</span>
                <span className="detalle">
                  {c.proyecto} · guardada {cuandoFue(c.cuando)} · {tamanoLegible(c.libero)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </span>
      <span className="acciones siempre">
        <button
          type="button"
          className="boton sin-fondo chico"
          aria-expanded={cuales}
          onClick={() => setCuales(!cuales)}
        >
          {cuales ? 'Ocultar' : n === 1 ? 'Ver cuál' : 'Ver cuáles'}
        </button>
      </span>
    </div>
  )
}

/** La papelera de las copias: quién ocupa más, si está cerca de su tope, y lo que Iridium borró solo en el último mes. */
function Papelera({ veces, ocupa }: { veces: VezBorrada[]; ocupa: OcupaMasVisto | undefined }) {
  const [todas, setTodas] = useState(false)
  const demas = veces.length - VECES_A_LA_VISTA
  return (
    <Bloque
      titulo="Lugar en la papelera"
      cuenta={
        <button type="button" className="info" aria-label="Por qué se borran solas">
          <Icono nombre="info" />
          <span className="globo">
            Antes de que un encargo cambie el proyecto, Iridium guarda una copia de seguridad. Si falta lugar,
            borra las más viejas, de cualquier proyecto. El proyecto no cambia.
          </span>
        </button>
      }
    >
      <div className="filas">
        {ocupa && (
          <div className="fila con-detalle fila-encargo ocupa-mas">
            <Icono nombre="info" />
            <span className="principal-fila">
              <span className="titulo-fila">{ocupa.titulo}</span>
              <span className="detalle">{ocupa.detalle}</span>
            </span>
          </div>
        )}
        {(todas ? veces : veces.slice(0, VECES_A_LA_VISTA)).map((v) => (
          <Borro key={`${v.cuando}-${v.para}`} v={v} />
        ))}
      </div>
      {demas > 0 && (
        <button
          type="button"
          className="boton sin-fondo mas-hechos"
          aria-expanded={todas}
          onClick={() => setTodas(!todas)}
        >
          {todas ? 'Ver solo las últimas' : `Ver las ${demas} anteriores`}
        </button>
      )}
    </Bloque>
  )
}

export function VistaAhora({
  ruta,
  a,
  f,
  aMano,
}: {
  ruta: string
  a: AhoraEncargos
  f: Frentes
  aMano: readonly AMano[]
}) {
  const [verHechos, setVerHechos] = useState(false)
  const [quedo, setQuedo] = useState('')
  const [error, setError] = useState('')
  // De a uno: cada cambio se dice respecto de lo que se ve, y dos toques seguidos hablarían de la lista de antes. Sigue
  // al llegar la lista nueva; si nada cambió, al ratito.
  const yendo = useRef<AhoraEncargos | null>(null)
  useEffect(() => {
    if (yendo.current !== a) yendo.current = null
  }, [a])
  const r = repartirAhora(a, useIas())
  const minuto = useMinutos()
  const conducir: Conducir = (orden, alQuedar) => {
    if (yendo.current) return
    yendo.current = a
    setError('')
    void window.iridium
      .conducirEncargos(ruta, orden)
      .then((falta) => {
        setError(falta ?? '')
        setQuedo(falta ? '' : alQuedar)
      })
      .catch(() => setError('No se pudo cambiar la cola.'))
      .finally(() => {
        lectura.releer(ruta)
        setTimeout(() => {
          if (yendo.current === a) yendo.current = null
        }, 1000)
      })
  }
  const manoTrabajan = aMano.filter((x) => x.estado.e === 'trabaja')
  const manoPrograma = aMano.filter((x) => x.estado.e === 'programa')
  const sueltos = [...a.trabajando, ...a.cola].filter((e) => e.detenido)
  const nada = a.trabajando.length + a.cola.length + a.necesita.length + aMano.length + r.filas.length === 0
  return (
    <section className="frente-mapa" aria-label="Ahora">
      <span className="solo-lector" role="status">
        {quedo}
      </span>
      {(a.detenida ?? []).map((x) => (
        <Detenida key={x.quien} x={x} conducir={conducir} />
      ))}
      {sueltos.length > 1 && (
        <div className="recuadro cola-detenida">
          <Icono nombre="pausa" />
          <div className="cuerpo-recuadro">
            <strong>La IA del proyecto detuvo {sueltos.length} encargos</strong>
            <span>Cada uno dice por qué. Los demás siguen.</span>
            <div className="acciones-recuadro">
              <button
                type="button"
                className="boton secundario chico"
                onClick={() =>
                  conducir({ que: 'soltar', ids: sueltos.map((e) => e.id) }, 'Ya no están detenidos')
                }
              >
                Soltarlos
              </button>
            </div>
          </div>
        </div>
      )}
      {error && (
        <div className="recuadro error" role="alert">
          <Icono nombre="error" />
          <div className="cuerpo-recuadro">{error}</div>
        </div>
      )}
      {a.necesita.length > 0 && (
        <Bloque titulo="Te necesita" cuenta={<span className="cuenta frena">{a.necesita.length}</span>}>
          <div className="filas con-lineas">
            {a.necesita.map((n) => (
              <Necesita key={n.clave} ruta={ruta} n={n} />
            ))}
          </div>
        </Bloque>
      )}
      {nada && (
        <p className="gris-mapa">
          {a.frenada
            ? 'La cola está frenada y no hay nada esperando.'
            : 'No hay nada trabajando ni en cola. Cuéntale a la IA qué quieres y ella lo reparte.'}
        </p>
      )}
      {r.trabajan.length + manoTrabajan.length > 0 && (
        <Bloque
          titulo="Trabajando"
          cuenta={<span className="cuenta">{r.trabajan.length + manoTrabajan.length}</span>}
        >
          <div className="filas">
            {r.trabajan.map((e) => (
              <FilaEncargo
                key={e.id}
                ruta={ruta}
                e={e}
                f={f}
                estado={{ e: 'trabaja' }}
                conducir={conducir}
                detener
              />
            ))}
            {manoTrabajan.map((x) => (
              <FilaAMano key={x.ruta} x={x} f={f} minuto={minuto} />
            ))}
          </div>
        </Bloque>
      )}
      {r.programas.length + manoPrograma.length > 0 && (
        <Bloque
          titulo="Corre un programa"
          cuenta={<span className="cuenta">{r.programas.length + manoPrograma.length}</span>}
        >
          <div className="filas">
            {r.programas.map(({ e, estado }) => (
              <FilaEncargo
                key={e.id}
                ruta={ruta}
                e={e}
                f={f}
                estado={estado}
                detalle={detalleDePrograma(estado, minuto)}
                conducir={conducir}
                detener
              >
                <Avance p={estado} />
              </FilaEncargo>
            ))}
            {manoPrograma.map((x) => (
              <FilaAMano key={x.ruta} x={x} f={f} minuto={minuto} />
            ))}
          </div>
        </Bloque>
      )}
      {r.filas.map(([recurso, lista]) => (
        <Bloque
          key={recurso}
          titulo={nombreDeFila(recurso)}
          cuenta={<span className="cuenta">{lista.filter(esperaAhi).length}</span>}
        >
          {lista.some((x) => x.e) && (
            <p className="nota-fila">Su IA está apagada. Vuelve sola cuando le toca.</p>
          )}
          <div className="filas">
            {lista.map((x) =>
              x.e && x.estado ? (
                <FilaEncargo
                  key={x.e.id}
                  ruta={ruta}
                  e={x.e}
                  f={f}
                  estado={x.estado}
                  orden={x.p.lugar}
                  detalle={pidio(recurso, x)}
                  entre={vecinosDe(
                    lista.map((y) => y.e),
                    x.e,
                  )}
                  conducir={conducir}
                />
              ) : (
                <FilaDeOtro key={x.p.id ?? `${x.p.quien}|${x.p.lugar}`} r={recurso} x={x} a={a} />
              ),
            )}
          </div>
        </Bloque>
      ))}
      {r.frenados.length > 0 && (
        <Bloque titulo="Frenados" cuenta={<span className="cuenta">{r.frenados.length}</span>}>
          <div className="filas">
            {r.frenados.map((e) => (
              <FilaEncargo
                key={e.id}
                ruta={ruta}
                e={e}
                f={f}
                estado={{ e: 'frenado', porque: e.detalle }}
                conducir={conducir}
                detener
              />
            ))}
          </div>
        </Bloque>
      )}
      {r.porSeguir.length > 0 && (
        <Bloque titulo="Por seguir" cuenta={<span className="cuenta">{r.porSeguir.length}</span>}>
          <div className="filas">
            {r.porSeguir.map((e) => (
              <FilaEncargo
                key={e.id}
                ruta={ruta}
                e={e}
                f={f}
                estado={{ e: 'espera', porque: e.detalle }}
                conducir={conducir}
              />
            ))}
          </div>
        </Bloque>
      )}
      {r.porEmpezar.length > 0 && (
        <Bloque
          titulo={a.frenada ? 'En cola, frenada' : 'Por empezar'}
          cuenta={<span className="cuenta">{r.porEmpezar.length}</span>}
        >
          <div className="filas">
            {r.porEmpezar.map((e, i) => (
              <FilaEncargo
                key={e.id}
                ruta={ruta}
                e={e}
                f={f}
                orden={i + 1}
                entre={vecinosDe(r.porEmpezar, e)}
                conducir={conducir}
              />
            ))}
          </div>
        </Bloque>
      )}
      {a.turnos.length > 0 && (
        <Bloque
          titulo="Turnos"
          cuenta={
            <button type="button" className="info" aria-label="Qué son los turnos">
              <Icono nombre="info" />
              <span className="globo">
                La carpeta del proyecto, el motor y las pruebas pesadas las usa un solo frente por vez. Las
                pruebas de otro proyecto pueden correr a la vez que las de este, y también unas que suelen
                tardar menos de 3 minutos.
              </span>
            </button>
          }
        >
          <div className="filas">
            {a.turnos.map((t) => (
              <div
                key={`${t.que}|${t.frente ?? t.quien}|${t.desde}`}
                className="fila con-detalle fila-encargo"
              >
                <Icono nombre="reloj" />
                <span className="principal-fila">
                  <span className="titulo-fila">{t.que}</span>
                  <span className="detalle" title={t.corre?.orden}>
                    {t.frente ? <DeFrente carpeta={t.frente} f={f} /> : t.quien} ·{' '}
                    {t.corre
                      ? `corre hace ${haceCuanto(t.corre.desde, Date.now()).replace('recién', 'un momento')}, desde las ${hora(t.corre.desde)}${t.corre.orden ? `: ${ordenCorta(t.corre.orden)}` : ''}`
                      : `desde las ${hora(t.desde)}`}
                    {t.detalle && `, ${t.detalle}`}
                  </span>
                </span>
                {(t.sigue || t.sigueChat || t.sigueCompleta) && (
                  <span className="meta">
                    Después,{' '}
                    {t.sigue
                      ? f.nombre(t.sigue)
                      : t.sigueChat
                        ? 'la IA del proyecto'
                        : 'las pruebas completas'}
                  </span>
                )}
              </div>
            ))}
          </div>
        </Bloque>
      )}
      {a.completa && (
        <Bloque
          titulo="Pruebas completas"
          cuenta={
            <button type="button" className="info" aria-label="Cuándo corren las pruebas completas">
              <Icono nombre="info" />
              <span className="globo">
                Cada encargo prueba solo lo que tocó. Iridium corre todas las pruebas cada tantos encargos
                juntados y, si algo falla, le encarga el arreglo al frente que lo rompió.
              </span>
            </button>
          }
        >
          <div className="filas">
            <div className="fila con-detalle fila-encargo">
              <Icono nombre={a.completa.mal ? 'espera' : 'check'} />
              <span className="principal-fila">
                <span className="titulo-fila">{a.completa.titulo}</span>
                <span className="detalle" title={a.completa.detalle}>
                  {a.completa.detalle}
                </span>
              </span>
              {a.completa.cuando !== undefined && (
                <span className="meta" title="La última">
                  {cuandoFue(a.completa.cuando)}
                </span>
              )}
            </div>
          </div>
        </Bloque>
      )}
      {(!!a.borradas?.length || a.ocupaMas) && <Papelera veces={a.borradas ?? []} ocupa={a.ocupaMas} />}
      {a.hechos.length > 0 && (
        <section className="bloque">
          <button
            type="button"
            className="boton sin-fondo mas-hechos"
            aria-expanded={verHechos}
            onClick={() => setVerHechos(!verHechos)}
          >
            {a.hechos.length === 1 ? '1 terminado hoy' : `${a.hechos.length} terminados hoy`}
          </button>
          {verHechos && (
            <div className="filas">
              {a.hechos.map((e) => (
                <div key={e.id} className="fila con-detalle fila-encargo">
                  <Icono nombre="check" />
                  <span className="principal-fila">
                    <span className="titulo-fila">{e.titulo}</span>
                    <span className="detalle">
                      <DeFrente carpeta={e.frente} f={f} />
                      {e.resumen && ` · ${e.resumen}`}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </section>
  )
}

const ICONO_PARTE = { hecha: 'check', anda: 'sync', espera: 'reloj', falta: 'circulo' } as const
const DICHO_PARTE = { hecha: 'hecha', anda: 'en marcha', espera: 'espera', falta: 'falta' } as const

/** El encargo de ahora de un frente (PA-17): sus partes, qué espera y, al desplegarlo, lo que se le pidió. */
export function EncargoDelFrente({ ruta, a, carpeta }: { ruta: string; a: AhoraEncargos; carpeta: string }) {
  const [entero, setEntero] = useState(false)
  const ias = useIas()
  const minuto = useMinutos()
  const detenido = a.necesita.flatMap((n) => (n.encargo ? [n.encargo] : []))
  const suyos = [...a.trabajando, ...detenido, ...a.cola].filter((e) => e.frente === carpeta)
  const e = suyos[0]
  if (!e) return null
  const otros = suyos.slice(1)
  const trabajando = a.trabajando.includes(e)
  const estado = detenido.includes(e) ? null : estadoDeEncargo(a, e, ias)
  // Con su IA apagada, la parte en la que está tampoco anda (T-396): lleva la marca y las palabras de lo que espera.
  const quieta = estado && estado.e !== 'trabaja' ? estado : null
  const partes = e.partes.map((p) =>
    quieta && (p.estado === 'anda' || p.estado === 'espera')
      ? { ...p, estado: 'espera' as const, detalle: dicho(quieta, minuto) }
      : { ...p, detalle: p.detalle && `${p.detalle} · ${haceCuanto(e.desde, minuto)}` },
  )
  const datos: [string, string][] = [
    ['Qué busca', e.lograr],
    ['Se comprueba', e.comprobar],
    ['No toca', e.noTocar],
    ['Cambia', e.cambia.join(', ')],
    ['Entrega', e.entrega.join(', ')],
    ['Corre', e.programa ?? ''],
  ]
  return (
    <section className="bloque encargo-frente">
      <h3 className="bloque-titulo">Su encargo de ahora</h3>
      <div className="cab-encargo">
        <h4>{e.titulo}</h4>
        {trabajando && <BotonDetener ruta={ruta} e={e} />}
        {detenido.includes(e) && (
          <button
            type="button"
            className="boton secundario chico"
            onClick={() => mover(ruta, e.id, 'seguir')}
          >
            Que siga
          </button>
        )}
      </div>
      <ul className="partes-encargo">
        {partes.map((p) => (
          <li key={p.texto} className={p.estado}>
            <Icono
              nombre={p.estado === 'espera' && quieta ? ICONO_ESTADO[quieta.e] : ICONO_PARTE[p.estado]}
              gira={p.estado === 'anda'}
            />
            <span>
              {p.texto}
              <span className="solo-lector">, {DICHO_PARTE[p.estado]}</span>
              {p.detalle && <small>{p.detalle}</small>}
            </span>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="boton sin-fondo chico mas-hechos"
        aria-expanded={entero}
        onClick={() => setEntero(!entero)}
      >
        {entero ? 'Plegar el encargo' : 'Ver el encargo entero'}
      </button>
      {entero && (
        <dl className="datos-encargo">
          {datos
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
        </dl>
      )}
      {otros.length > 0 && (
        <p className="gris-mapa">Después: {otros.map((o) => `«${o.titulo}»`).join(', ')}</p>
      )}
    </section>
  )
}
