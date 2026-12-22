// Ideas de un proyecto (frente Ideas, D-128 a D-130; `modulos/ideas/ux.md` › W-10; la maqueta
// `docs/diseno/pantallas/ideas-proyecto-c.html`): las ideas y los enlaces para revisar, que son `T-n` de `trabajo.md`
// con `Idea:`. Arriba se anota; cada idea se abre en su lugar (la Fila que se abre, PZ-13) y se aprueba o se rechaza.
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
import { diaCorto } from '../../../compartido/fechas'
import {
  bloquesDeIdea,
  citaHablar,
  citaRevisar,
  contarPorFiltro,
  type EstadoDesdeIdeas,
  edicionDeEnlace,
  entraEnFiltro,
  escritoDeIdea,
  evaluacionDe,
  FILTROS_IDEAS,
  type FiltroIdeas,
  type IdeasDeProyecto,
  type IdeaVista,
  LINEA_DE_LA_IA,
  marcaDePedido,
  partesDeEnlace,
  recomendacionDe,
  sinRecomendacion,
  tituloDeEnlace,
} from '../../../compartido/ideas'
import type { ListaProyectos, TarjetaProyecto } from '../../../compartido/puente'
import { tarjetaDe, usarEstado } from '../../estado'
import { Cabecera, Filtros } from '../../ui/Cabecera'
import { guardarLuego, noGuardar } from '../../ui/guardarLuego'
import { base64De, imagenesDelPegado } from '../../ui/hoja'
import { Icono } from '../../ui/Icono'
import { MenuContextual, type Punto, puntoDelMenu } from '../../ui/MenuContextual'
import { useDocsCambian } from './enlaces'
import { NotaDeIdea } from './NotaDeIdea'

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
  'para-revisar': 'No hay enlaces para revisar.',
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

/** El sitio de una dirección, sin `www.`; null si no se entiende. */
function sitioDe(url: string): string | null {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return null
  }
}

/** La primera línea de un texto en Markdown, para el detalle de un enlace: la que escribió quien lo anotó (R-168). */
function primeraLinea(texto: string): string {
  const lineas = texto
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  return lineas.find((l) => !LINEA_DE_LA_IA.test(l)) ?? lineas[0] ?? ''
}

/** Los enlaces cuya vista previa ya se pidió en esta sesión (R-168): uno anotado antes de T-215 la trae una sola vez. */
const vistasPedidas = new Set<string>()

/** Lo que recomienda la IA en una idea evaluada (D-383), en el renglón: la estrella de una opción recomendada. */
function SenalRecomendada({ idea }: { idea: IdeaVista }) {
  const r = recomendacionDe(idea)
  if (!r) return null
  const si = r.que === 'aprobar'
  return (
    <span className="senal recomendada" title={`La IA recomienda ${r.que}: ${r.porque}`}>
      <Icono nombre="estrella" />
      {idea.de === 'enlace' ? (si ? 'Conviene revisarlo' : 'Conviene dejarlo') : `Conviene ${r.que}`}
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
        {r && <span>{r.porque.charAt(0).toUpperCase() + r.porque.slice(1)}</span>}
        {evaluacion && <span className="idp-evaluacion">{evaluacion}</span>}
      </div>
    </div>
  )
}

function Senal({ idea }: { idea: IdeaVista }) {
  if (idea.de === 'enlace') return idea.estado === 'hecha' ? <span className="senal">Revisado</span> : null
  if (idea.estado === 'aprobada') return <span className="senal verde">Aprobada</span>
  if (idea.estado === 'rechazada') return <span className="senal rojo">Rechazada</span>
  if (idea.estado === 'hecha') return <span className="senal">Hecha</span>
  return null
}

function IconoIdea({ idea }: { idea: IdeaVista }) {
  // Un enlace con vista previa (T-215) lleva la imagen del sitio en lugar del ícono.
  if (idea.de === 'enlace' && idea.vista?.imagen)
    return <img className="idp-miniatura" src={idea.vista.imagen} alt="" draggable={false} />
  if (idea.de === 'enlace')
    return (
      <span className="icono-fila">
        <Icono nombre="abrir" />
      </span>
    )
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
  /** La idea o el enlace que pide confirmar Borrar (ID-8). */
  const [borrando, setBorrando] = useState<string | null>(null)
  const [menu, setMenu] = useState<{ codigo: string; en: Punto } | null>(null)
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

  // Un enlace anotado antes de la vista previa (T-215) no la tenía: se pide la primera vez que se ve, en segundo plano,
  // y queda guardada con el enlace (R-168). Si el sitio no la da, no se vuelve a pedir hasta reabrir Iridium.
  useEffect(() => {
    if (datos?.tipo !== 'ok') return
    for (const i of datos.ideas) {
      if (i.de !== 'enlace' || !i.enlace || i.vista) continue
      const clave = `${ruta}|${i.codigo}`
      if (vistasPedidas.has(clave)) continue
      vistasPedidas.add(clave)
      void window.iridium.vistaDeEnlaceAnotado(ruta, i.codigo).then(
        (v) => v.tipo === 'ok' && void leer(),
        () => undefined,
      )
    }
  }, [datos, ruta, leer])

  const ideas = datos?.tipo === 'ok' ? datos.ideas : []
  const ideaAbierta = ideas.find((i) => i.codigo === abierta) ?? null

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

  // Un enlace abierto para editar (T-219): la primera línea es el título y el resto, lo que se escribió sobre él.
  const guardarEnlace = useCallback(
    async (idea: IdeaVista, t: string) => {
      if (t === guardado.current) return true
      const { titulo, descripcion } = edicionDeEnlace(idea, t)
      const r = await window.iridium.editarEnlace(ruta, idea.codigo, titulo, descripcion)
      if (r.tipo === 'ok') {
        guardado.current = t
        setFallo(null)
        return true
      }
      const copiado = await navigator.clipboard.writeText(t).then(
        () => true,
        () => false,
      )
      setFallo({ titulo: 'No se pudo guardar el enlace', mensaje: r.mensaje, copiado })
      return false
    },
    [ruta],
  )

  /** Cierra la idea abierta guardando ya lo que esperaba; con la primera línea vacía, no se cierra. */
  const cerrar = useCallback(async () => {
    if (abierta && texto !== null && ideaAbierta?.de === 'enlace') {
      noGuardar(claveGuardar(ruta, abierta))
      if (!(await guardarEnlace(ideaAbierta, texto))) return false
      void leer()
    }
    if (abierta && texto !== null && ideaAbierta?.de === 'usuario') {
      noGuardar(claveGuardar(ruta, abierta))
      if (!texto.split(/\r?\n/)[0]?.trim()) {
        setFallo({ titulo: 'La idea necesita un título', mensaje: 'Escríbelo en la primera línea.' })
        return false
      }
      if (!(await guardar(abierta, texto))) return false
    }
    setAbierta(null)
    setTexto(null)
    setLeida(null)
    setBorrando(null)
    guardado.current = null
    return true
  }, [ruta, abierta, texto, ideaAbierta, guardar, guardarEnlace, leer])

  // Un clic fuera del enlace que se edita lo guarda y lo cierra (R-181), como Enter. Su renglón, su cuerpo y los menús
  // o cuadros que se abren desde él no cuentan como fuera.
  const cerrarRef = useRef(cerrar)
  cerrarRef.current = cerrar
  const enlaceAbierto = ideaAbierta?.de === 'enlace' ? ideaAbierta.codigo : null
  useEffect(() => {
    if (!enlaceAbierto) return
    const alClic = (e: globalThis.MouseEvent) => {
      const el = e.target instanceof Element ? e.target : null
      if (!el?.isConnected) return
      const propio = el.closest(`[data-codigo="${enlaceAbierto}"], [data-cuerpo="${enlaceAbierto}"]`)
      if (propio || el.closest('.menu, .velo, [role="menu"], [role="dialog"]')) return
      void cerrarRef.current()
    }
    document.addEventListener('mousedown', alClic)
    return () => document.removeEventListener('mousedown', alClic)
  }, [enlaceAbierto])

  const abrir = async (idea: IdeaVista) => {
    if (idea.de === 'enlace') {
      if (idea.enlace) window.open(idea.enlace)
      return
    }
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

  // Editar un enlace (T-219): se despliega su renglón con el título y lo que se escribió; un clic sigue abriéndolo.
  const editar = async (idea: IdeaVista) => {
    if (abierta === idea.codigo) return
    if (!(await cerrar())) return
    const t = [tituloDeEnlace(idea), partesDeEnlace(idea.texto).escrito].filter(Boolean).join('\n')
    guardado.current = t
    setLeida(null)
    setTexto(t)
    setAbierta(idea.codigo)
  }

  const escribir = (t: string) => {
    setTexto(t)
    const codigo = abierta
    if (ideaAbierta?.de === 'enlace') {
      const idea = ideaAbierta
      guardarLuego(claveGuardar(ruta, idea.codigo), () => void guardarEnlace(idea, t))
      return
    }
    if (!codigo || !t.split(/\r?\n/)[0]?.trim()) return
    guardarLuego(claveGuardar(ruta, codigo), () => void guardar(codigo, t))
  }

  // Borrar (ID-8): solo las del usuario y los enlaces, después de confirmar. Lo que esperaba guardarse ya no se guarda.
  const borrar = async (i: IdeaVista) => {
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
  }
  // El mismo botón otra vez la vuelve a sin evaluar (ID-3).
  const aprobar = (i: IdeaVista) => cambiarEstado(i, i.estado === 'aprobada' ? 'nueva' : 'pendiente')
  const rechazar = (i: IdeaVista) => cambiarEstado(i, i.estado === 'rechazada' ? 'nueva' : 'descartado')
  const revisado = (i: IdeaVista) => cambiarEstado(i, i.estado === 'hecha' ? 'nueva' : 'hecho')

  // Revisar con la IA (ID-9, Q-182): el pedido queda citado arriba del campo de la conversación de al lado; sale con
  // lo que escriba el usuario, o solo.
  const revisarConIa = (i: IdeaVista) => {
    if (i.enlace) citar(ruta, citaRevisar(i, nombre))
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
    // Un enlace para revisar trae su vista previa (T-215) después de anotarlo: llega sola a su renglón, o no llega.
    vistasPedidas.add(`${en}|${r.codigo}`)
    void window.iridium.vistaDeEnlaceAnotado(en, r.codigo).then(
      (v) => v.tipo === 'ok' && en === ruta && void leer(),
      () => undefined,
    )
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

  const cuentas = contarPorFiltro(ideas)
  // «Pedidos» (D-374) aparece solo cuando hay alguno: en la mayoría de los proyectos no llega ninguno. Si se va el
  // último (movido, hecho), se vuelve a Todo.
  const elegido: FiltroIdeas = filtro === 'pedidos' && cuentas.pedidos === 0 ? 'todo' : filtro
  const filtros = FILTROS_IDEAS.filter((f) => f !== 'pedidos' || cuentas.pedidos > 0).map((f) => ({
    clave: f,
    nombre: NOMBRES[f],
    n: cuentas[f],
  }))
  const visibles = ideas.filter((i) => entraEnFiltro(i, elegido))
  const grupos = [
    { titulo: 'Enlaces', ideas: visibles.filter((i) => i.de === 'enlace') },
    { titulo: 'Ideas', ideas: visibles.filter((i) => i.de !== 'enlace') },
  ].filter((g) => g.ideas.length > 0)
  const hoy = new Date()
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
  // pasar el mouse. Una idea queda citada como Hablar de esta idea; un enlace, con el pedido de revisarlo. Sale con el
  // próximo mensaje.
  const enviar = (idea: IdeaVista) => (
    <button
      type="button"
      className="boton solo-icono chico"
      aria-label="Enviar a la conversación"
      title="La cita en la conversación de al lado: va con tu próximo mensaje"
      onClick={() => (idea.de === 'enlace' ? revisarConIa(idea) : void hablar(idea))}
    >
      <Icono nombre="compartir" />
    </button>
  )

  const fila = (idea: IdeaVista) => {
    const enlace = idea.de === 'enlace'
    const sitio = idea.enlace ? sitioDe(idea.enlace) : null
    // Con vista previa (T-215), el título del sitio y su descripción, si no se escribió una.
    const vista = enlace ? idea.vista : undefined
    const detalle = enlace
      ? [sitio ?? idea.enlace, primeraLinea(idea.texto) || vista?.descripcion].filter(Boolean).join(' · ')
      : idea.de === 'pedido'
        ? marcaDePedido(idea)
        : ''
    const clases = [
      'fila',
      'idp-item',
      detalle ? 'con-detalle' : '',
      vista?.imagen ? 'con-miniatura' : '',
      idea.codigo === abierta ? 'abierta' : '',
      !enlace && idea.estado === 'aprobada' ? 'idp-aprobada' : '',
      !enlace && idea.estado === 'rechazada' ? 'idp-rechazada' : '',
    ]
      .filter(Boolean)
      .join(' ')
    const meta = (
      <span className="meta idp-meta">
        <SenalRecomendada idea={idea} />
        <Senal idea={idea} />
        {idea.fecha && diaCorto(idea.fecha, hoy)}
      </span>
    )
    return (
      <div key={idea.codigo} className={clases} data-codigo={idea.codigo}>
        <button
          type="button"
          className="idp-abrir"
          aria-expanded={enlace ? undefined : idea.codigo === abierta}
          title={enlace ? (idea.enlace ?? undefined) : idea.titulo}
          onClick={() => void abrir(idea)}
          onContextMenu={(e) => alMenu(e, idea)}
        >
          <IconoIdea idea={idea} />
          <span className="principal-fila">
            <span className="titulo-fila">{enlace ? tituloDeEnlace(idea) : idea.titulo}</span>
            {detalle && <span className="detalle">{detalle}</span>}
          </span>
          {!enlace && meta}
        </button>
        {!enlace && <span className="acciones">{enviar(idea)}</span>}
        {enlace && (
          <>
            <span className="acciones">
              {enviar(idea)}
              <button
                type="button"
                className="boton solo-icono chico"
                aria-label={idea.estado === 'hecha' ? 'Volver a para revisar' : 'Marcar como revisado'}
                aria-pressed={idea.estado === 'hecha'}
                title={idea.estado === 'hecha' ? 'Volver a para revisar' : 'Marcar como revisado'}
                onClick={() => void revisado(idea)}
              >
                <Icono nombre="check" />
              </button>
            </span>
            {meta}
          </>
        )}
      </div>
    )
  }

  // Enter guarda y cierra, como en la nota de una idea (T-83); Ctrl+Enter o Shift+Enter bajan de renglón.
  const alTeclaEnlace = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
    if (e.shiftKey) return
    e.preventDefault()
    if (!e.ctrlKey) {
      void cerrar()
      return
    }
    const c = e.currentTarget
    c.setRangeText('\n', c.selectionStart, c.selectionEnd, 'end')
    escribir(c.value)
  }

  const cuerpoEnlace = (idea: IdeaVista) => (
    <div className="cuerpo-fila" key={`${idea.codigo}-cuerpo`} data-cuerpo={idea.codigo}>
      <textarea
        className="texto-doc idp-nota idp-nota-enlace"
        aria-label={`Enlace ${tituloDeEnlace(idea)}: la primera línea es el título`}
        placeholder={'El título\nY lo que quieras anotar sobre el enlace'}
        spellCheck={false}
        // biome-ignore lint/a11y/noAutofocus: Editar abre el renglón para escribir en él.
        autoFocus
        value={texto ?? ''}
        onChange={(e) => escribir(e.target.value)}
        onKeyDown={alTeclaEnlace}
      />
      <div className="pie-fila">
        <button
          type="button"
          className="boton sin-fondo chico"
          onClick={() => idea.enlace && window.open(idea.enlace)}
        >
          <Icono nombre="abrir" />
          Abrir en el navegador
        </button>
        {idea.estado !== 'hecha' && (
          <button
            type="button"
            className="boton sin-fondo chico"
            title="La cita en la conversación de al lado, para que escribas sobre ella"
            onClick={() => revisarConIa(idea)}
          >
            <Icono nombre="comentar" />
            Revisar con la IA
          </button>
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
        <button type="button" className="boton sin-fondo chico" onClick={() => setBorrando(idea.codigo)}>
          <Icono nombre="eliminar" />
          Borrar
        </button>
      </div>
    </div>
  )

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
          {sinRecomendacion(idea.texto) || 'Sin más texto que el título.'}
        </div>
      )}
      <DichoDeLaIa idea={idea} />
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

  return (
    <>
      <Cabecera
        {...cabecera}
        filtros={
          <Filtros
            filtros={filtros}
            elegido={elegido}
            elegir={(c) => setFiltro(c as FiltroIdeas)}
            etiqueta="Filtrar ideas"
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
                      <img src={`data:${p.mime};base64,${p.base64}`} alt={`Imagen ${n + 1}`} />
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

          {ideas.length === 0 ? (
            <p className="idp-vacio">
              Todavía no hay ideas. Escribe una arriba o pega un enlace para revisar.
            </p>
          ) : grupos.length === 0 ? (
            <p className="idp-vacio">{SIN_NADA[elegido]}</p>
          ) : (
            grupos.map((g) => (
              <section key={g.titulo} className="bloque" aria-label={g.titulo}>
                <h2 className="bloque-titulo">
                  {g.titulo} <span className="cuenta">{g.ideas.length}</span>
                </h2>
                <div className="filas con-lineas">
                  {g.ideas.flatMap((i) =>
                    i.codigo !== abierta
                      ? [fila(i)]
                      : [fila(i), i.de === 'enlace' ? cuerpoEnlace(i) : cuerpo(i)],
                  )}
                </div>
              </section>
            ))
          )}
        </div>
      </div>

      {menu && ideaDelMenu && (
        <MenuContextual en={menu.en} etiqueta={`Idea ${ideaDelMenu.titulo}`} cerrar={() => setMenu(null)}>
          {ideaDelMenu.de === 'enlace' ? (
            <>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenu(null)
                  if (ideaDelMenu.enlace) window.open(ideaDelMenu.enlace)
                }}
              >
                <Icono nombre="abrir" />
                Abrir en el navegador
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenu(null)
                  void editar(ideaDelMenu)
                }}
              >
                <Icono nombre="ficha" />
                Editar
              </button>
              {ideaDelMenu.estado !== 'hecha' && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenu(null)
                    revisarConIa(ideaDelMenu)
                  }}
                >
                  <Icono nombre="comentar" />
                  Revisar con la IA
                </button>
              )}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenu(null)
                  void revisado(ideaDelMenu)
                }}
              >
                <Icono nombre="check" />
                {ideaDelMenu.estado === 'hecha' ? 'Volver a para revisar' : 'Marcar como revisado'}
              </button>
              {moverDelMenu}
              {borrarDelMenu}
            </>
          ) : (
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
          )}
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
  const enlace = idea.de === 'enlace'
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
        <h2 id="borrar-idea-t">{enlace ? '¿Borrar este enlace?' : '¿Borrar esta idea?'}</h2>
        <p>
          «{idea.titulo}»{enlace ? '' : ', con su nota y sus imágenes'}. No se puede deshacer.
        </p>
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
