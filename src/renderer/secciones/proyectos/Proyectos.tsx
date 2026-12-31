// Proyectos (H-1, 04-ux.md › W-2): los proyectos en una grilla, con su hito y lo que esperan del usuario. Ideas y
// Skills están en la carpeta Iridium, aparte (D-083). A la derecha, el chat general (D-060): la conversación de la
// carpeta Ideas, para ideas sueltas, proyectos nuevos y lo que toca a varios. Arriba, Nuevo proyecto; en cada tarjeta, el
// menú del clic derecho (R-7).
import { type CSSProperties, type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import { avanceDe, conEsperas, copiasTrabajandoDe, turnosEsperados } from '../../../compartido/avanzando'
import type { PorVerDeProyecto } from '../../../compartido/enlaces'
import type { CandidatoEnjambre, ListaProyectos, TarjetaProyecto } from '../../../compartido/puente'
import { fichaDe, usarEstado } from '../../estado'
import { CartelDemo } from '../../marco/demo/CartelDemo'
import { usarDemo } from '../../marco/demo/estadoDemo'
import { Cabecera } from '../../ui/Cabecera'
import { Divisor, useAnchoConversacion } from '../../ui/Divisor'
import { Icono } from '../../ui/Icono'
import { type Punto, puntoDelMenu } from '../../ui/MenuContextual'
import { ChatGeneral } from '../inicio/ChatGeneral'
import { EliminarProyecto } from './EliminarProyecto'
import { BotonEnjambre } from './Enjambre'
import { type AvisoGrilla, MenuTarjeta } from './MenuTarjeta'
import { NuevoProyecto } from './NuevoProyecto'
import { Tarjeta } from './Tarjeta'

/** Las rutas de Windows se comparan sin mayúsculas ni el tipo de barra. */
const claveRuta = (r: string) => r.replace(/\//g, '\\').toLowerCase()

/**
 * Lo que el avance solo tiene para tomar en cada proyecto (R-196), para el robot de las tarjetas. Mirarlo lee todos los
 * proyectos: se mira al abrir la grilla, cada dos minutos y cuando cambia algo (la lista o lo que trabaja), no más de una
 * vez cada 20 segundos.
 */
function useAvanceDisponible(cambio: unknown): ReadonlyMap<string, CandidatoEnjambre[]> {
  const [mapa, setMapa] = useState<ReadonlyMap<string, CandidatoEnjambre[]>>(new Map())
  const ultimo = useRef(0)
  // biome-ignore lint/correctness/useExhaustiveDependencies: `cambio` solo dispara otra mirada
  useEffect(() => {
    let vigente = true
    const mirar = () => {
      ultimo.current = Date.now()
      window.iridium.avanceDisponible().then(
        (ds) => vigente && setMapa(new Map(ds.map((d) => [claveRuta(d.ruta), d.candidatos]))),
        () => {},
      )
    }
    const falta = ultimo.current === 0 ? 0 : Math.max(2_000, 20_000 - (Date.now() - ultimo.current))
    const t = setTimeout(mirar, falta)
    const cada = setInterval(mirar, 120_000)
    return () => {
      vigente = false
      clearTimeout(t)
      clearInterval(cada)
    }
  }, [cambio])
  return mapa
}

/** Los enlaces por ver de cada proyecto (EN-16): al abrir la grilla, si cambia la lista y si cambian los enlaces. */
function useEnlacesPorVer(cambio: unknown): ReadonlyMap<string, PorVerDeProyecto> {
  const [mapa, setMapa] = useState<ReadonlyMap<string, PorVerDeProyecto>>(new Map())
  // biome-ignore lint/correctness/useExhaustiveDependencies: `cambio` solo dispara otra mirada
  useEffect(() => {
    let vigente = true
    let pedido = 0
    const mirar = () => {
      const este = ++pedido
      window.iridium.enlacesPorVer().then(
        (ps) => vigente && este === pedido && setMapa(new Map(ps.map((p) => [claveRuta(p.ruta), p]))),
        () => {},
      )
    }
    mirar()
    const quitar = window.iridium.alCambiarEnlaces(mirar)
    return () => {
      vigente = false
      quitar()
    }
  }, [cambio])
  return mapa
}

/**
 * La mudanza (D-083, D-087): Ideas, Skills y la Biblioteca siguen donde estaban antes (en otra carpeta de Iridium). Mover las lleva a `.iridium`, después de confirmarlo.
 */
function Mudanza({ lista }: { lista: ListaProyectos }) {
  const ponerLista = usarEstado((s) => s.ponerLista)
  const ponerPreferencias = usarEstado((s) => s.ponerPreferencias)
  const [moviendo, setMoviendo] = useState(false)
  const [resultado, setResultado] = useState<string | null>(null)
  const { mudanza, carpeta } = lista.iridium
  if (!mudanza)
    return resultado ? (
      <p className="recuadro mudar" role="status">
        {resultado}
      </p>
    ) : null
  const nombres = [mudanza.ideas, mudanza.skills, mudanza.biblioteca]
    .filter((r) => r !== null)
    .map((r) => r.split(/[\\/]/).pop() ?? '')
  const mover = async () => {
    setMoviendo(true)
    setResultado(null)
    try {
      const r = await window.iridium.mudar()
      if (r.tipo === 'ok') {
        ponerLista(r.lista)
        // Las pestañas y el proyecto abierto cambiaron de ruta.
        ponerPreferencias(await window.iridium.leerPreferencias())
        setResultado(['Listo: se movieron a la carpeta de Iridium.', ...r.avisos].join(' '))
      } else if (r.tipo === 'error') setResultado(r.mensaje)
    } finally {
      setMoviendo(false)
    }
  }
  return (
    <div className="recuadro aviso mudar" role="status">
      <Icono nombre="carpeta" />
      <div className="cuerpo-recuadro">
        <span>
          <strong>{new Intl.ListFormat('es').format(nombres)}</strong>{' '}
          {nombres.length > 1 ? 'siguen' : 'sigue'} donde {nombres.length > 1 ? 'estaban' : 'estaba'} antes.
          Iridium ahora {nombres.length > 1 ? 'las guarda' : 'la guarda'} en la carpeta de Iridium, dentro de
          tus proyectos: <span className="fija">{carpeta}</span>.
        </span>
        {resultado && <span className="senal rojo">{resultado}</span>}
        <span className="acciones-recuadro">
          <button type="button" className="boton secundario chico" onClick={mover} disabled={moviendo}>
            {moviendo ? 'Moviendo…' : 'Mover'}
          </button>
        </span>
      </div>
    </div>
  )
}

function Siluetas() {
  const silueta = (i: number) => (
    <div key={i} className="tarjeta silueta">
      <div className="cab-t">
        <span className="logo" />
        <div className="nombre-t">
          <span className="barra-s" style={{ width: '60%' }} />
          <span className="barra-s" style={{ width: '35%' }} />
        </div>
      </div>
      <div className="desc">
        <span className="barra-s" />
        <span className="barra-s" style={{ width: '75%' }} />
      </div>
    </div>
  )
  return (
    <div className="grilla carga" role="status" aria-busy="true" aria-label="Cargando proyectos">
      {Array.from({ length: 9 }, (_, i) => silueta(i))}
    </div>
  )
}

export function Proyectos() {
  const lista = usarEstado((s) => s.lista)
  const verArchivados = usarEstado((s) => s.preferencias.verArchivados)
  const guardarPreferencias = usarEstado((s) => s.guardarPreferencias)
  const abrirProyecto = usarEstado((s) => s.abrirProyecto)
  const abrirEnPestana = usarEstado((s) => s.abrirEnPestana)
  const verFramework = usarEstado((s) => s.verFramework)
  const fichas = usarEstado((s) => s.fichas)
  // Con los programas de los encargos, que corren aunque su IA ya no escriba (T-348), y las que esperan su turno (T-404).
  const programas = usarEstado((s) => s.programas)
  const encargos = usarEstado((s) => s.encargos)
  const enMarcha = conEsperas(fichas, programas, turnosEsperados(encargos))
  const propias = enMarcha.filter((f) => !f.programa)
  const ponerLista = usarEstado((s) => s.ponerLista)
  const [eligiendo, setEligiendo] = useState(false)
  // La demo de la primera vez (D-261): en una PC sin proyectos, el cartel ocupa el lugar de la grilla vacía.
  const ofrecerDemo = usarDemo((s) => s.demo !== null && !s.demo.ofrecida && s.demo.enCurso === null)
  const [menu, setMenu] = useState<{ p: TarjetaProyecto; en: Punto } | null>(null)
  const [avisoPuesto, setAviso] = useState<AvisoGrilla | null>(null)
  const enEspera = usarEstado((s) => s.preferencias.encargosEnEspera)
  const aviso =
    avisoPuesto?.esperaDe && !enEspera.some((x) => x.ruta === avisoPuesto.esperaDe) ? null : avisoPuesto
  const [nuevo, setNuevo] = useState(false)
  const [eliminando, setEliminando] = useState<TarjetaProyecto | null>(null)
  const cerrarEliminar = useCallback(() => setEliminando(null), [])
  const cerrarMenu = useCallback(() => setMenu(null), [])
  const cerrarNuevo = useCallback(() => setNuevo(false), [])
  const creado = async (ruta: string) => {
    setNuevo(false)
    // Si empezó con el avance solo apagado (D-220), Ajustes › Este proyecto lo muestra así.
    usarEstado.getState().ponerPreferencias(await window.iridium.leerPreferencias())
    setAviso(null)
    ponerLista(await window.iridium.listarProyectos())
    abrirProyecto(ruta)
  }

  const elegirCarpeta = async () => {
    setEligiendo(true)
    try {
      const nueva = await window.iridium.elegirCarpeta()
      if (nueva) ponerLista(nueva)
    } finally {
      setEligiendo(false)
    }
  }
  const reintentar = async () => ponerLista(await window.iridium.listarProyectos())

  const proyectos = lista?.tipo === 'lista' ? lista.proyectos : []
  const archivados = proyectos.filter((p) => p.archivado).length
  const visibles = verArchivados ? proyectos : proyectos.filter((p) => !p.archivado)
  const conGrilla = lista?.tipo === 'lista' && proyectos.length > 0
  // «2 avanzando solas» (PA-3): los pasos del avance solo que trabajan ahora.
  const avanzando = enMarcha.filter((f) => avanceDe(f) !== null).length
  // Lo que cambia lo que el avance tiene para tomar: la lista y lo que trabaja (R-196).
  const porEncargos = usarEstado((s) => s.preferencias.porEncargos)
  const disponible = useAvanceDisponible(
    `${lista?.tipo === 'lista' ? lista.proyectos.length : 0}|${fichas
      .map((f) => `${f.ruta}:${f.estado}`)
      .join(
        ',',
      )}|${lista === null ? '' : JSON.stringify(proyectos.map((p) => [p.preguntas, p.hito?.frente?.paso]))}`,
  )

  const enlacesPorVer = useEnlacesPorVer(proyectos.map((p) => p.ruta).join('|'))
  const cambiarEnlaces = usarEstado((s) => s.cambiarEnlaces)
  const irA = usarEstado((s) => s.irA)
  const porVerDe = (ruta: string) => {
    const e = enlacesPorVer.get(claveRuta(ruta))
    if (!e) return undefined
    const ver = () => {
      cambiarEnlaces({ filtro: 'por-ver', busqueda: '', etiqueta: '', proyecto: e.carpeta, abrir: null })
      irA('enlaces')
    }
    return { n: e.n, ver }
  }

  let contenido: ReactNode
  if (lista === null) contenido = <Siluetas />
  else if (lista.tipo === 'error') {
    contenido = (
      <div className="mensaje error" role="alert">
        <span className="senal rojo">
          <Icono nombre="error" />
          No se puede leer
        </span>
        <h2>No encuentro la carpeta de proyectos</h2>
        <span className="ruta">{lista.raiz}</span>
        <p>Puede que el disco no esté conectado o que la carpeta se haya movido.</p>
        <div className="acc">
          <button type="button" className="boton principal" onClick={elegirCarpeta} disabled={eligiendo}>
            <Icono nombre="carpeta" />
            Elegir la carpeta
          </button>
          <button type="button" className="boton secundario" onClick={reintentar}>
            <Icono nombre="reintentar" />
            Reintentar
          </button>
        </div>
      </div>
    )
  } else if (proyectos.length === 0 && ofrecerDemo) {
    contenido = (
      <>
        <CartelDemo />
        <p className="vacio-inicio">
          Si prefieres empezar con lo tuyo, <b>Nuevo proyecto</b>. La demo queda en Ajustes › Capacidades.
        </p>
      </>
    )
  } else if (proyectos.length === 0) {
    contenido = (
      <div className="mensaje" role="status">
        <h2>Esta carpeta no tiene proyectos</h2>
        <p>Iridium busca proyectos en las carpetas que están dentro de:</p>
        <span className="ruta">{lista.raiz}</span>
        <p>Crea un proyecto nuevo ahí o elige otra carpeta de proyectos.</p>
        <div className="acc">
          <button type="button" className="boton principal" onClick={() => setNuevo(true)}>
            <Icono nombre="mas" />
            Nuevo proyecto
          </button>
          <button type="button" className="boton secundario" onClick={elegirCarpeta} disabled={eligiendo}>
            <Icono nombre="carpeta" />
            Elegir otra carpeta
          </button>
        </div>
      </div>
    )
  } else {
    contenido = (
      <div className="grilla">
        {visibles.map((p) => (
          <Tarjeta
            key={p.ruta}
            p={p}
            ficha={fichaDe(propias, p.ruta)}
            copias={copiasTrabajandoDe(enMarcha, p.ruta)}
            // Por encargos, el avance solo no toma nada ahí (T-339).
            avance={porEncargos.includes(p.ruta) ? undefined : disponible.get(claveRuta(p.ruta))}
            porVer={porVerDe(p.ruta)}
            encargos={encargos.find((e) => e.proyecto === p.ruta)}
            abrir={() => abrirProyecto(p.ruta)}
            abrirAtras={() => abrirEnPestana(p.ruta)}
            verAvisos={() => verFramework(p.ruta)}
            menu={(e) => {
              e.preventDefault()
              setMenu({ p, en: puntoDelMenu(e) })
            }}
          />
        ))}
      </div>
    )
  }

  const ancho = useAnchoConversacion('general')
  return (
    <main className="trabajo proyecto" style={{ '--ancho-chat': `${ancho}px` } as CSSProperties}>
      <section className="zona-principal grilla-proyectos" aria-label="Proyectos">
        <Cabecera
          nivel={1}
          titulo="Proyectos"
          cuenta={
            conGrilla && (
              <>
                <span className="cuenta" title="Proyectos sin archivar">
                  {proyectos.length - archivados}
                </span>
                {avanzando > 0 && (
                  <span className="senal verde avanzando-cab" title="Pasos del avance solo trabajando ahora">
                    <Icono nombre="play" />
                    {avanzando} {avanzando === 1 ? 'avanzando sola' : 'avanzando solas'}
                  </span>
                )}
              </>
            )
          }
          sub={lista && <span title={lista.raiz}>{lista.raiz}</span>}
          acciones={
            lista?.tipo === 'lista' && (
              <>
                {conGrilla && (
                  <label className="interruptor" title="Mostrar los archivados al final, más tenues">
                    <input
                      type="checkbox"
                      role="switch"
                      aria-checked={verArchivados}
                      checked={verArchivados}
                      onChange={(e) => guardarPreferencias({ verArchivados: e.target.checked })}
                    />
                    Archivados <span className="cuenta">{archivados}</span>
                  </label>
                )}
                {/* El enjambre (T-197, D-284): el avance solo lanzado ya, hasta su tope. */}
                {conGrilla && <BotonEnjambre avisar={setAviso} />}
                <button
                  type="button"
                  className="boton principal"
                  data-demo="nuevo-proyecto"
                  onClick={() => setNuevo(true)}
                >
                  <Icono nombre="mas" />
                  Nuevo proyecto
                </button>
              </>
            )
          }
        />
        <div className="lienzo">
          <div className="arriba-grilla">
            {lista && <Mudanza lista={lista} />}
            {aviso && (
              <div
                className={aviso.error ? 'recuadro error aviso-accion' : 'recuadro aviso-accion'}
                role={aviso.error ? 'alert' : 'status'}
              >
                <Icono nombre={aviso.error ? 'error' : 'check'} />
                <div className="cuerpo-recuadro">
                  <span>{aviso.texto}</span>
                </div>
                {aviso.accion && (
                  <button
                    type="button"
                    className="boton chico"
                    onClick={() => {
                      aviso.accion?.hacer()
                      setAviso(null)
                    }}
                  >
                    {aviso.accion.texto}
                  </button>
                )}
                <button
                  type="button"
                  className="boton solo-icono chico"
                  aria-label="Cerrar el aviso"
                  onClick={() => setAviso(null)}
                >
                  <Icono nombre="x" />
                </button>
              </div>
            )}
          </div>
          {contenido}
        </div>
        {menu && (
          <MenuTarjeta
            p={menu.p}
            en={menu.en}
            cerrar={cerrarMenu}
            abrir={() => abrirProyecto(menu.p.ruta)}
            ponerLista={ponerLista}
            avisar={setAviso}
            eliminar={() => setEliminando(menu.p)}
            porVer={porVerDe(menu.p.ruta)}
          />
        )}
        {eliminando && (
          <EliminarProyecto
            p={eliminando}
            cerrar={cerrarEliminar}
            listo={(lista) => {
              ponerLista(lista)
              setAviso({ texto: `«${eliminando.nombre}» está en la papelera de Windows.`, error: false })
              setEliminando(null)
            }}
          />
        )}
        {nuevo && <NuevoProyecto cerrar={cerrarNuevo} listo={(r) => void creado(r)} />}
      </section>
      <Divisor vista="general" ancho={ancho} />
      <aside className="chat" aria-label="Chat general">
        <ChatGeneral />
      </aside>
    </main>
  )
}
