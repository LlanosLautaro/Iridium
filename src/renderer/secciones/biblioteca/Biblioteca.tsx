// Biblioteca (frente Biblioteca, PL-I4, D-236; ux-biblioteca.md › BI-1 y BI-2; maquetas `biblioteca.html` y
// `biblioteca-entrada.html`): lo que sabe Iridium, por áreas y con buscador; una entrada se abre en el mismo lugar como
// documento. A la derecha, el chat de Skills, que con una entrada abierta dice «Sobre la entrada …». Acá solo se
// lee: cambiar una entrada se le pide a la IA en el chat, y lo que cambia se ve solo (E-87). Dentro de un proyecto (T-383) es una
// sección más: el mismo contenido con el chat de ese proyecto al lado, y cada entrada se puede citar en él.
import {
  type CSSProperties,
  type MouseEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  areasConEntradas,
  detalleDeEntrada,
  type EntradaAbierta,
  type EntradaVista,
  esDeAfuera,
  filtrarEntradas,
  type LecturaBiblioteca,
  paraEnPalabras,
  paraRevisar,
  revisadaEnPalabras,
  soloAPedido,
} from '../../../compartido/biblioteca'
import { citaEntrada } from '../../../compartido/citas'
import { usarEstado, type VistaBiblioteca, vistaDe } from '../../estado'
import { Cabecera, Filtros } from '../../ui/Cabecera'
import { Divisor, useAnchoConversacion } from '../../ui/Divisor'
import { Icono } from '../../ui/Icono'
import { ChatSkills } from '../skills/Skills'
import { Muestras } from './Muestras'

/** h1 en el inicio, h2 dentro de un proyecto (debajo de su nombre). */
type Nivel = 1 | 2

/** Los enlaces de una entrada abren el navegador; la ventana nunca navega. */
function tocarEnlace(e: MouseEvent) {
  const a = (e.target as HTMLElement).closest('a')
  if (!a) return
  e.preventDefault()
  const externo = a.getAttribute('data-externo')
  if (externo && /^https?:\/\//i.test(externo)) window.open(externo)
}

/** La ruta de la entrada a la que lleva lo tocado, o null si no es un enlace a otra entrada (T-376). */
const entradaTocada = (e: MouseEvent) =>
  (e.target as HTMLElement).closest('a')?.getAttribute('data-entrada') ?? null

/** Abrir carpeta: la de la biblioteca o, con una entrada, la de su área. */
function AbrirCarpeta({ ruta }: { ruta?: string }) {
  const [error, setError] = useState<string | null>(null)
  return (
    <>
      {error && (
        <span className="senal rojo" role="alert">
          {error}
        </span>
      )}
      <button
        type="button"
        className="boton sin-fondo"
        onClick={() => {
          setError(null)
          window.iridium.abrirCarpetaBiblioteca(ruta).catch(() => setError('No se pudo abrir la carpeta.'))
        }}
      >
        <Icono nombre="carpeta" />
        Abrir carpeta
      </button>
    </>
  )
}

function FilaEntrada({ e, hoy, abrir }: { e: EntradaVista; hoy: Date; abrir: () => void }) {
  return (
    <button
      type="button"
      className="fila con-detalle bi-fila"
      data-ruta={e.ruta}
      // La guía de la Biblioteca (T-216) señala un catálogo; si no hay, una entrada.
      data-demo={/^cat[aá]logo/i.test(e.clase ?? '') ? 'catalogo' : 'entrada-biblioteca'}
      onClick={abrir}
    >
      <span className="principal-fila">
        <span className="titulo-fila">{e.titulo}</span>
        <span className="detalle">{detalleDeEntrada(e, hoy)}</span>
      </span>
      {e.problemas.length > 0 && <span className="senal rojo">mal escrita</span>}
      {paraRevisar(e, hoy) && (
        <span className="senal ambar" title="De afuera y revisada hace más de un año">
          para revisar
        </span>
      )}
    </button>
  )
}

/**
 * BI-1: el título con el número de entradas, el buscador, las áreas y una fila por entrada. `desde`: la entrada que se
 * acaba de cerrar, que recibe el foco al volver (con el teclado se sigue donde se estaba).
 */
function Lista({
  entradas,
  desde,
  vista,
  cambiar,
  nivel,
}: {
  entradas: EntradaVista[]
  desde: string | null
  vista: VistaBiblioteca
  cambiar: (cambio: Partial<VistaBiblioteca>) => void
  nivel: Nivel
}) {
  const filas = useRef<HTMLDivElement>(null)
  const hoy = new Date()
  const areas = areasConEntradas(entradas)
  // Un área que se quedó sin entradas ya no está entre los filtros: vuelve a Todas.
  const area = areas.some((a) => a.clave === vista.area) ? vista.area : ''
  const vistas = filtrarEntradas(entradas, area, vista.busqueda, hoy)
  const busqueda = vista.busqueda.trim()
  useEffect(() => {
    if (!desde) return
    const fila = [...(filas.current?.querySelectorAll<HTMLElement>('.bi-fila') ?? [])].find(
      (f) => f.dataset.ruta === desde,
    )
    fila?.focus()
    fila?.scrollIntoView({ block: 'nearest' })
  }, [desde])
  // Una biblioteca sin entradas (el índice está, sus áreas no): ni buscador ni filtros, que no tendrían qué mostrar.
  if (entradas.length === 0)
    return (
      <section className="bi-vista" aria-label="Biblioteca">
        <Cabecera
          titulo="Biblioteca"
          cuenta={0}
          nivel={nivel}
          acciones={<AbrirCarpeta />}
          vacia="La biblioteca todavía no tiene entradas. Pídele a la IA que sume una."
        />
      </section>
    )
  return (
    <section className="bi-vista" aria-label="Biblioteca">
      <Cabecera
        titulo="Biblioteca"
        cuenta={entradas.length}
        nivel={nivel}
        acciones={
          <>
            <input
              className="campo chico bi-buscar"
              type="search"
              placeholder="Buscar en la biblioteca"
              aria-label="Buscar en la biblioteca"
              value={vista.busqueda}
              onChange={(e) => cambiar({ busqueda: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && vista.busqueda) {
                  e.preventDefault()
                  cambiar({ busqueda: '' })
                }
              }}
            />
            <AbrirCarpeta />
          </>
        }
        filtros={
          <Filtros
            filtros={areas}
            elegido={area}
            elegir={(clave) => cambiar({ area: clave })}
            etiqueta="Filtrar por área"
          />
        }
      />
      <div className="bi-cuerpo">
        {/* El lector de pantalla oye cuántas quedan al buscar o cambiar de área; la vista ya lo muestra. */}
        <p className="solo-lector" role="status">
          {busqueda || area ? (vistas.length === 1 ? '1 entrada' : `${vistas.length} entradas`) : ''}
        </p>
        {vistas.length > 0 ? (
          <div ref={filas} className="filas con-lineas bi-filas">
            {vistas.map((e) => (
              <FilaEntrada
                key={e.ruta}
                e={e}
                hoy={hoy}
                abrir={() => cambiar({ abierta: e.ruta, camino: [] })}
              />
            ))}
          </div>
        ) : (
          <p className="bi-nada">
            {busqueda ? `Nada con "${busqueda}" en la biblioteca.` : 'Todavía no hay entradas en esta área.'}
          </p>
        )}
      </div>
    </section>
  )
}

const mayuscula = (t: string) => (t[0]?.toUpperCase() ?? '') + t.slice(1)

/** Los datos de una entrada en una línea (BI-2): la clase, para qué, la fuente con su enlace y la fecha. */
function DatosEntrada({ e }: { e: EntradaVista }) {
  const hoy = new Date()
  const enlace = e.fuente?.match(/https?:\/\/[^\s),]+/)?.[0]
  const para = paraEnPalabras(e.para)
  const revisada = revisadaEnPalabras(e.revisada, new Date(0))
  return (
    <p className="bi-datos">
      {e.clase && <span>{mayuscula(e.clase)}</span>}
      {para && <span>Para {para}</span>}
      {soloAPedido(e) && <span>Solo a pedido</span>}
      {e.fuente && (
        <span>
          {esDeAfuera(e) && enlace ? (
            <a href={enlace} data-externo={enlace} title={enlace} onClick={tocarEnlace}>
              {mayuscula(e.fuente.split(/\s*\(?https?:\/\//)[0]?.replace(/[,(]\s*$/, '') || 'fuente')}
            </a>
          ) : (
            mayuscula(e.fuente)
          )}
        </span>
      )}
      {revisada && <span>{mayuscula(revisada)}</span>}
      {paraRevisar(e, hoy) && <span className="senal ambar">para revisar</span>}
    </p>
  )
}

/** Los pedazos del texto de la entrada, en orden: qué dice y a qué altura está cada uno; y cuál es el primero a la vista. */
interface Leyendo {
  pedazos: { texto: string; alto: number }[]
  primero: number
}
const PEDAZOS =
  '.bi-texto :is(p, h1, h2, h3, h4, h5, li, tr, pre), .bi-la-nombran li, .bi-la-nombran h2, .bi-se-aplica'
/** Párrafos, títulos, renglones de una lista o de una tabla; de uno dentro de otro, el de adentro. */
const pedazosDe = (cuerpo: HTMLElement) =>
  [...cuerpo.querySelectorAll<HTMLElement>(PEDAZOS)]
    .filter((x) => !x.querySelector('p, li, pre'))
    .map((x) => ({ texto: x.textContent?.trim() ?? '', alto: x.getBoundingClientRect().top, x }))
function loQueSeLee(cuerpo: HTMLElement | null): Leyendo | null {
  // Arriba de todo no hay lugar que cuidar.
  if (!cuerpo || cuerpo.scrollTop === 0) return null
  const borde = cuerpo.getBoundingClientRect().top
  const pedazos = pedazosDe(cuerpo)
  const primero = pedazos.findIndex((p) => p.x.getBoundingClientRect().bottom > borde)
  return primero < 0 ? null : { pedazos: pedazos.map(({ texto, alto }) => ({ texto, alto })), primero }
}
/**
 * Deja lo que se leía a la misma altura: el primero a la vista que siga diciendo lo mismo. Si cambiaron todos los que
 * siguen, el de más arriba más cercano. Un texto repetido no sirve de guía: no se sabe cuál es.
 */
function seguirLeyendo(cuerpo: HTMLElement | null, l: Leyendo) {
  if (!cuerpo) return
  const contar = (textos: string[]) => {
    const n = new Map<string, number>()
    for (const t of textos) n.set(t, (n.get(t) ?? 0) + 1)
    return n
  }
  const ahora = pedazosDe(cuerpo)
  const eran = contar(l.pedazos.map((p) => p.texto))
  const son = contar(ahora.map((p) => p.texto))
  const enOrden = [...l.pedazos.slice(l.primero), ...l.pedazos.slice(0, l.primero).reverse()]
  const guia = enOrden.find((p) => p.texto && eran.get(p.texto) === 1 && son.get(p.texto) === 1)
  const suyo = guia && ahora.find((p) => p.texto === guia.texto)
  if (guia && suyo) cuerpo.scrollTop += suyo.alto - guia.alto
}

/**
 * BI-2: una entrada abierta, con ‹ Biblioteca para volver y Abrir carpeta. Al abrirla el foco va a ‹ Biblioteca (la fila
 * tocada ya no está); Escape vuelve a la lista, salvo escribiendo en un campo. Si se llegó por un enlace de otra entrada
 * (`anterior`, T-376), un botón más vuelve a esa, y Escape también.
 */
function Entrada({
  ruta,
  lectura,
  seFue,
  anterior,
  nivel,
  citar,
  ir,
  volver,
  aLaLista,
}: {
  ruta: string
  /** Cambia con cada lectura de la carpeta. */
  lectura: number
  /** Ya no está en la biblioteca: la borraron mientras se leía. */
  seFue: boolean
  anterior: string | null
  nivel: Nivel
  /** Dentro de un proyecto: la deja citada en su conversación. En el inicio no está: ahí el chat ya es sobre ella. */
  citar?: ((e: EntradaVista) => void) | undefined
  ir: (ruta: string) => void
  volver: () => void
  aLaLista: () => void
}) {
  const [abierta, setAbierta] = useState<EntradaAbierta | null>(null)
  const cuerpo = useRef<HTMLDivElement>(null)
  // Lo que se estaba leyendo, para dejarlo a la misma altura cuando entra el texto corregido.
  const leyendo = useRef<Leyendo | null>(null)
  const atras = useRef<HTMLButtonElement>(null)
  useEffect(() => atras.current?.focus(), [])
  useEffect(() => {
    // Se borró: queda lo que se estaba leyendo, con su aviso.
    if (seFue) return
    let vigente = true
    // `lectura` cambia cuando algo cambió en la carpeta: se relee por detrás, sin vaciar la pantalla.
    void lectura
    const poner = (r: EntradaAbierta) => {
      if (!vigente) return
      setAbierta((antes) => {
        if (antes?.tipo !== 'ok') return r
        if (r.tipo === 'error' || JSON.stringify(r) === JSON.stringify(antes)) return antes
        leyendo.current = loQueSeLee(cuerpo.current)
        return r
      })
    }
    window.iridium
      .entradaBiblioteca(ruta)
      .then(poner)
      .catch(() => poner({ tipo: 'error', texto: 'No se pudo leer la entrada.' }))
    return () => {
      vigente = false
    }
  }, [ruta, lectura, seFue])
  // biome-ignore lint/correctness/useExhaustiveDependencies: después de cada texto nuevo.
  useLayoutEffect(() => {
    if (leyendo.current) seguirLeyendo(cuerpo.current, leyendo.current)
    leyendo.current = null
  }, [abierta])
  const e = abierta?.tipo === 'ok' ? abierta.entrada : null
  const tocar = (ev: MouseEvent) => {
    const otra = entradaTocada(ev)
    tocarEnlace(ev)
    if (otra) ir(otra)
  }
  return (
    <section
      className="bi-vista"
      aria-label={e ? `La entrada ${e.titulo}` : 'Una entrada de la biblioteca'}
      aria-busy={!abierta}
      onKeyDown={(ev) => {
        if (ev.key !== 'Escape' || ev.defaultPrevented) return
        const t = ev.target as HTMLElement
        if (t.closest('input, textarea, select, [contenteditable="true"]')) return
        ev.preventDefault()
        volver()
      }}
    >
      <Cabecera
        titulo={e?.titulo ?? 'Biblioteca'}
        nivel={nivel}
        icono={
          <>
            <button
              ref={anterior ? undefined : atras}
              type="button"
              className="boton sin-fondo bi-volver"
              onClick={aLaLista}
            >
              <Icono nombre="atras" />
              Biblioteca
            </button>
            {anterior && (
              <button
                ref={atras}
                type="button"
                className="boton sin-fondo bi-anterior"
                title={`Volver a ${anterior}`}
                onClick={volver}
              >
                <Icono nombre="atras" />
                <span className="bi-anterior-titulo">{anterior}</span>
              </button>
            )}
          </>
        }
        acciones={
          <>
            {citar && e && !seFue && (
              <button
                type="button"
                className="boton sin-fondo"
                title="Queda citada en la conversación, sin enviar"
                aria-label="Citar la entrada en la conversación"
                onClick={() => citar(e)}
              >
                <Icono nombre="comentar" />
                Citar
              </button>
            )}
            <AbrirCarpeta ruta={ruta} />
          </>
        }
      />
      <div ref={cuerpo} className="bi-cuerpo">
        {!abierta && (
          <p className="bi-nada" role="status">
            Leyendo…
          </p>
        )}
        {abierta?.tipo === 'error' && (
          <div className="recuadro aviso" role="alert">
            <Icono nombre="espera" />
            <div className="cuerpo-recuadro">
              <strong>No se pudo leer la entrada</strong>
              <span>{abierta.texto}</span>
            </div>
          </div>
        )}
        {abierta?.tipo === 'ok' && (
          <>
            <DatosEntrada e={abierta.entrada} />
            {abierta.entrada.problemas.length > 0 && (
              <div className="recuadro aviso" role="note">
                <Icono nombre="espera" />
                <div className="cuerpo-recuadro">
                  <strong>Esta entrada está mal escrita</strong>
                  <ul className="bi-problemas">
                    {abierta.entrada.problemas.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                  <span>Pídele a la IA en el chat que la corrija.</span>
                </div>
              </div>
            )}
            {abierta.entrada.seAplica && (
              <p className="texto-doc bi-se-aplica">
                <strong>Se aplica</strong> {abierta.entrada.seAplica}
              </p>
            )}
            <Muestras muestras={abierta.muestras} />
            <div
              className="texto-doc bi-texto"
              onClick={tocar}
              onKeyDown={(ev) => ev.key === 'Enter' && tocar(ev as unknown as MouseEvent)}
              role="document"
              // biome-ignore lint/security/noDangerouslySetInnerHtml: el HTML lo arma el proceso principal con markdown-it sin HTML crudo y con solo enlaces de la web.
              dangerouslySetInnerHTML={{ __html: abierta.html }}
            />
            {abierta.laNombran.length > 0 && (
              <nav className="bi-la-nombran" aria-label="Entradas que la nombran">
                <h2>La nombran</h2>
                <ul>
                  {abierta.laNombran.map((x) => (
                    <li key={x.ruta}>
                      <button type="button" className="bi-enlace" onClick={() => ir(x.ruta)}>
                        {x.titulo}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </>
        )}
      </div>
      {/* Debajo del texto: se ve esté donde esté la lectura, y no la mueve. */}
      {seFue && abierta?.tipo === 'ok' && (
        <div className="recuadro aviso bi-se-fue" role="status">
          <Icono nombre="espera" />
          <div className="cuerpo-recuadro">
            <strong>Esta entrada ya no está en la biblioteca</strong>
            <span>Se borró mientras la leías. Lo que ves es lo último que decía.</span>
          </div>
        </div>
      )}
    </section>
  )
}

/** Las entradas y la abierta. Se leen al entrar y, por detrás, cada vez que algo cambia en la carpeta (E-87). */
function useBiblioteca(vista: VistaBiblioteca) {
  const [lectura, setLectura] = useState<LecturaBiblioteca | null>(null)
  /** Cuántas lecturas se pidieron: vale solo la última, y con cada una se relee la entrada abierta. */
  const pedidas = useRef(0)
  const [cual, setCual] = useState(0)
  const pedir = useCallback((porDetras: boolean) => {
    pedidas.current++
    const esta = pedidas.current
    const poner = (l: LecturaBiblioteca) => {
      if (esta !== pedidas.current) return
      // Por detrás, una lectura que falla no borra lo que se está viendo.
      setLectura((antes) => (porDetras && l.tipo !== 'ok' && antes?.tipo === 'ok' ? antes : l))
      setCual(esta)
    }
    window.iridium
      .biblioteca()
      .then(poner)
      .catch(() => poner({ tipo: 'falta' }))
  }, [])
  const leer = useCallback(() => {
    setLectura(null)
    pedir(false)
  }, [pedir])
  useEffect(leer, [leer])
  useEffect(() => window.iridium.alCambiarBiblioteca(() => pedir(true)), [pedir])
  const entradas = lectura?.tipo === 'ok' ? lectura.entradas : null
  // Al entrar, una que ya no está lleva a la lista; si la borran mientras se lee, queda a la vista con su aviso.
  const ultima = useRef<EntradaVista | null>(null)
  const esta = entradas?.find((e) => e.ruta === vista.abierta) ?? null
  const abierta = esta ?? (entradas && ultima.current?.ruta === vista.abierta ? ultima.current : null)
  useEffect(() => {
    ultima.current = abierta
  }, [abierta])
  return {
    falta: lectura?.tipo === 'falta',
    leer,
    entradas,
    abierta,
    seFue: abierta !== null && !esta,
    lectura: cual,
  }
}

/** Lo que se ve de la biblioteca, igual en el inicio y dentro de un proyecto: la lista, una entrada o el aviso. */
function Contenido({
  leida: { falta, leer, entradas, abierta, seFue, lectura },
  vista,
  cambiar,
  nivel,
  citar,
}: {
  leida: ReturnType<typeof useBiblioteca>
  vista: VistaBiblioteca
  cambiar: (cambio: Partial<VistaBiblioteca>) => void
  nivel: Nivel
  citar?: (e: EntradaVista) => void
}) {
  // La entrada que se acaba de cerrar con ‹ Biblioteca o Escape: su fila recibe el foco en la lista.
  const [desde, setDesde] = useState<string | null>(null)
  // El foco vuelve a la fila por la que se entró, aunque después se hayan seguido enlaces.
  const aLaLista = (ruta: string) => {
    setDesde(vista.camino[0] ?? ruta)
    cambiar({ abierta: null, camino: [], sinSobre: null })
  }
  return falta ? (
    <section className="bi-vista" aria-label="Biblioteca">
      <Cabecera titulo="Biblioteca" nivel={nivel} />
      <div className="bi-cuerpo">
        <div className="recuadro aviso" role="alert">
          <Icono nombre="espera" />
          <div className="cuerpo-recuadro">
            <strong>No se encontró la biblioteca de Iridium</strong>
            <span>
              Viene con cada versión de Iridium, en su complemento; puede faltar si el armado salió mal.
            </span>
            <div className="acciones-recuadro">
              <button type="button" className="boton secundario chico" onClick={leer}>
                <Icono nombre="reintentar" />
                Reintentar
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  ) : !entradas ? (
    <section className="bi-vista" aria-label="Biblioteca" aria-busy="true">
      <Cabecera titulo="Biblioteca" nivel={nivel} />
    </section>
  ) : abierta ? (
    <Entrada
      nivel={nivel}
      citar={citar}
      key={abierta.ruta}
      ruta={abierta.ruta}
      lectura={lectura}
      seFue={seFue}
      anterior={entradas.find((e) => e.ruta === vista.camino.at(-1))?.titulo ?? null}
      ir={(ruta) => cambiar({ abierta: ruta, camino: [...vista.camino, abierta.ruta] })}
      volver={() => {
        const antes = vista.camino.at(-1)
        if (antes) return cambiar({ abierta: antes, camino: vista.camino.slice(0, -1) })
        aLaLista(abierta.ruta)
      }}
      aLaLista={() => aLaLista(abierta.ruta)}
    />
  ) : (
    <Lista entradas={entradas} desde={desde} vista={vista} cambiar={cambiar} nivel={nivel} />
  )
}

export function Biblioteca() {
  const vista = usarEstado((s) => s.biblioteca)
  const cambiar = usarEstado((s) => s.cambiarBiblioteca)
  const ancho = useAnchoConversacion('skills')
  const leida = useBiblioteca(vista)
  const { abierta } = leida
  const sobre =
    abierta && vista.sinSobre !== abierta.ruta
      ? { nombre: abierta.titulo, que: 'entrada' as const, quitar: () => cambiar({ sinSobre: abierta.ruta }) }
      : null

  return (
    <main className="trabajo proyecto" style={{ '--ancho-chat': `${ancho}px` } as CSSProperties}>
      <div className="zona-principal bi-zona">
        <Contenido leida={leida} vista={vista} cambiar={cambiar} nivel={1} />
      </div>
      <Divisor vista="skills" ancho={ancho} />
      <aside className="chat" aria-label="Chat de Skills">
        <ChatSkills sobre={sobre} />
      </aside>
    </main>
  )
}

/**
 * La Biblioteca como sección de un proyecto (T-383, R-241): la conversación de la derecha la pone la vista del proyecto.
 * Cada proyecto recuerda lo suyo, aparte del inicio.
 */
export function BibliotecaDelProyecto({ ruta }: { ruta: string }) {
  const vista = usarEstado((s) => vistaDe(s.vistas, ruta).biblioteca)
  const cambiarVista = usarEstado((s) => s.cambiarVista)
  const citar = usarEstado((s) => s.citar)
  return (
    <Contenido
      leida={useBiblioteca(vista)}
      vista={vista}
      cambiar={(cambio) => cambiarVista(ruta, { biblioteca: { ...vista, ...cambio } })}
      nivel={2}
      citar={(e) => citar(ruta, citaEntrada(e))}
    />
  )
}
