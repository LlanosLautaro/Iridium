// La conversación de un proyecto (maqueta `movil-chat`, T-267): la misma de la PC, en vivo. Arriba, el proyecto y cómo
// está (trabajando desde hace cuánto, o cuándo terminó y cuánto lleva); el hilo con tus mensajes a la derecha y lo de
// la IA; sus pasos, a la vista mientras trabaja y en la línea «Proceso» al terminar, como en la PC (T-350); abajo, el cuadro con la cámara y la galería. Trabajando: Detener, y lo que escribas
// queda en cola hasta que termine. Terminó: Continuar con el cuadro vacío, Enviar con algo. Sin la PC no se escribe.
// Conversación nueva (T-320) deja el hilo en blanco, como Nueva en la PC: empieza recién con lo que mandes. Arriba del
// cuadro, el modelo y el uso (`ControlesChat.tsx`). La de un frente en paralelo es esta misma pantalla, sin Nueva ni
// reloj; la del chat general (`fila.general`, maqueta `movil-general`), sin Continuar: no hay un próximo paso que seguir.
import {
  type ConversacionCelular,
  type EntradaCelular,
  MAXIMO_FOTOS,
  type ProyectoCelular,
} from '@iridium/src/compartido/celular'
import {
  clavesDe,
  conLoDeAntes,
  type PiezaCelular,
  piezasDeLaIa,
} from '@iridium/src/compartido/proceso-celular'
import type { AjusteIa } from '@iridium/src/compartido/puente'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import {
  type MouseEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { flushSync } from 'react-dom'
import { horaDe } from '../celular'
import { useEscrito } from '../escrito'
import type { FotoLista } from '../fotos'
import { type HojaChat, HojaModelo, HojaUso, LineaIa } from './ControlesChat'
import { Miniaturas, Selectores, useFotos } from './Fotos'
import { SinPc } from './SinPc'

/** «42 mil tokens», «900 tokens». */
export function textoTokens(n: number): string {
  return n >= 1000 ? `${Math.round(n / 1000)} mil tokens` : `${n} tokens`
}

/** La línea de debajo del nombre: trabajando desde cuándo, o cuándo terminó. */
export function lineaDeEstado(c: ConversacionCelular, ahora = Date.now()): string {
  if (c.estado === 'trabajando') {
    if (c.desde === null) return 'Trabajando'
    const min = Math.max(0, Math.floor((ahora - c.desde) / 60_000))
    return min < 1 ? 'Trabajando · recién' : `Trabajando · ${min} min`
  }
  if (c.fondo) return 'Espera lo que dejó corriendo'
  if (c.estado === 'nada') return 'Todavía sin conversación'
  const cuando = c.modificada !== null ? ` a las ${horaDe(c.modificada, ahora)}` : ''
  const base = c.estado === 'error' ? `Se cortó${cuando}` : `Terminó${cuando}`
  return c.tokens ? `${base} · ${textoTokens(c.tokens)}` : base
}

/** Cuántos pasos o encargos se nombran en el chat, uno por renglón; los demás, contados. */
const TOPE_TAMBIEN = 3

/** Lo que trabaja en el proyecto además de esta conversación (T-351), un renglón por cosa: con varias, ninguna se tapa. */
export function lineasTambien(t: NonNullable<ConversacionCelular['tambien']>): string[] {
  const nombrados = t.avances.length > TOPE_TAMBIEN + 1 ? TOPE_TAMBIEN : t.avances.length
  const demas = t.avances.length - nombrados
  return [
    ...t.avances.slice(0, nombrados).map((a) => `Avanza solo: ${a}`),
    ...(demas > 0 ? [`Y ${demas} más avanzan solos`] : []),
    ...(t.tuyas > 0 ? [t.tuyas === 1 ? '1 IA en otro frente' : `${t.tuyas} IA en otros frentes`] : []),
  ]
}

/** Las entradas en bloques: cada mensaje tuyo solo y lo de la IA (texto y pasos) junto, como en la PC. */
export function enBloques(entradas: EntradaCelular[]): EntradaCelular[][] {
  const bloques: EntradaCelular[][] = []
  for (const e of entradas) {
    const ultimo = bloques.at(-1)
    const deLaIa = e.tipo !== 'yo'
    if (deLaIa && ultimo && ultimo[0]?.tipo !== 'yo') ultimo.push(e)
    else bloques.push([e])
  }
  return bloques
}

/** Lo que dice el chat general sin nada escrito, como en la PC. */
const PARA_QUE_GENERAL =
  'Cuéntame una idea que todavía no sabes dónde va, pídeme que cree un proyecto o pregúntame por varios a la vez.'

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

/** Los enlaces de la IA se abren en el navegador del celular: la app nunca navega. */
function abrirEnlace(e: MouseEvent) {
  const a = (e.target as Element).closest('a')
  if (!a) return
  e.preventDefault()
  const adonde = a.getAttribute('href') ?? '' // tal cual: `a.href` volvería `http://localhost/#` un `#`
  if (/^https?:/i.test(adonde)) window.open(adonde, '_blank', 'noopener')
}

/** Las imágenes y las maquetas que nombra la IA (T-322): cómo se piden a la PC y qué pasa al tocar una. */
export interface ImagenesDelChat {
  /** En chico; null si la PC no la tiene. Falla sin la PC. */
  traer: (ruta: string, version: string) => Promise<string | null>
  abrir: (ruta: string, version: string) => void
  hayPc: boolean
}

/**
 * El texto de la IA con lo que nombra a la vista (T-322). La PC deja el lugar de cada imagen en su HTML (`data-ver`) y
 * acá se pide al verse; si no está, el lugar se va y queda su ruta en el texto.
 */
function TextoIa({
  id,
  html,
  imagenes,
}: {
  id: string
  html: string
  imagenes: ImagenesDelChat | undefined
}) {
  const yo = useRef<HTMLDivElement>(null)
  const im = useRef(imagenes)
  im.current = imagenes
  const hayPc = imagenes?.hayPc ?? false
  // biome-ignore lint/correctness/useExhaustiveDependencies: con otro texto, los lugares son otros.
  useEffect(() => {
    if (!hayPc || !yo.current) return
    let vale = true
    const poner = async (lugar: HTMLElement) => {
      const { ver = '', v = '' } = lugar.dataset
      const src = await im.current?.traer(ver, v).catch(() => undefined)
      if (!vale || src === undefined) return
      const img = document.createElement('img')
      // Una dañada o vacía llega igual desde la PC: se sabe al abrirla.
      const seVe =
        src !== null &&
        (await new Promise<boolean>((listo) => {
          img.onload = () => listo(true)
          img.onerror = () => listo(false)
          img.src = src
        }))
      if (!vale) return
      if (!seVe) {
        // «Imagen: …», si el mensaje la puso como imagen; si solo la nombra, no queda nada.
        lugar.removeAttribute('data-ver')
        return
      }
      img.alt = `Ver ${ver.split(/[\\/]/).pop() ?? ver}`
      img.tabIndex = 0
      img.setAttribute('role', 'button')
      lugar.replaceChildren(img)
    }
    const mira = new IntersectionObserver(
      (vistos) => {
        for (const x of vistos)
          if (x.isIntersecting) {
            mira.unobserve(x.target)
            void poner(x.target as HTMLElement)
          }
      },
      { rootMargin: '200px' },
    )
    for (const l of yo.current.querySelectorAll<HTMLElement>('[data-ver]'))
      if (!l.querySelector('img')) mira.observe(l)
    return () => {
      vale = false
      mira.disconnect()
    }
  }, [html, hayPc])
  const abrir = (t: EventTarget): boolean => {
    const lugar = t instanceof HTMLImageElement ? t.closest<HTMLElement>('[data-ver]') : null
    if (!lugar || !im.current) return false
    im.current.abrir(lugar.dataset.ver ?? '', lugar.dataset.v ?? '')
    return true
  }
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: los toques son de sus enlaces y sus imágenes.
    <div
      ref={yo}
      data-e={id}
      className={hayPc ? 'texto-doc conversacion' : 'texto-doc conversacion sin-pc'}
      onClick={(e) => {
        if (!abrir(e.target)) abrirEnlace(e)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && abrir(e.target)) e.preventDefault()
      }}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: lo arma markdown-it en la PC, sin HTML crudo.
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

function DeLaIa({
  e,
  enVivo,
  alAbrirPregunta,
  imagenes,
}: {
  e: EntradaCelular
  enVivo: boolean
  alAbrirPregunta: ((codigo: string) => void) | undefined
  imagenes: ImagenesDelChat | undefined
}) {
  switch (e.tipo) {
    case 'ia':
      return e.html ? (
        <TextoIa id={e.id} html={e.html} imagenes={imagenes} />
      ) : (
        <p className="texto-ia" data-e={e.id}>
          {e.texto}
        </p>
      )
    case 'paso':
      return (
        <span className={e.vivo && enVivo ? 'paso vivo' : 'paso'} data-e={e.id}>
          <span className="que-paso">{e.accion}</span>
          {e.objeto && <code>{e.objeto}</code>}
        </span>
      )
    case 'aviso':
      return (
        <p className={e.error ? 'aviso-conv error' : 'aviso-conv'} data-e={e.id}>
          {e.texto}
        </p>
      )
    case 'preguntas':
      return (
        <ul className="dejo" data-e={e.id}>
          {e.preguntas.map((q) => (
            <li key={q.codigo}>
              {alAbrirPregunta ? (
                <button type="button" className="dejo-q" onClick={() => alAbrirPregunta(q.codigo)}>
                  <span>
                    Te dejó <b>{q.codigo}</b> — {q.pregunta}
                  </span>
                  <Icono nombre="chev" />
                </button>
              ) : (
                <>
                  Te dejó <b>{q.codigo}</b> — {q.pregunta}
                </>
              )}
            </li>
          ))}
        </ul>
      )
    default:
      return null
  }
}

/** Dónde está quien lee el hilo (T-350): abajo de todo, siguiendo lo nuevo, o más arriba. */
export interface LecturaDelHilo {
  abajo: RefObject<boolean>
  /** Algo cambió de alto al tocarlo: se mira de nuevo. */
  medir: () => void
}

/**
 * Lo que la IA hizo hasta su respuesta (T-350, como «Proceso» en la PC): a la vista mientras trabaja y, con la respuesta
 * debajo, en una línea que se abre al tocarla. Si al terminar lo estabas leyendo, queda abierto y con la línea al pie:
 * plegarlo, o ponerla arriba, te movería la pantalla.
 */
function Proceso({
  pieza,
  lectura,
  children,
}: {
  pieza: Extract<PiezaCelular, { tipo: 'proceso' }>
  lectura: LecturaDelHilo | undefined
  children: ReactNode
}) {
  const { plegable } = pieza
  const yo = useRef<HTMLDivElement>(null)
  /** `suelto`: todavía no se pliega, o recién se puede y falta decidir (antes de que se vea). */
  const [modo, setModo] = useState<'suelto' | 'plegado' | 'abierto' | 'leyendo'>(
    plegable ? 'plegado' : 'suelto',
  )
  useLayoutEffect(() => {
    if (!plegable) return setModo('suelto')
    if (modo !== 'suelto') return
    const hilo = yo.current?.closest('.hilo')
    const aLaVista =
      !!hilo && !!yo.current && yo.current.getBoundingClientRect().top < hilo.getBoundingClientRect().bottom
    setModo(lectura && !lectura.abajo.current && aLaVista ? 'leyendo' : 'plegado')
  }, [plegable, modo, lectura])
  const abierto = modo !== 'plegado'
  const tocar = () => {
    const antes = yo.current?.querySelector('.proceso-cab')?.getBoundingClientRect().top
    flushSync(() => setModo(abierto ? 'plegado' : 'abierto'))
    // La línea queda bajo el dedo, también si estaba al pie.
    const ahora = yo.current?.querySelector('.proceso-cab')?.getBoundingClientRect().top
    const hilo = yo.current?.closest('.hilo')
    if (hilo && antes !== undefined && ahora !== undefined) hilo.scrollTop += ahora - antes
    requestAnimationFrame(() => lectura?.medir())
  }
  const linea = plegable && (
    <button type="button" className="proceso-cab" aria-expanded={abierto} onClick={tocar}>
      <Icono nombre="chev" />
      Proceso
      <span className="proceso-n">{pieza.resumen}</span>
    </button>
  )
  return (
    <div ref={yo} className="proceso-cel" data-abierto={(plegable && abierto) || undefined}>
      {modo !== 'leyendo' && linea}
      {(!plegable || abierto) && children}
      {modo === 'leyendo' && linea}
    </div>
  )
}

/** El hilo: tus mensajes a la derecha y lo de la IA, con quién es, su texto y sus pasos. Lo usa también la leída. */
export function Entradas({
  entradas,
  quien,
  enVivo,
  trabaja = false,
  alAbrirPregunta,
  imagenes,
  lectura,
}: {
  entradas: EntradaCelular[]
  quien: string
  enVivo: boolean
  /** La IA trabaja, aunque ahora no se vea la PC: lo último todavía no se pliega. */
  trabaja?: boolean
  /** Tocar una pregunta que dejó la IA la abre; sin esto (una conversación anterior), solo se lee. */
  alAbrirPregunta?: (codigo: string) => void
  imagenes?: ImagenesDelChat
  lectura?: LecturaDelHilo
}) {
  const deBloques = useRef(new Map<string, string>())
  const deProcesos = useRef(new Map<string, string>())
  const bloques = enBloques(entradas)
  const claves = clavesDe(bloques, deBloques.current)
  const una = (e: EntradaCelular) => (
    <DeLaIa key={e.id} e={e} enVivo={enVivo} alAbrirPregunta={alAbrirPregunta} imagenes={imagenes} />
  )
  return (
    <>
      {bloques.map((b, i) => {
        const primera = b[0]
        if (!primera) return null
        if (primera.tipo === 'yo')
          return (
            <div key={claves[i]} className="mensaje-yo" data-e={primera.id}>
              {primera.fotos + primera.archivos > 0 && (
                <span className="adjuntos-yo">
                  <Icono nombre={primera.fotos ? 'imagen' : 'clip'} />
                  {[
                    primera.fotos ? plural(primera.fotos, 'foto', 'fotos') : '',
                    primera.archivos ? plural(primera.archivos, 'archivo', 'archivos') : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              )}
              {primera.texto && <p>{primera.texto}</p>}
            </div>
          )
        const antes = bloques[i - 1]?.[0]
        const piezas = piezasDeLaIa(
          b,
          trabaja && i === bloques.length - 1,
          antes?.tipo === 'yo' ? antes.cuando : null,
        )
        const procesos = piezas.filter((p) => p.tipo === 'proceso')
        const deCada = clavesDe(
          procesos.map((p) => p.pasos),
          deProcesos.current,
        )
        return (
          <div key={claves[i]} className="mensaje-ia">
            <div className="quien">{quien}</div>
            {piezas.map((p) =>
              p.tipo === 'suelta' ? (
                una(p.entrada)
              ) : (
                <Proceso key={`proceso-${deCada[procesos.indexOf(p)]}`} pieza={p} lectura={lectura}>
                  {p.pasos.map(una)}
                </Proceso>
              ),
            )}
          </div>
        )
      })}
    </>
  )
}

export function Conversacion({
  fila,
  frente = null,
  hoja,
  alAbrirHoja,
  alCerrarHoja,
  alAjustar,
  ajustePuesto,
  datos,
  sinPc,
  cargando,
  enviando,
  error,
  alOlvidarError,
  alVolver,
  alReintentar,
  alEnviar,
  alDetener,
  alSacar,
  alMandarCola,
  alAnteriores,
  alAbrirPregunta,
  imagenes,
}: {
  fila: ProyectoCelular
  /** El frente en paralelo del que es la conversación (T-320); null, la del proyecto. */
  frente?: { clave: string; nombre: string } | null
  /** La hoja abierta sobre el chat: es una capa de la app, así Atrás la cierra. */
  hoja: HojaChat | null
  alAbrirHoja: (h: HojaChat) => void
  alCerrarHoja: () => void
  /** El modelo y el esfuerzo de esta conversación, desde el próximo mensaje. */
  alAjustar: (a: AjusteIa) => void
  /** El recién elegido, mientras la PC lo pone (T-324). */
  ajustePuesto: AjusteIa | null
  /** null mientras llega la primera vez; `vieja`, la Iridium de la PC todavía no ofrece la conversación. */
  datos: ConversacionCelular | null | 'vieja'
  sinPc: number | null
  cargando: boolean
  /** Algo se está mandando a la PC: los botones esperan. */
  enviando: boolean
  /** Lo que no salió la última vez, para decirlo arriba del cuadro. */
  error: string | null
  /** Lo que no salió ya no viene al caso: terminó el turno o se abre una nueva. */
  alOlvidarError: () => void
  alVolver: () => void
  alReintentar: () => void
  /** Devuelve si salió: entonces se vacía el cuadro. */
  alEnviar: (texto: string, fotos: FotoLista[], nueva: boolean, ajuste: AjusteIa | null) => Promise<boolean>
  alDetener: () => void
  alSacar: (id: string) => void
  alMandarCola: () => void
  /** El reloj: las conversaciones del proyecto; sin él (la de un frente), no se ofrece. */
  alAnteriores?: () => void
  /** Una pregunta que dejó la IA, para contestarla. */
  alAbrirPregunta: (codigo: string) => void
  imagenes: ImagenesDelChat
}) {
  const general = fila.general === true
  const clave = `chat:${fila.id}${frente ? `:${frente.clave}` : ''}`
  // Lo escrito y no mandado sigue ahí al volver de una pregunta, del reloj o de otra sección (T-320).
  const [escrito, setEscrito] = useEscrito(clave)
  const texto = escrito ?? ''
  const f = useFotos(clave, 'mensaje')
  const { fotos, achicando } = f
  const [aviso, setAviso] = useState<string | null>(null)
  const [pidioNueva, setPidioNueva] = useState(false)
  /** El modelo elegido para la conversación en blanco; null, el preferido. */
  const [ajusteNueva, setAjusteNueva] = useState<AjusteIa | null>(null)
  const [, setTic] = useState(0)
  const cuadro = useRef<HTMLTextAreaElement>(null)
  const camara = useRef<HTMLInputElement>(null)
  const galeria = useRef<HTMLInputElement>(null)
  const hilo = useRef<HTMLDivElement>(null)
  const c = datos === 'vieja' ? null : datos
  const ultima = c?.entradas.at(-1)?.id ?? null

  // Con quien está abajo de todo, el hilo baja con lo nuevo; con quien lee más arriba, lo que lee no se mueve (T-350).
  const abajo = useRef(true)
  /** Lo primero que se ve y a qué altura, para dejarlo ahí aunque arriba cambie algo. */
  const ancla = useRef<{ id: string; alto: number } | null>(null)
  const medir = useCallback(() => {
    const h = hilo.current
    if (!h) return
    abajo.current = h.scrollHeight - h.scrollTop - h.clientHeight < 48
    const techo = h.getBoundingClientRect().top
    ancla.current = null
    for (const e of h.querySelectorAll<HTMLElement>('[data-e]')) {
      const r = e.getBoundingClientRect()
      if (r.bottom <= techo) continue
      ancla.current = { id: e.dataset.e ?? '', alto: r.top - techo }
      return
    }
  }, [])
  const lectura = useMemo(() => ({ abajo, medir }), [medir])
  /** Las que se ven: a quien lee más arriba no se le va lo que lee, aunque ya no llegue (T-350). */
  const vistas = useRef<EntradaCelular[]>([])
  const entradas = useMemo(() => {
    vistas.current = abajo.current ? (c?.entradas ?? []) : conLoDeAntes(vistas.current, c?.entradas ?? [])
    return vistas.current
  }, [c])
  // biome-ignore lint/correctness/useExhaustiveDependencies: con cada cambio de la conversación.
  useLayoutEffect(() => {
    const h = hilo.current
    const a = ancla.current
    if (!h || !a || abajo.current) return
    const e = h.querySelector(`[data-e="${CSS.escape(a.id)}"]`)
    const corrido = e ? e.getBoundingClientRect().top - h.getBoundingClientRect().top - a.alto : 0
    if (Math.abs(corrido) >= 1) h.scrollTop += corrido
  }, [c])
  // Antes de que se vea: si no, al irse lo más viejo el navegador corre el hilo, y parecía que habías subido.
  // biome-ignore lint/correctness/useExhaustiveDependencies: baja con cada entrada nueva.
  useLayoutEffect(() => {
    const h = hilo.current
    // Lo que acabas de mandar se ve siempre.
    if (c?.entradas.at(-1)?.tipo === 'yo') abajo.current = true
    if (h && abajo.current) h.scrollTop = h.scrollHeight
  }, [ultima, c?.entradas.length, c?.estado, pidioNueva])

  // Si la IA empieza a trabajar (o termina), se deja la conversación en blanco y se va el aviso de antes; lo escrito queda.
  // biome-ignore lint/correctness/useExhaustiveDependencies: solo cuando cambia el estado.
  useEffect(() => {
    if (c?.estado === 'trabajando') setPidioNueva(false)
    else alOlvidarError()
    setAviso(null)
  }, [c?.estado])

  // «Trabajando · 3 min» se pone al día solo.
  useEffect(() => {
    if (c?.estado !== 'trabajando') return
    const reloj = setInterval(() => setTic((n) => n + 1), 30_000)
    return () => clearInterval(reloj)
  }, [c?.estado])

  const apagado = sinPc !== null || !c
  const trabaja = c?.estado === 'trabajando'
  // Sin la PC, lo que se ve es de antes: nada late.
  const enVivo = trabaja && sinPc === null
  const final = c?.entradas.at(-1)
  // La de este chat ya lo dice con lo que espera; en la de un frente, lo de los demás no va.
  const esperaOtra = !!c?.proyecto.espera && !c.fondo && !frente && !general
  const pasoVivo = final?.tipo === 'paso' && final.vivo
  const enBlanco = pidioNueva && !trabaja && c !== null
  const hayAlgo = texto.trim() !== '' || fotos.length > 0
  const abrirNueva = () => {
    if (trabaja) {
      setAviso('La IA está trabajando. Abre una nueva cuando termine, o toca Detener.')
      return
    }
    setAviso(null)
    alOlvidarError()
    setAjusteNueva(null)
    setPidioNueva(true)
    cuadro.current?.focus()
  }
  // Con qué trabaja la que se ve: en blanco o sin empezar, con lo que va a empezar.
  const idConv = enBlanco ? null : (c?.ia?.conversacion ?? null)
  const ajuste = enBlanco ? (ajusteNueva ?? c?.ia?.nueva) : (ajustePuesto ?? c?.ia?.ajuste)
  const elegirIa = (a: AjusteIa, otraIa: boolean) => {
    alCerrarHoja()
    if (enBlanco) return setAjusteNueva(a)
    if (!otraIa) return alAjustar(a)
    // Es de la otra IA: una conversación no cambia de IA (D-241), así que queda una nueva en blanco con ese modelo.
    if (trabaja) {
      setAviso('Es otra IA: empieza una conversación nueva. Se puede cuando termine, o toca Detener.')
      return
    }
    setAviso(null)
    alOlvidarError()
    setAjusteNueva(a)
    setPidioNueva(true)
  }
  const mandar = async () => {
    if (await alEnviar(texto, fotos, enBlanco, enBlanco ? ajusteNueva : null)) {
      setPidioNueva(false)
      setEscrito(null)
      f.vaciar()
      setAviso(null)
    }
  }
  const linea = !c
    ? datos === 'vieja'
      ? ''
      : frente
        ? 'Frente en paralelo'
        : 'Cargando…'
    : trabaja && sinPc !== null
      ? 'Trabajaba la última vez que la viste'
      : enBlanco
        ? 'Conversación nueva'
        : lineaDeEstado(c)

  return (
    <div className="pantalla">
      <header className="cab-cel">
        <button type="button" className="boton solo-icono volver" aria-label="Volver" onClick={alVolver}>
          <Icono nombre="izquierda" />
        </button>
        <span className="nombre-conv">
          <b>{frente ? `${fila.nombre} › ${frente.nombre}` : fila.nombre}</b>
          {linea && <span className={enVivo ? 'vivo' : undefined}>{linea}</span>}
        </span>
        {c?.puedeNueva && c.estado !== 'nada' && (
          <button
            type="button"
            className="boton solo-icono"
            aria-label="Conversación nueva"
            disabled={apagado || enviando || enBlanco}
            onClick={abrirNueva}
          >
            <Icono nombre="mas" />
          </button>
        )}
        {datos !== 'vieja' && alAnteriores && (
          <button
            type="button"
            className="boton solo-icono"
            aria-label="Conversaciones anteriores"
            onClick={alAnteriores}
          >
            <Icono nombre="reloj" />
          </button>
        )}
      </header>
      {sinPc !== null && (
        <div className="aviso-cel">
          <SinPc hora={sinPc} ocupado={cargando} alReintentar={alReintentar} />
        </div>
      )}
      <div className="hilo" ref={hilo} onScroll={medir}>
        {datos === 'vieja' && (
          <p className="gris vacio-conv">
            {frente
              ? 'Este frente ya no trabaja en paralelo. Lo que se habló queda en el reloj del proyecto.'
              : general
                ? 'Tu PC no ofrece ahora el chat general. Actualiza Iridium en la PC o, si ya está al día, revisa en Ajustes › Proyectos que esté tu carpeta de proyectos.'
                : `La Iridium de tu PC todavía no muestra la conversación en el celular. Actualízala en la PC (abajo a la izquierda, Actualizar) y vuelve a abrir esta pantalla.`}
          </p>
        )}
        {c?.estado === 'nada' && (
          <p className="gris vacio-conv">
            {general
              ? PARA_QUE_GENERAL
              : 'Este proyecto todavía no tiene conversación. Continuar la empieza.'}
          </p>
        )}
        {enBlanco && (
          <div className="en-blanco">
            <p className="gris vacio-conv">
              {general
                ? `${PARA_QUE_GENERAL} La de antes queda en el reloj.`
                : 'Empieza con lo que le escribas, o con Continuar para seguir con el proyecto. La de antes queda en el reloj.'}
            </p>
            <button type="button" className="boton sin-fondo chico" onClick={() => setPidioNueva(false)}>
              Volver a la de antes
            </button>
          </div>
        )}
        {!enBlanco && c?.hayAnteriores && <span className="anteriores">Lo anterior se lee en la PC</span>}
        {c && !enBlanco && (
          <Entradas
            entradas={entradas}
            quien={c.quien}
            enVivo={enVivo}
            trabaja={trabaja}
            alAbrirPregunta={alAbrirPregunta}
            imagenes={imagenes}
            lectura={lectura}
          />
        )}
        {/* Pensando o escribiendo, sin un paso en curso a la vista: que se vea que sigue (T-351). */}
        {enVivo && !pasoVivo && <span className="vivo sigue-cel">Trabajando</span>}
      </div>
      {c && sinPc === null && !enBlanco && (c.fondo || c.tambien || esperaOtra) && (
        <div className="en-marcha" role="status">
          {c.fondo && (
            <span className="linea-marcha">
              <Icono nombre="reloj" />
              <span>Espera lo que dejó corriendo: {c.fondo}</span>
            </span>
          )}
          {esperaOtra && (
            <span className="linea-marcha">
              <Icono nombre="reloj" />
              <span>La IA de un frente espera algo que dejó corriendo</span>
            </span>
          )}
          {(c.tambien ? lineasTambien(c.tambien) : []).map((l, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: dos encargos pueden llamarse igual.
            <span key={`${i}-${l}`} className="linea-marcha verde">
              <Icono nombre="sync" gira />
              <span>{l}</span>
            </span>
          ))}
          {/* Un programa corre con su IA apagada: quieto y en gris (T-440). */}
          {(c.tambien?.programas ?? []).map((l, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: dos encargos pueden llamarse igual.
            <span key={`p${i}-${l}`} className="linea-marcha">
              <Icono nombre="scripts" />
              <span>Corre su programa: {l}</span>
            </span>
          ))}
        </div>
      )}
      {c && c.cola.length > 0 && (
        <div className="cola-cel">
          {c.cola.map((m) => (
            <div key={m.id} className="cola">
              <Icono nombre="reloj" />
              <span>
                {c.colaFrenada ? 'No salió' : 'En cola'}: «{m.texto || plural(m.fotos, 'foto', 'fotos')}»
              </span>
              <button
                type="button"
                className="boton sin-fondo chico"
                disabled={enviando || apagado}
                onClick={() => alSacar(m.id)}
              >
                Sacar
              </button>
            </div>
          ))}
          {c.colaFrenada && !trabaja && (
            <div className="cola">
              <span className="gris">
                El turno se cortó antes de que saliera: sale también con lo próximo que mandes.
              </span>
              <button
                type="button"
                className="boton secundario chico"
                disabled={enviando || apagado}
                onClick={alMandarCola}
              >
                Mandar ahora
              </button>
            </div>
          )}
        </div>
      )}
      {(error || aviso || f.aviso) && <p className="nota-conv">{error ?? aviso ?? f.aviso}</p>}
      <LineaIa
        ia={c?.ia}
        ajuste={ajuste}
        conversacion={idConv}
        uso={c?.uso}
        apagado={apagado || enviando}
        alAbrir={alAbrirHoja}
      />
      <div className={apagado ? 'compositor apagado' : 'compositor'}>
        <Miniaturas f={f} sacar="Sacar la foto" />
        <textarea
          ref={cuadro}
          rows={1}
          aria-label="Mensaje para la IA"
          placeholder={
            sinPc !== null
              ? 'Sin la PC no se le puede escribir'
              : datos === 'vieja'
                ? frente
                  ? 'Este frente ya terminó'
                  : general
                    ? 'El chat general no está en la PC'
                    : 'Actualiza Iridium en la PC para escribirle'
                : trabaja
                  ? 'Para cuando termine…'
                  : general
                    ? 'Escríbele a la IA'
                    : 'Escríbele a la IA, o Continuar'
          }
          disabled={apagado}
          value={texto}
          onChange={(e) => setEscrito(e.target.value)}
        />
        <div className="pie-comp">
          {!apagado && (
            <>
              <button
                type="button"
                className="boton solo-icono"
                aria-label="Sacar una foto"
                disabled={achicando || fotos.length >= MAXIMO_FOTOS}
                onClick={() => camara.current?.click()}
              >
                <Icono nombre="camara" />
              </button>
              <button
                type="button"
                className="boton solo-icono"
                aria-label="Elegir una imagen"
                disabled={achicando || fotos.length >= MAXIMO_FOTOS}
                onClick={() => galeria.current?.click()}
              >
                <Icono nombre="imagen" />
              </button>
            </>
          )}
          {trabaja && !hayAlgo && !apagado ? (
            <button type="button" className="boton enviar" disabled={enviando || apagado} onClick={alDetener}>
              Detener
            </button>
          ) : (
            <button
              type="button"
              className="boton principal enviar"
              disabled={enviando || achicando || apagado || (general && !hayAlgo)}
              onClick={() => void mandar()}
            >
              {apagado && !general ? (
                'Continuar'
              ) : trabaja && !apagado ? (
                <>
                  <Icono nombre="reloj" />
                  Poner en cola
                </>
              ) : hayAlgo || general ? (
                <>
                  <Icono nombre="enviar" />
                  Enviar
                </>
              ) : (
                'Continuar'
              )}
            </button>
          )}
        </div>
        <Selectores f={f} camara={camara} galeria={galeria} />
      </div>
      {hoja === 'modelo' && c?.ia && ajuste && (
        <HojaModelo
          ia={c.ia}
          ajuste={ajuste}
          conversacion={idConv}
          uso={c.uso}
          soloEsta={frente !== null}
          alElegir={elegirIa}
          alCerrar={alCerrarHoja}
        />
      )}
      {hoja === 'uso' && c?.uso && <HojaUso uso={c.uso} sinPc={sinPc} alCerrar={alCerrarHoja} />}
    </div>
  )
}
