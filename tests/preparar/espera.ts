// T-442: `vi.waitFor` y `expect.poll` se rinden al segundo si no se les dice otra cosa. Lo que esperan estas pruebas (un guardado, un
// pedido a git, un proceso que se cierra) tarda más con la PC cargada, y fallaban solas. Termina apenas se cumple, así
// que esperar más no las hace más lentas: solo tarda más en fallar la que tiene que fallar, y dentro de su tope.
// Para mirar un rato por si algo llega, y seguir si no, va `vi.waitUntil`, que respeta el tiempo que se le da.
import { expect, vi } from 'vitest'

const AL_MENOS_MS = 45_000
const deVitest = vi.waitFor

vi.waitFor = ((hacer, opciones) => {
  const o = typeof opciones === 'number' ? { timeout: opciones } : { ...opciones }
  return deVitest(hacer, { ...o, timeout: Math.max(o.timeout ?? 0, AL_MENOS_MS) })
}) as typeof vi.waitFor

const sondeo = expect.poll
expect.poll = ((mirar, o = {}) =>
  sondeo(mirar, { ...o, timeout: Math.max(o.timeout ?? 0, AL_MENOS_MS) })) as typeof expect.poll
