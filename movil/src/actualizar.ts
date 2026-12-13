// La app se pone al día desde la PC (frente Android, AN-I4; `diseno-tecnico.md` › La app se pone al día). La PC dice qué
// versión tiene (`GET /api/app`); si es más nueva que la instalada, la app la ofrece, la baja por la Wi-Fi de la casa
// (`GET /api/app/apk`, con la clave), compara su tamaño y su huella y abre el instalador de Android, el de cualquier
// APK. En el celular lo hace el complemento nativo `Actualizar` (`ActualizarPlugin.java`); en un navegador (las
// pruebas), lo mismo con `fetch`, salvo instalar, que solo queda anotado.

import { type PluginListenerHandle, registerPlugin, WebPlugin } from '@capacitor/core'
import type { AppCelular } from '@iridium/src/compartido/celular'
import { certificadoDe, direccionesDe, type Vinculo } from './cliente'
import { codigoDeVersion } from './version-app'

export { hayNueva } from './version-app'

export type ResultadoInstalar = 'abierto' | 'permiso' | 'sin-archivo'
/** Por qué no se pudo bajar: la PC no respondió o se cortó, llegó distinto de lo dicho, o el celular ya no está emparejado. */
export type FalloBajar = 'sin-pc' | 'distinto' | 'no-emparejado' | 'otro'
/** El fallo y lo que dijo el complemento, que el cartel muestra chico para poder contarlo (Q-440). */
export interface Fallo {
  motivo: FalloBajar
  detalle?: string
}

interface ActualizarNativo {
  version(): Promise<{ codigo: number; version: string }>
  /** `archivo`: con qué nombre se guarda (una app de un proyecto, T-236); sin él, la versión nueva de Iridium. */
  descargar(o: {
    url: string
    clave: string
    sha256: string
    bytes: number
    certificado: string
    archivo?: string
  }): Promise<void>
  instalar(o?: { archivo?: string }): Promise<{ tipo: ResultadoInstalar }>
  limpiar(o?: { archivo?: string }): Promise<void>
  /** La versión instalada de otra app por su id de Android (T-236); null si no está. */
  instalada(o: { paquete: string }): Promise<{ codigo: number | null; version: string | null }>
  /** Abre otra app instalada (T-236); false si no está. */
  abrir(o: { paquete: string }): Promise<{ abierta: boolean }>
  addListener(
    evento: 'progreso',
    fn: (p: { bajado: number; total: number }) => void,
  ): Promise<PluginListenerHandle>
}

/** En un navegador: la versión de `package.json` (o la que pone la prueba) y la descarga con `fetch`. */
class ActualizarWeb extends WebPlugin {
  /** Lo bajado, por archivo (`''`, la versión nueva de Iridium). */
  private bajados = new Map<string, Blob>()

  /** Las apps «instaladas» en las pruebas: `iridium-prueba-instaladas`, `{ paquete: versión }`. */
  private instaladas(): Record<string, string> {
    try {
      return JSON.parse(localStorage.getItem('iridium-prueba-instaladas') ?? '{}') as Record<string, string>
    } catch {
      return {}
    }
  }

  async version() {
    const prueba = localStorage.getItem('iridium-prueba-version')
    const version = prueba ?? __VERSION_APP__
    return { codigo: codigoDeVersion(version), version }
  }

  async descargar(o: { url: string; clave: string; sha256: string; bytes: number; archivo?: string }) {
    let r: Response
    try {
      r = await fetch(o.url, { headers: { Authorization: `Bearer ${o.clave}` }, cache: 'no-store' })
    } catch {
      throw Object.assign(new Error('Se cortó la descarga'), { code: 'sin-pc' })
    }
    if (r.status === 401) throw Object.assign(new Error('No emparejado'), { code: 'no-emparejado' })
    if (!r.ok || !r.body) throw Object.assign(new Error(`La PC contestó ${r.status}`), { code: 'pc' })
    const lector = r.body.getReader()
    const partes: Uint8Array[] = []
    let bajado = 0
    for (;;) {
      const { value, done } = await lector.read()
      if (done) break
      partes.push(value)
      bajado += value.length
      this.notifyListeners('progreso', { bajado, total: o.bytes })
    }
    const todo = new Uint8Array(bajado)
    let i = 0
    for (const p of partes) {
      todo.set(p, i)
      i += p.length
    }
    const huella = [...new Uint8Array(await crypto.subtle.digest('SHA-256', todo))]
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
    if (bajado !== o.bytes || huella !== o.sha256)
      throw Object.assign(new Error('Llegó distinto'), { code: 'distinto' })
    this.bajados.set(o.archivo ?? '', new Blob([todo]))
  }

  async instalar(o?: { archivo?: string }): Promise<{ tipo: ResultadoInstalar }> {
    const bajado = this.bajados.get(o?.archivo ?? '')
    if (!bajado) return { tipo: 'sin-archivo' }
    // Lo que en el celular sería el instalador de Android: las pruebas lo leen acá.
    const w = window as unknown as { iridiumInstalado?: number; iridiumInstalados?: string[] }
    if (o?.archivo) w.iridiumInstalados = [...(w.iridiumInstalados ?? []), o.archivo]
    else w.iridiumInstalado = bajado.size
    return { tipo: 'abierto' }
  }

  async limpiar(o?: { archivo?: string }) {
    this.bajados.delete(o?.archivo ?? '')
  }

  async instalada(o: { paquete: string }) {
    const version = this.instaladas()[o.paquete] ?? null
    return { version, codigo: version ? codigoDeVersion(version) : null }
  }

  async abrir(o: { paquete: string }) {
    const abierta = o.paquete in this.instaladas()
    if (abierta) (window as unknown as { iridiumAbierta?: string }).iridiumAbierta = o.paquete
    return { abierta }
  }
}

export const Actualizar = registerPlugin<ActualizarNativo>('Actualizar', {
  web: () => new ActualizarWeb() as unknown as ActualizarNativo,
})

/**
 * Baja la versión nueva de la PC; `alAvance` recibe de 0 a 100. Si falla, el motivo y su detalle. Con `de`, el APK de
 * un proyecto (Apps, T-236): de qué camino de la PC y con qué nombre se guarda.
 */
export async function bajar(
  v: Vinculo,
  app: AppCelular,
  alAvance: (porcentaje: number) => void,
  de?: { camino: string; archivo: string },
): Promise<Fallo | null> {
  const escucha = await Actualizar.addListener('progreso', (p) =>
    alAvance(Math.min(100, Math.floor((p.bajado / Math.max(1, p.total)) * 100))),
  )
  try {
    // Cifrado y solo de la PC de su certificado (T-208); sin la huella todavía, como sin la PC.
    const certificado = certificadoDe(v)
    if (!certificado) return { motivo: 'sin-pc', detalle: 'Falta la huella del certificado de la PC' }
    await Actualizar.descargar({
      url: `https://${direccionesDe(v)[0]}${de?.camino ?? '/api/app/apk'}`,
      clave: v.clave,
      certificado,
      sha256: app.sha256,
      bytes: app.bytes,
      ...(de ? { archivo: de.archivo } : {}),
    })
    return null
  } catch (e) {
    const { code: codigo, message } = e as { code?: string; message?: string }
    const motivo: FalloBajar =
      codigo === 'sin-pc' || codigo === 'distinto' || codigo === 'no-emparejado' ? codigo : 'otro'
    return { motivo, detalle: message ? `${message}${codigo ? ` (${codigo})` : ''}` : codigo }
  } finally {
    void escucha.remove()
  }
}
