// Los avisos al celular (frente Android, AN-I3, D-360; `ux.md` › Los avisos). La app de Iridium escucha a la PC en
// segundo plano (un servicio de Android con su aviso fijo, `AvisosService.java`) y avisa una pregunta que frena, un paso
// del avance solo que terminó y un APK listo; tocar uno abre la app en esa pregunta, ese proyecto o Apps. Esta página
// los activa y los apaga, y le dice al servicio con quién hablar cada vez que cambia el vínculo (otra dirección de la PC).
// En un navegador (las pruebas), el estado va al almacenamiento de la página y `window.iridiumPruebaAviso` hace de un
// aviso tocado.
import { type PluginListenerHandle, registerPlugin, WebPlugin } from '@capacitor/core'
import type { AvisoCelular } from '@iridium/src/compartido/celular'
import { certificadoDe, direccionesDe, type Vinculo } from './cliente'

/** Qué abre un aviso tocado. */
export type AbreAviso = AvisoCelular['abre']

export interface EstadoAvisos {
  activos: boolean
  /** Android deja mostrar avisos (el permiso de Android 13 en adelante). */
  permiso: boolean
  /** Android no frena a Iridium para ahorrar batería. */
  sinAhorro: boolean
}

interface ConQuien {
  direcciones: string[]
  clave: string
  certificado: string
  pc: string | null
}

interface AvisosNativo {
  estado(): Promise<EstadoAvisos>
  activar(o: ConQuien): Promise<EstadoAvisos>
  configurar(o: ConQuien): Promise<EstadoAvisos>
  desactivar(): Promise<EstadoAvisos>
  abrirAjustes(): Promise<void>
  addListener(evento: 'abrir', f: (a: AbreAviso) => void): Promise<PluginListenerHandle>
}

declare global {
  interface Window {
    /** Las pruebas: un aviso tocado. */
    iridiumPruebaAviso?: (a: AbreAviso) => void
    /** Las pruebas: con quién le dijo la app al servicio que hable, la última vez. */
    iridiumAvisosConQuien?: ConQuien | null
  }
}

const PRUEBA = 'iridium-prueba-avisos'

class AvisosWeb extends WebPlugin {
  constructor() {
    super()
    window.iridiumPruebaAviso = (a) => this.notifyListeners('abrir', a, true)
  }
  private leer(): EstadoAvisos {
    const guardado = localStorage.getItem(PRUEBA)
    const permiso = localStorage.getItem('iridium-prueba-avisos-permiso') !== 'no'
    return { activos: guardado === 'si' && permiso, permiso, sinAhorro: true }
  }
  async estado() {
    return this.leer()
  }
  async activar(o: ConQuien) {
    window.iridiumAvisosConQuien = o
    if (this.leer().permiso) localStorage.setItem(PRUEBA, 'si')
    return this.leer()
  }
  async configurar(o: ConQuien) {
    window.iridiumAvisosConQuien = o
    return this.leer()
  }
  async desactivar() {
    localStorage.removeItem(PRUEBA)
    window.iridiumAvisosConQuien = null
    return this.leer()
  }
  async abrirAjustes() {}
}

export const Avisos = registerPlugin<AvisosNativo>('Avisos', { web: () => new AvisosWeb() })

/** Con quién hablar, para el servicio; null si todavía no se sabe la huella de la PC (un vínculo de antes de 0.6). */
export function conQuien(v: Vinculo): ConQuien | null {
  const certificado = certificadoDe(v)
  if (!certificado) return null
  return { direcciones: direccionesDe(v), clave: v.clave, certificado, pc: v.pc }
}
