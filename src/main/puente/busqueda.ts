// Encontrar la PC en la red de la casa (frente Android, T-209; `modulos/android/diseno-tecnico.md` › Encontrar la PC
// sola). Como LocalSend: la app pregunta por UDP a toda la red (multicast y difusión) y la PC le contesta solo a quien
// preguntó, con su puerto y la prueba de que es la PC de ese celular. Así, si el router le dio otra dirección a la PC,
// la app la vuelve a encontrar sin escribir nada. Escucha en el mismo número de puerto que el servidor, mientras el
// servidor esté abierto.
import { createSocket, type Socket } from 'node:dgram'
import { BuscarPc, GRUPO_BUSCAR, type PcEncontrada } from '../../compartido/celular'
import { vieneDeLaCasa } from '../infra/red-local'

/** Una pregunta es chica: lo que pase de esto no se lee. */
const MAXIMO_PREGUNTA = 512
/** Cuántas preguntas contesta por segundo, entre todas (el resto se ignora): nadie la usa para inundar la red. */
const MAXIMO_POR_SEGUNDO = 20
/** Cada cuánto mira si la PC tiene una dirección nueva en la casa. */
const REPASO_MS = 30_000

/** Quien sabe qué contestar (`puente/celular.ts`): null, no contesta (no hay servidor abierto, por ejemplo). */
export type ContestarBusqueda = (reto: string) => Promise<PcEncontrada | null>

export interface Busqueda {
  cerrar(): Promise<void>
}

/** Si lo que llegó es una pregunta válida, su reto; si no, null. */
export function leerPregunta(datos: Buffer): string | null {
  if (datos.length > MAXIMO_PREGUNTA) return null
  try {
    const p = BuscarPc.safeParse(JSON.parse(datos.toString('utf8')))
    return p.success ? p.data.reto : null
  } catch {
    return null
  }
}

/**
 * Abre la escucha.
 * @param puerto el del servidor del celular.
 * @param escucha `0.0.0.0` (la red de la casa, con el grupo de multicast en cada dirección) o `127.0.0.1` (las pruebas).
 * @param direcciones las de la PC en la casa, para sumarse al grupo en cada una.
 */
export async function escucharBusquedas(o: {
  puerto: number
  escucha: string
  direcciones: () => Promise<string[]>
  contestar: ContestarBusqueda
  registrar: (texto: string) => void
  reloj?: () => number
}): Promise<Busqueda> {
  const reloj = o.reloj ?? Date.now
  const socket: Socket = createSocket({ type: 'udp4', reuseAddr: false })
  let segundo = 0
  let contestadas = 0

  socket.on('message', (datos, quien) => {
    if (!vieneDeLaCasa(quien.address)) return
    const reto = leerPregunta(datos)
    if (!reto) return
    const ahora = Math.floor(reloj() / 1000)
    if (ahora !== segundo) {
      segundo = ahora
      contestadas = 0
    }
    if (++contestadas > MAXIMO_POR_SEGUNDO) return
    void o
      .contestar(reto)
      .then((r) => {
        if (r) socket.send(JSON.stringify(r), quien.port, quien.address)
      })
      .catch((e: unknown) =>
        o.registrar(
          `Celular: no se pudo contestar una búsqueda: ${e instanceof Error ? e.message : String(e)}`,
        ),
      )
  })
  // Un error del socket (la red cambió) no tira Iridium: queda en el registro.
  socket.on('error', (e) => o.registrar(`Celular: la búsqueda en la red falló: ${e.message}`))

  await new Promise<void>((listo, fallo) => {
    socket.once('error', fallo)
    socket.bind(o.puerto, o.escucha, () => {
      socket.off('error', fallo)
      listo()
    })
  })

  // La difusión (255.255.255.255) llega sola; el multicast, en cada dirección de la casa. Si la PC cambia de
  // dirección con Iridium abierto (justo lo que se busca resolver), se suma también en la nueva.
  const sumadas = new Set<string>()
  const sumarse = async () => {
    for (const d of await o.direcciones().catch(() => [])) {
      if (sumadas.has(d)) continue
      try {
        socket.addMembership(GRUPO_BUSCAR, d)
        sumadas.add(d)
      } catch (e) {
        o.registrar(
          `Celular: no se pudo escuchar la búsqueda en ${d}: ${e instanceof Error ? e.message : String(e)}`,
        )
        sumadas.add(d)
      }
    }
  }
  let repaso: ReturnType<typeof setInterval> | null = null
  if (o.escucha === '0.0.0.0') {
    await sumarse()
    repaso = setInterval(() => void sumarse(), REPASO_MS)
    repaso.unref?.()
  }

  return {
    cerrar: () =>
      new Promise((listo) => {
        if (repaso) clearInterval(repaso)
        try {
          socket.close(() => listo())
        } catch {
          listo()
        }
      }),
  }
}
