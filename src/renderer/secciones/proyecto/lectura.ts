// Una lectura de Iridium que muestran varias partes de la ventana a la vez (T-457): «Ahora» y las copias de un proyecto
// las miran la conversación, sus pestañas y Frentes. Comparten un pedido, un reloj y un solo aviso de que algo cambió.

interface Mirada {
  miran: Set<() => void>
  /** Hay un pedido sin contestar. */
  yendo: boolean
  /** Algo cambió mientras se leía: lo que llegue puede ser de antes, así que se lee una vez más. */
  otra: boolean
  soltar: (() => void) | null
}

export interface Lectura<T> {
  /** Lo último leído de un proyecto, también de uno que ya nadie mira: al volver se ve enseguida (R-232). */
  ultimo(ruta: string): T | undefined
  /** Lo mantiene al día hasta que se suelta lo que devuelve. `avisar`, con cada lectura nueva. */
  mirar(ruta: string, avisar: () => void): () => void
  /** Lo vuelve a leer, si alguien lo mira. */
  releer(ruta: string): void
}

/**
 * `cambia`: cómo se sabe que hay que releer; devuelve cómo dejar de escuchar. Se escucha una vez por proyecto, aunque
 * lo miren varios.
 */
export function lecturaCompartida<T>(
  leer: (ruta: string) => Promise<T>,
  cambia: (ruta: string, releer: () => void) => () => void,
): Lectura<T> {
  const leidos = new Map<string, T>()
  const miradas = new Map<string, Mirada>()
  const pedir = (ruta: string, m: Mirada): void => {
    if (m.yendo) {
      m.otra = true
      return
    }
    m.yendo = true
    m.otra = false
    void leer(ruta)
      .then((x) => {
        leidos.set(ruta, x)
        for (const avisar of [...m.miran]) avisar()
      })
      // Si no se pudo, queda lo último que se leyó.
      .catch(() => {})
      .finally(() => {
        m.yendo = false
        if (m.otra && m.miran.size > 0) pedir(ruta, m)
      })
  }
  return {
    ultimo: (ruta) => leidos.get(ruta),
    releer: (ruta) => {
      const m = miradas.get(ruta)
      if (m && m.miran.size > 0) pedir(ruta, m)
    },
    mirar: (ruta, avisar) => {
      const m: Mirada = miradas.get(ruta) ?? { miran: new Set(), yendo: false, otra: false, soltar: null }
      miradas.set(ruta, m)
      // Cada uno el suyo, aunque dos pasen la misma función.
      const suyo = () => avisar()
      m.miran.add(suyo)
      // El que llega cuando otro ya lo mira no pide nada: está al día.
      if (!m.soltar) {
        m.soltar = cambia(ruta, () => pedir(ruta, m))
        pedir(ruta, m)
      }
      return () => {
        m.miran.delete(suyo)
        if (m.miran.size > 0) return
        m.soltar?.()
        m.soltar = null
      }
    },
  }
}

/**
 * Lo que dicen las fichas sobre quién trabaja o espera: cambia cuando una IA empieza, termina o deja algo de fondo, y no
 * con cada renglón que escribe.
 */
export const quienesTrabajan = (
  fichas: readonly { ruta: string; estado: string; fondo?: readonly string[] }[],
): string => fichas.map((f) => `${f.ruta}|${f.estado}|${f.fondo?.length ?? 0}`).join('\n')
