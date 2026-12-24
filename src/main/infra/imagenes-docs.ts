// Las imágenes de los documentos de un proyecto (R-219): Docs, la Bandeja y el chat las muestran desde
// `imagen-doc://<id>/<ruta>`, porque la ventana no lee el disco. Sirve solo imágenes de adentro de la carpeta de un
// proyecto que Iridium ya abrió, con una política sin red. Una maqueta de Diseño que nombra la IA en el chat (T-322) se
// pide igual, por su `.html`, y vuelve dibujada: nunca su HTML.
import { createHash } from 'node:crypto'
import { statSync } from 'node:fs'
import { readFile, realpath, stat } from 'node:fs/promises'
import { extname, isAbsolute, join, normalize, relative } from 'node:path'
import { LIMITE_IMAGEN_BYTES } from '../../compartido/visor'
import { maquetaEn } from '../core/citado'
import type { ParaMirar } from '../core/visor/markdown'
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

/** Lo que hace falta para mostrar las maquetas de una carpeta (T-322). */
export interface MaquetasDeDocs {
  /** La dirección viva de una (`maqueta://<id>/pantallas/x.html`), relativa a `docs/diseno/`. */
  viva(carpeta: string, archivo: string): string
  /** Su dibujo (JPEG); null si no se pudo. */
  dibujar(carpeta: string, archivo: string): Promise<Buffer | null>
}

export class ImagenesDeDocs {
  private readonly porId = new Map<string, string>()

  constructor(private readonly maquetas?: MaquetasDeDocs) {}

  /**
   * Cómo se muestra una imagen de esa carpeta: su dirección, o null si no está, no es una imagen, pesa demasiado o queda
   * afuera. La fecha del archivo va en la dirección: una captura que se rehace se ve nueva.
   */
  de(carpeta: string): (ruta: string) => string | null {
    const mirar = this.mirar(carpeta)
    return (ruta) => {
      const p = mirar(ruta)
      return p && !p.maqueta ? p.src : null
    }
  }

  /** Lo mismo para lo que nombra la IA en el chat: también una maqueta de `docs/diseno/` (T-322). */
  mirar(carpeta: string): (ruta: string) => ParaMirar | null {
    const base = normalize(carpeta)
    const id = createHash('sha256').update(base.toLowerCase()).digest('hex').slice(0, 12)
    this.porId.set(id, base)
    return (ruta) => {
      const archivo = normalize(isAbsolute(ruta) ? ruta : join(base, ruta))
      if (!estaDentro(base, archivo)) return null
      const rel = relative(base, archivo).split(/[\\/]/).join('/')
      const maqueta = this.maquetas ? maquetaEn(rel) : null
      if (!maqueta && !TIPOS[extname(archivo).toLowerCase()]) return null
      try {
        const s = statSync(archivo)
        if (!s.isFile() || s.size > LIMITE_IMAGEN_BYTES) return null
        const camino = rel.split('/').map(encodeURIComponent).join('/')
        const src = `${ESQUEMA_IMAGEN_DOC}://${id}/${camino}?v=${Math.round(s.mtimeMs)}`
        const viva = maqueta ? this.maquetas?.viva(base, maqueta) : undefined
        return { src, ruta: rel, ...(viva ? { maqueta: viva } : {}) }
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
      if (u.protocol !== `${ESQUEMA_IMAGEN_DOC}:` || !base) return no()
      const camino = decodeURIComponent(u.pathname)
      const maqueta = camino.split(/[\\/]/).includes('..') ? null : maquetaEn(camino.slice(1))
      if (maqueta) {
        const jpg = await this.maquetas?.dibujar(base, maqueta)
        return jpg
          ? new Response(new Uint8Array(jpg), {
              headers: { 'content-type': 'image/jpeg', 'cache-control': 'no-store' },
            })
          : no()
      }
      if (!tipo) return no()
      const archivo = normalize(join(base, camino))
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
