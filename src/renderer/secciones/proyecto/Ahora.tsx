// «Ahora» en Frentes, para un proyecto que trabaja por encargos (En paralelo, parte 7; T-339, T-353, PA-I22; maquetas
// `hilos`, `hilos-te-necesita`, `hilos-frenado` y `hilos-hilo`): qué te necesita, qué trabaja, qué espera y por qué, quién
// tiene los turnos y lo que terminó hoy; el encargo de cada frente; y Frenar todo. Qué va en cada lista lo dice
// `main/core/ahora.ts`.
import { type ReactNode, useEffect, useState } from 'react'
import {
  type AhoraEncargos,
  type EncargoVisto,
  haceCuanto,
  type NecesitaVisto,
  type OcupaMasVisto,
  ordenCorta,
  type VezBorrada,
} from '../../../compartido/encargos-vista'
import {
  detalleDePrograma,
  dicho,
  type EnFila,
  type EstadoIA,
  estadoDeEncargo,
  nombreDeFila,
  type Programa,
  repartirAhora,
} from '../../../compartido/estado-ia'
import { tamanoLegible } from '../../../compartido/tamanos'
import { usarEstado } from '../../estado'
import { useIas, useMinutos } from '../../marco/MarcaIA'
import { Icono } from '../../ui/Icono'
import { cuandoFue, hora } from '../../ui/tiempo'

/** La tarjeta de arriba de la columna. Lleva «:», como la de los Hitos: ninguna carpeta se llama así. */
export const AHORA = ':ahora'

/** Lo último leído de cada proyecto: al volver a Frentes se ve enseguida. */
const leidos = new Map<string, AhoraEncargos>()
const CADA_MS = 30_000

/** Lo de ahora de un proyecto, al día con cada cambio; null si no trabaja por encargos o todavía no se leyó. */
export function useAhora(ruta: string): AhoraEncargos | null {
  const porEncargos = usarEstado((s) => s.preferencias.porEncargos.includes(ruta))
  // Las dos cambian cuando algo empieza, termina o se mueve en la cola.
  const encargos = usarEstado((s) => s.encargos)
  const fichas = usarEstado((s) => s.fichas)
  const [leido, setLeido] = useState<{ ruta: string; ahora: AhoraEncargos | null } | null>(null)
  // biome-ignore lint/correctness/useExhaustiveDependencies: los encargos y las fichas solo dicen cuándo releer
  useEffect(() => {
    if (!porEncargos) return
    let vigente = true
    const leer = () =>
      void window.iridium
        .encargosAhora(ruta)
        .then((a) => {
          if (a) leidos.set(ruta, a)
          else leidos.delete(ruta)
          if (vigente) setLeido({ ruta, ahora: a })
        })
        .catch(() => {})
    leer()
    // Los minutos corren aunque no cambie nada.
    const reloj = setInterval(leer, CADA_MS)
    return () => {
      vigente = false
      clearInterval(reloj)
    }
  }, [ruta, porEncargos, encargos, fichas])
  // Al cambiar de proyecto, hasta leer el nuevo vale lo último que se leyó de él, nunca lo del anterior (R-232).
  return !porEncargos ? null : leido?.ruta === ruta ? leido.ahora : (leidos.get(ruta) ?? null)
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
/** Cuándo pidió su turno; y lo que la frena, si no es solo que otro lo tiene. */
const pidio = (e: EncargoVisto, estado: EnFila) =>
  `${estado.cerrado ? 'terminado, falta juntarlo: ' : ''}pidió ${QUE_PIDIO[estado.recurso]} a las ${hora(e.desde)}` +
  (estado.porque ? ` · ${estado.porque.charAt(0).toLowerCase()}${estado.porque.slice(1)}` : '')

function FilaEncargo({
  ruta,
  e,
  f,
  estado,
  orden,
  detalle = e.detalle,
  detener = false,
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
  children?: ReactNode
}) {
  const citar = useCitar(ruta)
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
        </span>
        {children}
      </span>
      <span className="acciones">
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
      <span className="meta" title={`Desde las ${hora(e.desde)}`}>
        {haceCuanto(e.desde, Date.now())}
      </span>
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

export function VistaAhora({ ruta, a, f }: { ruta: string; a: AhoraEncargos; f: Frentes }) {
  const [verHechos, setVerHechos] = useState(false)
  const r = repartirAhora(a, useIas())
  const minuto = useMinutos()
  const nada = a.trabajando.length + a.cola.length + a.necesita.length === 0
  return (
    <section className="frente-mapa" aria-label="Ahora">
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
      {r.trabajan.length > 0 && (
        <Bloque titulo="Trabajando" cuenta={<span className="cuenta">{r.trabajan.length}</span>}>
          <div className="filas">
            {r.trabajan.map((e) => (
              <FilaEncargo key={e.id} ruta={ruta} e={e} f={f} estado={{ e: 'trabaja' }} detener />
            ))}
          </div>
        </Bloque>
      )}
      {r.programas.length > 0 && (
        <Bloque titulo="Corre un programa" cuenta={<span className="cuenta">{r.programas.length}</span>}>
          <div className="filas">
            {r.programas.map(({ e, estado }) => (
              <FilaEncargo
                key={e.id}
                ruta={ruta}
                e={e}
                f={f}
                estado={estado}
                detalle={detalleDePrograma(estado, minuto)}
                detener
              >
                <Avance p={estado} />
              </FilaEncargo>
            ))}
          </div>
        </Bloque>
      )}
      {r.filas.map(([recurso, lista]) => (
        <Bloque
          key={recurso}
          titulo={nombreDeFila(recurso)}
          cuenta={<span className="cuenta">{lista.length}</span>}
        >
          <p className="nota-fila">Su IA está apagada. Vuelve sola cuando le toca.</p>
          <div className="filas">
            {lista.map(({ e, estado }) => (
              <FilaEncargo
                key={e.id}
                ruta={ruta}
                e={e}
                f={f}
                estado={estado}
                orden={estado.lugar}
                detalle={pidio(e, estado)}
              />
            ))}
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
              <FilaEncargo key={e.id} ruta={ruta} e={e} f={f} estado={{ e: 'espera', porque: e.detalle }} />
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
              <FilaEncargo key={e.id} ruta={ruta} e={e} f={f} orden={i + 1} />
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
                {t.sigue && <span className="meta">Después, {f.nombre(t.sigue)}</span>}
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
