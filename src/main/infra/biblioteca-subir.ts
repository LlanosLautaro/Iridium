// El cambio de la Biblioteca publicada en una versión de GitHub (PL-I30, D-430): lo usan Publicar, en la app, y
// `tools/publicar.ts`, que lo carga con Node solo.
import {
  FICHA_BIBLIOTECA,
  type Publicada,
  textoDeFicha,
  ZIP_BIBLIOTECA,
} from '../core/biblioteca-publicar.ts'
import type { ApiDeInstaladores, ArchivoDeVersion } from './instaladores-tienda'

/** No se llegó a cambiar nada en GitHub (`aMedias: false`), o quedó una mitad y hay que volver a intentar. */
export class NoSubio extends Error {
  readonly aMedias: boolean
  constructor(mensaje: string, aMedias: boolean) {
    super(mensaje)
    this.aMedias = aMedias
  }
}

const NUEVO = '.nuevo'
/** Un pedido corto que falla por la red se repite: a mitad del cambio es peor quedarse. */
async function conInsistencia<T>(hacer: () => Promise<T>, espera: number): Promise<T> {
  for (let vez = 1; ; vez++)
    try {
      return await hacer()
    } catch (e) {
      if (vez === 3) throw e
      await new Promise((r) => setTimeout(r, espera * vez))
    }
}

/** Cambia en una versión de GitHub el zip y la ficha por estos. */
export async function subirBiblioteca(
  api: Pick<ApiDeInstaladores, 'subir' | 'renombrar' | 'borrarArchivo'>,
  v: { ref: string; archivos: readonly ArchivoDeVersion[] },
  p: Publicada,
  motivoDe: (e: unknown) => string = (e) => (e instanceof Error ? e.message : String(e)),
  espera = 500,
): Promise<void> {
  const buscar = (n: string) => v.archivos.find((a) => a.nombre === n)
  const nuevos: [string, ArchivoDeVersion][] = []
  try {
    for (const [nombre, datos] of [
      [ZIP_BIBLIOTECA, p.zip],
      [FICHA_BIBLIOTECA, textoDeFicha(p.ficha)],
    ] as const) {
      // Lo que dejó un corte de la vez anterior.
      const colgado = buscar(nombre + NUEVO)
      if (colgado) await api.borrarArchivo(v.ref, colgado)
      nuevos.push([nombre, await api.subir(v.ref, nombre + NUEVO, datos)])
    }
  } catch (e) {
    throw new NoSubio(motivoDe(e), false)
  }
  try {
    // Primero el zip: con la ficha vieja y el zip nuevo, quien lo baje ve que no coinciden y no toca nada.
    for (const [nombre, nuevo] of nuevos) {
      const viejo = buscar(nombre)
      if (viejo) await conInsistencia(() => api.borrarArchivo(v.ref, viejo), espera)
      await conInsistencia(() => api.renombrar(v.ref, nuevo, nombre), espera)
    }
  } catch (e) {
    throw new NoSubio(motivoDe(e), true)
  }
}
