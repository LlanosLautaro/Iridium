// Lo que el celular guarda (frente Android, `diseno-tecnico.md` › Datos): con quién está emparejado (las direcciones de
// la PC y la clave) y lo último visto de cada pantalla con su hora, para mostrarlo sin la PC. Nada sale del celular
// salvo hacia tu PC. En el navegador (las pruebas) va al almacenamiento de la página.
import { Preferences } from '@capacitor/preferences'
import type { BorradorCelular } from '@iridium/src/compartido/celular'
import { esHuella } from './cifrado'
import type { Vinculo } from './cliente'

const VINCULO = 'vinculo'

async function leer<T>(clave: string): Promise<T | null> {
  const { value } = await Preferences.get({ key: clave })
  if (!value) return null
  try {
    return JSON.parse(value) as T
  } catch {
    return null
  }
}

const escribir = (clave: string, valor: unknown) =>
  Preferences.set({ key: clave, value: JSON.stringify(valor) })

export async function leerVinculo(): Promise<Vinculo | null> {
  const v = await leer<Vinculo>(VINCULO)
  if (!v || !Array.isArray(v.direcciones) || v.direcciones.length === 0 || typeof v.clave !== 'string')
    return null
  // Uno de antes de 0.6 no tiene la huella del certificado (T-208): se aprende la primera vez.
  return { ...v, certificado: esHuella(v.certificado) ? v.certificado : null }
}

export const guardarVinculo = (v: Vinculo) => escribir(VINCULO, v)

/** Al quitarlo desde la PC: se olvida la clave y lo visto (las direcciones quedan para escribir menos la próxima vez). */
export async function olvidarVinculo(): Promise<void> {
  const v = await leerVinculo()
  await Preferences.clear()
  if (v) await escribir('direcciones', v.direcciones)
}

/** Las direcciones de la última PC, para proponerlas al volver a emparejar. */
export const direccionesConocidas = async () => (await leer<string[]>('direcciones')) ?? []

/** Lo último visto de una pantalla, con la hora en que llegó. */
export interface Visto<T> {
  datos: T
  hora: number
}

export const leerVisto = <T>(pantalla: string) => leer<Visto<T>>(`visto:${pantalla}`)
export const guardarVisto = <T>(pantalla: string, datos: T) =>
  escribir(`visto:${pantalla}`, { datos, hora: Date.now() } satisfies Visto<T>)

/** Lo escrito en una pregunta y no mandado (`ux.md` › Contestar: se guarda al volver). Vacío, se borra. */
export const leerBorrador = (pregunta: string) => leer<BorradorCelular>(`borrador:${pregunta}`)
export async function guardarBorrador(pregunta: string, b: BorradorCelular | null): Promise<void> {
  const algo =
    b &&
    (b.opcion !== null ||
      b.otro.trim() !== '' ||
      b.nota.trim() !== '' ||
      b.marcas.some(Boolean) ||
      b.notas.some((n) => n.trim() !== ''))
  if (algo) await escribir(`borrador:${pregunta}`, b)
  else await Preferences.remove({ key: `borrador:${pregunta}` })
}

/** Lo escrito en una idea y no mandado (T-320): el comentario o el porqué de un rechazo. Vacío, se borra. */
export const leerEscrito = (que: string) => leer<string>(`escrito:${que}`)
export async function guardarEscrito(que: string, texto: string): Promise<void> {
  if (texto.trim()) await escribir(`escrito:${que}`, texto)
  else await Preferences.remove({ key: `escrito:${que}` })
}

/** El último lugar donde se anotó una idea (un proyecto o `sueltas`): va primero en Dónde y en la lista. */
export const leerUltimoLugar = () => leer<string>('ultimo-lugar')
export async function guardarUltimoLugar(lugar: string): Promise<void> {
  await guardarReciente(lugar)
  await escribir('ultimo-lugar', lugar)
}

/** Los últimos lugares usados, el más nuevo primero (T-479): el orden de los proyectos al compartir. */
export async function leerRecientes(): Promise<string[]> {
  const guardados = await leer<string[]>('lugares-recientes')
  if (guardados) return guardados
  const ultimo = await leerUltimoLugar()
  return ultimo ? [ultimo] : []
}
export async function guardarReciente(lugar: string): Promise<void> {
  const antes = await leerRecientes()
  await escribir('lugares-recientes', [lugar, ...antes.filter((l) => l !== lugar)].slice(0, 20))
}

/** Se dijo «Ahora no» a los avisos (AN-I3): Proyectos deja de ofrecerlos arriba y los ofrece abajo. */
export const leerAvisosNo = async () => (await leer<boolean>('avisos-ahora-no')) === true
export const guardarAvisosNo = (no: boolean) => escribir('avisos-ahora-no', no)
