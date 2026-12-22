// Enlaces (frente Enlaces, EN-I1; D-376, D-377, D-382; `modulos/enlaces/ux.md` › EN-W1 y EN-W2; las maquetas
// `enlaces.html`, `enlaces-vuelve.html`, `enlaces-historial.html` y `enlaces-vacia.html`): los enlaces que juntás, de
// todos los proyectos. Mientras la sección está a la vista (y no en pausa), lo que copiás se anota (D-365); un solo
// campo busca o, si pegás una dirección, la anota; cada enlace se abre en su lugar con su ficha. A la derecha, la
// conversación del inicio, la misma de Ideas. Lo guarda el proceso principal (`app/enlaces.ts`), el único que escribe.
import {
  type CSSProperties,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import {
  cuentasDe,
  detalleDeFila,
  type Enlace,
  esDireccion,
  etiquetasDe,
  FILTROS_ENLACES,
  type FiltroEnlaces,
  fechaCorta,
  filtrarEnlaces,
  type ListaEnlaces,
  masEnHistorial,
  mesDe,
  NOMBRE_FILTRO,
  type ProyectoDeEnlace,
  pedidoDeResumir,
  proyectosDeFila,
  queFue,
  type ResultadoAnotar,
  SIN_PROYECTO,
  sinResumen,
  tituloDe,
} from '../../../compartido/enlaces'
import { rutaGeneral, usarEstado } from '../../estado'
import { Cabecera, Filtros } from '../../ui/Cabecera'
import { Divisor, useAnchoConversacion } from '../../ui/Divisor'
import { guardarLuego } from '../../ui/guardarLuego'
import { Icono } from '../../ui/Icono'
import { Menu } from '../../ui/Menu'
import { ChatGeneral } from '../inicio/ChatGeneral'

// ───────── El sonido al anotar (EN-1, EN-2) ─────────

let audio: AudioContext | null = null
/** Un «tic» que sube si anotó uno nuevo; un «toc» grave de dos golpes si ya estaba (como el plugin, T-283). */
const NOTAS: Record<'nuevo' | 'repetido', [number, number][]> = {
  nuevo: [
    [880, 0],
    [1320, 0.07],
  ],
  repetido: [
    [440, 0],
    [330, 0.09],
  ],
}
function sonar(cual: 'nuevo' | 'repetido') {
  // Las pruebas con la app abierta cuentan lo que sonó.
  const g = globalThis as { sonidosEnlaces?: string[] }
  g.sonidosEnlaces ??= []
  g.sonidosEnlaces.push(cual)
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') void audio.resume()
    const ahora = audio.currentTime + 0.02
    for (const [hz, desde] of NOTAS[cual]) {
      const osc = audio.createOscillator()
      const vol = audio.createGain()
      osc.type = cual === 'nuevo' ? 'sine' : 'triangle'
      osc.frequency.setValueAtTime(hz, ahora + desde)
      vol.gain.setValueAtTime(0.0001, ahora + desde)
      vol.gain.exponentialRampToValueAtTime(0.15, ahora + desde + 0.01)
      vol.gain.exponentialRampToValueAtTime(0.0001, ahora + desde + 0.18)
      osc.connect(vol).connect(audio.destination)
      osc.start(ahora + desde)
      osc.stop(ahora + desde + 0.22)
    }
  } catch {
    // Sin salida de audio: el sonido es un extra.
  }
}

/** Si se escribe en la lista o en una ficha: el campo del chat de al lado no frena que se ponga al día (EN-7). */
const escribiendoAca = () => escribiendo() && !!document.activeElement?.closest('.en-vista')

/** Cada cuánto se mira lo copiado mientras la sección está a la vista. */
const CADA_MS = 1000

/** Si el foco está en un campo donde se escribe: la lista no se redibuja debajo (D-126). */
const escribiendo = () => !!document.activeElement?.closest('textarea, input:not([type="checkbox"]), select')

function useLista() {
  const [lista, setLista] = useState<ListaEnlaces | null>(null)
  const [falla, setFalla] = useState<string | null>(null)
  const leer = useCallback(() => {
    window.iridium
      .enlaces()
      .then((l) => {
        setLista(l)
        setFalla(null)
      })
      .catch(() => setFalla('No se pudo leer la lista de enlaces.'))
  }, [])
  useEffect(() => {
    leer()
    // Cambió por la captura, el título del sitio, la IA u otra PC: se redibuja cuando no se está escribiendo.
    let pendiente = false
    const alSalir = () => {
      if (!pendiente) return
      pendiente = false
      leer()
    }
    const quitar = window.iridium.alCambiarEnlaces(() => {
      if (escribiendoAca()) {
        pendiente = true
        return
      }
      leer()
    })
    document.addEventListener('focusout', alSalir)
    return () => {
      quitar()
      document.removeEventListener('focusout', alSalir)
    }
  }, [leer])
  return { lista, falla, leer, setLista }
}

/**
 * Mira lo copiado cada segundo mientras la sección está a la vista y no en pausa (D-365). Al prender, al volver a la
 * sección o al volver Iridium a la vista, la primera lectura solo recuerda: lo que ya estaba copiado no se anota.
 */
function useCaptura(pausa: boolean, alAnotar: (r: ResultadoAnotar[]) => void) {
  const alAnotarRef = useRef(alAnotar)
  alAnotarRef.current = alAnotar
  useEffect(() => {
    if (pausa) return
    let primera = true
    let mirando = false
    const mirar = async () => {
      if (mirando) return
      if (document.visibilityState !== 'visible') {
        primera = true
        return
      }
      mirando = true
      try {
        const r = await window.iridium.mirarCopiado(primera)
        primera = false
        if (r.length) alAnotarRef.current(r)
      } catch {
        // Lo copiado no se pudo leer (EN-14): no pasa nada.
      } finally {
        mirando = false
      }
    }
    void mirar()
    const t = setInterval(() => void mirar(), CADA_MS)
    return () => clearInterval(t)
  }, [pausa])
}

export function Enlaces() {
  const ancho = useAnchoConversacion('general')
  return (
    <main className="trabajo proyecto" style={{ '--ancho-chat': `${ancho}px` } as CSSProperties}>
      <section className="zona-principal en-zona" aria-label="Enlaces">
        <ListaDeEnlaces />
      </section>
      <Divisor vista="general" ancho={ancho} />
      <aside className="chat" aria-label="Chat general">
        <ChatGeneral />
      </aside>
    </main>
  )
}

function ListaDeEnlaces() {
  const vista = usarEstado((s) => s.enlaces)
  const cambiarVista = usarEstado((s) => s.cambiarEnlaces)
  const { lista, falla, leer } = useLista()
  const [abierta, setAbierta] = useState<string | null>(null)
  const [resaltada, setResaltada] = useState<string | null>(null)
  const [vuelve, setVuelve] = useState<Enlace | null>(null)
  const [borrando, setBorrando] = useState<Enlace | null>(null)
  const [campo, setCampo] = useState(vista.busqueda)
  // Los que cambiaron de estado mientras se miraba este filtro: siguen a la vista hasta cambiar de filtro (EN-5).
  const [quedan, setQuedan] = useState<Set<string>>(() => new Set())
  const filas = useRef<HTMLDivElement>(null)
  const hoy = new Date()

  const enlaces = lista?.enlaces ?? []
  const busqueda = { texto: vista.busqueda, proyecto: vista.proyecto, etiqueta: vista.etiqueta }
  const vistos = filtrarEnlaces(enlaces, vista.filtro, busqueda, quedan)
  const cuentas = cuentasDe(enlaces)
  const enElHistorial = masEnHistorial(enlaces, vista.filtro, busqueda)
  const etiquetas = useMemo(
    // El selector muestra solo las etiquetas que tiene algún enlace; la ficha ofrece todo el vocabulario.
    () => etiquetasDe(enlaces, { tipos: [], temas: [] }),
    [enlaces],
  )

  const elegirFiltro = (f: FiltroEnlaces) => {
    setQuedan(new Set())
    setAbierta(null)
    cambiarVista({ filtro: f })
  }
  const quedar = useCallback((id: string) => setQuedan((q) => new Set(q).add(id)), [])

  const irA = useCallback((id: string) => {
    requestAnimationFrame(() =>
      filas.current?.querySelector<HTMLElement>(`[data-id="${id}"]`)?.scrollIntoView({ block: 'nearest' }),
    )
  }, [])

  const alAnotar = useCallback(
    (rs: ResultadoAnotar[]) => {
      const ultimo = rs[rs.length - 1]
      if (!ultimo || ultimo.tipo === 'no-es') return
      setVuelve(null)
      if (ultimo.tipo === 'nuevo') {
        sonar('nuevo')
        setResaltada(null)
        // Uno nuevo va a «Por ver»: si se mira otro filtro, igual queda a la vista arriba.
        quedar(ultimo.enlace.id)
      } else if (ultimo.tipo === 'ya-estaba') {
        sonar('repetido')
        setResaltada(ultimo.enlace.id)
        setAbierta(ultimo.enlace.id)
        quedar(ultimo.enlace.id)
        irA(ultimo.enlace.id)
      } else setVuelve(ultimo.enlace)
      leer()
    },
    [leer, irA, quedar],
  )
  useCaptura(vista.pausa, alAnotar)

  // Esc cierra la ficha abierta (si no se está escribiendo en un campo).
  useEffect(() => {
    if (!abierta) return
    const tecla = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || escribiendo()) return
      if (document.querySelector('.velo, [role="menu"]')) return
      setAbierta(null)
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [abierta])

  const anotar = async (url: string) => {
    const r = await window.iridium.anotarEnlace(url)
    setCampo('')
    cambiarVista({ busqueda: '' })
    alAnotar([r])
  }

  // Abrir el siguiente (EN-5): el más viejo de «Por ver» con los filtros de ahora.
  const siguiente = filtrarEnlaces(
    enlaces.filter((e) => e.estado === 'por-ver'),
    'por-ver',
    busqueda,
  ).at(-1)
  const abrirSiguiente = async () => {
    if (!siguiente) return
    quedar(siguiente.id)
    setAbierta(siguiente.id)
    irA(siguiente.id)
    await window.iridium.abrirEnlaceGuardado(siguiente.id)
    leer()
  }

  // Resumir los nuevos (EN-7): el pedido queda citado en la conversación de al lado, sin mandarlo (D-196).
  const general = usarEstado((s) => rutaGeneral(s.lista))
  const citar = usarEstado((s) => s.citar)
  const faltan = enlaces.filter(sinResumen).length

  const vacia = lista !== null && enlaces.length === 0

  const acciones = (
    <>
      <label
        className="interruptor"
        title="Mientras ves esta sección, lo que copias se anota"
        data-demo="anotando-enlaces"
      >
        <input
          type="checkbox"
          role="switch"
          aria-checked={!vista.pausa}
          checked={!vista.pausa}
          onChange={(e) => cambiarVista({ pausa: !e.target.checked })}
        />
        <span>{vista.pausa ? 'En pausa: lo que copies no se anota' : 'Anotando lo que copias'}</span>
      </label>
      {faltan > 0 && general && (
        <button
          type="button"
          className="boton secundario"
          title="Deja citado el pedido en la conversación, sin enviarlo: la IA escribe el resumen y las etiquetas de los que no tienen"
          onClick={() =>
            citar(general, {
              clave: 'enlaces:resumir',
              tipo: 'Enlaces',
              nombre: faltan === 1 ? 'Resumir el nuevo' : `Resumir los ${faltan} nuevos`,
              texto: pedidoDeResumir(faltan),
            })
          }
        >
          <Icono nombre="robot" />
          Resumir los nuevos <span className="cuenta">{faltan}</span>
        </button>
      )}
      <button
        type="button"
        className="boton principal"
        disabled={!siguiente}
        title={
          siguiente
            ? `Abre ${tituloDe(siguiente)} en el navegador y lo marca visto`
            : 'No hay enlaces por ver'
        }
        onClick={() => void abrirSiguiente()}
      >
        <Icono nombre="abrir" />
        Abrir el siguiente
      </button>
    </>
  )

  return (
    <div className="en-vista">
      <Cabecera
        titulo="Enlaces"
        nivel={1}
        acciones={acciones}
        filtros={
          vacia ? undefined : (
            <Filtros
              filtros={FILTROS_ENLACES.map((f) => ({ clave: f, nombre: NOMBRE_FILTRO[f], n: cuentas[f] }))}
              elegido={vista.filtro}
              elegir={(f) => elegirFiltro(f as FiltroEnlaces)}
              etiqueta="Filtrar por estado"
            />
          )
        }
      />
      <div className="en-cuerpo" aria-busy={lista === null}>
        <div className="en-herramientas">
          <label className="en-buscar">
            <Icono nombre="busca" />
            <input
              className="campo en-buscar-campo"
              type="search"
              placeholder="Busca, o pega un enlace para anotarlo"
              aria-label="Buscar o anotar un enlace"
              value={campo}
              onChange={(e) => {
                setCampo(e.target.value)
                if (!esDireccion(e.target.value)) cambiarVista({ busqueda: e.target.value })
              }}
              onPaste={(e) => {
                const t = e.clipboardData.getData('text')
                if (!esDireccion(t)) return
                e.preventDefault()
                void anotar(t.trim())
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && esDireccion(campo)) {
                  e.preventDefault()
                  void anotar(campo.trim())
                } else if (e.key === 'Escape' && campo) {
                  e.preventDefault()
                  setCampo('')
                  cambiarVista({ busqueda: '' })
                }
              }}
            />
          </label>
          {!vacia && (
            <>
              <select
                className="selector en-selector"
                aria-label="De qué proyecto"
                value={vista.proyecto}
                onChange={(e) => cambiarVista({ proyecto: e.target.value })}
              >
                <option value="">Todos los proyectos</option>
                <option value={SIN_PROYECTO}>Sin proyecto</option>
                {lista?.proyectos.map((p) => (
                  <option key={p.carpeta} value={p.carpeta}>
                    {p.nombre}
                  </option>
                ))}
                {yaNoEstan(enlaces, lista?.proyectos ?? []).map((p) => (
                  <option key={p.carpeta} value={p.carpeta}>
                    {p.nombre} (ya no está)
                  </option>
                ))}
              </select>
              <select
                className="selector en-selector"
                aria-label="Con qué etiqueta"
                value={vista.etiqueta}
                onChange={(e) => cambiarVista({ etiqueta: e.target.value })}
              >
                <option value="">Todas las etiquetas</option>
                {etiquetas.tipos.length > 0 && (
                  <optgroup label="Tipo">
                    {etiquetas.tipos.map((t) => (
                      <option key={t} value={`tipo:${t}`}>
                        {t}
                      </option>
                    ))}
                  </optgroup>
                )}
                {etiquetas.temas.length > 0 && (
                  <optgroup label="Tema">
                    {etiquetas.temas.map((t) => (
                      <option key={t} value={`tema:${t}`}>
                        {t}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </>
          )}
        </div>

        {(lista?.error || falla) && (
          <div className="recuadro error" role="alert">
            <Icono nombre="error" />
            <div className="cuerpo-recuadro">
              <strong>
                {falla
                  ? 'No se pudo leer'
                  : lista?.error?.startsWith('No se pudo guardar')
                    ? 'Algo no se guardó'
                    : 'La lista de enlaces'}
              </strong>
              <span>{falla ?? lista?.error}</span>
            </div>
          </div>
        )}

        {lista?.mudanza && <AvisoMudanza m={lista.mudanza} listo={leer} />}

        {vuelve && (
          <div className="recuadro aviso" role="status">
            <Icono nombre="reloj" />
            <div className="cuerpo-recuadro">
              <span>
                Ya lo tuviste: <strong>{tituloDe(vuelve)}</strong>,{' '}
                {vuelve.estado === 'descartado' ? 'descartado' : 'absorbido'} {elDia(vuelve.cambio, hoy)}
                {vuelve.estado === 'descartado' && vuelve.porque ? `: «${vuelve.porque}».` : ''}
                {vuelve.estado === 'absorbido' && vuelve.fue ? ` en ${vuelve.fue}.` : ''}
              </span>
              <div className="acciones-recuadro">
                <button
                  type="button"
                  className="boton secundario chico"
                  onClick={async () => {
                    await window.iridium.estadoEnlace(vuelve.id, 'por-ver')
                    quedar(vuelve.id)
                    setAbierta(vuelve.id)
                    setVuelve(null)
                    leer()
                    irA(vuelve.id)
                  }}
                >
                  Volver a mirarlo
                </button>
                <button type="button" className="boton sin-fondo chico" onClick={() => setVuelve(null)}>
                  Dejarlo así
                </button>
              </div>
            </div>
          </div>
        )}

        {/* El lector de pantalla oye cuántos quedan al buscar o filtrar; la vista ya lo muestra. */}
        <p className="solo-lector" role="status">
          {lista ? (vistos.length === 1 ? '1 enlace' : `${vistos.length} enlaces`) : ''}
        </p>

        {vacia ? (
          <p className="en-nada">
            Todavía no hay enlaces. Con esta sección abierta, copia un enlace en el navegador y se anota acá.
            También puedes pegarlo arriba.
          </p>
        ) : lista && vistos.length === 0 ? (
          <p className="en-nada">
            {vista.busqueda.trim()
              ? `Nada con «${vista.busqueda.trim()}» en ${NOMBRE_FILTRO[vista.filtro]}.`
              : vista.filtro === 'historial'
                ? 'Todavía no descartaste ni absorbiste ningún enlace.'
                : vista.proyecto || vista.etiqueta
                  ? `No hay enlaces así en ${NOMBRE_FILTRO[vista.filtro]}.`
                  : vacioDe(vista.filtro)}
          </p>
        ) : vista.filtro === 'historial' ? (
          <div ref={filas}>
            {porMes(vistos, hoy).map(([mes, es]) => (
              <div className="en-grupo" key={mes}>
                <h2 className="bloque-titulo">
                  {mes} <span className="cuenta">{es.length}</span>
                </h2>
                <div className="filas con-lineas">
                  {es.map((e) => (
                    <FilaEnlace
                      key={e.id}
                      e={e}
                      hoy={hoy}
                      lista={lista}
                      abierta={abierta === e.id}
                      resaltada={false}
                      abrir={() => setAbierta(abierta === e.id ? null : e.id)}
                      alCambiar={leer}
                      quedar={quedar}
                      borrar={() => setBorrando(e)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div ref={filas} className="filas con-lineas">
            {vistos.map((e) => (
              <FilaEnlace
                key={e.id}
                e={e}
                hoy={hoy}
                lista={lista}
                abierta={abierta === e.id}
                resaltada={resaltada === e.id}
                abrir={() => {
                  setResaltada(null)
                  setAbierta(abierta === e.id ? null : e.id)
                }}
                alCambiar={leer}
                quedar={quedar}
                borrar={() => setBorrando(e)}
              />
            ))}
          </div>
        )}

        {enElHistorial > 0 && (
          <p className="en-mas">
            Hay {enElHistorial} más en el historial ·{' '}
            <button type="button" className="boton sin-fondo chico" onClick={() => elegirFiltro('historial')}>
              Ver
            </button>
          </p>
        )}
      </div>
      {borrando && (
        <CuadroBorrar
          e={borrando}
          cerrar={() => setBorrando(null)}
          listo={() => {
            setBorrando(null)
            setAbierta(null)
            leer()
          }}
        />
      )}
    </div>
  )
}

/** «el 20 dic», «hoy» o «ayer» (sin «el»). */
function elDia(cuando: string, hoy: Date): string {
  const f = fechaCorta(cuando, hoy)
  return f === 'hoy' || f === 'ayer' ? f : `el ${f}`
}

const contar = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

function vacioDe(f: FiltroEnlaces): string {
  switch (f) {
    case 'por-ver':
      return 'No hay enlaces por ver.'
    case 'vistos':
      return 'No hay enlaces vistos.'
    case 'en-uso':
      return 'No hay enlaces en uso.'
    default:
      return 'No hay enlaces.'
  }
}

/** Los proyectos asignados que ya no están en la grilla (EN-14): al final del selector. */
function yaNoEstan(
  enlaces: readonly Enlace[],
  proyectos: readonly { carpeta: string }[],
): ProyectoDeEnlace[] {
  const hay = new Set(proyectos.map((p) => p.carpeta))
  const r = new Map<string, ProyectoDeEnlace>()
  for (const e of enlaces) for (const p of e.proyectos) if (!hay.has(p.carpeta)) r.set(p.carpeta, p)
  return [...r.values()]
}

/** El historial por mes, lo más nuevo arriba (EN-W2). */
function porMes(enlaces: readonly Enlace[], hoy: Date): [string, Enlace[]][] {
  const r = new Map<string, Enlace[]>()
  for (const e of enlaces) {
    const m = mesDe(e.cambio, hoy)
    r.set(m, [...(r.get(m) ?? []), e])
  }
  return [...r.entries()]
}

function FilaEnlace({
  e,
  hoy,
  lista,
  abierta,
  resaltada,
  abrir,
  alCambiar,
  quedar,
  borrar,
}: {
  e: Enlace
  hoy: Date
  lista: ListaEnlaces | null
  abierta: boolean
  resaltada: boolean
  abrir: () => void
  alCambiar: () => void
  quedar: (id: string) => void
  borrar: () => void
}) {
  const historial = e.estado === 'absorbido' || e.estado === 'descartado'
  const volver = async () => {
    await window.iridium.estadoEnlace(e.id, 'por-ver')
    quedar(e.id)
    alCambiar()
  }
  const clases = [
    'fila con-detalle en-fila',
    e.estado,
    historial ? 'apagado' : '',
    abierta ? 'abierta' : '',
    resaltada ? 'elegida' : '',
  ]
    .filter(Boolean)
    .join(' ')
  return (
    <>
      <div className={clases} data-id={e.id}>
        <button type="button" className="en-abrir" aria-expanded={abierta} title={e.url} onClick={abrir}>
          <span className="icono-fila">
            <Icono
              nombre={e.estado === 'absorbido' ? 'flecha' : e.estado === 'descartado' ? 'x' : 'enlace'}
            />
          </span>
          <span className="principal-fila">
            <span className="titulo-fila">{tituloDe(e)}</span>
            <span className="detalle">{historial ? queFue(e) : detalleDeFila(e)}</span>
          </span>
        </button>
        {historial && !abierta && (
          <span className="acciones">
            <button type="button" className="boton sin-fondo chico" onClick={() => void volver()}>
              Volver a mirarlo
            </button>
          </span>
        )}
        <span className="meta">
          {resaltada && <span className="senal blanco">Ya estaba</span>}
          {historial && (
            <span className="senal">{e.estado === 'absorbido' ? 'Absorbido' : 'Descartado'}</span>
          )}
          {!historial && e.estado === 'en-uso' && <span className="senal verde">En uso</span>}
          {!historial && e.proyectos.length > 0 && (
            <span className="proyectos-fila">{proyectosDeFila(e)}</span>
          )}
          {fechaCorta(historial ? e.cambio : e.anotado, hoy)}
        </span>
      </div>
      {abierta && (
        <FichaEnlace
          e={e}
          hoy={hoy}
          lista={lista}
          alCambiar={alCambiar}
          quedar={quedar}
          borrar={borrar}
          volver={volver}
        />
      )}
    </>
  )
}

/** La ficha de un enlace (EN-3, EN-4, EN-5): lo que se cambia se guarda solo. */
function FichaEnlace({
  e,
  hoy,
  lista,
  alCambiar,
  quedar,
  borrar,
  volver,
}: {
  e: Enlace
  hoy: Date
  lista: ListaEnlaces | null
  alCambiar: () => void
  quedar: (id: string) => void
  borrar: () => void
  volver: () => Promise<void>
}) {
  const historial = e.estado === 'absorbido' || e.estado === 'descartado'
  const [nota, setNota] = useState(e.nota)
  const [pide, setPide] = useState<'absorbido' | 'descartado' | null>(null)
  const [porque, setPorque] = useState('')
  const [detalleDe, setDetalleDe] = useState<string | null>(null)
  const notaRef = useRef<HTMLTextAreaElement>(null)
  // Lo que llega de afuera (la IA, otra PC) entra si no se está escribiendo la nota.
  useEffect(() => {
    if (document.activeElement !== notaRef.current) setNota(e.nota)
  }, [e.nota])

  const cambiar = async (c: Parameters<typeof window.iridium.cambiarEnlace>[1]) => {
    await window.iridium.cambiarEnlace(e.id, c)
    alCambiar()
  }
  const estado = async (hacia: Enlace['estado'], texto?: string) => {
    await window.iridium.estadoEnlace(e.id, hacia, texto ?? null)
    quedar(e.id)
    setPide(null)
    setPorque('')
    alCambiar()
  }
  const proyectosGrilla = lista?.proyectos ?? []
  const hay = new Set(proyectosGrilla.map((p) => p.carpeta))
  const temasLibres = (lista?.vocabulario.temas ?? []).filter((t) => !e.temas.includes(t))
  const tipos = etiquetasDe([e], lista?.vocabulario ?? { tipos: [], temas: [] }).tipos

  const fechas = [
    `Anotado ${elDia(e.anotado, hoy)}`,
    e.visto ? `visto ${fechaCorta(e.visto, hoy)}` : null,
    ...e.historia.map(
      (h) =>
        `${h.estado === 'por-ver' ? 'vuelto a mirar' : h.estado === 'en-uso' ? 'en uso' : h.estado} ${fechaCorta(h.cuando, hoy)}${h.estado === 'en-uso' && h.porque ? ` (${h.porque})` : ''}`,
    ),
  ].filter(Boolean)

  return (
    <div className="cuerpo-fila ficha-enlace">
      {e.titulo && tituloDe(e).length > 60 && <p className="en-titulo-entero">{tituloDe(e)}</p>}
      <p className={e.resumen ? 'resumen' : 'resumen falta'}>
        {e.noLeido
          ? `No se pudo leer: ${e.noLeido}`
          : (e.resumen ?? 'Todavía no tiene resumen: lo escribe la IA cuando se lo pidas.')}
      </p>
      <dl className="datos">
        <dt>Dirección</dt>
        <dd className="en-url">{e.url}</dd>
        <dt>Tipo</dt>
        <dd>
          <select
            className="selector sin-borde en-tipo"
            aria-label="Tipo"
            value={e.tipo ?? ''}
            onChange={(x) => void cambiar({ tipo: x.target.value || null })}
          >
            <option value="">Sin tipo</option>
            {tipos.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </dd>
        <dt>Temas</dt>
        <dd>
          {e.temas.map((t) => (
            <span className="ficha" key={t}>
              <b>{t}</b>
              <button
                type="button"
                className="quitar"
                aria-label={`Sacar ${t}`}
                onClick={() => void cambiar({ temas: e.temas.filter((x) => x !== t) })}
              >
                <Icono nombre="x" />
              </button>
            </span>
          ))}
          <Menu
            titulo="Sumar un tema"
            boton={
              <>
                <Icono nombre="mas" />
                Tema
              </>
            }
          >
            {(cerrar) => (
              <>
                <TemaNuevo
                  sumar={(t) => {
                    cerrar()
                    void cambiar({ temas: [...e.temas, t] })
                  }}
                />
                {temasLibres.map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      cerrar()
                      void cambiar({ temas: [...e.temas, t] })
                    }}
                  >
                    {t}
                  </button>
                ))}
              </>
            )}
          </Menu>
        </dd>
        <dt>Proyectos</dt>
        <dd>
          {e.proyectos.map((p) =>
            detalleDe === p.carpeta ? (
              <DetalleProyecto
                key={p.carpeta}
                p={p}
                listo={(detalle) => {
                  setDetalleDe(null)
                  if (detalle === null) return
                  void cambiar({
                    proyectos: e.proyectos.map((x) =>
                      x.carpeta === p.carpeta
                        ? { carpeta: x.carpeta, nombre: x.nombre, ...(detalle ? { detalle } : {}) }
                        : x,
                    ),
                  })
                }}
              />
            ) : (
              <span
                className={hay.has(p.carpeta) ? 'ficha' : 'ficha ya-no-esta'}
                key={p.carpeta}
                title={
                  hay.has(p.carpeta)
                    ? 'Cambiar el detalle'
                    : 'Este proyecto ya no está en tu carpeta de proyectos'
                }
              >
                <button type="button" className="en-ficha-texto" onClick={() => setDetalleDe(p.carpeta)}>
                  <b>{p.nombre}</b>
                  {p.detalle && <span className="detalle-proy">· {p.detalle}</span>}
                  {!hay.has(p.carpeta) && <span className="detalle-proy">ya no está</span>}
                </button>
                <button
                  type="button"
                  className="quitar"
                  aria-label={`Sacar ${p.nombre}`}
                  onClick={() =>
                    void cambiar({ proyectos: e.proyectos.filter((x) => x.carpeta !== p.carpeta) })
                  }
                >
                  <Icono nombre="x" />
                </button>
              </span>
            ),
          )}
          <Menu
            titulo="Sumar a un proyecto"
            boton={
              <>
                <Icono nombre="mas" />
                Proyecto
              </>
            }
          >
            {(cerrar) =>
              proyectosGrilla
                .filter((p) => !e.proyectos.some((x) => x.carpeta === p.carpeta))
                .map((p) => (
                  <button
                    key={p.carpeta}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      cerrar()
                      void cambiar({
                        proyectos: [...e.proyectos, { carpeta: p.carpeta, nombre: p.nombre }],
                      }).then(() => setDetalleDe(p.carpeta))
                    }}
                  >
                    {p.nombre}
                  </button>
                ))
            }
          </Menu>
        </dd>
        <dt>Nota</dt>
        <dd className="nota-dd">
          <textarea
            ref={notaRef}
            className="area en-nota"
            aria-label="Tu nota"
            value={nota}
            maxLength={4000}
            onChange={(x) => {
              const v = x.target.value
              setNota(v)
              guardarLuego(`enlace:${e.id}`, () => void window.iridium.cambiarEnlace(e.id, { nota: v }))
            }}
          />
        </dd>
      </dl>
      <p className="fechas">{fechas.join(' · ')}</p>
      <div className="pie-fila">
        <button
          type="button"
          className="boton sin-fondo chico"
          onClick={async () => {
            await window.iridium.abrirEnlaceGuardado(e.id)
            quedar(e.id)
            alCambiar()
          }}
        >
          <Icono nombre="abrir" />
          Abrir
        </button>
        {historial ? (
          <button type="button" className="boton secundario chico" onClick={() => void volver()}>
            Volver a mirarlo
          </button>
        ) : (
          <>
            <button
              type="button"
              className="boton sin-fondo chico"
              aria-pressed={e.estado === 'en-uso'}
              onClick={() => void estado(e.estado === 'en-uso' ? 'visto' : 'en-uso')}
            >
              <Icono nombre="tilde" />
              En uso
            </button>
            <button type="button" className="boton sin-fondo chico" onClick={() => setPide('absorbido')}>
              <Icono nombre="flecha" />
              Absorbido…
            </button>
            <button type="button" className="boton sin-fondo chico" onClick={() => setPide('descartado')}>
              <Icono nombre="x" />
              Descartar…
            </button>
          </>
        )}
        <Menu titulo="Más" claseBoton="boton solo-icono chico" boton={<Icono nombre="puntos" />}>
          {(cerrar) => (
            <>
              {e.estado !== 'por-ver' && !historial && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    cerrar()
                    void volver()
                  }}
                >
                  <Icono nombre="izquierda" />
                  Volver a por ver
                </button>
              )}
              <button
                type="button"
                role="menuitem"
                className="peligroso"
                onClick={() => {
                  cerrar()
                  borrar()
                }}
              >
                <Icono nombre="eliminar" />
                Borrar del todo…
              </button>
            </>
          )}
        </Menu>
      </div>
      {pide && (
        <div className="pide abierto">
          <input
            className="campo chico en-pide-campo"
            // biome-ignore lint/a11y/noAutofocus: la línea se abre para escribir el porqué; sin foco habría que buscarla.
            autoFocus
            maxLength={300}
            placeholder={
              pide === 'descartado'
                ? 'Por qué no sirve (por ejemplo: pide cuenta)'
                : 'A dónde fue: una idea, una decisión, una entrada de la Biblioteca'
            }
            aria-label={pide === 'descartado' ? 'Por qué no sirve' : 'A dónde fue'}
            value={porque}
            onChange={(x) => setPorque(x.target.value)}
            onKeyDown={(x: KeyboardEvent) => {
              if (x.key === 'Enter') {
                x.preventDefault()
                void estado(pide, porque)
              } else if (x.key === 'Escape') {
                x.preventDefault()
                setPide(null)
              }
            }}
          />
          <button type="button" className="boton secundario chico" onClick={() => void estado(pide, porque)}>
            {pide === 'descartado' ? 'Descartar' : 'Pasar al historial'}
          </button>
          <button type="button" className="boton sin-fondo chico" onClick={() => setPide(null)}>
            Cancelar
          </button>
        </div>
      )}
    </div>
  )
}

function TemaNuevo({ sumar }: { sumar: (t: string) => void }) {
  const [t, setT] = useState('')
  return (
    <input
      className="campo chico en-tema-nuevo"
      placeholder="Un tema nuevo y Enter"
      aria-label="Un tema nuevo"
      maxLength={60}
      value={t}
      onChange={(x) => setT(x.target.value)}
      onKeyDown={(x) => {
        x.stopPropagation()
        if (x.key === 'Enter' && t.trim()) {
          x.preventDefault()
          sumar(t.trim().toLowerCase())
        }
      }}
    />
  )
}

/** El detalle de un proyecto («Iridium · Diseño»): Enter guarda, Esc deja como estaba, vacío lo saca. */
function DetalleProyecto({ p, listo }: { p: ProyectoDeEnlace; listo: (detalle: string | null) => void }) {
  const [t, setT] = useState(p.detalle ?? '')
  return (
    <span className="ficha en-detalle">
      <b>{p.nombre} ·</b>
      <input
        className="campo chico en-detalle-campo"
        // biome-ignore lint/a11y/noAutofocus: se abre para escribir el detalle.
        autoFocus
        maxLength={120}
        placeholder="Detalle (opcional) y Enter"
        aria-label={`Detalle de ${p.nombre}`}
        value={t}
        onChange={(x) => setT(x.target.value)}
        onBlur={() => listo(t.trim())}
        onKeyDown={(x) => {
          if (x.key === 'Enter') {
            x.preventDefault()
            ;(x.target as HTMLInputElement).blur()
          } else if (x.key === 'Escape') {
            x.preventDefault()
            listo(null)
          }
        }}
      />
    </span>
  )
}

/** EN-13: la primera vez, cuántos llegaron y cómo quedaron las etiquetas. No vuelve a salir. */
function AvisoMudanza({ m, listo }: { m: NonNullable<ListaEnlaces['mudanza']>; listo: () => void }) {
  const partes = [
    m.plugin ? `${contar(m.plugin, 'enlace', 'enlaces')} del plugin` : null,
    m.ideas ? `${m.ideas} de Ideas` : null,
  ].filter(Boolean)
  const etiquetas = Object.entries(m.etiquetas)
  return (
    <div className="recuadro aviso" role="status">
      <Icono nombre="enlace" />
      <div className="cuerpo-recuadro">
        <span>
          Llegaron {partes.join(' y ')}. Las etiquetas quedaron en {contar(m.tipos, 'tipo', 'tipos')} y{' '}
          {contar(m.temas, 'tema', 'temas')}.
        </span>
        <div className="acciones-recuadro">
          {etiquetas.length > 0 && (
            <Menu
              titulo="Los cambios de etiquetas"
              claseBoton="boton secundario chico"
              boton="Ver los cambios de etiquetas"
            >
              {() => (
                <div className="en-cambios-etiquetas">
                  {etiquetas.map(([vieja, nueva]) => (
                    <p key={vieja}>
                      {vieja} → {nueva || '(nada)'}
                    </p>
                  ))}
                </div>
              )}
            </Menu>
          )}
          <button
            type="button"
            className="boton sin-fondo chico"
            onClick={async () => {
              await window.iridium.avisoMudanzaVisto()
              listo()
            }}
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  )
}

/** «¿Borrar este enlace del todo?» en el cuadro del centro (EN-5). El foco empieza en No. */
function CuadroBorrar({ e, cerrar, listo }: { e: Enlace; cerrar: () => void; listo: () => void }) {
  const no = useRef<HTMLButtonElement>(null)
  useEffect(() => no.current?.focus(), [])
  useEffect(() => {
    const tecla = (x: globalThis.KeyboardEvent) => {
      if (x.key !== 'Escape') return
      x.preventDefault()
      x.stopPropagation()
      cerrar()
    }
    window.addEventListener('keydown', tecla, true)
    return () => window.removeEventListener('keydown', tecla, true)
  }, [cerrar])
  return createPortal(
    <div className="velo capa-cuadro">
      <div className="cuadro" role="alertdialog" aria-modal="true" aria-labelledby="borrar-enlace-t">
        <h2 id="borrar-enlace-t">¿Borrar este enlace del todo?</h2>
        <p>
          <strong>{tituloDe(e)}</strong> no va a reconocerse si vuelve.
        </p>
        <div className="pie">
          <button ref={no} type="button" className="boton sin-fondo" onClick={cerrar}>
            No
          </button>
          <button
            type="button"
            className="boton peligroso"
            onClick={async () => {
              await window.iridium.borrarEnlace(e.id)
              listo()
            }}
          >
            Sí, borrar
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
