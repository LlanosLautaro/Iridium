// Las novedades de Iridium en el disco (D-192, D-253, NV-I1): `novedades.json`, el último commit que se vio en esta PC
// y las versiones que se abrieron acá. Sin él (la primera vez) se anota el de ahora, sin nada sin ver; si está roto,
// igual. El de `version: 1` (sin la lista) se lee con la lista vacía: la versión de ahora queda como la primera.
import { mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
import { z } from 'zod'
import {
  armarChangelog,
  type CambioArmado,
  type Changelog,
  type VersionAbierta,
  type Visto,
} from '../../compartido/novedades'
import { escribirAtomico, leerDatos } from './escritura'

/** Cuántas versiones abiertas se recuerdan. */
export const VERSIONES_ANOTADAS = 100

const Abierta = z.object({ version: z.string(), commit: z.string(), fecha: z.number() })
const Archivo = z.union([
  z.object({ version: z.literal(1), commit: z.string(), fecha: z.number() }),
  z.object({ version: z.literal(2), commit: z.string(), fecha: z.number(), versiones: z.array(Abierta) }),
])

interface Guardado {
  visto: Visto
  versiones: VersionAbierta[]
}

export function archivoNovedades(
  archivo: string,
  armado: { version: string; commit: string; cambios: CambioArmado[] },
  ahora: () => number = Date.now,
) {
  const ultimo: Visto | null = armado.cambios[0]
    ? { commit: armado.cambios[0].commit, fecha: armado.cambios[0].fecha }
    : null

  const leer = async (): Promise<Guardado | null> => {
    const a = await leerDatos(archivo, (t) => Archivo.parse(JSON.parse(t))).catch(() => null)
    if (!a) return null
    return { visto: { commit: a.commit, fecha: a.fecha }, versiones: a.version === 2 ? a.versiones : [] }
  }
  const guardar = async (g: Guardado): Promise<void> => {
    await mkdir(dirname(archivo), { recursive: true })
    const datos = { version: 2, ...g.visto, versiones: g.versiones.slice(0, VERSIONES_ANOTADAS) }
    await escribirAtomico(archivo, `${JSON.stringify(datos, null, 2)}\n`)
  }

  /** Lo guardado, con esta versión anotada como abierta (la primera vez, con lo de ahora como visto). */
  const conEstaVersion = async (): Promise<Guardado | null> => {
    const g = (await leer()) ?? (ultimo ? { visto: ultimo, versiones: [] } : null)
    if (!g) return null
    if (g.versiones.some((v) => v.version === armado.version)) return g
    const nueva = {
      visto: g.visto,
      versiones: [{ version: armado.version, commit: armado.commit, fecha: ahora() }, ...g.versiones],
    }
    await guardar(nueva)
    return nueva
  }

  return {
    /** El changelog de Acerca de, con lo no visto marcado; anota esta versión como abierta en esta PC. */
    async leer(): Promise<Changelog | null> {
      const g = await conEstaVersion()
      if (!g) return null
      return armarChangelog({ cambios: armado.cambios, abiertas: g.versiones, visto: g.visto })
    },
    /** Al salir de Acerca de: lo de ahora queda visto y la próxima vez no se resalta. */
    async vistas(): Promise<void> {
      const g = await conEstaVersion()
      if (g && ultimo) await guardar({ ...g, visto: ultimo })
    },
  }
}
