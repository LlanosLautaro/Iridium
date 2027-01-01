// El avance solo (frente Frentes, D-176, D-178; `modulos/frentes/diseno-tecnico.md`; En paralelo, D-229): mira cada
// minuto si se cumplen las condiciones baratas; recién entonces lee el uso, arma la fila y abre una conversación nueva
// con el paso elegido. Hasta «A la vez» pasos en marcha y a lo sumo uno nuevo por mirada; cada uno en su lugar: la
// carpeta de un proyecto o, con Frentes en paralelo (D-274), una copia nueva para otro frente que no choca con el que
// trabaja en la carpeta, que se cierra sola al terminar. Lo que tomó va a `arranques.json` (momento `avance`) con el
// uso al empezar; al terminar cada sesión, el de después.

import { pedidoJuntarChoca, pedidoProbarJunto } from '../../compartido/juntar'
import {
  type AjusteAvance,
  type AvanceApagado,
  type CandidatoEnjambre,
  type DisponibleAvance,
  type EsperaEnjambre,
  type EstadoAvance,
  type EstadoEnjambre,
  esDeCodex,
  type FrenoAvance,
  type FrenoEnjambre,
  type MotivoCandidato,
  type MotivoEspera,
  type TamanoPaso,
  type UsoSuscripcion,
  type VentanaUso,
  type VistaEnjambre,
} from '../../compartido/puente'
import {
  type AlDiaSolo,
  ajusteDelEnjambre,
  apagado,
  ausente,
  clave,
  claveDe,
  claveRevision,
  clavesDeRevision,
  disponible,
  disponibleCodex,
  type Eleccion,
  ESPERA_ACTUALIZAR_MS,
  type EsperaVersion,
  elegirPaso,
  esperarVersion,
  type FrenteDelAvance,
  hayQueRevisar,
  type LugarLibre,
  lugarDe,
  NO_REPETIR_MS,
  type PasoSolo,
  porQueNoMira,
  puedeMirar,
  REVISAR_CADA_MS,
  type Reservas,
  type RespuestasSolas,
  type RevisionSola,
  reservado,
  sinRevisar,
  TEXTO_AL_DIA,
  TEXTO_REVISION,
  tamanoAlDia,
  textoDe,
  vaEnLugar,
} from '../core/avance'
import { LINEA_DEPENDENCIAS } from '../core/paralelo'
import type { CosaPorRepartir, FrenoRepartir, ListaPorRepartir, PasoMirado } from '../core/repartir'
import { gastoDeLosTamanos, planParaMedir, recordarMedidas, reservasDe } from '../core/tamanos'
import type { ArchivoArranques, RenglonArranque } from '../infra/arranques'
import { IaOcupada } from './conversacion'
import type { CopiaPorJuntar } from './paralelo'

/** Cada cuánto mira (D-178 › 2): las condiciones cambian con el uso de la PC y con las sesiones, no con el reloj. */
const CADA_MS = 60_000

/** Desde cuánto se anota que la vista previa del enjambre tardó en leer los proyectos (T-254). */
const VISTA_LENTA_MS = 3000
/** Lo más que espera a que se prepare la copia de un paso (T-230): crearla tarda segundos; más es que se colgó. */
export const ESPERA_COPIA_MS = 3 * 60_000

/** La promesa, o el error de `vencida` si no termina en `ms`. */
function aTiempo<T>(p: Promise<T>, ms: number, vencida: () => Error): Promise<T> {
  let reloj: ReturnType<typeof setTimeout> | undefined
  const tope = new Promise<never>((_, mal) => {
    reloj = setTimeout(() => mal(vencida()), ms)
    reloj.unref?.()
  })
  return Promise.race([p, tope]).finally(() => clearTimeout(reloj))
}

/** Si una sesión se quedó sin uso y no se sabe cuándo se libera, cuánto espera antes de volver a mirar. */
const ESPERA_SIN_HORA_MS = 30 * 60_000

/** Desde cuánto un rato sin tomar nada se recuerda para decirlo al volver (T-358). */
export const RATO_LARGO_MS = 15 * 60_000

export interface DependenciasAvance {
  ajuste: () => Promise<AjusteAvance>
  apagados: () => Promise<AvanceApagado>
  /** El uso que ya se conoce, para no leerlo cada minuto. */
  usoActual: () => UsoSuscripcion | null
  /** El uso leído de nuevo, sin gastar; null si no se pudo leer. */
  leerUso: () => Promise<UsoSuscripcion | null>
  /** Los proyectos con respuestas del usuario sin procesar (`candidatosDe`, la lectura del Arranque). */
  bandeja: () => Promise<RespuestasSolas[]>
  /** Los pasos `[ ]` marcados `sola` de los proyectos que se pueden tocar, en el orden de los proyectos y la ruta. */
  pasos: () => Promise<PasoSolo[]>
  /** Lo que cada proyecto que se puede tocar tiene para revisar (D-193); sin esto, no revisa. */
  revisiones?: () => Promise<RevisionSola[]>
  /** Los proyectos que se pueden tocar con novedades del framework sin aplicar (T-188); sin esto, no los pone al día. */
  alDia?: () => Promise<AlDiaSolo[]>
  /** Los proyectos con la IA trabajando en Iridium. */
  enMarcha: () => string[]
  /**
   * Si lo que trabaja en esa carpeta es de un proyecto por encargos (T-358): avanza solo, así que no cuenta como una IA
   * del usuario. Con «Solo cuando no uso Iridium», contarla frenaba toda la noche a los demás proyectos.
   */
  porEncargos?: () => Promise<(lugar: string) => boolean>
  /**
   * En paralelo (D-254 › 10): los proyectos donde trabaja la IA de una copia (cuentan como con una sesión en marcha) y,
   * por proyecto, las carpetas de los frentes que no se toman (con copia abierta o que chocan con una).
   */
  paralelo?: () => Promise<{
    trabajando: string[]
    frentes: { ruta: string; carpetas: string[] }[]
    /** Las copias sin su IA trabajando (T-258): con el enjambre, el paso de su frente sigue en ella. */
    quietas?: { ruta: string; frente: string; carpeta: string }[]
    /** Las copias del avance que no se pudieron juntar (T-285): el avance las retoma para juntarlas. */
    chocan?: CopiaPorJuntar[]
  }>
  /**
   * Frentes en paralelo (D-274): lo que el avance necesita para abrir copias. Sin esto, un paso por proyecto y, con la
   * IA de una copia trabajando, nada de ese proyecto.
   */
  copias?: CopiasDelAvance
  /**
   * Si el usuario tocó ese proyecto en Iridium en los últimos 10 minutos (D-229 › 4): no se toma. Con `desde` (el
   * enjambre, T-258), solo si lo tocó desde entonces.
   */
  usadoEnIridium?: (ruta: string, desde?: number | null) => boolean
  /** Hay sesión de Claude para abrir una conversación. */
  sesionLista: () => Promise<boolean>
  /**
   * El plan de Claude de la cuenta («pro», «max»; `core/tamanos` › `planDeClaude`), null si no se sabe todavía (T-213):
   * cada paso lo anota y lo que pide libre cada tamaño sale de lo medido con ese plan. Sin esto, de todo lo medido.
   */
  plan?: () => string | null
  /**
   * El plan de Codex de la cuenta, con su prefijo («codex:plus»; `core/tamanos` › `planDeCodex`), null si no se sabe
   * (T-227): cada paso con Codex lo anota y lo que pide libre cada tamaño con Codex sale de lo medido en su ventana.
   */
  planCodex?: () => string | null
  /**
   * Con qué IA trabaja el proyecto (OA-I2): la del modelo elegido para el avance solo (D-252), si Codex lo ofrece hoy.
   * Sin esto, o con un modelo de Claude, todo va con Claude.
   */
  iaDelProyecto?: (ruta: string) => Promise<Ia>
  /** El uso de Codex leído de nuevo, sin gastar; null si no hay Codex con cuenta o no se pudo leer. */
  usoCodex?: () => Promise<VentanaUso | null>
  /**
   * Abre la conversación nueva con ese primer mensaje, marcada con `marca` y el motivo `avance`; `paso` es lo que dice
   * la tarjeta de Inicio mientras trabaja (D-229 › 6); `ia`, con cuál (D-244); `frente`, la carpeta del frente del paso,
   * para la ruedita de Frentes (T-181).
   */
  arrancar: (
    ruta: string,
    marca: number,
    texto: string | null,
    paso: string,
    ia: Ia,
    frente: string | null,
  ) => Promise<void>
  archivo: ArchivoArranques
  /** Cuántos segundos lleva Iridium sin usarse (T-67). */
  segundosSinUsar: () => number
  /** Solo pruebas (`IRIDIUM_AVANCE_SIN_USAR`): reemplaza los minutos sin usar del ajuste y mira cada segundo. */
  sinUsarS?: number
  registrar?: (texto: string) => void
  ahora?: () => number
  /** Cambió lo que se muestra en el aviso al volver. */
  alCambio?: () => void
  /** La PC se apaga al terminar (T-134): no toma nada nuevo. */
  quieto?: () => boolean
  /**
   * Iridium tiene una actualización en camino (T-178): el avance no toma nada nuevo, así los que trabajan terminan y
   * entra; con un límite (`esperarVersion`, T-358). El enjambre no la
   * espera: se lanzó a mano para trabajar ya, y la actualización entra cuando termina.
   */
  esperaActualizar?: () => boolean
  /**
   * La versión nueva ya esperó su plazo y está por entrar (T-430): nadie toma nada, tampoco el enjambre, que sigue solo
   * al volver a abrir. Termina cuando entra o cuando Actualizar suelta el trabajo.
   */
  porEntrar?: () => boolean
  /** Los proyectos que no se leen porque su conversación se usó fuera de Iridium hace poco (para la vista previa). */
  afuera?: () => Promise<string[]>
  /** Detiene la conversación de esa carpeta (la del proyecto o la de una copia): cerrar las del enjambre (Q-419). */
  detener?: (lugar: string) => Promise<void>
  /** Cambió el enjambre (T-197): se lanzó, tomó un paso, terminó uno o se terminó. */
  alEnjambre?: (e: EstadoEnjambre) => void
}

/** Lo que el avance solo usa de En paralelo para trabajar un frente en una copia (D-274 › 4 y 6). */
export interface CopiasDelAvance {
  /** Los frentes del proyecto con lo que tocan y sus choques (los del mapa). */
  frentes: (proyecto: string) => Promise<readonly FrenteDelAvance[]>
  /** Qué frentes pueden abrir una copia ahora (`puedeIrEnParalelo`: git, cambios sin commit, el tope de copias). */
  pueden: (proyecto: string, frentes: readonly FrenteDelAvance[]) => Promise<ReadonlySet<string>>
  /** Por qué no puede abrir una copia cada frente que no puede, en palabras (para la vista previa del enjambre). */
  motivos?: (proyecto: string, frentes: readonly FrenteDelAvance[]) => Promise<ReadonlyMap<string, string>>
  /** Abre la copia del frente para un paso del avance; da su carpeta. Tira si no pudo. */
  abrir: (proyecto: string, frente: string) => Promise<string>
  /** Terminó el paso de esa copia: se junta y, si quedó todo juntado, se borra. */
  cerrar: (carpeta: string) => Promise<void>
}

/** Lo leído de un proyecto que trabaja por encargos, para saber qué se podría repartir en él (PA-I21). */
export interface LecturaParaRepartir {
  ruta: string
  nombre: string
  /** Todo lo que falta en sus rutas, también lo que no se puede tomar. */
  pasos: PasoMirado[]
  /** Sus respuestas sin procesar; null si no hay. */
  respuestas: RespuestasSolas | null
  /** El frente de cada pregunta respondida, por su código. */
  frenteDe: Record<string, { nombre: string; carpeta: string }>
  /** Los comentarios de la Revisión abiertos. */
  comentarios: { codigo: string; titulo: string; frente: { nombre: string; carpeta: string } | null }[]
  revision: RevisionSola
  alDia: AlDiaSolo | null
  /** Lo que apagó el usuario, sin contar que un proyecto por encargos no lo toma el avance solo. */
  apagados: AvanceApagado
  /** Su conversación se usó fuera de Iridium hace poco. */
  afuera: boolean
}

/** Las dos IA con que puede trabajar un paso (D-244). */
export type Ia = 'claude' | 'codex'

const usoAnotado = (u: UsoSuscripcion | null) => ({
  periodo: u?.cincoHoras?.usado ?? 0,
  semana: u?.semana?.usado ?? 0,
})

/** Codex tiene una sola ventana (D-244): va como período y la semana queda en 0. */
const usoCodexAnotado = (u: VentanaUso | null) => ({ periodo: u?.usado ?? 0, semana: 0 })

export class AvanceSolo {
  private temporizador: NodeJS.Timeout | null = null
  private mirada: Promise<void> | null = null
  /** Pidieron mirar mientras miraba, porque terminó una conversación: al terminar, mira otra vez. */
  private otraMirada = false
  private cerrado = false
  /**
   * Lo que tomó y sigue trabajando, por lugar (D-229 › 1, D-274 › 3): la carpeta del proyecto o la de una copia, con su
   * proyecto y la carpeta de su frente (vacía si no es un paso de un frente). Al terminar cada uno se anota lo gastado.
   */
  private readonly enCurso = new Map<
    string,
    { cuando: number; tamano: TamanoPaso; ia: Ia; proyecto: string; frente: string; copia: boolean }
  >()
  /** Lo último que tomó en cada lugar, aunque ya haya terminado: si se cortó sin uso, se lo marca (D-194). */
  private readonly ultimos = new Map<string, number>()
  /**
   * Hasta cuándo no toma nada con cada IA: una sesión se quedó sin uso y el período todavía no se liberó (D-194). Cada
   * IA tiene su uso: sin el de Codex, lo de Claude sigue (D-244).
   */
  private readonly esperaHasta: Record<Ia, number> = { claude: 0, codex: 0 }
  private readonly ahora: () => number
  /**
   * El enjambre (T-197, D-284): desde cuándo está lanzado (null si no), cuántos pasos tomó y cómo terminó el último. Con
   * él, cada mirada toma hasta llenar su tope (no uno por minuto) y la revisión de un proyecto no espera el día.
   */
  private enjambreDesde: number | null = null
  private enjambreTomados = 0
  private enjambreTope = 0
  private enjambreFin: EstadoEnjambre['fin'] = null
  /** Mira los proyectos para tomar (R-182). */
  private enjambreBuscando = false
  /** Lo que no tomó en la última mirada y por qué, y lo que frenó a todos (R-182). */
  private enjambreEsperan: EsperaEnjambre[] = []
  private enjambreFreno: FrenoEnjambre | null = null
  /** Lo último anotado en el registro de por qué no toma más: se anota cuando cambia, no cada minuto. */
  private enjambreAnotado = ''
  /**
   * Por qué la última `tomar` no tomó (R-182): lo que frenó a todos o lo que esperó en cada proyecto; null si tomó o si
   * el tope ya está lleno (eso no es esperar).
   */
  private porQueNo: { freno: FrenoEnjambre | null; esperan: EsperaEnjambre[] } | null = null
  /** Cuántas vistas previas se están armando: mientras, los proyectos y las copias se leen como con el enjambre. */
  private previendo = 0
  /**
   * El uso de Claude leído en esta vuelta del enjambre (T-254): leerlo abre Claude Code y tarda; entre un paso y el
   * siguiente de la misma vuelta no cambia (lo que reservan los que acaba de tomar ya se resta aparte).
   */
  private usoDeLaVuelta: UsoSuscripcion | null = null
  /** Cuánto tardó leer los proyectos en esta vuelta (T-254): va al registro con lo que tardó la vuelta. */
  private filaMs = 0
  /** La espera por una versión nueva de Iridium (T-358). */
  private version: EsperaVersion = null
  /** Por qué el avance de siempre no toma nada, desde cuándo, y el último rato largo sin tomar (T-358). */
  private freno: FrenoAvance | null = null
  private frenoDesde = 0
  private antes: EstadoAvance['antes'] = null

  constructor(private readonly d: DependenciasAvance) {
    this.ahora = d.ahora ?? Date.now
  }

  /** Al abrir Iridium: empieza a mirar. */
  iniciar(): void {
    if (this.cerrado || this.temporizador) return
    this.temporizador = setInterval(() => void this.mirar(), this.d.sinUsarS !== undefined ? 1000 : CADA_MS)
    this.temporizador.unref?.()
  }

  cerrar(): void {
    this.cerrado = true
    if (this.temporizador) clearInterval(this.temporizador)
    this.temporizador = null
  }

  /**
   * Una mirada: anota lo gastado de cada uno que terminó y, si se cumple todo, toma a lo sumo un paso nuevo. Con el
   * enjambre, toma hasta llenar su tope y, si no tomó nada y no le queda ninguno trabajando, termina.
   */
  mirar(): Promise<void> {
    if (this.cerrado) return Promise.resolve()
    // Si ya está mirando, la misma mirada: quien espera, espera a que termine.
    if (!this.mirada)
      this.mirada = this.unaMirada().finally(() => {
        this.mirada = null
        if (this.otraMirada) {
          this.otraMirada = false
          void this.mirar()
        }
      })
    return this.mirada
  }

  /**
   * Terminó una conversación: mira ya. Si justo estaba mirando, esa mirada pudo pasar antes de verla terminada: mira otra
   * vez al terminar (si no, el enjambre no se entera hasta la vuelta del minuto y queda «1 de 3» sin que trabaje nadie).
   */
  alTerminarUna(): Promise<void> {
    if (this.mirada) this.otraMirada = true
    return this.mirar()
  }

  private async unaMirada(): Promise<void> {
    try {
      await this.terminado()
      if (this.enjambreDesde === null) await this.tomar()
      else {
        // El botón dice «buscando…» mientras mira (R-182): leer los proyectos y el uso tarda unos segundos.
        if (!this.enjambreBuscando) {
          this.enjambreBuscando = true
          this.avisarEnjambre()
        }
        let tomo = 0
        this.porQueNo = null
        const desde = Date.now()
        this.filaMs = 0
        this.usoDeLaVuelta = null
        // Un paso por vuelta; el tope lo pone `puedeMirar` con «A la vez» del enjambre (y este límite, por las dudas).
        try {
          while (this.enjambreDesde !== null && tomo < this.enjambreTope && (await this.tomar())) tomo++
        } finally {
          this.usoDeLaVuelta = null
        }
        // Lo que tardó en tomar (T-254): así se ve en el registro si algo lo frena entre uno y otro.
        if (tomo > 0)
          this.d.registrar?.(
            `Avance solo: el enjambre tomó ${tomo} en ${segundos(Date.now() - desde)} (leer los proyectos: ${segundos(this.filaMs)})`,
          )
        this.enjambreBuscando = false
        this.anotarEspera()
        // Le deja lugar a la versión nueva: no terminó, sigue cuando entre.
        const espera = this.d.porEntrar?.() === true && !this.d.quieto?.()
        if (this.enjambreDesde !== null && this.enCurso.size === 0 && tomo === 0 && !espera)
          this.terminarEnjambre(this.d.quieto?.() ? 'quieto' : this.enjambreTomados > 0 ? 'listo' : 'nada')
        else this.avisarEnjambre()
      }
    } catch (e) {
      const mensaje = e instanceof Error ? e.message : String(e)
      this.d.registrar?.(`Avance solo: falló al mirar: ${mensaje}`)
      // Con el enjambre, el fallo se dice (R-182): si no quedó ninguno trabajando, termina con el error a la vista.
      if (this.enjambreDesde !== null) {
        this.enjambreBuscando = false
        if (this.enCurso.size === 0) this.terminarEnjambre('fallo', mensaje)
        else this.avisarEnjambre()
      }
    }
  }

  /**
   * Lo que no tomó en esta mirada y por qué (R-182), para el botón, su cartel y el aviso del fin; al registro, solo
   * cuando cambia. Con el tope lleno no hay nada que explicar: queda lo de antes.
   */
  private anotarEspera(): void {
    const no = this.porQueNo
    if (!no) return
    this.enjambreEsperan = no.esperan
    this.enjambreFreno = no.freno
    const texto = [
      ...(no.freno ? [no.freno] : []),
      ...no.esperan.map((e) => `${e.nombre} (${e.motivo})`),
    ].join(', ')
    if (texto && texto !== this.enjambreAnotado)
      this.d.registrar?.(`Avance solo: el enjambre no toma más: ${texto}`)
    this.enjambreAnotado = texto
  }

  /** Cómo va el avance solo y por qué no toma nada (T-358). */
  estado(): EstadoAvance {
    return { trabajando: this.enCurso.size, freno: this.freno, antes: this.antes }
  }

  /**
   * Lo que frena al avance de siempre en esta mirada; null si tomó o ya trabajan todos los que entran. Al registro va
   * cuando cambia el motivo, salvo que uses Iridium: eso pasa a cada rato y no explica nada.
   */
  private frenado(freno: FrenoAvance | null): false {
    const ahora = this.ahora()
    const viejo = this.freno
    if (JSON.stringify(viejo) === JSON.stringify(freno)) return false
    this.freno = freno
    if (viejo?.motivo !== freno?.motivo) {
      const duro = ahora - this.frenoDesde
      // Queda el más largo de las últimas 12 horas: uno corto de la mañana no tapa el que explica la noche.
      const guardado = this.antes && ahora - this.antes.hasta < NO_REPETIR_MS ? this.antes : null
      if (
        viejo &&
        SE_RECUERDAN.has(viejo.motivo) &&
        duro >= RATO_LARGO_MS &&
        duro >= (guardado ? guardado.hasta - guardado.desde : 0)
      )
        this.antes = { freno: viejo, desde: this.frenoDesde, hasta: ahora }
      this.frenoDesde = ahora
      if (freno && SE_RECUERDAN.has(freno.motivo))
        this.d.registrar?.(`Avance solo: no toma nada (${freno.motivo})`)
      else if (!freno && viejo) this.d.registrar?.('Avance solo: sigue')
    }
    this.d.alCambio?.()
    return false
  }

  /** Lo que muestra Proyectos del enjambre. */
  estadoEnjambre(): EstadoEnjambre {
    return {
      activo: this.enjambreDesde !== null,
      desde: this.enjambreDesde,
      tope: this.enjambreTope,
      trabajando: this.enCurso.size,
      tomados: this.enjambreTomados,
      buscando: this.enjambreDesde !== null && this.enjambreBuscando,
      esperan: this.enjambreEsperan,
      freno: this.enjambreFreno,
      fin: this.enjambreFin,
    }
  }

  /** Si hay un enjambre lanzado, o se arma su vista previa (las copias en paralelo usan su tope mientras dura). */
  get enjambreActivo(): boolean {
    return this.enjambreDesde !== null || this.previendo > 0
  }

  /**
   * **Enjambre** (T-197, D-284): lanza el avance en el momento, hasta su tope, y mira enseguida. Terminarlo deja de
   * tomar; lo que trabaja sigue hasta terminar, salvo con `cortar` (Q-419): ahí se detienen las conversaciones que abrió.
   */
  async enjambre(activo: boolean, cortar = false): Promise<EstadoEnjambre> {
    if (!activo) {
      const desde = this.enjambreDesde
      if (desde === null) return this.estadoEnjambre()
      const suyos = [...this.enCurso].filter(([, t]) => t.cuando >= desde).map(([lugar]) => lugar)
      this.terminarEnjambre(cortar ? 'cortado' : 'a-mano')
      if (cortar && this.d.detener)
        await Promise.all(
          suyos.map((lugar) =>
            this.d
              .detener?.(lugar)
              .catch((err) =>
                this.d.registrar?.(
                  `Avance solo: no se pudo detener ${lugar}: ${err instanceof Error ? err.message : err}`,
                ),
              ),
          ),
        )
      return this.estadoEnjambre()
    }
    if (this.enjambreDesde !== null || this.cerrado) return this.estadoEnjambre()
    this.enjambreDesde = this.ahora()
    this.enjambreTomados = 0
    this.enjambreTope = (await this.d.ajuste()).enjambre
    this.enjambreFin = null
    this.enjambreEsperan = []
    this.enjambreFreno = null
    this.enjambreAnotado = ''
    // Ya se ve «buscando…»: la mirada que sigue tarda unos segundos en tomar el primero (R-182).
    this.enjambreBuscando = true
    this.d.registrar?.(`Avance solo: enjambre lanzado, hasta ${this.enjambreTope} a la vez`)
    this.avisarEnjambre()
    // Mira enseguida, sin esperar: abrir las conversaciones tarda y el botón responde ya. Si justo estaba mirando (sin
    // el enjambre), mira otra vez al terminar esa mirada.
    const antes = this.mirada
    void (antes ? antes.then(() => this.mirar()) : this.mirar())
    return this.estadoEnjambre()
  }

  private terminarEnjambre(motivo: NonNullable<EstadoEnjambre['fin']>['motivo'], detalle?: string): void {
    this.enjambreDesde = null
    this.enjambreBuscando = false
    this.enjambreFin = {
      cuando: this.ahora(),
      motivo,
      tomados: this.enjambreTomados,
      esperan: this.enjambreEsperan,
      freno: this.enjambreFreno,
      ...(detalle ? { detalle } : {}),
    }
    this.d.registrar?.(`Avance solo: enjambre terminado (${motivo}), tomó ${this.enjambreTomados}`)
    this.avisarEnjambre()
  }

  private avisarEnjambre(): void {
    this.d.alEnjambre?.(this.estadoEnjambre())
  }

  /**
   * Una sesión se cortó por el uso agotado (D-194): no toma nada hasta que se libere (sin la hora, media hora) y, si era
   * la suya, la marca para que no cuente como tomada y el aviso diga que se quedó sin uso.
   */
  sinUso(ruta: string, libera: number | null, ia: Ia = 'claude'): void {
    const ahora = this.ahora()
    this.esperaHasta[ia] = Math.max(
      this.esperaHasta[ia],
      libera && libera > ahora ? libera : ahora + ESPERA_SIN_HORA_MS,
    )
    this.d.registrar?.(
      `Avance solo: sin uso${ia === 'codex' ? ' de Codex' : ''}, espera hasta ${new Date(this.esperaHasta[ia]).toLocaleTimeString()}`,
    )
    const cuando = this.ultimos.get(ruta)
    if (cuando === undefined) return
    this.ultimos.delete(ruta)
    void this.d.archivo
      .cambiar(cuando, { agotado: true })
      // Si era una revisión, no llegó a mirar lo suyo: queda para la próxima (Q-419).
      .then(() => this.d.archivo.olvidarRevisados(cuando))
      .then(() => this.d.alCambio?.())
      .catch(() => {})
  }

  /** Las sesiones que abrió y terminaron: lee el uso una vez y anota el de después de cada una (D-178 › 6). */
  private async terminado(): Promise<void> {
    const trabajando = new Set(this.d.enMarcha().map(normal))
    const listos = [...this.enCurso].filter(([lugar]) => !trabajando.has(normal(lugar)))
    if (listos.length === 0) return
    for (const [lugar] of listos) this.enCurso.delete(lugar)
    // Cuándo terminó y si el usuario estaba (D-229 › 7), antes de leer el uso, que tarda.
    const termino = this.ahora()
    const ausenteAlTerminar = ausente(this.d.segundosSinUsar(), await this.d.ajuste(), this.d.sinUsarS)
    // El uso de Claude se lee solo si terminó alguno suyo: leerlo abre Claude Code.
    const uso = listos.some(([, t]) => t.ia === 'claude') ? await this.d.leerUso().catch(() => null) : null
    const codex = listos.some(([, t]) => t.ia === 'codex')
      ? await this.d.usoCodex?.().catch(() => null)
      : null
    const { momentos } = await this.d.archivo.leer()
    for (const [, t] of listos) {
      const r = momentos.find((m) => m.cuando === t.cuando)
      if (!r) continue
      await this.d.archivo.cambiar(t.cuando, {
        termino,
        ausenteAlTerminar,
        ...(r.uso
          ? {
              uso: {
                ...r.uso,
                despues:
                  t.ia === 'codex' ? (codex ? usoCodexAnotado(codex) : null) : uso ? usoAnotado(uso) : null,
              },
            }
          : {}),
      })
    }
    // Lo medido de los que terminaron queda recordado por plan (T-213): sobrevive a los 7 días de `momentos`.
    const datos = await this.d.archivo.leer()
    const medidas = recordarMedidas(datos.medidas, datos.momentos)
    if (medidas !== datos.medidas) await this.d.archivo.guardar({ medidas: [...medidas] }).catch(() => {})
    this.d.alCambio?.()
    if (this.enjambreDesde !== null) this.avisarEnjambre()
    // La copia de un paso que terminó se junta y, si quedó todo juntado, se borra sola (D-274 › 6).
    for (const [lugar, t] of listos)
      if (t.copia)
        await this.d.copias?.cerrar(lugar).catch((e: unknown) => {
          this.d.registrar?.(
            `Avance solo: no se pudo cerrar la copia ${lugar}: ${e instanceof Error ? e.message : String(e)}`,
          )
        })
  }

  /** Cuántos de los suyos siguen en marcha y cuántas sesiones del usuario trabajan (D-229 › 2). */
  private async sesiones(): Promise<{ enCursoSuyos: number; trabajandoTuyas: number; tuyas: string[] }> {
    const deEncargos = (await this.d.porEncargos?.()) ?? (() => false)
    const suyos = new Set([...this.enCurso.keys()].map(normal))
    const tuyas = this.d.enMarcha().filter((r) => !suyos.has(normal(r)) && !deEncargos(r))
    return { enCursoSuyos: this.enCurso.size, trabajandoTuyas: tuyas.length, tuyas }
  }

  /** Si toca dejarle lugar a una versión nueva de Iridium (T-178), hasta cuándo como mucho; null si no. */
  private esperaVersion(): number | null {
    const v = esperarVersion(this.version, {
      enCamino: this.d.esperaActualizar?.() ?? false,
      enCursoSuyos: this.enCurso.size,
      ahora: this.ahora(),
      porEntrar: this.d.porEntrar?.() === true,
    })
    if (v && 'sigueHasta' in v && !(this.version && 'sigueHasta' in this.version))
      this.d.registrar?.(
        'Avance solo: la versión nueva de Iridium no pudo entrar en media hora; sigue sin ella',
      )
    this.version = v
    return v && 'espera' in v ? v.espera + ESPERA_ACTUALIZAR_MS : null
  }

  /** Cuándo vuelve a haber uso, si se sabe: lo que esperaba una sesión que se quedó sin él, o el período. */
  private liberaUso(uso: UsoSuscripcion | null): { hasta?: number } {
    const hasta = Math.max(this.esperaHasta.claude, uso?.cincoHoras?.libera ?? 0)
    return hasta > this.ahora() ? { hasta } : {}
  }

  /** Toma a lo sumo un paso; true si tomó uno (con el enjambre, mira si entra otro). */
  private async tomar(): Promise<boolean> {
    // Con Cerrar o Apagar al terminar armado, nada; el enjambre lo dice (antes quedaba lanzado sin decir por qué).
    if (this.d.quieto?.()) return this.no('apagar')
    if (this.enjambreDesde !== null && this.d.porEntrar?.()) return this.no('actualizar')
    const guardado = await this.d.ajuste()
    // La actualización en camino frena al avance de siempre (T-178), no al enjambre.
    if (this.enjambreDesde === null && guardado.prendido) {
      const hasta = this.esperaVersion()
      // Con pasos trabajando todavía no corre el límite: la hora se dice recién cuando corre.
      if (hasta !== null)
        return this.frenado({
          motivo: 'actualizar',
          ...(this.enCurso.size === 0 && !this.d.porEntrar?.() ? { hasta } : {}),
        })
    }
    const ajuste = this.enjambreDesde !== null ? ajusteDelEnjambre(guardado) : guardado
    const { conCodex, esperaClaude, esperaCodex } = this.conQue(ajuste)
    if (ajuste.prendido && esperaClaude && (!conCodex || esperaCodex))
      return this.no('sin-uso', [], this.liberaUso(null))
    const { tuyas, ...sesiones } = await this.sesiones()
    const condiciones = {
      ajuste,
      ahora: this.ahora(),
      segundosSinUsar: this.d.segundosSinUsar(),
      sinUsarS: this.d.sinUsarS ?? null,
      ...sesiones,
    }
    const conocido = this.d.usoActual()
    // Con Codex, el uso de Claude no frena a todos: cada proyecto mira el de su IA al elegir.
    const porQue = porQueNoMira({ ...condiciones, uso: conCodex ? null : conocido })
    if (porQue === 'lleno') return this.no(null)
    if (porQue === 'sin-uso') return this.no('sin-uso', [], this.liberaUso(conocido))
    if (porQue !== null) {
      const proyectos = [...new Set(tuyas.map((r) => r.split(/[\\/]/).filter(Boolean).at(-1) ?? r))]
      if (this.enjambreDesde === null)
        this.frenado({ motivo: porQue, ...(porQue === 'tuyas' ? { proyectos } : {}) })
      return false
    }
    // La fila primero, con el uso que ya se conoce (sin él, como con el período entero): leer el uso abre Claude Code,
    // y sin nada para tomar no se lo abre cada minuto toda la noche (paso 8).
    const desdeFila = Date.now()
    const fila = await this.fila(ajuste, this.enjambreDesde)
    this.filaMs += Date.now() - desdeFila
    const { iaDe, reservasIa, reserva, usoCodex, libreCodex } = await this.medios(
      fila,
      ajuste,
      conCodex,
      esperaCodex,
    )
    const elegir = (libreClaude: number) =>
      elegirPaso(
        fila.bandeja,
        fila.pasos,
        (ruta) => (iaDe(ruta) === 'codex' ? libreCodex - reserva('codex') : libreClaude - reserva('claude')),
        ajuste,
        fila.tomados,
        fila.revisiones,
        fila.alDia,
        (ruta) => reservasIa(iaDe(ruta)),
      )
    const conocidoLibre = esperaClaude
      ? 0
      : conocido
        ? (disponible(conocido, ajuste, this.ahora()) ?? 0)
        : 100
    // Lo que no entró y por qué (R-182): con lo libre con que se eligió, lo nuevo que no entra es por el uso.
    const esperan = (libreClaude: number) => {
      const cuanto = (e: Eleccion) => {
        const ruta = rutaDe(e)
        const libre = iaDe(ruta) === 'codex' ? libreCodex - reserva('codex') : libreClaude - reserva('claude')
        return { pide: reservasIa(iaDe(ruta))[tamanoDe(e)], libre }
      }
      return esperasDe(
        fila.pendientes,
        fila.tomados,
        (e) => {
          const c = cuanto(e)
          return ajuste.tamanos.includes(tamanoDe(e)) && c.libre > c.pide
        },
        (e) => (ajuste.tamanos.includes(tamanoDe(e)) ? cuanto(e) : null),
      )
    }
    let elegido = elegir(conocidoLibre)
    if (!elegido) return this.noHay(esperan(conocidoLibre))
    let uso: UsoSuscripcion | null = null
    if (iaDe(rutaDe(elegido)) === 'claude') {
      // Con el enjambre, una lectura por vuelta (T-254); el avance de siempre toma uno por minuto y lo lee cada vez.
      uso = this.enjambreDesde !== null && this.usoDeLaVuelta ? this.usoDeLaVuelta : await this.d.leerUso()
      if (this.enjambreDesde !== null) this.usoDeLaVuelta = uso
      const libre = disponible(uso, ajuste, this.ahora())
      // Sin uso de Claude, todavía puede ir un proyecto con Codex.
      const libreLeido = libre === null || libre <= 0 ? 0 : libre
      elegido = elegir(libreLeido)
      if (!elegido) return libreLeido > 0 ? this.noHay(esperan(libreLeido)) : this.sinLibre(uso, esperan(0))
    }
    // Codex no necesita la sesión de Claude (su uso leído ya dice que tiene cuenta): sin ella, solo lo de Codex.
    if (iaDe(rutaDe(elegido)) === 'claude' && !(await this.d.sesionLista())) {
      elegido = conCodex ? elegir(0) : null
      if (!elegido || iaDe(rutaDe(elegido)) !== 'codex') return this.no('sin-sesion')
    }
    const ia = iaDe(rutaDe(elegido))
    // Mientras leía, pudo volver el usuario o arrancar otra sesión.
    if (
      !puedeMirar({
        ...condiciones,
        segundosSinUsar: this.d.segundosSinUsar(),
        ...(await this.sesiones()),
        uso: ia === 'claude' ? uso : null,
      })
    )
      return false
    // La carpeta pudo ocuparse mientras se leía el uso: lo elegido queda para la próxima mirada.
    const ruta = normal(rutaDe(elegido))
    if (
      !(elegido.tipo === 'paso' && elegido.paso.enCopia) &&
      this.d.enMarcha().some((r) => normal(r) === ruta)
    )
      return false
    return this.empezar(elegido, ia === 'codex' ? null : uso, ajuste, ia, usoCodex)
  }

  /** Con qué IA puede ir y cuál espera su uso (D-252, D-194). */
  private conQue(ajuste: AjusteAvance): { conCodex: boolean; esperaClaude: boolean; esperaCodex: boolean } {
    return {
      // Con un modelo de Codex elegido para el avance y Codex en la PC, va con Codex (D-252).
      conCodex:
        esDeCodex(ajuste.modelo) && this.d.iaDelProyecto !== undefined && this.d.usoCodex !== undefined,
      esperaClaude: this.ahora() < this.esperaHasta.claude,
      esperaCodex: this.ahora() < this.esperaHasta.codex,
    }
  }

  /** Con qué cuenta cada proyecto de la fila: su IA, lo que pide libre cada tamaño y lo que reservan los que trabajan. */
  private async medios(
    fila: Fila,
    ajuste: AjusteAvance,
    conCodex: boolean,
    esperaCodex: boolean,
  ): Promise<{
    iaDe: (ruta: string) => Ia
    reservasIa: (ia: Ia) => Reservas
    reserva: (ia: Ia) => number
    usoCodex: VentanaUso | null
    libreCodex: number
  }> {
    const ias = conCodex ? await this.ias(fila) : new Map<string, Ia>()
    // Lo que pide libre cada tamaño (D-299): cada IA con lo medido en su ventana y con su plan (T-227).
    const reservasIa = (ia: Ia): Reservas => (ia === 'codex' ? fila.reservasCodex : fila.reservas)
    // El uso de Codex se lee sin gastar y sin abrir nada, solo si algún proyecto de la fila va con Codex.
    const usoCodex =
      !esperaCodex && [...ias.values()].includes('codex')
        ? await (this.d.usoCodex?.() ?? Promise.resolve(null)).catch(() => null)
        : null
    return {
      iaDe: (ruta) => ias.get(ruta) ?? 'claude',
      reservasIa,
      // Lo que reservan los que están en marcha se resta antes de elegir (D-229 › 3), de la IA de cada uno.
      reserva: (ia) =>
        reservado(
          [...this.enCurso.values()].filter((t) => t.ia === ia).map((t) => t.tamano),
          reservasIa(ia),
        ),
      usoCodex,
      libreCodex: disponibleCodex(usoCodex, ajuste, this.ahora()) ?? 0,
    }
  }

  /**
   * La vista previa del enjambre: lo que tomaría si se lanzara ahora (o lo que le queda, si ya corre), proyecto por
   * proyecto, y lo que no con su porqué. No toma nada ni lee el uso de nuevo (leerlo abre Claude Code): usa el conocido.
   */
  async vista(): Promise<VistaEnjambre> {
    const ajuste = ajusteDelEnjambre(await this.d.ajuste())
    const { conCodex, esperaClaude, esperaCodex } = this.conQue(ajuste)
    this.previendo++
    let fila: Fila
    let afuera: string[]
    const desde = Date.now()
    try {
      ;[fila, afuera] = await Promise.all([
        this.fila(ajuste, this.enjambreDesde ?? this.ahora(), true),
        this.d.afuera?.().catch(() => []) ?? Promise.resolve([]),
      ])
    } finally {
      this.previendo--
    }
    // El cartel espera esto para decir qué tomaría (T-254): si tarda, que quede en el registro.
    if (Date.now() - desde >= VISTA_LENTA_MS)
      this.d.registrar?.(
        `Avance solo: el cartel del enjambre tardó ${segundos(Date.now() - desde)} en leer los proyectos`,
      )
    const { iaDe, reservasIa, reserva, libreCodex } = await this.medios(fila, ajuste, conCodex, esperaCodex)
    const conocido = this.d.usoActual()
    const libreConocido = conocido ? disponible(conocido, ajuste, this.ahora()) : 100
    const sinUsoClaude = esperaClaude || libreConocido === null || libreConocido <= 0
    const libreClaude = sinUsoClaude ? 0 : (libreConocido ?? 0)
    const libreDe = (ruta: string) =>
      iaDe(ruta) === 'codex' ? libreCodex - reserva('codex') : libreClaude - reserva('claude')
    const freno: FrenoEnjambre | null = this.d.quieto?.()
      ? 'apagar'
      : conCodex
        ? esperaClaude && esperaCodex
          ? 'sin-uso'
          : null
        : sinUsoClaude
          ? 'sin-uso'
          : (await this.d.sesionLista().catch(() => true))
            ? null
            : 'sin-sesion'
    const proyectos = new Map<string, { nombre: string; candidatos: CandidatoEnjambre[] }>()
    for (const c of fila.candidatos) {
      const ruta = rutaDe(c.e)
      const t = tamanoDe(c.e)
      let motivo = c.motivo
      let detalle = c.detalle
      if (!motivo) {
        const pide = reservasIa(iaDe(ruta))[t]
        const libre = libreDe(ruta)
        if (fila.tomados.has(claveDe(c.e))) motivo = 'reciente'
        else if (!ajuste.tamanos.includes(t)) motivo = 'tamano'
        else if (!(libre > pide)) {
          motivo = 'uso'
          detalle = `pide más de ${Math.round(pide)} % del período libre y hay ${Math.max(0, Math.round(libre))} %`
        }
      }
      const k = normal(ruta)
      if (!proyectos.has(k)) proyectos.set(k, { nombre: c.nombre, candidatos: [] })
      proyectos.get(k)?.candidatos.push(paraVer(c, motivo, detalle))
    }
    return {
      freno,
      trabajando: this.enCurso.size,
      libre: conCodex && !conocido ? null : Math.max(0, Math.round(libreClaude - reserva('claude'))),
      proyectos: [...proyectos.values()]
        .map((p) => ({
          ...p,
          // Lo que toma, primero.
          candidatos: [...p.candidatos.filter((c) => !c.motivo), ...p.candidatos.filter((c) => c.motivo)],
        }))
        .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
      afuera: [...afuera].sort((a, b) => a.localeCompare(b, 'es')),
    }
  }

  /**
   * Lo que el avance solo tiene para tomar en cada proyecto (R-196, el robot de la tarjeta): lo mismo que mira la vista
   * previa, sin el uso (eso cambia de un minuto a otro y no dice si el proyecto tiene algo) y sin marcarse como enjambre
   * (las copias en paralelo no cambian su tope mientras mira). No toma ni gasta nada.
   */
  async disponibles(): Promise<DisponibleAvance[]> {
    const ajuste = ajusteDelEnjambre(await this.d.ajuste())
    const fila = await this.fila(ajuste, this.enjambreDesde ?? this.ahora(), true)
    const porRuta = new Map<string, DisponibleAvance>()
    for (const c of fila.candidatos) {
      const ruta = rutaDe(c.e)
      const t = tamanoDe(c.e)
      const motivo =
        c.motivo ??
        (fila.tomados.has(claveDe(c.e)) ? 'reciente' : !ajuste.tamanos.includes(t) ? 'tamano' : null)
      const k = normal(ruta)
      if (!porRuta.has(k)) porRuta.set(k, { ruta, candidatos: [] })
      porRuta.get(k)?.candidatos.push(paraVer(c, motivo, motivo ? c.detalle : undefined))
    }
    return [...porRuta.values()]
  }

  /**
   * Lo que se podría repartir en un proyecto que trabaja por encargos, y por qué no lo demás (PA-I21): el mismo cálculo
   * con que el avance solo elige, sobre ese proyecto. No toma nada, no abre nada ni lee el uso de nuevo.
   */
  async paraRepartir(l: LecturaParaRepartir): Promise<ListaPorRepartir> {
    const ajuste = await this.d.ajuste()
    const sePueden = new Map<PasoMirado, PasoSolo>()
    for (const x of l.pasos)
      if (x.motivo === null && x.paso.tamano) sePueden.set(x, { ...x.paso, tamano: x.paso.tamano })
    const fila = await this.fila(ajuste, null, true, {
      apagados: l.apagados,
      bandeja: l.respuestas ? [l.respuestas] : [],
      pasos: [...sePueden.values()],
      revisiones: [l.revision],
      alDia: l.alDia ? [l.alDia] : [],
    })
    const { conCodex, esperaClaude, esperaCodex } = this.conQue(ajuste)
    const { iaDe, reservasIa, reserva, libreCodex } = await this.medios(
      // Con la revisión siempre, aunque esté vacía: así se sabe con qué IA va el proyecto.
      { ...fila, revisiones: [l.revision] },
      ajuste,
      conCodex,
      esperaCodex,
    )
    const ia = iaDe(l.ruta)
    const conocido = this.d.usoActual()
    const libreIa =
      ia === 'codex'
        ? esperaCodex
          ? 0
          : libreCodex
        : esperaClaude
          ? 0
          : conocido
            ? (disponible(conocido, ajuste, this.ahora()) ?? 0)
            : 100
    const freno = await this.frenoParaRepartir(l, ajuste, ia, libreIa)
    // Sin nada de uso, eso frena a todo: cada cosa dice lo suyo, no cuánto le falta.
    const libre = (freno?.motivo === 'sin-uso' ? 100 : libreIa) - reserva(ia)
    // El orden: lo que elegiría, y después lo que elegiría sin eso.
    const tomados = new Set(fila.tomados)
    const orden = new Map<string, number>()
    for (;;) {
      const e = elegirPaso(
        fila.bandeja,
        fila.pasos,
        libre,
        ajuste,
        tomados,
        fila.revisiones,
        fila.alDia,
        () => reservasIa(ia),
      )
      if (!e) break
      orden.set(claveDe(e), orden.size)
      tomados.add(claveDe(e))
    }
    /** Por qué no entra una cosa, si su documento la deja. */
    const porque = (c: Candidato): Pick<CosaPorRepartir, 'motivo' | 'detalle'> => {
      if (c.motivo === 'apagado') return { motivo: 'apagado-aca' }
      if (c.motivo) return { motivo: 'trabajando' }
      if (orden.has(claveDe(c.e))) return { motivo: null }
      return fila.tomados.has(claveDe(c.e)) ? { motivo: 'reciente' } : porTamano(tamanoDe(c.e))
    }
    const porTamano = (t: TamanoPaso): Pick<CosaPorRepartir, 'motivo' | 'detalle'> => {
      if (!ajuste.tamanos.includes(t)) return { motivo: 'tamano' }
      const pide = reservasIa(ia)[t]
      return libre > pide
        ? { motivo: null }
        : {
            motivo: 'uso',
            detalle: `pide más de ${Math.round(pide)} % libre y hay ${Math.max(0, Math.round(libre))} %`,
          }
    }
    const lugar = (e: Eleccion) => orden.get(claveDe(e)) ?? Number.MAX_SAFE_INTEGER
    const comunes = { carpeta: '', codigos: [] as string[], toca: null }
    const cosas: { orden: number; cosa: CosaPorRepartir }[] = []
    const candidato = (tipo: Eleccion['tipo'], es: (e: Eleccion) => boolean = () => true) =>
      fila.candidatos.find((c) => c.e.tipo === tipo && es(c.e))
    const bandeja = candidato('bandeja')
    // Cada respuesta por separado, aunque se tomen juntas: cada una es de un frente.
    for (const q of bandeja ? (l.respuestas?.preguntas ?? []) : [])
      cosas.push({
        orden: -2,
        cosa: {
          ...comunes,
          tipo: 'respuesta',
          que: `Tu respuesta a ${q}`,
          frente: l.frenteDe[q]?.nombre ?? null,
          carpeta: l.frenteDe[q]?.carpeta ?? '',
          tamano: 'chico',
          de: `docs/respuestas/${q}.md`,
          codigos: [q],
          ...porque(bandeja as Candidato),
        },
      })
    // El avance solo no mira los comentarios: van con las respuestas, que también son lo que dijo el usuario.
    for (const c of l.comentarios)
      cosas.push({
        orden: -1,
        cosa: {
          ...comunes,
          tipo: 'comentario',
          que: `Tu comentario ${c.codigo}: ${c.titulo}`,
          frente: c.frente?.nombre ?? null,
          carpeta: c.frente?.carpeta ?? '',
          tamano: 'chico',
          de: `docs/revision/${c.codigo}.md`,
          codigos: [c.codigo],
          ...(apagado(l.apagados, l.ruta) ? { motivo: 'apagado-aca' as const } : porTamano('chico')),
        },
      })
    for (const tipo of ['al-dia', 'revision'] as const) {
      const c = candidato(tipo)
      if (c)
        cosas.push({
          orden: lugar(c.e),
          cosa: {
            ...comunes,
            tipo,
            que: tipo === 'al-dia' ? TEXTO_AL_DIA : TEXTO_REVISION,
            frente: null,
            tamano: tamanoDe(c.e),
            de:
              tipo === 'al-dia'
                ? 'las novedades del framework'
                : 'docs/trabajo.md y las rutas de los frentes',
            ...porque(c),
          },
        })
    }
    for (const x of l.pasos) {
      const suyo = sePueden.get(x)
      const c = suyo && candidato('paso', (e) => e.tipo === 'paso' && e.paso === suyo)
      cosas.push({
        orden: c ? lugar(c.e) : Number.MAX_SAFE_INTEGER,
        cosa: {
          tipo: 'paso',
          que: x.paso.texto,
          frente: x.paso.frente,
          carpeta: x.paso.carpeta,
          tamano: x.paso.tamano,
          de: `${x.documento}, línea ${x.paso.linea}`,
          codigos: x.codigos,
          toca: x.toca,
          ...(c ? porque(c) : { motivo: x.motivo, ...(x.detalle ? { detalle: x.detalle } : {}) }),
        },
      })
    }
    return {
      freno,
      cosas: cosas
        .map((c, i) => ({ ...c, i }))
        .sort((a, b) => a.orden - b.orden || a.i - b.i)
        .map((c) => c.cosa),
    }
  }

  /** Lo que ahora frena a todo un proyecto por encargos: lo mismo que frena al avance solo, sin tocar su espera. */
  private async frenoParaRepartir(
    l: LecturaParaRepartir,
    ajuste: AjusteAvance,
    ia: Ia,
    libre: number,
  ): Promise<ListaPorRepartir['freno']> {
    if (this.d.quieto?.()) return { motivo: 'apagar' }
    const { tuyas: _, ...sesiones } = await this.sesiones()
    const porQue = porQueNoMira({
      ajuste,
      ahora: this.ahora(),
      segundosSinUsar: this.d.segundosSinUsar(),
      sinUsarS: this.d.sinUsarS ?? null,
      ...sesiones,
      uso: null,
    })
    const FRENOS: Record<NonNullable<typeof porQue>, FrenoRepartir> = {
      apagado: 'apagado',
      horario: 'horario',
      lleno: 'lleno',
      usando: 'usando-iridium',
      tuyas: 'tuyas',
      'sin-uso': 'sin-uso',
    }
    if (porQue)
      return {
        motivo: FRENOS[porQue],
        ...(porQue === 'horario' && ajuste.horario
          ? { detalle: `de ${ajuste.horario.desde} a ${ajuste.horario.hasta}` }
          : {}),
      }
    const version = esperarVersion(this.version, {
      enCamino: this.d.esperaActualizar?.() ?? false,
      enCursoSuyos: this.enCurso.size,
      ahora: this.ahora(),
      porEntrar: this.d.porEntrar?.() === true,
    })
    if (version && 'espera' in version) return { motivo: 'actualizar' }
    if (libre <= 0) return { motivo: 'sin-uso' }
    if (ia === 'claude' && !(await this.d.sesionLista().catch(() => true))) return { motivo: 'sin-sesion' }
    // Lo último: quien pide la lista desde el chat acaba de usar el proyecto, y eso taparía lo demás.
    if (l.afuera) return { motivo: 'afuera' }
    if (this.d.usadoEnIridium?.(l.ruta, null)) return { motivo: 'en-uso' }
    return null
  }

  /** No tomó: anota por qué para el enjambre (R-182). `freno` null y sin `esperan`, el tope lleno: no cuenta. */
  private no(
    freno: FrenoEnjambre | null,
    esperan: EsperaEnjambre[] = [],
    mas: { hasta?: number } = {},
  ): false {
    this.porQueNo = freno === null && esperan.length === 0 ? null : { freno, esperan }
    if (this.enjambreDesde === null) this.frenado(freno === null ? null : { motivo: freno, ...mas })
    return false
  }

  /** Nada de lo que hay se puede tomar: para el avance de siempre, lo apagado no cuenta, que lo elegiste tú (T-358). */
  private noHay(esperan: EsperaEnjambre[]): false {
    this.porQueNo = esperan.length === 0 ? null : { freno: null, esperan }
    const suyos = esperan.filter((e) => e.motivo !== 'apagado')
    if (this.enjambreDesde === null)
      this.frenado(suyos.length > 0 ? { motivo: 'esperan', esperan: suyos } : { motivo: 'nada' })
    return false
  }

  /** El uso recién leído dice que no queda: el enjambre explica proyecto por proyecto, como siempre. */
  private sinLibre(uso: UsoSuscripcion | null, esperan: EsperaEnjambre[]): false {
    this.porQueNo = esperan.length === 0 ? null : { freno: null, esperan }
    if (this.enjambreDesde === null) this.frenado({ motivo: 'sin-uso', ...this.liberaUso(uso) })
    return false
  }

  /** La IA de cada proyecto de la fila (D-244). */
  private async ias(
    fila: Pick<Fila, 'bandeja' | 'pasos' | 'revisiones' | 'alDia'>,
  ): Promise<Map<string, Ia>> {
    const rutas = new Set([
      ...fila.bandeja.map((c) => c.ruta),
      ...fila.alDia.map((a) => a.ruta),
      ...fila.pasos.map((p) => p.ruta),
      ...fila.revisiones.map((r) => r.ruta),
    ])
    const ias = new Map<string, Ia>()
    for (const ruta of rutas)
      ias.set(ruta, (await this.d.iaDelProyecto?.(ruta).catch(() => 'claude' as const)) ?? 'claude')
    return ias
  }

  /**
   * Lo que podría tomar, sin mirar el uso: lo que no está apagado y entra en el lugar libre de su proyecto (D-274 › 1 y
   * 2: la carpeta, con o sin una copia trabajando, o una copia nueva junto a un paso del avance de otro frente; nada en el
   * que el usuario está usando, D-229 › 4), y las claves de lo tomado hace menos de 12 horas (las revisiones, de un día).
   */
  private async fila(
    ajuste: AjusteAvance,
    /** Desde cuándo hay un enjambre (o desde ahora, para su vista previa); null sin él. */
    enjambre: number | null,
    /** Para la vista previa: también por qué no entra cada cosa que no entra (`candidatos`). */
    detallado = false,
    /**
     * Solo de un proyecto que trabaja por encargos, ya leído (PA-I21). Ahí cada frente trabaja en su copia: ni su chat
     * respondiendo ni las copias de los encargos ocupan su carpeta (eso lo mira `core/repartir.ts`).
     */
    solo:
      | (Pick<Fila, 'bandeja' | 'pasos' | 'revisiones' | 'alDia'> & { apagados: AvanceApagado })
      | null = null,
  ): Promise<Fila> {
    const [apagados, bandeja, pasos, revisiones, alDia, datos, paralelo] = await Promise.all([
      solo ? solo.apagados : this.d.apagados(),
      solo ? solo.bandeja : this.d.bandeja(),
      solo ? solo.pasos : this.d.pasos(),
      solo ? solo.revisiones : (this.d.revisiones?.() ?? Promise.resolve([])),
      solo ? solo.alDia : (this.d.alDia?.().catch(() => []) ?? Promise.resolve([])),
      this.d.archivo.leer().catch(() => ({ momentos: [] as RenglonArranque[], revisados: [], medidas: [] })),
      solo ? null : (this.d.paralelo?.().catch(() => null) ?? Promise.resolve(null)),
    ])
    const ahora = this.ahora()
    const tomados = new Set<string>()
    for (const m of datos.momentos) {
      // Lo que se quedó sin uso no lo frenó nada del proyecto: se vuelve a tomar cuando se libera.
      if (m.momento !== 'avance' || !m.proyecto || m.agotado) continue
      const k = clave(m.proyecto.ruta, m.paso, m.proyecto.preguntas)
      const esRevision = k === claveRevision(m.proyecto.ruta)
      // Con el enjambre, la revisión no espera el día: cuenta solo la que hizo este enjambre (D-284, la pasada de las
      // ideas). Igual va solo si hay algo para revisar.
      const desde =
        esRevision && enjambre !== null
          ? Math.max(enjambre, ahora - REVISAR_CADA_MS)
          : ahora - (esRevision ? REVISAR_CADA_MS : NO_REPETIR_MS)
      if (m.cuando >= desde) tomados.add(k)
    }
    const revisados = new Map<string, Set<string>>()
    for (const r of datos.revisados) {
      const k = normal(r.ruta)
      if (!revisados.has(k)) revisados.set(k, new Set())
      revisados.get(k)?.add(r.clave)
    }
    const revisadosDe = (ruta: string): ReadonlySet<string> => revisados.get(normal(ruta)) ?? new Set()
    const enMarcha = new Set(solo ? [] : this.d.enMarcha().map(normal))
    const usado = (ruta: string) => !solo && (this.d.usadoEnIridium?.(ruta, enjambre) ?? false)
    const enCarpeta = new Map(
      [...this.enCurso].filter(([, t]) => !t.copia).map(([lugar, t]) => [normal(lugar), t] as const),
    )
    // La copia que el avance acaba de abrir cuenta aunque su IA todavía no figure trabajando.
    const copiaTrabajando = new Set(
      [
        ...(paralelo?.trabajando ?? []),
        ...[...this.enCurso.values()].filter((t) => t.copia).map((t) => t.proyecto),
      ].map(normal),
    )
    // Un frente con copia abierta, o que choca con una, lo trabaja su copia (D-254 › 10).
    const fuera = new Map<string, Set<string>>()
    for (const f of paralelo?.frentes ?? []) fuera.set(normal(f.ruta), new Set(f.carpetas))
    const sinFuera = new Set<string>()
    // Con el enjambre, el frente con su copia abierta y quieta sigue en ella (T-258): «tomá todo» no espera a que se
    // cierre. No cuenta la que el avance acaba de abrir aunque su IA todavía no figure trabajando.
    const delAvance = new Set([...this.enCurso.keys()].map(normal))
    const quietas = new Map<string, Map<string, string>>()
    if (enjambre !== null)
      for (const q of paralelo?.quietas ?? []) {
        if (delAvance.has(normal(q.carpeta))) continue
        const k = normal(q.ruta)
        if (!quietas.has(k)) quietas.set(k, new Map())
        quietas.get(k)?.set(q.frente, q.carpeta)
      }
    // Una copia que abrió el avance y chocó con el proyecto saca de la fila a su frente y a los que chocan con él hasta
    // que se junta (T-285): el avance la retoma con un paso chico, en esa misma copia, que trae lo del proyecto y lo junta.
    const enCopiaDelAvance = new Set(
      [...this.enCurso.entries()].filter(([, t]) => t.copia).map(([lugar]) => normal(lugar)),
    )
    const juntar: PasoSolo[] = (paralelo?.chocan ?? [])
      .filter((c) => !enCopiaDelAvance.has(normal(c.carpeta)))
      .map((c) => {
        const delFrente = pasos.find((p) => normal(p.ruta) === normal(c.ruta) && p.carpeta === c.frente)
        const frente = delFrente?.frente ?? c.frente.charAt(0).toUpperCase() + c.frente.slice(1)
        return {
          ruta: c.ruta,
          proyecto:
            pasos.find((p) => normal(p.ruta) === normal(c.ruta))?.proyecto ??
            c.ruta.split(/[\\/]/).filter(Boolean).at(-1) ??
            c.ruta,
          frente,
          carpeta: c.frente,
          // Con su hora: cada vez que el proyecto cambia es otra prueba, y un paso no se repite en 12 horas.
          texto:
            c.probar === undefined
              ? `Juntar la copia de ${frente} con el proyecto`
              : `Probar lo de ${frente} con lo nuevo del proyecto (${horaDe(c.probar)})`,
          tamano: 'chico',
          linea: 0,
          enCurso: false,
          actualizado: null,
          enCopia: true,
          copiaAbierta: c.carpeta,
          pedido:
            c.probar === undefined
              ? pedidoJuntarChoca(c.archivos, c.base, c.repetidos)
              : pedidoProbarJunto(c.archivos),
        }
      })
    const quietaDe = (p: PasoSolo): string | undefined =>
      p.carpeta ? quietas.get(normal(p.ruta))?.get(p.carpeta) : undefined
    // El lugar de cada proyecto, y sus frentes y los que pueden abrir copia solo si hacen falta: una vez por proyecto.
    const lugares = new Map<string, LugarLibre>()
    const lugar = (ruta: string): LugarLibre => {
      const k = normal(ruta)
      if (!lugares.has(k)) {
        const delAvance = enCarpeta.get(k)
        lugares.set(
          k,
          lugarDe({
            usado: usado(ruta),
            carpeta: delAvance ? { avance: delAvance.frente || null } : enMarcha.has(k) ? 'tuya' : 'libre',
            copiaTrabajando: copiaTrabajando.has(k),
            frentesEnParalelo: ajuste.frentesEnParalelo,
            enjambre: enjambre !== null,
          }),
        )
      }
      return lugares.get(k) ?? null
    }
    const frentes = new Map<string, readonly FrenteDelAvance[] | null>()
    const pueden = new Map<string, ReadonlySet<string>>()
    const motivosCopia = new Map<string, ReadonlyMap<string, string>>()
    const copias = this.d.copias
    for (const ruta of new Set(pasos.map((p) => p.ruta))) {
      const l = lugar(ruta)
      if (!l || (l.donde === 'carpeta' && !l.soloFrentes)) continue
      const k = normal(ruta)
      const fs = copias ? await copias.frentes(ruta).catch(() => null) : null
      frentes.set(k, fs)
      if (l.donde === 'copia' && fs && copias) {
        pueden.set(k, await copias.pueden(ruta, fs).catch(() => new Set<string>()))
        if (detallado && copias.motivos)
          motivosCopia.set(k, await copias.motivos(ruta, fs).catch(() => new Map<string, string>()))
      }
    }
    const vaEnSuLugar = (p: PasoSolo) => {
      if (quietaDe(p)) return true
      const k = normal(p.ruta)
      return vaEnLugar(
        lugar(p.ruta),
        p.carpeta,
        fuera.get(k) ?? sinFuera,
        frentes.get(k) ?? null,
        (f) => pueden.get(k)?.has(f) ?? false,
      )
    }
    // La Bandeja, ponerse al día y la revisión tocan lo de todos: solo con la carpeta libre y sin copias trabajando.
    const enCarpetaLibre = (ruta: string) => {
      const l = lugar(ruta)
      return l?.donde === 'carpeta' && !l.soloFrentes
    }
    const fila = {
      bandeja: bandeja.filter((c) => enCarpetaLibre(c.ruta) && !apagado(apagados, c.ruta)),
      pasos: [
        ...juntar.filter((p) => !apagado(apagados, p.ruta, p.carpeta)),
        ...pasos
          .filter((p) => vaEnSuLugar(p) && !apagado(apagados, p.ruta, p.carpeta))
          .map((p) => {
            const copiaAbierta = quietaDe(p)
            if (copiaAbierta) return { ...p, enCopia: true, copiaAbierta }
            return lugar(p.ruta)?.donde === 'copia' ? { ...p, enCopia: true } : p
          }),
      ],
      // Lo que ya se revisó no se vuelve a mandar (Q-419): Iridium decide qué proyecto tiene algo nuevo para revisar.
      revisiones: revisiones
        .filter((r) => enCarpetaLibre(r.ruta) && !apagado(apagados, r.ruta))
        .map((r) => sinRevisar(r, revisadosDe(r.ruta))),
      alDia: alDia.filter((a) => enCarpetaLibre(a.ruta) && !apagado(apagados, a.ruta)),
    }
    // Cada proyecto con algo por hacer, con lo que entró en su lugar o, si nada entró, por qué (R-182).
    const pendientes = new Map<string, Pendiente>()
    const sumar = (ruta: string, nombre: string) => {
      const k = normal(ruta)
      if (!pendientes.has(k)) pendientes.set(k, { nombre, elegibles: [], motivo: null, trabaja: false })
    }
    for (const c of bandeja) sumar(c.ruta, c.nombre)
    for (const a of alDia) if (a.novedades.length > 0) sumar(a.ruta, a.nombre)
    for (const r of revisiones) if (hayQueRevisar(sinRevisar(r, revisadosDe(r.ruta)))) sumar(r.ruta, r.nombre)
    for (const p of [...juntar, ...pasos]) sumar(p.ruta, p.proyecto)
    const elegibles: Eleccion[] = [
      ...fila.bandeja.map((candidato): Eleccion => ({ tipo: 'bandeja', candidato })),
      ...fila.alDia
        .filter((a) => a.novedades.length > 0)
        .map((a): Eleccion => ({ tipo: 'al-dia', alDia: a })),
      ...fila.revisiones.filter(hayQueRevisar).map((revision): Eleccion => ({ tipo: 'revision', revision })),
      ...fila.pasos.map((paso): Eleccion => ({ tipo: 'paso', paso })),
    ]
    for (const e of elegibles) pendientes.get(normal(rutaDe(e)))?.elegibles.push(e)
    const trabajaElAvance = new Set([...this.enCurso.values()].map((t) => normal(t.proyecto)))
    for (const [k, p] of pendientes) {
      p.trabaja = trabajaElAvance.has(k)
      if (p.elegibles.length > 0) continue
      const ruta =
        [...bandeja, ...alDia, ...revisiones, ...pasos].find((x) => normal(x.ruta) === k)?.ruta ?? k
      p.motivo = apagado(apagados, ruta)
        ? 'apagado'
        : trabajaElAvance.has(k) || copiaTrabajando.has(k)
          ? 'trabajando'
          : usado(ruta) || enMarcha.has(k)
            ? 'usando'
            : // Con sus frentes apagados uno por uno, también apagado.
              pasos.filter((x) => normal(x.ruta) === k).every((x) => apagado(apagados, x.ruta, x.carpeta)) &&
                pasos.some((x) => normal(x.ruta) === k) &&
                ![...bandeja, ...alDia, ...revisiones].some((x) => normal(x.ruta) === k)
              ? 'apagado'
              : 'copia'
    }
    // Para la vista previa: cada cosa con algo por hacer, entre o no en su lugar, y por qué no.
    const candidatos: Candidato[] = []
    if (detallado) {
      // La carpeta ocupada: por el avance (o una copia que trabaja) o por ti.
      const ocupado = (ruta: string): MotivoCandidato =>
        trabajaElAvance.has(normal(ruta)) || copiaTrabajando.has(normal(ruta)) ? 'trabajando' : 'usando'
      // La Bandeja, ponerse al día y la revisión van solo en la carpeta libre.
      const deTodos = (ruta: string): MotivoCandidato | null =>
        apagado(apagados, ruta) ? 'apagado' : enCarpetaLibre(ruta) ? null : ocupado(ruta)
      const delPaso = (p: PasoSolo): { motivo: MotivoCandidato | null; detalle?: string } => {
        if (apagado(apagados, p.ruta, p.carpeta)) return { motivo: 'apagado' }
        const l = lugar(p.ruta)
        const k = normal(p.ruta)
        // El avance ya trabaja ese frente (o el Núcleo) de ese proyecto.
        if ([...this.enCurso.values()].some((t) => normal(t.proyecto) === k && t.frente === p.carpeta))
          return { motivo: 'trabajando' }
        if (quietaDe(p)) return { motivo: null }
        if (!l) return { motivo: ocupado(p.ruta) }
        if (p.carpeta && (fuera.get(k) ?? sinFuera).has(p.carpeta)) return { motivo: 'copia-abierta' }
        if (l.donde === 'carpeta' && !l.soloFrentes) return { motivo: null }
        if (!p.carpeta) return { motivo: 'nucleo' }
        const f = frentes.get(k)?.find((x) => x.clave === p.carpeta)
        if (!f?.toca) return { motivo: 'sin-toca' }
        if (l.donde === 'carpeta') return { motivo: null }
        if (p.carpeta === l.ocupa || f.choques.some((c) => c.clave === l.ocupa)) return { motivo: 'choca' }
        if (pueden.get(k)?.has(p.carpeta)) return { motivo: null }
        const detalle = motivosCopia.get(k)?.get(p.carpeta)
        return { motivo: 'copia', ...(detalle ? { detalle } : {}) }
      }
      for (const c of bandeja)
        candidatos.push({
          nombre: c.nombre,
          e: { tipo: 'bandeja', candidato: c },
          motivo: deTodos(c.ruta),
          enCopia: false,
        })
      for (const a of alDia)
        if (a.novedades.length > 0)
          candidatos.push({
            nombre: a.nombre,
            e: { tipo: 'al-dia', alDia: a },
            motivo: deTodos(a.ruta),
            enCopia: false,
          })
      for (const r of revisiones) {
        const revision = sinRevisar(r, revisadosDe(r.ruta))
        if (hayQueRevisar(revision))
          candidatos.push({
            nombre: r.nombre,
            e: { tipo: 'revision', revision },
            motivo: deTodos(r.ruta),
            enCopia: false,
          })
      }
      for (const p of pasos)
        candidatos.push({
          nombre: p.proyecto,
          e: { tipo: 'paso', paso: p },
          ...delPaso(p),
          enCopia: lugar(p.ruta)?.donde === 'copia' || quietaDe(p) !== undefined,
        })
    }
    return {
      ...fila,
      pendientes: [...pendientes.values()],
      candidatos,
      tomados,
      // Lo que pide libre cada tamaño sale de lo que gastaron los pasos (D-299), los del plan de Claude de hoy (T-213).
      reservas: reservasDe(
        gastoDeLosTamanos(
          datos.momentos,
          this.d.plan
            ? { plan: planParaMedir(this.d.plan(), datos.momentos, datos.medidas), medidas: datos.medidas }
            : undefined,
        ),
      ),
      // Con Codex, lo medido en su ventana y con su plan, aparte (T-227).
      reservasCodex: reservasDe(
        gastoDeLosTamanos(datos.momentos, {
          plan: planParaMedir(this.d.planCodex?.() ?? null, datos.momentos, datos.medidas, 'codex'),
          medidas: datos.medidas,
          ia: 'codex',
        }),
      ),
    }
  }

  private async empezar(
    e: Eleccion,
    uso: UsoSuscripcion | null,
    ajuste: AjusteAvance,
    ia: Ia,
    usoCodex: VentanaUso | null,
  ): Promise<boolean> {
    const cuando = this.ahora()
    const ruta = rutaDe(e)
    // La revisión y ponerse al día se anotan como un paso sin carpeta (D-193, T-188): así el aviso al volver los cuenta
    // como a los demás y no se repiten.
    const paso =
      e.tipo === 'al-dia'
        ? { frente: 'Framework', carpeta: '', texto: TEXTO_AL_DIA, tamano: tamanoAlDia(e.alDia), linea: 0 }
        : e.tipo === 'paso'
          ? {
              frente: e.paso.frente,
              carpeta: e.paso.carpeta,
              texto: e.paso.texto,
              tamano: e.paso.tamano,
              linea: e.paso.linea,
            }
          : e.tipo === 'revision'
            ? { frente: 'Revisión', carpeta: '', texto: TEXTO_REVISION, tamano: 'chico' as const, linea: 0 }
            : null
    // Un paso de un frente junto a otro del avance va en una copia nueva (D-274 › 4).
    let lugar = ruta
    const enCopia =
      e.tipo === 'paso' &&
      e.paso.enCopia === true &&
      paso !== null &&
      (!!this.d.copias || e.paso.copiaAbierta !== undefined)
    let fallo: string | null = null
    const copiaAbierta = e.tipo === 'paso' ? e.paso.copiaAbierta : undefined
    // La copia abierta y quieta de su frente (T-258): sigue ahí, sin abrir otra.
    if (enCopia && copiaAbierta) lugar = copiaAbierta
    else if (enCopia && paso && this.d.copias) {
      try {
        // Con un tope (T-230): si preparar la copia se cuelga, la mirada no queda esperando y el enjambre sigue con otro.
        lugar = await aTiempo(this.d.copias.abrir(ruta, paso.carpeta), ESPERA_COPIA_MS, () =>
          Error('preparar la copia tardó más de 3 minutos'),
        )
      } catch (err) {
        fallo = err instanceof Error ? err.message : String(err)
      }
    }
    const renglon: RenglonArranque = {
      cuando,
      momento: 'avance',
      // Si no se pudo preparar la copia, queda como tomado (no se insiste en 12 horas) y no entra al aviso.
      resultado: fallo !== null ? 'fallo' : 'arranco',
      proyecto:
        e.tipo === 'bandeja'
          ? { ruta, nombre: e.candidato.nombre, preguntas: e.candidato.preguntas }
          : {
              ruta,
              nombre:
                e.tipo === 'revision'
                  ? e.revision.nombre
                  : e.tipo === 'al-dia'
                    ? e.alDia.nombre
                    : e.paso.proyecto,
              preguntas: [],
            },
      sinUsarIridium: this.d.segundosSinUsar(),
      ausente: ausente(this.d.segundosSinUsar(), ajuste, this.d.sinUsarS),
      ...(paso ? { paso } : {}),
      ...(ia === 'codex' ? { ia } : {}),
      // Con qué plan de Claude trabajó (T-213): lo que gaste se mide con ese plan.
      ...(ia === 'claude' && this.d.plan?.() ? { plan: this.d.plan() as string } : {}),
      // El de Codex, con su prefijo (T-227): lo medido con Codex queda aparte del de Claude.
      ...(ia === 'codex' && this.d.planCodex?.() ? { plan: this.d.planCodex() as string } : {}),
      ...(enCopia && fallo === null ? { copia: lugar } : {}),
      uso: { antes: ia === 'codex' ? usoCodexAnotado(usoCodex) : usoAnotado(uso), despues: null },
    }
    // Se anota antes de arrancar: si arrancar falla, no se insiste con el mismo paso en 12 horas.
    await this.d.archivo.anotar(renglon).catch(() => {})
    // Lo que manda a revisar queda anotado: no se vuelve a mandar (Q-419).
    if (e.tipo === 'revision')
      await this.d.archivo.anotarRevisados(ruta, clavesDeRevision(e.revision), cuando).catch(() => {})
    if (fallo !== null) {
      this.d.registrar?.(
        `Avance solo: ${renglon.proyecto?.nombre} — no se pudo preparar la copia de ${paso?.frente}: ${fallo}`,
      )
      this.d.alCambio?.()
      // Con el enjambre, que siga con otro: este ya quedó anotado como tomado.
      return true
    }
    if (this.enjambreDesde !== null) this.enjambreTomados++
    else this.frenado(null)
    this.enCurso.set(lugar, {
      cuando,
      tamano: paso?.tamano ?? 'chico',
      ia,
      proyecto: ruta,
      frente: paso?.carpeta ?? '',
      copia: enCopia,
    })
    this.ultimos.set(lugar, cuando)
    // El botón del enjambre cuenta cuántas trabajan: al tomar cada una, no al final de la vuelta.
    if (this.enjambreDesde !== null) this.avisarEnjambre()
    this.d.registrar?.(
      `Avance solo: ${renglon.proyecto?.nombre}${paso ? ` — «${paso.texto}» (${paso.frente}, ${paso.tamano})` : ' — sus respuestas'}${enCopia ? (copiaAbierta ? ' en la copia abierta de su frente' : ' en una copia') : ''}${ia === 'codex' ? ' con Codex' : ''}`,
    )
    const enTarjeta = paso?.texto ?? 'tus respuestas'
    const texto = e.tipo === 'bandeja' ? null : enCopia ? `${textoDe(e)} ${LINEA_DEPENDENCIAS}` : textoDe(e)
    const arranque = this.d
      .arrancar(lugar, cuando, texto, enTarjeta, ia, paso?.carpeta || null)
      .catch(async (err) => {
        // La IA de ahí ya trabajaba: no empezó nada. Ni tomado (12 horas sin insistir) ni «falló» en el aviso.
        if (err instanceof IaOcupada) {
          this.enCurso.delete(lugar)
          this.ultimos.delete(lugar)
          if (this.enjambreDesde !== null && cuando >= this.enjambreDesde) this.enjambreTomados--
          await this.d.archivo.quitar(cuando).catch(() => {})
          await this.d.archivo.olvidarRevisados(cuando).catch(() => {})
        }
        this.d.registrar?.(
          `Avance solo: no se pudo abrir la conversación: ${err instanceof Error ? err.message : err}`,
        )
      })
      .then(() => this.d.alCambio?.())
    // El enjambre no espera a que arranque (T-254): ponerse al día con el remoto y abrir la IA tardan, y el lugar ya
    // quedó tomado; sigue buscando el siguiente. El avance de siempre toma uno y lo espera.
    if (this.enjambreDesde === null) await arranque
    else this.d.alCambio?.()
    return true
  }
}

/** Los motivos que explican una noche sin avanzar (T-358): no los que eliges tú (el horario, apagado). */
const SE_RECUERDAN: ReadonlySet<FrenoAvance['motivo']> = new Set([
  'tuyas',
  'sin-uso',
  'actualizar',
  'sin-sesion',
  'apagar',
  'esperan',
  'nada',
])

const horaDe = (ms: number) => {
  const d = new Date(ms)
  return [d.getHours(), d.getMinutes()].map((n) => String(n).padStart(2, '0')).join(':')
}

/** Una ruta para comparar: las de las copias y las del mapa pueden venir con otras barras o mayúsculas. */
const normal = (r: string) =>
  r
    .replace(/[\\/]+$/, '')
    .replace(/\//g, '\\')
    .toLowerCase()

/** El proyecto de lo elegido. */
function rutaDe(e: Eleccion): string {
  return e.tipo === 'bandeja'
    ? e.candidato.ruta
    : e.tipo === 'al-dia'
      ? e.alDia.ruta
      : e.tipo === 'revision'
        ? e.revision.ruta
        : e.paso.ruta
}

/** Lo que la fila le da a una mirada: lo que entra en su lugar, lo ya tomado y lo que pide libre cada tamaño. */
interface Fila {
  bandeja: RespuestasSolas[]
  pasos: PasoSolo[]
  revisiones: RevisionSola[]
  alDia: AlDiaSolo[]
  tomados: Set<string>
  reservas: Reservas
  reservasCodex: Reservas
  pendientes: Pendiente[]
  /** Solo con `detallado`: todo lo que hay por hacer, con por qué no entra en su lugar lo que no entra. */
  candidatos: Candidato[]
}

/** Una cosa por hacer de un proyecto, para la vista previa: `motivo` null si entra en su lugar. */
/** Una cosa de la fila como la muestran el cartel y la tarjeta. */
function paraVer(
  c: Candidato,
  motivo: MotivoCandidato | null,
  detalle: string | undefined,
): CandidatoEnjambre {
  return {
    que:
      c.e.tipo === 'bandeja'
        ? `Tus respuestas (${c.e.candidato.preguntas.join(', ')})`
        : c.e.tipo === 'al-dia'
          ? TEXTO_AL_DIA
          : c.e.tipo === 'revision'
            ? TEXTO_REVISION
            : c.e.paso.texto,
    frente: c.e.tipo === 'paso' ? c.e.paso.frente : null,
    tamano: tamanoDe(c.e),
    enCopia: c.enCopia,
    motivo,
    ...(detalle ? { detalle } : {}),
  }
}

interface Candidato {
  nombre: string
  e: Eleccion
  motivo: MotivoCandidato | null
  detalle?: string
  enCopia: boolean
}

/** Un proyecto con algo por hacer en la fila (R-182): lo que entró en su lugar o, si nada, por qué. */
export interface Pendiente {
  nombre: string
  elegibles: Eleccion[]
  motivo: MotivoEspera | null
  /** El avance ya trabaja ahí: si lo demás no entra, se dice eso. */
  trabaja: boolean
}

/** El tamaño de lo elegido: las respuestas y la revisión, como un paso chico. */
function tamanoDe(e: Eleccion): TamanoPaso {
  return e.tipo === 'paso' ? e.paso.tamano : e.tipo === 'al-dia' ? tamanoAlDia(e.alDia) : 'chico'
}

/**
 * Por qué no se tomó lo de cada proyecto (R-182): el motivo de su lugar o, si entró algo, si ya se tomó hace poco o si
 * no entra en el uso que queda. Lo que entra y es nuevo no espera (lo toma la vuelta siguiente). Con `cuanto`, lo que
 * no entra por el uso dice cuánto pide libre lo que menos pide y cuánto queda (D-328).
 */
export function esperasDe(
  pendientes: readonly Pendiente[],
  tomados: ReadonlySet<string>,
  entra: (e: Eleccion) => boolean,
  cuanto?: (e: Eleccion) => { pide: number; libre: number } | null,
): EsperaEnjambre[] {
  const esperan: EsperaEnjambre[] = []
  for (const p of pendientes) {
    if (p.motivo) {
      esperan.push({ nombre: p.nombre, motivo: p.motivo })
      continue
    }
    const nuevos = p.elegibles.filter((e) => !tomados.has(claveDe(e)))
    if (nuevos.some(entra)) continue
    const motivo: MotivoEspera = p.trabaja ? 'trabajando' : nuevos.length === 0 ? 'reciente' : 'uso'
    let detalle: string | undefined
    if (motivo === 'uso' && cuanto) {
      const menor = nuevos
        .map(cuanto)
        .filter((c): c is { pide: number; libre: number } => c !== null)
        .sort((a, b) => a.pide - b.pide)[0]
      if (menor)
        detalle = `pide ${Math.round(menor.pide)} % libre y quedan ${Math.max(0, Math.round(menor.libre))} %`
    }
    esperan.push({ nombre: p.nombre, motivo, ...(detalle ? { detalle } : {}) })
  }
  return esperan.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
}

/** Unos milisegundos, en segundos con un decimal: «4.2 s». */
function segundos(ms: number): string {
  return `${(ms / 1000).toFixed(1)} s`
}
