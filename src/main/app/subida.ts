// Subir solas las respuestas (T-89, D-202): al responder una `Q-n` desde Iridium, la respuesta va en un commit y se
// sube, para que la otra PC la vea sin tocar Commit y subir. Espera unos segundos para juntar las que se responden
// seguidas en un solo commit, no toca un proyecto donde trabaja la IA o que se está armando, y lo que no pudo subir
// (sin conexión, GitHub con commits que no se ponen encima, la IA trabajando) lo reintenta más tarde y al terminar
// el turno de la IA. Si la IA ya la guardó en su commit, no queda nada que hacer.
// La misma fila guarda en git lo que Iridium escribe en las ideas (T-435), que además recuerda lo que falta al cerrar.
import { mismaRuta } from '../infra/copias'
import type { GuardadoIdeas, SubidaRespuestas } from '../infra/sincronia'

/** Lo que espera después de una respuesta, por si viene otra. */
export const JUNTAR_MS = 8_000
/** Lo que espera después de escribir una idea: su nota se guarda sola mientras se escribe. */
export const JUNTAR_IDEAS_MS = 30_000
/** Cada cuánto reintenta lo que no pudo subir. */
export const REINTENTAR_MS = 5 * 60_000

/** Lo que falta guardar de cada proyecto, para no perderlo si Iridium se cierra. */
export interface MemoriaSubida {
  leer(): Promise<Record<string, string[]>>
  guardar(d: Record<string, string[]>): Promise<void>
}

export interface DependenciasSubida {
  /** Hace el commit de esas respuestas (y lo sube) o de esas ideas. */
  subir(ruta: string, codigos: readonly string[]): Promise<SubidaRespuestas | GuardadoIdeas>
  /** La IA trabaja en el proyecto o se está armando: no se toca. */
  ocupado(ruta: string): Promise<boolean>
  registrar(texto: string): void
  /** Se hizo un commit: lo que muestra Git cambió (y, si subió, quedó al día con GitHub). */
  alSubir?(ruta: string, subio: boolean): void
  /** Cómo se llama en el registro; sin esto, «Subir respuestas». */
  nombre?: string
  /** Para no cruzarse con otra cosa de git en el proyecto. */
  enFila?<T>(ruta: string, f: () => Promise<T>): Promise<T>
  memoria?: MemoriaSubida
}

export class SubidaDeRespuestas {
  /** Las respuestas por subir de cada proyecto. */
  private porSubir = new Map<string, Set<string>>()
  private relojes = new Map<string, ReturnType<typeof setTimeout>>()
  /** Lo que se está subiendo ahora. */
  private subiendo = new Map<string, readonly string[]>()
  private cerrado = false
  /** Lo último que se escribe en la memoria; empieza por leerla. */
  private escrito: Promise<void>

  constructor(
    private readonly d: DependenciasSubida,
    private readonly juntarMs = JUNTAR_MS,
    private readonly reintentarMs = REINTENTAR_MS,
  ) {
    this.escrito = this.recordar()
  }

  /** Se guardó la respuesta a `codigo`: se sube dentro de unos segundos, con las que lleguen mientras. */
  anotar(ruta: string, codigo: string): void {
    if (this.cerrado) return
    const r = this.conocida(ruta)
    this.sumar(r, codigo)
    this.guardarMemoria()
    if (!this.subiendo.has(r)) this.programar(r, this.juntarMs)
  }

  /** Terminó el turno de la IA en ese proyecto: si quedó algo por subir, se prueba enseguida. */
  reintentar(ruta: string): void {
    const r = this.conocida(ruta)
    if (this.porSubir.has(r)) this.programar(r, this.juntarMs)
  }

  /** Lo que queda por subir de un proyecto (para las pruebas y el registro). */
  pendientes(ruta: string): string[] {
    return [...(this.porSubir.get(this.conocida(ruta)) ?? [])]
  }

  /** Sube ya lo de un proyecto (lo que hace el reloj). */
  async ahora(pedida: string): Promise<void> {
    const ruta = this.conocida(pedida)
    this.quitarReloj(ruta)
    const qs = this.porSubir.get(ruta)
    if (this.cerrado || !qs || qs.size === 0) return
    if (this.subiendo.has(ruta)) return
    if (await this.d.ocupado(ruta)) return this.programar(ruta, this.reintentarMs)
    // Otra vuelta pudo empezar mientras se miraba.
    if (this.subiendo.has(ruta) || qs.size === 0 || this.porSubir.get(ruta) !== qs) return
    // Se toman: las que lleguen mientras sube (una nueva o una corregida) quedan para la vuelta siguiente.
    const codigos = [...qs]
    this.porSubir.delete(ruta)
    this.subiendo.set(ruta, codigos)
    let devolver = false
    try {
      const subir = () => this.d.subir(ruta, codigos)
      devolver = this.contar(ruta, await (this.d.enFila ? this.d.enFila(ruta, subir) : subir()))
    } catch (e) {
      this.registrar(ruta, e instanceof Error ? e.message : String(e))
      devolver = true
    } finally {
      this.subiendo.delete(ruta)
    }
    const llegaron = this.porSubir.has(ruta)
    if (devolver) for (const q of codigos) this.sumar(ruta, q)
    this.guardarMemoria()
    if (llegaron) this.programar(ruta, this.juntarMs)
    else if (devolver) this.programar(ruta, this.reintentarMs)
  }

  /**
   * Sube ya lo que espera, sin mirar si el proyecto está ocupado ni ponerse en la fila: lo llama quien ya la tiene (un
   * juntado). Si no se pudo, sigue esperando como antes.
   */
  async sinEsperar(pedida: string): Promise<void> {
    await this.escrito
    const ruta = this.conocida(pedida)
    const antes = [...(this.porSubir.get(ruta) ?? [])]
    const otra = this.subiendo.get(ruta)
    // Lo que ya salió puede estar atrás en la misma fila: va ahora, y cuando le toque no va a tener nada que hacer.
    const codigos = [...new Set([...(otra ?? []), ...antes])]
    if (this.cerrado || codigos.length === 0) return
    // Se toman, como en `ahora`: lo que se escriba mientras tanto queda para después.
    this.quitarReloj(ruta)
    this.porSubir.delete(ruta)
    if (!otra) this.subiendo.set(ruta, codigos)
    let devolver = false
    try {
      devolver = this.contar(ruta, await this.d.subir(ruta, codigos))
    } catch (e) {
      this.registrar(ruta, e instanceof Error ? e.message : String(e))
      devolver = true
    } finally {
      if (!otra) this.subiendo.delete(ruta)
    }
    if (devolver) for (const q of antes) this.sumar(ruta, q)
    this.guardarMemoria()
    if (this.porSubir.has(ruta)) this.programar(ruta, devolver ? this.reintentarMs : this.juntarMs)
  }

  /** Al cerrar Iridium: sube ya lo que estaba esperando juntarse. */
  async subirTodo(): Promise<void> {
    await this.escrito
    await Promise.all([...this.porSubir.keys()].map((r) => this.ahora(r)))
    await this.escrito
  }

  cerrar(): void {
    this.cerrado = true
    for (const r of this.relojes.values()) clearTimeout(r)
    this.relojes.clear()
  }

  /** Anota cómo salió; true si hay que volver a probar. */
  private contar(ruta: string, r: SubidaRespuestas | GuardadoIdeas): boolean {
    if (r.resultado === 'subida' || r.resultado === 'sin-subir' || r.resultado === 'guardado') {
      const como =
        r.resultado === 'subida'
          ? 'subido'
          : r.resultado === 'guardado'
            ? 'guardado en git'
            : `sin subir: ${r.motivo}`
      this.registrar(ruta, `«${r.mensaje}» ${como}`)
      this.d.alSubir?.(ruta, r.resultado === 'subida')
    } else if (r.resultado === 'esperar') {
      this.registrar(ruta, `se reintenta más tarde: ${r.motivo}`)
      return true
    }
    return false
  }

  private registrar(ruta: string, texto: string): void {
    this.d.registrar(`${this.d.nombre ?? 'Subir respuestas'}: ${ruta} — ${texto}`)
  }

  /** La ruta como ya se la conoce, aunque llegue escrita de otra forma. */
  private conocida(ruta: string): string {
    return [...this.porSubir.keys(), ...this.subiendo.keys()].find((r) => mismaRuta(r, ruta)) ?? ruta
  }

  /** Lo que quedó sin guardar la última vez vuelve a la fila. */
  private async recordar(): Promise<void> {
    const d = await this.d.memoria?.leer().catch(() => null)
    if (this.cerrado) return
    for (const [ruta, codigos] of Object.entries(d ?? {})) {
      if (!codigos.length) continue
      const r = this.conocida(ruta)
      for (const c of codigos) this.sumar(r, c)
      this.programar(r, this.juntarMs)
    }
  }

  private guardarMemoria(): void {
    const memoria = this.d.memoria
    if (!memoria) return
    // Se arma al escribir, no acá: así también lleva lo que se leyó al abrir.
    this.escrito = this.escrito
      .then(() => {
        const d: Record<string, string[]> = {}
        for (const [r, qs] of this.porSubir) d[r] = [...qs]
        for (const [r, qs] of this.subiendo) d[r] = [...new Set([...(d[r] ?? []), ...qs])]
        return memoria.guardar(d)
      })
      .catch((e: unknown) => this.d.registrar(`${this.d.nombre}: no se pudo recordar: ${String(e)}`))
  }

  private sumar(ruta: string, codigo: string): void {
    const qs = this.porSubir.get(ruta) ?? new Set<string>()
    qs.add(codigo)
    this.porSubir.set(ruta, qs)
  }

  private programar(ruta: string, ms: number): void {
    if (this.cerrado) return
    this.quitarReloj(ruta)
    this.relojes.set(
      ruta,
      setTimeout(() => void this.ahora(ruta), ms),
    )
  }

  private quitarReloj(ruta: string): void {
    const r = this.relojes.get(ruta)
    if (r) clearTimeout(r)
    this.relojes.delete(ruta)
  }
}
