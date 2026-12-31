// Ideas de un proyecto (frente Ideas, D-128 a D-130; `modulos/ideas/ux.md` › W-10; la maqueta
// `docs/diseno/pantallas/ideas-proyecto-c.html`): las ideas, que son `T-n` de `trabajo.md` con `Idea:`, y arriba los
// enlaces para revisar, que viven en Enlaces (`ParaRevisar`, D-377). Arriba se anota; cada idea se abre en su lugar (la Fila que se abre, PZ-13) y se aprueba o se rechaza.
// Lo que no se pudo guardar no se pierde: queda escrito y copiado, con el Recuadro de error arriba (ID-11).
// Revisar con la IA y Hablar de esta idea quedan citados en la conversación de al lado, sin enviar (ID-4, ID-6, Q-182);
// en cada renglón, con el botón de enviar (R-75, R-77). La nota de una idea abierta es una hoja como la del bloc, con
// enlaces e imágenes (`NotaDeIdea`, ID-I3); Borrar pide confirmar en el cuadro del centro (ID-8, PZ-8; Q-189).
// En el inicio (ID-I4, ID-7; la maqueta `ideas-inicio-c.html`) es la misma lista con las ideas sueltas de la carpeta
// Ideas: al lado del campo se elige en qué proyecto anotar, y cada idea suelta se puede Mover a un proyecto.
// Una imagen pegada en el campo de arriba (R-87, R-88) queda debajo, chica y con ✕, y va al final de la nota al anotar.
import {
  type ClipboardEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { Enlace } from '../../../compartido/enlaces'
import { diaCorto } from '../../../compartido/fechas'
import {
  bloquesDeIdea,
  citaHablar,
  comentariosDe,
  comentariosSinResponder,
  contarPorFiltro,
  type EstadoDesdeIdeas,
  entraEnFiltro,
  escritoDeIdea,
  evaluacionDe,
  FILTROS_IDEAS,
  type FiltroIdeas,
  type IdeasDeProyecto,
  type IdeaVista,
  marcaDePedido,
  rechazadaVieja,
  rechazoDe,
  recomendacionDe,
  sinRecomendacion,
} from '../../../compartido/ideas'
import type { ListaProyectos, TarjetaProyecto } from '../../../compartido/puente'
import { tarjetaDe, usarEstado, vistaDe } from '../../estado'
import { usarDemo } from '../../marco/demo/estadoDemo'
import { Cabecera, Filtros } from '../../ui/Cabecera'
import { ConFormato } from '../../ui/ConFormato'
import { guardarLuego, noGuardar } from '../../ui/guardarLuego'
import { base64De, imagenesDelPegado } from '../../ui/hoja'
import { Icono } from '../../ui/Icono'
import { MenuContextual, type Punto, puntoDelMenu } from '../../ui/MenuContextual'
import { SE_AGRANDA } from '../../ui/seAgranda'
import { AvisoVuelve } from '../enlaces/AvisoVuelve'
import { useDocsCambian } from './enlaces'
import { NotaDeIdea } from './NotaDeIdea'
import { cuantosPorVer, enlacesALaVista, ParaRevisar, VerEnEnlaces } from './ParaRevisar'

const NOMBRES: Record<FiltroIdeas, string> = {
  todo: 'Todo',
  'para-revisar': 'Para revisar',
  pedidos: 'Pedidos',
  'sin-evaluar': 'Sin evaluar',
  aprobadas: 'Aprobadas',
  rechazadas: 'Rechazadas',
  hechas: 'Hechas',
}

/** Lo que dice un filtro sin nada (W-10 › Un filtro sin nada). */
const SIN_NADA: Record<FiltroIdeas, string> = {
  todo: 'No hay nada por pensar: lo demás está en Hechas.',
  'para-revisar': 'No hay enlaces por ver.',
  pedidos: 'No hay pedidos de otros proyectos.',
  'sin-evaluar': 'No hay ideas sin evaluar.',
  aprobadas: 'No hay ideas aprobadas.',
  rechazadas: 'No hay ideas rechazadas.',
  hechas: 'No hay ideas hechas.',
}

interface Fallo {
  titulo: string
  mensaje: string
  /** Lo escrito que no se guardó: queda en su lugar y, además, copiado. */
  copiado?: boolean
}

/** Lo que quedó hecho en otro proyecto (ID-7): «Anotada en Alfa · Ver». */
interface Hecho {
  texto: string
  ruta: string
}

/** Adónde se puede anotar o mover una idea suelta: los proyectos con framework, sin archivar, por nombre (ID-7). */
function destinosDe(lista: ListaProyectos | null): TarjetaProyecto[] {
  if (lista?.tipo !== 'lista') return []
  return lista.proyectos
    .filter((p) => !p.archivado && p.framework !== null && p.framework !== 'viejo')
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
}

/** Una imagen pegada en el campo de arriba, antes de anotar (R-87). */
interface Pegada {
  mime: string
  base64: string
}

/** Lo que espera para guardarse de una idea abierta (`guardarLuego`). */
const claveGuardar = (ruta: string, codigo: string) => `idea|${ruta}|${codigo}`
/** Lo mismo, del porqué de un rechazo (T-248). */
const claveMotivo = (ruta: string, codigo: string) => `motivo|${ruta}|${codigo}`

/** Lo que recomienda la IA en una idea evaluada (D-383), en el renglón: la estrella de una opción recomendada. */
function SenalRecomendada({ idea }: { idea: IdeaVista }) {
  const r = recomendacionDe(idea)
  if (!r) return null
  return (
    <span className="senal recomendada" title={`La IA recomienda ${r.que}: ${r.porque}`}>
      <Icono nombre="estrella" />
      {`Conviene ${r.que}`}
    </span>
  )
}

/** En la idea abierta (D-383): la recomendación con su porqué y, en una del usuario, lo que dijo la IA al evaluarla. */
function DichoDeLaIa({ idea }: { idea: IdeaVista }) {
  const r = recomendacionDe(idea)
  const evaluacion = idea.de === 'usuario' && idea.estado === 'sin-evaluar' ? evaluacionDe(idea.texto) : null
  if (!r && !evaluacion) return null
  return (
    <div className="recuadro idp-dicho" role="note" aria-label="Lo que dice la IA de esta idea">
      <span className="recomendada">
        <Icono nombre={r ? 'estrella' : 'robot'} />
      </span>
      <div className="cuerpo-recuadro">
        {r && <strong>{r.que === 'aprobar' ? 'Conviene aprobarla' : 'Conviene rechazarla'}</strong>}
        {r && (
          <span>
            <ConFormato texto={r.porque.charAt(0).toUpperCase() + r.porque.slice(1)} />
          </span>
        )}
        {evaluacion && (
          <span className="idp-evaluacion">
            <ConFormato texto={evaluacion} />
          </span>
        )}
      </div>
    </div>
  )
}

/** En el renglón (R-218): si la IA todavía no respondió tu comentario, o ya lo hizo. */
function SenalComentada({ idea }: { idea: IdeaVista }) {
  if (idea.estado === 'hecha' || comentariosDe(idea.texto).length === 0) return null
  return comentariosSinResponder(idea.texto) > 0 ? (
    <span className="senal" title="La IA lee tu comentario la próxima vez que trabaje en el proyecto">
      Comentada
    </span>
  ) : (
    <span className="senal" title="La IA respondió tu comentario: ábrela para leerlo">
      Con respuesta
    </span>
  )
}

/** Los comentarios de una idea y el campo para dejar otro, sin abrir una conversación (R-218). */
function Comentarios({
  idea,
  hoy,
  escrito,
  escribir,
  comentar,
}: {
  idea: IdeaVista
  hoy: Date
  escrito: string
  escribir: (t: string) => void
  /** Enter y el botón; quien llama no deja mandar dos veces lo mismo. */
  comentar: () => void
}) {
  const todos = comentariosDe(idea.texto)
  return (
    <section className="idp-comentarios" aria-label="Comentarios">
      {todos.length > 0 && (
        <ul>
          {todos.map((c, n) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: los comentarios solo se agregan al final.
            <li key={n}>
              <span className="idp-quien">
                {c.de === 'IA' ? 'La IA' : 'Tú'} · {diaCorto(c.fecha, hoy)}
              </span>
              <span>
                <ConFormato texto={c.texto} />
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="idp-comentar">
        <textarea
          className="campo idp-campo"
          rows={1}
          placeholder="Deja un comentario para la IA…"
          aria-label="Comentar esta idea"
          data-demo="comentar-idea"
          value={escrito}
          onChange={(e) => escribir(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
            e.preventDefault()
            comentar()
          }}
        />
        <button
          type="button"
          className="boton secundario"
          title="Queda en la idea y la IA te responde ahí, sin abrir una conversación"
          disabled={!escrito.trim()}
          onClick={comentar}
        >
          Comentar
        </button>
      </div>
    </section>
  )
}

/** Por qué se rechazó (T-248), si el usuario quiere decirlo: justo después de rechazarla, con el foco puesto. */
function MotivoDeRechazo({
  escrito,
  guardado,
  enfocar,
  escribir,
  guardar,
}: {
  escrito: string
  guardado: string
  enfocar: boolean
  escribir: (t: string) => void
  guardar: () => void
}) {
  const campo = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    if (enfocar) campo.current?.focus()
  }, [enfocar])
  return (
    <div className="idp-comentar idp-motivo">
      <textarea
        ref={campo}
        className="campo idp-campo"
        rows={1}
        placeholder="¿Por qué no? Si quieres, déjalo escrito…"
        aria-label="Por qué la rechazas"
        value={escrito}
        onChange={(e) => escribir(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return
          e.preventDefault()
          guardar()
        }}
      />
      <button
        type="button"
        className="boton secundario"
        title="Queda en la idea: la IA lo lee y no te propone lo mismo"
        disabled={escrito.trim() === guardado}
        onClick={guardar}
      >
        Guardar
      </button>
    </div>
  )
}

function Senal({ idea }: { idea: IdeaVista }) {
  if (idea.estado === 'aprobada') return <span className="senal verde">Aprobada</span>
  if (idea.estado === 'rechazada') return <span className="senal rojo">Rechazada</span>
  if (idea.estado === 'hecha') return <span className="senal">Hecha</span>
  return null
}

function IconoIdea({ idea }: { idea: IdeaVista }) {
  if (idea.de === 'pedido')
    return (
      <span className="icono-fila" role="img" aria-label={marcaDePedido(idea)} title={marcaDePedido(idea)}>
        <Icono nombre="enviar" />
      </span>
    )
  if (idea.de === 'IA')
    return (
      <span className="icono-fila" role="img" aria-label="Anotada por la IA" title="Anotada por la IA">
        <Icono nombre="robot" />
      </span>
    )
  return (
    <span className="icono-fila">
      <Icono nombre="ideas" />
    </span>
  )
}

export function IdeasProyecto({
  ruta,
  inicio = false,
  acciones,
}: {
  ruta: string
  /** Las ideas sueltas del inicio (ID-I4): `ruta` es la carpeta Ideas. */
  inicio?: boolean
  /** Lo que va a la derecha del título (Abrir como proyecto, en el inicio). */
  acciones?: ReactNode
}) {
  const [datos, setDatos] = useState<IdeasDeProyecto | null>(null)
  const [filtro, setFiltro] = useState<FiltroIdeas>('todo')
  const [escrito, setEscrito] = useState('')
  const [pegadas, setPegadas] = useState<Pegada[]>([])
  const [anotando, setAnotando] = useState(false)
  const [fallo, setFallo] = useState<Fallo | null>(null)
  const [abierta, setAbierta] = useState<string | null>(null)
  /** El texto de la idea abierta: el título en la primera línea y la nota debajo; null mientras se lee. */
  const [texto, setTexto] = useState<string | null>(null)
  /** La nota de la idea abierta como se leyó, para pintar su hoja al abrirla. */
  const [leida, setLeida] = useState<{ nota: string; imagenes: Record<string, string> } | null>(null)
  /** Lo que se está comentando en cada idea (R-218): cerrarla no lo pierde. */
  const [comentando, setComentando] = useState<Record<string, string>>({})
  const mandandoComentario = useRef(false)
  /** El porqué de un rechazo que se está escribiendo (T-248): se guarda solo, con Enter, con su botón o al cerrar la idea. */
  const [motivando, setMotivando] = useState<Record<string, string>>({})
  /** La que se acaba de rechazar: sigue a la vista aunque el filtro ya no la muestre, para poder decir por qué. */
  const [recien, setRecien] = useState<string | null>(null)
  /** La idea o el enlace que pide confirmar Borrar (ID-8). */
  const [borrando, setBorrando] = useState<string | null>(null)
  const [menu, setMenu] = useState<{ codigo: string; en: Punto } | null>(null)
  /** Los enlaces que dejaron de estar por ver mientras se miraba Ideas: siguen a la vista hasta salir (EN-8). */
  const [quedan, setQuedan] = useState<ReadonlySet<string>>(() => new Set())
  const quedar = useCallback((id: string) => setQuedan((q) => new Set(q).add(id)), [])
  /** El enlace pegado que ya estaba, y el que está en el historial y avisa (EN-2). */
  const [yaEstaba, setYaEstaba] = useState<string | null>(null)
  const [vuelve, setVuelve] = useState<Enlace | null>(null)
  // Salir de Ideas no la desmonta: en un proyecto las secciones quedan montadas y escondidas (T-283).
  const aLaVista = usarEstado((s) =>
    inicio
      ? s.seccion === 'ideas'
      : s.seccion === 'proyecto' && s.proyectoAbierto === ruta && vistaDe(s.vistas, ruta).seccion === 'ideas',
  )
  useEffect(() => {
    if (aLaVista) return
    setQuedan(new Set())
    setYaEstaba(null)
    setVuelve(null)
  }, [aLaVista])
  const nombre = usarEstado((s) =>
    inicio ? 'mis proyectos' : (tarjetaDe(s.lista, ruta)?.nombre ?? 'este proyecto'),
  )
  const citar = usarEstado((s) => s.citar)
  const lista = usarEstado((s) => s.lista)
  const abrirProyecto = usarEstado((s) => s.abrirProyecto)
  const destinos = useMemo(() => (inicio ? destinosDe(lista) : []), [inicio, lista])
  /** En el inicio, el proyecto donde se anota; null es «Sin proyecto» (las sueltas). */
  const [destino, setDestino] = useState<string | null>(null)
  const [hecho, setHecho] = useState<Hecho | null>(null)
  /** La idea que se está por mover, con dónde abrir la lista de proyectos. */
  const [moviendo, setMoviendo] = useState<{ codigo: string; en: Punto } | null>(null)
  // Si el proyecto elegido deja de estar (se archivó, se fue), se vuelve a «Sin proyecto».
  useEffect(() => {
    if (destino && !destinos.some((d) => d.ruta === destino)) setDestino(null)
  }, [destino, destinos])
  // La guía de Ideas (T-311) señala una idea de la lista: se mira con Todo.
  const enGuia = usarDemo((s) => inicio && s.guia?.id === 'ideas')
  useEffect(() => {
    if (enGuia) setFiltro('todo')
  }, [enGuia])
  const campo = useRef<HTMLTextAreaElement>(null)
  /** Lo último guardado de la idea abierta, para no volver a guardar lo mismo. */
  const guardado = useRef<string | null>(null)

  const leer = useCallback(
    () =>
      window.iridium.ideasProyecto(ruta).then(
        (r) => {
          setDatos(r)
          return r
        },
        (e: unknown) => {
          const r: IdeasDeProyecto = { tipo: 'error', mensaje: e instanceof Error ? e.message : String(e) }
          setDatos(r)
          return r
        },
      ),
    [ruta],
  )
  useEffect(() => {
    void leer()
  }, [leer])
  // La IA cambia `trabajo.md` seguido: la lista se relee sola; lo que se está escribiendo es de la pantalla y no se toca.
  useDocsCambian(ruta, leer)
  // Los enlaces por ver son de Enlaces (EN-8): cambian con su título, la IA o la sección Enlaces.
  useEffect(() => window.iridium.alCambiarEnlaces(() => void leer()), [leer])

  const ideas = datos?.tipo === 'ok' ? datos.ideas : []
  const ideaAbierta = ideas.find((i) => i.codigo === abierta) ?? null
  const enlaces = datos?.tipo === 'ok' ? datos.enlaces : undefined

  // Si la idea abierta ya no está (la IA la sacó), se cierra.
  useEffect(() => {
    if (abierta && datos?.tipo === 'ok' && !datos.ideas.some((i) => i.codigo === abierta)) setAbierta(null)
  }, [abierta, datos])

  const guardar = useCallback(
    async (codigo: string, t: string) => {
      if (t === guardado.current) return true
      const r = await window.iridium.guardarIdea(ruta, codigo, t)
      if (r.tipo === 'ok') {
        guardado.current = t
        setFallo(null)
        return true
      }
      const copiado = await navigator.clipboard.writeText(t).then(
        () => true,
        () => false,
      )
      setFallo({ titulo: 'No se pudo guardar la idea', mensaje: r.mensaje, copiado })
      return false
    },
    [ruta],
  )

  /** Guarda el porqué de un rechazo, si cambió; si no se pudo, sigue en el campo. */
  const guardarMotivo = useCallback(
    async (codigo: string) => {
      noGuardar(claveMotivo(ruta, codigo))
      const t = motivando[codigo]
      const idea = ideas.find((i) => i.codigo === codigo)
      if (t === undefined || idea?.estado !== 'rechazada') return true
      if (t.trim() !== (rechazoDe(idea.texto)?.motivo ?? '')) {
        const r = await window.iridium.motivoIdea(ruta, codigo, t)
        if (r.tipo === 'error') {
          setFallo({ titulo: 'No se pudo guardar el motivo', mensaje: r.mensaje })
          return false
        }
        setFallo(null)
        await leer()
      }
      setMotivando(({ [codigo]: _, ...resto }) => resto)
      return true
    },
    [ruta, motivando, ideas, leer],
  )

  /** Se guarda solo un momento después de escribir, como la nota: cerrar el proyecto sin Enter no lo pierde. */
  const escribirMotivo = (codigo: string, t: string) => {
    setMotivando((m) => ({ ...m, [codigo]: t }))
    guardarLuego(claveMotivo(ruta, codigo), () => {
      void window.iridium.motivoIdea(ruta, codigo, t).then((r) => {
        if (r.tipo === 'error') setFallo({ titulo: 'No se pudo guardar el motivo', mensaje: r.mensaje })
        else void leer()
      })
    })
  }

  /** Cierra la idea abierta guardando ya lo que esperaba; con la primera línea vacía, no se cierra. */
  const cerrar = useCallback(async () => {
    if (abierta && !(await guardarMotivo(abierta))) return false
    if (abierta && texto !== null && ideaAbierta?.de === 'usuario') {
      noGuardar(claveGuardar(ruta, abierta))
      if (!texto.split(/\r?\n/)[0]?.trim()) {
        setFallo({ titulo: 'La idea necesita un título', mensaje: 'Escríbelo en la primera línea.' })
        return false
      }
      if (!(await guardar(abierta, texto))) return false
    }
    setAbierta(null)
    setRecien(null)
    setTexto(null)
    setLeida(null)
    setBorrando(null)
    guardado.current = null
    return true
  }, [ruta, abierta, texto, ideaAbierta, guardar, guardarMotivo])

  const abrir = async (idea: IdeaVista) => {
    if (abierta === idea.codigo) {
      await cerrar()
      return
    }
    if (!(await cerrar())) return
    setAbierta(idea.codigo)
    if (idea.de !== 'usuario') return
    setTexto(null)
    const r = await window.iridium.notaIdea(ruta, idea.codigo)
    if (r.tipo === 'error') {
      setFallo({ titulo: 'No se pudo leer la nota', mensaje: r.mensaje })
      setAbierta(null)
      return
    }
    // Lo guardado, con la forma en que la hoja lo devuelve: abrir sin escribir no vuelve a guardar.
    const t = escritoDeIdea(bloquesDeIdea(idea.titulo, r.texto))
    guardado.current = t
    setLeida({ nota: r.texto, imagenes: r.imagenes })
    setTexto(t)
  }

  const escribir = (t: string) => {
    setTexto(t)
    const codigo = abierta
    if (!codigo || !t.split(/\r?\n/)[0]?.trim()) return
    guardarLuego(claveGuardar(ruta, codigo), () => void guardar(codigo, t))
  }

  // Borrar (ID-8): solo las del usuario y los pedidos, después de confirmar. Lo que esperaba guardarse ya no se guarda.
  const borrar = async (i: IdeaVista) => {
    noGuardar(claveMotivo(ruta, i.codigo))
    setBorrando(null)
    if (abierta === i.codigo) {
      noGuardar(claveGuardar(ruta, i.codigo))
      setAbierta(null)
      setTexto(null)
      setLeida(null)
      guardado.current = null
    }
    const r = await window.iridium.borrarIdea(ruta, i.codigo)
    if (r.tipo === 'error') setFallo({ titulo: 'No se pudo borrar', mensaje: r.mensaje })
    else setFallo(null)
    await leer()
  }
  const sePuedeBorrar = (i: IdeaVista) => i.de !== 'IA'

  const cambiarEstado = async (idea: IdeaVista, estado: EstadoDesdeIdeas) => {
    const r = await window.iridium.estadoIdea(ruta, idea.codigo, estado)
    if (r.tipo === 'error') setFallo({ titulo: 'No se pudo cambiar el estado', mensaje: r.mensaje })
    else setFallo(null)
    await leer()
    return r.tipo === 'ok'
  }
  // El mismo botón otra vez la vuelve a sin evaluar (ID-3).
  const aprobar = (i: IdeaVista) => {
    noGuardar(claveMotivo(ruta, i.codigo))
    setMotivando(({ [i.codigo]: _, ...resto }) => resto)
    return cambiarEstado(i, i.estado === 'aprobada' ? 'nueva' : 'pendiente')
  }
  // Rechazar es un clic, como siempre; la idea queda abierta con el campo para decir por qué, si quiere (T-248).
  const rechazar = async (i: IdeaVista) => {
    noGuardar(claveMotivo(ruta, i.codigo))
    setMotivando(({ [i.codigo]: _, ...resto }) => resto)
    if (i.estado === 'rechazada') {
      setRecien(null)
      await cambiarEstado(i, 'nueva')
      return
    }
    if (abierta !== i.codigo) await abrir(i)
    setRecien(i.codigo)
    if (!(await cambiarEstado(i, 'descartado'))) setRecien(null)
  }

  // Comentar (R-218): queda escrito en la idea; si no se pudo guardar, sigue en el campo.
  const comentar = async (i: IdeaVista) => {
    const t = comentando[i.codigo] ?? ''
    if (!t.trim() || mandandoComentario.current) return
    mandandoComentario.current = true
    try {
      const r = await window.iridium.comentarIdea(ruta, i.codigo, t)
      if (r.tipo === 'error') {
        setFallo({ titulo: 'No se pudo guardar el comentario', mensaje: r.mensaje })
        return
      }
      setFallo(null)
      setComentando((c) => ({ ...c, [i.codigo]: '' }))
      await leer()
    } finally {
      mandandoComentario.current = false
    }
  }

  // Hablar de esta idea (ID-6, Q-182): queda citada en la conversación, sin enviar. Lo que esperaba guardarse se
  // guarda antes, para que la IA lea la nota como está.
  const hablar = async (i: IdeaVista) => {
    const primera = i.codigo === abierta && texto !== null ? texto.split(/\r?\n/)[0]?.trim() : ''
    if (primera && i.de === 'usuario' && texto !== null) {
      noGuardar(claveGuardar(ruta, i.codigo))
      if (!(await guardar(i.codigo, texto))) return
    }
    const titulo = primera || i.titulo
    citar(ruta, citaHablar({ codigo: i.codigo, titulo }))
  }

  // Mover a un proyecto (ID-7): lo que esperaba guardarse se guarda antes, para que pase la nota como está.
  const mover = async (i: IdeaVista, hacia: string) => {
    setMoviendo(null)
    if (abierta === i.codigo && !(await cerrar())) return
    const r = await window.iridium.moverIdea(ruta, i.codigo, hacia)
    if (r.tipo === 'error') {
      setFallo({ titulo: 'No se pudo mover', mensaje: r.mensaje })
      setHecho(null)
    } else {
      setFallo(null)
      setHecho({ texto: `Movida a ${tarjetaDe(lista, hacia)?.nombre ?? 'el proyecto'}`, ruta: hacia })
    }
    await leer()
  }
  const sePuedeMover = (i: IdeaVista) => inicio && i.de !== 'IA'

  const hayQueAnotar = Boolean(escrito.trim()) || pegadas.length > 0
  const anotar = async () => {
    if (!hayQueAnotar || anotando) return
    setAnotando(true)
    const en = destino ?? ruta
    const r = await window.iridium.anotarIdea(en, escrito, pegadas)
    setAnotando(false)
    campo.current?.focus()
    if (r.tipo === 'error') {
      // Si la idea quedó anotada y solo faltó una imagen, lo escrito ya no hace falta (anotarlo otra vez la repite).
      if (r.mensaje.startsWith('se anotó')) {
        setEscrito('')
        setPegadas([])
        setFallo({ titulo: 'Faltó una imagen', mensaje: r.mensaje })
        await leer()
        return
      }
      const copiado =
        escrito.trim() !== '' &&
        (await navigator.clipboard.writeText(escrito).then(
          () => true,
          () => false,
        ))
      setFallo({ titulo: 'No se pudo anotar', mensaje: r.mensaje, copiado })
      return
    }
    setFallo(null)
    setEscrito('')
    setPegadas([])
    setVuelve(null)
    setYaEstaba(null)
    // Un enlace va a Enlaces (EN-8): nuevo o ya anotado, queda a la vista; uno del historial avisa (EN-2).
    if (r.tipo === 'enlace') {
      const { tipo, enlace } = r.resultado
      if (tipo === 'historial') setVuelve(enlace)
      else {
        quedar(enlace.id)
        if (tipo === 'ya-estaba') setYaEstaba(enlace.id)
      }
      setHecho(
        en !== ruta && tipo !== 'historial'
          ? { texto: `Anotado en ${tarjetaDe(lista, en)?.nombre ?? 'el proyecto'}`, ruta: en }
          : null,
      )
      if (filtro !== 'todo' && filtro !== 'para-revisar') setFiltro('todo')
      await leer()
      return
    }
    // Anotada en otro proyecto (ID-7): no está en esta lista; se avisa con Ver.
    if (en !== ruta) {
      setHecho({ texto: `Anotada en ${tarjetaDe(lista, en)?.nombre ?? 'el proyecto'}`, ruta: en })
      return
    }
    setHecho(null)
    const l = await leer()
    // Si el filtro elegido no la muestra, se vuelve a Todo para verla primera.
    const nueva = l.tipo === 'ok' ? l.ideas.find((i) => i.codigo === r.codigo) : undefined
    if (nueva && !entraEnFiltro(nueva, filtro)) setFiltro('todo')
  }

  // Pegar una imagen en el campo (R-87, R-88): queda debajo hasta anotar. Si el pegado no trae ni texto ni la imagen
  // a la ventana, se busca en el portapapeles de Windows, como en la nota (Q-189).
  const alPegarCampo = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const archivos = imagenesDelPegado(e.clipboardData)
    if (archivos.length) {
      e.preventDefault()
      void Promise.all(archivos.map(async (a) => ({ mime: a.type, base64: await base64De(a) }))).then(
        (nuevas) => setPegadas((p) => [...p, ...nuevas]),
        (err: unknown) =>
          setFallo({
            titulo: 'No se pegó la imagen',
            mensaje: err instanceof Error ? err.message : String(err),
          }),
      )
      return
    }
    if (e.clipboardData.getData('text/plain')) return
    e.preventDefault()
    void window.iridium.imagenDelPortapapeles().then(
      (r) => {
        if (r.tipo === 'imagen') setPegadas((p) => [...p, { mime: r.mime, base64: r.base64 }])
        else
          setFallo({
            titulo: 'No se pegó la imagen',
            mensaje: r.formatos.length
              ? `Lo copiado no trae una imagen que Iridium pueda pegar (trae: ${r.formatos.join(', ')}).`
              : 'El portapapeles está vacío.',
          })
      },
      (err: unknown) =>
        setFallo({
          titulo: 'No se pegó la imagen',
          mensaje: err instanceof Error ? err.message : String(err),
        }),
    )
  }

  const alTeclaCampo = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      void anotar()
    }
  }

  // Esc cierra la idea abierta (ID-2), si no hay un menú abierto (que se cierra con su propio Esc).
  useEffect(() => {
    if (!abierta || menu || moviendo) return
    const tecla = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (borrando) setBorrando(null)
      else void cerrar()
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [abierta, menu, moviendo, cerrar, borrando])

  const cabecera = { titulo: 'Ideas', nivel: inicio ? (1 as const) : (2 as const), acciones }

  if (!datos) return <Cabecera {...cabecera} />
  if (datos.tipo === 'sin-framework')
    return (
      <Cabecera
        {...cabecera}
        vacia="Este proyecto no tiene docs/trabajo.md: sus ideas no se pueden anotar acá."
      />
    )
  if (datos.tipo === 'error')
    return (
      <>
        <Cabecera {...cabecera} />
        <div className="idp-cuerpo">
          <div className="idp-col">
            <div className="recuadro error" role="alert">
              <Icono nombre="error" />
              <div className="cuerpo-recuadro">
                <strong>No se pueden leer las ideas</strong>
                <span>{datos.mensaje}</span>
                <div className="acciones-recuadro">
                  <button type="button" className="boton secundario chico" onClick={() => void leer()}>
                    <Icono nombre="reintentar" />
                    Reintentar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    )

  const cuentas = contarPorFiltro(ideas, cuantosPorVer(enlaces))
  // «Pedidos» (D-374) aparece solo cuando hay alguno: en la mayoría de los proyectos no llega ninguno. Si se va el
  // último (movido, hecho), se vuelve a Todo.
  const elegido: FiltroIdeas = filtro === 'pedidos' && cuentas.pedidos === 0 ? 'todo' : filtro
  const filtros = FILTROS_IDEAS.filter((f) => f !== 'pedidos' || cuentas.pedidos > 0).map((f) => ({
    clave: f,
    nombre: NOMBRES[f],
    n: cuentas[f],
  }))
  const visibles = ideas.filter((i) => entraEnFiltro(i, elegido) || i.codigo === recien)
  const enlacesVisibles =
    elegido === 'todo' || elegido === 'para-revisar' ? enlacesALaVista(enlaces, quedan) : []
  const hoy = new Date()
  // Las rechazadas hace más de un mes, plegadas al final (T-248): siguen en `trabajo.md`.
  const viejas = visibles.filter((i) => rechazadaVieja(i, hoy))
  const alDia = visibles.filter((i) => !viejas.includes(i))
  /** La que señala la guía de Ideas: una que se pueda mover, si hay. */
  const deLaGuia = inicio ? (alDia.find(sePuedeMover) ?? alDia[0])?.codigo : undefined
  const ideaDelMenu = menu ? ideas.find((i) => i.codigo === menu.codigo) : undefined
  const ideaBorrando = borrando ? ideas.find((i) => i.codigo === borrando) : undefined
  const ideaMoviendo = moviendo ? ideas.find((i) => i.codigo === moviendo.codigo) : undefined

  // Borrar desde el menú o desde la idea abierta: la confirmación es el cuadro del centro (Q-189).
  const borrarDelMenu = ideaDelMenu && (
    <button
      type="button"
      role="menuitem"
      onClick={() => {
        setMenu(null)
        setBorrando(ideaDelMenu.codigo)
      }}
    >
      <Icono nombre="eliminar" />
      Borrar
    </button>
  )

  const moverDelMenu = ideaDelMenu && sePuedeMover(ideaDelMenu) && (
    <button
      type="button"
      role="menuitem"
      onClick={() => {
        if (menu) setMoviendo({ codigo: ideaDelMenu.codigo, en: menu.en })
        setMenu(null)
      }}
    >
      <Icono nombre="chev" />
      Mover a un proyecto
    </button>
  )

  const alMenu = (e: MouseEvent<HTMLElement>, idea: IdeaVista) => {
    e.preventDefault()
    setMenu({ codigo: idea.codigo, en: puntoDelMenu(e) })
  }

  // Enviar a la conversación (R-75, R-77; el ícono de compartir, Q-183): el mismo botón en cada renglón, a la vista al
  // pasar el mouse. Queda citada como Hablar de esta idea y sale con el próximo mensaje.
  const enviar = (idea: IdeaVista) => (
    <button
      type="button"
      className="boton solo-icono chico"
      aria-label="Enviar a la conversación"
      title="La cita en la conversación de al lado: va con tu próximo mensaje"
      data-demo={idea.codigo === deLaGuia ? 'enviar-idea' : undefined}
      onClick={() => void hablar(idea)}
    >
      <Icono nombre="compartir" />
    </button>
  )

  const fila = (idea: IdeaVista) => {
    const detalle = [
      idea.de === 'pedido' ? marcaDePedido(idea) : '',
      idea.estado === 'rechazada' ? (rechazoDe(idea.texto)?.motivo ?? '') : '',
    ]
      .filter(Boolean)
      .join(' · ')
    // Abierta, una idea del usuario tiene el título en su nota, donde se edita: en el renglón saldría dos veces (T-312).
    const tituloAbajo = idea.codigo === abierta && idea.de === 'usuario' && texto !== null
    const clases = [
      'fila',
      'idp-item',
      detalle ? 'con-detalle' : '',
      idea.codigo === abierta ? 'abierta' : '',
      idea.estado === 'aprobada' ? 'idp-aprobada' : '',
      idea.estado === 'rechazada' ? 'idp-rechazada' : '',
    ]
      .filter(Boolean)
      .join(' ')
    const meta = (
      <span className="meta idp-meta">
        <SenalComentada idea={idea} />
        <SenalRecomendada idea={idea} />
        <Senal idea={idea} />
        {idea.fecha && diaCorto(idea.fecha, hoy)}
      </span>
    )
    return (
      <div
        key={idea.codigo}
        className={clases}
        data-codigo={idea.codigo}
        data-demo={idea.codigo === deLaGuia ? 'idea' : undefined}
      >
        <button
          type="button"
          className="idp-abrir"
          aria-expanded={idea.codigo === abierta}
          aria-label={tituloAbajo ? `Cerrar la idea ${idea.titulo}` : undefined}
          title={tituloAbajo ? 'Cerrar la idea' : idea.titulo}
          onClick={() => void abrir(idea)}
          onContextMenu={(e) => alMenu(e, idea)}
        >
          <IconoIdea idea={idea} />
          <span className="principal-fila">
            {tituloAbajo ? (
              <span className="detalle">Tu idea</span>
            ) : (
              <span className="titulo-fila">{idea.titulo}</span>
            )}
            {detalle && (
              <span className="detalle" title={detalle}>
                {detalle}
              </span>
            )}
          </span>
          {meta}
        </button>
        <span className="acciones">{enviar(idea)}</span>
      </div>
    )
  }

  const cuerpo = (idea: IdeaVista) => (
    <div className="cuerpo-fila" key={`${idea.codigo}-cuerpo`} data-cuerpo={idea.codigo}>
      {idea.de === 'usuario' ? (
        texto === null ? (
          <p className="idp-leyendo">Leyendo…</p>
        ) : (
          <NotaDeIdea
            key={idea.codigo}
            ruta={ruta}
            codigo={idea.codigo}
            titulo={idea.titulo}
            nota={leida?.nota ?? ''}
            imagenes={leida?.imagenes ?? {}}
            alCambiar={escribir}
            alFallo={(mensaje) => setFallo({ titulo: 'No se pegó la imagen', mensaje })}
            alListo={() => void cerrar()}
          />
        )
      ) : (
        <div className="texto-doc idp-texto-ia">
          <ConFormato texto={sinRecomendacion(idea.texto) || 'Sin más texto que el título.'} />
        </div>
      )}
      <DichoDeLaIa idea={idea} />
      {idea.estado === 'rechazada' && rechazoDe(idea.texto) && (
        <MotivoDeRechazo
          escrito={motivando[idea.codigo] ?? rechazoDe(idea.texto)?.motivo ?? ''}
          guardado={rechazoDe(idea.texto)?.motivo ?? ''}
          enfocar={recien === idea.codigo}
          escribir={(t) => escribirMotivo(idea.codigo, t)}
          guardar={() => void guardarMotivo(idea.codigo)}
        />
      )}
      <Comentarios
        idea={idea}
        hoy={hoy}
        escrito={comentando[idea.codigo] ?? ''}
        escribir={(t) => setComentando((c) => ({ ...c, [idea.codigo]: t }))}
        comentar={() => void comentar(idea)}
      />
      <div className="pie-fila">
        <button
          type="button"
          className="boton sin-fondo chico"
          title="La cita en la conversación de al lado, para que escribas sobre ella"
          onClick={() => void hablar(idea)}
        >
          <Icono nombre="comentar" />
          Hablar de esta idea
        </button>
        {idea.estado !== 'hecha' && (
          <>
            <button
              type="button"
              className={
                idea.estado === 'aprobada'
                  ? 'boton sin-fondo chico idp-elegido-bien'
                  : 'boton sin-fondo chico'
              }
              aria-pressed={idea.estado === 'aprobada'}
              onClick={() => void aprobar(idea)}
            >
              <Icono nombre="check" />
              {/* R-123: el botón dice el estado en que quedó, aunque la cabecera de la idea ya no se vea */}
              {idea.estado === 'aprobada' ? 'Aprobada' : 'Aprobar'}
            </button>
            <button
              type="button"
              className={
                idea.estado === 'rechazada'
                  ? 'boton sin-fondo chico idp-elegido-mal'
                  : 'boton sin-fondo chico'
              }
              aria-pressed={idea.estado === 'rechazada'}
              onClick={() => void rechazar(idea)}
            >
              <Icono nombre="x" />
              {idea.estado === 'rechazada' ? 'Rechazada' : 'Rechazar'}
            </button>
          </>
        )}
        {sePuedeMover(idea) && (
          <button
            type="button"
            className="boton sin-fondo chico"
            aria-haspopup="menu"
            onClick={(e) => setMoviendo({ codigo: idea.codigo, en: puntoDelMenu(e) })}
          >
            <Icono nombre="chev" />
            Mover a un proyecto
          </button>
        )}
        {sePuedeBorrar(idea) && (
          <button type="button" className="boton sin-fondo chico" onClick={() => setBorrando(idea.codigo)}>
            <Icono nombre="eliminar" />
            Borrar
          </button>
        )}
      </div>
    </div>
  )

  const enFilas = (cuales: readonly IdeaVista[]) =>
    cuales.flatMap((i) => (i.codigo === abierta ? [fila(i), cuerpo(i)] : [fila(i)]))

  return (
    <>
      <Cabecera
        {...cabecera}
        filtros={
          <Filtros
            filtros={filtros}
            elegido={elegido}
            elegir={(c) => {
              setRecien(null)
              setFiltro(c as FiltroIdeas)
            }}
            etiqueta="Filtrar ideas"
            enLinea
          />
        }
      />
      <div className="idp-cuerpo">
        <div className="idp-col">
          <div className="idp-anotar">
            <div className="idp-escribir">
              <textarea
                ref={campo}
                className="campo idp-campo"
                rows={1}
                placeholder="Una idea, o pega un enlace o una imagen…"
                aria-label="Anotar una idea o un enlace"
                value={escrito}
                onChange={(e) => setEscrito(e.target.value)}
                onKeyDown={alTeclaCampo}
                onPaste={alPegarCampo}
              />
              {pegadas.length > 0 && (
                <ul className="idp-pegadas" aria-label="Imágenes para la idea">
                  {pegadas.map((p, n) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: las pegadas no cambian de orden; solo se sacan.
                    <li key={n} className="idp-pegada">
                      <img
                        src={`data:${p.mime};base64,${p.base64}`}
                        alt={`Imagen ${n + 1}`}
                        {...SE_AGRANDA}
                      />
                      <button
                        type="button"
                        className="boton solo-icono chico idp-sacar"
                        aria-label={`Sacar la imagen ${n + 1}`}
                        title="Sacar la imagen"
                        onClick={() => setPegadas((ps) => ps.filter((_, m) => m !== n))}
                      >
                        <Icono nombre="x" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {inicio && (
              <select
                className="selector idp-destino"
                aria-label="En qué proyecto"
                value={destino ?? ''}
                onChange={(e) => setDestino(e.target.value || null)}
              >
                <option value="">Sin proyecto</option>
                {destinos.map((d) => (
                  <option key={d.ruta} value={d.ruta}>
                    {d.nombre}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              className="boton secundario"
              disabled={!hayQueAnotar || anotando}
              onClick={() => void anotar()}
            >
              Anotar
            </button>
          </div>

          {hecho && (
            <div className="recuadro idp-hecho" role="status">
              <Icono nombre="check" />
              <div className="cuerpo-recuadro">
                <span>{hecho.texto}</span>
              </div>
              <button
                type="button"
                className="boton sin-fondo chico"
                onClick={() => abrirProyecto(hecho.ruta, 'ideas')}
              >
                Ver
              </button>
            </div>
          )}

          {fallo && (
            <div className="recuadro error" role="alert">
              <Icono nombre="error" />
              <div className="cuerpo-recuadro">
                <strong>{fallo.titulo}</strong>
                <span>{fallo.mensaje}</span>
                {fallo.copiado && <span>Lo que escribiste sigue ahí y quedó copiado.</span>}
                <div className="acciones-recuadro">
                  <button type="button" className="boton secundario chico" onClick={() => setFallo(null)}>
                    Entendido
                  </button>
                </div>
              </div>
            </div>
          )}

          {enlaces?.error && (
            <div className="recuadro error" role="alert">
              <Icono nombre="error" />
              <div className="cuerpo-recuadro">
                <strong>Algo pasó con los enlaces</strong>
                <span>{enlaces.error}</span>
              </div>
            </div>
          )}

          {vuelve && (
            <AvisoVuelve
              e={vuelve}
              hoy={hoy}
              volver={async () => {
                await window.iridium.estadoEnlace(vuelve.id, 'por-ver')
                setVuelve(null)
                await leer()
              }}
              dejar={() => setVuelve(null)}
            />
          )}

          {enlaces && enlacesVisibles.length > 0 && (
            <ParaRevisar
              ruta={ruta}
              enlaces={enlaces}
              visibles={enlacesVisibles}
              nombre={nombre}
              yaEstaba={yaEstaba}
              verTodos={elegido === 'todo' ? () => setFiltro('para-revisar') : null}
              quedar={quedar}
              alCambiar={() => void leer()}
              alBorrar={async () => {
                await leer()
                campo.current?.focus()
              }}
              alFallo={(titulo, mensaje) => setFallo({ titulo, mensaje })}
            />
          )}
          {alDia.length > 0 && (
            <section className="bloque" aria-label="Ideas">
              <h2 className="bloque-titulo">
                Ideas <span className="cuenta">{alDia.length}</span>
              </h2>
              <div className="filas con-lineas">{enFilas(alDia)}</div>
            </section>
          )}
          {viejas.length > 0 && (
            <details className="bloque en-pausa" open={elegido === 'rechazadas' && alDia.length === 0}>
              <summary className="bloque-titulo">
                <Icono nombre="chev" />
                Rechazadas hace más de un mes <span className="cuenta">{viejas.length}</span>
              </summary>
              <div className="filas con-lineas">{enFilas(viejas)}</div>
            </details>
          )}
          {elegido === 'para-revisar' && enlacesVisibles.length === 0 && (
            <div className="idp-vacio idp-sin-ver">
              <span>{SIN_NADA['para-revisar']}</span>
              {enlaces && <VerEnEnlaces enlaces={enlaces} nombre={nombre} />}
            </div>
          )}
          {elegido !== 'para-revisar' && visibles.length === 0 && enlacesVisibles.length === 0 && (
            <p className="idp-vacio">
              {ideas.length === 0
                ? 'Todavía no hay ideas. Escribe una arriba o pega un enlace para revisar.'
                : SIN_NADA[elegido]}
            </p>
          )}
        </div>
      </div>

      {menu && ideaDelMenu && (
        <MenuContextual en={menu.en} etiqueta={`Idea ${ideaDelMenu.titulo}`} cerrar={() => setMenu(null)}>
          <>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenu(null)
                void hablar(ideaDelMenu)
              }}
            >
              <Icono nombre="comentar" />
              Hablar de esta idea
            </button>
            {ideaDelMenu.estado !== 'hecha' && (
              <>
                <button
                  type="button"
                  role="menuitemcheckbox"
                  aria-checked={ideaDelMenu.estado === 'aprobada'}
                  onClick={() => {
                    setMenu(null)
                    void aprobar(ideaDelMenu)
                  }}
                >
                  <Icono nombre="check" />
                  {ideaDelMenu.estado === 'aprobada' ? 'Quitar la aprobación' : 'Aprobar'}
                </button>
                <button
                  type="button"
                  role="menuitemcheckbox"
                  aria-checked={ideaDelMenu.estado === 'rechazada'}
                  onClick={() => {
                    setMenu(null)
                    void rechazar(ideaDelMenu)
                  }}
                >
                  <Icono nombre="x" />
                  {ideaDelMenu.estado === 'rechazada' ? 'Quitar el rechazo' : 'Rechazar'}
                </button>
              </>
            )}
            {moverDelMenu}
            {sePuedeBorrar(ideaDelMenu) && borrarDelMenu}
          </>
        </MenuContextual>
      )}
      {moviendo && ideaMoviendo && (
        <MenuContextual en={moviendo.en} etiqueta="Mover a un proyecto" cerrar={() => setMoviendo(null)}>
          {destinos.length === 0 ? (
            <p className="titulo-menu">Ningún proyecto sigue el framework</p>
          ) : (
            destinos.map((d) => (
              <button
                key={d.ruta}
                type="button"
                role="menuitem"
                onClick={() => void mover(ideaMoviendo, d.ruta)}
              >
                {d.nombre}
              </button>
            ))
          )}
        </MenuContextual>
      )}
      {ideaBorrando && (
        <CuadroBorrar
          idea={ideaBorrando}
          borrar={() => void borrar(ideaBorrando)}
          cancelar={() => setBorrando(null)}
        />
      )}
    </>
  )
}

/** «¿Borrar esta idea?» en el cuadro del centro (PZ-8): el foco empieza en No, así Enter no borra; Esc es No. */
function CuadroBorrar({
  idea,
  borrar,
  cancelar,
}: {
  idea: IdeaVista
  borrar: () => void
  cancelar: () => void
}) {
  const no = useRef<HTMLButtonElement>(null)
  useEffect(() => no.current?.focus(), [])
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: el velo solo cierra con un clic afuera del cuadro.
    // biome-ignore lint/a11y/useKeyWithClickEvents: Esc lo atiende el cuadro.
    <div className="velo" onClick={(e) => e.target === e.currentTarget && cancelar()}>
      <div
        className="cuadro"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="borrar-idea-t"
        onKeyDown={(e) => {
          if (e.key !== 'Escape') return
          e.stopPropagation()
          cancelar()
        }}
      >
        <h2 id="borrar-idea-t">¿Borrar esta idea?</h2>
        <p>«{idea.titulo}», con su nota y sus imágenes. No se puede deshacer.</p>
        <div className="pie">
          <button ref={no} type="button" className="boton sin-fondo" onClick={cancelar}>
            No
          </button>
          <button type="button" className="boton peligroso" onClick={borrar}>
            Sí, borrar
          </button>
        </div>
      </div>
    </div>
  )
}
