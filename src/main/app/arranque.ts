// El arranque del período de 5 horas (frente Arranque, D-149): espera el próximo momento con un solo temporizador,
// recalculado al cambiar el ajuste o el uso y al despertar la PC; al llegar, lee el uso de nuevo, busca el proyecto que
// espera hace más con respuestas del usuario y le abre una conversación nueva, como el botón Nueva. Lo que pasó va a
// `arranques.json`.
import type {
  AjusteArranque,
  EstadoArranque,
  PendienteVista,
  RenglonArranqueVista,
  TarjetaProyecto,
  UsoSuscripcion,
} from '../../compartido/puente'
import {
  armadosParaElAviso,
  bloqueo,
  type Candidato,
  elegir,
  type Momento,
  paraElAviso,
  pendienteAlAbrir,
  proximoMomento,
} from '../core/arranque'
import { gastoDeLosTamanos, planParaMedir } from '../core/tamanos'
import type { ArchivoArranques, RenglonArranque } from '../infra/arranques'
import { IaOcupada } from './conversacion'

/**
 * Lo más que se espera de una vez: si el reloj de la PC cambia (la hora local, la suspensión que el aviso de Windows
 * no contó), a lo sumo esto tarda en notarse. No es mirar cada minuto (D-149 › 1).
 */
const ESPERA_MAXIMA_MS = 15 * 60_000

export interface DependenciasArranque {
  ajuste: () => Promise<AjusteArranque>
  /** El uso que ya se conoce, para programar sin gastar. */
  usoActual: () => UsoSuscripcion | null
  /** El uso leído de nuevo, sin gastar; null si no se pudo leer. */
  leerUso: () => Promise<UsoSuscripcion | null>
  /** Los proyectos con trabajo listo (`candidatosDe`). */
  candidatos: () => Promise<Candidato[]>
  /** Hay sesión de Claude para abrir una conversación. */
  sesionLista: () => Promise<boolean>
  /** Abre la conversación nueva, marcada con `marca` en `sesiones.json`. */
  arrancar: (ruta: string, marca: number) => Promise<void>
  archivo: ArchivoArranques
  /** Cuántos segundos lleva Iridium sin usarse (T-67). */
  segundosSinUsar: () => number
  /** Lo que pasó, para el registro del día. */
  registrar?: (texto: string) => void
  ahora?: () => number
  /** Solo pruebas (`IRIDIUM_ARRANQUE_EN`): el primer momento, a tantos segundos de empezar. */
  primeroEnSegundos?: number
  /** Cambió lo que hay para mostrar (lo que pasó, el próximo momento o lo visto): la ventana lo pide de nuevo. */
  alCambio?: () => void
  /** Cómo va la conversación que abrió el arranque (D-149 › 6: sale de `sesiones.json`, no se copia). */
  conversacion?: (ruta: string, cuando: number) => Promise<ConversacionArrancada>
  /** Si la copia de un paso del avance en paralelo sigue abierta sin poder juntarse (D-274 › 8). */
  copiaSinJuntar?: (carpeta: string) => boolean
  /** La PC se apaga o Iridium se cierra al terminar (Q-404): no abre una conversación nueva que lo demore. */
  quieto?: () => boolean
  /** El plan de Claude de la cuenta (T-213): Ajustes muestra lo medido con ese plan. Sin esto, todo lo medido. */
  plan?: () => string | null
  /** El plan de Codex de la cuenta, con su prefijo (T-227): Ajustes muestra aparte lo medido con Codex. */
  planCodex?: () => string | null
}

/** La conversación de un arranque según `sesiones.json`: cómo terminó su último turno y las preguntas que dejó. */
export interface ConversacionArrancada {
  /** null = todavía no terminó un turno. */
  estado: 'terminada' | 'detenida' | 'error' | null
  preguntas: string[]
  /** Cuántas de esas preguntas frenan. */
  frenan: number
  /** Esa conversación está trabajando ahora (no otra de la misma carpeta). */
  trabajando: boolean
  /** Claude Code le dio un id y quedó en `sesiones.json`. */
  guardada: boolean
}

export class Arranque {
  private temporizador: NodeJS.Timeout | null = null
  private programado: Momento | null = null
  /** El último momento que se hizo: no se repite. */
  private hecho: number | null = null
  /**
   * El último vencimiento del período que se vio en el uso. Al liberarse la ventana se relee el uso y el período
   * cerrado ya no trae vencimiento: sin recordarlo, se perdía el momento de 5 minutos después (Q-210).
   */
  private vence: number | null = null
  private haciendo = false
  private durmiendo = false
  private cerrado = false
  private primero: number | null
  private readonly ahora: () => number

  constructor(private readonly d: DependenciasArranque) {
    this.ahora = d.ahora ?? Date.now
    this.primero = d.primeroEnSegundos !== undefined ? this.ahora() + d.primeroEnSegundos * 1000 : null
  }

  /** Al abrir Iridium: si el momento programado cayó en el reinicio de Actualizar solo, se hace; si no, se programa. */
  async iniciar(): Promise<void> {
    const { programado } = await this.d.archivo.leer().catch(() => ({ programado: null }))
    const ajuste = await this.d.ajuste()
    if (ajuste.prendido && pendienteAlAbrir(programado, this.ahora()) && programado !== null)
      return this.hacer({ cuando: programado, momento: 'hora' })
    return this.recalcular()
  }

  /** Cambió el ajuste o el uso: se vuelve a calcular el próximo momento. */
  async recalcular(): Promise<void> {
    if (this.cerrado || this.haciendo) return
    this.parar()
    const ajuste = await this.d.ajuste()
    if (this.cerrado || this.haciendo) return
    const ahora = this.ahora()
    const uso = this.d.usoActual()
    const libera = uso?.cincoHoras?.libera
    if (typeof libera === 'number') this.vence = libera
    const conVencimiento =
      uso && typeof libera !== 'number' && this.vence !== null
        ? { ...uso, cincoHoras: { usado: 0, agotada: false, ...uso.cincoHoras, libera: this.vence } }
        : uso
    let proximo = proximoMomento(ajuste, conVencimiento, ahora, this.hecho)
    if (proximo && this.primero !== null && this.primero < proximo.cuando)
      proximo = { cuando: this.primero, momento: 'hora' }
    const antes = this.programado?.cuando ?? null
    this.programado = proximo
    if (antes !== (proximo?.cuando ?? null)) {
      await this.d.archivo.guardar({ programado: proximo?.cuando ?? null }).catch(() => {})
      this.d.alCambio?.()
    }
    // Mientras se guardaba pudo calcularse de nuevo: vale el último, y la espera se cuenta desde ahora (T-442).
    if (!proximo || this.programado !== proximo || this.durmiendo || this.cerrado) return
    this.parar()
    this.temporizador = setTimeout(
      () => void this.revisar(),
      Math.min(Math.max(0, proximo.cuando - this.ahora()), ESPERA_MAXIMA_MS),
    )
    this.temporizador.unref?.()
  }

  /** Windows avisó que la PC se suspende: el temporizador no sirve mientras duerme. */
  alSuspender(): void {
    this.durmiendo = true
    this.parar()
  }

  /** La PC volvió: si un momento cayó mientras dormía, se hace ahora, una vez (D-149 › 2). */
  alDespertar(): Promise<void> {
    this.durmiendo = false
    return this.revisar()
  }

  /** Lo que se muestra en la ventana: el detalle del uso (AR-2, AR-3) y el aviso al volver (AR-4). */
  async estado(): Promise<EstadoArranque> {
    const [ajuste, datos] = await Promise.all([
      this.d.ajuste(),
      this.d.archivo.leer().catch(() => ({ momentos: [], vistoHasta: null, armados: [], medidas: [] })),
    ])
    const vista = (r: RenglonArranque) => this.vista(r)
    const semana = await Promise.all([...datos.momentos].sort((a, b) => b.cuando - a.cuando).map(vista))
    const delAviso = new Set(paraElAviso(datos.momentos, datos.vistoHasta).map((r) => r.cuando))
    return {
      prendido: ajuste.prendido,
      proximo: ajuste.prendido ? (this.programado?.cuando ?? null) : null,
      semana,
      aviso: semana.filter((r) => delAviso.has(r.cuando)).reverse(),
      armados: armadosParaElAviso(datos.armados, datos.vistoHasta).map((a) => ({
        cuando: a.cuando,
        ruta: a.ruta,
        nombre: a.nombre,
        resultado: a.resultado,
        motivo: a.motivo ?? null,
      })),
      armadosSemana: [...datos.armados]
        .sort((a, b) => a.cuando - b.cuando)
        .map((a) => ({
          cuando: a.cuando,
          ruta: a.ruta,
          nombre: a.nombre,
          resultado: a.resultado,
          motivo: a.motivo ?? null,
        })),
      tamanos: gastoDeLosTamanos(
        datos.momentos,
        this.d.plan
          ? { plan: planParaMedir(this.d.plan(), datos.momentos, datos.medidas), medidas: datos.medidas }
          : undefined,
      ),
      // Lo de Codex, aparte (T-227): en su ventana y con su plan.
      tamanosCodex: gastoDeLosTamanos(datos.momentos, {
        plan: planParaMedir(this.d.planCodex?.() ?? null, datos.momentos, datos.medidas, 'codex'),
        medidas: datos.medidas,
        ia: 'codex',
      }),
    }
  }

  /** Listo en el aviso al volver: lo que pasó hasta `hasta` ya se mostró. */
  async visto(hasta: number): Promise<void> {
    const { vistoHasta } = await this.d.archivo.leer()
    if (vistoHasta !== null && vistoHasta >= hasta) return
    await this.d.archivo.guardar({ vistoHasta: hasta })
    this.d.alCambio?.()
  }

  /** Si `ruta` arrancó en los últimos 7 días: lo que muestra cambia cuando cambia su conversación. */
  async arrancoEn(ruta: string): Promise<boolean> {
    const { momentos } = await this.d.archivo.leer().catch(() => ({ momentos: [] as RenglonArranque[] }))
    return momentos.some((m) => m.proyecto?.ruta === ruta)
  }

  private async vista(r: RenglonArranque): Promise<RenglonArranqueVista> {
    if (!r.proyecto) return { cuando: r.cuando, resultado: r.resultado, proyecto: null }
    const avance =
      r.momento === 'avance' ? { avance: r.paso ? { frente: r.paso.frente, texto: r.paso.texto } : null } : {}
    // La conversación de un paso en una copia está en la carpeta de la copia (D-274 › 5).
    const copia = r.momento === 'avance' ? r.copia : undefined
    const c = (await this.d.conversacion?.(copia ?? r.proyecto.ruta, r.cuando).catch(() => null)) ?? null
    return {
      cuando: r.cuando,
      resultado: r.resultado,
      proyecto: {
        ruta: r.proyecto.ruta,
        nombre: r.proyecto.nombre,
        // Sin turno terminado ni la IA trabajando: guardada, la cortó el cierre; sin guardar, no llegó a empezar.
        estado: c?.trabajando ? 'trabajando' : (c?.estado ?? (c?.guardada ? 'detenida' : 'error')),
        preguntas: c?.preguntas.length ?? 0,
        frenan: c?.frenan ?? 0,
        ...(c?.trabajando && c.estado ? { ultimo: c.estado } : {}),
      },
      ...avance,
      ...(r.agotado ? { agotado: true } : {}),
      ...(copia ? { enCopia: true } : {}),
      ...(copia && this.d.copiaSinJuntar?.(copia) ? { sinJuntar: true } : {}),
    }
  }

  /** Lo que está programado (para las pruebas y el detalle del uso). */
  proximo(): Momento | null {
    return this.programado
  }

  cerrar(): void {
    this.cerrado = true
    this.parar()
  }

  private parar(): void {
    if (this.temporizador) clearTimeout(this.temporizador)
    this.temporizador = null
  }

  private revisar(): Promise<void> {
    const m = this.programado
    if (m && m.cuando <= this.ahora()) return this.hacer(m)
    return this.recalcular()
  }

  private async hacer(m: Momento): Promise<void> {
    if (this.haciendo || this.cerrado) return
    this.haciendo = true
    this.parar()
    this.hecho = Math.max(m.cuando, this.ahora())
    if (this.primero !== null && this.primero <= this.hecho) this.primero = null
    const sinUsarIridium = this.d.segundosSinUsar()
    let renglon: RenglonArranque
    try {
      renglon = { cuando: this.ahora(), momento: m.momento, sinUsarIridium, ...(await this.decidir()) }
    } catch (e) {
      this.d.registrar?.(`Arranque: falló al decidir: ${e instanceof Error ? e.message : String(e)}`)
      renglon = { cuando: this.ahora(), momento: m.momento, sinUsarIridium, resultado: 'sin-uso' }
    }
    if (renglon.resultado === 'arranco' && renglon.proyecto)
      await this.d.arrancar(renglon.proyecto.ruta, renglon.cuando).catch((e) => {
        // Se ocupó mientras se elegía: no arrancó nada, no es un fallo.
        if (e instanceof IaOcupada) {
          const { proyecto: _, ...resto } = renglon
          renglon = { ...resto, resultado: 'nada-listo' }
        }
        this.d.registrar?.(
          `Arranque: no se pudo abrir la conversación: ${e instanceof Error ? e.message : e}`,
        )
      })
    this.d.registrar?.(
      `Arranque (${m.momento}): ${renglon.resultado}${renglon.proyecto ? ` — ${renglon.proyecto.nombre}` : ''}`,
    )
    await this.d.archivo.anotar(renglon).catch(() => {})
    this.haciendo = false
    this.d.alCambio?.()
    await this.recalcular()
    const p = this.programado
    if (p)
      this.d.registrar?.(
        `Arranque: el próximo, ${new Date(p.cuando).toLocaleString('es-AR', { hour12: false })} (${p.momento})`,
      )
  }

  private async decidir(): Promise<Pick<RenglonArranque, 'resultado' | 'proyecto'>> {
    if (this.d.quieto?.()) return { resultado: 'se-cierra' }
    const uso = await this.d.leerUso()
    const no = bloqueo(uso, this.ahora())
    if (no) return { resultado: no }
    const elegido = elegir(await this.d.candidatos())
    if (!elegido) return { resultado: 'nada-listo' }
    if (!(await this.d.sesionLista())) return { resultado: 'sin-sesion' }
    return {
      resultado: 'arranco',
      proyecto: { ruta: elegido.ruta, nombre: elegido.nombre, preguntas: elegido.preguntas },
    }
  }
}

export interface DependenciasCandidatos {
  /** Los proyectos con la IA trabajando en Iridium. */
  enMarcha: () => string[]
  /** Si la última conversación del proyecto se usó en VS Code hace poco (D-027). */
  usadaAfuera: (ruta: string) => Promise<boolean>
  pendientes: (ruta: string) => Promise<PendienteVista[] | null>
  /** Cuándo se escribió la respuesta (`respuestas/Q-n.md`); null si no se puede leer. */
  fechaRespuesta: (ruta: string, codigo: string) => Promise<number | null>
}

/**
 * Los proyectos con trabajo listo (D-149 › 4): siguen el framework, no están archivados, no trabajan en Iridium ni se
 * usaron hace poco en VS Code, y tienen respuestas del usuario sin procesar que no son «Más tarde». Cuenta la más vieja.
 */
export async function candidatosDe(
  tarjetas: readonly TarjetaProyecto[],
  d: DependenciasCandidatos,
): Promise<Candidato[]> {
  const trabajando = new Set(d.enMarcha())
  // Todos a la vez (T-254): de a uno, la lista de conversaciones de cada proyecto sumaba segundos al enjambre.
  const candidatos = await Promise.all(
    tarjetas.map(async (t): Promise<Candidato | null> => {
      if (t.archivado || t.framework === null || t.framework === 'viejo') return null
      if (t.preguntas.respondidas === 0 || trabajando.has(t.ruta)) return null
      const listas = ((await d.pendientes(t.ruta)) ?? []).filter((p) => p.estado === 'respondida')
      if (listas.length === 0 || (await d.usadaAfuera(t.ruta))) return null
      const fechas = await Promise.all(listas.map((p) => d.fechaRespuesta(t.ruta, p.codigo)))
      const conocidas = fechas.filter((f): f is number => f !== null)
      return {
        ruta: t.ruta,
        nombre: t.nombre,
        preguntas: listas.map((p) => p.codigo),
        desde: conocidas.length > 0 ? Math.min(...conocidas) : Number.MAX_SAFE_INTEGER,
      }
    }),
  )
  return candidatos.filter((c): c is Candidato => c !== null)
}
