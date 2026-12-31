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
import {
  cuandoFue,
  cuentasDe,
  detalleDeFila,
  type Enlace,
  enHistorial,
  entraEnBusqueda,
  esDireccion,
  etiquetasDe,
  FILTROS_ENLACES,
  type FiltroEnlaces,
  fechaCorta,
  filtrarEnlaces,
  type ListaEnlaces,
  MAX_TEMAS,
  masEnHistorial,
  mesDe,
  NOMBRE_FILTRO,
  type ProyectoDeEnlace,
  partesDeResumen,
  pedidoDeResumir,
  pedidoDeResumirUno,
  proyectosDeFila,
  queFue,
  type ResultadoAnotar,
  SIN_PROYECTO,
  sinResumen,
  tituloDe,
} from '../../../compartido/enlaces'
import { rutaGeneral, usarEstado } from '../../estado'
import { usarDemo } from '../../marco/demo/estadoDemo'
import { Cabecera, Filtros } from '../../ui/Cabecera'
import { Divisor, useAnchoConversacion } from '../../ui/Divisor'
import { guardarLuego } from '../../ui/guardarLuego'
import { Icono } from '../../ui/Icono'
import { Menu } from '../../ui/Menu'
import { ChatGeneral } from '../inicio/ChatGeneral'
import { AvisoVuelve, elDia } from './AvisoVuelve'
import { CuadroBorrar } from './CuadroBorrar'
import { OrdenarEtiquetas } from './OrdenarEtiquetas'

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

/** El foco a la fila de un enlace: cerrar su ficha o cambiar su estado no lo deja en el aire. */
const enfocarFila = (id: string) =>
  requestAnimationFrame(() =>
    document.querySelector<HTMLElement>(`.en-fila[data-id="${CSS.escape(id)}"] .en-abrir`)?.focus(),
  )

/** Después de sacar una ficha o escribir el detalle, el foco va al + de ese renglón. */
const enfocarMas = (desde: Element) => {
  const renglon = desde.closest('dd')
  requestAnimationFrame(() => renglon?.querySelector<HTMLElement>('.con-menu > button')?.focus())
}

/** Si el mouse está sobre la lista: con algo buscado, un título que llega puede sumar una fila y correr las demás. */
function useMouseEncima() {
  const encima = useRef(false)
  useEffect(() => {
    const entra = (e: PointerEvent) => {
      encima.current = e.target instanceof Element && !!e.target.closest('.en-cuerpo')
    }
    const sale = (e: PointerEvent) => {
      if (!e.relatedTarget) encima.current = false
    }
    document.addEventListener('pointerover', entra, true)
    document.addEventListener('pointerout', sale, true)
    return () => {
      document.removeEventListener('pointerover', entra, true)
      document.removeEventListener('pointerout', sale, true)
    }
  }, [])
  return encima
}

function useLista(buscado: boolean) {
  const encima = useMouseEncima()
  const buscadoRef = useRef(buscado)
  buscadoRef.current = buscado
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
    // Cambió por la captura, el título del sitio, la IA u otra PC: se redibuja cuando no se está escribiendo
    // ni con algo buscado y el mouse encima (T-313).
    let pendiente = false
    const quieta = () => buscadoRef.current && encima.current
    const alSalir = () => {
      if (!pendiente || quieta()) return
      pendiente = false
      leer()
    }
    const quitar = window.iridium.alCambiarEnlaces(() => {
      if (escribiendoAca() || quieta()) {
        pendiente = true
        // Si algo no se pudo guardar, se dice ya, aunque se siga escribiendo (EN-14).
        window.iridium
          .enlaces()
          .then((l) => setLista((antes) => (antes ? { ...antes, error: l.error } : l)))
          .catch(() => {})
        return
      }
      leer()
    })
    // El mouse que sale de la lista; si se sigue escribiendo en ella, espera a que salga el foco.
    const alMover = () => {
      if (!escribiendoAca()) alSalir()
    }
    document.addEventListener('focusout', alSalir)
    document.addEventListener('pointerover', alMover)
    document.addEventListener('pointerout', alMover)
    return () => {
      quitar()
      document.removeEventListener('focusout', alSalir)
      document.removeEventListener('pointerover', alMover)
      document.removeEventListener('pointerout', alMover)
    }
  }, [leer, encima])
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
  const { lista, falla, leer } = useLista(vista.busqueda.trim() !== '')
  const [abierta, setAbierta] = useState<string | null>(null)
  const [resaltada, setResaltada] = useState<string | null>(null)
  const [vuelve, setVuelve] = useState<Enlace | null>(null)
  const [borrando, setBorrando] = useState<Enlace | null>(null)
  const [sinBorrar, setSinBorrar] = useState<string | null>(null)
  const [ordenando, setOrdenando] = useState(false)
  const [campo, setCampo] = useState(vista.busqueda)
  // Los que cambiaron de estado mientras se miraba este filtro: siguen a la vista hasta cambiar de filtro (EN-5).
  const [quedan, setQuedan] = useState<Set<string>>(() => new Set())
  const filas = useRef<HTMLDivElement>(null)
  const campoRef = useRef<HTMLInputElement>(null)
  const hoy = new Date()

  const enlaces = lista?.enlaces ?? []
  const etiquetas = useMemo(
    // El selector muestra solo las etiquetas que tiene algún enlace; la ficha ofrece todo el vocabulario.
    () => etiquetasDe(lista?.enlaces ?? [], { tipos: [], temas: [] }),
    [lista],
  )
  const idos = yaNoEstan(enlaces, lista?.proyectos ?? [])
  // Un proyecto o una etiqueta elegidos que ya no están en su selector no filtran: si no, la lista quedaría vacía por
  // algo que no se ve.
  const proyecto =
    vista.proyecto === SIN_PROYECTO ||
    [...(lista?.proyectos ?? []), ...idos].some((p) => p.carpeta === vista.proyecto)
      ? vista.proyecto
      : ''
  const etiqueta = [
    ...etiquetas.tipos.map((t) => `tipo:${t}`),
    ...etiquetas.temas.map((t) => `tema:${t}`),
  ].includes(vista.etiqueta)
    ? vista.etiqueta
    : ''
  const busqueda = { texto: vista.busqueda, proyecto, etiqueta }
  const vistos = filtrarEnlaces(enlaces, vista.filtro, busqueda, quedan)
  const cuentas = cuentasDe(enlaces)
  const enElHistorial = masEnHistorial(enlaces, vista.filtro, busqueda)

  const elegirFiltro = (f: FiltroEnlaces) => {
    setQuedan(new Set())
    setAbierta(null)
    cambiarVista({ filtro: f })
  }
  // Su guía (T-311) señala un enlace: se deja de buscar y se elige un filtro que tenga alguno.
  const enGuia = usarDemo((s) => s.guia?.id === 'enlaces')
  const leida = lista !== null
  // biome-ignore lint/correctness/useExhaustiveDependencies: una sola vez, al empezar la guía con la lista leída.
  useEffect(() => {
    if (!enGuia || !leida) return
    setCampo('')
    setAbierta(null)
    const conAlguno = FILTROS_ENLACES.find((f) => f !== 'historial' && cuentas[f] > 0)
    const filtro = vista.filtro !== 'historial' && cuentas[vista.filtro] > 0 ? vista.filtro : conAlguno
    cambiarVista({ busqueda: '', proyecto: '', etiqueta: '', ...(filtro ? { filtro } : {}) })
  }, [enGuia, leida])

  const quedar = useCallback((id: string) => setQuedan((q) => new Set(q).add(id)), [])

  const irA = useCallback((id: string) => {
    requestAnimationFrame(() =>
      filas.current?.querySelector<HTMLElement>(`[data-id="${id}"]`)?.scrollIntoView({ block: 'nearest' }),
    )
  }, [])

  // Lleva hasta un enlace: si lo que se buscaba lo esconde, se deja de buscar.
  const buscando = useRef(busqueda)
  buscando.current = busqueda
  const mostrar = useCallback(
    (e: Enlace) => {
      if (!entraEnBusqueda(e, buscando.current)) {
        setCampo('')
        cambiarVista({ busqueda: '', proyecto: '', etiqueta: '' })
      }
      quedar(e.id)
      setAbierta(e.id)
      irA(e.id)
    },
    [cambiarVista, quedar, irA],
  )

  // Desde «Para revisar» de Ideas (EN-8): llega con la ficha de ese enlace abierta.
  useEffect(() => {
    if (!lista || !vista.abrir) return
    setAbierta(vista.abrir)
    irA(vista.abrir)
    cambiarVista({ abrir: null })
  }, [lista, vista.abrir, irA, cambiarVista])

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
        mostrar(ultimo.enlace)
      } else setVuelve(ultimo.enlace)
      leer()
    },
    [leer, mostrar, quedar],
  )
  useCaptura(vista.pausa, alAnotar)

  // Esc cierra la ficha abierta (si no se está escribiendo en un campo).
  useEffect(() => {
    if (!abierta) return
    const tecla = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || escribiendo()) return
      if (document.querySelector('.velo, [role="menu"]')) return
      setAbierta(null)
      enfocarFila(abierta)
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [abierta])

  const anotar = async (url: string) => {
    const r = await window.iridium.anotarEnlace(url)
    setCampo('')
    cambiarVista({ busqueda: '' })
    // Uno nuevo no tiene proyecto ni etiquetas: con esos filtros puestos, lo recién pegado no se vería.
    if (r.tipo === 'nuevo' && !entraEnBusqueda(r.enlace, { ...busqueda, texto: '' }))
      cambiarVista({ proyecto: '', etiqueta: '' })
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
              filtros={FILTROS_ENLACES.map((f) => ({
                clave: f,
                nombre: NOMBRE_FILTRO[f],
                n: cuentas[f],
                ...(f === 'historial' ? { demo: 'historial-enlaces' } : {}),
              }))}
              elegido={vista.filtro}
              elegir={(f) => elegirFiltro(f as FiltroEnlaces)}
              etiqueta="Filtrar por estado"
              demo="filtros-enlaces"
            />
          )
        }
      />
      <div className="en-cuerpo" aria-busy={lista === null}>
        <div className="en-herramientas">
          <label className="en-buscar">
            <Icono nombre="busca" />
            <input
              ref={campoRef}
              className="campo en-buscar-campo"
              type="search"
              placeholder="Busca o pega un enlace"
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
                value={proyecto}
                onChange={(e) => cambiarVista({ proyecto: e.target.value })}
              >
                <option value="">Todos los proyectos</option>
                <option value={SIN_PROYECTO}>Sin proyecto</option>
                {lista?.proyectos.map((p) => (
                  <option key={p.carpeta} value={p.carpeta}>
                    {p.nombre}
                  </option>
                ))}
                {idos.map((p) => (
                  <option key={p.carpeta} value={p.carpeta}>
                    {p.nombre} (ya no está)
                  </option>
                ))}
              </select>
              <select
                className="selector en-selector"
                aria-label="Con qué etiqueta"
                value={etiqueta}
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
              <button
                type="button"
                className="boton solo-icono"
                title="Ordenar las etiquetas: renombrar o juntar"
                aria-label="Ordenar las etiquetas"
                onClick={() => setOrdenando(true)}
              >
                <Icono nombre="editar" />
              </button>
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

        {sinBorrar && (
          <div className="recuadro error" role="alert">
            <Icono nombre="error" />
            <div className="cuerpo-recuadro">
              <strong>No se pudo borrar el enlace</strong>
              <span>{sinBorrar}</span>
              <div className="acciones-recuadro">
                <button type="button" className="boton secundario chico" onClick={() => setSinBorrar(null)}>
                  Entendido
                </button>
              </div>
            </div>
          </div>
        )}

        {lista?.mudanza && <AvisoMudanza m={lista.mudanza} listo={leer} />}

        {vuelve && (
          <AvisoVuelve
            e={vuelve}
            hoy={hoy}
            volver={async () => {
              await window.iridium.estadoEnlace(vuelve.id, 'por-ver')
              mostrar(vuelve)
              setVuelve(null)
              leer()
            }}
            dejar={() => setVuelve(null)}
          />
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
                : proyecto || etiqueta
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
                      resaltada={resaltada === e.id}
                      abrir={() => setAbierta(abierta === e.id ? null : e.id)}
                      alCambiar={leer}
                      quedar={quedar}
                      borrar={() => setBorrando(e)}
                      mostrar={mostrar}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div ref={filas} className="filas con-lineas">
            {vistos.map((e, n) => (
              <FilaEnlace
                key={e.id}
                demo={n === 0 ? 'enlace' : undefined}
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
                mostrar={mostrar}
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
      {ordenando && lista && (
        <OrdenarEtiquetas
          lista={lista}
          cerrar={() => setOrdenando(false)}
          listo={(clase, vieja, nombre) => {
            if (vista.etiqueta === `${clase}:${vieja}`) cambiarVista({ etiqueta: `${clase}:${nombre}` })
            leer()
          }}
        />
      )}
      {borrando && (
        <CuadroBorrar
          e={borrando}
          cerrar={() => setBorrando(null)}
          listo={() => {
            setBorrando(null)
            setSinBorrar(null)
            setAbierta(null)
            leer()
            campoRef.current?.focus()
          }}
          alFallo={(mensaje) => {
            setBorrando(null)
            setSinBorrar(mensaje)
          }}
        />
      )}
    </div>
  )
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
    const m = mesDe(cuandoFue(e), hoy)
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
  mostrar,
  demo,
}: {
  /** La marca de la guía de la sección (`data-demo`, T-311). */
  demo?: string | undefined
  e: Enlace
  hoy: Date
  lista: ListaEnlaces | null
  abierta: boolean
  resaltada: boolean
  abrir: () => void
  alCambiar: () => void
  quedar: (id: string) => void
  borrar: () => void
  mostrar: (e: Enlace) => void
}) {
  const historial = enHistorial(e)
  const volver = async () => {
    await window.iridium.estadoEnlace(e.id, 'por-ver')
    quedar(e.id)
    alCambiar()
    enfocarFila(e.id)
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
      <div className={clases} data-id={e.id} data-demo={demo}>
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
          {fechaCorta(historial ? cuandoFue(e) : e.anotado, hoy)}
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
          mostrar={mostrar}
          cerrar={() => {
            abrir()
            enfocarFila(e.id)
          }}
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
  mostrar,
  cerrar,
}: {
  e: Enlace
  hoy: Date
  lista: ListaEnlaces | null
  alCambiar: () => void
  quedar: (id: string) => void
  borrar: () => void
  volver: () => Promise<void>
  /** Va hasta otro enlace y abre su ficha: el que nombra el resumen (EN-3). */
  mostrar: (e: Enlace) => void
  cerrar: () => void
}) {
  const historial = enHistorial(e)
  const general = usarEstado((s) => rutaGeneral(s.lista))
  const citar = usarEstado((s) => s.citar)
  const [nota, setNota] = useState(e.nota)
  // Uno que llega con la ficha ya abierta no suma su renglón: correría lo que se está mirando (T-313).
  const [conTitulo] = useState(() => !!e.titulo)
  // Lo mismo con los que nombra el resumen: siguen como estaban al abrirla.
  const [nombres] = useState(() => new Map<string, string>())
  const nombreAlAbrir = (p: Enlace) => {
    const nombre = nombres.get(p.id) ?? tituloDe(p)
    nombres.set(p.id, nombre)
    return nombre
  }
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
    if (pide) enfocarFila(e.id)
    setPide(null)
    setPorque('')
    alCambiar()
  }
  /** Cancelar la línea de Absorbido… o Descartar…: el foco vuelve al botón que la abrió. */
  const pidio = useRef<HTMLElement | null>(null)
  const noPedir = () => {
    setPide(null)
    pidio.current?.focus()
  }
  // Con la línea de Absorbido… o Descartar… abierta, Esc la cancela esté donde esté el foco, y no cierra la ficha.
  useEffect(() => {
    if (!pide) return
    const tecla = (x: globalThis.KeyboardEvent) => {
      if (x.key !== 'Escape' || document.querySelector('.velo, [role="menu"]')) return
      x.preventDefault()
      setPide(null)
      pidio.current?.focus()
    }
    window.addEventListener('keydown', tecla, true)
    return () => window.removeEventListener('keydown', tecla, true)
  }, [pide])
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
    // biome-ignore lint/a11y/noStaticElementInteractions: solo mira Esc, para cerrar la ficha también desde sus campos.
    <div
      className="cuerpo-fila ficha-enlace"
      onKeyDown={(x) => {
        if (x.key !== 'Escape' || x.defaultPrevented) return
        x.preventDefault()
        cerrar()
      }}
    >
      {conTitulo && e.titulo && tituloDe(e).length > 60 && <p className="en-titulo-entero">{tituloDe(e)}</p>}
      <p className={e.resumen ? 'en-resumen' : 'en-resumen falta'}>
        {e.noLeido
          ? `No se pudo leer: ${e.noLeido}`
          : e.resumen
            ? partesDeResumen(e.resumen, lista?.enlaces ?? [], e.id).map((p, n) =>
                typeof p === 'string' ? (
                  p
                ) : (
                  <button
                    // biome-ignore lint/suspicious/noArrayIndexKey: las partes de un resumen no cambian de orden.
                    key={n}
                    type="button"
                    className="nota-enlace en-otro"
                    title={`Ver su ficha: ${p.url}`}
                    onClick={() => {
                      mostrar(p)
                      enfocarFila(p.id)
                    }}
                  >
                    <Icono nombre="enlace" />
                    {nombreAlAbrir(p)}
                  </button>
                ),
              )
            : 'Todavía no tiene resumen: lo escribe la IA cuando se lo pidas.'}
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
                onClick={(x) => {
                  enfocarMas(x.currentTarget)
                  void cambiar({ temas: e.temas.filter((y) => y !== t) })
                }}
              >
                <Icono nombre="x" />
              </button>
            </span>
          ))}
          <Menu
            titulo={
              e.temas.length < MAX_TEMAS * 2
                ? 'Sumar un tema'
                : `Un enlace lleva hasta ${MAX_TEMAS * 2} temas`
            }
            deshabilitado={e.temas.length >= MAX_TEMAS * 2}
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
                  onClick={(x) => {
                    enfocarMas(x.currentTarget)
                    void cambiar({ proyectos: e.proyectos.filter((y) => y.carpeta !== p.carpeta) })
                  }}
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
            <button
              type="button"
              className="boton sin-fondo chico"
              onClick={(x) => {
                pidio.current = x.currentTarget
                setPide('absorbido')
              }}
            >
              <Icono nombre="flecha" />
              Absorbido…
            </button>
            <button
              type="button"
              className="boton sin-fondo chico"
              onClick={(x) => {
                pidio.current = x.currentTarget
                setPide('descartado')
              }}
            >
              <Icono nombre="x" />
              Descartar…
            </button>
          </>
        )}
        <Menu titulo="Más" claseBoton="boton solo-icono chico" boton={<Icono nombre="puntos" />}>
          {(cerrar) => (
            <>
              {general && !e.deUsuario.includes('resumen') && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    cerrar()
                    citar(general, {
                      clave: `enlace:resumir:${e.id}`,
                      tipo: 'Enlaces',
                      nombre: `Resumir ${tituloDe(e)}`,
                      texto: pedidoDeResumirUno(e.url),
                    })
                  }}
                >
                  <Icono nombre="robot" />
                  {e.resumen || e.noLeido ? 'Resumir de nuevo' : 'Resumir'}
                </button>
              )}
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
              }
            }}
          />
          <button type="button" className="boton secundario chico" onClick={() => void estado(pide, porque)}>
            {pide === 'descartado' ? 'Descartar' : 'Pasar al historial'}
          </button>
          <button type="button" className="boton sin-fondo chico" onClick={noPedir}>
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
        // Lo que se escribe es del campo (Inicio y Fin); Esc y las flechas siguen siendo del menú.
        if (!['Escape', 'ArrowDown', 'ArrowUp'].includes(x.key)) x.stopPropagation()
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
            enfocarMas(x.currentTarget)
            x.currentTarget.blur()
          } else if (x.key === 'Escape') {
            x.preventDefault()
            enfocarMas(x.currentTarget)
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
    m.ideas ? `${m.plugin ? m.ideas : contar(m.ideas, 'enlace', 'enlaces')} de Ideas` : null,
  ].filter(Boolean)
  // Las etiquetas son del plugin: sin enlaces de él, no hay nada que contar de ellas.
  const etiquetas = m.plugin ? Object.entries(m.etiquetas) : []
  return (
    <div className="recuadro aviso" role="status">
      <Icono nombre="enlace" />
      <div className="cuerpo-recuadro">
        <span>
          {m.plugin + m.ideas === 1 ? 'Llegó' : 'Llegaron'} {partes.join(' y ')}.
          {m.plugin
            ? ` Las etiquetas quedaron en ${contar(m.tipos, 'tipo', 'tipos')} y ${contar(m.temas, 'tema', 'temas')}.`
            : ''}
          {m.ideas ? ' Lo que pegues en Ideas también viene acá.' : ''}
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
