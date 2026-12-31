// El anfitrión de los plugins con código (frente Plugins, PG-I2; `modulos/plugins/diseno-tecnico.md` › Despertar, pedir y
// dormir). El único lugar que abre y cierra las páginas de los plugins, como `motor/` con el SDK: despierta a uno cuando
// hace falta, le manda un evento y le da 5 s para terminarlo (el reloj se para mientras espera un `correr`), lo frena si
// no contesta, lo duerme al minuto sin uso y nunca tiene más de cuatro despiertos. Cómo es la página (Electron, con el
// sandbox de Chromium) lo pone `pagina.ts`; acá, solo los tiempos y el orden, para poder probarlos sin ventanas.
// La parte de fondo con Node (D-373, `diseno-tecnico.md` › La parte de fondo con Node): un plugin con `"fondo": true`
// tiene además un proceso de Node que vive con su página: arranca cuando se despierta y se corta cuando se duerme. Los
// mensajes entre las dos pasan por acá; un latido que falta, un pedido sin respuesta o una caída cuentan como falla.
// Cómo es el proceso (Electron, `utilityProcess`) lo pone `fondo.ts`.
import { basename } from 'node:path'
import {
  type EventoPlugin,
  esquemaDesdeFondo,
  GRACIA_FONDO_MS,
  type HaciaFondo,
  LATIDO_FONDO_MS,
  MAX_MENSAJE_FONDO,
  PEDIDOS_DEL_FONDO,
  type PedidoPlugin,
  SIN_LATIDO_FONDO_MS,
  TIEMPO_CARGA_FONDO_MS,
  TIEMPO_EVENTO_MS,
  TIEMPO_PEDIDO_FONDO_MS,
  tamanoJson,
} from '../../compartido/plugins'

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
  /** Su parte de fondo (D-373): la ruta de `fondo.js` si la ficha aprobada dice `"fondo": true`; si no, null. */
  fondo?: string | null
  /** Su nombre (el de la ficha): así se ve su proceso de fondo en el Administrador de tareas. */
  nombre?: string
}

/** Lo que la página le dice al anfitrión. */
export interface DesdeLaPagina {
  listo(): void
  /** No cargó, un error sin atrapar o la página se cayó. */
  fallo(motivo: string): void
  /** `ver`: en el evento `ver`, si no lo recibe o no tiene lo que se le pidió (T-369); en `ocultar`, si no lo escucha. */
  terminado(id: number, error: string | null, ver?: 'no-sabe' | 'no-esta'): void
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

/** Lo que le llega al anfitrión del proceso de fondo: sus mensajes (sin revisar) y que terminó. */
export interface DesdeElFondo {
  mensaje(m: unknown): void
  /** El proceso terminó (solo, o porque se lo cortó), con su código y las últimas líneas que imprimió. */
  salio(codigo: number | null, salida: string): void
}

/** La parte de fondo abierta (en Electron, un `utilityProcess`). */
export interface Fondo {
  enviar(m: HaciaFondo): void
  /**
   * Lo corta con lo que lanzó. Con `graciaMs`, antes le manda `apagar` y espera ese tiempo; sin ella (se colgó, o se
   * cierra Iridium), ya.
   */
  cortar(graciaMs: number): void
}

export type AbrirFondo = (p: PluginADespertar, desde: DesdeElFondo) => Fondo

/** Los tiempos de la parte de fondo (para las pruebas; los de siempre, en `compartido/plugins.ts`). */
export interface TiemposFondo {
  cargaMs: number
  latidoMs: number
  sinLatidoMs: number
  pedidoMs: number
  graciaMs: number
}

/** `cuenta: false`: no fue culpa del plugin (se durmió, se recargó, se cerró Iridium): no suma una falla. */
export type ResultadoEvento =
  | { ok: true; ver?: 'no-sabe' | 'no-esta' }
  | { ok: false; motivo: string; cuenta?: boolean }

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
  /** Abre la parte de fondo de un plugin (D-373); sin él, `fondo` no corre. */
  abrirFondo?: AbrirFondo
  /** Lo que la parte de fondo le manda a su pantalla sin que lo pida (`$.pantalla`). */
  alFondo?(p: PluginADespertar, dato: unknown): void
  tiemposFondo?: Partial<TiemposFondo>
}

interface Espera {
  resolver(r: ResultadoEvento): void
  restante: number
  desde: number
  /** Cuándo empezó: si en el medio falló su parte de fondo, el error del evento ya está contado. */
  inicio: number
  reloj: ReturnType<typeof setTimeout> | null
}

interface PedidoAlFondo {
  resolver(v: unknown): void
  rechazar(e: Error): void
  reloj: ReturnType<typeof setTimeout>
}

/** La parte de fondo de un despierto. */
interface ParteFondo {
  proceso: Fondo | null
  cargado: Promise<ResultadoEvento>
  cargando: boolean
  terminarCarga(r: ResultadoEvento): void
  pendientes: Map<number, PedidoAlFondo>
  vigia: ReturnType<typeof setTimeout> | null
  relojCarga: ReturnType<typeof setTimeout> | null
  cortado: boolean
}

interface Despierto {
  p: PluginADespertar
  pagina: Pagina | null
  cargado: Promise<ResultadoEvento>
  /** Termina la espera de la carga, si sigue: después, ni su tiempo ni la página la cambian. */
  terminarCarga(r: ResultadoEvento): void
  esperas: Map<number, Espera>
  /** Cuántos `correr` esperan: mientras tanto, el reloj de los eventos está parado. */
  corriendo: number
  ultimoUso: number
  dormir: ReturnType<typeof setTimeout> | null
  cerrado: boolean
  /** Su parte de fondo (D-373), si la tiene y está corriendo; null si no arrancó o se cortó. */
  fondo: ParteFondo | null
  /** Cuándo falló su parte de fondo por última vez (esa falla ya se contó). */
  ultimaFallaFondo: number
}

export class Anfitrion {
  private despiertos = new Map<string, Despierto>()
  private visibles = new Set<string>()
  private siguiente = 1
  private readonly maximo: number
  private readonly tiempoMs: number
  private readonly dormirMs: number
  private readonly tf: TiemposFondo

  constructor(private readonly o: OpcionesAnfitrion) {
    this.maximo = o.maximo ?? 4
    this.tiempoMs = o.tiempoMs ?? TIEMPO_EVENTO_MS
    this.dormirMs = o.dormirMs ?? 60_000
    this.tf = {
      cargaMs: TIEMPO_CARGA_FONDO_MS,
      latidoMs: LATIDO_FONDO_MS,
      sinLatidoMs: SIN_LATIDO_FONDO_MS,
      pedidoMs: TIEMPO_PEDIDO_FONDO_MS,
      graciaMs: GRACIA_FONDO_MS,
      ...o.tiemposFondo,
    }
  }

  /** Si su parte de fondo está corriendo ahora (para las pruebas). */
  conFondo(clave: string): boolean {
    const f = this.despiertos.get(clave)?.fondo
    return !!f && !f.cortado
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
  async evento(
    p: PluginADespertar,
    e: EventoPlugin,
    /** `sinUso`: lo que manda su parte de fondo; no lo despierta ni lo mantiene despierto (vive con su pantalla). */
    o: { sinUso?: boolean } = {},
  ): Promise<ResultadoEvento> {
    if (o.sinUso && !this.despiertos.has(p.clave)) return { ok: false, motivo: 'está dormido', cuenta: false }
    const d = this.despertar(p)
    const cargado = await d.cargado
    if (!cargado.ok) return cargado
    if (d.cerrado || !d.pagina) return { ok: false, motivo: 'se durmió antes de contestar', cuenta: false }
    const id = this.siguiente++
    if (!o.sinUso) {
      d.ultimoUso = Date.now()
      if (d.dormir) clearTimeout(d.dormir)
    }
    const r = await new Promise<ResultadoEvento>((resolver) => {
      const ahora = Date.now()
      const espera: Espera = { resolver, restante: this.tiempoMs, desde: ahora, inicio: ahora, reloj: null }
      d.esperas.set(id, espera)
      if (d.corriendo === 0) this.armarReloj(d, id, espera)
      d.pagina?.enviar(id, e)
    })
    if (!o.sinUso) {
      d.ultimoUso = Date.now()
      if (!d.cerrado) this.programarDormir(d)
    }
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
    // Las partes de fondo, sin gracia: Iridium se está cerrando y no espera (con lo que lanzaron, D-373).
    for (const d of [...this.despiertos.values()]) this.cerrar(d, 'Iridium se cerró', false, 0)
  }

  /**
   * Lo que pide la página: si es un `correr`, el reloj de los eventos se para hasta que termine (D-262); un `fondo`, lo
   * mismo, y va a su parte de fondo (D-373).
   */
  private async pedir(d: Despierto, pedido: unknown): Promise<unknown> {
    if (d.cerrado) throw new Error('el plugin se durmió')
    d.ultimoUso = Date.now()
    // Mientras espera un comando, tu respuesta a `confirmar` o su parte de fondo, el tiempo no es del plugin.
    const que = typeof pedido === 'object' && pedido !== null ? (pedido as { que?: unknown }).que : null
    const alFondo = que === 'fondo' && !!d.p.fondo && !!this.o.abrirFondo
    const corre = que === 'correr' || que === 'confirmar' || alFondo
    if (corre && d.corriendo++ === 0) this.pararRelojes(d)
    try {
      if (alFondo) return await this.pedirAlFondo(d, (pedido as { dato?: unknown }).dato)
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
      terminarCarga: (r) => {
        if (!cargando) return
        cargando = false
        clearTimeout(relojCarga)
        alCargar(r)
      },
      esperas: new Map(),
      corriendo: 0,
      ultimoUso: Date.now(),
      dormir: null,
      cerrado: false,
      fondo: null,
      ultimaFallaFondo: 0,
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
      terminado: (id, error, ver) => {
        // Un error por su parte de fondo que ya falló (se cayó, se colgó) no cuenta dos veces.
        const yaContado = error !== null && (d.esperas.get(id)?.inicio ?? Infinity) <= d.ultimaFallaFondo
        this.terminar(
          d,
          id,
          error
            ? { ok: false, motivo: error, ...(yaContado ? { cuenta: false } : {}) }
            : { ok: true, ...(ver ? { ver } : {}) },
        )
      },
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
    // Su parte de fondo arranca a la par de la página (D-373 › 5).
    if (!d.cerrado && p.fondo && this.o.abrirFondo) d.fondo = this.arrancarFondo(d)
    return d
  }

  private ocupado(d: Despierto): boolean {
    return d.esperas.size > 0 || d.corriendo > 0 || (d.fondo?.pendientes.size ?? 0) > 0
  }

  // ——— La parte de fondo (D-373) ———

  private arrancarFondo(d: Despierto): ParteFondo {
    const p = d.p
    let alCargar: (r: ResultadoEvento) => void = () => {}
    const f: ParteFondo = {
      proceso: null,
      cargado: new Promise((r) => {
        alCargar = r
      }),
      cargando: true,
      terminarCarga: (r) => {
        if (!f.cargando) return
        f.cargando = false
        if (f.relojCarga) clearTimeout(f.relojCarga)
        f.relojCarga = null
        alCargar(r)
      },
      pendientes: new Map(),
      vigia: null,
      relojCarga: null,
      cortado: false,
    }
    this.o.registrar?.(`Plugins: ${p.carpeta} — arranca su parte de fondo`)
    f.relojCarga = setTimeout(
      () => this.fallaFondo(d, f, `no terminó de cargar en ${this.tf.cargaMs / 1000} s`),
      this.tf.cargaMs,
    )
    const vigilar = () => {
      if (f.vigia) clearTimeout(f.vigia)
      f.vigia = setTimeout(
        () => this.fallaFondo(d, f, `se colgó: no dio señales en ${this.tf.sinLatidoMs / 1000} s`),
        this.tf.sinLatidoMs,
      )
    }
    vigilar()
    const desde: DesdeElFondo = {
      mensaje: (crudo) => {
        if (f.cortado) return
        const r = esquemaDesdeFondo.safeParse(crudo)
        if (!r.success) {
          this.o.registrar?.(`Plugins: ${p.carpeta} — su parte de fondo mandó un mensaje mal formado`)
          return
        }
        const m = r.data
        switch (m.tipo) {
          case 'latido':
            vigilar()
            return
          case 'listo':
            this.o.registrar?.(`Plugins: ${p.carpeta} — su parte de fondo cargó`)
            f.terminarCarga({ ok: true })
            return
          case 'fallo':
            this.fallaFondo(d, f, `no cargó: ${m.motivo}`)
            return
          case 'respuesta': {
            const e = f.pendientes.get(m.id)
            if (!e) return
            f.pendientes.delete(m.id)
            clearTimeout(e.reloj)
            if (!m.ok) e.rechazar(new Error(m.error ?? 'su parte de fondo devolvió un error'))
            else if ((tamanoJson(m.valor) ?? 0) > MAX_MENSAJE_FONDO)
              e.rechazar(new Error('lo que contestó su parte de fondo pasa de 1 MB'))
            else e.resolver(m.valor ?? null)
            return
          }
          case 'pedir':
            void this.pedidoDelFondo(d, f, m.id, m.pedido)
            return
          case 'pantalla': {
            const t = tamanoJson(m.dato)
            if (t === null || t > MAX_MENSAJE_FONDO) {
              this.o.registrar?.(`Plugins: ${p.carpeta} — su parte de fondo mandó a la pantalla más de 1 MB`)
              return
            }
            this.o.alFondo?.(p, m.dato ?? null)
            return
          }
        }
      },
      salio: (codigo, salida) => {
        if (f.cortado) return
        const ultimas = salida.trim().split('\n').slice(-20).join('\n')
        this.fallaFondo(d, f, `se cerró sola (código ${codigo ?? '?'})${ultimas ? `: ${ultimas}` : ''}`)
      },
    }
    try {
      f.proceso = (this.o.abrirFondo as AbrirFondo)(p, desde)
      f.proceso.enviar({
        tipo: 'iniciar',
        archivo: p.fondo as string,
        latidoMs: this.tf.latidoMs,
        proyecto: { nombre: basename(p.ruta), carpeta: p.ruta },
      })
    } catch (e) {
      this.fallaFondo(d, f, `no se pudo abrir: ${e instanceof Error ? e.message : String(e)}`)
    }
    return f
  }

  /** Falló su parte de fondo: se corta ya (con lo que lanzó) y cuenta una falla del plugin, que dice cuál de las dos partes. */
  private fallaFondo(d: Despierto, f: ParteFondo, motivo: string): void {
    if (f.cortado) return
    const texto = `Su parte de fondo ${motivo}`
    this.o.registrar?.(`Plugins: ${d.p.carpeta} — ${texto.slice(0, 2000)}`)
    d.ultimaFallaFondo = Date.now()
    this.cortarFondo(d, f, 0, texto, true)
    this.o.alFallaSuelta(d.p, texto)
  }

  /** La corta: lo que pidió la pantalla y no volvió termina con el motivo; con `graciaMs`, antes recibe `apagar`. */
  private cortarFondo(d: Despierto, f: ParteFondo, graciaMs: number, motivo: string, cuenta = false): void {
    if (f.cortado) return
    f.cortado = true
    if (f.vigia) clearTimeout(f.vigia)
    f.vigia = null
    f.terminarCarga({ ok: false, motivo, ...(cuenta ? {} : { cuenta: false }) })
    for (const e of f.pendientes.values()) {
      clearTimeout(e.reloj)
      e.rechazar(new Error(motivo))
    }
    f.pendientes.clear()
    try {
      f.proceso?.cortar(graciaMs)
    } catch {
      // Ya había terminado.
    }
    f.proceso = null
    if (d.fondo === f) d.fondo = null
    if (!cuenta) this.o.registrar?.(`Plugins: ${d.p.carpeta} — se corta su parte de fondo (${motivo})`)
  }

  /** `$.fondo(dato)` de la pantalla: si su parte de fondo no está (se cortó o se cayó), arranca de nuevo. */
  private async pedirAlFondo(d: Despierto, dato: unknown): Promise<unknown> {
    const t = tamanoJson(dato)
    if (t === null) throw new Error('fondo: lo que se manda tiene que poder pasarse a JSON')
    if (t > MAX_MENSAJE_FONDO) throw new Error('fondo: el mensaje pasa de 1 MB')
    if (!d.fondo) d.fondo = this.arrancarFondo(d)
    const f = d.fondo
    const cargado = await f.cargado
    if (!cargado.ok) throw new Error(cargado.motivo)
    if (f.cortado || !f.proceso || d.cerrado) throw new Error('su parte de fondo se cortó')
    const id = this.siguiente++
    return new Promise((resolver, rechazar) => {
      const reloj = setTimeout(() => {
        if (!f.pendientes.delete(id)) return
        const motivo = `Su parte de fondo no contestó en ${this.tf.pedidoMs / 1000} s`
        this.o.registrar?.(`Plugins: ${d.p.carpeta} — ${motivo}`)
        d.ultimaFallaFondo = Date.now()
        this.o.alFallaSuelta(d.p, motivo)
        rechazar(new Error(motivo))
      }, this.tf.pedidoMs)
      f.pendientes.set(id, { resolver, rechazar, reloj })
      f.proceso?.enviar({ tipo: 'pedido', id, dato: dato === undefined ? null : dato })
    })
  }

  /** Lo que pide la parte de fondo por su `$`: solo avisar, guardar, recuperar y proyecto, con la ficha aprobada. */
  private async pedidoDelFondo(d: Despierto, f: ParteFondo, id: number, crudo: unknown): Promise<void> {
    const que = typeof crudo === 'object' && crudo !== null ? (crudo as { que?: unknown }).que : null
    let r: HaciaFondo
    if (!PEDIDOS_DEL_FONDO.includes(que as PedidoPlugin['que']))
      r = {
        tipo: 'respuesta',
        id,
        ok: false,
        error: `${String(que)}: la parte de fondo pide a Iridium solo avisar, guardar, recuperar y proyecto; lo demás lo hace con Node`,
      }
    else
      try {
        r = { tipo: 'respuesta', id, ok: true, valor: (await this.o.atender(d.p, crudo)) ?? null }
      } catch (e) {
        r = { tipo: 'respuesta', id, ok: false, error: e instanceof Error ? e.message : String(e) }
      }
    if (!f.cortado) f.proceso?.enviar(r)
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

  private cerrar(d: Despierto, motivo: string, frenar: boolean, graciaFondo = this.tf.graciaMs): void {
    if (d.cerrado) return
    d.cerrado = true
    if (d.dormir) clearTimeout(d.dormir)
    // Cerrada a medio cargar (se recargó, pasó a su sección): no es una falla, y su tiempo no sigue corriendo (T-356).
    d.terminarCarga({ ok: false, motivo, cuenta: false })
    // Su parte de fondo vive con su página: se corta con ella, sin contar falla (D-373 › 5).
    if (d.fondo) this.cortarFondo(d, d.fondo, graciaFondo, `su parte de fondo se cortó (${motivo})`)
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
