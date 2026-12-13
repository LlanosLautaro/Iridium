// Una IA por vez usa la PC (T-166, D-279). Cada conversación con «Usar la PC» pide su turno antes de cada herramienta
// de la PC: si la tiene otra, espera (la herramienta no corre todavía) y sigue sola cuando la otra la suelta. La suelta
// al terminar el turno o tras un rato sin usarla (SUELTA_PC_MS). Vive en el proceso de Iridium: todas las
// conversaciones de Iridium, también las de las copias en paralelo y el avance solo, pasan por acá.
import {
  codexUsaLaPc,
  decisionTurnoPc,
  ESPERA_PC_MAX_MS,
  type EstadoTurnoPc,
  type QuienPc,
  SUELTA_PC_MS,
  sesionPcCodex,
  TURNO_PC_LIBRE,
} from '../../compartido/turno-pc'

export interface DepsTurnoPc {
  /** De qué proyecto y frente es esa carpeta, si es una copia en paralelo (D-254 › 2); null si no lo es. */
  deCopia?: (carpeta: string) => { proyecto: string; frente: string } | null
  /** Cada cambio de quién la tiene o quiénes esperan (para la ventana). */
  alCambiar?: (estado: EstadoTurnoPc) => void
  sueltaMs?: number
  esperaMaxMs?: number
}

/** Cómo terminó un pedido: la tiene, se cortó (la conversación se detuvo) o esperó de más. */
export type ResultadoPedidoPc = 'tuya' | 'cancelado' | 'ocupada'

interface Pedido {
  sesion: string
  quien: QuienPc
  dar: (r: ResultadoPedidoPc) => void
}

export class TurnoPc {
  private tiene: { sesion: string; quien: QuienPc; suelta: ReturnType<typeof setTimeout> | null } | null =
    null
  private esperan: Pedido[] = []

  constructor(private d: DepsTurnoPc = {}) {}

  /** Lo que sabe el puente, que se arma después del motor: las copias y a quién avisar. */
  conectar(d: DepsTurnoPc): void {
    this.d = { ...this.d, ...d }
    this.avisar()
  }

  estado(): EstadoTurnoPc {
    if (!this.tiene && this.esperan.length === 0) return TURNO_PC_LIBRE
    return { tiene: this.tiene?.quien ?? null, esperan: this.esperan.map((p) => p.quien) }
  }

  /**
   * Pide la PC para una herramienta de esa sesión. Si ya es suya, sigue en el acto (y vuelve a contar el rato sin
   * usarla). Si la tiene otra, espera en fila; `senal` la saca de la fila (la conversación se detuvo).
   */
  pedir(sesion: string, carpeta: string, senal?: AbortSignal): Promise<ResultadoPedidoPc> {
    if (senal?.aborted) return Promise.resolve('cancelado')
    if (!this.tiene || this.tiene.sesion === sesion) {
      this.dar(sesion, this.tiene?.quien ?? this.quien(carpeta))
      return Promise.resolve('tuya')
    }
    const ya = this.esperan.find((p) => p.sesion === sesion)
    if (ya) ya.dar('cancelado')
    return new Promise<ResultadoPedidoPc>((resolver) => {
      let espera: ReturnType<typeof setTimeout> | null = null
      const fin = (r: ResultadoPedidoPc) => {
        if (espera) clearTimeout(espera)
        senal?.removeEventListener('abort', alCortar)
        const i = this.esperan.indexOf(pedido)
        if (i >= 0) {
          this.esperan.splice(i, 1)
          if (r !== 'tuya') this.avisar()
        }
        resolver(r)
      }
      const alCortar = () => fin('cancelado')
      const pedido: Pedido = { sesion, quien: this.quien(carpeta), dar: fin }
      this.esperan.push(pedido)
      senal?.addEventListener('abort', alCortar, { once: true })
      espera = setTimeout(() => fin('ocupada'), this.d.esperaMaxMs ?? ESPERA_PC_MAX_MS)
      this.avisar()
    })
  }

  /** Esa sesión deja la PC (terminó su turno, se cerró o se detuvo): pasa a la que sigue en la fila. */
  soltar(sesion: string): void {
    for (const p of this.esperan.filter((x) => x.sesion === sesion)) p.dar('cancelado')
    if (this.tiene?.sesion !== sesion) return
    if (this.tiene.suelta) clearTimeout(this.tiene.suelta)
    this.tiene = null
    const siguiente = this.esperan[0]
    if (siguiente) {
      // Primero pasa a ser suya y después sigue su herramienta: nadie se cuela en el medio.
      this.esperan.shift()
      this.dar(siguiente.sesion, siguiente.quien)
      siguiente.dar('tuya')
    } else this.avisar()
  }

  private dar(sesion: string, quien: QuienPc): void {
    if (this.tiene?.suelta) clearTimeout(this.tiene.suelta)
    const nueva = this.tiene?.sesion !== sesion
    const suelta = setTimeout(() => this.soltar(sesion), this.d.sueltaMs ?? SUELTA_PC_MS)
    suelta.unref?.()
    this.tiene = { sesion, quien, suelta }
    if (nueva) this.avisar()
  }

  private quien(carpeta: string): QuienPc {
    let copia: { proyecto: string; frente: string } | null = null
    try {
      copia = this.d.deCopia?.(carpeta) ?? null
    } catch {}
    return { carpeta, proyecto: copia?.proyecto ?? carpeta, frente: copia?.frente ?? null }
  }

  private avisar(): void {
    this.d.alCambiar?.(this.estado())
  }
}

/**
 * El hook de Codex antes de su consola de JavaScript (T-234): manda lo que recibe Codex (`session_id`, `tool_name`,
 * `tool_input`) y espera la respuesta. Si no es la PC (el navegador usa la misma consola), sigue en el acto; si es,
 * pide el turno con el hilo como sesión. null: que siga; si no, la negativa que Codex le muestra a la IA.
 */
export async function atenderHookCodex(
  turno: Pick<TurnoPc, 'pedir' | 'estado'>,
  carpeta: string,
  cuerpo: string,
  senal?: AbortSignal,
): Promise<ReturnType<typeof decisionTurnoPc>> {
  let entrada: { session_id?: unknown; tool_name?: unknown; tool_input?: unknown }
  try {
    entrada = JSON.parse(cuerpo)
  } catch {
    return null
  }
  if (!codexUsaLaPc(entrada?.tool_name, entrada?.tool_input)) return null
  const hilo = typeof entrada.session_id === 'string' && entrada.session_id ? entrada.session_id : carpeta
  const r = await turno.pedir(sesionPcCodex(hilo), carpeta, senal)
  return decisionTurnoPc(r, turno.estado().tiene)
}
