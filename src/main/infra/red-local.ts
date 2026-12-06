// La red de la casa (frente Android, D-297): en qué direcciones de tu Wi-Fi o tu cable la encuentra el celular, como
// LocalSend. Sin cuentas ni programas aparte: el celular y la PC tienen que estar en la misma red. Con `IRIDIUM_RED`
// (`falso`, `no`) las pruebas no dependen de la red de la PC ni abren nada hacia afuera (solo 127.0.0.1).
import { hostname, networkInterfaces } from 'node:os'

export type EstadoRed =
  /** Sin una red de la casa (sin Wi-Fi ni cable, o solo redes virtuales). */
  | { tipo: 'sin-red' }
  /** `direcciones`: las de esta PC en la red de la casa, la más probable primero; `nombre`: el de la PC. */
  | { tipo: 'conectada'; direcciones: string[]; nombre: string }

export interface RedLocal {
  estado(): Promise<EstadoRed>
  /** Dónde escucha el servidor: en toda la red (`0.0.0.0`) o, en las pruebas, solo en la PC. */
  escucha: string
}

/** Una interfaz, como la da `os.networkInterfaces()`. */
export interface Interfaz {
  nombre: string
  direccion: string
  familia: string
  interna: boolean
}

/** Las redes virtuales (máquinas virtuales, WSL, VPN): el celular no está ahí. */
const VIRTUAL = /vethernet|virtualbox|vmware|hyper-v|wsl|docker|loopback|tailscale|zerotier|vpn|bluetooth/i

/** Si la dirección es de una red privada: 10/8, 172.16/12, 192.168/16 (IPv4). */
export function esPrivada(ip: string): boolean {
  const m = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(ip)
  if (!m) return false
  const a = Number(m[1])
  const b = Number(m[2])
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)
}

/**
 * Si un pedido puede venir de la red de la casa: una dirección privada, la de la misma PC o un enlace local. Así una
 * dirección pública (alguien de afuera, si el router dejara pasar el puerto) no llega ni a probar la clave.
 */
export function vieneDeLaCasa(remota: string | undefined): boolean {
  if (!remota) return false
  const ip = remota.replace(/^::ffff:/i, '')
  if (ip === '127.0.0.1' || ip === '::1') return true
  if (esPrivada(ip)) return true
  if (/^169\.254\./.test(ip)) return true
  // IPv6: enlace local (fe80::/10) y privadas (fc00::/7).
  return /^fe[89ab][0-9a-f]?:/i.test(ip) || /^f[cd][0-9a-f]{2}:/i.test(ip)
}

/** Las direcciones de la casa entre las interfaces: privadas, IPv4, sin las virtuales; Wi-Fi y cable primero. */
export function direccionesDeLaCasa(interfaces: Interfaz[]): string[] {
  const puntos = (i: Interfaz) =>
    (/wi-?fi|wlan|inal[aá]mbrica|wireless/i.test(i.nombre) ? 4 : 0) +
    (/ethernet|eth|lan/i.test(i.nombre) ? 2 : 0) +
    (i.direccion.startsWith('192.168.') ? 1 : 0)
  const buenas = interfaces.filter(
    (i) => i.familia === 'IPv4' && !i.interna && esPrivada(i.direccion) && !VIRTUAL.test(i.nombre),
  )
  return [...new Set(buenas.sort((x, y) => puntos(y) - puntos(x)).map((i) => i.direccion))]
}

/** La red de esta PC: escucha en todas sus direcciones y acepta solo las de la casa. */
export function redDeLaPc(): RedLocal {
  return {
    escucha: '0.0.0.0',
    async estado() {
      const interfaces: Interfaz[] = []
      for (const [nombre, lista] of Object.entries(networkInterfaces()))
        for (const i of lista ?? [])
          interfaces.push({ nombre, direccion: i.address, familia: String(i.family), interna: i.internal })
      const direcciones = direccionesDeLaCasa(interfaces)
      if (direcciones.length === 0) return { tipo: 'sin-red' }
      return { tipo: 'conectada', direcciones, nombre: hostname() }
    },
  }
}

/** Para las pruebas (`IRIDIUM_RED`): conectada como `PC-PRUEBA` en 127.0.0.1, o sin red. */
export function redFalsa(como: string): RedLocal {
  return {
    escucha: '127.0.0.1',
    async estado() {
      if (como === 'no') return { tipo: 'sin-red' }
      return { tipo: 'conectada', direcciones: ['127.0.0.1'], nombre: 'PC-PRUEBA' }
    },
  }
}
