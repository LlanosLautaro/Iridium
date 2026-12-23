// La escucha de lo que cambia en la PC (`/api/eventos`), sin nada del celular para poder probarla (Q-470). La PC
// manda un latido cada 25 s (`LATIDO_MS` en `servidor.ts`); si pasa `esperaMs` sin que llegue nada, la conexión quedó
// muerta sin avisar (cambió la Wi-Fi, el celular durmió) y se abre otra. Cada vez que se vuelve a conectar, avisa con
// `alConectado`: lo que cambió mientras no escuchaba se perdió, y la app tiene que pedir todo de nuevo. Sin importar
// nada de la PC (el evento es genérico): así la prueban las pruebas de Iridium sin la configuración de la app.

/** Sin nada de la PC en este tiempo (dos latidos y un margen), la conexión se da por muerta. */
export const ESPERA_EVENTOS_MS = 60_000
/** Lo que espera para volver a conectar después de un corte. */
export const REINTENTO_EVENTOS_MS = 10_000

export interface OpcionesEscucha<E> {
  /** Abre la conexión; null si todavía no se puede (se reintenta). Un 401 corta la escucha con `alQuitado`. */
  abrir: (corte: AbortSignal) => Promise<Response | null>
  alCambio: (e: E) => void
  /** Se volvió a conectar después de un corte (no la primera vez): hay que pedir todo de nuevo. */
  alConectado: () => void
  alQuitado: () => void
  /**
   * Se cortó una conexión que estaba abierta (la PC se fue, se cerró o quedó muda): la app se fija si la PC sigue
   * ahí, para decir «Tu PC no responde» aunque estés quieto en una pantalla que no le pide nada (AN-I7).
   */
  alCaido?: () => void
  esperaMs?: number
  reintentoMs?: number
}

/** Escucha hasta que se llame a lo que devuelve. */
export function escucharFlujo<E>(o: OpcionesEscucha<E>): () => void {
  const espera = o.esperaMs ?? ESPERA_EVENTOS_MS
  const reintento = o.reintentoMs ?? REINTENTO_EVENTOS_MS
  let vivo = true
  let corte: AbortController | null = null
  /** Al abrir ya se pide todo: solo si el primer intento conecta no hace falta pedirlo de nuevo. */
  let intentos = 0
  let dormir: (() => void) | null = null

  const una = async () => {
    let abierta = false
    const c = new AbortController()
    corte = c
    let reloj: ReturnType<typeof setTimeout> | undefined
    const vigilar = () => {
      clearTimeout(reloj)
      reloj = setTimeout(() => c.abort(), espera)
    }
    intentos += 1
    try {
      vigilar()
      const r = await o.abrir(c.signal)
      if (!r) return
      if (r.status === 401) {
        vivo = false
        o.alQuitado()
        return
      }
      const lector = r.body?.getReader()
      if (!r.ok || !lector) return
      c.signal.addEventListener('abort', () => void lector.cancel().catch(() => {}))
      vigilar()
      abierta = true
      if (intentos > 1) o.alConectado()
      const texto = new TextDecoder()
      let resto = ''
      for (;;) {
        const { value, done } = await lector.read()
        if (done || c.signal.aborted) return
        vigilar()
        resto += texto.decode(value, { stream: true })
        const partes = resto.split('\n\n')
        resto = partes.pop() ?? ''
        for (const p of partes) {
          const datos = /^data: (.*)$/m.exec(p)?.[1]
          if (/^event: cambio$/m.test(p) && datos) {
            try {
              o.alCambio(JSON.parse(datos) as E)
            } catch {
              // Un evento roto no corta la escucha.
            }
          }
        }
      }
    } finally {
      clearTimeout(reloj)
      if (abierta && vivo) o.alCaido?.()
    }
  }

  void (async () => {
    while (vivo) {
      await una().catch(() => {})
      if (!vivo) return
      await new Promise<void>((listo) => {
        dormir = listo
        setTimeout(listo, reintento)
      })
      dormir = null
    }
  })()

  return () => {
    vivo = false
    corte?.abort()
    dormir?.()
  }
}

/**
 * Una tarea que no se pisa consigo misma: si la piden mientras corre, corre una vez más al terminar (con lo último
 * pedido), en vez de dos a la vez. Así una respuesta vieja de la PC no tapa a una nueva.
 */
export function unaALaVez<A>(tarea: (a: A) => Promise<void>): (a: A) => Promise<void> {
  let corriendo: Promise<void> | null = null
  let pendiente: { a: A } | null = null
  const correr = async (a: A): Promise<void> => {
    try {
      await tarea(a)
    } finally {
      const otra = pendiente
      pendiente = null
      corriendo = otra ? correr(otra.a) : null
    }
  }
  return (a: A) => {
    if (corriendo) {
      pendiente = { a }
      return corriendo
    }
    corriendo = correr(a)
    return corriendo
  }
}
