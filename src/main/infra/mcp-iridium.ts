// El servidor del conector de Iridium (T-118; lo que responde está en `core/mcp-iridium.ts`). Es MCP por HTTP
// («streamable HTTP», sin eventos: cada POST vuelve con su respuesta en JSON), que entienden las dos IA sin instalar
// nada: Claude con `mcpServers` (`type: 'http'`) y Codex con `mcp_servers` (`url`). No corre como un programa aparte
// porque la versión armada no corre como Node (D-076).
//
// Escucha solo en 127.0.0.1, en un puerto al azar. Cada proyecto recibe su llave al azar en cada arranque, que va en
// la configuración de sus conversaciones (`Authorization: Bearer …`): con ella el servidor sabe de qué proyecto es el
// pedido y otro programa de la PC no puede usarlo. Un pedido de un navegador (con `Origin`) se rechaza.
import { randomBytes } from 'node:crypto'
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'
import type { AddressInfo } from 'node:net'
import { win32 } from 'node:path'
import { type ContextoMcp, responderCuerpo } from '../core/mcp-iridium'

/** Más que esto no es un pedido de la IA. */
const MAXIMO_CUERPO = 1_000_000
export const RUTA_MCP = '/mcp'
/**
 * El turno de la PC para Codex (T-234): su hook antes de cada herramienta manda acá lo que recibe, con la llave del
 * proyecto, y espera. Sin cuerpo (204), la herramienta sigue; con cuerpo, es la negativa que lee la IA.
 */
export const RUTA_TURNO_PC = '/turno-pc'

/** Lo que responde el turno de la PC: null, que siga; si no, lo que Codex lee del hook. */
export type AtenderTurnoPc = (carpeta: string, cuerpo: string, senal: AbortSignal) => Promise<unknown>

/** Cómo llega una conversación al conector: la dirección y la llave de su proyecto. */
export interface ConexionIridium {
  url: string
  llave: string
}

export interface ServidorMcp {
  /** La conexión para las conversaciones de esa carpeta (la misma llave mientras Iridium esté abierto). */
  conexion(carpeta: string): ConexionIridium
  cerrar(): Promise<void>
}

const clave = (carpeta: string) => win32.resolve(carpeta).replace(/\\+$/, '').toLowerCase()

function leerCuerpo(pedido: IncomingMessage): Promise<string | null> {
  return new Promise((listo) => {
    let cuerpo = ''
    let largo = 0
    pedido.setEncoding('utf8')
    pedido.on('data', (parte: string) => {
      largo += parte.length
      if (largo > MAXIMO_CUERPO) {
        listo(null)
        pedido.destroy()
        return
      }
      cuerpo += parte
    })
    pedido.on('end', () => listo(cuerpo))
    pedido.on('error', () => listo(null))
  })
}

function contestar(r: ServerResponse, codigo: number, cuerpo?: unknown): void {
  if (cuerpo === undefined) {
    r.writeHead(codigo).end()
    return
  }
  const texto = JSON.stringify(cuerpo)
  r.writeHead(codigo, { 'Content-Type': 'application/json; charset=utf-8' }).end(texto)
}

/**
 * Abre el servidor. `contexto` arma lo que hace falta para responder en las conversaciones de una carpeta.
 * @param puerto 0 (de costumbre): uno libre al azar.
 */
export async function servirMcp(
  contexto: (carpeta: string) => ContextoMcp,
  puerto = 0,
  turnoPc?: AtenderTurnoPc,
): Promise<ServidorMcp> {
  /** La llave de cada proyecto y, al revés, la carpeta de cada llave. */
  const llaves = new Map<string, string>()
  const carpetas = new Map<string, string>()

  const atender = async (pedido: IncomingMessage, r: ServerResponse) => {
    const ruta = (pedido.url ?? '').split('?')[0]
    if (ruta !== RUTA_MCP && !(ruta === RUTA_TURNO_PC && turnoPc)) return contestar(r, 404)
    // Un navegador manda siempre `Origin`; las IA, no (y así una página no puede hablarle, aunque adivine el puerto).
    if (pedido.headers.origin) return contestar(r, 403)
    const llave = /^Bearer\s+(\S+)$/i.exec(pedido.headers.authorization ?? '')?.[1]
    const carpeta = llave ? carpetas.get(llave) : undefined
    if (!carpeta) return contestar(r, 401)
    // Sin eventos ni sesiones: solo POST (GET pediría eventos del servidor; DELETE cerraría una sesión que no hay).
    if (pedido.method !== 'POST') {
      r.setHeader('Allow', 'POST')
      return contestar(r, 405)
    }
    const cuerpo = await leerCuerpo(pedido)
    if (cuerpo === null) return contestar(r, 413)
    if (ruta === RUTA_TURNO_PC && turnoPc) {
      // Si Codex corta el hook (detuviste la conversación), la conexión se cierra y deja la fila.
      const corte = new AbortController()
      r.on('close', () => {
        if (!r.writableFinished) corte.abort()
      })
      const decision = await turnoPc(carpeta, cuerpo, corte.signal)
      if (corte.signal.aborted) return
      return decision == null ? contestar(r, 204) : contestar(r, 200, decision)
    }
    const respuesta = await responderCuerpo(cuerpo, contexto(carpeta))
    return respuesta === null ? contestar(r, 202) : contestar(r, 200, respuesta)
  }

  const servidor: Server = createServer((pedido, r) => {
    atender(pedido, r).catch(() => {
      if (!r.headersSent) contestar(r, 500)
      else r.destroy()
    })
  })
  await new Promise<void>((listo, fallo) => {
    servidor.once('error', fallo)
    servidor.listen(puerto, '127.0.0.1', () => {
      servidor.off('error', fallo)
      listo()
    })
  })
  const url = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}${RUTA_MCP}`

  return {
    conexion(carpeta) {
      const k = clave(carpeta)
      let llave = llaves.get(k)
      if (!llave) {
        llave = randomBytes(24).toString('hex')
        llaves.set(k, llave)
        carpetas.set(llave, carpeta)
      }
      return { url, llave }
    },
    cerrar: () => new Promise((listo) => servidor.close(() => listo())),
  }
}
