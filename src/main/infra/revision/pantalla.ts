// La captura de un rectángulo de la pantalla para la Revisión en una app Tauri (D-320): la app no tiene cómo capturar
// su propia ventana sin sumar bibliotecas, así que le pasa a Iridium dónde está el elemento, en píxeles reales de
// Windows, e Iridium lo saca de la pantalla con lo que trae Electron.
import { desktopCapturer, screen } from 'electron'
import type { PedidoCaptura, RespuestaCaptura } from '../../../compartido/revision'
import { recorteEnPantalla } from '../../core/revision/pantalla'

/** La captura no pasa de este ancho, como en la extensión y el ayudante de Electron. */
const ANCHO_MAXIMO = 1600

/** Saca el rectángulo de la pantalla; null si no se pudo (el comentario se guarda igual, sin captura). */
export async function capturarPantalla(real: PedidoCaptura): Promise<RespuestaCaptura> {
  try {
    const dip =
      process.platform === 'win32'
        ? screen.screenToDipRect(null, { x: real.x, y: real.y, width: real.w, height: real.h })
        : { x: real.x, y: real.y, width: real.w, height: real.h }
    const pantallas = screen.getAllDisplays()
    const r = recorteEnPantalla(real, dip, pantallas)
    if (!r) return { captura: null }
    const p = pantallas.find((d) => d.id === r.pantalla)
    if (!p) return { captura: null }
    const tamano = {
      width: Math.round(p.bounds.width * p.scaleFactor),
      height: Math.round(p.bounds.height * p.scaleFactor),
    }
    const fuentes = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: tamano })
    const fuente =
      fuentes.find((f) => f.display_id === String(r.pantalla)) ??
      (fuentes.length === 1 ? fuentes[0] : undefined)
    if (!fuente || fuente.thumbnail.isEmpty()) return { captura: null }
    let imagen = fuente.thumbnail.crop({ x: r.x, y: r.y, width: r.w, height: r.h })
    if (imagen.isEmpty()) return { captura: null }
    if (imagen.getSize().width > ANCHO_MAXIMO) imagen = imagen.resize({ width: ANCHO_MAXIMO })
    return { captura: imagen.toDataURL() }
  } catch {
    return { captura: null }
  }
}
