// Las tarjetas de la grilla que ya se leyeron (T-187). Leer una tarjeta corre el control del proyecto, git y un
// recorrido de su `docs/`: con muchos proyectos y varias IA escribiendo, releerlas todas en cada cambio tenía al
// proceso principal ocupado sin parar (la lista tardaba de 5 a 25 s). Ahora se relee solo la que cambió.

/** Una tarjeta recordada se relee igual pasado este tiempo: lo que cambia sin tocar `docs/` (un commit) llega solo. */
export const VIDA_TARJETA_MS = 10 * 60_000

interface Recordada<T> {
  valor: T
  leida: number
}

export class RecuerdoTarjetas<T> {
  private readonly tarjetas = new Map<string, Recordada<T>>()
  /** Cuántas veces se olvidó cada ruta: una lectura que empezó antes de olvidarla no se guarda (quedó vieja). */
  private readonly olvidos = new Map<string, number>()
  private olvidosDeTodo = 0

  constructor(
    private readonly ahora: () => number = Date.now,
    private readonly vidaMs = VIDA_TARJETA_MS,
  ) {}

  /** La tarjeta recordada de esa ruta, si sigue vigente. */
  tomar(ruta: string): T | undefined {
    const r = this.tarjetas.get(ruta)
    if (!r) return undefined
    if (this.ahora() - r.leida > this.vidaMs) {
      this.tarjetas.delete(ruta)
      return undefined
    }
    return r.valor
  }

  /** Lee la tarjeta y la recuerda, salvo que la hayan olvidado mientras se leía. */
  async leer(ruta: string, leerla: () => Promise<T>): Promise<T> {
    const marca = this.marca(ruta)
    const leida = this.ahora()
    const valor = await leerla()
    if (this.marca(ruta) === marca) this.tarjetas.set(ruta, { valor, leida })
    return valor
  }

  /** La recordada, o la lee. */
  async tomarOLeer(ruta: string, leerla: () => Promise<T>): Promise<T> {
    return this.tomar(ruta) ?? this.leer(ruta, leerla)
  }

  olvidar(ruta: string): void {
    this.tarjetas.delete(ruta)
    this.olvidos.set(ruta, (this.olvidos.get(ruta) ?? 0) + 1)
  }

  olvidarTodo(): void {
    this.tarjetas.clear()
    this.olvidosDeTodo++
  }

  /** Deja solo las rutas que siguen existiendo (un proyecto borrado o movido no queda recordado). */
  quedarseCon(rutas: Iterable<string>): void {
    const siguen = new Set(rutas)
    for (const r of [...this.tarjetas.keys()]) if (!siguen.has(r)) this.tarjetas.delete(r)
  }

  private marca(ruta: string): string {
    return `${this.olvidosDeTodo}:${this.olvidos.get(ruta) ?? 0}`
  }
}
