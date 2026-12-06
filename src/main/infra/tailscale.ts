// Tailscale (frente Android, D-255): ver si está y conectado, el nombre de la PC en tu red y la cuenta, y publicar el
// servidor del celular solo dentro de tu red (`tailscale serve`, nunca `funnel`). Iridium no instala Tailscale: es un
// paso del usuario (Q-413). Con `IRIDIUM_TAILSCALE` (`falso`, `no`, `desconectado`) las pruebas no tocan el de verdad.
import { execFile } from 'node:child_process'
import { access } from 'node:fs/promises'
import { join } from 'node:path'

export type EstadoTailscale =
  | { tipo: 'sin-instalar' }
  | { tipo: 'desconectado' }
  /** `nombre`: el de la PC en tu red, sin el punto final (`pc.tu-red.ts.net`); `cuenta`: la de Tailscale. */
  | { tipo: 'conectado'; nombre: string; cuenta: string }

/** Corre `tailscale` con esos argumentos: la salida, o un error con `code === 'ENOENT'` si no está. */
export type CorrerTailscale = (args: string[]) => Promise<string>

export interface Tailscale {
  estado(): Promise<EstadoTailscale>
  /** Si ya publica ese puerto en tu red. */
  publicado(puerto: number): Promise<boolean>
  /** Publica `http://127.0.0.1:<puerto>` en `https://<pc>/`, solo en tu red, y queda aunque Iridium se cierre. */
  publicar(puerto: number): Promise<void>
  /** Deja de publicarlo. */
  dejarDePublicar(): Promise<void>
}

/** Lo que dice `tailscale status --json`. */
export function leerEstado(json: string): EstadoTailscale {
  let datos: {
    BackendState?: unknown
    Self?: { DNSName?: unknown; UserID?: unknown }
    User?: Record<string, { LoginName?: unknown }>
  }
  try {
    datos = JSON.parse(json)
  } catch {
    return { tipo: 'desconectado' }
  }
  if (datos.BackendState !== 'Running') return { tipo: 'desconectado' }
  const nombre = typeof datos.Self?.DNSName === 'string' ? datos.Self.DNSName.replace(/\.$/, '') : ''
  const usuario = datos.User?.[String(datos.Self?.UserID)]
  const cuenta = typeof usuario?.LoginName === 'string' ? usuario.LoginName : ''
  if (!nombre || !cuenta) return { tipo: 'desconectado' }
  return { tipo: 'conectado', nombre, cuenta }
}

/** Si la salida de `tailscale serve status --json` lleva a ese puerto de la PC. */
export function publicaPuerto(json: string, puerto: number): boolean {
  return new RegExp(`(127\\.0\\.0\\.1|localhost):${puerto}(?!\\d)`).test(json)
}

const noEsta = (e: unknown) => (e as NodeJS.ErrnoException | null)?.code === 'ENOENT'

export function crearTailscale(correr: CorrerTailscale): Tailscale {
  return {
    async estado() {
      try {
        return leerEstado(await correr(['status', '--json']))
      } catch (e) {
        if (noEsta(e)) return { tipo: 'sin-instalar' }
        // Instalado pero sin el servicio, o sin sesión: `status` sale con error.
        return { tipo: 'desconectado' }
      }
    },
    async publicado(puerto) {
      try {
        return publicaPuerto(await correr(['serve', 'status', '--json']), puerto)
      } catch {
        return false
      }
    },
    async publicar(puerto) {
      await correr(['serve', '--bg', '--https=443', `http://127.0.0.1:${puerto}`])
    },
    async dejarDePublicar() {
      await correr(['serve', '--https=443', 'off'])
    },
  }
}

/** Dónde lo deja el instalador de Windows; si no, el del PATH. */
async function ejecutable(): Promise<string> {
  const instalado = join(process.env.ProgramFiles ?? 'C:\\Program Files', 'Tailscale', 'tailscale.exe')
  try {
    await access(instalado)
    return instalado
  } catch {
    return 'tailscale'
  }
}

/** El Tailscale de esta PC, sin ventanas a la vista y con 15 s como mucho por comando. */
export function tailscaleDeLaPc(): Tailscale {
  return crearTailscale(async (args) => {
    const programa = await ejecutable()
    return new Promise((listo, fallo) => {
      execFile(
        programa,
        args,
        { windowsHide: true, timeout: 15_000, encoding: 'utf8' },
        (error, salida, errores) => {
          if (error) {
            const e = error as NodeJS.ErrnoException
            if (e.code !== 'ENOENT' && errores) e.message = `${e.message}: ${errores.trim()}`
            fallo(e)
          } else listo(salida)
        },
      )
    })
  })
}

/** Para las pruebas (`IRIDIUM_TAILSCALE`): conectado como `pc-prueba.red-prueba.ts.net`, sin instalar o desconectado. */
export function tailscaleFalso(como: string): Tailscale {
  let publicado: number | null = null
  return {
    async estado() {
      if (como === 'no') return { tipo: 'sin-instalar' }
      if (como === 'desconectado') return { tipo: 'desconectado' }
      return { tipo: 'conectado', nombre: 'pc-prueba.red-prueba.ts.net', cuenta: 'prueba@ejemplo.com' }
    },
    async publicado(puerto) {
      return publicado === puerto
    },
    async publicar(puerto) {
      publicado = puerto
    },
    async dejarDePublicar() {
      publicado = null
    },
  }
}
