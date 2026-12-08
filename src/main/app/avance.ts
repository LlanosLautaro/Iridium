// El avance solo (frente Frentes, D-176, D-178; `modulos/frentes/diseno-tecnico.md`; En paralelo, D-229): mira cada
// minuto si se cumplen las condiciones baratas; recién entonces lee el uso, arma la fila y abre una conversación nueva
// con el paso elegido. Hasta «A la vez» pasos en marcha y a lo sumo uno nuevo por mirada; cada uno en su lugar: la
// carpeta de un proyecto o, con Frentes en paralelo (D-274), una copia nueva para otro frente que no choca con el que
// trabaja en la carpeta, que se cierra sola al terminar. Lo que tomó va a `arranques.json` (momento `avance`) con el
// uso al empezar; al terminar cada sesión, el de después.
import {
  type AjusteAvance,
  type AvanceApagado,
  type EsperaEnjambre,
  type EstadoEnjambre,
  esDeCodex,
  type FrenoEnjambre,
  type MotivoEspera,
  type TamanoPaso,
  type UsoSuscripcion,
  type VentanaUso,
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
  elegirPaso,
  type FrenteDelAvance,
  hayQueRevisar,
  type LugarLibre,
  lugarDe,
  NO_REPETIR_MS,
  type PasoSolo,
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
import { gastoDeLosTamanos, planParaMedir, recordarMedidas, reservasDe } from '../core/tamanos'
import type { ArchivoArranques, RenglonArranque } from '../infra/arranques'

/** Cada cuánto mira (D-178 › 2): las condiciones cambian con el uso de la PC y con las sesiones, no con el reloj. */
const CADA_MS = 60_000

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
   * En paralelo (D-254 › 10): los proyectos donde trabaja la IA de una copia (cuentan como con una sesión en marcha) y,
   * por proyecto, las carpetas de los frentes que no se toman (con copia abierta o que chocan con una).
   */
  paralelo?: () => Promise<{ trabajando: string[]; frentes: { ruta: string; carpetas: string[] }[] }>
  /**
   * Frentes en paralelo (D-274): lo que el avance necesita para abrir copias. Sin esto, un paso por proyecto y, con la
   * IA de una copia trabajando, nada de ese proyecto.
   */
  copias?: CopiasDelAvance
  /** Si el usuario tocó ese proyecto en Iridium en los últimos 10 minutos (D-229 › 4): no se toma. */
  usadoEnIridium?: (ruta: string) => boolean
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
  /** Abre la copia del frente para un paso del avance; da su carpeta. Tira si no pudo. */
  abrir: (proyecto: string, frente: string) => Promise<string>
  /** Terminó el paso de esa copia: se junta y, si quedó todo juntado, se borra. */
  cerrar: (carpeta: string) => Promise<void>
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
    if (!this.mirada) this.mirada = this.unaMirada().finally(() => (this.mirada = null))
    return this.mirada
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
        // Un paso por vuelta; el tope lo pone `puedeMirar` con «A la vez» del enjambre (y este límite, por las dudas).
        while (this.enjambreDesde !== null && tomo < this.enjambreTope && (await this.tomar())) tomo++
        this.enjambreBuscando = false
        this.anotarEspera()
        if (this.enjambreDesde !== null && this.enCurso.size === 0 && tomo === 0)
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

  /** Si hay un enjambre lanzado (las copias en paralelo usan su tope mientras dura). */
  get enjambreActivo(): boolean {
    return this.enjambreDesde !== null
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
  private sesiones(): { enCursoSuyos: number; trabajandoTuyas: number } {
    const suyos = new Set([...this.enCurso.keys()].map(normal))
    return {
      enCursoSuyos: this.enCurso.size,
      trabajandoTuyas: this.d.enMarcha().filter((r) => !suyos.has(normal(r))).length,
    }
  }

  /** Toma a lo sumo un paso; true si tomó uno (con el enjambre, mira si entra otro). */
  private async tomar(): Promise<boolean> {
    if (this.d.quieto?.()) return false
    const guardado = await this.d.ajuste()
    const ajuste = this.enjambreDesde !== null ? ajusteDelEnjambre(guardado) : guardado
    // Con un modelo de Codex elegido para el avance y Codex en la PC, va con Codex (D-252).
    const conCodex =
      esDeCodex(ajuste.modelo) && this.d.iaDelProyecto !== undefined && this.d.usoCodex !== undefined
    const esperaClaude = this.ahora() < this.esperaHasta.claude
    const esperaCodex = this.ahora() < this.esperaHasta.codex
    if (esperaClaude && (!conCodex || esperaCodex)) return this.no('sin-uso')
    const condiciones = {
      ajuste,
      ahora: this.ahora(),
      segundosSinUsar: this.d.segundosSinUsar(),
      sinUsarS: this.d.sinUsarS ?? null,
      ...this.sesiones(),
    }
    const conocido = this.d.usoActual()
    // Con Codex, el uso de Claude no frena a todos: cada proyecto mira el de su IA al elegir.
    if (!puedeMirar({ ...condiciones, uso: conCodex ? null : conocido }))
      return this.no(condiciones.enCursoSuyos >= ajuste.aLaVez ? null : 'sin-uso')
    // La fila primero, con el uso que ya se conoce (sin él, como con el período entero): leer el uso abre Claude Code,
    // y sin nada para tomar no se lo abre cada minuto toda la noche (paso 8).
    const fila = await this.fila(ajuste)
    const ias = conCodex ? await this.ias(fila) : new Map<string, Ia>()
    const iaDe = (ruta: string): Ia => ias.get(ruta) ?? 'claude'
    // Lo que pide libre cada tamaño (D-299): cada IA con lo medido en su ventana y con su plan (T-227).
    const reservasIa = (ia: Ia): Reservas => (ia === 'codex' ? fila.reservasCodex : fila.reservas)
    // Lo que reservan los que están en marcha se resta antes de elegir (D-229 › 3), de la IA de cada uno.
    const reserva = (ia: Ia) =>
      reservado(
        [...this.enCurso.values()].filter((t) => t.ia === ia).map((t) => t.tamano),
        reservasIa(ia),
      )
    // El uso de Codex se lee sin gastar y sin abrir nada, solo si algún proyecto de la fila va con Codex.
    const usoCodex =
      !esperaCodex && [...ias.values()].includes('codex')
        ? await (this.d.usoCodex?.() ?? Promise.resolve(null)).catch(() => null)
        : null
    const libreCodex = disponibleCodex(usoCodex, ajuste, this.ahora()) ?? 0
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
    const esperan = (libreClaude: number) =>
      esperasDe(fila.pendientes, fila.tomados, (e) => {
        const ruta = rutaDe(e)
        const libre = iaDe(ruta) === 'codex' ? libreCodex - reserva('codex') : libreClaude - reserva('claude')
        const t = tamanoDe(e)
        return ajuste.tamanos.includes(t) && libre > reservasIa(iaDe(ruta))[t]
      })
    let elegido = elegir(conocidoLibre)
    if (!elegido) return this.no(null, esperan(conocidoLibre))
    let uso: UsoSuscripcion | null = null
    if (iaDe(rutaDe(elegido)) === 'claude') {
      uso = await this.d.leerUso()
      const libre = disponible(uso, ajuste, this.ahora())
      // Sin uso de Claude, todavía puede ir un proyecto con Codex.
      const libreLeido = libre === null || libre <= 0 ? 0 : libre
      elegido = elegir(libreLeido)
      if (!elegido) return this.no(null, esperan(libreLeido))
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
        ...this.sesiones(),
        uso: ia === 'claude' ? uso : null,
      })
    )
      return false
    return this.empezar(elegido, ia === 'codex' ? null : uso, ajuste, ia, usoCodex)
  }

  /** No tomó: anota por qué para el enjambre (R-182). `freno` null y sin `esperan`, el tope lleno: no cuenta. */
  private no(freno: FrenoEnjambre | null, esperan: EsperaEnjambre[] = []): false {
    this.porQueNo = freno === null && esperan.length === 0 ? null : { freno, esperan }
    return false
  }

  /** La IA de cada proyecto de la fila (D-244). */
  private async ias(fila: {
    bandeja: RespuestasSolas[]
    pasos: PasoSolo[]
    revisiones: RevisionSola[]
    alDia: AlDiaSolo[]
  }): Promise<Map<string, Ia>> {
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
  private async fila(ajuste: AjusteAvance): Promise<{
    bandeja: RespuestasSolas[]
    pasos: PasoSolo[]
    revisiones: RevisionSola[]
    alDia: AlDiaSolo[]
    tomados: Set<string>
    reservas: Reservas
    reservasCodex: Reservas
    pendientes: Pendiente[]
  }> {
    const [apagados, bandeja, pasos, revisiones, alDia, datos, paralelo] = await Promise.all([
      this.d.apagados(),
      this.d.bandeja(),
      this.d.pasos(),
      this.d.revisiones?.() ?? Promise.resolve([]),
      this.d.alDia?.().catch(() => []) ?? Promise.resolve([]),
      this.d.archivo.leer().catch(() => ({ momentos: [] as RenglonArranque[], revisados: [], medidas: [] })),
      this.d.paralelo?.().catch(() => null) ?? Promise.resolve(null),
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
        esRevision && this.enjambreDesde !== null
          ? Math.max(this.enjambreDesde, ahora - REVISAR_CADA_MS)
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
    const enMarcha = new Set(this.d.enMarcha().map(normal))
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
    // El lugar de cada proyecto, y sus frentes y los que pueden abrir copia solo si hacen falta: una vez por proyecto.
    const lugares = new Map<string, LugarLibre>()
    const lugar = (ruta: string): LugarLibre => {
      const k = normal(ruta)
      if (!lugares.has(k)) {
        const delAvance = enCarpeta.get(k)
        lugares.set(
          k,
          lugarDe({
            usado: this.d.usadoEnIridium?.(ruta) ?? false,
            carpeta: delAvance ? { avance: delAvance.frente || null } : enMarcha.has(k) ? 'tuya' : 'libre',
            copiaTrabajando: copiaTrabajando.has(k),
            frentesEnParalelo: ajuste.frentesEnParalelo,
            enjambre: this.enjambreDesde !== null,
          }),
        )
      }
      return lugares.get(k) ?? null
    }
    const frentes = new Map<string, readonly FrenteDelAvance[] | null>()
    const pueden = new Map<string, ReadonlySet<string>>()
    const copias = this.d.copias
    for (const ruta of new Set(pasos.map((p) => p.ruta))) {
      const l = lugar(ruta)
      if (!l || (l.donde === 'carpeta' && !l.soloFrentes)) continue
      const k = normal(ruta)
      const fs = copias ? await copias.frentes(ruta).catch(() => null) : null
      frentes.set(k, fs)
      if (l.donde === 'copia' && fs && copias)
        pueden.set(k, await copias.pueden(ruta, fs).catch(() => new Set<string>()))
    }
    const vaEnSuLugar = (p: PasoSolo) => {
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
      pasos: pasos
        .filter((p) => vaEnSuLugar(p) && !apagado(apagados, p.ruta, p.carpeta))
        .map((p) => (lugar(p.ruta)?.donde === 'copia' ? { ...p, enCopia: true } : p)),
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
    for (const p of pasos) sumar(p.ruta, p.proyecto)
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
          : (this.d.usadoEnIridium?.(ruta) ?? false) || enMarcha.has(k)
            ? 'usando'
            : // Con sus frentes apagados uno por uno, también apagado.
              pasos.filter((x) => normal(x.ruta) === k).every((x) => apagado(apagados, x.ruta, x.carpeta)) &&
                pasos.some((x) => normal(x.ruta) === k) &&
                ![...bandeja, ...alDia, ...revisiones].some((x) => normal(x.ruta) === k)
              ? 'apagado'
              : 'copia'
    }
    return {
      ...fila,
      pendientes: [...pendientes.values()],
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
    const enCopia = e.tipo === 'paso' && e.paso.enCopia === true && paso !== null && !!this.d.copias
    let fallo: string | null = null
    if (enCopia && paso && this.d.copias) {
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
      `Avance solo: ${renglon.proyecto?.nombre}${paso ? ` — «${paso.texto}» (${paso.frente}, ${paso.tamano})` : ' — sus respuestas'}${enCopia ? ' en una copia' : ''}${ia === 'codex' ? ' con Codex' : ''}`,
    )
    const enTarjeta = paso?.texto ?? 'tus respuestas'
    const texto = e.tipo === 'bandeja' ? null : enCopia ? `${textoDe(e)} ${LINEA_DEPENDENCIAS}` : textoDe(e)
    await this.d.arrancar(lugar, cuando, texto, enTarjeta, ia, paso?.carpeta || null).catch((err) => {
      this.d.registrar?.(
        `Avance solo: no se pudo abrir la conversación: ${err instanceof Error ? err.message : err}`,
      )
    })
    this.d.alCambio?.()
    return true
  }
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
 * no entra en el uso que queda. Lo que entra y es nuevo no espera (lo toma la vuelta siguiente).
 */
export function esperasDe(
  pendientes: readonly Pendiente[],
  tomados: ReadonlySet<string>,
  entra: (e: Eleccion) => boolean,
): EsperaEnjambre[] {
  const esperan: EsperaEnjambre[] = []
  for (const p of pendientes) {
    if (p.motivo) {
      esperan.push({ nombre: p.nombre, motivo: p.motivo })
      continue
    }
    const nuevos = p.elegibles.filter((e) => !tomados.has(claveDe(e)))
    if (nuevos.some(entra)) continue
    esperan.push({
      nombre: p.nombre,
      motivo: p.trabaja ? 'trabajando' : nuevos.length === 0 ? 'reciente' : 'uso',
    })
  }
  return esperan.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
}
