// Compartir con Iridium desde otra app del celular (frente Android, AN-I17, T-9; `ux.md` › Compartir desde otra app):
// Android abre la app con un texto, un enlace o fotos (`CompartirPlugin.java`) y Anotar se abre con eso puesto; nada se
// guarda hasta tocar Guardar la idea. En un navegador (las pruebas), `window.iridiumPruebaCompartir` hace de la otra app.
import { Capacitor, type PluginListenerHandle, registerPlugin, WebPlugin } from '@capacitor/core'
import type { Compartido, PreparadoParaAnotar } from './compartido'
import { preparar } from './compartido'

interface CompartirNativo {
  /** Copia una foto a la memoria temporal de la app; falla si no se puede leer o no es una foto. */
  leer(o: { clave: string }): Promise<{ ruta: string; mime: string }>
  soltar(o: { clave: string }): Promise<void>
  /** Un cartel de Android, que se ve también en la otra app. */
  avisar(o: { texto: string }): Promise<void>
  addListener(evento: 'recibido', f: (c: Partial<Compartido>) => void): Promise<PluginListenerHandle>
}

declare global {
  interface Window {
    /** Las pruebas: algo compartido desde otra app; las fotos, como `data:` (una que no se entiende, no se puede abrir). */
    iridiumPruebaCompartir?: (c: Partial<Compartido>) => void
    /** Las pruebas: lo último que dijo el cartel. */
    iridiumPruebaCartel?: string
  }
}

class CompartirWeb extends WebPlugin {
  constructor() {
    super()
    window.iridiumPruebaCompartir = (c) => this.notifyListeners('recibido', c, true)
  }
  async leer({ clave }: { clave: string }) {
    return { ruta: clave, mime: /^data:([^;,]+)/.exec(clave)?.[1] ?? '' }
  }
  async soltar() {}
  async avisar({ texto }: { texto: string }) {
    window.iridiumPruebaCartel = texto
  }
}

export const Compartir = registerPlugin<CompartirNativo>('Compartir', { web: () => new CompartirWeb() })

/** Una foto compartida, para achicarla como las de la galería; null si no se pudo leer. */
async function leerFoto(clave: string): Promise<Blob | null> {
  try {
    const { ruta, mime } = await Compartir.leer({ clave })
    const r = await fetch(Capacitor.convertFileSrc(ruta))
    return r.ok ? new Blob([await r.arrayBuffer()], { type: mime }) : null
  } catch {
    return null
  } finally {
    void Compartir.soltar({ clave }).catch(() => {})
  }
}

/** Lo compartido, listo para Anotar: las fotos se leen recién al abrirlo. */
export interface ParaAnotar extends PreparadoParaAnotar {
  fotos: (() => Promise<Blob | null>)[]
}

export function paraAnotar(c: Partial<Compartido>): ParaAnotar {
  return { ...preparar(c), fotos: (c.fotos ?? []).map((clave) => () => leerFoto(clave)) }
}
