// El celular en la PC (frente Android, D-255 y D-297; `modulos/android/diseno-tecnico.md` › Prender el celular en la
// PC y › Emparejar): el código a la vista, el celular emparejado, Quitar y el servidor en la red de la casa. Lo usan
// Ajustes › Celular (por el puente de la ventana) y el servidor (lo que pide el celular).
//
// El servidor no arranca hasta emparejar (D-255 › 1): se abre al tocar Emparejar o, al abrir Iridium, si ya hay un
// celular. Quitar borra la huella al instante, pero el servidor sigue hasta cerrar Iridium: así el celular quitado
// recibe «no emparejado» y vuelve a Emparejar, en vez de creer que la PC está apagada.
import { randomBytes } from 'node:crypto'
import qrcode from 'qrcode-generator'
import type { CelularEmparejado, EstadoCelular, EventoCelular, Yo } from '../../compartido/celular'
import type { ListaProyectos, PendientesProyecto } from '../../compartido/puente'
import { proyectoAbierto, proyectosCelular } from '../app/celular'
import {
  BYTES_CLAVE,
  type CodigoVigente,
  claveValida,
  codigoVigente,
  huellaDeClave,
  idDeProyecto,
  nuevoCodigo,
  PUERTO_CELULAR,
  probarCodigo,
} from '../core/celular'
import type { ArchivoCelular, CelularGuardado } from '../infra/celular'
import type { EstadoRed, RedLocal } from '../infra/red-local'
import { type AtiendeCelular, type ServidorCelular, servirCelular } from './servidor'

/** Cuánto se cree lo que se vio de la red antes de volver a mirarla. */
const RED_VALE_MS = 30_000
/** Lo visto se escribe en el disco como mucho una vez por minuto. */
const VISTO_CADA_MS = 60_000

export interface DependenciasCelular {
  archivo: ArchivoCelular
  red: RedLocal
  /** `PUERTO_CELULAR`; 0 en las pruebas (uno libre). */
  puerto: number
  version: string
  /** La grilla, como la ve la pantalla. */
  proyectos: () => Promise<ListaProyectos>
  /** Las preguntas de un proyecto, como las ve la Bandeja. */
  preguntas: (ruta: string) => Promise<PendientesProyecto>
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

/** Una dirección como se escribe en el celular: sin el puerto si es el de costumbre. */
export function direccionALaVista(ip: string, puerto: number): string {
  return puerto === PUERTO_CELULAR ? ip : `${ip}:${puerto}`
}

/**
 * Lo que lleva el QR (`diseno-tecnico.md` › Emparejar › 1): las direcciones de la PC en la casa con su puerto (la app
 * prueba en orden), el código y el nombre de la PC.
 */
export function textoQr(direcciones: string[], puerto: number, codigo: string, nombre: string): string {
  const pc = direcciones.map((d) => `${d}:${puerto}`).join(',')
  return `iridium://emparejar?pc=${encodeURIComponent(pc)}&codigo=${codigo}&nombre=${encodeURIComponent(nombre)}`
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
  private red: { estado: EstadoRed; cuando: number } | null = null
  /** Lo que falló al abrir el servidor; se borra cuando sale bien. */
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

  private async estadoRed(fresco: boolean): Promise<EstadoRed> {
    const ahora = this.reloj()
    if (!fresco && this.red && ahora - this.red.cuando < RED_VALE_MS) return this.red.estado
    const estado = await this.d.red.estado()
    this.red = { estado, cuando: ahora }
    return estado
  }

  /** El puerto en el que escucha (o va a escuchar) el servidor. */
  private puerto(): number {
    return this.servidor?.puerto ?? this.d.puerto
  }

  /** Lo que muestra Ajustes › Celular, mirando la red de nuevo. */
  async estado(): Promise<EstadoCelular> {
    return this.armarEstado(await this.estadoRed(true))
  }

  private async armarEstado(red: EstadoRed): Promise<EstadoCelular> {
    const guardado = await this.leerGuardado()
    const pc = red.tipo === 'conectada' ? red.nombre : null
    const direccion =
      red.tipo === 'conectada' && red.direcciones[0]
        ? direccionALaVista(red.direcciones[0], this.puerto())
        : null
    if (guardado) {
      const problema =
        red.tipo === 'sin-red'
          ? 'Esta PC no está conectada a una red: el celular la encuentra cuando estén en la misma Wi-Fi.'
          : this.problema
      return { tipo: 'emparejado', pc, direccion, celular: aLaVista(guardado), problema }
    }
    if (red.tipo !== 'conectada' || !direccion) return { tipo: 'sin-red' }
    if (this.codigo && this.reloj() < this.codigo.vence)
      return {
        tipo: 'emparejando',
        pc: red.nombre,
        direccion,
        codigo: this.codigo.codigo,
        vence: this.codigo.vence,
        qr: modulosQr(textoQr(red.direcciones, this.puerto(), this.codigo.codigo, red.nombre)),
      }
    return { tipo: 'listo', pc: red.nombre, problema: this.problema }
  }

  private async avisarCambio(): Promise<void> {
    const red = this.red?.estado ?? (await this.estadoRed(true))
    this.d.alCambio(await this.armarEstado(red))
  }

  /** Al abrir Iridium: con un celular emparejado, el servidor. */
  async arrancar(): Promise<void> {
    if (await this.leerGuardado()) await this.abrir()
  }

  /** Abre el servidor (si no estaba). Lo que falla queda en `problema`. */
  private async abrir(): Promise<boolean> {
    try {
      await this.abrirServidor()
      this.problema = null
      return true
    } catch (e) {
      this.problema = `No se pudo abrir el servidor del celular: ${e instanceof Error ? e.message : String(e)}`
      this.d.registrar(this.problema)
      return false
    }
  }

  private abrirServidor(): Promise<ServidorCelular> {
    if (this.servidor) return Promise.resolve(this.servidor)
    if (!this.abriendo) {
      this.abriendo = servirCelular(this.atiende(), this.d.puerto, this.d.red.escucha, this.reloj)
        .then((s) => {
          this.servidor = s
          this.d.registrar(`Celular: escuchando en la red de la casa (puerto ${s.puerto})`)
          return s
        })
        .finally(() => {
          this.abriendo = null
        })
    }
    return this.abriendo
  }

  /**
   * Sin celular y sin código, el servidor se cierra (al Cancelar y al cerrar Iridium; un código vencido o gastado lo
   * deja abierto, para que la app pueda decir «El código venció»). No después de Quitar (`quitado`): ese servidor sigue
   * contestando «no emparejado» hasta cerrar Iridium.
   */
  private async cerrarSiNoHaceFalta(): Promise<void> {
    if ((await this.leerGuardado()) || this.codigo || this.quitado) return
    const servidor = this.servidor
    this.servidor = null
    await servidor?.cerrar()
  }

  /** Emparejar un celular: abre el servidor y muestra un código nuevo por cinco minutos. */
  async emparejar(): Promise<EstadoCelular> {
    if (await this.leerGuardado()) return this.estado()
    const red = await this.estadoRed(true)
    if (red.tipo !== 'conectada') return this.armarEstado(red)
    if (!(await this.abrir())) {
      await this.cerrarSiNoHaceFalta()
      return this.armarEstado(red)
    }
    this.codigo = codigoVigente(nuevoCodigo(this.azar), this.reloj())
    this.ponerVencimiento()
    return this.armarEstado(red)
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

  /** Al cerrar Iridium. */
  async cerrar(): Promise<void> {
    this.borrarCodigo()
    this.quitado = false
    await this.servidor?.cerrar()
    this.servidor = null
  }

  private atiende(): AtiendeCelular {
    return {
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
        const red = await this.estadoRed(false)
        return { tipo: 'ok', respuesta: { clave, pc: red.tipo === 'conectada' ? red.nombre : null } }
      },
      yo: async (): Promise<Yo> => {
        const red = await this.estadoRed(false)
        return {
          pc: red.tipo === 'conectada' ? red.nombre : null,
          version: this.d.version,
          celular: (await this.leerGuardado())?.nombre ?? '',
        }
      },
      proyectos: async () => proyectosCelular(await this.d.proyectos()),
      proyecto: async (id) => {
        const lista = await this.d.proyectos()
        const t =
          lista.tipo === 'lista' ? lista.proyectos.find((x) => idDeProyecto(x.ruta) === id) : undefined
        return t ? proyectoAbierto(t, await this.d.preguntas(t.ruta)) : null
      },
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
