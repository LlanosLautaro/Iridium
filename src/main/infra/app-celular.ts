// La app del celular que la PC tiene para darle (frente Android, AN-I4; `modulos/android/diseno-tecnico.md` › La app se
// pone al día). `movil/armar-apk.mjs` deja en `celular-app/` de los datos de Iridium el APK con su versión en el nombre
// (`Iridium-0.3.0.apk`) y, después, `version.json` con su versión, su número de Android, su tamaño y su huella. Lo que
// se lee acá es solo eso: el nombre del archivo tiene una forma fija y el tamaño tiene que coincidir, así un APK a
// medio copiar o un `version.json` roto valen como «no hay versión para dar», nunca como una a medias.
import { readFile, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { z } from 'zod'
import type { AppCelular } from '../../compartido/celular'

/** El nombre de la carpeta, dentro de los datos de Iridium. */
export const CARPETA_APP_CELULAR = 'celular-app'

const Version = z.object({
  version: z.string().regex(/^\d{1,3}\.\d{1,2}\.\d{1,2}$/),
  codigo: z.number().int().positive(),
  bytes: z.number().int().positive(),
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
  archivo: z.string().regex(/^Iridium-\d{1,3}\.\d{1,2}\.\d{1,2}\.apk$/),
})

export interface ApkEnLaPc {
  app: AppCelular
  /** La ruta del APK, para mandarlo. */
  ruta: string
}

export interface ArchivoAppCelular {
  leer(): Promise<ApkEnLaPc | null>
}

export function archivoAppCelular(carpeta: string): ArchivoAppCelular {
  return {
    async leer() {
      let v: z.infer<typeof Version>
      try {
        v = Version.parse(JSON.parse(await readFile(join(carpeta, 'version.json'), 'utf8')))
      } catch {
        return null
      }
      const ruta = join(carpeta, v.archivo)
      try {
        if ((await stat(ruta)).size !== v.bytes) return null
      } catch {
        return null
      }
      return { app: { version: v.version, codigo: v.codigo, bytes: v.bytes, sha256: v.sha256 }, ruta }
    },
  }
}
