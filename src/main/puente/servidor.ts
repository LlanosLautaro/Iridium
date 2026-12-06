// El servidor del celular (frente Android, D-255 y D-297; `modulos/android/diseno-tecnico.md` › Qué expone). HTTP en
// la red de la casa, como LocalSend: cada pedido tiene que venir de una dirección privada (tu Wi-Fi o tu cable) y, salvo
// emparejar, con la clave del celular. Valida la forma y el
// tamaño de lo que llega (Zod), no lee archivos por su ruta ni ejecuta nada: le pasa lo pedido a quien lo atiende.
import { createReadStream } from 'node:fs'
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'
import type { AddressInfo } from 'node:net'
import {
  type BandejaCelular,
  type EventoCelular,
  type IdeasCelular,
  MAXIMO_FOTO_BYTES,
  MAXIMO_FOTOS,
  type MotivoEmparejar,
  PedidoEmparejar,
  PedidoIdea,
  PedidoRespuesta,
  type PreguntaEntera,
  type ProyectoAbierto,
  type ProyectosCelular,
  type RespuestaEmparejar,
  type ResultadoIdeaCelular,
  type ResultadoRespuesta,
  type Yo,
} from '../../compartido/celular'
import { claveDeCabecera, Freno, origenPermitido } from '../core/celular'
import type { ApkEnLaPc } from '../infra/app-celular'
import { vieneDeLaCasa } from '../infra/red-local'

/** Emparejar y contestar: unos miles de letras como mucho. */
const MAXIMO_CUERPO = 160_000
/** Una idea con sus fotos en base64 (un tercio más que los bytes) y lo escrito. */
const MAXIMO_IDEA = Math.ceil((MAXIMO_FOTOS * MAXIMO_FOTO_BYTES * 4) / 3) + 100_000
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
  /** Las preguntas de todos los proyectos (AN-I2). */
  bandeja(): Promise<BandejaCelular>
  /** Una pregunta de un proyecto; null si el proyecto o la pregunta no están. */
  pregunta(id: string, codigo: string): Promise<PreguntaEntera | null>
  /** Contestar una pregunta como desde la Bandeja de la PC; null si el proyecto no está. */
  responder(id: string, codigo: string, p: PedidoRespuesta): Promise<ResultadoRespuesta | null>
  /** Las ideas de un proyecto (o las sueltas, `sueltas`); null si el proyecto no está. */
  ideas(id: string): Promise<IdeasCelular | null>
  /** Anotar una idea con sus fotos. */
  anotar(p: PedidoIdea): Promise<ResultadoIdeaCelular>
  /** La versión de la app del celular que tiene la PC para darle (AN-I4); null si no hay un APK armado. */
  app(): Promise<ApkEnLaPc | null>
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

function leerCuerpo(pedido: IncomingMessage, maximo = MAXIMO_CUERPO): Promise<string> {
  return new Promise((listo, fallo) => {
    const partes: string[] = []
    let largo = 0
    pedido.setEncoding('utf8')
    pedido.on('data', (parte: string) => {
      if (largo > maximo) return
      largo += Buffer.byteLength(parte)
      if (largo > maximo) {
        // Se contesta y se cierra la conexión; lo que siga llegando se descarta.
        fallo(new Rechazo(413, 'pedido demasiado grande'))
        return
      }
      partes.push(parte)
    })
    pedido.on('end', () => listo(partes.join('')))
    pedido.on('error', () => fallo(new Rechazo(400, 'pedido cortado')))
  })
}

/** El cuerpo como JSON con la forma del esquema; si no, un rechazo (suma al freno). */
async function leerJson<T>(
  pedido: IncomingMessage,
  esquema: { safeParse: (d: unknown) => { success: true; data: T } | { success: false } },
  maximo = MAXIMO_CUERPO,
): Promise<T> {
  let datos: unknown
  try {
    datos = JSON.parse(await leerCuerpo(pedido, maximo))
  } catch (e) {
    if (e instanceof Rechazo) throw e
    throw new Rechazo(400, 'no es JSON')
  }
  const p = esquema.safeParse(datos)
  if (!p.success) throw new Rechazo(400, 'forma del pedido')
  return p.data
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

/** Manda el APK de a pedazos (unos MB por la Wi-Fi), sin cargarlo entero en memoria. */
function mandarArchivo(
  r: ServerResponse,
  ruta: string,
  bytes: number,
  origen: string | undefined,
): Promise<void> {
  return new Promise((listo, fallo) => {
    const lector = createReadStream(ruta)
    lector.once('open', () => {
      r.writeHead(200, {
        'Content-Type': 'application/vnd.android.package-archive',
        'Content-Length': String(bytes),
        'Cache-Control': 'no-store',
        ...cabecerasDeOrigen(origen),
      })
      lector.pipe(r)
    })
    lector.once('error', (e) => (r.headersSent ? r.destroy() : fallo(e)))
    r.once('close', () => {
      lector.destroy()
      listo()
    })
  })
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
      const hecho = await atiende.emparejar(await leerJson(pedido, PedidoEmparejar))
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

    // Lo que escribe (AN-I2): contestar una pregunta y anotar una idea.
    const responde = /^\/api\/preguntas\/([0-9a-f]{16})\/(Q-[1-9]\d{0,5})\/respuesta$/.exec(ruta)
    if (responde?.[1] && responde[2]) {
      if (metodo !== 'POST') throw new Rechazo(405, 'método')
      const hecho = await atiende.responder(responde[1], responde[2], await leerJson(pedido, PedidoRespuesta))
      if (!hecho) throw new Rechazo(404, 'no existe')
      // Que alguien la haya contestado antes no es un rechazo: la app lo dice y no suma al freno.
      return contestar(r, hecho.tipo === 'guardada' ? 200 : 409, hecho, origen)
    }
    if (ruta === '/api/ideas' && metodo === 'POST') {
      const hecho = await atiende.anotar(await leerJson(pedido, PedidoIdea, MAXIMO_IDEA))
      return contestar(r, hecho.tipo === 'anotada' ? 200 : 409, hecho, origen)
    }
    if (metodo !== 'GET') throw new Rechazo(405, 'método')

    if (ruta === '/api/yo') return contestar(r, 200, await atiende.yo(), origen)
    // La app se pone al día (AN-I4): qué versión tiene la PC y el APK, solo para el celular emparejado.
    if (ruta === '/api/app') return contestar(r, 200, { app: (await atiende.app())?.app ?? null }, origen)
    if (ruta === '/api/app/apk') {
      const apk = await atiende.app()
      if (!apk) throw new Rechazo(404, 'no existe')
      await mandarArchivo(r, apk.ruta, apk.app.bytes, origen)
      atiende.registrar(`Celular: se llevó la app ${apk.app.version}`)
      return
    }
    if (ruta === '/api/bandeja') return contestar(r, 200, await atiende.bandeja(), origen)
    const pregunta = /^\/api\/preguntas\/([0-9a-f]{16})\/(Q-[1-9]\d{0,5})$/.exec(ruta)
    if (pregunta?.[1] && pregunta[2]) {
      const q = await atiende.pregunta(pregunta[1], pregunta[2])
      if (!q) throw new Rechazo(404, 'no existe')
      return contestar(r, 200, q, origen)
    }
    const ideas = /^\/api\/ideas\/([0-9a-f]{16}|sueltas)$/.exec(ruta)?.[1]
    if (ideas) {
      const i = await atiende.ideas(ideas)
      if (!i) throw new Rechazo(404, 'no existe')
      return contestar(r, 200, i, origen)
    }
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
