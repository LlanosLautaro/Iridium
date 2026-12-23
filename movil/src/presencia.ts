// Cuándo creer que la PC no responde (T-324). Un pedido que falla no siempre lo dice: si mientras tanto la PC contestó
// otro, el que falló es de antes (la PC recién abierta); y si la app quedó atrás (la cámara, otra app), Android frena la
// red y el pedido vence solo. En esos casos se prueba de nuevo antes de decir «Tu PC no responde»; si no, se dice
// enseguida. Repetir un envío no lo hace dos veces: la PC reconoce su identificador. Sin importar nada de la app: así
// se prueba solo.

/** Si la app está a la vista. */
export interface Pantalla {
  atras: () => boolean
  /** Cuántas veces quedó atrás hasta ahora. */
  idas: () => number
  /** Espera a que vuelva a estar a la vista. */
  alVolver: () => Promise<void>
}

/** Cuántas veces se prueba un pedido, contando la primera. */
const PRUEBAS = 3

let contestadas = 0
/** La PC contestó algo, aunque sea que no. */
export function contesto(): void {
  contestadas += 1
}

let idas = 0
if (typeof document !== 'undefined')
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') idas += 1
  })

const pantallaDeLaApp: Pantalla = {
  atras: () => typeof document !== 'undefined' && document.visibilityState === 'hidden',
  idas: () => idas,
  alVolver: () =>
    new Promise((listo) => {
      const mirar = () => {
        if (document.visibilityState === 'hidden') return
        document.removeEventListener('visibilitychange', mirar)
        listo()
      }
      document.addEventListener('visibilitychange', mirar)
    }),
}

/** Lo que dio `recorrer`, o null si de verdad la PC no contesta. */
export async function insistir<T>(
  recorrer: () => Promise<T | null>,
  pantalla: Pantalla = pantallaDeLaApp,
): Promise<T | null> {
  for (let prueba = 1; ; prueba++) {
    const antes = { contestadas, idas: pantalla.idas(), atras: pantalla.atras() }
    const r = await recorrer()
    if (r !== null || prueba === PRUEBAS) return r
    if (pantalla.atras()) await pantalla.alVolver()
    if (!antes.atras && antes.idas === pantalla.idas() && antes.contestadas === contestadas) return null
  }
}
