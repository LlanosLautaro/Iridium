// Cifrar lo que viaja por la Wi-Fi (frente Android, T-208; `diseno-tecnico.md` › Cifrado). Como LocalSend: la PC tiene
// su propio certificado y la app lo reconoce por su huella. La huella viene en el QR; si se emparejó escribiendo el
// código (o la app viene de una versión de antes de 0.6), se toma la que presenta la PC la primera vez y desde ahí queda
// fija.
//
// En el celular lo hace el complemento nativo `Cifrado` (`CifradoPlugin.java`, y `ClienteWeb.java` corta cualquier otro
// certificado). En un navegador (las pruebas), `window.iridiumPruebaCertificado` dice la huella si la prueba lo puso; el
// navegador de la prueba acepta el certificado por su cuenta.
import { registerPlugin, WebPlugin } from '@capacitor/core'

interface CifradoNativo {
  confiar(o: { huellas: string[] }): Promise<void>
  huellaDe(o: { direccion: string; esperaMs: number }): Promise<{ huella: string | null }>
}

declare global {
  interface Window {
    /** Las pruebas: la huella del certificado de esa dirección. */
    iridiumPruebaCertificado?: (direccion: string) => Promise<string | null>
    /** Las pruebas: las huellas en las que la app dijo confiar, la última vez. */
    iridiumConfiables?: string[]
  }
}

class CifradoWeb extends WebPlugin {
  async confiar(o: { huellas: string[] }) {
    window.iridiumConfiables = o.huellas
  }
  async huellaDe(o: { direccion: string }) {
    const prueba = window.iridiumPruebaCertificado
    return { huella: prueba ? await prueba(o.direccion) : null }
  }
}

const Nativo = registerPlugin<CifradoNativo>('Cifrado', { web: () => new CifradoWeb() })

/** Lo que espera la primera conexión para ver el certificado. */
const ESPERA_MS = 5000

export const esHuella = (t: unknown): t is string => typeof t === 'string' && /^[0-9a-f]{64}$/.test(t)

/** La última lista que se le pasó al lado nativo: si es la misma, no se vuelve a pasar. */
let confiadas = ''

/** Desde ahora, la app habla solo con la PC de esta huella. */
export async function confiarEn(huella: string): Promise<void> {
  if (confiadas === huella) return
  await Nativo.confiar({ huellas: [huella] })
  confiadas = huella
}

/** La huella que presenta la PC en esa dirección (sin confiar todavía); null si no contesta cifrado. */
export async function huellaQuePresenta(direccion: string): Promise<string | null> {
  try {
    const { huella } = await Nativo.huellaDe({ direccion, esperaMs: ESPERA_MS })
    return esHuella(huella) ? huella : null
  } catch {
    return null
  }
}
