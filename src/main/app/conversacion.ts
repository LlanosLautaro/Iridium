// Casos de uso de la conversación con la IA (I-2): Seguí y Nueva (H-4), sin esperar al usuario (H-5), Detener
// (H-14) y una sesión por proyecto que sigue aunque no esté a la vista (H-2, H-6, D-015). Recibe el motor y el
// registro de sesiones de afuera: así se prueba con el motor falso.
import { basename } from 'node:path'
import {
  type AdjuntoPedido,
  type AdjuntoVista,
  conAdjuntosDespuesDelComando,
  leerAdjuntos,
  leerAdjuntosDeComando,
  lineasDe,
} from '../../compartido/adjuntos'
import type { AgenteTrabajo } from '../../compartido/agentes'
import { type CapacidadesMotor, type ComandoMotor, comandoDe, escondidoDe } from '../../compartido/comandos'
import { leerPedidoInforme } from '../../compartido/informe'
import {
  type AjusteIa,
  type CambioConversacion,
  type ContextoConversacion,
  type ConversacionAnterior,
  type ConversacionLeida,
  type ConversacionProyecto,
  type Entrada,
  type EstadoMotor,
  esDeCodex,
  esDeGrabada,
  esfuerzoPreferido,
  type FichaSesion,
  type IaPreferida,
  type MemoriaConversacion,
  type PedidoSeguir,
  type PreguntaNueva,
} from '../../compartido/puente'
import { type Aviso, dondeDe, leerMensajeDelControl, mensajeDelControl } from '../core/control'
import { leerDespertar } from '../core/director'
import { enCurso } from '../core/en-curso'
import { esDeEncargos, leerDeEncargos } from '../core/encargos-textos'
import { frenteDeObjeto } from '../core/paralelo'
import {
  type Dicho,
  type DondeSigue,
  delUsuario,
  dondeSigue,
  esResumirDeIridium,
  lineaDeNueva,
  loHablado,
  MENSAJE_RESUMIR,
  MENSAJE_RESUMIR_FRENTE,
  MENSAJES_DEL_USUARIO,
  textoDelRelevo,
} from '../core/relevo'
import { conLugares } from '../core/salud'
import {
  AVISO_DETENIDA,
  conNovedades,
  htmlDeMensaje,
  INSTRUCCION_CENTRO,
  instruccionLoQueEspera,
  type LoQueEspera,
  leerMensajeLoQueLlego,
  MENSAJE_SEGUI,
  mensajeParaLaIa,
  preguntasNuevas,
  seguiConRespuestas,
  sinNovedades,
  tocadaDespues,
  usadaAfuera,
  usoDelCentro,
} from '../core/sesiones'
import type { FinDeTrabajo } from '../core/sonido'
import type { FotoLeida } from '../infra/fotos'
import type { ArchivoSesiones, ResumenSesion } from '../infra/sesiones'
import type {
  ConversacionGuardada,
  EventoMotor,
  FallaMotor,
  FotoMotor,
  MemoriaModelo,
  MensajeMotor,
  Motor,
  SesionMotor,
  UsoMotor,
} from '../motor/motor'
import { conVentana } from '../motor/ventanas'

import type { InformePedido } from './informe'

const SIN_AJUSTE: AjusteIa = { modelo: null, esfuerzo: null }
/** Cuánto se espera, al cerrar la app, a que las sesiones frenadas terminen de guardar su estado (F-6). */
const ESPERA_DETENER_MS = 3000

/** Cuántas entradas se mandan de una vez: lo último al abrir y de a tanto al subir (W-3 › Extremos). */
export const ENTRADAS_POR_VEZ = 150
/** Cuántas conversaciones para atrás se miran al armar lo que se ve y lo que se le cuenta a una nueva (PA-I20). */
const HACIA_ATRAS = 5

export interface DependenciasConversacion {
  motor: Motor
  registro: ArchivoSesiones
  /** Las `Q-n` sin responder del proyecto. */
  preguntas: (ruta: string) => Promise<PreguntaNueva[]>
  alCambio: (cambio: CambioConversacion) => void
  /**
   * Cómo se convierte el texto de la IA en HTML para ese proyecto: con sus códigos y citas como enlaces (F-4).
   * Sin esto, Markdown seguro sin enlaces al proyecto.
   */
  html?: (ruta: string) => Promise<(texto: string) => string>
  /** La instrucción de ese proyecto; sin esto, la del Centro. El chat de la vista de Proyectos tiene otra (D-060). */
  instruccionBase?: (ruta: string) => string
  /** Lo que se suma a la instrucción del Centro al abrir la sesión de ese proyecto (los comentarios abiertos, H-R6). */
  instruccion?: (ruta: string) => Promise<string | null>
  /** De qué proyecto es la carpeta de una copia en paralelo (D-254 › 2); null si no es una copia. */
  proyectoDeCopia?: (ruta: string) => string | null
  /**
   * Lo que espera a la IA en ese proyecto (T-148, D-215): va en la instrucción al abrir la sesión y, si al terminar un
   * turno llegó algo para procesar, se le avisa en la misma conversación. null donde no corre (el chat general, Skills).
   */
  loQueEspera?: (ruta: string) => Promise<LoQueEspera | null>
  /**
   * Lo que pasó con los encargos del proyecto desde el último mensaje (T-339, D-414): va delante del próximo del usuario,
   * y `dicho` lo anota cuando salió. null si no hay nada que contar.
   */
  novedades?: (ruta: string) => Promise<{ texto: string; dicho: () => Promise<void> } | null>
  /**
   * El informe de avance (T-389): la lista de lo que pasó, que viaja con el mensaje que lo pide, y `terminar`, que anota que
   * se recibió. `repetir`: uno anterior.
   */
  informe?: (ruta: string, repetir: number | null) => Promise<InformePedido>
  /** Los encargos del proyecto y sus turnos, para una conversación nueva que sigue a otra (PA-I20). */
  enMarcha?: (ruta: string) => Promise<string | null>
  /** Cómo se llama un modelo para el usuario («Opus 5.6»); null si no se sabe. */
  nombreDelModelo?: (ajuste: AjusteIa) => string | null
  /** El modelo y el esfuerzo que eligió el proyecto (C-58). Sin esto, los de Claude Code. */
  ajuste?: (ruta: string) => Promise<AjusteIa>
  /**
   * Se volvió a una conversación (T-321): su modelo pasa a ser el elegido en ese proyecto; null, ninguno (el preferido).
   */
  alVolver?: (ruta: string, ajuste: AjusteIa | null) => Promise<void>
  /**
   * La IA y los modelos preferidos (T-229): el avance solo trabaja con el esfuerzo preferido de su modelo y, si va con
   * Claude, con el modelo preferido de Claude, nunca con lo elegido en el chat del proyecto. Sin esto, los de Claude Code.
   */
  preferida?: () => Promise<IaPreferida>
  /** El tono de la IA en Iridium (AJ-3, D-065), igual para todos los proyectos. Sin esto, el de Claude Code. */
  tono?: () => Promise<string | null>
  /** Los conectores apagados en Iridium (Capacidades, D-189 › 2): las sesiones nuevas no los cargan. */
  apagados?: () => Promise<string[]>
  /** Si las sesiones nuevas van con el navegador del usuario (Capacidades, D-189 › 4). */
  navegador?: () => Promise<boolean>
  /** «Usar la PC» prendido (D-245): Codex usa la suya, sin Windows-MCP. */
  pcPrendida?: () => Promise<boolean>
  /** Con qué Windows-MCP van las sesiones nuevas (Capacidades, D-189 › 5); null si la PC está apagada o falta instalarla. */
  pc?: () => Promise<{ ejecutable: string } | null>
  /**
   * El estado del motor antes de abrir una sesión: si no estaba listo, lo vuelve a verificar (el usuario pudo
   * iniciar sesión después de abrir la app). Sin esto, se abre siempre.
   */
  motorListo?: () => Promise<EstadoMotor>
  /** Un turno terminó por falta de sesión: el marco tiene que dejar de decir que hay (R-5). */
  alPerderSesion?: () => void
  /** El uso que informa una sesión al terminar cada turno. */
  alUso?: (uso: UsoMotor) => void
  /**
   * El control del proyecto (OR-2): lo mal escrito al terminar un turno, o null si no corre ahí (sin framework, el
   * chat general, el de Skills). Sin esto, no hay control.
   */
  control?: (ruta: string) => Promise<Aviso[] | null>
  /** Si ese chat ofrece Continuar: el general, el de Skills y los demás de Iridium no (AN-I16). Sin esto, sí. */
  conContinuar?: (ruta: string) => boolean
  /** Una sesión avisó que cambió la lista de comandos de su carpeta (PA-1). */
  alComandos?: (ruta: string, comandos: ComandoMotor[]) => void
  /** Se mandó un comando: va a los usados hace poco (PA-1). */
  alComando?: (nombre: string) => void
  /** Lee una foto para mandarla, achicada si pasa los límites del motor (PA-I2). Sin esto, la foto va como archivo. */
  leerFoto?: (ruta: string, limites: NonNullable<CapacidadesMotor['fotos']>) => Promise<FotoLeida>
  /** Si una ruta es de una foto pegada: su nombre en el mensaje es «Imagen pegada». */
  esPegada?: (ruta: string) => boolean
  /**
   * Terminó un turno, después del control (T-52): cómo, cuánto sigue de fondo y si lo tomó el avance solo. El sonido
   * al terminar decide con esto si suena.
   */
  alTerminar?: (ruta: string, fin: FinDeTrabajo) => void
  /** Una línea para el registro del día (errores del motor; nunca el texto de la conversación). */
  registrar?: (texto: string) => void
  /**
   * Las copias en paralelo ya terminadas de un proyecto (PA-9), para leer sus conversaciones; con la carpeta de una
   * copia abierta, las de antes de su mismo frente (R-238).
   * `nombre` es el del frente, como lo dice la tabla de Módulos.
   */
  terminadas?: (ruta: string) => Promise<{ nombre: string; carpeta: string }[]>
  ahora?: () => number
}

interface Proyecto {
  ruta: string
  cargado: boolean
  id: string | null
  origen: ConversacionProyecto['origen']
  titulo: string | null
  /** La conversación que el usuario eligió de las anteriores (H-17); null = la última. */
  elegida: string | null
  /** El texto de la IA en HTML, con los enlaces del proyecto. */
  html: (texto: string) => string
  modificada: number | null
  /** Última vez que el Centro terminó un turno en esta conversación. */
  usoCentro: number | null
  entradas: Entrada[]
  /** El último turno lo cortó el usuario: el próximo mensaje se lo avisa a la IA. */
  detenida: boolean
  /** El turno en marcha es solo de comandos: al terminar, el aviso de «te detuve» sigue pendiente (D-169 › 7). */
  soloComandos: boolean
  sesion: SesionMotor | null
  ficha: FichaSesion | null
  /** Las preguntas sin responder cuando empezó a trabajar: al terminar, las nuevas son las que dejó. */
  antes: ReadonlySet<string>
  /** Los pedidos de un proyecto se atienden de a uno: dos Seguí seguidos no abren dos sesiones. */
  turno: Promise<unknown>
  /** Cuánto contexto lleva la conversación; null si no se sabe todavía. */
  contexto: ContextoConversacion | null
  /** La entrada del control mientras la IA corrige lo que le devolvió (una vez por turno, sin ciclos). */
  controlando: Extract<Entrada, { tipo: 'control' }> | null
  /** El turno terminó y corre el control: la sesión que se cierra mientras tanto no es un error. */
  revisando: boolean
  /**
   * Mientras corría el control, terminó lo de fondo y la IA retomó sola (T-84): el turno no se cierra al terminar el
   * control, sigue trabajando y se revisa cuando termine el que retomó.
   */
  retomo?: boolean
  /** Cuántos mensajes mandó el usuario: si cambia mientras corre el control, ese turno sigue y se revisa después. */
  envios: number
  /** Lo que la IA dejó corriendo de fondo (T-65); va en la ficha mientras haya algo. */
  fondo: string[]
  /** Desde cuándo; se guarda aunque ya no haya nada. */
  fondoDesde: number
  /**
   * Terminó lo de fondo y la IA todavía no retomó (unos segundos, hasta su primera respuesta): sigue ocupada, y una
   * conversación nueva le cortaría la sesión. Se va al retomar o al cerrarse la sesión.
   */
  porRetomar: boolean
  /** La conversación nueva la abrió el arranque (D-149 › 7): la marca va a su resumen cuando Claude Code le da un id. */
  arranque: number | null
  /** La conversación que se muestra la empezó el arranque: cuándo (la línea de debajo del título, AR-2). */
  arrancada: number | null
  /** La empezó el avance solo (frente Frentes, D-178 › 8): la marca `arranque` va con el motivo. */
  avance: boolean
  /**
   * El paso del avance solo que está trabajando, para la tarjeta de Inicio (En paralelo, D-229 › 6); null si no es del
   * avance o si el usuario ya le escribió.
   */
  pasoAvance: string | null
  /**
   * Con qué IA la empezó el avance solo (D-244): con `claude`, un modelo de Codex elegido en el proyecto no cuenta y
   * abre con el de Claude de siempre. null si no es del avance.
   */
  iaAvance: 'claude' | 'codex' | null
  /** El modelo elegido para el avance solo (D-252); null, el de Claude del proyecto. */
  modeloAvance: string | null
  /**
   * Con qué modelo y esfuerzo trabaja de verdad la conversación del avance solo (T-268): el selector lo muestra en vez
   * del elegido en el chat. null si no es del avance, o desde que el usuario elige otro en esa conversación.
   */
  ajusteAvance: AjusteIa | null
  /** Con qué se abrió su sesión (T-321): se guarda con la conversación en cuanto la IA le da un id. */
  ajusteUsado: AjusteIa | null
  /**
   * El frente donde trabaja (T-181): el del paso del avance solo al empezar, y después el del último documento de un
   * frente que tocó. Va en la ficha mientras trabaja; se olvida con otra conversación.
   */
  frente: string | null
  /** El último turno se cortó (la detuviste, falló o Iridium se cerró): lo que ya probó está solo en ella. */
  aMedias: boolean
  /** La anterior, si Iridium abrió esta para seguirla (PA-I20): se guarda cuando la IA le da un id. */
  sigueDe: { id: string; modelo: string | null } | null
  /** El informe de avance que está escribiendo (T-389), con lo que lleva dicho; se anota si el turno termina bien. */
  informe: (InformePedido & { dicho: string[] }) | null
  /** El usuario escribió en este turno: un informe pedido por la IA sola no cuenta como recibido. */
  loPidioElUsuario: boolean
  /** Cuántos turnos terminaron: para saber si sigue siendo el mismo. */
  turnos: number
  /** Lo que se le manda en cuanto termine de resumirse (PA-I20). */
  trasResumir: { mensaje: string; linea: Entrada | null; dicho: () => Promise<void> } | null
}

/**
 * El arranque o el avance solo quiso abrir una conversación nueva y la IA del proyecto ya trabaja (o está por retomar):
 * no se abrió nada, y quien la pidió no la cuenta como empezada.
 */
export class IaOcupada extends Error {
  constructor() {
    super('la IA de ese proyecto ya está trabajando')
  }
}

export class Conversaciones {
  private readonly proyectos = new Map<string, Proyecto>()
  /** El contexto de cada conversación que se leyó o que informó una sesión, por id. */
  private readonly contextos = new Map<string, ContextoConversacion>()
  private readonly pidiendoContexto = new Set<string>()
  /** Lo que se guarda al terminar cada turno: al cerrar la app se espera (F-6). */
  private readonly guardando = new Set<Promise<unknown>>()
  private siguiente = 1
  private readonly ahora: () => number
  private readonly enLugar = conLugares(2)

  constructor(private readonly d: DependenciasConversacion) {
    this.ahora = d.ahora ?? Date.now
  }

  private proyecto(ruta: string): Proyecto {
    let p = this.proyectos.get(ruta)
    if (!p) {
      p = {
        ruta,
        cargado: false,
        id: null,
        origen: null,
        titulo: null,
        elegida: null,
        html: htmlDeMensaje,
        modificada: null,
        usoCentro: null,
        entradas: [],
        detenida: false,
        soloComandos: false,
        sesion: null,
        ficha: null,
        antes: new Set(),
        turno: Promise.resolve(),
        contexto: null,
        controlando: null,
        revisando: false,
        envios: 0,
        fondo: [],
        fondoDesde: 0,
        porRetomar: false,
        arranque: null,
        arrancada: null,
        avance: false,
        pasoAvance: null,
        iaAvance: null,
        modeloAvance: null,
        ajusteAvance: null,
        ajusteUsado: null,
        frente: null,
        aMedias: false,
        sigueDe: null,
        informe: null,
        loPidioElUsuario: false,
        turnos: 0,
        trasResumir: null,
      }
      this.proyectos.set(ruta, p)
    }
    return p
  }

  /** De a un pedido por proyecto. */
  private enFila<T>(p: Proyecto, f: () => Promise<T>): Promise<T> {
    const r = p.turno.then(f, f)
    p.turno = r.catch(() => {})
    return r
  }

  private id(): string {
    return `e${this.siguiente++}`
  }

  /** La línea gris de un mensaje que escribió Iridium: al chat (D-416) o a un frente (T-360); null si es otro. */
  private lineaDeIridium(p: Proyecto, texto: string, cuando: number | null): Entrada | null {
    const suyo = leerDeEncargos(texto)
    if (!suyo) {
      const cuenta = leerDespertar(texto)
      return cuenta === null ? null : { tipo: 'desperto', id: this.id(), texto: cuenta, cuando }
    }
    const entero = { texto: suyo.entero, html: p.html(suyo.entero) }
    return { tipo: 'desperto', id: this.id(), texto: suyo.linea, cuando, entero }
  }

  private entradaDe(p: Proyecto, m: MensajeMotor): Entrada {
    switch (m.tipo) {
      case 'usuario': {
        const llego = leerMensajeLoQueLlego(m.texto)
        if (llego) return { tipo: 'llego', id: this.id(), codigos: llego }
        const control = leerMensajeDelControl(m.texto)
        if (control)
          return {
            tipo: 'control',
            id: this.id(),
            avisos: control.map((a) => ({ ...a, quedo: null })),
            corrigiendo: false,
          }
        const escrito = sinNovedades(m.texto)
        const crudo = escrito.startsWith(AVISO_DETENIDA)
          ? escrito.slice(AVISO_DETENIDA.length).trim()
          : escrito
        const desperto = this.lineaDeIridium(p, crudo, m.cuando)
        if (desperto) return desperto
        // Los adjuntos (PA-5): los bloques de Iridium del principio (después del comando, si empieza con uno) y las fotos.
        const comando = comandoDe(crudo) !== null
        const leidos = comando ? leerAdjuntosDeComando(crudo) : { comando: '', ...leerAdjuntos(crudo) }
        const texto = comando
          ? [leidos.comando, leidos.texto.trim()].filter(Boolean).join('\n\n')
          : leidos.texto
        const adjuntos: AdjuntoVista[] = [
          ...(m.fotos ?? []).map((f) => ({
            tipo: 'foto' as const,
            src: `data:${f.medio};base64,${f.datos}`,
            nombre: null,
          })),
          ...leidos.archivos.map((ruta) => ({ tipo: 'archivo' as const, ruta })),
          ...leidos.pegados.map((p) => ({ tipo: 'pegado' as const, ...p })),
        ]
        return {
          tipo: 'usuario',
          id: this.id(),
          texto,
          cuando: m.cuando,
          ...(adjuntos.length ? { adjuntos } : {}),
        }
      }
      case 'ia':
        return {
          tipo: 'ia',
          id: this.id(),
          html: p.html(m.texto),
          cuando: m.cuando,
          ...(m.final ? { final: true } : {}),
        }
      case 'herramienta':
        return {
          tipo: 'herramienta',
          id: this.id(),
          accion: m.accion,
          objeto: m.objeto,
          ...(m.ahora ? { ahora: m.ahora } : {}),
          ...(m.agente ? { agente: agenteParaVer(m.agente, p.html) } : {}),
        }
      case 'detenida':
        return { tipo: 'aviso', id: this.id(), clase: 'detenida', texto: 'Detuviste a la IA.' }
      case 'resumida':
        return {
          tipo: 'aviso',
          id: this.id(),
          clase: 'resumida',
          texto: 'Conversación resumida: la IA sigue desde el resumen y puede no recordar detalles de antes.',
        }
    }
  }

  /**
   * Lee una conversación guardada, de a dos como mucho en todo Iridium: una de 60 MB ocupa unas cinco veces eso
   * mientras se lee, y varios frentes que abren la suya juntos llenaban la memoria (T-455).
   */
  private mensajes(carpeta: string, id: string): Promise<MensajeMotor[]> {
    return this.enLugar(() =>
      enCurso.llevar(`conversación guardada de ${basename(carpeta)}`, () =>
        this.d.motor.mensajes(carpeta, id),
      ),
    )
  }

  /** Los mensajes guardados como se ven: el pedido de resumir que mandó Iridium no es de nadie. */
  private entradasDe(p: Proyecto, mensajes: readonly MensajeMotor[]): Entrada[] {
    return mensajes
      .filter((m) => m.tipo !== 'usuario' || !esResumirDeIridium(m.texto))
      .map((m) => this.entradaDe(p, m))
  }

  private lineaNueva(modelo: string | null): Entrada {
    return { tipo: 'aviso', id: this.id(), clase: 'nueva', texto: lineaDeNueva(modelo) }
  }

  /** Lo de las conversaciones que esta sigue (PA-I20), cada una con su línea: para el usuario son una sola. */
  private async entradasDeAntes(
    p: Proyecto,
    sigueDe: ResumenSesion['sigueDe'],
    carpeta = p.ruta,
  ): Promise<Entrada[]> {
    let entradas: Entrada[] = []
    let anterior = sigueDe
    for (let i = 0; anterior && i < HACIA_ATRAS && entradas.length < 2 * ENTRADAS_POR_VEZ; i++) {
      const mensajes = await this.mensajes(carpeta, anterior.id).catch(() => [])
      entradas = [...this.entradasDe(p, mensajes), this.lineaNueva(anterior.modelo), ...entradas]
      anterior = (await this.d.registro.de(anterior.id))?.sigueDe
    }
    return entradas
  }

  /** La que sigue a otra conserva el título de la primera: para el usuario es la misma (PA-I20). */
  private async tituloDe(
    c: { titulo: string | null },
    lista: readonly ConversacionGuardada[],
    sigueDe: ResumenSesion['sigueDe'],
  ): Promise<string | null> {
    let titulo = c.titulo
    let primera = sigueDe
    for (let i = 0; primera && i < HACIA_ATRAS; i++) {
      const id = primera.id
      titulo = lista.find((x) => x.id === id)?.titulo ?? titulo
      primera = (await this.d.registro.de(id))?.sigueDe
    }
    return titulo
  }

  /** En qué conversación conviene seguir ahora la de este proyecto, según lo que cuesta retomarla (PA-I20). */
  private async dondeSigue(p: Proyecto, frente?: { entrePartes: boolean }): Promise<DondeSigue> {
    if (!p.id || esDeGrabada(p.id)) return 'sigue'
    const c = p.contexto ?? (await this.contextoGuardado(p, p.id))
    return dondeSigue(
      {
        usados: c?.usados ?? null,
        ultimoPedido: c?.ultimoPedido ?? p.usoCentro ?? p.modificada,
        cacheMs: c?.cacheMs ?? null,
        codex: esDeCodex(p.id),
        aMedias: p.aMedias || p.detenida,
        completa: await this.conCompleta(p, p.id),
      },
      this.ahora(),
      frente,
    )
  }

  /** Lo que se le cuenta a la conversación nueva: lo último que hablaron y los encargos. */
  private async relevo(ruta: string, desde: string, encargo?: string): Promise<string> {
    let dichos: Dicho[] = []
    let id: string | undefined = desde
    // Lo último que pidió el usuario puede haber quedado varias conversaciones atrás.
    for (let i = 0; id && i < HACIA_ATRAS && delUsuario(dichos) < MENSAJES_DEL_USUARIO; i++) {
      dichos = [...loHablado(await this.mensajes(ruta, id).catch(() => [])), ...dichos]
      id = (await this.d.registro.de(id))?.sigueDe?.id
    }
    return textoDelRelevo(dichos, (await this.d.enMarcha?.(ruta).catch(() => null)) ?? null, encargo)
  }

  private emitir(p: Proyecto, entradas: Entrada[], reiniciar = false): void {
    p.entradas.push(...entradas)
    this.d.alCambio({
      ruta: p.ruta,
      id: p.id,
      reiniciar,
      ...(reiniciar ? { arrancada: p.arrancada, avance: p.avance } : {}),
      ajusteAvance: p.ajusteAvance,
      entradas,
      ficha: this.ficha(p),
      contexto: p.contexto,
    })
  }

  /**
   * La ficha con lo que sigue de fondo, si hay algo (T-65). Mientras haya algo de fondo hay ficha, aunque la de la
   * sesión se haya cerrado: la pestaña dice «Esperando» hasta que termine (T-84).
   */
  private ficha(p: Proyecto): FichaSesion | null {
    const trabaja = p.ficha?.estado === 'trabajando'
    const deProyecto = this.d.proyectoDeCopia?.(p.ruta) ?? null
    const avance = {
      ...(p.pasoAvance !== null && trabaja ? { avance: p.pasoAvance } : {}),
      ...(p.frente !== null && trabaja ? { frente: p.frente } : {}),
      ...(deProyecto ? { deProyecto } : {}),
    }
    if (p.fondo.length === 0) return p.ficha && { ...p.ficha, ...avance }
    const base = p.ficha ?? { ruta: p.ruta, estado: 'terminada' as const, preguntas: [], motivo: null }
    return { ...base, ...avance, fondo: p.fondo, fondoDesde: p.fondoDesde }
  }

  /** Lee el contexto de la conversación sin mandar nada (una vez por conversación) y lo avisa cuando llega. */
  private leerContexto(p: Proyecto): void {
    const id = p.id
    if (!id || p.contexto || this.pidiendoContexto.has(id)) return
    this.pidiendoContexto.add(id)
    void this.contextoGuardado(p, id).then((c) => {
      this.pidiendoContexto.delete(id)
      if (!c) return
      // Del historial no se sabe cuándo fue el último pedido: es cuando se escribió la conversación por última vez.
      if (c.ultimoPedido === null && p.id === id) c.ultimoPedido = p.modificada
      if (!this.contextos.has(id)) this.contextos.set(id, c)
      if (p.id !== id || p.contexto) return
      p.contexto = this.contextos.get(id) ?? c
      this.emitir(p, [])
    })
  }

  /** Si esa conversación va con la memoria completa (T-448). Las del avance solo y las de un frente, nunca (D-481). */
  private async conCompleta(p: Proyecto, id: string | null): Promise<boolean> {
    if (!id || p.avance || this.d.proyectoDeCopia?.(p.ruta)) return false
    return (await this.d.registro.de(id))?.memoriaCompleta === true
  }

  private async memoriaDe(modelo: string | null): Promise<MemoriaModelo | null> {
    return (await this.d.motor.memoria?.(modelo).catch(() => null)) ?? null
  }

  /** El contexto de una guardada, sobre el máximo con el que trabaja ella y no sobre el normal de su modelo. */
  private async contextoGuardado(p: Proyecto, id: string): Promise<ContextoConversacion | null> {
    const c = await this.d.motor.contexto(p.ruta, id).catch(() => null)
    if (!c || !(await this.conCompleta(p, id))) return c
    const m = await this.memoriaDe((await this.d.registro.de(id))?.ajuste?.modelo ?? null)
    return m ? conVentana(c, m.maximo) : c
  }

  /** La memoria de una conversación, para el detalle del contexto; null si no se puede elegir. */
  async memoria(ruta: string, id: string, modelo: string | null): Promise<MemoriaConversacion | null> {
    const p = this.proyecto(ruta)
    if (esDeCodex(id) || esDeGrabada(id) || p.avance || this.d.proyectoDeCopia?.(ruta)) return null
    const m = await this.memoriaDe(modelo)
    if (!m || m.maximo <= m.normal) return null
    return { ...m, completa: await this.conCompleta(p, id) }
  }

  /** Prende o apaga la memoria completa de una conversación: vale desde su próximo mensaje. */
  async ponerMemoria(
    ruta: string,
    id: string,
    modelo: string | null,
    completa: boolean,
  ): Promise<MemoriaConversacion | null> {
    const m = await this.memoria(ruta, id, modelo)
    if (!m) return null
    const p = this.proyecto(ruta)
    await this.d.registro.guardar(id, this.resumenInicial(p, 'afuera'), { memoriaCompleta: completa })
    this.reabrir(ruta)
    // Mientras trabaja, la cuenta sigue siendo la de esa sesión: cambia al cerrarse.
    if (!p.sesion) this.ponerMaximo(p, id, completa ? m.maximo : m.normal)
    return { ...m, completa }
  }

  /** La cuenta de una conversación sobre otro máximo, también la guardada. */
  private ponerMaximo(p: Proyecto, id: string, maximo: number): void {
    const antes = this.contextos.get(id) ?? (p.id === id ? p.contexto : null)
    if (!antes || antes.maximo === maximo) return
    const contexto = conVentana(antes, maximo)
    this.contextos.set(id, contexto)
    void this.d.registro.guardar(id, this.resumenInicial(p, 'afuera'), { contexto }).catch(() => {})
    if (p.id !== id) return
    p.contexto = contexto
    this.emitir(p, [])
  }

  /**
   * Se cerró la sesión o se eligió otro modelo: si se tocó su memoria, la cuenta pasa al máximo con el que va a seguir
   * (T-448). Con un modelo que no llega a más, el suyo, aunque la tenga prendida.
   */
  private async alDiaConSuMemoria(p: Proyecto, id: string | null): Promise<void> {
    if (!id || p.sesion || esDeCodex(id) || esDeGrabada(id)) return
    const ficha = await this.d.registro.de(id)
    if (ficha?.memoriaCompleta === undefined) return
    const m = await this.memoriaDe((ficha.ajuste ?? p.ajusteUsado)?.modelo ?? null)
    const completa = await this.conCompleta(p, id)
    if (m && !p.sesion) this.ponerMaximo(p, id, completa ? m.maximo : m.normal)
  }

  /**
   * El plan no deja pasar de lo normal (T-448): la conversación vuelve a lo normal y lo dice. Solo si estaba ahí; antes,
   * el error es de otra cosa.
   */
  private async volverALoNormal(p: Proyecto): Promise<void> {
    const id = p.id
    const usados = p.contexto?.usados ?? 0
    const modelo = p.ajusteUsado?.modelo ?? null
    const m = await this.memoriaDe(modelo)
    // El pedido que se pasa es el siguiente al último que se contó.
    if (!id || !m || usados < m.normal * 0.9 || !(await this.conCompleta(p, id))) return
    await this.ponerMemoria(p.ruta, id, modelo, false)
    if (p.id !== id) return
    this.emitir(p, [
      {
        tipo: 'aviso',
        id: this.id(),
        clase: 'error',
        texto:
          'Claude no dejó seguir con la memoria completa. Esta conversación volvió a lo normal: se resume en el próximo mensaje.',
      },
    ])
  }

  private trabajando(p: Proyecto): boolean {
    return p.ficha?.estado === 'trabajando'
  }

  /** Trabaja, espera lo que dejó de fondo o está por retomar. */
  private ocupada(p: Proyecto): boolean {
    return this.trabajando(p) || p.fondo.length > 0 || p.porRetomar
  }

  /** Los enlaces del proyecto para el texto de la IA, al día con sus documentos. */
  private async prepararHtml(p: Proyecto): Promise<void> {
    if (!this.d.html) return
    try {
      p.html = await this.d.html(p.ruta)
    } catch {
      p.html = htmlDeMensaje
    }
  }

  /**
   * Lee la última conversación del proyecto (o la que eligió el usuario), salvo que sea la que ya tiene en memoria y
   * nadie la tocó afuera.
   */
  private async cargar(p: Proyecto): Promise<void> {
    if (p.sesion || this.trabajando(p)) return
    let ultima: { id: string; modificada: number; titulo: string | null } | undefined
    let lista: ConversacionGuardada[] = []
    try {
      lista = await this.d.motor.conversaciones(p.ruta)
      ultima = p.elegida ? lista.find((c) => c.id === p.elegida) : undefined
      ultima ??= lista[0]
    } catch {
      if (p.cargado) return
    }
    const antes = p.id
    p.frente = null
    if (ultima) p.titulo = await this.tituloDe(ultima, lista, (await this.d.registro.de(ultima.id))?.sigueDe)
    if (p.cargado && ultima?.id === p.id) {
      if (ultima.modificada === p.modificada || !tocadaDespues(ultima.modificada, p.usoCentro)) return
    }
    p.cargado = true
    if (!ultima) {
      Object.assign(p, {
        id: null,
        origen: null,
        arrancada: null,
        avance: false,
        pasoAvance: null,
        titulo: null,
        elegida: null,
        modificada: null,
        usoCentro: null,
        entradas: [],
        detenida: false,
        contexto: null,
        controlando: null,
        revisando: false,
        envios: 0,
        aMedias: false,
        sigueDe: null,
      })
      return
    }
    await this.prepararHtml(p)
    let mensajes: MensajeMotor[] = []
    try {
      mensajes = await this.mensajes(p.ruta, ultima.id)
    } catch {
      // Un historial que no se puede leer: se muestra vacío y Seguí lo retoma igual.
    }
    const resumen = await this.d.registro.de(ultima.id)
    p.id = ultima.id
    p.modificada = ultima.modificada
    p.origen = resumen?.empezadaEn === 'iridium' ? 'iridium' : 'vscode'
    p.arrancada = resumen?.arranque ?? null
    p.avance = p.arrancada !== null && resumen?.motivo === 'avance'
    p.ajusteAvance = null
    p.usoCentro = usoDelCentro(resumen, ultima.modificada)
    p.titulo = await this.tituloDe(ultima, lista, resumen?.sigueDe)
    p.sigueDe = null
    p.aMedias =
      resumen?.enCurso === true || resumen?.ultimoEstado === 'detenida' || resumen?.ultimoEstado === 'error'
    // Un turno que quedó a medias porque Iridium se cerró (T-184): desde ahora, lo que se escriba después sí es de afuera.
    if (resumen?.enCurso && !this.trabajando(p))
      void this.d.registro
        .guardar(ultima.id, resumen, { ultimoUso: p.usoCentro, enCurso: false })
        .catch(() => {})
    p.detenida = resumen?.detenida ?? false
    p.entradas = [...(await this.entradasDeAntes(p, resumen?.sigueDe)), ...this.entradasDe(p, mensajes)]
    // El guardado al terminar el último turno, con su desglose, si nadie siguió la conversación después (R-89).
    const guardado =
      resumen?.contexto && !tocadaDespues(ultima.modificada, p.usoCentro) ? resumen.contexto : null
    if (guardado && !this.contextos.has(ultima.id)) this.contextos.set(ultima.id, guardado)
    p.contexto = this.contextos.get(ultima.id) ?? null
    // Apareció otra (al abrir Iridium, por ejemplo): con su modelo, si se sabe cuál. La elegida lo pone `elegir`.
    if (p.id !== antes && !p.elegida && resumen?.ajuste) await this.volverA(p, resumen.ajuste)
  }

  /** El modelo de la conversación a la vista vuelve con ella (T-321), también en la sesión que siga abierta. */
  private async volverA(p: Proyecto, ajuste: AjusteIa | null): Promise<void> {
    // La versión grabada de la demo no tiene modelo que recordar.
    if (esDeGrabada(p.id) || !this.d.alVolver) return
    try {
      await this.d.alVolver(p.ruta, ajuste)
      if (p.sesion && this.d.ajuste) p.sesion.ajustar(await this.d.ajuste(p.ruta))
    } catch {
      // Sin poder guardarlo, sigue el que estaba: el selector lo muestra.
    }
  }

  /**
   * Guarda con qué modelo sigue una conversación (T-321). Uno de la otra IA no es suyo: elegirlo empieza otra (D-241).
   */
  async recordar(ruta: string, id: string, ajuste: AjusteIa): Promise<void> {
    if (!esDeEsa(id, ajuste)) return
    const antes = (await this.d.registro.de(id))?.ajuste
    if (antes?.modelo === ajuste.modelo && antes.esfuerzo === ajuste.esfuerzo) return
    await this.d.registro.guardar(id, this.resumenInicial(this.proyecto(ruta), 'afuera'), { ajuste })
    await this.alDiaConSuMemoria(this.proyecto(ruta), id)
  }

  /** La conversación del proyecto para mostrarla. No manda nada al modelo (D-020). */
  abrir(ruta: string): Promise<ConversacionProyecto> {
    const p = this.proyecto(ruta)
    return this.enFila(p, () => this.vista(p))
  }

  private async vista(p: Proyecto): Promise<ConversacionProyecto> {
    await this.cargar(p)
    const enMarcha = p.sesion !== null || this.trabajando(p)
    const afuera =
      enMarcha || p.modificada === null ? null : usadaAfuera(p.modificada, p.usoCentro, this.ahora())
    const desde = Math.max(0, p.entradas.length - ENTRADAS_POR_VEZ)
    if (!enMarcha) this.leerContexto(p)
    return {
      ruta: p.ruta,
      id: p.id,
      origen: p.origen,
      arrancada: p.arrancada,
      avance: p.avance,
      ajusteAvance: p.ajusteAvance,
      titulo: p.titulo,
      modificada: p.modificada,
      usadaAfuera: afuera,
      entradas: p.entradas.slice(desde),
      anteriores: desde,
      ficha: this.ficha(p),
      contexto: p.contexto,
    }
  }

  /** La conversación `id` de una copia en paralelo terminada del proyecto, con su copia; null si no es de una. */
  private async deCopiaTerminada(
    ruta: string,
    id: string,
  ): Promise<{ conversacion: ConversacionGuardada; copia: { nombre: string; carpeta: string } } | null> {
    for (const { copia, lista } of await this.deCopias(ruta)) {
      const conversacion = lista.find((c) => c.id === id)
      if (conversacion) return { conversacion, copia }
    }
    return null
  }

  /**
   * Las conversaciones de cada copia terminada del proyecto, todas a la vez (R-197): Codex tarda más de medio
   * segundo por carpeta, así que una tras otra la lista de un proyecto con varias copias tardaba segundos.
   */
  private async deCopias(
    ruta: string,
  ): Promise<{ copia: { nombre: string; carpeta: string }; lista: ConversacionGuardada[] }[]> {
    const copias = (await this.d.terminadas?.(ruta).catch(() => [])) ?? []
    return Promise.all(
      copias.map(async (copia) => ({
        copia,
        lista: await this.d.motor.conversaciones(copia.carpeta).catch(() => []),
      })),
    )
  }

  /**
   * Las conversaciones guardadas de esa carpeta, la más nueva primero, con su título y de dónde vienen (H-17). Con
   * `conCopias`, también las de las copias terminadas (`terminadas`), marcadas con su frente, para leer (PA-9). El chat
   * del proyecto en la ventana va sin ellas: cada frente tiene las suyas en su pestaña (R-238).
   */
  async lista(ruta: string, conCopias = true): Promise<ConversacionAnterior[]> {
    const [propias, deCopias] = await Promise.all([
      this.d.motor.conversaciones(ruta),
      conCopias ? this.deCopias(ruta) : [],
    ])
    const guardadas: (ConversacionGuardada & { paralelo?: string })[] = [...propias]
    for (const { copia, lista } of deCopias)
      for (const c of lista)
        if (!guardadas.some((g) => g.id === c.id)) guardadas.push({ ...c, paralelo: copia.nombre })
    guardadas.sort((a, b) => b.modificada - a.modificada)
    // Las que trabajan ahora, en esta carpeta o en otra (R-194): la lista las marca.
    const trabajan = new Set(
      [...this.proyectos.values()].filter((p) => p.id && this.trabajando(p)).map((p) => p.id as string),
    )
    return Promise.all(
      guardadas.map(async (c) => {
        const r = await this.d.registro.de(c.id)
        return {
          id: c.id,
          titulo: (await this.tituloDe(c, guardadas, r?.sigueDe)) ?? 'Conversación sin título',
          modificada: c.modificada,
          origen: r?.empezadaEn === 'iridium' ? ('iridium' as const) : ('vscode' as const),
          // La empezó Iridium solo: el avance solo o el arranque del período (Q-354).
          sola: r?.empezadaEn === 'iridium' && r.arranque != null,
          ...(c.paralelo ? { paralelo: c.paralelo } : {}),
          ...(trabajan.has(c.id) ? { trabajando: true } : {}),
        }
      }),
    )
  }

  /**
   * Muestra otra conversación guardada; el próximo mensaje la continúa. Mientras trabaja o espera lo que dejó de fondo
   * no se cambia: cerrar la sesión cortaría lo de fondo (T-272); la otra se lee con `leer`.
   */
  elegir(ruta: string, id: string): Promise<ConversacionProyecto> {
    const p = this.proyecto(ruta)
    return this.enFila(p, async () => {
      if (!this.ocupada(p) && p.id !== id) {
        p.sesion?.cerrar()
        Object.assign(p, { sesion: null, elegida: id, cargado: false, detenida: false })
      }
      const vista = await this.vista(p)
      // También si ya era la de ahora: se vuelve a ella desde una nueva sin empezar, que podía tener otro modelo. Una sin
      // modelo guardado (de antes, o de VS Code) o de una copia terminada, con el preferido (T-321).
      if (p.id && (p.id === id || !this.ocupada(p)))
        await this.volverA(p, (await this.d.registro.de(p.id))?.ajuste ?? null)
      return vista
    })
  }

  /**
   * Lee otra conversación guardada sin tocar la del proyecto (T-256, R-200): mientras la IA trabaja se puede leer lo
   * que se habló en otra. No pasa por la fila del proyecto, no abre sesión ni lee el contexto. null si no está.
   */
  async leer(ruta: string, id: string): Promise<ConversacionLeida | null> {
    const p = this.proyecto(ruta)
    let guardada = (await this.d.motor.conversaciones(ruta).catch(() => [])).find((c) => c.id === id)
    let copia: { nombre: string; carpeta: string } | null = null
    if (!guardada) {
      const t = await this.deCopiaTerminada(ruta, id)
      if (!t) return null
      guardada = t.conversacion
      copia = t.copia
    }
    return this.leida(p, guardada, copia)
  }

  /** La última conversación de una copia ya terminada, para leerla en su pestaña (PA-23). null si no quedó ninguna. */
  async leerDeCopia(
    ruta: string,
    copia: { nombre: string; carpeta: string },
  ): Promise<ConversacionLeida | null> {
    const lista = await this.d.motor.conversaciones(copia.carpeta).catch(() => [])
    const ultima = lista.reduce<ConversacionGuardada | null>(
      (a, c) => (!a || c.modificada > a.modificada ? c : a),
      null,
    )
    if (!ultima) return null
    // Pudo cambiar de conversación entre una parte y otra de su encargo (PA-I26): se lee entera, como se veía.
    const p = this.proyecto(ruta)
    const sigueDe = (await this.d.registro.de(ultima.id))?.sigueDe
    const l = await this.leida(p, { ...ultima, titulo: await this.tituloDe(ultima, lista, sigueDe) }, copia)
    return { ...l, entradas: [...(await this.entradasDeAntes(p, sigueDe, copia.carpeta)), ...l.entradas] }
  }

  private async leida(
    p: Proyecto,
    guardada: ConversacionGuardada,
    copia: { nombre: string; carpeta: string } | null,
  ): Promise<ConversacionLeida> {
    if (p.html === htmlDeMensaje) await this.prepararHtml(p)
    let mensajes: MensajeMotor[] = []
    try {
      mensajes = await this.mensajes(copia?.carpeta ?? p.ruta, guardada.id)
    } catch {
      // Un historial que no se puede leer se muestra vacío, como al elegirla.
    }
    return {
      id: guardada.id,
      titulo: guardada.titulo,
      modificada: guardada.modificada,
      entradas: this.entradasDe(p, mensajes),
      ...(copia ? { deCopia: copia.nombre } : {}),
    }
  }

  /** Las entradas anteriores a las `tengo` últimas. */
  anteriores(ruta: string, tengo: number): Entrada[] {
    const p = this.proyectos.get(ruta)
    if (!p) return []
    const hasta = Math.max(0, p.entradas.length - tengo)
    return p.entradas.slice(Math.max(0, hasta - ENTRADAS_POR_VEZ), hasta)
  }

  /**
   * Seguí, Nueva o un mensaje propio. Si ya trabaja, el mensaje se suma a lo que está haciendo. Devuelve si salió: sin
   * sesión, o con otra trabajando, no se manda nada.
   */
  seguir(
    ruta: string,
    pedido: PedidoSeguir,
    opciones: {
      arranque?: number
      motivo?: 'avance'
      paso?: string
      /** El frente del paso del avance solo (T-181): su carpeta en `docs/modulos/`. */
      frente?: string | null
      ia?: 'claude' | 'codex'
      /** El modelo elegido para el avance solo (D-252); sin él, el de Claude del proyecto. */
      modelo?: string | null
      /** Lo escribe Iridium para despertar al chat de un proyecto (D-416): solo si está quieto, y se ve como su línea. */
      despierta?: true
      /** El encargo entero de un frente que vuelve (PA-I26, D-422): si conviene, sigue en otra conversación. */
      encargo?: string
      /** Terminó una parte: también se la puede achicar con la caché viva. */
      entrePartes?: boolean
    } = {},
  ): Promise<boolean> {
    const p = this.proyecto(ruta)
    return this.enFila(p, async () => {
      if (opciones.despierta && this.ocupada(p)) return false
      // Lo que se despierta solo sigue donde cuesta menos (PA-I20); lo que escribe el usuario, en la que está mirando.
      const elige = !pedido.nueva && (opciones.despierta || (!!opciones.encargo && !this.ocupada(p)))
      if (elige && !p.cargado) await this.cargar(p)
      const donde = elige
        ? await this.dondeSigue(
            p,
            opciones.encargo ? { entrePartes: opciones.entrePartes === true } : undefined,
          )
        : 'sigue'
      // Con Codex no hay comandos con «/» (OA-I3): lo que empieza con «/» va como texto, sin frenarlo ni anotarlo.
      const delMotor = this.d.motor.capacidades()
      // El avance solo va con la IA de su modelo (D-252); el usuario, con la del modelo del proyecto.
      const empieza = pedido.nueva || donde === 'nueva'
      const conCodex = empieza
        ? opciones.motivo === 'avance'
          ? opciones.ia === 'codex'
          : esDeCodex((await this.d.ajuste?.(ruta).catch(() => null))?.modelo)
        : p.id
          ? esDeCodex(p.id)
          : p.iaAvance
            ? p.iaAvance === 'codex'
            : esDeCodex((await this.d.ajuste?.(ruta).catch(() => null))?.modelo)
      // La versión grabada de la demo (DE-I2) no necesita sesión de Claude ni tiene comandos: va por su modelo.
      const grabada =
        opciones.motivo !== 'avance' && esDeGrabada((await this.d.ajuste?.(ruta).catch(() => null))?.modelo)
      const capacidades = conCodex || grabada ? { ...delMotor, comandos: false, escondidos: {} } : delMotor
      // Un comando escondido no se manda (D-168): la ventana ya lo frenó y dijo dónde está eso en Iridium.
      if (pedido.texto && escondidoDe(pedido.texto, capacidades.escondidos)) return false
      let reiniciar = false
      if (pedido.nueva) {
        // Lo que se abre solo no corta nada y avisa que no abrió; antes salía callado y quedaba como «falló».
        if (opciones.arranque !== undefined && this.ocupada(p)) throw new IaOcupada()
        if (this.trabajando(p)) return false
        p.porRetomar = false
        p.arranque = opciones.arranque ?? null
        p.arrancada = p.arranque
        p.avance = p.arranque !== null && opciones.motivo === 'avance'
        p.pasoAvance = p.avance ? (opciones.paso ?? null) : null
        p.frente = p.avance ? (opciones.frente ?? null) : null
        p.iaAvance = p.avance ? (opciones.ia ?? 'claude') : null
        // Un modelo de Codex solo con la IA en Codex, y uno de Claude solo con Claude.
        p.modeloAvance =
          p.avance && opciones.modelo && esDeCodex(opciones.modelo) === (p.iaAvance === 'codex')
            ? opciones.modelo
            : null
        p.ajusteAvance = null
        p.sesion?.cerrar()
        Object.assign(p, {
          cargado: true,
          sesion: null,
          id: null,
          origen: 'iridium',
          titulo: null,
          elegida: null,
          modificada: null,
          usoCentro: null,
          entradas: [],
          detenida: false,
          contexto: null,
          controlando: null,
          aMedias: false,
          sigueDe: null,
          informe: null,
          trasResumir: null,
        })
        reiniciar = true
      } else if (!p.cargado) await this.cargar(p)
      // Un mensaje del usuario lo hace suyo: la tarjeta vuelve a decir «Trabajando» (PA-3).
      if (!pedido.nueva) p.pasoAvance = opciones.motivo === 'avance' ? (opciones.paso ?? p.pasoAvance) : null
      if (!p.sesion) await this.prepararHtml(p)

      const pedidos = pedido.adjuntos ?? []
      // Solo con adjuntos, el mensaje sale sin texto (PA-2); sin nada, es Seguí.
      const texto = pedido.texto?.trim() || (pedidos.length ? '' : MENSAJE_SEGUI)
      // Sin sesión iniciada en Claude Code no se abre nada (F-5): el aviso dice cómo y Reintentar lo vuelve a mandar.
      // Con Codex no hace falta la sesión de Claude (T-228): si falta la suya, lo dice su turno.
      if (!p.sesion && !conCodex && !grabada && this.d.motorListo) {
        const estado = await this.d.motorListo()
        if (estado.tipo === 'sin-sesion' || estado.tipo === 'falla') {
          const reintentar = pedido.texto?.trim() || null
          this.emitir(
            p,
            [
              estado.tipo === 'sin-sesion'
                ? {
                    tipo: 'sin-sesion',
                    id: this.id(),
                    reintentar,
                    ...(pedidos.length ? { adjuntos: pedidos } : {}),
                    enviado: false,
                    ...(reintentar && esDeEncargos(reintentar) ? { deIridium: true as const } : {}),
                  }
                : {
                    tipo: 'aviso',
                    id: this.id(),
                    clase: 'error',
                    texto: `Claude Code no arranca: ${estado.motivo}. No se envió nada.`,
                  },
            ],
            reiniciar,
          )
          return false
        }
      }
      const relevo = donde === 'nueva' && p.id ? await this.relevo(ruta, p.id, opciones.encargo) : null
      if (relevo !== null) await this.seguirEnOtra(p, opciones.encargo ? opciones : null)
      // Un comando va primero, sin el aviso de «te detuve»: ese queda para el próximo mensaje que no lo sea (D-169 › 7).
      const comando = capacidades.comandos ? comandoDe(texto) : null
      // Los adjuntos (D-169 › 5): las fotos aparte; los archivos y los textos pegados, en sus bloques antes de lo escrito
      // (después del comando, si empieza con uno).
      const { fotos, vistas, archivos, pegados } = await this.leerAdjuntos(pedidos, capacidades)
      // Continuar en una conversación ya abierta: lo contestado después de abrirla, nombrado (R-178).
      const seguido =
        !comando && texto === MENSAJE_SEGUI && p.id
          ? seguiConRespuestas(
              ((await this.d.loQueEspera?.(ruta).catch(() => null)) ?? null)?.respuestas ?? [],
            )
          : texto
      const conAdjuntos = conAdjuntosDespuesDelComando(seguido, { pegados, archivos }, comando !== null)
      const novedades = comando ? null : ((await this.d.novedades?.(ruta).catch(() => null)) ?? null)
      const informe = comando ? null : await this.informePedido(ruta, seguido)
      const cuenta = [novedades?.texto, informe?.texto].filter(Boolean).join('\n\n')
      const paraLaIa = comando ? conAdjuntos : mensajeParaLaIa(conAdjuntos, p.detenida)
      // En una nueva, lo que la despierta va primero: de ahí sale su título.
      const mensaje =
        relevo !== null
          ? [paraLaIa, novedades && `## Lo que pasó\n${novedades.texto}`, relevo].filter(Boolean).join('\n\n')
          : cuenta
            ? conNovedades(paraLaIa, cuenta)
            : paraLaIa
      // Si el usuario escribe mientras se resume, su mensaje ya lleva lo que se le iba a contar.
      if (!comando) p.trasResumir = null
      if (!comando) {
        if (p.id && p.detenida)
          await this.d.registro.guardar(p.id, this.resumenInicial(p, 'afuera'), { detenida: false })
        p.detenida = false
      }
      p.soloComandos = comando !== null && (!this.trabajando(p) || p.soloComandos)
      const suyo =
        opciones.arranque === undefined && !opciones.motivo && !opciones.despierta && !opciones.encargo
      p.loPidioElUsuario = suyo || (this.trabajando(p) && p.loPidioElUsuario)
      if (!this.trabajando(p)) {
        p.antes = new Set((await this.d.preguntas(ruta)).map((q) => q.codigo))
        p.ficha = { ruta, estado: 'trabajando', preguntas: [], motivo: null }
        this.contextoEnVivo(p, true)
        // Si Iridium se cierra a la mitad del turno, al volver se sabe que la conversación era suya (R-151). Después de
        // lo que guarda el turno anterior al terminar: si no, su «ya no está en curso» llegaba tarde y lo pisaba.
        if (p.id) this.marcarEnCurso(p.id, p)
      }
      p.envios++
      const linea = this.lineaDeIridium(p, texto, this.ahora())
      // Si antes la resume, la línea sale cuando de verdad se le cuenta.
      this.emitir(
        p,
        donde === 'resume'
          ? []
          : [
              linea ?? {
                tipo: 'usuario',
                id: this.id(),
                texto,
                cuando: this.ahora(),
                ...(vistas.length ? { adjuntos: vistas } : {}),
              },
            ],
        reiniciar,
      )
      if (comando) this.d.alComando?.(comando.nombre)

      if (donde === 'resume') {
        p.trasResumir = { mensaje, linea, dicho: async () => novedades?.dicho() }
        await this.mandar(p, opciones.encargo ? MENSAJE_RESUMIR_FRENTE : MENSAJE_RESUMIR)
        return true
      }
      if (informe) p.informe = { ...informe, dicho: [] }
      await this.mandar(p, mensaje, fotos)
      await novedades?.dicho().catch(() => {})
      return true
    })
  }

  /** Lo que va con un mensaje que pide el informe de avance (T-389); null si no lo pide. */
  private async informePedido(ruta: string, texto: string): Promise<InformePedido | null> {
    const pedido = this.d.informe ? leerPedidoInforme(texto) : null
    if (!pedido || !this.d.informe) return null
    try {
      return await this.d.informe(ruta, pedido.repetir)
    } catch (e) {
      const motivo = e instanceof Error ? e.message : String(e)
      this.d.registrar?.(`Informe de avance de ${basename(ruta)}: ${motivo}`)
      return {
        texto: `Iridium no pudo juntar la lista del informe de avance: ${motivo}. Díselo al usuario y no lo armes de memoria: puede pedirlo de nuevo.`,
        terminar: async () => {},
      }
    }
  }

  /**
   * El mismo informe, pedido por la IA con su herramienta porque el usuario se lo escribió (T-389). El que ya viajó con el
   * mensaje se le vuelve a dar. null si en este turno el usuario no escribió: no lo va a leer.
   */
  async informePorHerramienta(ruta: string, repetir: number | null): Promise<string | null> {
    const p = this.proyectos.get(ruta)
    if (!p || !this.d.informe || !this.trabajando(p) || !p.loPidioElUsuario) return null
    if (repetir !== null) return (await this.d.informe(ruta, repetir)).texto
    if (p.informe) return p.informe.texto
    const turno = p.turnos
    const informe = await this.d.informe(ruta, null)
    // Si mientras se juntaba terminó o lo detuvo, no hay respuesta que lo cuente.
    if (this.trabajando(p) && p.turnos === turno) p.informe ??= { ...informe, dicho: [] }
    return p.informe?.texto ?? informe.texto
  }

  /** Terminó un turno: si contó el informe entero, se anota que se recibió; si se cortó, el próximo lo cuenta. */
  private cerrarInforme(p: Proyecto, resultado: 'ok' | 'detenida' | 'error'): void {
    p.turnos++
    const informe = p.informe
    // Con algo de fondo todavía no terminó: retoma sola y sigue.
    if (!informe || (resultado === 'ok' && p.fondo.length > 0)) return
    p.informe = null
    const dicho = informe.dicho.join('\n\n').trim()
    if (resultado !== 'ok' || !dicho) return
    // Ya lo recibió: lo que corrija después por el control no arranca otro.
    p.loPidioElUsuario = false
    const guardar = informe
      .terminar(dicho)
      .catch((e: unknown) =>
        this.d.registrar?.(
          `No se pudo anotar el informe de avance de ${basename(p.ruta)}: ${e instanceof Error ? e.message : e}`,
        ),
      )
    this.guardando.add(guardar)
    void guardar.then(() => this.guardando.delete(guardar))
  }

  /**
   * Los adjuntos de un pedido, listos para mandar (D-169 › 5 y 9): cada foto leída (y achicada si pasa los límites del
   * motor); sin fotos en el motor, o una que no se pudo leer, va como archivo, con su ruta. En el orden del mensaje: las
   * fotos, los archivos y los textos pegados.
   */
  private async leerAdjuntos(
    pedidos: readonly AdjuntoPedido[],
    capacidades: CapacidadesMotor,
  ): Promise<{ fotos: FotoMotor[]; vistas: AdjuntoVista[]; archivos: string[]; pegados: string[] }> {
    const fotos: FotoMotor[] = []
    const vistasFotos: AdjuntoVista[] = []
    const archivos: string[] = []
    const pegados: string[] = []
    for (const a of pedidos) {
      if (a.tipo === 'pegado') {
        pegados.push(a.texto)
        continue
      }
      if (a.tipo === 'foto' && capacidades.fotos && this.d.leerFoto) {
        const leida = await this.d.leerFoto(a.ruta, capacidades.fotos).catch(() => null)
        if (leida?.tipo === 'ok') {
          fotos.push(leida.foto)
          vistasFotos.push({
            tipo: 'foto',
            src: `data:${leida.foto.medio};base64,${leida.foto.datos}`,
            nombre: this.d.esPegada?.(a.ruta) ? 'Imagen pegada' : basename(a.ruta),
          })
          continue
        }
      }
      archivos.push(a.ruta)
    }
    const vistas: AdjuntoVista[] = [
      ...vistasFotos,
      ...archivos.map((ruta) => ({ tipo: 'archivo' as const, ruta })),
      ...pegados.map((t) => ({ tipo: 'pegado' as const, lineas: lineasDe(t), texto: t })),
    ]
    return { fotos, vistas, archivos, pegados }
  }

  /** Deja la conversación que tenía y sigue en una nueva, sin sacar de la vista lo hablado (PA-I20). */
  private async seguirEnOtra(
    p: Proyecto,
    /** La de un frente sigue siendo del avance solo, con su modelo. */
    frente: { ia?: 'claude' | 'codex'; modelo?: string | null; frente?: string | null } | null,
  ): Promise<void> {
    const ia = frente ? (frente.ia ?? 'claude') : null
    const modeloAvance =
      frente?.modelo && esDeCodex(frente.modelo) === (ia === 'codex') ? frente.modelo : null
    const ajuste = frente
      ? await this.ajusteDelAvance(p.ruta, ia, modeloAvance)
      : ((await this.d.ajuste?.(p.ruta).catch(() => null)) ?? SIN_AJUSTE)
    const arranque = frente ? this.ahora() : null
    const modelo = this.d.nombreDelModelo?.(ajuste) ?? null
    p.sesion?.cerrar()
    Object.assign(p, {
      sesion: null,
      sigueDe: p.id ? { id: p.id, modelo } : null,
      id: null,
      origen: 'iridium',
      titulo: null,
      elegida: null,
      modificada: null,
      usoCentro: null,
      contexto: null,
      controlando: null,
      arranque,
      arrancada: arranque,
      avance: frente !== null,
      iaAvance: ia,
      modeloAvance,
      ajusteAvance: null,
      frente: frente?.frente ?? null,
    })
    this.emitir(p, [this.lineaNueva(modelo)])
  }

  /**
   * El avance solo trabaja con su modelo (D-252) y el esfuerzo preferido de ese modelo; sin él (va con Claude), con el
   * preferido de Claude (T-229): lo elegido en el chat del proyecto vale solo para esa conversación (R-184).
   */
  private async ajusteDelAvance(
    ruta: string,
    ia: 'claude' | 'codex' | null,
    modelo: string | null,
  ): Promise<AjusteIa> {
    const preferida = (await this.d.preferida?.().catch(() => null)) ?? null
    if (modelo) return { modelo, esfuerzo: preferida ? esfuerzoPreferido(preferida, modelo) : null }
    if (ia === 'claude' && preferida) return preferida.claude
    const elegido = (await this.d.ajuste?.(ruta).catch(() => null)) ?? SIN_AJUSTE
    // Sin el preferido (las pruebas viejas): el del proyecto, y con Claude nunca uno de Codex (D-244).
    return ia === 'claude' && esDeCodex(elegido.modelo) ? SIN_AJUSTE : elegido
  }

  /** Manda un mensaje a la sesión abierta o abre una con la misma conversación (D-037). */
  private async mandar(p: Proyecto, mensaje: string, fotos: FotoMotor[] = []): Promise<void> {
    const ruta = p.ruta
    if (p.sesion?.enviar(mensaje, fotos)) return
    {
      const base = this.d.instruccionBase?.(ruta) ?? INSTRUCCION_CENTRO
      const espera = (await this.d.loQueEspera?.(ruta).catch(() => null)) ?? null
      const extra =
        [await this.d.instruccion?.(ruta).catch(() => null), espera && instruccionLoQueEspera(espera)]
          .filter(Boolean)
          .join(' ') || null
      const ajuste = p.avance
        ? await this.ajusteDelAvance(ruta, p.iaAvance, p.modeloAvance)
        : ((await this.d.ajuste?.(ruta).catch(() => null)) ?? SIN_AJUSTE)
      p.ajusteAvance = p.avance ? ajuste : null
      p.ajusteUsado = ajuste
      if (p.id) await this.recordar(ruta, p.id, ajuste).catch(() => {})
      const tono = (await this.d.tono?.().catch(() => null)) ?? null
      const apagados = (await this.d.apagados?.().catch(() => null)) ?? []
      const navegador = (await this.d.navegador?.().catch(() => null)) ?? false
      const pc = (await this.d.pc?.().catch(() => null)) ?? null
      const pcPrendida = (await this.d.pcPrendida?.().catch(() => null)) ?? false
      const memoria = (await this.conCompleta(p, p.id)) ? await this.memoriaDe(ajuste.modelo) : null
      const sesion = this.d.motor.abrir(
        {
          carpeta: ruta,
          conversacion: p.id,
          instruccion: extra ? `${base} ${extra}` : base,
          ajuste,
          tono,
          apagados,
          navegador,
          pc,
          pcPrendida,
          ...(memoria ? { memoria } : {}),
        },
        (e) => this.alEvento(p, sesion, e),
      )
      p.sesion = sesion
      sesion.enviar(mensaje, fotos)
    }
  }

  /** Frena a la IA en el acto, sin confirmación (H-14). */
  async detener(ruta: string): Promise<void> {
    await this.proyectos.get(ruta)?.sesion?.detener()
  }

  /** El proyecto cambió su modelo o su esfuerzo: si tiene una sesión abierta, vale desde su próximo mensaje. */
  ajustar(ruta: string, ajuste: AjusteIa): void {
    const p = this.proyectos.get(ruta)
    p?.sesion?.ajustar(ajuste)
    // Todavía sin id: se guarda con ella cuando lo tenga (T-321).
    if (p && p.id === null) p.ajusteUsado = ajuste
    // En la conversación del avance solo, lo que elige el usuario pasa a valer también en el selector (T-268).
    if (p?.ajusteAvance) {
      p.ajusteAvance = null
      this.emitir(p, [])
    }
  }

  /** Cambió el tono (AJ-3): las sesiones abiertas lo toman desde su próximo mensaje; las nuevas lo leen al abrir. */
  ponerTono(tono: string | null): void {
    for (const p of this.proyectos.values()) p.sesion?.ponerTono(tono)
  }

  /**
   * «Cerrar igual» (F-6): frena las sesiones que trabajan y espera a que guarden que se las detuvo, así el próximo
   * Seguí se lo avisa a la IA.
   */
  async detenerTodo(): Promise<void> {
    await this.detenerEstas([...this.proyectos.values()].filter((p) => this.trabajando(p)))
  }

  /**
   * Frena los pasos del avance solo que trabajan en un proyecto: el de su carpeta y los de sus copias (desde el celular,
   * T-320; en la PC, Frenar el avance de la tarjeta). Cuántos eran.
   */
  async frenarAvance(proyecto: string): Promise<number> {
    const pasos = [...this.proyectos.values()].filter(
      (p) =>
        this.trabajando(p) &&
        p.pasoAvance !== null &&
        (this.d.proyectoDeCopia?.(p.ruta) ?? p.ruta) === proyecto,
    )
    await this.detenerEstas(pasos)
    if (pasos.some((p) => this.trabajando(p))) throw new Error('la IA todavía no se detuvo; prueba de nuevo')
    return pasos.length
  }

  /** Detiene estas y espera, hasta un tope, a que quede guardado que se las detuvo. */
  private async detenerEstas(trabajando: Proyecto[]): Promise<void> {
    await Promise.all(trabajando.map((p) => p.sesion?.detener().catch(() => {})))
    const hasta = this.ahora() + ESPERA_DETENER_MS
    while (trabajando.some((p) => this.trabajando(p)) && this.ahora() < hasta)
      await new Promise((r) => setTimeout(r, 50))
    await Promise.all([...this.guardando])
  }

  /**
   * Cierra la ficha de una sesión que no trabaja; la conversación queda para Seguí. La que espera lo que dejó de fondo
   * sigue: todavía no terminó (T-84; al salir del proyecto se perdía el «Esperando»).
   */
  cerrarFicha(ruta: string): void {
    const p = this.proyectos.get(ruta)
    if (!p?.ficha || this.ocupada(p)) return
    p.ficha = null
    this.emitir(p, [])
  }

  /**
   * Si la última conversación del proyecto se usó afuera hace poco (D-027): puede estar abierta en VS Code. No la
   * carga ni manda nada.
   */
  async usadaAfuera(ruta: string): Promise<boolean> {
    const p = this.proyectos.get(ruta)
    if (p && (p.sesion || this.trabajando(p))) return false
    const ultima = (await this.d.motor.conversaciones(ruta).catch(() => []))[0]
    if (!ultima) return false
    const usoCentro = usoDelCentro(await this.d.registro.de(ultima.id), ultima.modificada)
    return usadaAfuera(ultima.modificada, usoCentro, this.ahora()) !== null
  }

  /**
   * Los proyectos con la IA trabajando o esperando lo que dejó de fondo (T-65): cerrar la app los frena (F-6) y el avance
   * solo no los toma. Antes contaba solo los que trabajaban y el avance abría otra conversación sobre la que esperaba sus
   * pruebas: esa quedaba sin estado en la pantalla (R-173, R-174).
   */
  enMarcha(): string[] {
    return [...this.proyectos.values()].filter((p) => this.ocupada(p)).map((p) => p.ruta)
  }

  /** Si trabaja, espera lo que dejó de fondo o está por retomar en esa carpeta. */
  ocupadaEn(ruta: string): boolean {
    const p = this.proyectos.get(ruta)
    return p !== undefined && this.ocupada(p)
  }

  /** El id de la conversación a la vista de esa carpeta, si ya se cargó y lo tiene. */
  idDe(ruta: string): string | null {
    return this.proyectos.get(ruta)?.id ?? null
  }

  /** Cierra la sesión de una carpeta que no trabaja: el próximo mensaje la abre de nuevo, con las herramientas de hoy. */
  reabrir(ruta: string): void {
    const p = this.proyectos.get(ruta)
    if (!p?.sesion || this.ocupada(p)) return
    p.sesion.cerrar()
    p.sesion = null
  }

  /** Las fichas de las sesiones abiertas, como las ve la ventana: en qué frente trabaja cada una (T-320). */
  fichas(): FichaSesion[] {
    return [...this.proyectos.values()].flatMap((p) => this.ficha(p) ?? [])
  }

  /**
   * Los pasos del avance solo que trabajan ahora (lo que la tarjeta de Inicio dice «Avanzando sola»), con el proyecto
   * de cada uno: el de la carpeta o, en una copia en paralelo, el de la copia. Para el celular (frente Android).
   */
  avanzando(): { proyecto: string; ruta: string; paso: string; cuando: number | null }[] {
    return [...this.proyectos.values()]
      .filter((p) => this.trabajando(p) && p.pasoAvance !== null)
      .map((p) => ({
        proyecto: this.d.proyectoDeCopia?.(p.ruta) ?? p.ruta,
        ruta: p.ruta,
        paso: p.pasoAvance ?? '',
        cuando: p.arrancada,
      }))
  }

  /**
   * Si la conversación que abrió el arranque de `cuando` trabaja ahora en esa carpeta. Que trabaje otra ahí (el paso
   * siguiente, una tuya) no cuenta: el paso de antes ya terminó o se cortó.
   */
  trabajaArranque(ruta: string, cuando: number): boolean {
    return [...this.proyectos.values()].some(
      (p) => p.ruta === ruta && p.arrancada === cuando && this.ocupada(p),
    )
  }

  /**
   * Las IA tuyas que trabajan ahora (la tarjeta dice «Trabajando»), sin los pasos del avance solo: el proyecto de cada
   * una, el de la carpeta o el de su copia en paralelo. Para el celular (T-240).
   */
  trabajandoTuyas(): string[] {
    return [...this.proyectos.values()]
      .filter((p) => this.trabajando(p) && p.pasoAvance === null)
      .map((p) => this.d.proyectoDeCopia?.(p.ruta) ?? p.ruta)
  }

  /** Cuántas trabajan o esperan lo que dejaron de fondo (apagar al terminar, T-134). */
  ocupadas(): number {
    return [...this.proyectos.values()].filter((p) => this.ocupada(p)).length
  }

  /**
   * Se olvida de una carpeta que se mudó (D-083): cierra su sesión, si no trabaja, y la próxima vez se carga de la
   * ruta nueva. false si la IA está trabajando ahí.
   */
  olvidar(ruta: string): boolean {
    const p = this.proyectos.get(ruta)
    if (!p) return true
    if (this.trabajando(p)) return false
    p.sesion?.cerrar()
    if (p.ficha) {
      p.ficha = null
      this.emitir(p, [])
    }
    this.proyectos.delete(ruta)
    return true
  }

  /** Termina todas las sesiones (al cerrar la app). */
  cerrarTodo(): void {
    for (const p of this.proyectos.values()) p.sesion?.cerrar()
  }

  private resumenInicial(p: Proyecto, empezadaEn: ResumenSesion['empezadaEn']): ResumenSesion {
    return { ruta: p.ruta, empezadaEn, ultimoUso: null, detenida: false, ultimoEstado: null, preguntas: [] }
  }

  private alEvento(p: Proyecto, sesion: SesionMotor, e: EventoMotor): void {
    // Lo que llega de una sesión vieja (antes de Nueva) ya no es de esta conversación.
    if (p.sesion !== sesion) return
    switch (e.tipo) {
      case 'conversacion': {
        if (p.id === e.id) return
        const empezadaEn = p.id === null ? 'iridium' : 'afuera'
        const arranque = p.id === null ? p.arranque : null
        const ajuste = p.ajusteUsado
        const motivo = arranque !== null && p.avance ? { motivo: 'avance' as const } : {}
        p.id = e.id
        p.arranque = null
        p.origen ??= 'iridium'
        void this.d.registro
          .guardar(e.id, this.resumenInicial(p, empezadaEn), {
            ...(arranque !== null ? { arranque, ...motivo } : {}),
            ...(this.trabajando(p) ? { enCurso: true } : {}),
            ...(ajuste && esDeEsa(e.id, ajuste) ? { ajuste } : {}),
            ...(p.sigueDe ? { sigueDe: p.sigueDe } : {}),
          })
          .catch(() => {})
        this.emitir(p, [])
        return
      }
      case 'mensaje':
        // Llegó algo de Claude: si estaba reintentando, ya pudo.
        if (e.mensaje.tipo === 'ia') p.informe?.dicho.push(e.mensaje.texto)
        if (e.mensaje.tipo === 'herramienta') p.frente = frenteDeObjeto(e.mensaje.objeto) ?? p.frente
        if (p.ficha?.reintento) p.ficha = { ...p.ficha, reintento: null }
        this.emitir(p, [this.entradaDe(p, e.mensaje)])
        return
      case 'reintento':
        if (!this.trabajando(p) || !p.ficha) return
        p.ficha = { ...p.ficha, reintento: e.reintento }
        this.emitir(p, [])
        return
      case 'resumiendo':
        if (e.fallo) this.d.registrar?.(`No se pudo resumir en ${basename(p.ruta)}: ${e.fallo}`)
        if (this.trabajando(p) && p.ficha) p.ficha = { ...p.ficha, resumiendo: e.si }
        this.emitir(
          p,
          e.fallo
            ? [
                {
                  tipo: 'aviso',
                  id: this.id(),
                  clase: 'error',
                  texto: /not enough messages/i.test(e.fallo)
                    ? 'La conversación todavía es muy corta para resumirla: sigue como estaba.'
                    : 'No se pudo resumir la conversación: sigue como estaba.',
                },
              ]
            : [],
        )
        return
      case 'turno':
        p.porRetomar = false
        if (!e.sigue && this.seResumio(p, e.resultado, e.falla)) return
        if (!e.sigue) this.terminarTurno(p, e.resultado, e.motivo, e.falla)
        if (e.porMemoria) void this.volverALoNormal(p).catch(() => {})
        return
      case 'contexto': {
        // En vivo, con el desglose del anterior y lo nuevo en la conversación (T-280).
        const contexto = e.enVivo ? contextoEnVivoCon(p.contexto, e.contexto) : e.contexto
        if (p.id) this.contextos.set(p.id, contexto)
        // El en vivo (T-270) no se guarda: escribiría el registro con cada respuesta; el del final lo reemplaza.
        if (p.id && !e.enVivo) {
          void this.d.registro
            .guardar(p.id, this.resumenInicial(p, 'iridium'), { contexto: e.contexto })
            .catch(() => {})
        }
        p.contexto = contexto
        this.emitir(p, [])
        return
      }
      case 'uso':
        this.d.alUso?.(e.uso)
        return
      case 'comandos':
        this.d.alComandos?.(p.ruta, e.comandos)
        return
      case 'agente': {
        // Un subagente dio un paso, gastó o terminó: su línea en la conversación cambia (T-156).
        const antes = p.entradas.findLast((x) => x.tipo === 'herramienta' && x.agente?.id === e.agente.id)
        if (antes?.tipo === 'herramienta')
          this.reemplazar(p, {
            ...antes,
            // El tipo lo dijo la IA al lanzarlo: uno que vuelve a llamar en otro turno no lo trae (T-405).
            agente: agenteParaVer({ ...e.agente, tipo: e.agente.tipo ?? antes.agente?.tipo ?? null }, p.html),
          })
        return
      }
      case 'fondo':
        if (e.tareas.length > 0) p.porRetomar = false
        else if (p.fondo.length > 0 && p.sesion && (!this.trabajando(p) || p.revisando)) p.porRetomar = true
        if (p.fondo.length === 0) p.fondoDesde = Date.now()
        p.fondo = e.tareas
        this.emitir(p, [])
        return
      case 'retoma':
        p.porRetomar = false
        // Terminó lo que había dejado de fondo y la IA sigue sola: vuelve a trabajar, como con un mensaje (T-65).
        // Si corre el control del turno anterior, la ficha todavía dice «trabajando»: que no la cierre al terminar (T-84).
        if (p.revisando) {
          p.retomo = true
          return
        }
        if (this.trabajando(p)) return
        p.antes = new Set([...p.antes, ...(p.ficha?.preguntas.map((q) => q.codigo) ?? [])])
        p.ficha = { ruta: p.ruta, estado: 'trabajando', preguntas: [], motivo: null }
        this.contextoEnVivo(p, true)
        this.emitir(p, [])
        return
      case 'cerrada': {
        p.sesion = null
        void this.alDiaConSuMemoria(p, p.id).catch(() => {})
        const habiaFondo = p.fondo.length > 0 || p.porRetomar
        p.fondo = []
        p.porRetomar = false
        if (this.trabajando(p) && !p.revisando)
          this.terminarTurno(
            p,
            'error',
            `${esDeCodex(p.id) ? 'Codex' : 'Claude Code'} se cerró sin terminar el turno.`,
          )
        else {
          // Claude Code escribe sus últimas líneas al cerrar, a veces mucho después del turno (con algo de fondo): no
          // es que la conversación se usó afuera (R-54).
          this.usadaAhora(p)
          p.informe = null
          if (habiaFondo) this.emitir(p, [])
        }
        return
      }
    }
  }

  /**
   * Terminó de resumirse para seguir (PA-I20): ahora sí, lo que se le iba a contar, y sigue trabajando. Si no se pudo
   * resumir, se le cuenta igual; si la detuvieron o no hay con qué seguir, queda para la próxima vez.
   */
  private seResumio(p: Proyecto, resultado: 'ok' | 'detenida' | 'error', falla?: FallaMotor): boolean {
    const luego = p.trasResumir
    if (!luego) return false
    if (resultado === 'detenida' || (resultado === 'error' && falla?.tipo !== 'falla')) {
      p.trasResumir = null
      return false
    }
    p.revisando = true
    void this.enFila(p, async () => {
      p.revisando = false
      // El usuario escribió mientras tanto: ya va con su mensaje.
      if (p.trasResumir !== luego) return
      p.trasResumir = null
      if (luego.linea) this.emitir(p, [luego.linea])
      await this.mandar(p, luego.mensaje)
      await luego.dicho().catch(() => {})
    }).catch(() => {})
    return true
  }

  /** Un turno empieza en una conversación conocida (T-184): en orden con lo que se está guardando. */
  private marcarEnCurso(id: string, p: Proyecto): void {
    const guardar = Promise.all([...this.guardando])
      .then(() => this.d.registro.guardar(id, this.resumenInicial(p, 'afuera'), { enCurso: true }))
      .catch(() => {})
    this.guardando.add(guardar)
    void guardar.then(() => this.guardando.delete(guardar))
  }

  /** La conversación la usó Iridium hasta ahora (R-54): después de lo que se guardó al terminar el turno. */
  private usadaAhora(p: Proyecto): void {
    const id = p.id
    if (!id || p.usoCentro === null) return
    const fin = this.ahora()
    p.usoCentro = fin
    const antes = [...this.guardando]
    const guardar = Promise.all(antes)
      .then(() => this.d.registro.guardar(id, this.resumenInicial(p, 'iridium'), { ultimoUso: fin }))
      .catch(() => {})
    this.guardando.add(guardar)
    void guardar.then(() => this.guardando.delete(guardar))
  }

  /**
   * Con la IA trabajando, el contexto que se ve es aproximado aunque todavía no haya llegado uno del turno (T-280): el
   * del anterior se marca en vivo; al terminar, si no llegó el del final (se detuvo, falló), deja de estarlo.
   */
  private contextoEnVivo(p: Proyecto, enVivo: boolean): void {
    if (!p.contexto || Boolean(p.contexto.enVivo) === enVivo) return
    const { enVivo: _, ...resto } = p.contexto
    p.contexto = enVivo ? { ...resto, enVivo: true } : resto
    if (p.id) this.contextos.set(p.id, p.contexto)
  }

  private terminarTurno(
    p: Proyecto,
    resultado: 'ok' | 'detenida' | 'error',
    motivo: string | null,
    falla?: FallaMotor,
  ): void {
    this.contextoEnVivo(p, false)
    this.cerrarInforme(p, resultado)
    const control = this.d.control
    if (control && p.controlando) {
      p.revisando = true
      p.retomo = false
      void this.enFila(p, () => this.terminarCorreccion(p, control, resultado, motivo, falla))
      return
    }
    // Al terminar bien, corre el control. Lo que llega mientras trabaja no se le avisa: lo ve el próximo chat (D-235).
    if (control && resultado === 'ok') {
      p.revisando = true
      p.retomo = false
      void this.enFila(p, () => this.revisar(p, control, motivo)).finally(() => {
        p.revisando = false
      })
      return
    }
    this.cerrarTurno(p, resultado, motivo, falla)
  }

  /**
   * Al terminar un turno bien, el control revisa lo que escribió la IA; si encontró algo, se lo devuelve a la misma
   * conversación y la pestaña sigue trabajando (`diseno-tecnico.md` › Cómo se le devuelve a la IA).
   */
  private async revisar(
    p: Proyecto,
    control: ((ruta: string) => Promise<Aviso[] | null>) | undefined,
    motivo: string | null,
  ): Promise<void> {
    const envios = p.envios
    const avisos = control ? await control(p.ruta).catch(() => null) : null
    // Mientras corría el control, el usuario pudo mandar otro mensaje: ese turno sigue y se revisa al terminar.
    if (!this.trabajando(p) || p.envios !== envios) return
    if (!avisos?.length) {
      // La IA ya retomó sola (terminó lo de fondo): sigue trabajando y se revisa cuando termine ese turno (T-84).
      if (p.retomo) p.retomo = false
      else this.cerrarTurno(p, 'ok', motivo)
      return
    }
    p.retomo = false
    const entrada: Entrada & { tipo: 'control' } = {
      tipo: 'control',
      id: this.id(),
      avisos: avisos.map((a) => ({ donde: dondeDe(a), texto: a.texto, quedo: null })),
      corrigiendo: true,
    }
    p.controlando = entrada
    this.emitir(p, [entrada])
    await this.mandar(p, mensajeDelControl(avisos))
  }

  /** Terminó la corrección: lo que sigue mal queda marcado (y en la tarjeta) y el turno se cierra como siempre. */
  private async terminarCorreccion(
    p: Proyecto,
    control: (ruta: string) => Promise<Aviso[] | null>,
    resultado: 'ok' | 'detenida' | 'error',
    motivo: string | null,
    falla?: FallaMotor,
  ): Promise<void> {
    const entrada = p.controlando
    p.controlando = null
    if (entrada) {
      const quedan = resultado === 'ok' ? await control(p.ruta).catch(() => null) : null
      const siguen = new Set(quedan?.map((a) => a.texto))
      this.reemplazar(p, {
        ...entrada,
        corrigiendo: false,
        avisos: entrada.avisos.map((a) => ({ ...a, quedo: quedan ? siguen.has(a.texto) : null })),
      })
    }
    p.revisando = false
    // La IA ya retomó sola mientras corría el control: sigue trabajando (T-84).
    if (p.retomo && resultado === 'ok') {
      p.retomo = false
      return
    }
    this.cerrarTurno(p, resultado, motivo, falla)
  }

  /** Cambia una entrada que ya estaba (la del control, al terminar de corregir). */
  private reemplazar(p: Proyecto, entrada: Entrada): void {
    const i = p.entradas.findIndex((e) => e.id === entrada.id)
    if (i >= 0) p.entradas[i] = entrada
    this.d.alCambio({
      ruta: p.ruta,
      id: p.id,
      reiniciar: false,
      entradas: [entrada],
      ficha: this.ficha(p),
      contexto: p.contexto,
    })
  }

  private cerrarTurno(
    p: Proyecto,
    resultado: 'ok' | 'detenida' | 'error',
    motivo: string | null,
    falla?: FallaMotor,
  ): void {
    const ruta = p.ruta
    p.ficha = {
      ruta,
      estado: resultado === 'error' ? 'error' : 'terminada',
      preguntas: [],
      motivo: resultado === 'error' ? motivoDeFicha(falla, motivo, esDeCodex(p.id)) : null,
    }
    const avisos: Entrada[] = []
    if (resultado === 'detenida')
      avisos.push({ tipo: 'aviso', id: this.id(), clase: 'detenida', texto: 'Detuviste a la IA.' })
    if (resultado === 'error') {
      this.d.registrar?.(
        `Error del motor en ${basename(ruta)}: ${falla?.tipo ?? 'falla'}${motivo ? ` — ${motivo}` : ''}`,
      )
      const codex = esDeCodex(p.id)
      const retomar =
        (this.d.conContinuar?.(ruta) ?? true) ? 'con Continuar se retoma' : 'al escribirle de nuevo se retoma'
      const Retomar = `${retomar.charAt(0).toUpperCase()}${retomar.slice(1)}`
      const aviso = (texto: string) => avisos.push({ tipo: 'aviso', id: this.id(), clase: 'error', texto })
      // Con Codex (OA-I4): lo suyo se dice con su nombre y no toca la sesión de Claude.
      if (codex && falla?.tipo === 'sin-sesion')
        avisos.push({
          tipo: 'aviso',
          id: this.id(),
          clase: 'error',
          texto: `Codex no tiene sesión con tu cuenta de ChatGPT: entra de nuevo en Ajustes › IA › Cuenta de Codex. Después, ${retomar} la misma conversación.`,
          sesion: true,
        })
      else if (falla?.tipo === 'perdida')
        aviso(
          'Codex ya no tiene esta conversación (se borró o se archivó desde la app de Codex). Empieza una nueva para seguir.',
        )
      else if (falla?.tipo === 'sin-codex')
        aviso(
          'Esta conversación es de Codex y Codex no está en esta versión de Iridium. Empieza una nueva para seguir con Claude.',
        )
      else if (falla?.tipo === 'sin-sesion') {
        this.d.alPerderSesion?.()
        avisos.push({ tipo: 'sin-sesion', id: this.id(), reintentar: null, enviado: true })
      } else if (falla?.tipo === 'uso-agotado')
        avisos.push({
          tipo: 'uso-agotado',
          id: this.id(),
          libera: falla.libera,
          ...(codex ? { codex: true as const } : {}),
        })
      else if (falla?.tipo === 'sin-conexion')
        // El motivo de Claude Code («API Error: Connection refused…») queda en el registro, no en la conversación.
        avisos.push({
          tipo: 'aviso',
          id: this.id(),
          clase: 'error',
          texto: `No hay conexión con ${codex ? 'Codex' : 'Claude'}: revisa internet. ${Retomar} la misma conversación.`,
        })
      else
        avisos.push({
          tipo: 'aviso',
          id: this.id(),
          clase: 'error',
          // El motivo viene de Claude Code, a veces sin punto final.
          texto: `La sesión falló${motivo ? `: ${motivo.replace(/[^.!?…]$/, '$&.')}` : '.'} ${Retomar} la misma conversación.`,
        })
    }
    this.emitir(p, avisos)
    this.d.alTerminar?.(ruta, {
      resultado,
      fondo: p.fondo.length,
      avance: p.avance,
      ...(esDeCodex(p.id) ? { codex: true } : {}),
      ...(falla ? { falla: falla.tipo } : {}),
      ...(falla?.tipo === 'uso-agotado'
        ? { agotado: { libera: falla.libera, ...(esDeCodex(p.id) ? { codex: true } : {}) } }
        : {}),
    })

    const fin = this.ahora()
    p.usoCentro = fin
    // Ya es la última del proyecto: no hace falta seguir eligiéndola.
    p.elegida = null
    // Un turno de comandos no le avisó a la IA que se la detuvo: el aviso queda para el próximo mensaje.
    p.detenida = resultado === 'detenida' || (p.detenida && p.soloComandos)
    p.soloComandos = false
    p.aMedias = resultado !== 'ok'
    p.trasResumir = null
    const detenida = p.detenida
    const ficha = p.ficha
    const id = p.id
    const guardar = (async () => {
      const nuevas = preguntasNuevas(p.antes, await this.d.preguntas(ruta).catch(() => []))
      if (nuevas.length > 0 && p.ficha === ficha) {
        p.ficha = { ...ficha, preguntas: nuevas }
        this.emitir(p, [{ tipo: 'preguntas', id: this.id(), preguntas: nuevas }])
      }
      if (id)
        await this.d.registro.guardar(id, this.resumenInicial(p, 'iridium'), {
          ultimoUso: fin,
          // Si mientras se guardaba ya empezó otro turno (el usuario mandó algo mientras se revisaba), sigue en curso.
          enCurso: this.trabajando(p),
          detenida,
          ultimoEstado: resultado === 'ok' ? 'terminada' : resultado,
          preguntas: nuevas.map((q) => q.codigo),
        })
    })().catch(() => {})
    this.guardando.add(guardar)
    void guardar.then(() => this.guardando.delete(guardar))
  }
}

/** Si ese modelo puede ser el de esa conversación (T-321): el de su IA, y nunca el de la demo grabada. */
function esDeEsa(id: string, ajuste: AjusteIa): boolean {
  return !esDeGrabada(id) && !esDeGrabada(ajuste.modelo) && esDeCodex(id) === esDeCodex(ajuste.modelo)
}

/** Lo que dice la ficha (y el aviso de H-13) cuando un turno falla. */
function motivoDeFicha(falla: FallaMotor | undefined, motivo: string | null, codex: boolean): string | null {
  if (falla?.tipo === 'sin-sesion')
    return codex ? 'Codex no tiene sesión con ChatGPT' : 'Claude Code no tiene sesión iniciada'
  if (falla?.tipo === 'uso-agotado')
    return codex ? 'Se agotó el uso de Codex' : 'Se agotó el uso de la suscripción'
  if (falla?.tipo === 'sin-conexion') return `Sin conexión con ${codex ? 'Codex' : 'Claude'}`
  if (falla?.tipo === 'perdida') return 'Codex ya no tiene esta conversación'
  if (falla?.tipo === 'sin-codex') return 'Codex no está en esta versión de Iridium'
  return motivo
}

/**
 * El contexto en vivo con su desglose (T-280): el motor lo da solo al terminar el turno, así que se toma el último
 * conocido (lo fijo, como las instrucciones y las herramientas, casi no cambia en un turno) y lo nuevo se suma a la
 * conversación; lo libre es lo que queda. Sin desglose anterior, o sin la conversación en él, va sin desglose.
 */
export function contextoEnVivoCon(
  anterior: ContextoConversacion | null,
  vivo: ContextoConversacion,
): ContextoConversacion {
  const base = anterior?.categorias
  const conversacion = base?.find((c) => c.id === 'messages')
  if (vivo.categorias || !base || !conversacion || anterior.maximo !== vivo.maximo)
    return { ...vivo, enVivo: true }
  const fijo = base.filter((c) => c.clase === 'usado' && c !== conversacion).reduce((s, c) => s + c.tokens, 0)
  const reserva = base.filter((c) => c.clase === 'reserva').reduce((s, c) => s + c.tokens, 0)
  const categorias = base.map((c) =>
    c === conversacion
      ? { ...c, tokens: Math.max(0, vivo.usados - fijo) }
      : c.clase === 'libre'
        ? { ...c, tokens: Math.max(0, vivo.maximo - vivo.usados - reserva) }
        : c,
  )
  return { ...vivo, categorias, enVivo: true }
}

/** Un subagente para mostrar: lo que dijo el evaluador (D-358), de Markdown a HTML seguro, como el texto de la IA. */
export function agenteParaVer(a: AgenteTrabajo, html: (texto: string) => string): AgenteTrabajo {
  if (!a.evaluador) return a
  const { dice, respuesta } = a.evaluador
  return {
    ...a,
    // Lo que dijo entre sus herramientas (T-281), en HTML como lo demás.
    pasos: a.pasos.map((p) => (p.dice === undefined ? p : { ...p, dice: html(p.dice) })),
    evaluador: {
      ...a.evaluador,
      dice: dice === null ? null : html(dice),
      respuesta: respuesta === null ? null : html(respuesta),
    },
  }
}
