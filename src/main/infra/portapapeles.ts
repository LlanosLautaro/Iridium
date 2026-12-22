// Lee del portapapeles de Windows. Una imagen (Q-189), para cuando la ventana no la ve al pegar; y el texto copiado, que
// piden Enlaces y los plugins con "portapapeles": true solo mientras su sección está a la vista (D-365). Solo lee.
import { readFile, stat } from 'node:fs/promises'
import { clipboard } from 'electron'
import type { ImagenDelPortapapeles } from '../../compartido/notas'
import { LIMITE_IMAGEN_BYTES } from '../../compartido/visor'
import { archivoDeImagen, imagenDelFormato, nombreDeFormato } from '../core/portapapeles'

export async function leerImagenDelPortapapeles(): Promise<ImagenDelPortapapeles> {
  const formatos: string[] = []
  for (const item of await clipboard.read()) {
    for (const tipo of item.types) {
      formatos.push(nombreDeFormato(tipo))
      const contenido = await item.getType(tipo)
      if (!(contenido instanceof Blob)) continue
      const mime = imagenDelFormato(tipo)
      if (mime) {
        const datos = Buffer.from(await contenido.arrayBuffer())
        if (datos.length > 0) return { tipo: 'imagen', mime, base64: datos.toString('base64') }
      }
      if (tipo === 'text/uri-list') {
        const archivo = archivoDeImagen(await contenido.text())
        if (archivo && (await stat(archivo.ruta)).size <= LIMITE_IMAGEN_BYTES)
          return {
            tipo: 'imagen',
            mime: archivo.mime,
            base64: (await readFile(archivo.ruta)).toString('base64'),
          }
      }
    }
  }
  return { tipo: 'nada', formatos: [...new Set(formatos)] }
}

/** El texto copiado ahora. Con IRIDIUM_PORTAPAPELES=falso (las pruebas) es `globalThis.portapapeles`: no toca el de la PC. */
export async function leerTextoCopiado(): Promise<string> {
  if (process.env.IRIDIUM_PORTAPAPELES === 'falso')
    return String((globalThis as { portapapeles?: string }).portapapeles ?? '')
  try {
    return await clipboard.readText()
  } catch {
    // Otra app lo tiene tomado (EN-14): no pasa nada.
    return ''
  }
}
