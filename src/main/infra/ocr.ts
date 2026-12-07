// El texto de las capturas de la Tienda (T-182, D-295): lo lee el OCR de Windows con `recursos/tienda/ocr.ps1` por
// Windows PowerShell 5.1, todas las capturas en una sola llamada (cargar el OCR tarda unos 0,3 s; cada captura, unos
// 30 ms; S-12). El OCR se equivoca: lo que encuentra el repaso en una captura solo avisa. Sin OCR (otro Windows, un
// PowerShell que no lo carga), se dice y se sigue.
import { execFile } from 'node:child_process'
import { join } from 'node:path'
import { type Hallazgo, type Regla, repasar } from '../core/repaso'

const TIEMPO_OCR_MS = 60_000

export type LecturaDeCapturas =
  | { disponible: true; textos: { imagen: string; texto: string }[]; sinLeer: string[] }
  | { disponible: false; motivo: string }

/** Dónde está el script: en la app armada, en sus recursos; sin armar, en `recursos/tienda/`. */
export function rutaDelOcr(o: { armada: boolean; recursos: string; app: string }): string {
  return o.armada ? join(o.recursos, 'tienda', 'ocr.ps1') : join(o.app, 'recursos', 'tienda', 'ocr.ps1')
}

/** Lo que devuelve el script, revisado: nunca confía en la forma de lo que llega. */
export function leerSalidaDelOcr(
  salida: string,
): { imagen: string; texto?: string; error?: string }[] | null {
  try {
    const datos = JSON.parse(salida.trim()) as { capturas?: unknown }
    if (!Array.isArray(datos.capturas)) return null
    return datos.capturas
      .filter((c): c is Record<string, unknown> => typeof c === 'object' && c !== null)
      .filter((c) => typeof c.imagen === 'string')
      .map((c) => ({
        imagen: c.imagen as string,
        ...(typeof c.texto === 'string' ? { texto: c.texto } : {}),
        ...(typeof c.error === 'string' || typeof c.texto !== 'string'
          ? { error: String(c.error ?? '') }
          : {}),
      }))
  } catch {
    return null
  }
}

/** Lee el texto de las capturas. `script` es la ruta de `ocr.ps1` (`rutaDelOcr`). */
export function leerCapturas(imagenes: string[], script: string): Promise<LecturaDeCapturas> {
  if (process.platform !== 'win32')
    return Promise.resolve({ disponible: false, motivo: 'El OCR de las capturas es de Windows' })
  if (!imagenes.length) return Promise.resolve({ disponible: true, textos: [], sinLeer: [] })
  return new Promise((resolve) => {
    execFile(
      // Windows PowerShell 5.1: con PowerShell 7 el OCR no carga.
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', script, ...imagenes],
      { encoding: 'utf8', windowsHide: true, timeout: TIEMPO_OCR_MS, maxBuffer: 16 * 1024 * 1024 },
      (error, salida) => {
        const capturas = leerSalidaDelOcr(salida ?? '')
        if (error || !capturas) {
          resolve({ disponible: false, motivo: 'Esta PC no pudo leer el texto de las capturas' })
          return
        }
        resolve({
          disponible: true,
          textos: capturas.flatMap((c) =>
            c.texto !== undefined ? [{ imagen: c.imagen, texto: c.texto }] : [],
          ),
          sinLeer: capturas.filter((c) => c.texto === undefined).map((c) => c.imagen),
        })
      },
    )
  })
}

/**
 * El repaso de las capturas: su texto pasa por las mismas reglas, pero solo avisa (`frena: false`). `nombre` da cómo
 * se llama cada captura en el resultado («captura-1.png»), sin su ruta en la PC.
 */
export async function repasarCapturas(o: {
  imagenes: string[]
  script: string
  reglas: Regla[]
  nombre: (imagen: string) => string
}): Promise<{ hallazgos: Hallazgo[]; ocr: boolean; motivo?: string }> {
  const lectura = await leerCapturas(o.imagenes, o.script)
  if (!lectura.disponible) return { hallazgos: [], ocr: false, motivo: lectura.motivo }
  return {
    hallazgos: repasar(
      lectura.textos.map((t) => ({ archivo: o.nombre(t.imagen), texto: t.texto, frena: false })),
      o.reglas,
    ),
    ocr: true,
  }
}
