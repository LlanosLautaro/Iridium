// `celular.json` en los datos de Iridium (frente Android, D-255 › Datos): el celular emparejado, con la huella de su
// clave (nunca la clave). Uno solo: para emparejar otro, primero Quitar. Se escribe entero y de forma atómica.
import { readFile } from 'node:fs/promises'
import { z } from 'zod'
import { escribirAtomico } from './escritura'

const Guardado = z.object({
  nombre: z.string(),
  modelo: z.string().nullable(),
  huella: z.string().regex(/^[0-9a-f]{64}$/),
  emparejado: z.string(),
  visto: z.string().nullable(),
  /** Si ya habló cifrado (T-208): desde entonces la PC no lo atiende sin cifrar. Falta en los de antes de T-208. */
  cifrado: z.boolean().default(false),
})
export type CelularGuardado = z.infer<typeof Guardado>

const Archivo = z.object({ celular: Guardado.nullable() })

export interface ArchivoCelular {
  leer(): Promise<CelularGuardado | null>
  guardar(celular: CelularGuardado | null): Promise<void>
}

export function archivoCelular(ruta: string): ArchivoCelular {
  return {
    async leer() {
      let texto: string
      try {
        texto = await readFile(ruta, 'utf8')
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null
        throw e
      }
      // Roto o de otra forma: como sin celular (habrá que emparejar de nuevo); nunca un acceso a medias.
      try {
        return Archivo.parse(JSON.parse(texto)).celular
      } catch {
        return null
      }
    },
    async guardar(celular) {
      await escribirAtomico(ruta, `${JSON.stringify({ celular }, null, 2)}\n`)
    },
  }
}
