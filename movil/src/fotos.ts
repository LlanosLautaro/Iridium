// Las fotos de una idea (frente Android, `diseno-tecnico.md` › Mirar y contestar › 3): se achican en el celular antes
// de mandarlas, a 2000 px del lado más largo y en JPEG, para que viajen rápido por la Wi-Fi y no pasen de 5 MB.
import { type FotoCelular, MAXIMO_FOTO_BYTES } from '@iridium/src/compartido/celular'

/** El lado más largo de una foto al mandarla. */
export const LADO_MAXIMO = 2000

/** Una foto lista para mandar, con su vista para la miniatura. */
export interface FotoLista extends FotoCelular {
  /** `data:` para mostrarla. */
  vista: string
}

/** El tamaño al que se achica una foto de `ancho` × `alto`, sin agrandarla nunca. */
export function medidaAchicada(
  ancho: number,
  alto: number,
  lado = LADO_MAXIMO,
): { ancho: number; alto: number } {
  const escala = Math.min(1, lado / Math.max(ancho, alto))
  return { ancho: Math.max(1, Math.round(ancho * escala)), alto: Math.max(1, Math.round(alto * escala)) }
}

async function dibujo(archivo: Blob): Promise<{ fuente: CanvasImageSource; ancho: number; alto: number }> {
  try {
    // Respeta la orientación de la cámara (la foto vertical no sale acostada).
    const b = await createImageBitmap(archivo, { imageOrientation: 'from-image' })
    return { fuente: b, ancho: b.width, alto: b.height }
  } catch {
    const url = URL.createObjectURL(archivo)
    try {
      const img = new Image()
      img.src = url
      await img.decode()
      return { fuente: img, ancho: img.naturalWidth, alto: img.naturalHeight }
    } finally {
      URL.revokeObjectURL(url)
    }
  }
}

/** Achica una foto elegida (de la cámara o la galería); null si no es una imagen que el celular pueda abrir. */
export async function achicarFoto(archivo: Blob): Promise<FotoLista | null> {
  if (!archivo.type.startsWith('image/')) return null
  let d: Awaited<ReturnType<typeof dibujo>>
  try {
    d = await dibujo(archivo)
  } catch {
    return null
  }
  const m = medidaAchicada(d.ancho, d.alto)
  const lienzo = document.createElement('canvas')
  lienzo.width = m.ancho
  lienzo.height = m.alto
  const ctx = lienzo.getContext('2d')
  if (!ctx) return null
  ctx.drawImage(d.fuente, 0, 0, m.ancho, m.alto)
  for (const calidad of [0.85, 0.7, 0.5]) {
    const vista = lienzo.toDataURL('image/jpeg', calidad)
    const base64 = vista.slice(vista.indexOf(',') + 1)
    if ((base64.length * 3) / 4 <= MAXIMO_FOTO_BYTES) return { mime: 'image/jpeg', base64, vista }
  }
  return null
}
