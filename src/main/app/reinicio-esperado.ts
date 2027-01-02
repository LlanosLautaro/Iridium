// «Esperar» en el cartel de reiniciar (T-478): el usuario ya dijo que sí, así que Iridium se reinicia solo cuando de
// verdad no se corta nada, sin volver a preguntar. Antes lo decidía la ventana, que solo veía las IA escribiendo: con una
// que esperaba algo de fondo o una consola abierta pedía reiniciar, y el cartel volvía a salir. Mira lo mismo que
// Actualizar solo (T-430), pero sin su plazo ni el rato sin usar Iridium: esto lo pidió el usuario.
import type { EsperaReinicio, FaltaParaEntrar } from '../../compartido/actualizar'

export interface DependenciasReinicioEsperado {
  /** Hay una versión lista para poner. */
  hayVersion: () => boolean
  /** Lo que se cortaría al reiniciar ahora. */
  faltan: () => FaltaParaEntrar[]
  /** Espera lo que los encargos están empezando en este momento. */
  quietos: () => Promise<void>
  /** Cierra y abre con la versión nueva, sin preguntar; false si justo empezó algo y no se cerró. */
  reiniciar: () => Promise<boolean>
  alCambiar: (e: EsperaReinicio | null) => void
  /** No se pudo cerrar: lo que se frenó mientras tanto puede seguir. */
  alSoltar: () => void
  registrar: (texto: string) => void
  /** Cada cuánto mira. */
  cadaMs?: number
}

/** Cuántas miradas seguidas sin nada que cortar: entre el final de una IA y el comienzo de otra pasa un instante. */
const QUIETO_VECES = 3

export class ReinicioEsperado {
  private reloj: ReturnType<typeof setInterval> | null = null
  private quieto = 0
  private cerrandose = false
  private vista: EsperaReinicio | null = null

  constructor(private readonly d: DependenciasReinicioEsperado) {}

  ver(): EsperaReinicio | null {
    return this.vista
  }

  /** Se está cerrando: nada nuevo tiene que empezar. */
  get cerrando(): boolean {
    return this.cerrandose
  }

  esperar(): void {
    if (this.reloj) return
    this.quieto = 0
    this.d.registrar('Actualizar: espera a que no se corte nada y reinicia')
    this.reloj = setInterval(() => void this.mirar(), this.d.cadaMs ?? 1000)
    this.reloj.unref?.()
    this.mostrar()
  }

  /** El usuario tocó Actualizar otra vez, o eligió cerrar: ya no se reinicia solo por esta espera. */
  dejar(): void {
    if (this.reloj) clearInterval(this.reloj)
    this.reloj = null
    this.mostrar()
  }

  async mirar(): Promise<void> {
    if (!this.reloj || this.cerrandose) return
    this.mostrar()
    this.quieto = this.libre() ? this.quieto + 1 : 0
    if (this.quieto < QUIETO_VECES) return
    this.cerrandose = true
    let salio = false
    try {
      await this.d.quietos()
      // Mientras tanto se pudo dejar de esperar, o empezar algo.
      if (this.reloj && this.libre()) salio = await this.d.reiniciar()
    } catch (e) {
      this.d.registrar(`Actualizar: no se pudo reiniciar (${e instanceof Error ? e.message : String(e)})`)
    }
    if (salio) {
      this.d.registrar('Actualizar: ya no se corta nada, reinicia con la versión lista')
      // Sin avisar a la ventana: hasta que se cierra, la barra sigue diciendo que se reinicia.
      if (this.reloj) clearInterval(this.reloj)
      this.reloj = null
      return
    }
    this.cerrandose = false
    this.quieto = 0
    this.d.alSoltar()
  }

  private libre(): boolean {
    return this.d.hayVersion() && this.d.faltan().length === 0
  }

  private mostrar(): void {
    const v = this.reloj ? { faltan: this.d.faltan() } : null
    if (JSON.stringify(v) === JSON.stringify(this.vista)) return
    this.vista = v
    this.d.alCambiar(v)
  }
}
