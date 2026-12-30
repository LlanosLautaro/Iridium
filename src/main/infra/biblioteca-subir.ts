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

/** Lo mismo para `tools/publicar.ts`, que no carga la API de la app: con la sesión que ya tiene, en la versión que creó. */
export async function ponerEnLaVersion(
  o: {
    repo: string
    id: number
    encabezados: Record<string, string>
    pedir?: (url: string, opciones: RequestInit) => Promise<Response>
  },
  p: Publicada,
): Promise<void> {
  const de = `https://api.github.com/repos/${o.repo}/releases`
  const pedir = async (method: string, url: string, body?: string | Buffer<ArrayBuffer>) => {
    const tipo = typeof body === 'string' ? 'application/json' : 'application/octet-stream'
    const r = await (o.pedir ?? fetch)(url, {
      method,
      headers: { ...o.encabezados, ...(body === undefined ? {} : { 'Content-Type': tipo }) },
      ...(body === undefined ? {} : { body }),
      signal: AbortSignal.timeout(120_000),
    })
    if (!r.ok) throw new Error(`GitHub respondió ${r.status}`)
    return r
  }
  type Archivo = { id: number; name: string; size: number }
  const visto = (a: Archivo) => ({ id: String(a.id), nombre: a.name, bytes: a.size })
  const { assets } = (await (await pedir('GET', `${de}/${o.id}`)).json()) as { assets: Archivo[] }
  const subidas = `https://uploads.github.com/repos/${o.repo}/releases/${o.id}/assets`
  await subirBiblioteca(
    {
      subir: async (_, nombre, datos) => {
        const r = await pedir('POST', `${subidas}?name=${encodeURIComponent(nombre)}`, Buffer.from(datos))
        return visto((await r.json()) as Archivo)
      },
      renombrar: async (_, a, nombre) => {
        await pedir('PATCH', `${de}/assets/${a.id}`, JSON.stringify({ name: nombre }))
      },
      borrarArchivo: async (_, a) => {
        await pedir('DELETE', `${de}/assets/${a.id}`)
      },
    },
    { ref: String(o.id), archivos: assets.map(visto) },
    p,
  )
}
