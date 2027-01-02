// Actualizar solo (T-67, D-122) con plazo (T-430): arma lo que falta y, con la versión lista, reinicia Iridium cuando no
// se corta nada y no se la usa. Si no encuentra un hueco, hace que nada nuevo empiece hasta que entre. Las reglas, en
// `compartido/actualizar.ts`; acá se mira cada tanto y se hace. Vive en el proceso principal: la ventana solo lo muestra.
import {
  type EntradaVista,
  type EstadoEntrada,
  type FaltaParaEntrar,
  loQueFalta,
  puedeDesde,
  queHacerSolo,
  SIN_ENTRADA,
  seguirEntrada,
  textoFalta,
  venceEn,
} from '../../compartido/actualizar'
import type { ActualizarSolo, SinArmar, VersionNueva } from '../../compartido/puente'

export interface DependenciasEntrada {
  solo: ActualizarSolo
  sinArmar: () => SinArmar | null
  version: () => VersionNueva | null
  /** Lo que se cortaría al reiniciar ahora. Los programas de los encargos no: siguen solos y se retoman. */
  faltan: () => FaltaParaEntrar[]
  /** La IA del código de Iridium trabaja: sus cambios pueden estar a medias. */
  iaIridiumOcupada: () => boolean
  segundosSinUso: () => number
  /** Cuándo se reinició sola la última vez. */
  ultimoReinicio: number | null
  armar: () => Promise<unknown>
  /** Espera lo que los encargos están empezando en este momento, para que no quede nada a mitad. */
  quietos: () => Promise<void>
  /** Cierra y abre con la versión nueva; false si justo empezó algo y no se cerró. */
  reiniciar: () => Promise<boolean>
  alCambiar: (v: EntradaVista | null) => void
  /** Lo que esperaba por la versión puede seguir. */
  alSoltar: () => void
  /** La que pidió el Director no entró, y por qué (T-441): lo que esperaba ya sigue. */
  alNoEntrar?: (motivo: string) => void
  registrar: (texto: string) => void
  /** El usuario tiene la PC para probar, o la espera (T-472): ni arma ni entra, y sus plazos no corren. */
  usuarioPrueba?: () => boolean
  ahora?: () => number
}

/** Pedida (T-441), alcanza con no tocar Iridium este rato: no se reinicia encima de quien escribe. */
const QUIETO_PEDIDA_SEG = 20
/** Entre que se termina de armar y se ve la versión pasan unos segundos sin nada a la vista. */
const SIN_VERSION_MS = 60_000

export class EntradaVersion {
  private estado: EstadoEntrada = SIN_ENTRADA
  private vista: EntradaVista | null = null
  private reiniciando = false
  private mirando = false
  private cerrado = false
  private avisoVisto = false
  /** La pidió el Director: entra sin esperar su plazo ni las dos horas entre reinicios. `sinVersion`, desde cuándo no está. */
  private pedida: { sinVersion: number | null } | null = null
  /** Desde cuándo se podría armar ese commit: se espera un rato, por si llega otro. */
  private porArmar: { commit: string; desde: number } | null = null
  /** El commit que se armó solo: si falla, no se reintenta hasta que haya otro. */
  private armado: string | null = null
  private reloj: ReturnType<typeof setInterval> | null = null
  /** Desde cuándo no corren los plazos porque el usuario prueba. */
  private quieta: number | null = null
  private readonly ahora: () => number

  constructor(private readonly d: DependenciasEntrada) {
    this.ahora = d.ahora ?? Date.now
  }

  iniciar(): void {
    const cada = Math.min(5_000, Math.max(250, this.d.solo.esperaMs))
    this.reloj = setInterval(() => void this.mirar(), cada)
    this.reloj.unref?.()
  }

  cerrar(): void {
    this.cerrado = true
    if (this.reloj) clearInterval(this.reloj)
  }

  /** Si nada que Iridium empiece solo tiene que arrancar ahora: la versión está por entrar. */
  get pausa(): boolean {
    // Con el usuario probando no entra: los encargos se frenan por él, que deja seguir lo liviano.
    return this.reiniciando || (this.estado.fase === 'entrando' && !this.d.usuarioPrueba?.())
  }

  /** Ni así entró: el trabajo sigue un rato sin esperarla. */
  get suelta(): boolean {
    return this.estado.fase === 'suelta'
  }

  /** Se reinició sola hace poco: la nueva todavía no va a entrar. */
  get separada(): boolean {
    if (this.pedida) return false
    const ahora = this.ahora()
    return ahora < puedeDesde(this.d.ultimoReinicio, ahora, this.d.solo.plazos)
  }

  ver(): EntradaVista | null {
    return this.vista
  }

  /**
   * Detener todo y poner ya la versión lista (T-441): desde acá nada nuevo empieza, y entra apenas no se corte nada.
   * Devuelve por qué no se puede, sin detener nada; null si quedó pedida.
   */
  pedir(): string | null {
    const version = this.d.version()
    if (version?.noEntro) return `la versión que hay ya se probó y no entró: ${version.noEntro.motivo}`
    const s = this.d.sinArmar()
    if (!version && !s?.armando) {
      if (s?.fallo) return `no hay una versión lista: la última no se pudo armar (${s.fallo.motivo})`
      return s?.pendiente
        ? 'todavía no hay una versión lista: hay cambios sin armar, y se arman solos cuando nadie trabaja en el código de Iridium'
        : 'no hay una versión nueva lista: la que corre es la última'
    }
    const ahora = this.ahora()
    if (!this.pedida) {
      this.pedida = { sinVersion: null }
      this.estado = { desde: this.estado.desde ?? ahora, fase: 'entrando', cuando: ahora, sinNada: null }
      this.d.registrar('Actualizar solo: la versión lista se pidió ya, nada nuevo empieza')
    }
    this.mostrar()
    void this.mirar()
    return null
  }

  /** Dejar de esperarla: el trabajo sigue, y se vuelve a probar más tarde como siempre. False si no frenaba nada. */
  soltar(): boolean {
    if (this.reiniciando || this.estado.fase !== 'entrando') return false
    this.pedida = null
    this.estado = { ...this.estado, fase: 'suelta', cuando: this.ahora() }
    this.d.registrar('Actualizar solo: se soltó el trabajo sin poner la versión')
    this.mostrar()
    this.d.alSoltar()
    return true
  }

  /** Lo que frena por la versión: desde cuándo y qué falta que termine; null si no frena nada. */
  get frena(): { desde: number; pedida: boolean; faltan: string[] } | null {
    if (!this.pausa) return null
    const faltan = loQueFalta({
      faltan: this.d.faltan(),
      usando: this.usando,
      ...(this.pedida ? { pedida: true as const } : {}),
    })
    return { desde: this.estado.cuando, pedida: this.pedida !== null, faltan }
  }

  /** El usuario cerró el aviso: no vuelve a salir por esta espera. */
  visto(): void {
    this.avisoVisto = true
    this.mostrar()
  }

  private get usando(): boolean {
    const quieto = this.d.solo.quietoSeg
    return this.d.segundosSinUso() < (this.pedida ? Math.min(quieto, QUIETO_PEDIDA_SEG) : quieto)
  }

  async mirar(): Promise<void> {
    if (this.mirando || this.cerrado) return
    this.mirando = true
    try {
      if (this.esperaAlUsuario()) return
      this.seguir()
      const accion = queHacerSolo({
        sinArmar: this.d.sinArmar(),
        version: this.d.version(),
        iaIridiumOcupada: this.d.iaIridiumOcupada(),
        algunaOcupada: this.d.faltan().length > 0,
        fallido: this.d.sinArmar()?.fallo ? this.armado : null,
        entrando: this.estado.fase === 'entrando',
        separada: this.separada,
      })
      await this.armarSiToca(accion === 'armar')
      if (accion === 'reiniciar' && !this.usando) await this.reiniciar()
    } catch (e) {
      this.d.registrar(`Actualizar solo: ${e instanceof Error ? e.message : String(e)}`)
    } finally {
      this.mirando = false
      this.mostrar()
    }
  }

  /** Mientras el usuario prueba no pasa nada, y al soltar la PC los plazos siguen donde estaban. */
  private esperaAlUsuario(): boolean {
    const ahora = this.ahora()
    if (this.d.usuarioPrueba?.()) {
      this.quieta ??= ahora
      return true
    }
    if (this.quieta === null) return false
    const rato = ahora - this.quieta
    this.quieta = null
    const { desde, cuando, sinNada } = this.estado
    this.estado = {
      ...this.estado,
      desde: desde === null ? null : desde + rato,
      cuando: cuando + rato,
      sinNada: sinNada === null ? null : sinNada + rato,
    }
    if (this.pedida?.sinVersion) this.pedida.sinVersion += rato
    return false
  }

  private seguir(): void {
    const antes = this.estado
    this.estado = seguirEntrada(
      antes,
      {
        sinArmar: this.d.sinArmar(),
        version: this.d.version(),
        usando: this.usando,
        ultimoReinicio: this.d.ultimoReinicio,
        ahora: this.ahora(),
      },
      this.d.solo.plazos,
    )
    if (this.estado.desde === null) this.avisoVisto = false
    this.mirarPedida()
    if (this.estado.fase === antes.fase) return
    const falta = this.d.faltan().map(textoFalta).join(', ') || 'nada'
    if (this.estado.fase === 'entrando')
      this.d.registrar(
        `Actualizar solo: la versión lista esperó su plazo, nada nuevo empieza. Falta: ${falta}`,
      )
    else if (this.estado.fase === 'suelta')
      this.d.registrar(`Actualizar solo: no pudo entrar, el trabajo sigue un rato. Falta: ${falta}`)
    if (antes.fase === 'entrando') this.d.alSoltar()
  }

  /** La pedida que ya no va a entrar se suelta en el acto y se dice: la cola nunca queda detenida en silencio. */
  private mirarPedida(): void {
    if (!this.pedida) return
    const version = this.d.version()
    const ahora = this.ahora()
    const armando = this.d.sinArmar()?.armando === true
    this.pedida.sinVersion = version || armando ? null : (this.pedida.sinVersion ?? ahora)
    const { sinVersion } = this.pedida
    const motivo = version?.noEntro
      ? version.noEntro.motivo
      : sinVersion !== null && ahora - sinVersion >= SIN_VERSION_MS
        ? (this.d.sinArmar()?.fallo?.motivo ?? 'ya no hay una versión lista')
        : this.estado.fase !== 'entrando'
          ? `pasó demasiado tiempo esperando ${this.d.faltan().map(textoFalta).join(', ') || 'que dejes de usar Iridium'}`
          : null
    if (motivo === null) return
    this.pedida = null
    if (this.estado.fase === 'entrando') this.estado = { ...this.estado, fase: 'suelta', cuando: ahora }
    this.d.registrar(`Actualizar solo: la versión pedida no entró: ${motivo}`)
    this.d.alNoEntrar?.(motivo)
  }

  private async armarSiToca(toca: boolean): Promise<void> {
    const commit = toca ? (this.d.sinArmar()?.pendiente?.commit ?? null) : null
    if (commit === null) {
      this.porArmar = null
      return
    }
    const ahora = this.ahora()
    if (this.porArmar?.commit !== commit) this.porArmar = { commit, desde: ahora }
    if (ahora - this.porArmar.desde < this.d.solo.esperaMs) return
    this.porArmar = null
    this.armado = commit
    this.d.registrar('Actualizar solo: arma')
    await this.d.armar()
  }

  /** Primero que nada empiece, después que termine lo que quedó a mitad, y recién ahí se decide. */
  private async reiniciar(): Promise<void> {
    this.reiniciando = true
    let salio = false
    try {
      await this.d.quietos()
      if (
        !this.cerrado &&
        this.d.version() &&
        !this.usando &&
        this.d.faltan().length === 0 &&
        !this.d.usuarioPrueba?.()
      ) {
        this.d.registrar('Actualizar solo: reinicia con la versión lista')
        this.mostrar()
        salio = await this.d.reiniciar()
        if (!salio) this.d.registrar('Actualizar solo: justo empezó algo, no reinicia')
      }
    } finally {
      if (!salio) {
        this.reiniciando = false
        if (this.estado.fase !== 'entrando') this.d.alSoltar()
      }
    }
  }

  private mostrar(): void {
    const v = this.armarVista()
    if (JSON.stringify(v) === JSON.stringify(this.vista)) return
    this.vista = v
    if (!this.cerrado) this.d.alCambiar(v)
  }

  private armarVista(): EntradaVista | null {
    const { desde, fase, cuando } = this.estado
    const version = this.d.version()
    if (!version || version.noEntro || desde === null) return null
    const ahora = this.ahora()
    const { plazos } = this.d.solo
    const faltan = this.d.faltan()
    const usando = this.usando
    return {
      fase,
      faltan,
      usando,
      ...(this.pedida ? { pedida: true as const } : {}),
      desdeCuando: this.separada ? puedeDesde(this.d.ultimoReinicio, ahora, plazos) : null,
      reintenta: fase === 'suelta' ? cuando + plazos.descanso : null,
      aviso:
        !this.avisoVisto &&
        (faltan.length > 0 || usando) &&
        ahora >= venceEn(desde, this.d.ultimoReinicio, ahora, plazos) + plazos.avisa,
      reiniciando: this.reiniciando && !this.d.sinArmar()?.armando,
    }
  }
}
