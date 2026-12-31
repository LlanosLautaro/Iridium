// La conversación con la IA del proyecto (04-ux.md › W-3; H-4, H-5, H-14, H-17), siempre a la derecha (D-041): en su
// barra, las conversaciones anteriores, Nueva y Continuar; la última conversación (también la de VS Code), el campo de
// texto y Detener. Los códigos y las citas de la IA abren Docs (F-4). Cada proyecto guarda la suya y su posición (H-6).
// Con las piezas de las maquetas (docs/diseno/piezas.css › La conversación; DI-I3, tanda 5) y en español neutro (D-110).
import {
  type ClipboardEvent,
  type CSSProperties,
  createContext,
  Fragment,
  type KeyboardEvent,
  memo,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  type AdjuntoPedido,
  type AdjuntoVista,
  adjuntoDeRuta,
  esPegadoLargo,
  LARGO_ESCRITO,
  lineasDe,
  MAX_ADJUNTOS,
  PEGADO_MAXIMO,
  sumarAdjuntos,
} from '../../../compartido/adjuntos'
import {
  type AgenteTrabajo,
  cuantoDeAgente,
  type DichoEvaluador,
  duracionCorta,
  lineaDeAgente,
  nombreDeAgente,
  nombreDelEvaluador,
  type PasoAgente,
  sinLoUltimoQueDijo,
} from '../../../compartido/agentes'
import { esperaFondo, textoEsperaPrograma } from '../../../compartido/avanzando'
import { type Cita, type EtiquetaCita, leerCitas, mensajeConCitas } from '../../../compartido/citas'
import {
  type ComandoMotor,
  comandoDe,
  comandoPrimero,
  conComando,
  consultaDe,
  escondidoDe,
  filtrarComandos,
} from '../../../compartido/comandos'
import { CITA_DEMO } from '../../../compartido/demo-pedidos'
import { type Animacion, animacionDelTurno, FESTEJA_MS } from '../../../compartido/mascotas'
import { leerMensaje, type MensajeComentario } from '../../../compartido/mensaje-revision'
import {
  ajusteParaAbrir,
  ajustePreferido,
  CONTEXTO_ALTO,
  type ConversacionAnterior,
  type ConversacionLeida,
  type Entrada,
  esDeCodex,
  type FichaSesion,
  modelosSabidos,
  type TarjetaProyecto,
} from '../../../compartido/puente'
import { CLAVE_PONERSE_AL_DIA, cuentaNovedades } from '../../../compartido/skills'
import { esperaLaPc, textoEsperandoPc } from '../../../compartido/turno-pc'
import { type EnCola, pedidoDe, textoAlEditar } from '../../cola'
import {
  type ConversacionVista,
  fichaDe,
  rutaTema,
  tarjetaDe,
  usarEstado,
  vistaDe,
  volverAlPreferido,
} from '../../estado'
import { nombreQuienPc, useTurnoPc } from '../../turno-pc'
import { useAltoDelTexto } from '../../ui/altoDelTexto'
import { Icono } from '../../ui/Icono'
import { Mascota, useMascotaElegida } from '../../ui/Mascota'
import { Menu } from '../../ui/Menu'
import { Perfil } from '../../ui/Perfil'
import { cuandoFue, cuandoSera, hora, pc } from '../../ui/tiempo'
import { useVisor } from '../../ui/Visor'
import { FichaCita, FichasCompositor, FichasEnviadas } from './Adjuntos'
import { useAhora } from './Ahora'
import { MedidorContexto, ModeloYEsfuerzo } from './AjustesIa'
import { ColaDeMensajes } from './Cola'
import { idOpcion, LineaEscondido, ListaComandos, useCapacidades, useListaComandos } from './Comandos'
import { duracionDelTramo, ultimoCuando } from './duracion-tramo'
import { tocarEnlace } from './enlaces'
import { InformeDeAvance } from './InformeDeAvance'
import { AvisoCopia, mismaCarpeta, useCopias } from './Paralelo'
import { Captura } from './Revision'
import { UsarDesdeConversacion } from './VistaMascota'

/** Dónde quedó cada conversación: la posición y si estaba pegada al final (para seguir lo que llega). */
const posiciones = new Map<string, { arriba: number; alFinal: boolean }>()

/** El título de una conversación que Claude Code todavía no nombró: su primer mensaje, como hace él. */
function primerMensaje(entradas: readonly Entrada[]): string | null {
  const e = entradas.find((x) => x.tipo === 'usuario' || (x.tipo === 'desperto' && x.entero))
  if (e?.tipo === 'desperto')
    return e.entero?.texto.split(' (frente ')[0]?.replace(/\s+/g, ' ').trim().slice(0, 120) || null
  if (e?.tipo !== 'usuario') return null
  const sinCitas = leerCitas(e.texto)
  const com = leerMensaje(e.texto) ?? (sinCitas.citas[0] ? leerMensaje(sinCitas.citas[0]) : null)
  const texto = com
    ? `${com.codigo}: ${com.texto}`
    : sinCitas.texto.trim() ||
      (sinCitas.etiquetas[0] ? `${sinCitas.etiquetas[0].tipo}: ${sinCitas.etiquetas[0].nombre}` : '') ||
      sinCitas.citas.join(' ') ||
      e.texto
  return texto.replace(/\s+/g, ' ').trim().slice(0, 120) || null
}

/** Para la lista de anteriores: «hoy 09:50», «ayer 20:47», «25/10 09:50». */
function fechaCorta(ms: number): string {
  const d = new Date(ms)
  const hoy = new Date()
  const ayer = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - 1)
  if (d.toDateString() === hoy.toDateString()) return `hoy ${hora(ms)}`
  if (d.toDateString() === ayer.toDateString()) return `ayer ${hora(ms)}`
  return `${d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' })} ${hora(ms)}`
}

const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

type Turno =
  | { quien: 'usuario'; clave: string; entrada: Extract<Entrada, { tipo: 'usuario' }> }
  | { quien: 'ia'; clave: string; entradas: EntradaIa[] }
  /** El evaluador aparte (D-358): habla con su propia burbuja, entre lo que la IA dice antes y después. */
  | { quien: 'evaluador'; clave: string; entrada: ConEvaluador }
  /** Iridium le escribió a la IA (D-416, T-360): una línea suya, que no parece ni un mensaje tuyo ni de la IA. */
  | { quien: 'iridium'; clave: string; entrada: Extract<Entrada, { tipo: 'desperto' }> }

/**
 * El aviso de que falta la sesión (de Claude o de Codex) vale solo mientras es lo último que pasó (R-223): con otro más nuevo, o si
 * ya se mandó algo después, no se muestra. Así no se acumulan.
 */
function sinAvisosViejos(entradas: readonly Entrada[]): Entrada[] {
  const deSesion = (e: Entrada) => e.tipo === 'sin-sesion' || (e.tipo === 'aviso' && e.sesion === true)
  const ultimo = entradas.findLastIndex((e) => e.tipo === 'usuario' || deSesion(e))
  return entradas.filter((e, i) => !deSesion(e) || i === ultimo)
}

/**
 * Junta las entradas en turnos: lo que escribió el usuario y, después, todo lo que hizo la IA. La entrada del control
 * cierra el turno de la IA: lo que corrige después es otro turno (W-12).
 */
function enTurnos(entradas: readonly Entrada[]): Turno[] {
  const turnos: Turno[] = []
  let cortar = false
  for (const e of sinAvisosViejos(entradas)) {
    if (e.tipo === 'usuario') {
      turnos.push({ quien: 'usuario', clave: e.id, entrada: e })
      continue
    }
    if (e.tipo === 'desperto') {
      turnos.push({ quien: 'iridium', clave: e.id, entrada: e })
      continue
    }
    if (esEvaluador(e)) {
      turnos.push({ quien: 'evaluador', clave: e.id, entrada: e })
      cortar = true
      continue
    }
    const ultimo = turnos.at(-1)
    if (ultimo?.quien === 'ia' && !cortar) ultimo.entradas.push(e)
    else turnos.push({ quien: 'ia', clave: e.id, entradas: [e] })
    cortar = e.tipo === 'control' || e.tipo === 'llego'
  }
  return turnos
}

function Herramientas({
  lista,
  enVivo,
}: {
  lista: Extract<Entrada, { tipo: 'herramienta' }>[]
  enVivo: boolean
}) {
  const [abierta, setAbierta] = useState(false)
  const n = lista.length
  if (enVivo) return <EnMarcha lista={lista} />
  return (
    <div className="herramientas" data-abierta={abierta || undefined}>
      <button type="button" aria-expanded={abierta} onClick={() => setAbierta(!abierta)}>
        <Icono nombre="chev" />
        {n === 1 ? `${lista[0]?.accion} ${lista[0]?.objeto ?? ''}`.trim() : `Usó ${n} herramientas`}
      </button>
      {abierta && n > 1 && (
        <ul>
          {lista.map((h) => (
            <li key={h.id}>
              {/* El verbo entero (R-121): con un comando largo al lado, se partía en «Ejec-utó». */}
              <span className="accion">{h.accion}</span>
              {h.objeto && <span className="cod">{h.objeto}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/**
 * El grupo de herramientas en marcha (T-141): dice qué hace ahora, en palabras («Corriendo las pruebas»), con la
 * ruedita verde de Trabajando. Sin la ruta ni el comando (R-145) y sin «· N antes» ni lo ya hecho desplegable
 * (Q-378): eso queda para cuando el grupo termina («Usó N herramientas»).
 */
function EnMarcha({ lista }: { lista: Extract<Entrada, { tipo: 'herramienta' }>[] }) {
  const ahora = lista.at(-1)
  const ruta = useContext(RutaConversacion)
  const turnoPc = useTurnoPc()
  const mascota = useMascotaElegida()
  if (!ahora) return null
  // Una IA por vez usa la PC (T-166): si la tiene otra conversación, esta dice que espera y quién la tiene. Estar en
  // la fila ya es estar esperando la PC: Codex anuncia la herramienta recién cuando la tiene (T-234).
  const espera = ruta !== null && esperaLaPc(turnoPc, ruta)
  // Con una mascota elegida, ella va en lugar de la ruedita (MS-W1); esperando la PC, Pensando y el reloj al lado.
  const animacion = animacionDelTurno({
    trabajando: true,
    paso: ahora.ahora ?? null,
    delegando: lista.some((h) => h.agente?.estado === 'trabajando'),
    esperando: espera,
    fin: 'bien',
    recien: false,
    preguntaSinResponder: false,
  })
  return (
    <div
      className="herramientas en-vivo"
      role="status"
      data-demo="trabajando"
      data-espera-pc={espera || undefined}
    >
      <p className={mascota ? 'linea-mascota' : undefined}>
        {mascota && <Mascota mascota={mascota} animacion={animacion} />}
        {(!mascota || espera) && <Icono nombre={espera ? 'reloj' : 'sync'} gira={!espera} />}
        <span className="que">
          {espera
            ? textoEsperandoPc(turnoPc.tiene ? nombreQuienPc(turnoPc.tiene) : null)
            : (ahora.ahora ?? ahora.accion)}
        </span>
      </p>
    </div>
  )
}

/** La carpeta de la conversación que se dibuja: la línea en vivo la usa para saber si espera la PC (T-166). */
const RutaConversacion = createContext<string | null>(null)

type ConAgente = Extract<Entrada, { tipo: 'herramienta' }> & { agente: AgenteTrabajo }
type ConEvaluador = Extract<Entrada, { tipo: 'herramienta' }> & {
  agente: AgenteTrabajo & { evaluador: DichoEvaluador }
}

const esEvaluador = (e: Entrada): e is ConEvaluador => e.tipo === 'herramienta' && !!e.agente?.evaluador

/** Lo que hizo el evaluador, en orden (T-281): lo que dijo y, entre medio, sus herramientas seguidas juntas. */
type ParteEvaluador =
  | { tipo: 'dice'; html: string; respuesta: boolean }
  | { tipo: 'pasos'; lista: PasoAgente[] }

function partesDelEvaluador(pasos: readonly PasoAgente[]): ParteEvaluador[] {
  const partes: ParteEvaluador[] = []
  for (const p of pasos) {
    if (p.dice !== undefined) {
      partes.push({ tipo: 'dice', html: p.dice, respuesta: !!p.respuesta })
      continue
    }
    const ultima = partes.at(-1)
    if (ultima?.tipo === 'pasos') ultima.lista.push(p)
    else partes.push({ tipo: 'pasos', lista: [p] })
  }
  return partes
}

/** Sus herramientas ya hechas, plegadas como las de la IA: una sola se lee entera, varias en «Usó N herramientas». */
function PasosEvaluador({ lista }: { lista: PasoAgente[] }) {
  const [abierta, setAbierta] = useState(false)
  const [uno] = lista
  if (lista.length === 1 && uno)
    return (
      <div className="herramientas pasos-ev">
        <p className="uno">
          <span className="accion">{uno.accion}</span>
          {uno.objeto && <span className="cod">{uno.objeto}</span>}
        </p>
      </div>
    )
  return (
    <div className="herramientas pasos-ev" data-abierta={abierta || undefined}>
      <button type="button" aria-expanded={abierta} onClick={() => setAbierta(!abierta)}>
        <Icono nombre="chev" />
        Usó {plural(lista.length, 'herramienta', 'herramientas')}
      </button>
      {abierta && (
        <ul>
          {lista.map((p, i) => (
            // Los pasos no cambian de lugar: solo se suman al final.
            // biome-ignore lint/suspicious/noArrayIndexKey: ver arriba.
            <li key={i}>
              <span className="accion">{p.accion}</span>
              {p.objeto && <span className="cod">{p.objeto}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/**
 * El evaluador aparte en la conversación (D-358, T-281): habla con su burbuja como la de la IA. Arriba su perfil y su
 * nombre, con cuánto tardó y gastó; debajo, en orden, lo que va diciendo y los comandos que usa. Mientras trabaja, la
 * mascota elegida (o la ruedita) con el comando en marcha; al terminar, su respuesta.
 */
function Evaluador({ h }: { h: ConEvaluador }) {
  const mascota = useMascotaElegida()
  const a = h.agente
  const ev = a.evaluador
  const nombre = nombreDelEvaluador(ev)
  const cuanto = cuantoDeAgente(a)
  const trabajando = a.estado === 'trabajando'
  // Una conversación guardada antes de T-281 no tiene lo que dijo entre pasos: queda lo primero que dijo.
  const conTexto = a.pasos.some((p) => p.dice !== undefined)
  // Lo que dijo después de su última herramienta es su respuesta, que va abajo entera: no se repite.
  const pasos = !trabajando && ev.respuesta ? sinLoUltimoQueDijo(a.pasos) : a.pasos
  const partes = partesDelEvaluador(pasos)
  const ultima = partes.at(-1)
  const enMarcha = trabajando && ultima?.tipo === 'pasos' ? ultima.lista.at(-1) : undefined
  const animacion: Animacion = enMarcha ? 'probando' : 'pensando'
  // Nunca queda vacía (T-405): si no se guardó nada, lo dice; si se cortó, no parece que terminó.
  const vacia = !ev.dice && !ev.respuesta && partes.length === 0
  const aviso =
    a.estado === 'fallo'
      ? 'Falló'
      : a.estado === 'detenido'
        ? 'Se detuvo'
        : trabajando
          ? null
          : vacia
            ? 'No quedó guardado lo que hizo'
            : a.estado === null
              ? 'No se sabe si terminó'
              : null
  return (
    <section
      className="turno ia mensaje-ia mensaje-evaluador"
      aria-label={nombre}
      data-estado={a.estado ?? undefined}
    >
      <div className="quien">
        <span className="perfil perfil-ev" aria-hidden="true">
          <Icono nombre="robot" />
        </span>
        <span className="nombre" title={nombre}>
          {nombre}
        </span>
        {cuanto && <span className="cuanto">{cuanto}</span>}
      </div>
      {!conTexto && ev.dice && (
        <div
          className="texto-doc conversacion nota-ia"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: lo arma markdown-it en el proceso principal, sin HTML crudo.
          dangerouslySetInnerHTML={{ __html: ev.dice }}
        />
      )}
      {a.pasosOcultos ? (
        <p className="ocultos">{plural(a.pasosOcultos, 'paso antes', 'pasos antes')}</p>
      ) : null}
      {partes.map((p, i) => {
        if (p.tipo === 'dice')
          return (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: las partes solo se suman al final.
              key={i}
              className={`texto-doc conversacion ${p.respuesta ? 'respuesta-ia respuesta-ev' : 'nota-ia'}`}
              // biome-ignore lint/security/noDangerouslySetInnerHtml: lo arma markdown-it en el proceso principal, sin HTML crudo.
              dangerouslySetInnerHTML={{ __html: p.html }}
            />
          )
        // El grupo en marcha deja afuera su último comando: va en la línea en vivo de abajo.
        const lista = enMarcha && i === partes.length - 1 ? p.lista.slice(0, -1) : p.lista
        // biome-ignore lint/suspicious/noArrayIndexKey: las partes solo se suman al final.
        return lista.length > 0 ? <PasosEvaluador key={i} lista={lista} /> : null
      })}
      {trabajando && (
        <div className="herramientas en-vivo" role="status">
          <p className={mascota ? 'linea-mascota' : undefined}>
            {mascota ? <Mascota mascota={mascota} animacion={animacion} /> : <Icono nombre="sync" gira />}
            {enMarcha ? (
              <>
                <span className="que">{enMarcha.accion}</span>
                {enMarcha.objeto && <span className="cod">{enMarcha.objeto}</span>}
              </>
            ) : (
              <span className="que">Pensando</span>
            )}
          </p>
        </div>
      )}
      {ev.respuesta && (
        <div
          className="texto-doc conversacion respuesta-ia respuesta-ev"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: lo arma markdown-it en el proceso principal, sin HTML crudo.
          dangerouslySetInnerHTML={{ __html: ev.respuesta }}
        />
      )}
      {aviso && (
        <p className="estado-ev">
          {a.estado !== 'listo' && a.estado !== null && (
            <Icono nombre={a.estado === 'fallo' ? 'error' : 'pausa'} />
          )}
          {aviso}
        </p>
      )}
    </section>
  )
}

const ICONO_AGENTE = { trabajando: 'sync', listo: 'check', fallo: 'error', detenido: 'pausa' } as const

/**
 * Un subagente (T-156): la IA le pasó una tarea a otro agente. Un bloque propio en el proceso, con la tarea, cómo va
 * (pasos, tiempo y tokens) y, mientras trabaja, su último paso; desplegado, todo lo que hizo.
 */
function Agente({ h }: { h: ConAgente }) {
  const [abierto, setAbierto] = useState(false)
  const a = h.agente
  const tipo = nombreDeAgente(a.tipo)
  const linea = lineaDeAgente(a)
  const ultimo = a.estado === 'trabajando' ? a.pasos.at(-1) : undefined
  const hayPasos = a.pasos.length > 0
  return (
    <div className="agente-ia" data-estado={a.estado ?? undefined} data-abierto={abierto || undefined}>
      <button
        type="button"
        aria-expanded={hayPasos ? abierto : undefined}
        disabled={!hayPasos}
        onClick={() => setAbierto(!abierto)}
      >
        <Icono nombre="chev" />
        <Icono nombre="robot" />
        <span>Le pidió a un agente{tipo && <span className="tipo"> · {tipo}</span>}</span>
      </button>
      {h.objeto && <p className="tarea">{h.objeto}</p>}
      {linea && (
        <p className="estado-agente" role={a.estado === 'trabajando' ? 'status' : undefined}>
          {a.estado && <Icono nombre={ICONO_AGENTE[a.estado]} gira={a.estado === 'trabajando'} />}
          {linea}
        </p>
      )}
      {ultimo && !abierto && (
        <p className="ultimo">
          <span className="accion">{ultimo.accion}</span>
          {ultimo.objeto && <span className="cod">{ultimo.objeto}</span>}
        </p>
      )}
      {abierto && (
        <ul>
          {a.pasosOcultos ? <li className="ocultos">{a.pasosOcultos} pasos antes</li> : null}
          {a.pasos.map((p, i) => (
            // Los pasos no cambian de lugar: solo se suman al final (los más viejos se descartan de a uno).
            // biome-ignore lint/suspicious/noArrayIndexKey: ver arriba.
            <li key={(a.pasosOcultos ?? 0) + i}>
              <span className="accion">{p.accion}</span>
              {p.objeto && <span className="cod">{p.objeto}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Preguntas({ entrada, ruta }: { entrada: Extract<Entrada, { tipo: 'preguntas' }>; ruta: string }) {
  const n = entrada.preguntas.length
  return (
    <div className="recuadro aviso pedido">
      <Icono nombre="espera" />
      <div className="cuerpo-recuadro">
        <strong>Dejó {n === 1 ? '1 pregunta' : `${n} preguntas`}</strong>
        <ul className="lista-q">
          {entrada.preguntas.map((q) => (
            <li key={q.codigo} className="fila-q">
              <span className="q">{q.codigo}</span>
              <span className="tipo">
                {q.tipo}
                {q.frena && ' · frena'}
              </span>
              <span className="texto">{q.pregunta}</span>
            </li>
          ))}
        </ul>
        <div className="acciones-recuadro">
          <button
            type="button"
            className="boton secundario chico"
            onClick={() => usarEstado.getState().responderEn(ruta)}
          >
            Responder
          </button>
        </div>
      </div>
    </div>
  )
}

/**
 * F-5: Claude Code sin sesión iniciada. Iniciar sesión abre el navegador (CO-I1); Reintentar vuelve a mandar lo que
 * no se envió (o Seguí).
 */
function SinSesion({ entrada, ruta }: { entrada: Extract<Entrada, { tipo: 'sin-sesion' }>; ruta: string }) {
  const trabajando = usarEstado((s) => fichaDe(s.fichas, ruta)?.estado === 'trabajando')
  const conSesion = usarEstado((s) => s.motor.tipo === 'listo' || s.motor.tipo === 'clave-api')
  const iniciando = usarEstado((s) => s.iniciandoSesion)
  const iniciarSesion = usarEstado((s) => s.iniciarSesion)
  const [reintentando, setReintentando] = useState(false)
  // Sin Claude se puede seguir con Codex, si tiene sesión (T-341): va en una nueva, con lo último que se escribió.
  const hayCodex = usarEstado((s) => s.motor.codex !== undefined && (s.motor.modelosCodex?.length ?? 0) > 0)
  const ultimo = usarEstado((s) =>
    s.conversaciones[ruta]?.entradas.findLast((e) => e.tipo === 'usuario' || e.tipo === 'desperto'),
  )
  const paraCodex = entrada.enviado && ultimo?.tipo === 'usuario' ? ultimo : null
  // En un frente, lo último puede ser lo que le escribió Iridium (T-360).
  const deIridium = entrada.enviado && ultimo?.tipo === 'desperto' ? ultimo.entero?.texto : undefined
  const textoCodex = entrada.reintentar ?? paraCodex?.texto ?? deIridium
  return (
    <div
      className={`recuadro falla-ia${conSesion ? '' : ' error'}`}
      data-tipo={conSesion ? 'resuelta' : 'sin-sesion'}
      role="alert"
    >
      <Icono nombre={conSesion ? 'check' : 'error'} />
      <div className="cuerpo-recuadro">
        <strong>{conSesion ? 'Ya tienes sesión en Claude' : 'Claude Code no tiene sesión iniciada'}</strong>
        <span>
          {entrada.enviado
            ? 'La sesión se cortó porque Claude Code perdió el inicio de sesión. '
            : 'No se envió nada. '}
          {conSesion
            ? 'Toca Reintentar para seguir.'
            : iniciando
              ? 'Termina de entrar en el navegador; si Claude pide un código, pégalo en la ventana que se abrió. Iridium lo nota solo.'
              : 'Inicia sesión con tu cuenta de Claude: se abre el navegador, como desde la extensión de VS Code.'}
        </span>
        {entrada.reintentar && !entrada.deIridium && (
          <span className="nota">Lo que escribiste: «{entrada.reintentar}»</span>
        )}
        <div className="acciones-recuadro">
          {!conSesion && (
            <button
              type="button"
              className="boton secundario chico"
              disabled={iniciando}
              onClick={iniciarSesion}
            >
              <Icono nombre={iniciando ? 'sync' : 'abrir'} gira={iniciando} />
              {iniciando ? 'Esperando el navegador…' : 'Iniciar sesión'}
            </button>
          )}
          <button
            type="button"
            className={`boton ${conSesion ? 'secundario' : 'sin-fondo'} chico`}
            disabled={reintentando || trabajando}
            onClick={() => {
              setReintentando(true)
              void window.iridium
                .seguir(ruta, {
                  ...(entrada.reintentar ? { texto: entrada.reintentar } : {}),
                  ...(entrada.adjuntos?.length ? { adjuntos: entrada.adjuntos } : {}),
                })
                .finally(() => setReintentando(false))
            }}
          >
            <Icono nombre="reintentar" />
            {reintentando ? 'Verificando…' : 'Reintentar'}
          </button>
          {!conSesion && hayCodex && (
            <button
              type="button"
              className="boton sin-fondo chico"
              disabled={reintentando || trabajando || iniciando}
              title={
                paraCodex?.adjuntos?.length
                  ? 'Abre una conversación nueva con Codex y le manda lo último que escribiste, sin los adjuntos'
                  : 'Abre una conversación nueva con Codex y le manda lo último que escribiste'
              }
              onClick={() => {
                setReintentando(true)
                void window.iridium
                  .seguir(ruta, {
                    nueva: true,
                    ...(textoCodex ? { texto: textoCodex } : {}),
                    ...(entrada.adjuntos?.length ? { adjuntos: entrada.adjuntos } : {}),
                  })
                  .finally(() => setReintentando(false))
              }}
            >
              Seguir con Codex
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

/** F-5: se agotó el uso; dice cuándo se libera. La conversación queda para Continuar. */
function UsoAgotado({ entrada }: { entrada: Extract<Entrada, { tipo: 'uso-agotado' }> }) {
  return (
    <div className="recuadro aviso falla-ia" data-tipo="uso" role="alert">
      <Icono nombre="espera" />
      <div className="cuerpo-recuadro">
        <strong>{entrada.codex ? 'Se agotó el uso de Codex' : 'Se agotó el uso de tu suscripción'}</strong>
        <span>
          {entrada.libera !== null ? `Se libera ${cuandoSera(entrada.libera)}. ` : ''}
          La conversación queda guardada: cuando se libere, sigue desde aquí.
        </span>
      </div>
    </div>
  )
}

type EntradaIa = Exclude<Entrada, { tipo: 'usuario' | 'desperto' }>
type Paso = Extract<Entrada, { tipo: 'ia' | 'herramienta' }>

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

/** Lo que la IA escribe y usa en el camino: las herramientas juntas y sus notas, en el riel del proceso. */
function Pasos({ pasos, enVivo = false }: { pasos: Paso[]; enVivo?: boolean }) {
  const partes: ReactNode[] = []
  let herramientas: Extract<Entrada, { tipo: 'herramienta' }>[] = []
  const soltarHerramientas = (ultimo = false) => {
    const primera = herramientas[0]
    if (primera) partes.push(<Herramientas key={primera.id} lista={herramientas} enVivo={ultimo && enVivo} />)
    herramientas = []
  }
  for (const e of pasos) {
    if (e.tipo === 'herramienta' && e.agente) {
      // Un subagente va aparte, como un bloque propio (T-156).
      soltarHerramientas()
      partes.push(<Agente key={e.id} h={e as ConAgente} />)
      continue
    }
    if (e.tipo === 'herramienta') {
      herramientas.push(e)
      continue
    }
    soltarHerramientas()
    partes.push(
      <div
        key={e.id}
        className="texto-doc conversacion nota-ia"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: lo arma markdown-it en el proceso principal, sin HTML crudo.
        dangerouslySetInnerHTML={{ __html: e.html }}
      />,
    )
  }
  soltarHerramientas(true)
  return <>{partes}</>
}

/**
 * El proceso de un turno (D-061): lo que la IA hizo y fue contando hasta su última herramienta, atenuado y sobre un
 * riel. Mientras trabaja se ve entero; al terminar con una respuesta queda plegado en una línea.
 */
function Proceso({
  pasos,
  plegable,
  enVivo,
  duracion = null,
}: {
  pasos: Paso[]
  plegable: boolean
  enVivo: boolean
  /** Cuánto trabajó la IA en este tramo, en ms (R-172); null si no se sabe. */
  duracion?: number | null
}) {
  const [abierto, setAbierto] = useState(false)
  const h = pasos.filter((e) => e.tipo === 'herramienta').length
  const n = pasos.length - h
  const resumen = [
    h > 0 && plural(h, 'herramienta', 'herramientas'),
    n > 0 && plural(n, 'nota', 'notas'),
    duracion !== null && duracion >= 1000 && duracionCorta(duracion),
  ]
    .filter(Boolean)
    .join(' · ')
  if (!plegable)
    return (
      <div className="proceso-ia">
        <Pasos pasos={pasos} enVivo={enVivo} />
      </div>
    )
  return (
    <div className="proceso-ia plegado" data-abierto={abierto || undefined}>
      <button
        type="button"
        className="proceso-cab"
        aria-expanded={abierto}
        onClick={() => setAbierto(!abierto)}
      >
        <Icono nombre="chev" />
        Proceso
        <span className="proceso-n">{resumen}</span>
      </button>
      {abierto && <Pasos pasos={pasos} />}
    </div>
  )
}

function Final({ e, ruta }: { e: Exclude<EntradaIa, Paso>; ruta: string }) {
  if (e.tipo === 'aviso')
    return (
      <p className={`linea-aviso ${e.clase}`} role={e.clase === 'error' ? 'alert' : undefined}>
        <Icono nombre={e.clase === 'error' ? 'error' : e.clase === 'detenida' ? 'cuadro' : 'info'} />
        {e.texto}
      </p>
    )
  if (e.tipo === 'sin-sesion') return <SinSesion entrada={e} ruta={ruta} />
  if (e.tipo === 'uso-agotado') return <UsoAgotado entrada={e} />
  if (e.tipo === 'control') return <Control entrada={e} />
  if (e.tipo === 'llego')
    return (
      <p className="linea-aviso llego">
        <Icono nombre="pendientes" />
        {e.codigos.length === 0
          ? 'Iridium le avisó lo que llegó mientras trabajaba'
          : `Iridium le avisó que llegó ${e.codigos.join(', ')} mientras trabajaba`}
      </p>
    )
  return <Preguntas entrada={e} ruta={ruta} />
}

/**
 * Lo que el control de Iridium le devolvió a la IA (W-12): plegado, en gris (le habla a la IA, no al usuario). Mientras
 * corrige, el ícono que gira; al terminar, ✓ por lo corregido y «!» por lo que quedó como aviso del framework.
 */
function Control({ entrada }: { entrada: Extract<Entrada, { tipo: 'control' }> }) {
  const [abierto, setAbierto] = useState(entrada.corrigiendo)
  const n = entrada.avisos.length
  const quedan = entrada.avisos.filter((a) => a.quedo === true).length
  const sabido = !entrada.corrigiendo && entrada.avisos.every((a) => a.quedo !== null)
  const cosas = n === 1 ? '1 cosa mal escrita' : `${n} cosas mal escritas`
  const titulo = !sabido
    ? `El control encontró ${cosas}; la IA ${entrada.corrigiendo ? 'las corrige' : 'las corrigió'}`
    : quedan === 0
      ? `El control encontró ${cosas}; la IA ${n === 1 ? 'la corrigió' : 'las corrigió'}`
      : `Corrigió ${n - quedan} de ${n}; ${quedan === 1 ? 'queda 1 aviso' : `quedan ${quedan} avisos`} del framework`
  return (
    <div className={`control-ia${sabido && quedan === 0 ? ' ok' : ''}`} data-abierto={abierto || undefined}>
      <button type="button" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>
        <Icono nombre={entrada.corrigiendo ? 'sync' : 'check'} gira={entrada.corrigiendo} />
        {titulo}
        <Icono nombre="chev" />
      </button>
      {abierto && (
        <ul>
          {entrada.avisos.map((a) => (
            <li
              key={`${a.donde} ${a.texto}`}
              className={a.quedo === true ? 'queda' : a.quedo === false ? 'hecho' : undefined}
            >
              {a.texto}
              <span className="donde">{a.donde}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** El nombre de quien habla (AJ-2): el que se eligió en Ajustes o «Tú» e «IA». */
function usarNombre(ia: boolean): string {
  const nombre = usarEstado((s) => (ia ? s.preferencias.nombreIa : s.preferencias.nombreUsuario))
  return nombre || (ia ? 'IA' : 'Tú')
}

/**
 * El nombre de la IA arriba de lo suyo, con su imagen y en su color (T-72); largo, se corta y se ve entero al pasar.
 */
function Quien({ ia = false }: { ia?: boolean }) {
  const texto = usarNombre(ia)
  const color = usarEstado((s) => s.preferencias.colorIa)
  return (
    <>
      {ia && <Perfil nombre={texto} />}
      <span
        className="nombre"
        title={texto}
        style={ia && color ? ({ '--color-perfil': color } as CSSProperties) : undefined}
      >
        {texto}
      </span>
    </>
  )
}

/**
 * Un turno de la IA (D-061): arriba el proceso (hasta la última herramienta) y después la respuesta, en letra de
 * lectura. Los avisos, errores y preguntas nunca quedan plegados. Mientras trabaja, todo es proceso.
 * Si la IA respondió y después siguió (un hook de fin de turno le pidió algo más), cada respuesta cierra su tramo, con
 * su proceso plegado arriba (R-72).
 */
function TurnoIa({
  turno,
  ruta,
  enCurso,
  desde = null,
}: {
  turno: Extract<Turno, { quien: 'ia' }>
  ruta: string
  enCurso: boolean
  /** Cuándo se mandó el mensaje que lo empezó (R-172): desde ahí se cuenta cuánto trabajó; null si no hubo. */
  desde?: number | null
}) {
  const cuando = turno.entradas.find((e) => e.tipo === 'ia' && e.cuando !== null)
  const tramos = tramosDe(turno.entradas)
  // Cada tramo empieza donde terminó el anterior (su respuesta) o, el primero, con el mensaje del usuario.
  const inicios = tramos.map((_, i) => (i === 0 ? desde : (ultimoCuando(tramos[i - 1] ?? []) ?? null)))
  return (
    <RutaConversacion.Provider value={ruta}>
      <div className="turno ia mensaje-ia">
        {/* Sin ruido (D-108): la hora, al pasar el mouse. */}
        <div
          className="quien"
          title={cuando?.tipo === 'ia' && cuando.cuando !== null ? hora(cuando.cuando) : undefined}
        >
          <Quien ia />
        </div>
        {tramos.map((entradas, i) => (
          <Tramo
            key={entradas[0]?.id ?? i}
            entradas={entradas}
            ruta={ruta}
            enCurso={enCurso && i === tramos.length - 1}
            desde={inicios[i] ?? null}
          />
        ))}
      </div>
    </RutaConversacion.Provider>
  )
}

/** Corta el turno después de cada respuesta final (`final`) que tiene herramientas más adelante (R-72). */
function tramosDe(entradas: EntradaIa[]): EntradaIa[][] {
  const tramos: EntradaIa[][] = []
  let desde = 0
  const ultimaHerramienta = entradas.findLastIndex((e) => e.tipo === 'herramienta')
  for (let i = 0; i < ultimaHerramienta; i++) {
    const e = entradas[i]
    const siguiente = entradas[i + 1]
    if (e?.tipo === 'ia' && e.final && !(siguiente?.tipo === 'ia' && siguiente.final)) {
      tramos.push(entradas.slice(desde, i + 1))
      desde = i + 1
    }
  }
  tramos.push(entradas.slice(desde))
  return tramos
}

function Tramo({
  entradas,
  ruta,
  enCurso,
  desde = null,
}: {
  entradas: EntradaIa[]
  ruta: string
  enCurso: boolean
  desde?: number | null
}) {
  const ultima = entradas.findLastIndex((e) => e.tipo === 'herramienta')
  const corte = enCurso ? entradas.length : ultima + 1
  // Si se resumió a mitad del trabajo, la línea va donde pasó: parte el proceso en dos (T-406).
  const partes: { pasos: Paso[]; resumida: Exclude<EntradaIa, Paso> | null }[] = [
    { pasos: [], resumida: null },
  ]
  const sueltas: Exclude<EntradaIa, Paso>[] = []
  for (const e of entradas.slice(0, corte)) {
    if (e.tipo === 'ia' || e.tipo === 'herramienta') partes.at(-1)?.pasos.push(e)
    else if (e.tipo === 'aviso' && e.clase === 'resumida') partes.push({ pasos: [], resumida: e })
    else sueltas.push(e)
  }
  const inicios = partes.map((_, i) => (i === 0 ? desde : ultimoCuando(partes[i - 1]?.pasos ?? [])))
  const respuesta = entradas.slice(corte)
  const hayRespuesta = respuesta.some((e) => e.tipo === 'ia')
  return (
    <>
      {partes.map(({ pasos, resumida }, i) => {
        const esUltima = i === partes.length - 1
        return (
          <Fragment key={resumida?.id ?? 'inicio'}>
            {resumida && <Final e={resumida} ruta={ruta} />}
            {pasos.length > 0 && (
              <Proceso
                pasos={pasos}
                plegable={!enCurso && hayRespuesta}
                enVivo={enCurso && esUltima && enMarcha(entradas)}
                duracion={
                  enCurso
                    ? null
                    : duracionDelTramo(esUltima ? [...pasos, ...respuesta] : pasos, inicios[i] ?? null)
                }
              />
            )}
          </Fragment>
        )
      })}
      {sueltas.map((e) => (
        <Final key={e.id} e={e} ruta={ruta} />
      ))}
      {respuesta.map((e) =>
        e.tipo === 'ia' ? (
          <div
            key={e.id}
            className="texto-doc conversacion respuesta-ia"
            // biome-ignore lint/security/noDangerouslySetInnerHtml: lo arma markdown-it en el proceso principal, sin HTML crudo.
            dangerouslySetInnerHTML={{ __html: e.html }}
          />
        ) : e.tipo === 'herramienta' ? null : (
          <Final key={e.id} e={e} ruta={ruta} />
        ),
      )}
    </>
  )
}

/**
 * ¿Lo último es una herramienta (no un subagente, que dice cómo va en su bloque)? Entonces el grupo en marcha dice qué
 * hace y la línea «Trabajando» de abajo no se repite (T-141).
 */
function enMarcha(entradas: readonly Entrada[]): boolean {
  const ultima = entradas.at(-1)
  return ultima?.tipo === 'herramienta' && !ultima.agente
}

/** Un comentario de la Revisión en el hilo: una tarjeta que lo abre (W-R4). */
function TarjetaComentario({ ruta, com }: { ruta: string; com: MensajeComentario }) {
  const abrirComentario = usarEstado((s) => s.abrirComentario)
  return (
    <button
      type="button"
      className="msg-com"
      title={`Abrir ${com.codigo} en Revisión`}
      onClick={() => abrirComentario(ruta, com.codigo)}
    >
      <span className="cab">
        <Icono nombre="revision" />
        <b>Comentario {com.codigo}</b>
        {com.archivo && ` · ${com.archivo.ruta.split('/').at(-1)}:${com.archivo.linea}`}
        <span className="ir" aria-hidden="true">
          <Icono nombre="chev" />
        </span>
      </span>
      <span className="cuerpo">
        <Captura ruta={ruta} codigo={com.codigo} conCaptura />
        <span className="txt">{com.texto}</span>
      </span>
    </button>
  )
}

/**
 * Lo citado en un mensaje mandado. Con su marca (Q-309), una ficha corta como la del cuadro («Diseño Una dirección
 * nueva»), como la llamada a una skill: un clic abre en el visor lo que le llegó a la IA. Sin marca (las de antes),
 * el texto en gris con la línea a la izquierda.
 */
function CitasEnviadas({ citas, etiquetas }: { citas: string[]; etiquetas: (EtiquetaCita | null)[] }) {
  const [visor, ver] = useVisor()
  if (!citas.length) return null
  const conFicha = citas.some((_, i) => etiquetas[i])
  return (
    <>
      {conFicha && (
        <div className="fichas enviadas">
          {citas.map((c, i) => {
            const e = etiquetas[i]
            return (
              e && (
                <button
                  // biome-ignore lint/suspicious/noArrayIndexKey: las citas de un mensaje enviado no cambian de orden.
                  key={i}
                  type="button"
                  className="ficha citado"
                  title="Ver lo que le llegó a la IA"
                  onClick={() => ver({ tipo: 'texto', texto: c, lineas: lineasDe(c) })}
                >
                  <Icono nombre={iconoDeCita(e.tipo)} />
                  <span className="nombre-ficha">
                    {e.tipo} <b>{e.nombre}</b>
                  </span>
                </button>
              )
            )
          })}
        </div>
      )}
      {citas.map(
        (c, i) =>
          !etiquetas[i] && (
            // biome-ignore lint/suspicious/noArrayIndexKey: las citas de un mensaje enviado no cambian de orden.
            <p key={i} className="citado-en-mensaje">
              {c}
            </p>
          ),
      )}
      {visor}
    </>
  )
}

/**
 * Lo que escribió el usuario. Un comentario de la Revisión, enviado desde la extensión o citado desde la sección
 * (R-101), se ve como tarjeta; lo demás citado, como cita arriba de lo escrito.
 */
function MensajePropio({
  ruta,
  texto,
  quien,
  adjuntos,
}: {
  ruta: string
  texto: string
  quien: string
  adjuntos?: AdjuntoVista[] | undefined
}) {
  const com = leerMensaje(texto)
  if (com) return <TarjetaComentario ruta={ruta} com={com} />
  // Lo que fue con el mensaje (PA-5): las fichas arriba del texto, sin ✕.
  const fichas = adjuntos?.length ? <FichasEnviadas ruta={ruta} adjuntos={adjuntos} /> : null
  // Un comando (PA-5): el comando en la letra de los códigos, lo que se le escribió y, después, lo citado.
  if (comandoDe(texto)) {
    const [linea = '', ...resto] = texto.trim().split(/\n{2,}/)
    const cmd = comandoDe(linea)
    const { citas: citadas, etiquetas: rotulos, texto: escrito } = leerCitas(resto.join('\n\n'))
    return (
      <div className="mensaje-yo con-citas" title={quien}>
        {fichas}
        <p>
          <code className="cmd">/{cmd?.nombre}</code>
          {cmd?.resto && ` ${cmd.resto}`}
        </p>
        <CitasEnviadas citas={citadas} etiquetas={rotulos} />
        {escrito.trim() && <p>{escrito}</p>}
      </div>
    )
  }
  // Lo citado al enviar (Q-182) se ve como cita, arriba de lo escrito; con su marca (Q-309), como una ficha corta.
  const { citas, etiquetas, texto: escrito } = leerCitas(texto)
  if (!citas.length)
    return fichas ? (
      <div className="mensaje-yo con-citas" title={quien}>
        {fichas}
        {texto.trim() && <p>{texto}</p>}
      </div>
    ) : (
      <p className="mensaje-yo" title={quien}>
        {texto}
      </p>
    )
  const comentarios = citas.map((c) => leerMensaje(c))
  const otras = citas.filter((_, i) => !comentarios[i])
  const rotulos = etiquetas.filter((_, i) => !comentarios[i])
  return (
    <>
      {comentarios.map((c) => c && <TarjetaComentario key={c.codigo} ruta={ruta} com={c} />)}
      {otras.length > 0 || fichas ? (
        <div className="mensaje-yo con-citas" title={quien}>
          {fichas}
          <CitasEnviadas citas={otras} etiquetas={rotulos} />
          {escrito.trim() && <p>{escrito}</p>}
        </div>
      ) : (
        escrito.trim() && (
          <p className="mensaje-yo" title={quien}>
            {escrito}
          </p>
        )
      )}
    </>
  )
}

/** Lo que Iridium le escribió a la IA: una línea gris; si es de un encargo, se despliega para leerlo entero (T-360). */
function DeIridium({ entrada }: { entrada: Extract<Entrada, { tipo: 'desperto' }> }) {
  const [abierto, setAbierto] = useState(false)
  if (!entrada.entero)
    return (
      <p className="turno linea-aviso llego">
        <Icono nombre="pendientes" />
        {entrada.texto}
      </p>
    )
  return (
    <div className="turno de-iridium" data-abierto={abierto || undefined}>
      <button
        type="button"
        className="linea-aviso llego"
        aria-expanded={abierto}
        onClick={() => setAbierto(!abierto)}
      >
        <Icono nombre="pendientes" />
        <span>{entrada.texto}</span>
        <Icono nombre="chev" />
      </button>
      {abierto && (
        <div
          className="texto-doc conversacion entero"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: lo arma markdown-it en el proceso principal, sin HTML crudo.
          dangerouslySetInnerHTML={{ __html: entrada.entero.html }}
        />
      )}
    </div>
  )
}

/**
 * Los mensajes del hilo. Aparte y memorizados: si no, cada letra del campo redibujaba toda la conversación (con 500
 * mensajes, 51 ms por tecla; hito 8, Defecto 11).
 */
const Turnos = memo(function Turnos({
  turnos,
  ruta,
  trabajando,
}: {
  turnos: Turno[]
  ruta: string
  trabajando: boolean
}) {
  // Lo propio va sin nombre arriba, como en las maquetas: el nombre (AJ-2) y la hora, al pasar el mouse.
  const yo = usarNombre(false)
  return (
    <>
      {turnos.map((t, i) =>
        t.quien === 'evaluador' ? (
          <Evaluador key={t.clave} h={t.entrada} />
        ) : t.quien === 'iridium' ? (
          <DeIridium key={t.clave} entrada={t.entrada} />
        ) : t.quien === 'usuario' ? (
          <div key={t.clave} className="turno usuario">
            <MensajePropio ruta={ruta} texto={t.entrada.texto} adjuntos={t.entrada.adjuntos} quien={yo} />
            {t.entrada.cuando !== null && (
              <time className="hora-mensaje" dateTime={new Date(t.entrada.cuando).toISOString()}>
                {hora(t.entrada.cuando)}
              </time>
            )}
          </div>
        ) : (
          <TurnoIa
            key={t.clave}
            turno={t}
            ruta={ruta}
            enCurso={trabajando && i === turnos.length - 1}
            desde={(() => {
              const antes = turnos[i - 1]
              return antes?.quien === 'usuario' || antes?.quien === 'iridium' ? antes.entrada.cuando : null
            })()}
          />
        ),
      )}
    </>
  )
})

/**
 * Qué animación va al terminar el turno (MS-7): Festeja unos segundos si terminó bien a la vista, Te espera mientras la
 * pregunta que dejó siga sin responder, y si no, Dormida (también si falló o se detuvo).
 */
function useFinDeTurno(
  c: ConversacionVista,
  ficha: FichaSesion | null,
  ruta: string,
  trabajando: boolean,
): Animacion {
  const pendientes = usarEstado((s) => s.pendientes[ruta])
  const sinResponder = usarEstado((s) => tarjetaDe(s.lista, ruta)?.preguntas.sinResponder ?? 0)
  // Lo que pasó en el último turno: desde el último mensaje del usuario o de Iridium.
  const desde = c.entradas.findLastIndex((e) => e.tipo === 'usuario' || e.tipo === 'desperto')
  const ultimo = c.entradas.slice(desde + 1)
  const detenida = ultimo.some((e) => e.tipo === 'aviso' && (e.clase === 'detenida' || e.clase === 'error'))
  const fin = ficha?.estado === 'error' ? 'error' : detenida ? 'detenida' : 'bien'
  const nuevas = ultimo.flatMap((e) => (e.tipo === 'preguntas' ? e.preguntas.map((q) => q.codigo) : []))
  const preguntaSinResponder =
    nuevas.length > 0 &&
    (pendientes?.tipo === 'ok'
      ? pendientes.pendientes.some((p) => nuevas.includes(p.codigo) && p.estado !== 'respondida')
      : sinResponder > 0)
  // Festeja solo si se vio terminar (no al abrir una conversación ya terminada).
  const [recien, setRecien] = useState(false)
  const antes = useRef(trabajando)
  useEffect(() => {
    const termino = antes.current && !trabajando
    antes.current = trabajando
    if (!termino) {
      if (trabajando) setRecien(false)
      return
    }
    setRecien(true)
    const t = window.setTimeout(() => setRecien(false), FESTEJA_MS)
    return () => window.clearTimeout(t)
  }, [trabajando])
  return animacionDelTurno({
    trabajando: false,
    paso: null,
    delegando: false,
    esperando: false,
    fin,
    recien,
    preguntaSinResponder,
  })
}

/**
 * Lo que espera esta conversación con su IA quieta (T-65, T-391): lo que dejó de fondo, el programa que lanzó con
 * `correr` o el turno que pidió (el motor, las pruebas, la carpeta). Null si nada. Los de otro chat no son suyos.
 */
function useEspera(
  ficha: FichaSesion | null,
  ruta: string,
  proyecto: string,
): { texto: string; entero: string; deFondo: boolean } | null {
  const programas = usarEstado((s) => s.programas)
  const ahora = useAhora(proyecto)
  if (ficha?.estado === 'trabajando') return null
  const suyos = programas.filter((p) => mismaCarpeta(p.copia, ruta))
  const ordenes = suyos.map((p) => p.orden)
  if (ficha?.fondo?.length) {
    const todo = [...ficha.fondo, ...ordenes]
    return {
      texto: esperaFondo(todo).replace(/^Espera/, 'Esperando'),
      entero: todo.join('\n\n'),
      deFondo: true,
    }
  }
  if (suyos.length) return { texto: textoEsperaPrograma(suyos), entero: ordenes.join('\n\n'), deFondo: false }
  const turno = ahora?.cola.find((e) => e.copia && mismaCarpeta(e.copia, ruta))?.espera
  if (!turno) return null
  const que = turno.replace(/\.$/, '')
  return {
    texto: `${/^Frenado\b/.test(que) ? que : /^Espera\b/.test(que) ? que.replace(/^Espera/, 'Esperando') : `Esperando: ${que}`}. Sigue sola después.`,
    entero: turno,
    deFondo: false,
  }
}

function Hilo({
  c,
  ficha,
  ruta,
  proyecto,
  vacio,
}: {
  c: ConversacionVista
  ficha: FichaSesion | null
  ruta: string
  /** La carpeta del proyecto: la misma, o la de su copia si es el chat de un frente. */
  proyecto: string
  vacio: ReactNode
}) {
  const ref = useRef<HTMLElement>(null)
  const sumarAnteriores = usarEstado((s) => s.sumarAnteriores)
  const trabajando = ficha?.estado === 'trabajando'
  const turnos = useMemo(() => enTurnos(c.entradas), [c.entradas])
  const ultimaHerramienta = c.entradas.at(-1)?.tipo === 'herramienta' ? c.entradas.at(-1) : null
  // Esperando la PC sin herramienta en marcha (Codex la anuncia recién cuando la tiene, T-234).
  const turnoPc = useTurnoPc()
  const esperaPc = trabajando && esperaLaPc(turnoPc, ruta)
  const mascota = useMascotaElegida()
  const finMascota = useFinDeTurno(c, ficha, ruta, trabajando)
  const espera = useEspera(ficha, ruta, proyecto)

  // Al volver al proyecto, la conversación está donde quedó (H-6); lo nuevo se sigue si estaba al final.
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const pos = posiciones.get(ruta)
    if (!pos || pos.alFinal) el.scrollTop = el.scrollHeight
    else el.scrollTop = pos.arriba
  })
  // Lo que aparece después arriba o abajo (la franja de «Pedir informe») lo achica sin volver a dibujarlo: si estaba al
  // final, sigue al final, y lo último no queda tapado (T-391).
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const alCambiar = new ResizeObserver(() => {
      if (posiciones.get(ruta)?.alFinal ?? true) el.scrollTop = el.scrollHeight
    })
    alCambiar.observe(el)
    return () => alCambiar.disconnect()
  }, [ruta])

  const alDesplazar = () => {
    const el = ref.current
    if (!el) return
    const antes = posiciones.get(ruta)
    // Estaba al final y no subió: lo que cambió es el alto (una franja que aparece justo cuando baja solo), y sigue al
    // final. Si no, lo último quedaba tapado (T-409).
    const sigueAlFinal = antes?.alFinal === true && el.scrollTop >= antes.arriba
    posiciones.set(ruta, {
      arriba: el.scrollTop,
      alFinal: sigueAlFinal || el.scrollHeight - el.scrollTop - el.clientHeight < 40,
    })
  }

  const verAnteriores = async () => {
    const el = ref.current
    const desdeAbajo = el ? el.scrollHeight - el.scrollTop : 0
    sumarAnteriores(ruta, await window.iridium.anteriores(ruta, c.entradas.length))
    requestAnimationFrame(() => {
      if (!el) return
      el.scrollTop = el.scrollHeight - desdeAbajo
      alDesplazar()
    })
  }

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: solo delega los clics de los enlaces de adentro, que ya son enfocables.
    <section
      ref={ref}
      className="hilo"
      data-carpeta={ruta}
      aria-label="Conversación con la IA"
      aria-live="polite"
      onScroll={alDesplazar}
      onClick={(e) => tocarEnlace(e, ruta)}
    >
      {c.anteriores > 0 && (
        <div className="mas-arriba">
          <button type="button" className="boton secundario" onClick={() => void verAnteriores()}>
            Ver mensajes anteriores ({c.anteriores})
          </button>
        </div>
      )}
      {turnos.length === 0 && !trabajando && vacio}
      <Turnos turnos={turnos} ruta={ruta} trabajando={trabajando} />
      {trabajando && !ficha?.reintento && !enMarcha(c.entradas) && (
        <div
          className={mascota ? 'ahora linea-mascota' : 'ahora'}
          role="status"
          data-demo="trabajando"
          data-espera-pc={esperaPc || undefined}
        >
          {mascota && <Mascota mascota={mascota} animacion="pensando" />}
          {(!mascota || esperaPc) && <Icono nombre={esperaPc ? 'reloj' : 'sync'} gira={!esperaPc} />}
          {esperaPc ? (
            textoEsperandoPc(turnoPc.tiene ? nombreQuienPc(turnoPc.tiene) : null)
          ) : (
            <>
              {ficha?.resumiendo ? 'Resumiendo la conversación' : 'Trabajando'}
              {!ficha?.resumiendo &&
                ultimaHerramienta?.tipo === 'herramienta' &&
                ` · ${ultimaHerramienta.accion}${ultimaHerramienta.objeto ? ` ${ultimaHerramienta.objeto}` : ''}`}
            </>
          )}
        </div>
      )}
      {trabajando && ficha?.reintento && (
        // Claude Code no llega a Claude y reintenta solo (Defecto 10): que no parezca que trabaja.
        <div className={mascota ? 'ahora reintentando linea-mascota' : 'ahora reintentando'} role="status">
          {mascota && <Mascota mascota={mascota} animacion="pensando" />}
          <Icono nombre="espera" />
          {ficha.reintento.causa === 'conexion' ? 'Sin conexión con Claude' : 'Claude no responde'}: reintento{' '}
          {ficha.reintento.intento} de {ficha.reintento.maximo}. Puedes esperar o detenerla.
        </div>
      )}
      {espera && (
        // Terminó el turno pero algo suyo sigue (T-65, T-391): cuando termine o le toque, sigue sola.
        // Con una mascota elegida, ella va en lugar de la ruedita, en la consola: lo de fondo es un comando (R-213).
        <div
          className={mascota ? 'ahora esperando linea-mascota' : 'ahora esperando'}
          role="status"
          data-espera-fondo={espera.deFondo || undefined}
          data-espera-programa={!espera.deFondo || undefined}
          title={espera.entero}
        >
          {mascota ? <Mascota mascota={mascota} animacion="consola" /> : <Icono nombre="sync" gira />}
          <span>{espera.texto}</span>
        </div>
      )}
      {mascota && !trabajando && !espera && (
        // Terminado el turno, la mascota queda sola debajo de la respuesta, en el mismo lugar (MS-W1): festeja unos
        // segundos y se duerme, o espera la pregunta que dejó. Decorativa: el final del turno ya lo dice el texto.
        <div className="ahora linea-mascota sola" data-mascota-sola={finMascota}>
          <Mascota mascota={mascota} animacion={finMascota} />
        </div>
      )}
      {!trabajando && <UsarDesdeConversacion ruta={ruta} />}
    </section>
  )
}

/**
 * Otra conversación abierta para leer mientras la IA trabaja (T-256, R-200): sus mensajes, sin la línea de «Trabajando»
 * ni nada que la siga. Muestra las últimas y las anteriores de a tandas, como el hilo; abre al final.
 */
export function HiloLeido({ l, ruta }: { l: ConversacionLeida; ruta: string }) {
  const ref = useRef<HTMLElement>(null)
  const [mostradas, setMostradas] = useState(ENTRADAS_A_LA_VISTA)
  // biome-ignore lint/correctness/useExhaustiveDependencies: otra conversación vuelve a las últimas.
  useEffect(() => setMostradas(ENTRADAS_A_LA_VISTA), [l.id])
  const desde = Math.max(0, l.entradas.length - mostradas)
  const turnos = useMemo(() => enTurnos(l.entradas.slice(desde)), [l.entradas, desde])
  // biome-ignore lint/correctness/useExhaustiveDependencies: al abrir otra, al final.
  useLayoutEffect(() => {
    const el = ref.current
    if (el) el.scrollTop = el.scrollHeight
  }, [l.id])
  const verAnteriores = () => {
    const el = ref.current
    const desdeAbajo = el ? el.scrollHeight - el.scrollTop : 0
    setMostradas((m) => m + ENTRADAS_A_LA_VISTA)
    requestAnimationFrame(() => {
      if (el) el.scrollTop = el.scrollHeight - desdeAbajo
    })
  }
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: solo delega los clics de los enlaces de adentro, que ya son enfocables.
    <section
      ref={ref}
      className="hilo leyendo"
      data-carpeta={ruta}
      aria-label="Conversación abierta para leer"
      onClick={(e) => tocarEnlace(e, ruta)}
    >
      {desde > 0 && (
        <div className="mas-arriba">
          <button type="button" className="boton secundario" onClick={verAnteriores}>
            Ver mensajes anteriores ({desde})
          </button>
        </div>
      )}
      {turnos.length === 0 && <p className="nota">Esta conversación no tiene mensajes para leer.</p>}
      <Turnos turnos={turnos} ruta={ruta} trabajando={false} />
    </section>
  )
}

/** Cuántas entradas muestra de una vez una conversación abierta para leer (las mismas que trae el hilo). */
const ENTRADAS_A_LA_VISTA = 150

/**
 * Las conversaciones anteriores del hilo que se ve (H-17, R-238): las del Director o las de un frente, nunca las de
 * otro; para cambiar de hilo están las pestañas. La más nueva arriba; elegir una la muestra y se continúa. Mientras trabaja la de esta carpeta, las demás se abren para leer (T-256).
 */
/**
 * La última lista de conversaciones de cada carpeta (R-197): al abrir el reloj se ve enseguida y se pone al día
 * por detrás, porque buscarlas (sobre todo las de Codex) puede tardar un par de segundos.
 */
const listasRecordadas = new Map<string, ConversacionAnterior[]>()

function Anteriores({
  ruta,
  actual,
  trabajando,
  leyendo,
  alLeer,
  alVolver,
}: {
  ruta: string
  actual: string | null
  trabajando: boolean
  /** La que está abierta para leer (T-256); null si se ve la del proyecto. */
  leyendo: string | null
  /** Abrir una para leer, sin cambiar la que trabaja (T-256). */
  alLeer: (id: string) => void
  /** Volver a la del proyecto (deja de leer la otra). */
  alVolver: () => void
}) {
  const [lista, setLista] = useState<ConversacionAnterior[] | null>(() => listasRecordadas.get(ruta) ?? null)
  const buscar = useCallback(() => {
    void window.iridium
      .conversacionesAnteriores(ruta)
      .then((l) => {
        listasRecordadas.set(ruta, l)
        setLista(l)
      })
      .catch(() => setLista((antes) => antes ?? []))
  }, [ruta])
  // Se busca al abrir el chat, así la primera vez que se toca el reloj ya está.
  useEffect(() => {
    setLista(listasRecordadas.get(ruta) ?? null)
    buscar()
  }, [ruta, buscar])
  const ponerConversacion = usarEstado((s) => s.ponerConversacion)
  const cambiarVista = usarEstado((s) => s.cambiarVista)
  const nombre = usarEstado(
    (s) => s.lista?.tipo === 'lista' && s.lista.proyectos.find((x) => x.ruta === ruta)?.nombre,
  )
  const elegir = async (id: string) => {
    const r = await window.iridium.elegirConversacion(ruta, id)
    posiciones.delete(ruta)
    cambiarVista(ruta, { enBlanco: false })
    ponerConversacion(r)
    alVolver()
  }
  return (
    <Menu
      clase="anteriores"
      claseBoton="boton solo-icono"
      enLista
      titulo={
        trabajando
          ? 'Conversaciones de este proyecto (mientras la IA trabaja, las otras se abren para leer)'
          : 'Conversaciones anteriores de este proyecto'
      }
      alAbrir={() => {
        setLista(listasRecordadas.get(ruta) ?? null)
        buscar()
      }}
      boton={<Icono nombre="reloj" etiqueta="Conversaciones anteriores" />}
    >
      {(cerrar) => (
        <>
          <h4 className="titulo-menu">Conversaciones{nombre ? ` de ${nombre}` : ''}</h4>
          {!lista && <p className="nota">Buscando…</p>}
          {lista?.length === 0 && <p className="nota">Este proyecto todavía no tiene conversaciones.</p>}
          {lista?.map((c) => (
            <button
              key={c.id}
              type="button"
              role="menuitem"
              className={c.id === (leyendo ?? actual) ? 'actual' : undefined}
              aria-current={c.id === (leyendo ?? actual)}
              title={trabajando && c.id !== actual ? 'Abrirla para leer: la IA sigue en la suya' : undefined}
              onClick={() => {
                cerrar()
                // La del proyecto: deja de leer la otra. Mientras trabaja, las demás se abren para leer (T-256).
                if (c.id === actual) alVolver()
                // La de una copia ya terminada de este frente se lee, no se sigue (PA-9).
                else if (trabajando || c.paralelo) alLeer(c.id)
                else void elegir(c.id)
              }}
            >
              <span className="principal-fila">
                <span className="titulo-fila" title={c.titulo}>
                  {c.titulo}
                </span>
                <span className="detalle">
                  {/* La que empezó Iridium solo lleva el robot, como Frentes con el avance solo (Q-354). */}
                  {c.sola && <Icono nombre="robot" />}
                  {/* La de una copia en paralelo terminada dice de qué frente fue (PA-9). */}
                  {c.paralelo
                    ? 'Copia terminada'
                    : c.origen === 'vscode'
                      ? 'VS Code'
                      : c.sola
                        ? 'Empezada sola'
                        : 'Iridium'}
                  {c.id === actual && !leyendo && ' · abierta'}
                  {c.id === leyendo && ' · leyendo'}
                  {c.trabajando && ' · trabajando ahora'}
                </span>
              </span>
              {c.trabajando && <span className="punto acento" aria-hidden="true" />}
              <time className="meta">{fechaCorta(c.modificada)}</time>
            </button>
          ))}
        </>
      )}
    </Menu>
  )
}

/** De qué se habla en el chat (SK-3): una skill o, desde la Biblioteca, una entrada (BI-2). */
export interface Sobre {
  nombre: string
  quitar: () => void
  /** De entrada, una skill. */
  que?: 'skill' | 'entrada'
}

/** Sin citas: siempre el mismo arreglo, para que el estado no cambie de balde. */
const SIN_CITAS: Cita[] = []
/** Sin adjuntos: siempre el mismo arreglo. */
const SIN_ADJUNTOS: AdjuntoPedido[] = []

/**
 * Apagar al terminar (T-134, D-195): con el ajuste prendido, un botón al lado de Enviar. Al tocarlo ofrece las dos
 * (T-192): Apagar la PC o Cerrar Iridium. Armado, Iridium espera a que la IA trabaje y termine (también lo de fondo, en
 * cualquier proyecto), sin pasar por la IA ni gastar uso; tocarlo de nuevo lo desarma.
 */
function BotonApagar() {
  const visible = usarEstado((s) => s.preferencias.botonApagar)
  const apaga = usarEstado((s) => s.apagar.armado)
  const cierra = usarEstado((s) => s.cerrarAlTerminar.armado)
  if (!visible && !apaga && !cierra) return null
  if (apaga || cierra)
    return (
      <button
        type="button"
        className="boton secundario chico apagar"
        aria-pressed="true"
        title={
          apaga
            ? 'Iridium apaga la PC cuando la IA termine. Tócalo para que no la apague.'
            : 'Iridium se cierra cuando la IA termine. Tócalo para que no se cierre.'
        }
        onClick={() =>
          void (apaga ? window.iridium.ponerApagar(false) : window.iridium.ponerCerrarAlTerminar(false))
        }
      >
        <Icono nombre="apagar" />
        {apaga ? 'Apagar al terminar' : 'Cerrar al terminar'}
        <Icono nombre="x" />
      </button>
    )
  return (
    <Menu
      clase="apagar"
      claseBoton="boton solo-icono chico apagar"
      enLista
      claseLista="arriba"
      titulo="Apagar la PC o cerrar Iridium cuando la IA termine (no gasta uso)"
      boton={<Icono nombre="apagar" etiqueta="Al terminar la IA" />}
    >
      {(cerrar) => (
        <>
          <h4 className="titulo-menu">Cuando la IA termine</h4>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              cerrar()
              void window.iridium.ponerApagar(true)
            }}
          >
            <span className="principal-fila">
              <span className="titulo-fila">Apagar la PC</span>
              <span className="detalle">Cuenta un minuto antes, para que lo puedas frenar</span>
            </span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              cerrar()
              void window.iridium.ponerCerrarAlTerminar(true, true)
            }}
          >
            <span className="principal-fila">
              <span className="titulo-fila">Cerrar Iridium</span>
              <span className="detalle">Las conversaciones quedan guardadas</span>
            </span>
          </button>
        </>
      )}
    </Menu>
  )
}

/** El ícono de la ficha de una cita, por lo que cita (Revisar, Idea, Comentario, Frente). */
function iconoDeCita(
  tipo: string,
): 'revision' | 'idea' | 'comentar' | 'mapa' | 'diseno' | 'marca' | 'biblioteca' | 'ficha' | 'novedades' {
  if (tipo === 'Informe') return 'novedades'
  if (
    tipo === 'Diseño' ||
    tipo === 'Otra versión' ||
    tipo === 'Tres opciones' ||
    tipo === 'Otras tres' ||
    tipo === 'Más como esta' ||
    tipo === 'Mezclar dos' ||
    tipo === 'Dirección nueva'
  )
    return 'diseno'
  // Pasar al framework (T-139): la marca, como en el menú de la tarjeta.
  if (tipo === 'Framework') return 'marca'
  if (tipo === 'Biblioteca' || tipo === 'Estilo' || tipo === 'Animación') return 'biblioteca'
  return tipo === 'Revisar'
    ? 'revision'
    : tipo === 'Idea'
      ? 'idea'
      : tipo === 'Comentario'
        ? 'comentar'
        : tipo === 'Frente' || tipo === 'Encargo'
          ? 'mapa'
          : 'ficha'
}

/** Lo que va al principio del mensaje: `Sobre la skill X` o `Sobre la entrada «X»`. */
function sobreQue(s: Sobre): string {
  return s.que === 'entrada' ? `Sobre la entrada «${s.nombre}»` : `Sobre la skill ${s.nombre}`
}

/**
 * La conversación de un proyecto o un chat que se mira, sin Seguí (no tiene próximo paso) y con su propia bienvenida:
 * `ideas`, el de la vista de Proyectos (D-060, la carpeta Ideas); `skills`, el de la sección Skills (D-068, la carpeta
 * Skills). Con `sobre`, arriba del cuadro dice de qué skill o idea se habla y el mensaje sale con ese nombre
 * (SK-3, IN-2).
 */
export function Conversacion({
  p,
  chat,
  sobre = null,
  en = null,
}: {
  p: TarjetaProyecto
  chat?: 'ideas' | 'skills'
  sobre?: Sobre | null
  /** La carpeta de la copia de un frente en paralelo cuya conversación se ve (PA-7); null = la del proyecto. */
  en?: string | null
}) {
  const general = chat !== undefined
  // Una carpeta simple (W-3, D-095) no tiene `estado.md`: no hay próximo paso que seguir, solo lo que se le pida.
  const simple = !general && p.framework === null
  const comoRetoma = general || simple ? 'al escribirle de nuevo' : 'con Continuar'
  // La del tema propio (T-75) es una carpeta simple con su propio saludo.
  const deTema = usarEstado((s) => p.ruta === rutaTema(s.lista))
  // La de una mascota propia (MS-9), también, con el suyo.
  const deMascota = p.mascota === true
  // La conversación de un frente en paralelo es como cualquier otra, con la carpeta de su copia (PA-7).
  const ruta = en ?? p.ruta
  const copias = useCopias(p.ruta)
  const frenteEn = en ? (copias.find((x) => mismaCarpeta(x.carpeta, en))?.nombre ?? null) : null
  const c = usarEstado((s) => s.conversaciones[ruta])
  const ficha = usarEstado((s) => fichaDe(s.fichas, ruta))
  const ponerConversacion = usarEstado((s) => s.ponerConversacion)
  const cambiarVista = usarEstado((s) => s.cambiarVista)
  const pidioEnBlanco = usarEstado((s) => vistaDe(s.vistas, ruta).enBlanco)
  // Lo escrito y no enviado queda guardado: al cambiar de proyecto y al cerrar Iridium (D-060).
  const texto = usarEstado((s) => s.escritos[ruta] ?? '')
  const escribir = usarEstado((s) => s.escribir)
  const setTexto = (t: string) => escribir(ruta, t)
  const [enviando, setEnviando] = useState(false)
  const paraElCampo = usarEstado((s) => s.paraElCampo[ruta])
  const soltarCampo = usarEstado((s) => s.soltarCampo)
  const citas = usarEstado((s) => s.citas[ruta]) ?? SIN_CITAS
  // Ponerse al día en el chat (T-185, R-150): con novedades del framework sin aplicar, un aviso arriba del cuadro y el
  // pedido citado en una conversación nueva (D-196). No en las copias en paralelo ni con el pedido ya citado.
  const citarPonerseAlDia = usarEstado((s) => s.citarPonerseAlDia)
  const novedades =
    !general && !en && p.problema === null && !p.archivado && p.framework !== null && p.framework !== 'viejo'
      ? (p.framework.novedades ?? [])
      : []
  const yaCitado = citas.some((x) => x.clave === CLAVE_PONERSE_AL_DIA)
  const quitarCita = usarEstado((s) => s.quitarCita)
  // Los adjuntos sin mandar (PA-2, PA-3): se guardan con lo escrito y no se pierden al cambiar de proyecto ni al cerrar.
  const adjuntos = usarEstado((s) => s.adjuntos[ruta]) ?? SIN_ADJUNTOS
  const adjuntar = usarEstado((s) => s.adjuntar)
  /** Las fotos que no se pueden mandar (borde rojo): el mensaje no sale hasta sacarlas. */
  const [noVan, setNoVan] = useState<ReadonlySet<string>>(new Set())
  const alNoVa = useCallback(
    (r: string, noVa: boolean) =>
      setNoVan((antes) => {
        if (antes.has(r) === noVa) return antes
        const despues = new Set(antes)
        if (noVa) despues.add(r)
        else despues.delete(r)
        return despues
      }),
    [],
  )
  /** Una línea arriba del cuadro sobre los adjuntos (los que no entraron, la foto pegada sin fotos en el motor). */
  const [lineaAdjuntos, setLineaAdjuntos] = useState<string | null>(null)
  const [visor, ver] = useVisor()
  const [soltando, setSoltando] = useState(false)
  // La línea de los adjuntos se va al cambiar lo escrito, como la de un comando escondido.
  // biome-ignore lint/correctness/useExhaustiveDependencies: solo cuando cambia lo escrito.
  useEffect(() => setLineaAdjuntos(null), [texto])
  // Antes de mandar, el proyecto se pone al día con GitHub (D-172): lo escrito queda en el cuadro con esta línea y sale
  // solo al terminar. Si no se pudo, se manda igual y la línea dice por qué, hasta que se escriba otra cosa.
  const [lineaGit, setLineaGit] = useState<'esperando' | string | null>(null)
  useEffect(() => {
    if (texto !== '') setLineaGit((l) => (l === 'esperando' ? l : null))
  }, [texto])
  // El cuadro crece con lo que se escribe (hasta un tope, después se desplaza) y vuelve a una línea al enviar.
  const caja = useRef<HTMLTextAreaElement>(null)
  useAltoDelTexto(caja, texto, 0)
  // Los comandos con «/» (PA-1): la lista va mientras el cursor está en el comando del principio; Esc la cierra hasta
  // que cambie lo escrito. Un comando escondido escrito a mano no se manda y dice dónde está eso (D-168).
  // Con Codex no hay comandos con «/» (OA-I3): ni la lista, ni el botón, ni el aviso de los escondidos; lo que se
  // escribe con «/» va como texto. Una conversación nueva es de Codex si el modelo elegido lo es.
  const delMotor = useCapacidades()
  // Un modelo de Codex que hoy no se ofrece (Codex sin sesión o sin él) no cuenta: la conversación va con Claude (OA-I4).
  // Y sin Claude Code, con Codex listo, va con Codex (T-228): la misma cuenta que hace Iridium al abrirla.
  const nuevaConCodex = usarEstado((s) =>
    esDeCodex(
      ajusteParaAbrir(
        s.preferencias.ajustesIa[ruta] ??
          ajustePreferido(s.preferencias.iaPreferida, modelosSabidos(s.motor)),
        s.motor,
      ).modelo,
    ),
  )
  const idAbierta = pidioEnBlanco && ficha?.estado !== 'trabajando' ? null : (c?.id ?? null)
  const conCodex = idAbierta ? esDeCodex(idAbierta) : nuevaConCodex
  const capacidades = useMemo(
    () => (delMotor && conCodex ? { ...delMotor, comandos: false, escondidos: {} } : delMotor),
    [delMotor, conCodex],
  )
  const [cursor, setCursor] = useState<number | null>(null)
  const [cerradaCon, setCerradaCon] = useState<string | null>(null)
  const escondido = capacidades ? escondidoDe(texto, capacidades.escondidos) : null
  const consulta =
    capacidades?.comandos && !escondido && cerradaCon !== texto
      ? consultaDe(texto, cursor ?? texto.length)
      : null
  // Un comando con adjuntos: la lista dice si es de Claude Code, que no los lleva (D-169 › 7).
  const comandoEscrito = capacidades?.comandos ? comandoDe(texto) : null
  const estadoComandos = useListaComandos(
    ruta,
    consulta !== null || (comandoEscrito !== null && adjuntos.length > 0),
  )
  const comandoSinAdjuntos =
    comandoEscrito && adjuntos.length > 0 && estadoComandos.tipo === 'lista'
      ? (estadoComandos.comandos.find(
          (c) =>
            c.origen === 'motor' &&
            [c.nombre, ...c.otrosNombres].some(
              (n) => n.toLowerCase() === comandoEscrito.nombre.toLowerCase(),
            ),
        ) ?? null)
      : null
  const grupos = useMemo(
    () =>
      estadoComandos.tipo === 'lista'
        ? filtrarComandos(estadoComandos.comandos, consulta ?? '', estadoComandos.recientes)
        : [],
    [estadoComandos, consulta],
  )
  const opciones = useMemo(() => grupos.flatMap((g) => g.comandos), [grupos])
  const [marcado, setMarcado] = useState<string | null>(null)
  // Al abrir o al cambiar lo que se busca, la primera marcada; si la lista se puso al día, la marcada sigue si está.
  const marcada = opciones.some((c) => c.nombre === marcado) ? marcado : (opciones[0]?.nombre ?? null)
  // biome-ignore lint/correctness/useExhaustiveDependencies: lo que se busca cambió: la marca vuelve a la primera.
  useEffect(() => setMarcado(null), [consulta])
  const listaAbierta = consulta !== null
  const trabajando = ficha?.estado === 'trabajando'
  const esperandoFondo = !trabajando && (ficha?.fondo?.length ?? 0) > 0
  // Esperando lo de fondo la sesión sigue abierta: elegir otra la cortaría, así que se lee como con la IA trabajando (T-272).
  const ocupada = trabajando || esperandoFondo
  const enBlanco = pidioEnBlanco && !trabajando
  // Otra conversación abierta para leer mientras la IA trabaja (T-256, R-200): no cambia la que trabaja ni el cuadro.
  const [leyendo, setLeyendo] = useState<ConversacionLeida | null>(null)
  const pidiendoLeer = useRef<string | null>(null)
  // biome-ignore lint/correctness/useExhaustiveDependencies: otra carpeta vuelve a la suya.
  useEffect(() => {
    pidiendoLeer.current = null
    setLeyendo(null)
  }, [ruta])
  const leer = async (id: string) => {
    pidiendoLeer.current = id
    const l = await window.iridium.leerConversacion(ruta, id).catch(() => null)
    if (pidiendoLeer.current === id) setLeyendo(l)
  }
  const volverDeLeer = useCallback(() => {
    pidiendoLeer.current = null
    setLeyendo(null)
  }, [])
  /** Con la IA ya terminada, la que se lee pasa a ser la del proyecto y lo que se escriba la sigue (H-17). */
  const seguirLeida = async () => {
    if (!leyendo || ocupada) return
    const r = await window.iridium.elegirConversacion(ruta, leyendo.id)
    posiciones.delete(ruta)
    cambiarVista(ruta, { enBlanco: false })
    ponerConversacion(r)
    volverDeLeer()
    requestAnimationFrame(() => caja.current?.focus())
  }

  // Otra sección dejó un pedido para la IA (Pedírselo a la IA, H-R7): queda escrito, sin enviar.
  useEffect(() => {
    if (paraElCampo === undefined) return
    escribir(ruta, paraElCampo)
    soltarCampo(ruta)
    requestAnimationFrame(() => caja.current?.focus())
  }, [paraElCampo, soltarCampo, escribir, ruta])

  // Otra sección citó algo (Revisar con la IA, Hablar de esta idea; Q-182), aunque ya estuviera: el cursor va al campo
  // para escribir. Al quitar una cita, no.
  const antes = useRef(citas)
  useEffect(() => {
    if (citas !== antes.current && citas.length > 0 && citas.length >= antes.current.length)
      requestAnimationFrame(() => {
        caja.current?.focus()
        // Con muchas, las fichas se deslizan: la que se sumó queda a la vista.
        const fichas = caja.current?.closest('.compositor')?.querySelectorAll('.fichas-compositor > .citado')
        if (fichas?.length) fichas[fichas.length - 1]?.scrollIntoView({ block: 'nearest' })
      })
    antes.current = citas
  }, [citas])

  // Cada vez que se abre el proyecto se mira si la conversación cambió afuera; no manda nada al modelo.
  useEffect(() => {
    let vigente = true
    void window.iridium.abrirConversacion(ruta).then((r) => {
      if (!vigente) return
      const actual = usarEstado.getState().conversaciones[ruta]
      const igual =
        actual &&
        actual.id === r.id &&
        actual.modificada === r.modificada &&
        actual.entradas.length >= r.entradas.length
      if (!igual || actual.usadaAfuera !== r.usadaAfuera)
        ponerConversacion(igual ? { ...r, entradas: actual.entradas, anteriores: actual.anteriores } : r)
    })
    return () => {
      vigente = false
    }
  }, [ruta, ponerConversacion])

  const seguir = async (pedido: { texto?: string; nueva?: boolean; adjuntos?: AdjuntoPedido[] }) => {
    setEnviando(true)
    setLineaGit(null)
    // La línea sale solo si la espera se nota: lo ya mirado contesta enseguida.
    const reloj = setTimeout(() => setLineaGit('esperando'), 200)
    try {
      // Una copia no se pone al día con GitHub: Iridium le trae lo del proyecto antes de cada turno (D-254 › 5).
      const alDia = en ? null : await window.iridium.ponerseAlDia(ruta).catch(() => null)
      clearTimeout(reloj)
      setLineaGit(alDia?.aviso ? `Se mandó sin estar al día con GitHub: ${alDia.aviso}` : null)
      await window.iridium.seguir(ruta, enBlanco ? { ...pedido, nueva: true } : pedido)
      setTexto('')
      quitarCita(ruta)
      // Al mandar, las fichas se van con el mensaje (la foto pegada queda en los datos hasta el próximo arranque).
      if (pedido.adjuntos?.length) adjuntar(ruta, [])
      setLineaAdjuntos(null)
      if (enBlanco) cambiarVista(ruta, { enBlanco: false })
    } finally {
      clearTimeout(reloj)
      setLineaGit((l) => (l === 'esperando' ? null : l))
      setEnviando(false)
    }
  }
  // Nueva deja el cursor en el campo para escribir de una (R-52).
  const abrirEnBlanco = () => {
    cambiarVista(ruta, { enBlanco: true })
    requestAnimationFrame(() => caja.current?.focus())
  }
  /** De una nueva sin empezar a la que estaba, con el modelo que tenía (T-321). */
  const volverALaAnterior = async () => {
    if (c?.id) await window.iridium.elegirConversacion(ruta, c.id).catch(() => null)
    cambiarVista(ruta, { enBlanco: false })
  }
  // Nueva vuelve al modelo preferido (T-229); elegir en el selector un modelo de la otra IA abre una con ese modelo.
  const nueva = () => {
    volverAlPreferido(usarEstado.getState(), ruta)
    abrirEnBlanco()
  }
  // Las citas van al principio del mensaje (Q-182); sin nada escrito, salen solas.
  // Se puede mandar solo con adjuntos, sin texto (PA-2).
  const sinNada = texto.trim() === '' && citas.length === 0 && adjuntos.length === 0
  /** Lo que frena el envío además de un escondido: una foto que no va o un comando de Claude Code con adjuntos. */
  const frenado = noVan.size > 0 || comandoSinAdjuntos !== null
  // Con la cola frenada, primero se la reanuda en Frentes (PA-20); escribirle sigue valiendo.
  const colaFrenada = usarEstado((s) => s.encargos.some((e) => e.frenada && e.proyecto === p.ruta))
  // Con un comando, el comando va primero y lo citado y «Sobre la skill…» después (D-169 › 7).
  const mensaje = () =>
    comandoPrimero(texto, mensajeConCitas(citas, sobre ? sobreQue(sobre) : ''), () =>
      mensajeConCitas(citas, sobre && texto.trim() ? `${sobreQue(sobre)}: ${texto}` : texto),
    )
  /** El pedido con lo escrito y los adjuntos; sin nada, Seguí. */
  const pedido = () => (sinNada ? {} : { texto: mensaje(), ...(adjuntos.length ? { adjuntos } : {}) })
  // Con la IA trabajando, lo escrito sale en el momento (se suma a su turno) o queda en cola y sale solo cuando
  // termina (T-138). Qué pasa sin tocar nada se elige en Ajustes › IA; «Poner en cola», arriba del cuadro, cambia a la
  // otra para ese mensaje (T-198). Vale igual con Claude y con Codex: la cola vive en la ventana.
  const cola = usarEstado((s) => s.cola[ruta]) ?? null
  const encolar = usarEstado((s) => s.encolar)
  const sacarDeCola = usarEstado((s) => s.sacarDeCola)
  const conIaTrabajando = usarEstado((s) => s.preferencias.conIaTrabajando)
  const [otraForma, setOtraForma] = useState(false)
  // La casilla vale para el mensaje que se está escribiendo: al terminar el turno o cambiar de proyecto, vuelve.
  // biome-ignore lint/correctness/useExhaustiveDependencies: se reinicia cuando cambian
  useEffect(() => setOtraForma(false), [trabajando, ruta])
  const aCola = trabajando && (conIaTrabajando === 'cola') !== otraForma
  const enviar = () => {
    if (sinNada || enviando || escondido || frenado) return
    setOtraForma(false)
    if (aCola) {
      encolar(ruta, { texto: mensaje(), adjuntos })
      setTexto('')
      quitarCita(ruta)
      if (adjuntos.length) adjuntar(ruta, [])
      setLineaAdjuntos(null)
      return
    }
    void seguir(pedido())
  }
  /** Resumir la conversación (T-309): va sin tocar lo que haya escrito en el cuadro. Codex no lo tiene. */
  const resumir = capacidades?.comandos
    ? {
        hacer: () => void window.iridium.seguir(ruta, { texto: '/compact' }),
        frenado: trabajando
          ? 'La IA está trabajando: se puede cuando termine'
          : esperandoFondo
            ? 'La IA espera lo que dejó de fondo: se puede cuando termine'
            : enviando
              ? 'Se está mandando un mensaje'
              : null,
      }
    : null
  /** Mandar ahora: con la IA trabajando se suma a lo que está haciendo; si no, sale como un mensaje (T-138). */
  const mandarDeCola = (m: EnCola) => {
    if (!sacarDeCola(ruta, m.id)) return
    void window.iridium.seguir(ruta, enBlanco ? { ...pedidoDe(m), nueva: true } : pedidoDe(m))
    if (enBlanco) cambiarVista(ruta, { enBlanco: false })
  }
  /** Editar: vuelve al cuadro, debajo de lo que haya escrito, con sus adjuntos. */
  const editarDeCola = (m: EnCola) => {
    if (!sacarDeCola(ruta, m.id)) return
    setTexto(textoAlEditar(usarEstado.getState().escritos[ruta] ?? '', m))
    if (m.adjuntos.length) adjuntar(ruta, [...(usarEstado.getState().adjuntos[ruta] ?? []), ...m.adjuntos])
    requestAnimationFrame(() => caja.current?.focus())
  }
  /** Suma adjuntos a los del cuadro: sin fotos en el motor, una foto va como archivo (PA-6); hasta 20. */
  const sumar = (nuevos: AdjuntoPedido[]) => {
    if (nuevos.length === 0) return
    const tipados = capacidades?.fotos
      ? nuevos
      : nuevos.map((a) => (a.tipo === 'foto' ? { tipo: 'archivo' as const, ruta: a.ruta } : a))
    const r = sumarAdjuntos(usarEstado.getState().adjuntos[ruta] ?? [], tipados)
    adjuntar(ruta, r.adjuntos)
    setLineaAdjuntos(
      r.sobran > 0
        ? `Entran hasta ${MAX_ADJUNTOS} adjuntos por mensaje: ${r.sobran === 1 ? 'uno quedó' : `${r.sobran} quedaron`} afuera.`
        : null,
    )
    requestAnimationFrame(() => caja.current?.focus())
  }
  const quitarAdjunto = (i: number) => {
    const quitado = adjuntos[i]
    adjuntar(
      ruta,
      adjuntos.filter((_, j) => j !== i),
    )
    if (quitado && quitado.tipo !== 'pegado') alNoVa(quitado.ruta, false)
    setLineaAdjuntos(null)
  }
  /** El + › Agregar archivos o fotos y Ctrl+U: el selector de Windows, con varios a la vez (PA-2). */
  const elegirAdjuntos = async () => {
    const rutas = await window.iridium.elegirAdjuntos().catch(() => [])
    sumar(rutas.map(adjuntoDeRuta))
  }
  /**
   * El último texto largo pegado como ficha, mientras no se escribió otra cosa: `Ctrl+Z` lo vuelve texto en el cuadro,
   * donde se pegó (PA-4). `antes`, lo escrito en ese momento; `desde` y `hasta`, lo que estaba elegido.
   */
  const ultimoPegado = useRef<{ pegado: AdjuntoPedido; antes: string; desde: number; hasta: number } | null>(
    null,
  )
  const deshacerPegado = (): boolean => {
    const u = ultimoPegado.current
    ultimoPegado.current = null
    const lista = usarEstado.getState().adjuntos[ruta] ?? []
    const i = u ? lista.lastIndexOf(u.pegado) : -1
    if (!u || i === -1 || texto !== u.antes || u.pegado.tipo !== 'pegado') return false
    const nuevo = u.antes.slice(0, u.desde) + u.pegado.texto + u.antes.slice(u.hasta)
    // Más largo de lo que entra en el cuadro: queda como ficha, que se manda igual.
    if (nuevo.length > LARGO_ESCRITO) {
      setLineaAdjuntos('Es demasiado largo para el cuadro: queda como texto pegado.')
      return true
    }
    adjuntar(
      ruta,
      lista.filter((_, j) => j !== i),
    )
    setTexto(nuevo)
    const fin = u.desde + u.pegado.texto.length
    requestAnimationFrame(() => {
      caja.current?.setSelectionRange(fin, fin)
      setCursor(fin)
    })
    return true
  }
  /**
   * Ctrl+V: un texto largo (más de 40 líneas o 2.000 caracteres) es una ficha «Texto pegado» (PA-4); una imagen sin
   * texto, una ficha de foto (PA-3).
   */
  const alPegar = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const datos = e.clipboardData
    const pegadoTexto = datos.getData('text/plain')
    if (pegadoTexto && esPegadoLargo(pegadoTexto)) {
      e.preventDefault()
      if (pegadoTexto.length > PEGADO_MAXIMO) {
        setLineaAdjuntos(
          'Pasa de 1 MB y no entra como texto pegado: guárdalo en un archivo y súmalo con el +.',
        )
        return
      }
      const pegado: AdjuntoPedido = { tipo: 'pegado', texto: pegadoTexto.replace(/\r\n/g, '\n') }
      const c = e.currentTarget
      sumar([pegado])
      if ((usarEstado.getState().adjuntos[ruta] ?? []).includes(pegado))
        ultimoPegado.current = { pegado, antes: texto, desde: c.selectionStart, hasta: c.selectionEnd }
      return
    }
    if (pegadoTexto) return
    const imagen = [...datos.files].find((f) => f.type.startsWith('image/'))
    if (!imagen) return
    e.preventDefault()
    if (!capacidades?.fotos) {
      setLineaAdjuntos('Este motor no recibe fotos pegadas.')
      return
    }
    void imagen
      .arrayBuffer()
      .then((b) => window.iridium.guardarPegada(new Uint8Array(b)))
      .then((r) =>
        r ? sumar([{ tipo: 'foto', ruta: r }]) : setLineaAdjuntos('Eso no es una imagen que se pueda pegar.'),
      )
      .catch(() => setLineaAdjuntos('No se pudo pegar la imagen.'))
  }
  // Arrastrar archivos sobre la conversación (PA-2): el borde punteado y «Suelta para adjuntar»; soltar los suma. Se
  // escucha en el panel entero (el `aside` que la contiene), no solo en el cuadro.
  const cabecera = useRef<HTMLDivElement>(null)
  const sumarSueltos = useRef(sumar)
  sumarSueltos.current = sumar
  useEffect(() => {
    const panel = cabecera.current?.parentElement
    if (!panel) return
    const conArchivos = (e: DragEvent) => e.dataTransfer?.types.includes('Files') ?? false
    const encima = (e: DragEvent) => {
      if (!conArchivos(e)) return
      e.preventDefault()
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy'
      setSoltando(true)
    }
    const sale = (e: DragEvent) => {
      if (!(e.relatedTarget instanceof Node && panel.contains(e.relatedTarget))) setSoltando(false)
    }
    const suelta = (e: DragEvent) => {
      if (!conArchivos(e)) return
      e.preventDefault()
      setSoltando(false)
      const rutas = [...(e.dataTransfer?.files ?? [])]
        .map((f) => window.iridium.rutaDeArchivo(f))
        .filter((r) => r !== '')
      sumarSueltos.current(rutas.map(adjuntoDeRuta))
    }
    panel.addEventListener('dragenter', encima)
    panel.addEventListener('dragover', encima)
    panel.addEventListener('dragleave', sale)
    panel.addEventListener('drop', suelta)
    return () => {
      panel.removeEventListener('dragenter', encima)
      panel.removeEventListener('dragover', encima)
      panel.removeEventListener('dragleave', sale)
      panel.removeEventListener('drop', suelta)
    }
  }, [])
  useEffect(() => {
    cabecera.current?.parentElement?.classList.toggle('soltando', soltando)
  }, [soltando])
  /** Elegir un comando no lo manda: queda «/nombre » con el cursor para escribirle lo que pida (PA-1). */
  const elegirComando = (c: ComandoMotor) => {
    const nuevo = conComando(texto, c.nombre)
    setTexto(nuevo.texto)
    setCursor(nuevo.cursor)
    requestAnimationFrame(() => {
      caja.current?.focus()
      caja.current?.setSelectionRange(nuevo.cursor, nuevo.cursor)
    })
  }
  /** El + › Comandos: la «/» al principio y la lista abierta. */
  const abrirComandos = () => {
    const nuevo = texto.startsWith('/') ? texto : `/${texto ? ` ${texto}` : ''}`
    setTexto(nuevo)
    setCursor(1)
    setCerradaCon(null)
    requestAnimationFrame(() => {
      caja.current?.focus()
      caja.current?.setSelectionRange(1, 1)
    })
  }
  const alTeclado = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (listaAbierta && !e.nativeEvent.isComposing) {
      const i = opciones.findIndex((c) => c.nombre === marcada)
      const n = opciones.length
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && n > 0) {
        e.preventDefault()
        const j = e.key === 'ArrowDown' ? (i + 1) % n : (i - 1 + n) % n
        setMarcado(opciones[j]?.nombre ?? null)
        return
      }
      const elegida = opciones[i]
      if (((e.key === 'Enter' && !e.shiftKey) || e.key === 'Tab') && elegida) {
        e.preventDefault()
        elegirComando(elegida)
        return
      }
      if (e.key === 'Escape') {
        e.preventDefault()
        setCerradaCon(texto)
        return
      }
    }
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      enviar()
      return
    }
    // Ctrl+Z justo después de pegar un texto largo: vuelve al cuadro como texto (PA-4).
    if (e.ctrlKey && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'z' && ultimoPegado.current) {
      if (deshacerPegado()) {
        e.preventDefault()
        return
      }
    }
    // Ctrl+U: agregar archivos o fotos (PA-2).
    if (e.ctrlKey && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'u') {
      e.preventDefault()
      void elegirAdjuntos()
    }
  }

  // El chat de Skills también acompaña a la Biblioteca (D-236): ahí lo que se elige a la izquierda es una entrada.
  const enBiblioteca = usarEstado((s) => s.seccion === 'biblioteca')
  const paso = p.hito?.proximoPaso
  const hayConversacion = !enBlanco && ((c?.entradas.length ?? 0) > 0 || (c?.anteriores ?? 0) > 0)

  const vacio = general ? (
    <div className="sin-conversacion mensaje-ia">
      <div className="quien">
        <Quien ia />
        {enBlanco && ' · conversación nueva'}
      </div>
      {chat === 'skills' && enBiblioteca ? (
        <p className="texto-doc conversacion">
          Pregúntame por lo que sabe la biblioteca, o pídeme que cambie una entrada o que sume una nueva:
          elige una a la izquierda y lo que escribas va sobre ella. Lo que cambie lo usan todos tus proyectos,
          y la versión anterior queda guardada.
        </p>
      ) : chat === 'skills' ? (
        <p className="texto-doc conversacion">
          Pregúntame por una skill o pídeme que la cambie: elígela a la izquierda y lo que escribas va sobre
          ella. Los cambios quedan en la carpeta <code>{p.nombre}</code>, con git, y se pueden deshacer.
        </p>
      ) : (
        <p className="texto-doc conversacion">
          Cuéntame una idea que todavía no sabes dónde va, pídeme que cree un proyecto o pregúntame por varios
          a la vez. Las ideas sueltas quedan en Ideas (<code>{p.nombre}/sueltas.md</code>) hasta que decidamos
          dónde van.
        </p>
      )}
      {enBlanco && (
        <div className="acc">
          <button
            type="button"
            className="boton secundario"
            disabled={enviando}
            onClick={() => void volverALaAnterior()}
          >
            Volver a la anterior
          </button>
        </div>
      )}
    </div>
  ) : (
    <div className="sin-conversacion mensaje-ia">
      <div className="quien">
        <Quien ia />
        {enBlanco && ' · conversación nueva'}
      </div>
      {deTema ? (
        <p className="texto-doc conversacion">
          Cuéntame cómo quieres tu tema: unos colores, un clima, una letra. Lo que guarde en{' '}
          <code>tema.css</code> se ve en el momento, sin reiniciar.
        </p>
      ) : deMascota ? (
        <p className="texto-doc conversacion">
          Cuéntame cómo quieres tu mascota: qué es, cómo se mueve y cómo se llama.
        </p>
      ) : simple ? (
        <p className="texto-doc conversacion">
          Esta carpeta no sigue el framework: no hay un próximo paso. Escríbeme abajo lo que quieras que haga.
        </p>
      ) : colaFrenada ? (
        <p className="texto-doc conversacion">
          Frenaste los encargos: nada empieza hasta que toques <b>Reanudar la cola</b> en Frentes.
        </p>
      ) : (
        <p className="texto-doc conversacion">
          Con <b>Continuar</b> voy a leer <code>docs/estado.md</code> y hacer el próximo paso
          {paso ? ':' : '.'}
        </p>
      )}
      {paso && !colaFrenada && <p className="texto-doc conversacion paso-siguiente">{paso}</p>}
      <div className="acc">
        {!simple && <span className="nota">O escríbeme abajo lo que quieras que haga.</span>}
        {enBlanco && (
          <button
            type="button"
            className="boton secundario"
            disabled={enviando}
            onClick={() => void volverALaAnterior()}
          >
            Volver a la anterior
          </button>
        )}
      </div>
    </div>
  )

  // Un proyecto sin conversación ya está en blanco: Nueva no haría nada, y sin él el título entra entero (Q-248).
  const sinConversacion = !enBlanco && !hayConversacion && chat !== 'skills' && !general
  const titulo = enBlanco
    ? 'Conversación nueva'
    : hayConversacion
      ? (c?.titulo ??
        primerMensaje(c?.entradas ?? []) ??
        (c?.modificada ? `Conversación de ${cuandoFue(c.modificada)}` : 'Conversación de hoy'))
      : chat === 'skills'
        ? enBiblioteca
          ? 'Biblioteca, skills y configuración'
          : 'Skills y configuración de Claude'
        : general
          ? 'Ideas y proyectos'
          : // Sin conversación (T-101, Q-248): un título corto; «Sin conversación todavía» quedaba cortado.
            'Nueva conversación'
  // Sin ruido (D-108): debajo del título, cuándo fue y si se empezó en VS Code o la empezó Iridium, para abrir el
  // período (AR-2) o para avanzar sola (FS-4); lo demás lo dice la conversación.
  const subtitulo =
    !enBlanco && hayConversacion && c
      ? `${mayuscula(c.modificada !== null ? cuandoFue(c.modificada) : 'hoy')}${
          c.arrancada !== null
            ? ` · la empezó Iridium a las ${hora(c.arrancada)} ${c.avance ? 'para avanzar sola' : 'para abrir el período'}`
            : c.origen === 'vscode'
              ? ' · empezada en VS Code'
              : ''
        }${esDeCodex(c.id) ? ' · con Codex' : ''}`
      : null
  // La que se lee (T-256) lleva su título y «Solo lectura» debajo.
  const tituloVisto = leyendo
    ? (leyendo.titulo ?? primerMensaje(leyendo.entradas) ?? 'Conversación sin título')
    : titulo
  const subtituloVisto = leyendo
    ? [
        'Solo lectura',
        leyendo.modificada !== null ? cuandoFue(leyendo.modificada) : null,
        leyendo.deCopia ? `En paralelo · ${leyendo.deCopia} (terminada)` : null,
        esDeCodex(leyendo.id) ? 'con Codex' : null,
      ]
        .filter(Boolean)
        .join(' · ')
    : subtitulo

  return (
    <>
      <div ref={cabecera} className="cab-conv">
        <div className="nombre-conv">
          {tituloVisto && <b title={tituloVisto}>{tituloVisto}</b>}
          {subtituloVisto && <span title={subtituloVisto}>{subtituloVisto}</span>}
        </div>
        <Anteriores
          ruta={ruta}
          actual={enBlanco ? null : (c?.id ?? null)}
          trabajando={ocupada}
          leyendo={leyendo?.id ?? null}
          alLeer={(id) => void leer(id)}
          alVolver={volverDeLeer}
        />
        {!sinConversacion && (
          <button
            type="button"
            className="boton sin-fondo chico nueva-conv"
            disabled={enviando || trabajando || enBlanco}
            // Con el chat angosto va solo con su ícono (T-291): el nombre queda para el lector de pantalla y al pasar
            // el mouse, y el título de la conversación gana ese lugar.
            aria-label="Nueva"
            title={
              general
                ? 'Nueva: abrir una conversación en blanco, que empieza con lo que le escribas'
                : 'Nueva: abrir una conversación en blanco, que empieza con lo que le escribas o con Continuar'
            }
            onClick={() => {
              volverDeLeer()
              nueva()
            }}
          >
            <Icono nombre="mas" />
            <span className="texto-nueva">Nueva</span>
          </button>
        )}
        {!general && !simple && !leyendo && !colaFrenada && (
          <button
            type="button"
            className="boton principal chico"
            data-demo="continuar"
            disabled={enviando || trabajando || frenado}
            title={
              trabajando
                ? 'La IA está trabajando'
                : hayConversacion
                  ? 'Retomar esta conversación: lee docs/estado.md y sigue el próximo paso'
                  : 'La IA lee docs/estado.md y hace el próximo paso'
            }
            onClick={() => void seguir(pedido())}
          >
            <Icono nombre="play" />
            Continuar
          </button>
        )}
      </div>
      {!general && !simple && !en && !leyendo && <InformeDeAvance ruta={ruta} ver={ver} />}
      {en && <AvisoCopia proyecto={p.ruta} carpeta={en} />}
      {leyendo ? (
        <HiloLeido l={leyendo} ruta={ruta} />
      ) : c ? (
        <Hilo
          c={enBlanco ? { ...c, entradas: [], anteriores: 0 } : c}
          ficha={ficha}
          ruta={ruta}
          proyecto={p.ruta}
          vacio={vacio}
        />
      ) : (
        <section className="hilo" aria-label="Conversación con la IA" aria-busy="true">
          <p className="nota cargando">Leyendo la última conversación…</p>
        </section>
      )}

      {!leyendo && c && hayConversacion && !trabajando && (c.contexto?.porcentaje ?? 0) >= CONTEXTO_ALTO && (
        <div className="recuadro aviso retomar contexto-alto" role="note">
          <Icono nombre="espera" />
          <span className="cuerpo-recuadro">
            Contexto al {pc(c.contexto?.porcentaje ?? 0)}: conviene {resumir ? 'resumir o ' : ''}empezar una
            nueva.
          </span>
          {resumir && (
            <button
              type="button"
              className="boton sin-fondo chico"
              disabled={resumir.frenado !== null}
              title={resumir.frenado ?? 'La IA la resume y sigue desde ahí, en esta misma conversación'}
              onClick={resumir.hacer}
            >
              Resumir
            </button>
          )}
          <button type="button" className="boton sin-fondo chico" onClick={nueva}>
            Nueva
          </button>
        </div>
      )}

      {!leyendo && novedades.length > 0 && !trabajando && !yaCitado && (
        <div className="recuadro aviso retomar novedades-chat" role="note">
          <Icono nombre="marca" />
          <span className="cuerpo-recuadro">
            El framework tiene {cuentaNovedades(novedades.length)} sin aplicar en este proyecto: conviene
            ponerse al día.
          </span>
          <button
            type="button"
            className="boton sin-fondo chico"
            title="Deja el pedido citado en una conversación nueva, sin enviar (D-196)"
            onClick={() => citarPonerseAlDia(p.ruta, novedades)}
          >
            Ponerse al día
          </button>
        </div>
      )}

      {!leyendo && c && hayConversacion && !trabajando && c.usadaAfuera !== null && (
        <div className="recuadro aviso retomar usada-afuera" role="note">
          <Icono nombre="espera" />
          <span className="cuerpo-recuadro">
            Esta conversación se usó fuera de Iridium {cuandoFue(c.usadaAfuera)}: puede estar abierta en VS
            Code. Si la sigues aquí, las dos escriben en la misma; con <b>Nueva</b> no se pisan.
          </span>
        </div>
      )}

      {/* Leyendo otra (T-256): en lugar del cuadro, de qué se trata y cómo volver; lo escrito queda guardado. */}
      {leyendo && (
        <div className="recuadro retomar leyendo-otra" role="note">
          <Icono nombre={ocupada ? 'sync' : 'info'} gira={ocupada} />
          <div className="cuerpo-recuadro">
            <span>
              {leyendo.deCopia
                ? 'Solo para leer: es de una copia que ya terminó y no se puede seguir.'
                : trabajando
                  ? 'Solo para leer: la IA sigue trabajando en la otra. Para escribirle, vuelve a esa; cuando termine, puedes seguir esta.'
                  : esperandoFondo
                    ? 'Solo para leer: la IA espera lo que dejó de fondo en la otra y sigue sola cuando termina. Después puedes seguir esta.'
                    : 'Solo para leer. La IA ya terminó: puedes seguir esta conversación o volver a la que trabajaba.'}
            </span>
            <div className="acciones-recuadro">
              <button type="button" className="boton principal chico" onClick={volverDeLeer}>
                {trabajando
                  ? 'Volver a la que trabaja'
                  : esperandoFondo
                    ? 'Volver a la que espera'
                    : 'Volver a la otra'}
              </button>
              {!ocupada && !leyendo.deCopia && (
                <button type="button" className="boton secundario chico" onClick={() => void seguirLeida()}>
                  Seguir esta
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      {/* Una sola línea alrededor (la pieza de las maquetas): lo escrito arriba, el pie abajo. */}
      <div className="compositor" data-demo="compositor" hidden={leyendo !== null}>
        {listaAbierta && (
          <ListaComandos
            estado={estadoComandos}
            grupos={grupos}
            consulta={consulta ?? ''}
            marcado={marcada}
            alElegir={elegirComando}
            alMarcar={setMarcado}
          />
        )}
        {escondido && (
          <LineaEscondido
            nombre={escondido.nombre}
            pisa={escondido.pisa}
            nueva={
              enviando || trabajando
                ? null
                : () => {
                    setTexto('')
                    nueva()
                  }
            }
          />
        )}
        {comandoSinAdjuntos && (
          <div className="linea-cmd" role="note">
            <Icono nombre="info" />
            <span>
              <code>/{comandoSinAdjuntos.nombre}</code>: los comandos de Claude Code no llevan adjuntos.
              Sácalos o mándalos en otro mensaje.
            </span>
          </div>
        )}
        {lineaGit === 'esperando' ? (
          <div className="linea-cmd" role="status">
            <Icono nombre="sync" gira />
            <span>Poniéndose al día con GitHub…</span>
          </div>
        ) : (
          lineaGit && (
            <div className="linea-cmd" role="note">
              <Icono nombre="info" />
              <span>{lineaGit}</span>
            </div>
          )
        )}
        {lineaAdjuntos && (
          <div className="linea-cmd" role="note">
            <Icono nombre="info" />
            <span>{lineaAdjuntos}</span>
          </div>
        )}
        {cola && (
          <ColaDeMensajes
            cola={cola}
            trabajando={trabajando}
            mandar={mandarDeCola}
            editar={editarDeCola}
            quitar={(m) => sacarDeCola(ruta, m.id)}
          />
        )}
        {(sobre || citas.length > 0 || adjuntos.length > 0) && (
          <FichasCompositor
            adjuntos={adjuntos}
            quitar={quitarAdjunto}
            ver={ver}
            alNoVa={alNoVa}
            antes={
              <>
                {sobre && (
                  <FichaCita
                    icono="skills"
                    clase="sobre-skill"
                    titulo={`El mensaje sale con «${sobreQue(sobre)}:» al principio`}
                    quitar={sobre.quitar}
                    textoQuitar={`Que el mensaje no sea sobre esa ${sobre.que ?? 'skill'}`}
                  >
                    Sobre la {sobre.que ?? 'skill'} <b>{sobre.nombre}</b>
                  </FichaCita>
                )}
                {citas.map((c) => (
                  <FichaCita
                    key={c.clave}
                    icono={iconoDeCita(c.tipo)}
                    // La ficha Demo se nombra en el globo del paso 3 sin tocarla: lleva el borde punteado (R-148).
                    clase={c.clave === CITA_DEMO.clave ? 'citado senalado-suave' : 'citado'}
                    titulo={c.texto}
                    quitar={() => quitarCita(ruta, c.clave)}
                    textoQuitar={`Quitar la cita ${c.nombre}`}
                  >
                    {c.tipo} <b>{c.nombre}</b>
                  </FichaCita>
                ))}
              </>
            }
          />
        )}
        {trabajando && !sinNada && (
          <div className="linea-cmd opcion-cola">
            <label className="casilla">
              <input type="checkbox" checked={aCola} onChange={() => setOtraForma((o) => !o)} />
              <span>Poner en cola</span>
            </label>
            <span>{aCola ? 'sale cuando la IA termine' : 'sale ahora: se suma a lo que hace'}</span>
          </div>
        )}
        <textarea
          ref={caja}
          placeholder={
            !trabajando
              ? `Escribe a ${frenteEn ?? 'la IA'}…`
              : conIaTrabajando === 'cola'
                ? 'Escribe lo que sigue: sale cuando la IA termine…'
                : 'Suma algo a lo que está haciendo…'
          }
          aria-label="Mensaje para la IA"
          value={texto}
          onChange={(e) => {
            ultimoPegado.current = null
            setTexto(e.target.value)
            setCursor(e.target.selectionStart)
          }}
          onSelect={(e) => setCursor(e.currentTarget.selectionStart)}
          onKeyDown={alTeclado}
          onPaste={alPegar}
          {...(listaAbierta
            ? {
                'aria-controls': 'lista-comandos',
                ...(marcada ? { 'aria-activedescendant': idOpcion(marcada) } : {}),
              }
            : {})}
        />
        {/* El pie se parte en dos renglones si no entra: Detener nunca tapa el medidor del contexto. */}
        <div className="pie-comp">
          {capacidades && (
            <Menu
              boton={<Icono nombre="mas" />}
              titulo={
                capacidades.comandos
                  ? `Agregar ${capacidades.fotos ? 'archivos, fotos' : 'archivos'} o comandos`
                  : `Agregar ${capacidades.fotos ? 'archivos o fotos' : 'archivos'}`
              }
              claseBoton="boton solo-icono chico"
              clase="del-compositor"
              claseLista="arriba"
            >
              {(cerrar) => (
                <>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      cerrar()
                      void elegirAdjuntos()
                    }}
                  >
                    <Icono nombre="clip" />
                    {capacidades.fotos ? 'Agregar archivos o fotos' : 'Agregar archivos'}
                    <span className="atajo">Ctrl+U</span>
                  </button>
                  {capacidades.comandos && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        cerrar()
                        abrirComandos()
                      }}
                    >
                      <span className="barra-cmd">/</span>
                      Comandos
                      <span className="atajo">/</span>
                    </button>
                  )}
                </>
              )}
            </Menu>
          )}
          <ModeloYEsfuerzo
            ruta={ruta}
            conversacion={enBlanco ? null : (c?.id ?? null)}
            trabajaCon={enBlanco ? null : (c?.ajusteAvance ?? null)}
            alCambiarDeIa={abrirEnBlanco}
          />
          {hayConversacion && c?.contexto && <MedidorContexto contexto={c.contexto} resumir={resumir} />}
          <div className="enviar">
            <BotonApagar />
            {(trabajando || esperandoFondo) && (
              <button
                type="button"
                className="boton secundario chico detener"
                title={
                  trabajando
                    ? `Detener a la IA en el acto (se retoma ${comoRetoma})`
                    : `Cortar lo que dejó de fondo (se retoma ${comoRetoma})`
                }
                onClick={() => void window.iridium.detener(ruta)}
              >
                <Icono nombre="cuadro" />
                Detener
              </button>
            )}
            <button
              type="button"
              className="boton solo-icono chico"
              title={
                aCola
                  ? 'Poner en cola: sale cuando la IA termine (Enter; Shift+Enter, salto de línea)'
                  : 'Enviar (Enter; Shift+Enter, salto de línea)'
              }
              aria-label={aCola ? 'Poner en cola' : 'Enviar'}
              data-demo="enviar"
              disabled={sinNada || enviando || escondido !== null || frenado}
              onClick={enviar}
            >
              <Icono nombre="flecha" />
            </button>
          </div>
        </div>
      </div>
      <div className="soltar" aria-hidden="true">
        Suelta para adjuntar
      </div>
      {visor}
    </>
  )
}
