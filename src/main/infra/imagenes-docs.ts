// Las imágenes de los documentos de un proyecto (R-219): Docs, la Bandeja y el chat las muestran desde
// `imagen-doc://<id>/<ruta>`, porque la ventana no lee el disco. Sirve solo imágenes de adentro de la carpeta de un
// proyecto que Iridium ya abrió, con una política sin red.
import { createHash } from 'node:crypto'
import { statSync } from 'node:fs'
import { readFile, realpath, stat } from 'node:fs/promises'
import { extname, isAbsolute, join, normalize, relative } from 'node:path'
import { LIMITE_IMAGEN_BYTES } from '../../compartido/visor'
import { estaDentro } from './diseno/protocolo'

export const ESQUEMA_IMAGEN_DOC = 'imagen-doc'

/** Se registra con los demás en el único `registerSchemesAsPrivileged` de `main/index.ts`. */
export const ESQUEMA_IMAGENES_DOCS = {
  scheme: ESQUEMA_IMAGEN_DOC,
  privileges: { standard: true, supportFetchAPI: false },
}

const TIPOS: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
}

export class ImagenesDeDocs {
  private readonly porId = new Map<string, string>()

  /**
   * Cómo se muestra una imagen de esa carpeta: su dirección, o null si no está, no es una imagen, pesa demasiado o queda
   * afuera. La fecha del archivo va en la dirección: una captura que se rehace se ve nueva.
   */
  de(carpeta: string): (ruta: string) => string | null {
    const base = normalize(carpeta)
    const id = createHash('sha256').update(base.toLowerCase()).digest('hex').slice(0, 12)
    this.porId.set(id, base)
    return (ruta) => {
      const archivo = normalize(isAbsolute(ruta) ? ruta : join(base, ruta))
      if (!estaDentro(base, archivo) || !TIPOS[extname(archivo).toLowerCase()]) return null
      try {
        const s = statSync(archivo)
        if (!s.isFile() || s.size > LIMITE_IMAGEN_BYTES) return null
        const camino = relative(base, archivo).split(/[\\/]/).map(encodeURIComponent).join('/')
        return `${ESQUEMA_IMAGEN_DOC}://${id}/${camino}?v=${Math.round(s.mtimeMs)}`
      } catch {
        return null
      }
    }
  }

  /** La respuesta para `protocol.handle`: la imagen, o un 404. */
  async responder(url: string): Promise<Response> {
    const no = () => new Response('No es una imagen del proyecto', { status: 404 })
    try {
      const u = new URL(url)
      const base = this.porId.get(u.hostname)
      const tipo = TIPOS[extname(u.pathname).toLowerCase()]
      if (u.protocol !== `${ESQUEMA_IMAGEN_DOC}:` || !base || !tipo) return no()
      const archivo = normalize(join(base, decodeURIComponent(u.pathname)))
      // También por su ruta de verdad: un acceso de adentro que apunta afuera no se sirve.
      if (!estaDentro(base, archivo) || !estaDentro(await realpath(base), await realpath(archivo)))
        return no()
      if ((await stat(archivo)).size > LIMITE_IMAGEN_BYTES) return no()
      return new Response(new Uint8Array(await readFile(archivo)), {
        headers: {
          'content-type': tipo,
          'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'",
          'cache-control': 'no-store',
        },
      })
    } catch {
      return no()
    }
  }
}
