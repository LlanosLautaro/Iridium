// El celular en la PC (frente Android, D-255; `modulos/android/diseno-tecnico.md` › Prender el celular en la PC y
// › Emparejar): el código a la vista, el celular emparejado, Quitar, el servidor y su publicación en tu red. Lo usan
// Ajustes › Celular (por el puente de la ventana) y el servidor (lo que pide el celular).
//
// El servidor no arranca hasta emparejar (D-255 › 1): se abre al tocar Emparejar o, al abrir Iridium, si ya hay un
// celular. La publicación en Tailscale queda mientras haya un celular. Quitar borra la huella al instante, pero el
// servidor sigue hasta cerrar Iridium: así el celular quitado recibe «no emparejado» y vuelve a Emparejar, en vez de
// creer que la PC está apagada. Al abrir sin celular, no arranca y se deja de publicar.
import { randomBytes } from 'node:crypto'
import qrcode from 'qrcode-generator'
import type { CelularEmparejado, EstadoCelular, EventoCelular, Yo } from '../../compartido/celular'
import type { ListaProyectos } from '../../compartido/puente'
import { proyectosCelular } from '../app/celular'
import {
  BYTES_CLAVE,
  type CodigoVigente,
  claveValida,
  codigoVigente,
  huellaDeClave,
  nuevoCodigo,
  probarCodigo,
} from '../core/celular'
import type { ArchivoCelular, CelularGuardado } from '../infra/celular'
import type { EstadoTailscale, Tailscale } from '../infra/tailscale'
import { type AtiendeCelular, type ServidorCelular, servirCelular } from './servidor'

/** Cuánto se cree lo que dijo Tailscale antes de volver a preguntarle (para cada pedido del celular). */
const TAILSCALE_VALE_MS = 30_000
/** Lo visto se escribe en el disco como mucho una vez por minuto. */
const VISTO_CADA_MS = 60_000

export interface DependenciasCelular {
  archivo: ArchivoCelular
  tailscale: Tailscale
  /** `PUERTO_CELULAR`; 0 en las pruebas (uno libre). */
  puerto: number
  version: string
  /** La grilla, como la ve la pantalla. */
  proyectos: () => Promise<ListaProyectos>
  /** Cambió lo que muestra Ajustes › Celular. */
  alCambio: (e: EstadoCelular) => void
  registrar: (texto: string) => void
  reloj?: () => number
  azar?: (n: number) => Uint8Array
}

/** Los módulos del QR, fila por fila (true, oscuro). */
export function modulosQr(texto: string): boolean[][] {
  const qr = qrcode(0, 'M')
  qr.addData(texto)
  qr.make()
  const n = qr.getModuleCount()
  return Array.from({ length: n }, (_, fila) => Array.from({ length: n }, (_, col) => qr.isDark(fila, col)))
}

/** Lo que lleva el QR: a qué PC hablar y el código (`diseno-tecnico.md` › Emparejar › 1). */
export function textoQr(pc: string, codigo: string): string {
  return `iridium://emparejar?pc=${encodeURIComponent(pc)}&codigo=${codigo}`
}

const aLaVista = (g: CelularGuardado): CelularEmparejado => ({
  nombre: g.nombre,
  modelo: g.modelo,
  emparejado: g.emparejado,
  visto: g.visto,
})

export class Celular {
  private servidor: ServidorCelular | null = null
  private abriendo: Promise<ServidorCelular> | null = null
  private codigo: CodigoVigente | null = null
  private vencimiento: ReturnType<typeof setTimeout> | null = null
  private guardado: CelularGuardado | null | undefined
  private tailscale: { estado: EstadoTailscale; cuando: number } | null = null
  /** Lo que falló al abrir o publicar; se borra cuando sale bien. */
  private problema: string | null = null
  private vistoEscrito = 0
  /** Se quitó un celular con Iridium abierto: el servidor sigue hasta cerrar (ver arriba). */
  private quitado = false
  private readonly reloj: () => number
  private readonly azar: (n: number) => Uint8Array

  constructor(private readonly d: DependenciasCelular) {
    this.reloj = d.reloj ?? Date.now
    this.azar = d.azar ?? ((n) => randomBytes(n))
  }

  private async leerGuardado(): Promise<CelularGuardado | null> {
    if (this.guardado === undefined) this.guardado = await this.d.archivo.leer()
    return this.guardado
  }

  private async estadoTailscale(fresco: boolean): Promise<EstadoTailscale> {
    const ahora = this.reloj()
    if (!fresco && this.tailscale && ahora - this.tailscale.cuando < TAILSCALE_VALE_MS)
      return this.tailscale.estado
    const estado = await this.d.tailscale.estado()
    this.tailscale = { estado, cuando: ahora }
    return estado
  }

  /** Lo que muestra Ajustes › Celular, preguntándole a Tailscale de nuevo. */
  async estado(): Promise<EstadoCelular> {
    return this.armarEstado(await this.estadoTailscale(true))
  }

  private async armarEstado(ts: EstadoTailscale): Promise<EstadoCelular> {
    const guardado = await this.leerGuardado()
    const pc = ts.tipo === 'conectado' ? ts.nombre : null
    if (guardado) {
      const problema =
        ts.tipo === 'sin-instalar'
          ? 'Tailscale no está instalado en esta PC: el celular no llega hasta que lo instales.'
          : ts.tipo === 'desconectado'
            ? 'Tailscale no está conectado en esta PC: el celular no llega hasta que lo conectes.'
            : this.problema
      return { tipo: 'emparejado', pc, celular: aLaVista(guardado), problema }
    }
    if (ts.tipo !== 'conectado') return { tipo: 'sin-tailscale', motivo: ts.tipo }
    if (this.codigo && this.reloj() < this.codigo.vence)
      return {
        tipo: 'emparejando',
        pc: ts.nombre,
        codigo: this.codigo.codigo,
        vence: this.codigo.vence,
        qr: modulosQr(textoQr(ts.nombre, this.codigo.codigo)),
      }
    return { tipo: 'listo', pc: ts.nombre, problema: this.problema }
  }

  private async avisarCambio(): Promise<void> {
    const ts = this.tailscale?.estado ?? (await this.estadoTailscale(true))
    this.d.alCambio(await this.armarEstado(ts))
  }

  /**
   * Al abrir Iridium: con un celular emparejado, el servidor y su publicación (si falta, se rehace). Sin celular, si
   * quedó publicado (se quitó y se cerró Iridium a la fuerza), se deja de publicar.
   */
  async arrancar(): Promise<void> {
    if (await this.leerGuardado()) {
      await this.abrirYPublicar()
      return
    }
    if (
      (await this.estadoTailscale(true)).tipo === 'conectado' &&
      (await this.d.tailscale.publicado(this.d.puerto))
    )
      await this.d.tailscale.dejarDePublicar().catch(() => {})
  }

  /** Abre el servidor (si no estaba) y lo publica en tu red (si no lo estaba). Lo que falla queda en `problema`. */
  private async abrirYPublicar(): Promise<boolean> {
    try {
      await this.abrirServidor()
    } catch (e) {
      this.problema = `No se pudo abrir el servidor del celular: ${e instanceof Error ? e.message : String(e)}`
      this.d.registrar(this.problema)
      return false
    }
    const ts = await this.estadoTailscale(true)
    if (ts.tipo !== 'conectado') return false
    const puerto = this.servidor?.puerto ?? this.d.puerto
    try {
      if (!(await this.d.tailscale.publicado(puerto))) {
        await this.d.tailscale.publicar(puerto)
        this.d.registrar(`Celular: publicado en tu red (https://${ts.nombre})`)
      }
      this.problema = null
      return true
    } catch (e) {
      this.problema = `Tailscale no pudo publicar el servidor del celular: ${e instanceof Error ? e.message : String(e)}`
      this.d.registrar(this.problema)
      return false
    }
  }

  private abrirServidor(): Promise<ServidorCelular> {
    if (this.servidor) return Promise.resolve(this.servidor)
    if (!this.abriendo) {
      this.abriendo = servirCelular(this.atiende(), this.d.puerto, this.reloj)
        .then((s) => {
          this.servidor = s
          return s
        })
        .finally(() => {
          this.abriendo = null
        })
    }
    return this.abriendo
  }

  /**
   * Sin celular y sin código, el servidor se cierra y deja de publicarse (al Cancelar y al cerrar Iridium; un código
   * vencido o gastado lo deja abierto, para que la app pueda decir «El código venció»). No después de Quitar (`quitado`): ese
   * servidor sigue contestando «no emparejado» hasta cerrar Iridium.
   */
  private async cerrarSiNoHaceFalta(): Promise<void> {
    if ((await this.leerGuardado()) || this.codigo || this.quitado) return
    const servidor = this.servidor
    this.servidor = null
    await servidor?.cerrar()
    try {
      await this.d.tailscale.dejarDePublicar()
    } catch {
      // Sin Tailscale no hay nada publicado.
    }
  }

  /** Emparejar un celular: abre y publica el servidor y muestra un código nuevo por cinco minutos. */
  async emparejar(): Promise<EstadoCelular> {
    if (await this.leerGuardado()) return this.estado()
    const ts = await this.estadoTailscale(true)
    if (ts.tipo !== 'conectado') return this.armarEstado(ts)
    if (!(await this.abrirYPublicar())) {
      await this.cerrarSiNoHaceFalta()
      return this.armarEstado(ts)
    }
    this.codigo = codigoVigente(nuevoCodigo(this.azar), this.reloj())
    this.ponerVencimiento()
    return this.armarEstado(ts)
  }

  private ponerVencimiento(): void {
    if (this.vencimiento) clearTimeout(this.vencimiento)
    if (!this.codigo) return
    this.vencimiento = setTimeout(
      () => {
        this.vencimiento = null
        this.codigo = null
        void this.avisarCambio()
      },
      Math.max(0, this.codigo.vence - this.reloj()),
    )
  }

  /** Cancelar: borra el código. */
  async cancelar(): Promise<EstadoCelular> {
    this.borrarCodigo()
    await this.cerrarSiNoHaceFalta()
    return this.estado()
  }

  private borrarCodigo(): void {
    this.codigo = null
    if (this.vencimiento) clearTimeout(this.vencimiento)
    this.vencimiento = null
  }

  /** Quitar el celular: borra la huella y corta la conexión abierta. Vale al instante. */
  async quitar(): Promise<EstadoCelular> {
    const antes = await this.leerGuardado()
    this.guardado = null
    await this.d.archivo.guardar(null)
    this.servidor?.cortarEventos()
    if (antes) {
      this.quitado = true
      this.d.registrar(`Celular: quitado ${antes.nombre}`)
    }
    return this.estado()
  }

  /** Le avisa a la app abierta que algo cambió (los proyectos). */
  avisar(evento: EventoCelular): void {
    this.servidor?.avisar(evento)
  }

  /** Al cerrar Iridium. La publicación queda si hay un celular (al abrir se comprueba). */
  async cerrar(): Promise<void> {
    this.borrarCodigo()
    this.quitado = false
    if (!(await this.leerGuardado().catch(() => null))) await this.cerrarSiNoHaceFalta()
    else await this.servidor?.cerrar()
    this.servidor = null
  }

  private atiende(): AtiendeCelular {
    return {
      cuenta: async () => {
        const ts = await this.estadoTailscale(false)
        return ts.tipo === 'conectado' ? ts.cuenta : null
      },
      autorizado: async (clave) => {
        const g = await this.leerGuardado()
        if (!g || !claveValida(clave, g.huella)) return false
        await this.anotarVisto(g)
        return true
      },
      emparejar: async (p) => {
        if (await this.leerGuardado()) return { tipo: 'no', motivo: 'ya-hay-celular' }
        const r = probarCodigo(this.codigo, p.codigo, this.reloj())
        if (r.tipo !== 'ok') {
          this.codigo = r.queda
          if (!this.codigo) {
            this.borrarCodigo()
            void this.avisarCambio()
          }
          return { tipo: 'no', motivo: r.tipo }
        }
        this.borrarCodigo()
        const clave = Buffer.from(this.azar(BYTES_CLAVE)).toString('base64url')
        const ahora = new Date(this.reloj()).toISOString()
        const nuevo: CelularGuardado = {
          nombre: p.nombre,
          modelo: p.modelo?.trim() || null,
          huella: huellaDeClave(clave),
          emparejado: ahora,
          visto: ahora,
        }
        await this.d.archivo.guardar(nuevo)
        this.guardado = nuevo
        this.vistoEscrito = this.reloj()
        this.d.registrar(`Celular: emparejado ${nuevo.nombre}`)
        void this.avisarCambio()
        const ts = await this.estadoTailscale(false)
        return { tipo: 'ok', respuesta: { clave, pc: ts.tipo === 'conectado' ? ts.nombre : null } }
      },
      yo: async (): Promise<Yo> => {
        const ts = await this.estadoTailscale(false)
        return {
          pc: ts.tipo === 'conectado' ? ts.nombre : null,
          version: this.d.version,
          celular: (await this.leerGuardado())?.nombre ?? '',
        }
      },
      proyectos: async () => proyectosCelular(await this.d.proyectos()),
      registrar: (t) => this.d.registrar(t),
    }
  }

  private async anotarVisto(g: CelularGuardado): Promise<void> {
    const ahora = this.reloj()
    g.visto = new Date(ahora).toISOString()
    if (ahora - this.vistoEscrito < VISTO_CADA_MS) return
    this.vistoEscrito = ahora
    try {
      // Si lo quitaron mientras tanto, no se vuelve a escribir.
      if (this.guardado === g) await this.d.archivo.guardar(g)
      void this.avisarCambio()
    } catch (e) {
      this.d.registrar(
        `Celular: no se pudo anotar la última vez: ${e instanceof Error ? e.message : String(e)}`,
      )
    }
  }
}
