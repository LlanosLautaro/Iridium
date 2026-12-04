// El anfitrión de los plugins con código (frente Plugins, PG-I2; `modulos/plugins/diseno-tecnico.md` › Despertar, pedir y
// dormir). El único lugar que abre y cierra las páginas de los plugins, como `motor/` con el SDK: despierta a uno cuando
// hace falta, le manda un evento y le da 5 s para terminarlo (el reloj se para mientras espera un `correr`), lo frena si
// no contesta, lo duerme al minuto sin uso y nunca tiene más de cuatro despiertos. Cómo es la página (Electron, con el
// sandbox de Chromium) lo pone `pagina.ts`; acá, solo los tiempos y el orden, para poder probarlos sin ventanas.
import { type EventoPlugin, TIEMPO_EVENTO_MS } from '../../compartido/plugins'

/** Un plugin para despertar: de qué proyecto, su carpeta y lo que su página puede alcanzar. */
export interface PluginADespertar {
  /** `<ruta>|<carpeta>`: la identidad del plugin en el anfitrión. */
  clave: string
  ruta: string
  carpeta: string
  /** La carpeta del plugin en el disco (de ahí salen `plugin.js` y lo que importa). */
  dir: string
  /** Los orígenes de `red` de la ficha aprobada. */
  red: readonly string[]
}

/** Lo que la página le dice al anfitrión. */
export interface DesdeLaPagina {
  listo(): void
  /** No cargó, un error sin atrapar o la página se cayó. */
  fallo(motivo: string): void
  terminado(id: number, error: string | null): void
  pedir(pedido: unknown): Promise<unknown>
  /** La página se cerró sola (el `webview` de una vista propia se desmontó): se duerme, sin contar falla. */
  cerrada(): void
}

/** Una página de plugin abierta (en Electron, una ventana escondida con el sandbox). */
export interface Pagina {
  enviar(id: number, e: EventoPlugin): void
  /** Se duerme: cierra la página (`motivo`, para la vista propia: si no se cerró por su sección, se vuelve a montar). */
  cerrar(motivo?: string): void
  /** No contesta: la frena de golpe (la página no corre más) y la cierra. */
  frenar(): void
}

export type AbrirPagina = (p: PluginADespertar, desde: DesdeLaPagina) => Pagina

/** `cuenta: false`: no fue culpa del plugin (se durmió, se recargó, se cerró Iridium): no suma una falla. */
export type ResultadoEvento = { ok: true } | { ok: false; motivo: string; cuenta?: boolean }

export interface OpcionesAnfitrion {
  abrir: AbrirPagina
  /** Lo que pide la página por `$`: lo atiende `app/plugins.ts` con la ficha aprobada. */
  atender(p: PluginADespertar, pedido: unknown): Promise<unknown>
  /** Un error sin atrapar o una caída fuera de un evento (cuenta como falla). */
  alFallaSuelta(p: PluginADespertar, motivo: string): void
  registrar?(texto: string): void
  /** Cuántos despiertos a la vez (4). */
  maximo?: number
  /** Cuánto tiene cada evento, y para cargar (5 s). */
  tiempoMs?: number
  /** Cuánto sin uso antes de dormirse (un minuto). */
  dormirMs?: number
}

interface Espera {
  resolver(r: ResultadoEvento): void
  restante: number
  desde: number
  reloj: ReturnType<typeof setTimeout> | null
}

interface Despierto {
  p: PluginADespertar
  pagina: Pagina | null
  cargado: Promise<ResultadoEvento>
  esperas: Map<number, Espera>
  /** Cuántos `correr` esperan: mientras tanto, el reloj de los eventos está parado. */
  corriendo: number
  ultimoUso: number
  dormir: ReturnType<typeof setTimeout> | null
  cerrado: boolean
}

export class Anfitrion {
  private despiertos = new Map<string, Despierto>()
  private visibles = new Set<string>()
  private siguiente = 1
  private readonly maximo: number
  private readonly tiempoMs: number
  private readonly dormirMs: number

  constructor(private readonly o: OpcionesAnfitrion) {
    this.maximo = o.maximo ?? 4
    this.tiempoMs = o.tiempoMs ?? TIEMPO_EVENTO_MS
    this.dormirMs = o.dormirMs ?? 60_000
  }

  /** Los despiertos ahora (para las pruebas y el registro). */
  despiertosAhora(): string[] {
    return [...this.despiertos.keys()]
  }

  estaDespierto(clave: string): boolean {
    return this.despiertos.has(clave)
  }

  /** Su panel se ve (no se duerme) o dejó de verse (se duerme al minuto). */
  visible(clave: string, visible: boolean): void {
    if (visible) this.visibles.add(clave)
    else this.visibles.delete(clave)
    const d = this.despiertos.get(clave)
    if (d) this.programarDormir(d)
  }

  /**
   * Le manda un evento, despertándolo si hace falta. Termina bien, o con el motivo de la falla: no cargó, no respondió
   * en 5 s (y queda frenado) o tiró un error.
   */
  async evento(p: PluginADespertar, e: EventoPlugin): Promise<ResultadoEvento> {
    const d = this.despertar(p)
    const cargado = await d.cargado
    if (!cargado.ok) return cargado
    if (d.cerrado || !d.pagina) return { ok: false, motivo: 'se durmió antes de contestar', cuenta: false }
    const id = this.siguiente++
    d.ultimoUso = Date.now()
    if (d.dormir) clearTimeout(d.dormir)
    const r = await new Promise<ResultadoEvento>((resolver) => {
      const espera: Espera = { resolver, restante: this.tiempoMs, desde: Date.now(), reloj: null }
      d.esperas.set(id, espera)
      if (d.corriendo === 0) this.armarReloj(d, id, espera)
      d.pagina?.enviar(id, e)
    })
    d.ultimoUso = Date.now()
    if (!d.cerrado) this.programarDormir(d)
    return r
  }

  /** Lo duerme (se apagó, se quitó o ya no hace falta). Lo que espera, termina con «se durmió». */
  dormir(clave: string): void {
    const d = this.despiertos.get(clave)
    if (d) this.cerrar(d, 'se durmió', false)
  }

  /** Su carpeta cambió: si está despierto, se cierra; la próxima vez que haga falta, carga lo nuevo. */
  recargar(clave: string): boolean {
    const d = this.despiertos.get(clave)
    if (!d) return false
    this.cerrar(d, 'se recargó', false)
    return true
  }

  /**
   * La vista propia (D-268): la página del `webview` de su sección pasa a ser la del plugin. La escondida, si había, se
   * cierra sin contar falla; lo que esperaba termina con «pasó a su sección».
   */
  adoptar(p: PluginADespertar, abrir: AbrirPagina): void {
    const ya = this.despiertos.get(p.clave)
    if (ya) this.cerrar(ya, 'pasó a su sección', false)
    this.despertar(p, abrir)
  }

  /** Al cerrar Iridium. */
  cerrarTodo(): void {
    for (const d of [...this.despiertos.values()]) this.cerrar(d, 'Iridium se cerró', false)
  }

  /** Lo que pide la página: si es un `correr`, el reloj de los eventos se para hasta que termine (D-262). */
  private async pedir(d: Despierto, pedido: unknown): Promise<unknown> {
    if (d.cerrado) throw new Error('el plugin se durmió')
    d.ultimoUso = Date.now()
    // Mientras espera un comando o tu respuesta a `confirmar`, el tiempo no es del plugin.
    const que = typeof pedido === 'object' && pedido !== null ? (pedido as { que?: unknown }).que : null
    const corre = que === 'correr' || que === 'confirmar'
    if (corre && d.corriendo++ === 0) this.pararRelojes(d)
    try {
      return await this.o.atender(d.p, pedido)
    } finally {
      d.ultimoUso = Date.now()
      if (corre && --d.corriendo === 0 && !d.cerrado)
        for (const [id, e] of d.esperas) this.armarReloj(d, id, e)
    }
  }

  private despertar(p: PluginADespertar, abrir: AbrirPagina = this.o.abrir): Despierto {
    const ya = this.despiertos.get(p.clave)
    if (ya) return ya
    // El quinto duerme al que lleva más tiempo quieto (el que no se ve y no espera nada, si hay).
    if (this.despiertos.size >= this.maximo) {
      const quietos = [...this.despiertos.values()].sort(
        (a, b) =>
          Number(this.ocupado(a)) - Number(this.ocupado(b)) ||
          Number(this.visibles.has(a.p.clave)) - Number(this.visibles.has(b.p.clave)) ||
          a.ultimoUso - b.ultimoUso,
      )
      const fuera = quietos[0]
      if (fuera) {
        this.o.registrar?.(`Plugins: duerme ${fuera.p.carpeta} (hay ${this.maximo} despiertos)`)
        this.cerrar(fuera, 'se durmió para dejar lugar a otro', false)
      }
    }
    let alCargar: (r: ResultadoEvento) => void = () => {}
    const d: Despierto = {
      p,
      pagina: null,
      cargado: new Promise((r) => {
        alCargar = r
      }),
      esperas: new Map(),
      corriendo: 0,
      ultimoUso: Date.now(),
      dormir: null,
      cerrado: false,
    }
    let cargando = true
    const relojCarga = setTimeout(() => {
      if (!cargando) return
      cargando = false
      alCargar({ ok: false, motivo: `no terminó de cargar en ${this.tiempoMs / 1000} s` })
      this.cerrar(d, 'no cargó', true)
    }, this.tiempoMs)
    this.despiertos.set(p.clave, d)
    const desde: DesdeLaPagina = {
      listo: () => {
        if (!cargando) return
        cargando = false
        clearTimeout(relojCarga)
        alCargar({ ok: true })
      },
      fallo: (motivo) => {
        if (d.cerrado) return
        if (cargando) {
          cargando = false
          clearTimeout(relojCarga)
          alCargar({ ok: false, motivo })
          this.cerrar(d, 'no cargó', false)
          return
        }
        // Con un evento esperando, la falla es de ese evento; si no, es suelta.
        const [primero] = d.esperas
        if (primero) {
          this.terminar(d, primero[0], { ok: false, motivo })
          return
        }
        this.o.alFallaSuelta(p, motivo)
      },
      terminado: (id, error) => this.terminar(d, id, error ? { ok: false, motivo: error } : { ok: true }),
      pedir: (pedido) => this.pedir(d, pedido),
      cerrada: () => {
        if (cargando) {
          cargando = false
          clearTimeout(relojCarga)
          alCargar({ ok: false, motivo: 'se cerró su sección', cuenta: false })
        }
        this.cerrar(d, 'se cerró su sección', false)
      },
    }
    try {
      d.pagina = abrir(p, desde)
    } catch (e) {
      cargando = false
      clearTimeout(relojCarga)
      alCargar({
        ok: false,
        motivo: `no se pudo abrir su página: ${e instanceof Error ? e.message : String(e)}`,
      })
      this.despiertos.delete(p.clave)
      d.cerrado = true
    }
    return d
  }

  private ocupado(d: Despierto): boolean {
    return d.esperas.size > 0 || d.corriendo > 0
  }

  private armarReloj(d: Despierto, id: number, e: Espera): void {
    if (e.reloj) clearTimeout(e.reloj)
    e.desde = Date.now()
    e.reloj = setTimeout(
      () => {
        this.o.registrar?.(`Plugins: ${d.p.carpeta} no respondió en ${this.tiempoMs / 1000} s; se frena`)
        this.terminar(d, id, { ok: false, motivo: `No respondió en ${this.tiempoMs / 1000} s` })
        this.cerrar(d, 'se frenó', true)
      },
      Math.max(0, e.restante),
    )
  }

  private pararRelojes(d: Despierto): void {
    const ahora = Date.now()
    for (const e of d.esperas.values()) {
      if (!e.reloj) continue
      clearTimeout(e.reloj)
      e.reloj = null
      e.restante -= ahora - e.desde
    }
  }

  private terminar(d: Despierto, id: number, r: ResultadoEvento): void {
    const e = d.esperas.get(id)
    if (!e) return
    if (e.reloj) clearTimeout(e.reloj)
    d.esperas.delete(id)
    e.resolver(r)
  }

  private programarDormir(d: Despierto): void {
    if (d.dormir) clearTimeout(d.dormir)
    d.dormir = null
    if (d.cerrado || this.visibles.has(d.p.clave)) return
    d.dormir = setTimeout(() => {
      if (this.ocupado(d) || this.visibles.has(d.p.clave)) return this.programarDormir(d)
      this.cerrar(d, 'se durmió', false)
    }, this.dormirMs)
  }

  private cerrar(d: Despierto, motivo: string, frenar: boolean): void {
    if (d.cerrado) return
    d.cerrado = true
    if (d.dormir) clearTimeout(d.dormir)
    if (this.despiertos.get(d.p.clave) === d) this.despiertos.delete(d.p.clave)
    for (const id of [...d.esperas.keys()]) this.terminar(d, id, { ok: false, motivo, cuenta: false })
    try {
      if (frenar) d.pagina?.frenar()
      else d.pagina?.cerrar(motivo)
    } catch {
      // Ya estaba cerrada.
    }
    d.pagina = null
  }
}
