// El servidor del celular (frente Android, D-255 y D-297; `modulos/android/diseno-tecnico.md` › Qué expone). En la red
// de la casa, como LocalSend: cada pedido tiene que venir de una dirección privada (tu Wi-Fi o tu cable) y, salvo
// emparejar, con la clave del celular. Valida la forma y el tamaño de lo que llega (Zod), no lee archivos por su ruta ni
// ejecuta nada: le pasa lo pedido a quien lo atiende.
//
// Cifrado (T-208): con el certificado propio de la PC, el mismo puerto atiende HTTPS y, mirando el primer byte de cada
// conexión, también HTTP sin cifrar, pero solo mientras quien lo atiende lo permita (una app de antes de 0.6 que todavía
// no se puso al día); si no, contesta 426 sin mirar la clave.
import { createReadStream } from 'node:fs'
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'
import { createServer as createServerTls } from 'node:https'
import { type AddressInfo, createServer as createServerNet, type Socket } from 'node:net'
import type { TLSSocket } from 'node:tls'
import {
  type AnterioresCelular,
  type AppDeProyecto,
  type AppsCelular,
  ARCHIVO_MAQUETA,
  type AvisosCelular,
  type BandejaCelular,
  type ConversacionCelular,
  type DisenoCelular,
  type EventoCelular,
  type FrentesCelular,
  ID_CONVERSACION,
  type IdeaEntera,
  type IdeasCelular,
  type ImagenMaquetaCelular,
  type LeidaCelular,
  MAXIMO_FOTO_BYTES,
  MAXIMO_FOTOS,
  type MotivoEmparejar,
  PedidoAvance,
  PedidoConversacion,
  PedidoDecidirIdea,
  PedidoEmparejar,
  PedidoError,
  PedidoIdea,
  PedidoRespuesta,
  type PreguntaEntera,
  type ProyectoAbierto,
  type ProyectosCelular,
  type RespuestaEmparejar,
  type ResultadoAvance,
  type ResultadoConversacion,
  type ResultadoDecidirIdea,
  type ResultadoErrorCelular,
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
/** Un error de la app (T-226): el motivo y unos miles de letras de detalle. */
const MAXIMO_ERROR = 16_000
/** Cada cuánto se le manda algo a la conexión de eventos para que no la corte nadie en el camino. */
const LATIDO_MS = 25_000

/** Quien atiende lo que pide el celular (`puente/celular.ts`). */
export interface AtiendeCelular {
  /** Si la clave es la del celular emparejado (y lo anota como visto, y si vino cifrado). */
  autorizado(clave: string, cifrado: boolean): Promise<boolean>
  /** Si todavía se atiende sin cifrar (T-208): hasta que el celular emparejado habla cifrado. */
  sinCifrarPermitido(): Promise<boolean>
  emparejar(
    p: PedidoEmparejar,
    cifrado: boolean,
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
  /** Una idea entera (T-320); null si el proyecto o la idea no están, o la PC no las abre. */
  idea(id: string, codigo: string): Promise<IdeaEntera | null>
  /** Aprobar, rechazar o comentar una idea (T-320); null si el proyecto no está o la PC no lo ofrece. */
  decidirIdea(id: string, codigo: string, p: PedidoDecidirIdea): Promise<ResultadoDecidirIdea | null>
  /** Anotar una idea con sus fotos. */
  anotar(p: PedidoIdea): Promise<ResultadoIdeaCelular>
  /** La versión de la app del celular que tiene la PC para darle (AN-I4); null si no hay un APK armado. */
  app(): Promise<ApkEnLaPc | null>
  /** Las apps de Android de tus proyectos (T-236): el último APK que dejó cada uno en `.iridium/apk/`. */
  apps(): Promise<AppsCelular>
  /**
   * Los avisos para el celular (AN-I3, D-360): lo que hoy merece uno. `instalada`, el número de versión de la app del
   * celular (para avisar una más nueva); null si no lo dijo.
   */
  avisos(instalada: number | null): Promise<AvisosCelular>
  /**
   * El APK de la app de Iridium para un celular que no la tiene (T-282, D-372): solo con el código del QR que está a la
   * vista; null si no hay QR, venció o el código no es ese.
   */
  apkParaBajar(codigo: string): Promise<ApkEnLaPc | null>
  /** El APK de un proyecto para bajarlo; null si el proyecto no está o no tiene. */
  apkDeProyecto(id: string): Promise<{ app: AppDeProyecto; ruta: string } | null>
  /** La conversación de un proyecto (T-267); null si el proyecto no está o la PC no la ofrece. */
  conversacion(id: string, frente: string | null): Promise<ConversacionCelular | null>
  /** Las conversaciones guardadas del proyecto, para el reloj (T-267); null si no está o la PC no las da. */
  anteriores(id: string): Promise<AnterioresCelular | null>
  /** Otra conversación del proyecto, para leerla (T-267); null si el proyecto o la conversación no están. */
  leida(id: string, conversacion: string): Promise<LeidaCelular | null>
  /** Los frentes de un proyecto con su camino (T-320); null si no está o la PC no los ofrece. */
  frentes(id: string): Promise<FrentesCelular | null>
  /** Las maquetas de un proyecto (T-274); null si el proyecto no está o la PC no las ofrece. */
  diseno(id: string): Promise<DisenoCelular | null>
  /** Una imagen o una maqueta que nombra la IA en una conversación (T-322); null si la PC no la ofrece. */
  imagenDelChat(
    id: string,
    frente: string | null,
    cual: string,
    tam: 'mini' | 'entera',
  ): Promise<ImagenMaquetaCelular | null>
  /** Una maqueta dibujada, chica o entera (T-274); null si el proyecto o la maqueta no están. */
  imagenMaqueta(id: string, archivo: string, tam: 'mini' | 'entera'): Promise<ImagenMaquetaCelular | null>
  /** Escribirle a la IA, Continuar, Detener o la cola (T-267); null si el proyecto no está. */
  conversar(id: string, frente: string | null, p: PedidoConversacion): Promise<ResultadoConversacion | null>
  /** Prender, apagar o frenar el avance solo de un proyecto (T-320); null si no está o no se maneja desde acá. */
  manejarAvance(id: string, p: PedidoAvance): Promise<ResultadoAvance | null>
  /** Algo que falló en la app del celular (T-226): queda en el registro del día, con un tope por hora. */
  errorDeLaApp(p: PedidoError): Promise<ResultadoErrorCelular>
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
  /** Con nombre, el navegador lo guarda como un archivo con ese nombre (la bajada del QR, T-282). */
  nombre?: string,
): Promise<void> {
  return new Promise((listo, fallo) => {
    const lector = createReadStream(ruta)
    lector.once('open', () => {
      r.writeHead(200, {
        'Content-Type': 'application/vnd.android.package-archive',
        'Content-Length': String(bytes),
        'Cache-Control': 'no-store',
        ...(nombre ? { 'Content-Disposition': `attachment; filename="${nombre}"` } : {}),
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

/** Lo que ve el navegador del celular cuando la bajada del QR no se puede (T-282): un texto, no JSON. */
function contestarTexto(r: ServerResponse, codigo: number, texto: string): void {
  r.writeHead(codigo, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }).end(texto)
}

/** La dirección de la bajada del QR (T-282): `/app/<código>/<archivo>.apk`. */
const RUTA_BAJAR_APP = /^\/app\/([0-9a-f]{16})\/[A-Za-z0-9._-]{1,100}\.apk$/

/** El primer byte de una conexión TLS (un «handshake»): así se sabe si viene cifrada. */
const HANDSHAKE_TLS = 0x16
/** Una conexión que no dice nada en este tiempo se cierra. */
const PRIMER_BYTE_MS = 15_000
/** Cada cuánto se vuelve a anotar en el registro la conexión de una misma dirección (Q-488). */
const ANOTAR_CADA_MS = 10 * 60_000

/** La clave y el certificado de la PC, en PEM (`infra/certificado-celular.ts`). */
export interface TlsCelular {
  clave: string
  certificado: string
}

/**
 * Abre el servidor.
 * @param puerto el de costumbre es `PUERTO_CELULAR`; 0, uno libre (las pruebas).
 * @param escucha `0.0.0.0` (toda la red de la casa) o `127.0.0.1` (las pruebas).
 * @param reloj para frenar los rechazos (las pruebas lo adelantan).
 * @param tls el certificado de la PC: con él, cifrado (y sin cifrar mientras se permita); sin él, solo sin cifrar.
 */
export async function servirCelular(
  atiende: AtiendeCelular,
  puerto: number,
  escucha: string,
  reloj: () => number = Date.now,
  tls?: TlsCelular,
): Promise<ServidorCelular> {
  const freno = new Freno(reloj)
  const eventos = new Set<ServerResponse>()

  const rechazar = (motivo: string, ruta: string) => {
    freno.sumar()
    atiende.registrar(`Celular: rechazado ${ruta} (${motivo})`)
  }

  // Lo que pasa antes de un pedido (Q-488: el celular decía «La PC no responde» y el registro no mostraba si llegaba):
  // cada conexión nueva y cada saludo cifrado cortado, una vez por dirección cada diez minutos para no llenarlo.
  const anotados = new Map<string, number>()
  const anotarUnaVez = (clave: string, texto: string) => {
    const ahora = reloj()
    const antes = anotados.get(clave)
    if (antes !== undefined && ahora - antes < ANOTAR_CADA_MS) return
    if (anotados.size > 200) anotados.clear()
    anotados.set(clave, ahora)
    atiende.registrar(texto)
  }
  // La dirección se guarda al entrar: cuando el cifrado se corta, el socket ya no la sabe.
  const direcciones = new WeakMap<object, string>()
  const direccionDe = (s: Socket) => {
    const padre = (s as { _parent?: object })._parent
    const guardada = direcciones.get(s) ?? (padre ? direcciones.get(padre) : undefined)
    return guardada ?? (s.remoteAddress ?? '?').replace(/^::ffff:/, '')
  }
  const anotarConexion = (s: Socket) => {
    const d = direccionDe(s)
    direcciones.set(s, d)
    anotarUnaVez(`conexion ${d}`, `Celular: conexión desde ${d}`)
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
    // La bajada del QR (T-282, D-372): la abre el navegador del celular, que no tiene la app ni confía en el certificado
    // de la PC, así que va también sin cifrar; solo desde la red de la casa y solo con el código del QR a la vista.
    if (ruta.startsWith('/app/')) {
      if (freno.frenado()) return contestarTexto(r, 429, 'Demasiados intentos: espera un minuto.')
      if (!vieneDeLaCasa(pedido.socket.remoteAddress))
        throw new Rechazo(403, `no viene de la red de la casa (${pedido.socket.remoteAddress})`)
      if (metodo !== 'GET') throw new Rechazo(405, 'método')
      const codigo = RUTA_BAJAR_APP.exec(ruta)?.[1]
      const apk = codigo ? await atiende.apkParaBajar(codigo) : null
      if (!apk) {
        rechazar('el código del QR no vale', '/app/…')
        return contestarTexto(
          r,
          410,
          'Este código ya no sirve. En Iridium, en la PC, muestra el código de nuevo y escanéalo otra vez.',
        )
      }
      const nombre = `Iridium-${apk.app.version}.apk`
      await mandarArchivo(r, apk.ruta, apk.app.bytes, undefined, nombre)
      atiende.registrar(`Celular: un celular sin la app bajó Iridium ${apk.app.version} con el QR`)
      return
    }
    if (!ruta.startsWith('/api/')) throw new Rechazo(404, 'no existe')
    if (freno.frenado()) throw new Rechazo(429, 'demasiados rechazos')
    if (!vieneDeLaCasa(pedido.socket.remoteAddress))
      throw new Rechazo(403, `no viene de la red de la casa (${pedido.socket.remoteAddress})`)
    const cifrado = (pedido.socket as TLSSocket).encrypted === true
    if (tls && !cifrado && !(await atiende.sinCifrarPermitido()))
      throw new Rechazo(426, 'sin cifrar', { motivo: 'cifrado' })

    if (ruta === '/api/emparejar') {
      if (metodo !== 'POST') throw new Rechazo(405, 'método')
      const hecho = await atiende.emparejar(await leerJson(pedido, PedidoEmparejar), cifrado)
      if (hecho.tipo === 'no') {
        const codigo = hecho.motivo === 'ya-hay-celular' ? 409 : hecho.motivo === 'vencido' ? 410 : 400
        throw new Rechazo(codigo, `emparejar: ${hecho.motivo}`, { motivo: hecho.motivo })
      }
      contestar(r, 200, hecho.respuesta, origen)
      return
    }

    const clave = claveDeCabecera(pedido.headers.authorization)
    if (!clave || !(await atiende.autorizado(clave, cifrado)))
      throw new Rechazo(401, clave ? 'clave que no vale' : 'sin clave', { motivo: 'no-emparejado' })

    // Lo que escribe (AN-I2): contestar una pregunta y anotar una idea.
    const responde = /^\/api\/preguntas\/([0-9a-f]{16})\/(Q-[1-9]\d{0,5})\/respuesta$/.exec(ruta)
    if (responde?.[1] && responde[2]) {
      if (metodo !== 'POST') throw new Rechazo(405, 'método')
      const hecho = await atiende.responder(
        responde[1],
        responde[2],
        await leerJson(pedido, PedidoRespuesta, MAXIMO_IDEA),
      )
      if (!hecho) throw new Rechazo(404, 'no existe')
      // Que alguien la haya contestado antes no es un rechazo: la app lo dice y no suma al freno.
      return contestar(r, hecho.tipo === 'guardada' ? 200 : 409, hecho, origen)
    }
    // La conversación de un proyecto (T-267): mandar, Continuar, Detener y la cola.
    // Con `/frentes/:clave`, la de un frente que trabaja en una copia en paralelo (T-320).
    const conversacion = /^\/api\/conversaciones\/([0-9a-f]{16})(?:\/frentes\/([^/]{1,600}))?$/.exec(ruta)
    const conversa = conversacion?.[1]
    let frente: string | null = null
    if (conversacion?.[2] !== undefined) {
      try {
        frente = decodeURIComponent(conversacion[2])
      } catch {
        throw new Rechazo(400, 'frente')
      }
    }
    if (conversa && metodo === 'POST') {
      const hecho = await atiende.conversar(
        conversa,
        frente,
        await leerJson(pedido, PedidoConversacion, MAXIMO_IDEA),
      )
      if (!hecho) throw new Rechazo(404, 'no existe')
      return contestar(r, hecho.tipo === 'hecho' ? 200 : 409, hecho, origen)
    }
    // El avance solo de un proyecto (T-320): prenderlo, apagarlo o frenar lo que trabaja.
    const avanceDe = /^\/api\/proyectos\/([0-9a-f]{16})\/avance$/.exec(ruta)?.[1]
    if (avanceDe) {
      if (metodo !== 'POST') throw new Rechazo(405, 'método')
      const hecho = await atiende.manejarAvance(avanceDe, await leerJson(pedido, PedidoAvance))
      if (!hecho) throw new Rechazo(404, 'no existe')
      return contestar(r, hecho.tipo === 'hecho' ? 200 : 409, hecho, origen)
    }
    if (ruta === '/api/ideas' && metodo === 'POST') {
      const hecho = await atiende.anotar(await leerJson(pedido, PedidoIdea, MAXIMO_IDEA))
      return contestar(r, hecho.tipo === 'anotada' ? 200 : 409, hecho, origen)
    }
    // Una idea (T-320): leerla entera, y aprobarla, rechazarla o comentarla.
    const idea = /^\/api\/ideas\/([0-9a-f]{16}|sueltas)\/(T-[1-9]\d{0,5})$/.exec(ruta)
    if (idea?.[1] && idea[2]) {
      if (metodo === 'POST') {
        const hecho = await atiende.decidirIdea(idea[1], idea[2], await leerJson(pedido, PedidoDecidirIdea))
        if (!hecho) throw new Rechazo(404, 'no existe')
        return contestar(r, hecho.tipo === 'hecha' ? 200 : 409, hecho, origen)
      }
      if (metodo !== 'GET') throw new Rechazo(405, 'método')
      const entera = await atiende.idea(idea[1], idea[2])
      if (!entera) throw new Rechazo(404, 'no existe')
      return contestar(r, 200, entera, origen)
    }
    // Lo que falló en la app (T-226): solo del celular emparejado y con un tope de tamaño.
    if (ruta === '/api/errores' && metodo === 'POST')
      return contestar(
        r,
        200,
        await atiende.errorDeLaApp(await leerJson(pedido, PedidoError, MAXIMO_ERROR)),
        origen,
      )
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
    // Las apps de tus proyectos (T-236): la lista y el APK de cada una, solo para el celular emparejado.
    if (ruta === '/api/apps') return contestar(r, 200, await atiende.apps(), origen)
    const apkDe = /^\/api\/apps\/([0-9a-f]{16})\/apk$/.exec(ruta)?.[1]
    if (apkDe) {
      const apk = await atiende.apkDeProyecto(apkDe)
      if (!apk) throw new Rechazo(404, 'no existe')
      await mandarArchivo(r, apk.ruta, apk.app.bytes, origen)
      atiende.registrar(`Celular: se llevó ${apk.app.nombre} ${apk.app.version}`)
      return
    }
    if (ruta === '/api/bandeja') return contestar(r, 200, await atiende.bandeja(), origen)
    // Los avisos (AN-I3): los pide la app del celular en segundo plano cuando algo cambia.
    if (ruta === '/api/avisos') {
      const app = /(?:^|&)app=(\d{1,10})(?:&|$)/.exec((pedido.url ?? '').split('?')[1] ?? '')?.[1]
      return contestar(r, 200, await atiende.avisos(app === undefined ? null : Number(app)), origen)
    }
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
    // El reloj de la conversación (T-267): las anteriores del proyecto y una de ellas para leer.
    const anteriores = /^\/api\/conversaciones\/([0-9a-f]{16})\/anteriores(?:\/([^/]{1,400}))?$/.exec(ruta)
    if (anteriores?.[1]) {
      if (anteriores[2] === undefined) {
        const a = await atiende.anteriores(anteriores[1])
        if (!a) throw new Rechazo(404, 'no existe')
        return contestar(r, 200, a, origen)
      }
      let cual = ''
      try {
        cual = decodeURIComponent(anteriores[2])
      } catch {
        throw new Rechazo(400, 'conversación')
      }
      if (!ID_CONVERSACION.test(cual)) throw new Rechazo(400, 'conversación')
      const l = await atiende.leida(anteriores[1], cual)
      if (!l) throw new Rechazo(404, 'no existe')
      return contestar(r, 200, l, origen)
    }
    // Los frentes de un proyecto con su camino (T-320), para mirar.
    const frentesDe = /^\/api\/frentes\/([0-9a-f]{16})$/.exec(ruta)?.[1]
    if (frentesDe) {
      const f = await atiende.frentes(frentesDe)
      if (!f) throw new Rechazo(404, 'no existe')
      return contestar(r, 200, f, origen)
    }
    // Diseño de un proyecto (T-274): sus maquetas y cada una dibujada, solo las de su tabla de Pantallas.
    const diseno = /^\/api\/diseno\/([0-9a-f]{16})(?:\/(mini|entera)\/([^/]{1,600}))?$/.exec(ruta)
    if (diseno?.[1]) {
      if (diseno[2] === undefined) {
        const d = await atiende.diseno(diseno[1])
        if (!d) throw new Rechazo(404, 'no existe')
        return contestar(r, 200, d, origen)
      }
      let archivo = ''
      try {
        archivo = decodeURIComponent(diseno[3] ?? '')
      } catch {
        throw new Rechazo(400, 'maqueta')
      }
      if (!ARCHIVO_MAQUETA.test(archivo)) throw new Rechazo(400, 'maqueta')
      const i = await atiende.imagenMaqueta(diseno[1], archivo, diseno[2] === 'mini' ? 'mini' : 'entera')
      if (!i) throw new Rechazo(404, 'no existe')
      return contestar(r, 200, i, origen)
    }
    // Una imagen o una maqueta que nombra la IA en el chat (T-322): quien atiende mira que sea de su carpeta.
    const delChat =
      /^\/api\/conversaciones\/([0-9a-f]{16})(?:\/frentes\/([^/]{1,600}))?\/imagenes\/(mini|entera)\/([^/]{1,1200})$/.exec(
        ruta,
      )
    if (delChat?.[1]) {
      let de: string | null = null
      let cual = ''
      try {
        de = delChat[2] === undefined ? null : decodeURIComponent(delChat[2])
        cual = decodeURIComponent(delChat[4] ?? '')
      } catch {
        throw new Rechazo(400, 'imagen')
      }
      const i = await atiende.imagenDelChat(delChat[1], de, cual, delChat[3] === 'mini' ? 'mini' : 'entera')
      if (!i) throw new Rechazo(404, 'no existe')
      return contestar(r, 200, i, origen)
    }
    if (conversa) {
      const c = await atiende.conversacion(conversa, frente)
      if (!c) throw new Rechazo(404, 'no existe')
      return contestar(r, 200, c, origen)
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

  const manejar = (pedido: IncomingMessage, r: ServerResponse) => {
    const origen = typeof pedido.headers.origin === 'string' ? pedido.headers.origin : undefined
    const permitido = origenPermitido(origen) ? origen : undefined
    atender(pedido, r).catch((e: unknown) => {
      if (r.headersSent) {
        r.destroy()
        return
      }
      if (e instanceof Rechazo) {
        // Lo que no existe y lo que llegó sin cifrar no suman al freno (la app vieja que pide algo nuevo, o que
        // todavía habla sin cifrar: si no, frenaría también a la nueva); lo demás, sí.
        if (e.codigo !== 404 && e.codigo !== 429 && e.codigo !== 426)
          rechazar(e.motivo, (pedido.url ?? '').split('?')[0] ?? '')
        contestar(r, e.codigo, e.cuerpo ?? { motivo: e.motivo }, permitido)
        return
      }
      atiende.registrar(`Celular: falló un pedido: ${e instanceof Error ? e.message : String(e)}`)
      contestar(r, 500, { motivo: 'error' }, permitido)
    })
  }
  const http: Server = createServer(manejar)
  const https = tls
    ? createServerTls(
        // Un saludo cifrado que no termina se corta a los 10 s (no a los 120 de costumbre).
        { key: tls.clave, cert: tls.certificado, minVersion: 'TLSv1.2', handshakeTimeout: 10_000 },
        manejar,
      )
    : null
  // Un pedido que no termina de llegar no ocupa el servidor para siempre.
  for (const s of [http, https]) {
    if (!s) continue
    s.requestTimeout = 30_000
    s.headersTimeout = 15_000
    // Detrás de la puerta los dos no escuchan por su cuenta y Node no les mide `requestTimeout`: una conexión callada
    // se corta por inactividad (los eventos mandan un latido antes).
    if (tls) s.timeout = 60_000
  }
  // Con el certificado, una sola puerta en el puerto: cada conexión va al servidor cifrado o al otro según su primer
  // byte. Sin él, el servidor sin cifrar escucha directo.
  const conexiones = new Set<Socket>()
  const puerta =
    https &&
    createServerNet((socket) => {
      anotarConexion(socket)
      conexiones.add(socket)
      socket.once('close', () => conexiones.delete(socket))
      socket.setTimeout(PRIMER_BYTE_MS, () => socket.destroy())
      socket.once('error', () => socket.destroy())
      socket.once('data', (primero: Buffer) => {
        socket.setTimeout(0)
        socket.pause()
        socket.unshift(primero)
        ;(primero[0] === HANDSHAKE_TLS ? https : http).emit('connection', socket)
        process.nextTick(() => socket.resume())
      })
    })
  // Los errores de TLS de una conexión (un cliente que no confía en el certificado y corta) no son del servidor.
  // Se anota (una vez por dirección cada tanto): es lo que se ve cuando el celular no confía en el certificado.
  https?.on('tlsClientError', (e: NodeJS.ErrnoException, s) => {
    const d = direccionDe(s)
    anotarUnaVez(`tls ${d}`, `Celular: ${d} cortó la conexión cifrada (${e.code ?? e.message})`)
    s.destroy()
  })
  if (!puerta) http.on('connection', anotarConexion)
  const escuchando = puerta ?? http

  await new Promise<void>((listo, fallo) => {
    escuchando.once('error', fallo)
    escuchando.listen(puerto, escucha, () => {
      escuchando.off('error', fallo)
      listo()
    })
  })

  const cortarEventos = () => {
    for (const r of eventos) r.end()
    eventos.clear()
  }

  return {
    puerto: (escuchando.address() as AddressInfo).port,
    avisar(evento) {
      const linea = `event: cambio\ndata: ${JSON.stringify(evento)}\n\n`
      for (const r of eventos) r.write(linea)
    },
    cortarEventos,
    cerrar: () =>
      new Promise((listo) => {
        cortarEventos()
        escuchando.close(() => listo())
        http.closeAllConnections()
        https?.closeAllConnections()
        for (const s of conexiones) s.destroy()
      }),
  }
}
