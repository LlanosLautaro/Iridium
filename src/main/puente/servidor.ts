// El servidor del celular (frente Android, D-255 y D-297; `modulos/android/diseno-tecnico.md` › Qué expone). HTTP en
// la red de la casa, como LocalSend: cada pedido tiene que venir de una dirección privada (tu Wi-Fi o tu cable) y, salvo
// emparejar, con la clave del celular. Valida la forma y el
// tamaño de lo que llega (Zod), no lee archivos por su ruta ni ejecuta nada: le pasa lo pedido a quien lo atiende.
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'
import type { AddressInfo } from 'node:net'
import {
  type EventoCelular,
  type MotivoEmparejar,
  PedidoEmparejar,
  type ProyectoAbierto,
  type ProyectosCelular,
  type RespuestaEmparejar,
  type Yo,
} from '../../compartido/celular'
import { claveDeCabecera, Freno, origenPermitido } from '../core/celular'
import { vieneDeLaCasa } from '../infra/red-local'

/** Por ahora solo llega el pedido de emparejar: unos cientos de letras. Las fotos (AN-I2) tendrán su propio tope. */
const MAXIMO_CUERPO = 16_000
/** Cada cuánto se le manda algo a la conexión de eventos para que no la corte nadie en el camino. */
const LATIDO_MS = 25_000

/** Quien atiende lo que pide el celular (`puente/celular.ts`). */
export interface AtiendeCelular {
  /** Si la clave es la del celular emparejado (y lo anota como visto). */
  autorizado(clave: string): Promise<boolean>
  emparejar(
    p: PedidoEmparejar,
  ): Promise<{ tipo: 'ok'; respuesta: RespuestaEmparejar } | { tipo: 'no'; motivo: MotivoEmparejar }>
  yo(): Promise<Yo>
  proyectos(): Promise<ProyectosCelular>
  /** Un proyecto por su identificador; null si no está. */
  proyecto(id: string): Promise<ProyectoAbierto | null>
  /** El registro del día: emparejar, quitar y los rechazos con su motivo; nunca lo que se escribe. */
  registrar(texto: string): void
}

export interface ServidorCelular {
  puerto: number
  /** Le avisa a la app abierta que algo cambió. */
  avisar(evento: EventoCelular): void
  /** Corta las conexiones de eventos abiertas (al quitar el celular). */
  cortarEventos(): void
  cerrar(): Promise<void>
}

class Rechazo extends Error {
  constructor(
    readonly codigo: number,
    readonly motivo: string,
    readonly cuerpo?: unknown,
  ) {
    super(motivo)
  }
}

function leerCuerpo(pedido: IncomingMessage): Promise<string> {
  return new Promise((listo, fallo) => {
    let cuerpo = ''
    let largo = 0
    pedido.setEncoding('utf8')
    pedido.on('data', (parte: string) => {
      if (largo > MAXIMO_CUERPO) return
      largo += Buffer.byteLength(parte)
      if (largo > MAXIMO_CUERPO) {
        // Se contesta y se cierra la conexión; lo que siga llegando se descarta.
        fallo(new Rechazo(413, 'pedido demasiado grande'))
        return
      }
      cuerpo += parte
    })
    pedido.on('end', () => listo(cuerpo))
    pedido.on('error', () => fallo(new Rechazo(400, 'pedido cortado')))
  })
}

function cabecerasDeOrigen(origen: string | undefined): Record<string, string> {
  if (!origen) return {}
  return {
    'Access-Control-Allow-Origin': origen,
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST',
    'Access-Control-Max-Age': '600',
    Vary: 'Origin',
  }
}

function contestar(r: ServerResponse, codigo: number, cuerpo: unknown, origen: string | undefined): void {
  r.writeHead(codigo, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...(codigo === 413 ? { Connection: 'close' } : {}),
    ...cabecerasDeOrigen(origen),
  }).end(JSON.stringify(cuerpo ?? {}))
}

/**
 * Abre el servidor.
 * @param puerto el de costumbre es `PUERTO_CELULAR`; 0, uno libre (las pruebas).
 * @param escucha `0.0.0.0` (toda la red de la casa) o `127.0.0.1` (las pruebas).
 * @param reloj para frenar los rechazos (las pruebas lo adelantan).
 */
export async function servirCelular(
  atiende: AtiendeCelular,
  puerto: number,
  escucha: string,
  reloj: () => number = Date.now,
): Promise<ServidorCelular> {
  const freno = new Freno(reloj)
  const eventos = new Set<ServerResponse>()

  const rechazar = (motivo: string, ruta: string) => {
    freno.sumar()
    atiende.registrar(`Celular: rechazado ${ruta} (${motivo})`)
  }

  const atender = async (pedido: IncomingMessage, r: ServerResponse): Promise<void> => {
    const ruta = (pedido.url ?? '').split('?')[0] ?? ''
    const metodo = pedido.method ?? 'GET'
    const origen = typeof pedido.headers.origin === 'string' ? pedido.headers.origin : undefined
    if (!origenPermitido(origen)) throw new Rechazo(403, `origen ${origen}`)
    // La app desde su página pregunta antes si puede mandar la clave: se le dice que sí solo a sus orígenes.
    if (metodo === 'OPTIONS') {
      r.writeHead(204, cabecerasDeOrigen(origen)).end()
      return
    }
    if (!ruta.startsWith('/api/')) throw new Rechazo(404, 'no existe')
    if (freno.frenado()) throw new Rechazo(429, 'demasiados rechazos')
    if (!vieneDeLaCasa(pedido.socket.remoteAddress))
      throw new Rechazo(403, `no viene de la red de la casa (${pedido.socket.remoteAddress})`)

    if (ruta === '/api/emparejar') {
      if (metodo !== 'POST') throw new Rechazo(405, 'método')
      let datos: unknown
      try {
        datos = JSON.parse(await leerCuerpo(pedido))
      } catch (e) {
        if (e instanceof Rechazo) throw e
        throw new Rechazo(400, 'no es JSON')
      }
      const p = PedidoEmparejar.safeParse(datos)
      if (!p.success) throw new Rechazo(400, 'forma del pedido')
      const hecho = await atiende.emparejar(p.data)
      if (hecho.tipo === 'no') {
        const codigo = hecho.motivo === 'ya-hay-celular' ? 409 : hecho.motivo === 'vencido' ? 410 : 400
        throw new Rechazo(codigo, `emparejar: ${hecho.motivo}`, { motivo: hecho.motivo })
      }
      contestar(r, 200, hecho.respuesta, origen)
      return
    }

    const clave = claveDeCabecera(pedido.headers.authorization)
    if (!clave || !(await atiende.autorizado(clave)))
      throw new Rechazo(401, clave ? 'clave que no vale' : 'sin clave', { motivo: 'no-emparejado' })
    if (metodo !== 'GET') throw new Rechazo(405, 'método')

    if (ruta === '/api/yo') return contestar(r, 200, await atiende.yo(), origen)
    if (ruta === '/api/proyectos') return contestar(r, 200, await atiende.proyectos(), origen)
    const id = /^\/api\/proyectos\/([0-9a-f]{16})$/.exec(ruta)?.[1]
    if (id) {
      const p = await atiende.proyecto(id)
      if (!p) throw new Rechazo(404, 'no existe')
      return contestar(r, 200, p, origen)
    }
    if (ruta === '/api/eventos') {
      r.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-store',
        Connection: 'keep-alive',
        ...cabecerasDeOrigen(origen),
      })
      r.write(': hola\n\n')
      eventos.add(r)
      const latido = setInterval(() => r.write(': latido\n\n'), LATIDO_MS)
      r.on('close', () => {
        clearInterval(latido)
        eventos.delete(r)
      })
      return
    }
    throw new Rechazo(404, 'no existe')
  }

  const servidor: Server = createServer((pedido, r) => {
    const origen = typeof pedido.headers.origin === 'string' ? pedido.headers.origin : undefined
    const permitido = origenPermitido(origen) ? origen : undefined
    atender(pedido, r).catch((e: unknown) => {
      if (r.headersSent) {
        r.destroy()
        return
      }
      if (e instanceof Rechazo) {
        // Lo que no existe no suma al freno (la app vieja que pide algo nuevo); lo demás, sí.
        if (e.codigo !== 404 && e.codigo !== 429) rechazar(e.motivo, (pedido.url ?? '').split('?')[0] ?? '')
        contestar(r, e.codigo, e.cuerpo ?? { motivo: e.motivo }, permitido)
        return
      }
      atiende.registrar(`Celular: falló un pedido: ${e instanceof Error ? e.message : String(e)}`)
      contestar(r, 500, { motivo: 'error' }, permitido)
    })
  })
  // Un pedido que no termina de llegar no ocupa el servidor para siempre.
  servidor.requestTimeout = 30_000
  servidor.headersTimeout = 15_000

  await new Promise<void>((listo, fallo) => {
    servidor.once('error', fallo)
    servidor.listen(puerto, escucha, () => {
      servidor.off('error', fallo)
      listo()
    })
  })

  const cortarEventos = () => {
    for (const r of eventos) r.end()
    eventos.clear()
  }

  return {
    puerto: (servidor.address() as AddressInfo).port,
    avisar(evento) {
      const linea = `event: cambio\ndata: ${JSON.stringify(evento)}\n\n`
      for (const r of eventos) r.write(linea)
    },
    cortarEventos,
    cerrar: () =>
      new Promise((listo) => {
        cortarEventos()
        servidor.close(() => listo())
        servidor.closeAllConnections()
      }),
  }
}
