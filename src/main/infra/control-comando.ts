// El control a pedido (T-183): el comando `iridium-control` que corre la IA de un proyecto desde su terminal, a mitad
// del turno, y recibe lo mismo que el control de fin de turno le devolvería. El control es código de Iridium (no corre
// sin él: la versión armada no corre como Node, D-076), así que el comando se lo pide a Iridium abierto por un tubo con
// nombre de Windows. El nombre es al azar en cada arranque y va solo en el entorno de las sesiones (IRIDIUM_CONTROL),
// como el PATH de `iridium-numero`: lo conocen las IA que abre Iridium. El tubo solo lee: nunca escribe nada.
//
// El pedido es la carpeta y un salto de línea; la respuesta, una primera línea con el código de salida del comando y,
// debajo, el texto que muestra.
import { randomBytes } from 'node:crypto'
import { stat } from 'node:fs/promises'
import { createServer, type Server, type Socket } from 'node:net'
import { win32 } from 'node:path'
import { type Aviso, textoDelComando } from '../core/control'

export const NOMBRE_COMANDO_CONTROL = 'iridium-control'
/** La variable con el nombre del tubo, que heredan las sesiones. */
export const VARIABLE_CONTROL = 'IRIDIUM_CONTROL'
/** Un pedido más largo que esto no es una carpeta. */
const MAXIMO_PEDIDO = 4_096
const ESPERA_PEDIDO_MS = 5_000

/** Los códigos de salida del comando. */
export const SALIDA = { limpio: 0, avisos: 1, noCorre: 2 } as const

/** Un nombre de tubo nuevo: `iridium-control-<al azar>` (sin el `\\.\pipe\` de adelante, como lo pide .NET). */
export function nombreDeTubo(): string {
  return `${NOMBRE_COMANDO_CONTROL}-${randomBytes(8).toString('hex')}`
}

export const rutaDeTubo = (nombre: string) => `\\\\.\\pipe\\${nombre}`

/** La respuesta a un pedido: el código de salida y el texto. */
export async function responderControl(
  pedido: string,
  controlar: (ruta: string) => Promise<Aviso[] | null>,
): Promise<{ codigo: number; texto: string }> {
  const carpeta = pedido.trim()
  if (!carpeta || !win32.isAbsolute(carpeta))
    return {
      codigo: SALIDA.noCorre,
      texto: 'iridium-control: falta la carpeta del proyecto (una ruta completa).',
    }
  const esCarpeta = await stat(carpeta).then(
    (s) => s.isDirectory(),
    () => false,
  )
  if (!esCarpeta) return { codigo: SALIDA.noCorre, texto: `iridium-control: no existe la carpeta ${carpeta}` }
  const avisos = await controlar(carpeta)
  if (avisos === null)
    return {
      codigo: SALIDA.noCorre,
      texto:
        'iridium-control: este proyecto no pasó al framework (`docs/README.md` sin `**Framework:**`): ' +
        'el control no corre, tampoco al terminar el turno.',
    }
  return { codigo: avisos.length ? SALIDA.avisos : SALIDA.limpio, texto: textoDelComando(avisos) }
}

function atender(conexion: Socket, controlar: (ruta: string) => Promise<Aviso[] | null>): void {
  let pedido = ''
  let atendido = false
  const plazo = setTimeout(() => conexion.destroy(), ESPERA_PEDIDO_MS)
  conexion.setEncoding('utf8')
  conexion.on('error', () => conexion.destroy())
  conexion.on('data', (parte: string) => {
    if (atendido) return
    pedido += parte
    const fin = pedido.indexOf('\n')
    if (fin < 0 && pedido.length <= MAXIMO_PEDIDO) return
    atendido = true
    clearTimeout(plazo)
    if (fin < 0) {
      conexion.destroy()
      return
    }
    void responderControl(pedido.slice(0, fin), controlar)
      .catch((e: unknown) => ({
        codigo: SALIDA.noCorre,
        texto: `iridium-control: el control falló: ${e instanceof Error ? e.message : String(e)}`,
      }))
      .then((r) => conexion.end(`${r.codigo}\n${r.texto}\n`))
  })
}

/** Abre el tubo y atiende cada pedido con `controlar` (el mismo del fin de turno). */
export function servirControl(
  nombre: string,
  controlar: (ruta: string) => Promise<Aviso[] | null>,
): Promise<Server> {
  return new Promise((listo, falla) => {
    const servidor = createServer((c) => atender(c, controlar))
    servidor.once('error', falla)
    servidor.listen(rutaDeTubo(nombre), () => {
      servidor.off('error', falla)
      listo(servidor)
    })
  })
}

/** Lo que se le dice a la IA de un proyecto: cuándo correrlo. */
export function instruccionControl(): string {
  return (
    `Para ver a mitad del turno lo que el control de Iridium te devolvería al terminarlo, corre \`${NOMBRE_COMANDO_CONTROL}\` ` +
    'en la carpeta del proyecto (sobre todo al pasar un proyecto al framework o después de escribir muchos formatos).'
  )
}
