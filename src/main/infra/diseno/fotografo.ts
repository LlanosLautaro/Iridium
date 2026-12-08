// La ventana escondida que dibuja una maqueta para su captura (T-170). Sin mostrarse ni sonar, sin Node ni preload, y
// sin salir de la maqueta: no navega ni abre ventanas, y la política de contenido de `maqueta:` no deja pedir nada a la
// red (además, `index.ts` cancela todo pedido suyo que no sea `maqueta:` o `data:`).
import { BrowserWindow, type WebContents } from 'electron'
import { ANCHO_CAPTURA, type Fotografo } from './capturas'

/** El tamaño para el que se dibujan las maquetas, el de las miniaturas vivas (`Miniatura.tsx`). */
const ANCHO_MAQUETA = 1440
const ALTO_MAQUETA = 900

/** Lo más que se espera a que una maqueta cargue y se dibuje. */
const TOPE_MS = 10_000

export class FotografoElectron implements Fotografo {
  private ventana: BrowserWindow | null = null

  /**
   * `miniatura`: JPEG a `ANCHO_CAPTURA` (las de Diseño); `ficha`: PNG al tamaño de la maqueta (1440 × 900), para una
   * captura de la Tienda (T-182). Cada uso tiene su ventana: no se pisan.
   */
  constructor(private readonly como: 'miniatura' | 'ficha' = 'miniatura') {}

  /** Si esa página es la de la ventana escondida (para filtrar sus pedidos). */
  esSuya(wc: WebContents | undefined | null): boolean {
    return !!wc && !!this.ventana && !this.ventana.isDestroyed() && wc.id === this.ventana.webContents.id
  }

  private abrir(): BrowserWindow {
    if (this.ventana && !this.ventana.isDestroyed()) return this.ventana
    const v = new BrowserWindow({
      show: false,
      width: ANCHO_MAQUETA,
      height: ALTO_MAQUETA,
      useContentSize: true,
      skipTaskbar: true,
      focusable: false,
      webPreferences: {
        offscreen: true,
        sandbox: true,
        contextIsolation: true,
        nodeIntegration: false,
        backgroundThrottling: false,
        spellcheck: false,
      },
    })
    v.webContents.setFrameRate(10)
    v.webContents.setAudioMuted(true)
    v.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
    v.webContents.on('will-navigate', (e) => e.preventDefault())
    v.webContents.on('will-attach-webview', (e) => e.preventDefault())
    this.ventana = v
    return v
  }

  async sacar(url: string): Promise<Buffer | null> {
    const v = this.abrir()
    const tope = new Promise<null>((ok) => setTimeout(() => ok(null), TOPE_MS).unref?.())
    const dibujar = async () => {
      await v.loadURL(url)
      // Que termine de dibujar: las letras cargadas y dos cuadros.
      await v.webContents.executeJavaScript(
        'document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))',
      )
      const img = await v.webContents.capturePage()
      if (img.isEmpty()) return null
      if (this.como === 'ficha') {
        const { width } = img.getSize()
        return (width > ANCHO_MAQUETA ? img.resize({ width: ANCHO_MAQUETA, quality: 'best' }) : img).toPNG()
      }
      return img.resize({ width: ANCHO_CAPTURA, quality: 'good' }).toJPEG(82)
    }
    const r = await Promise.race([dibujar().catch(() => null), tope])
    if (r === null) {
      // Si quedó colgada, la próxima empieza con otra ventana.
      this.cerrar()
    }
    return r
  }

  cerrar(): void {
    if (this.ventana && !this.ventana.isDestroyed()) this.ventana.destroy()
    this.ventana = null
  }
}
