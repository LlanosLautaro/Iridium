// Lo que el celular guarda (frente Android, `diseno-tecnico.md` › Datos): con quién está emparejado (las direcciones de
// la PC y la clave) y lo último visto de cada pantalla con su hora, para mostrarlo sin la PC. Nada sale del celular
// salvo hacia tu PC. En el navegador (las pruebas) va al almacenamiento de la página.
import { Preferences } from '@capacitor/preferences'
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
  return v && Array.isArray(v.direcciones) && v.direcciones.length > 0 && typeof v.clave === 'string'
    ? v
    : null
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
