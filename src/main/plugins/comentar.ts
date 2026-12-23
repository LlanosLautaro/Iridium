// Comentar un elemento de un plugin con F8 (D-387, `modulos/plugins/diseno-tecnico.md` › Comentar un elemento). En la
// vista propia de un plugin no entra la extensión de la Revisión (es un protocolo propio, con su sesión y sin red):
// Iridium mete el mismo selector en un mundo aislado de esa página, que el código del plugin no ve. De qué plugin y de
// qué proyecto es el comentario lo dice Iridium por la página que lo manda, nunca la página; y el modo comentar lo
// prende solo una tecla de verdad o el botón, no una inventada por el plugin.
import { readFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { ipcMain, type WebContents } from 'electron'
import { MUNDO_COMENTAR } from '../../compartido/mundo-comentar'
import { PedidoComentario, type RespuestaComentario, VERSION_EXTENSION } from '../../compartido/revision'
import type { PluginADespertar } from './anfitrion'

/** Quien guarda el comentario (`app/revision/recibir.ts`). */
export interface GuardaComentarios {
  comentarioDePlugin(ruta: string, plugin: string, pedido: PedidoComentario): Promise<RespuestaComentario>
}

interface Vista {
  wc: WebContents
  p: PluginADespertar
  /** El selector ya está en la página (true), o no se pudo meter (false). */
  puesto: Promise<boolean>
  comentando: boolean
}

const ANCHO_MAXIMO = 1600
/** Lo escrito a medias en una tarjeta: hasta acá. */
const MAX_BORRADOR = 20_000
/** El selector contesta la tecla en su página: se mira cómo quedó un instante después. */
const VERIFICAR_MS = 60

export class ComentarPlugins {
  private vistas = new Map<number, Vista>()
  /** Lo escrito a medias, por plugin y elemento, mientras Iridium esté abierta. */
  private borradores = new Map<string, string>()
  private guarda: GuardaComentarios | null = null

  constructor(
    private readonly o: {
      /** La carpeta de la extensión ya copiada: de ahí salen el selector y sus letras. */
      extension: string
      alCambiar(p: PluginADespertar, comentando: boolean): void
      registrar?(texto: string): void
    },
  ) {
    const de = (e: Electron.IpcMainInvokeEvent) =>
      e.senderFrame === e.sender.mainFrame ? (this.vistas.get(e.sender.id) ?? null) : null
    const clave = (v: Vista, c: unknown) => `${v.p.clave}|${String(c).slice(0, 2000)}`
    ipcMain.handle('plugin-comentar:pedir', (e, p: unknown) => {
      const v = de(e)
      return v ? this.atender(v, p) : null
    })
    ipcMain.handle('plugin-comentar:leer', (e, c: unknown) => {
      const v = de(e)
      return v ? (this.borradores.get(clave(v, c)) ?? null) : null
    })
    ipcMain.handle('plugin-comentar:guardar', (e, datos: unknown) => {
      const v = de(e)
      if (!v || typeof datos !== 'object' || datos === null) return
      for (const [c, t] of Object.entries(datos))
        this.borradores.set(clave(v, c), String(t).slice(0, MAX_BORRADOR))
    })
    ipcMain.handle('plugin-comentar:borrar', (e, c: unknown) => {
      const v = de(e)
      if (v) this.borradores.delete(clave(v, c))
    })
    ipcMain.handle('plugin-comentar:fuente', (e, archivo: unknown) => {
      if (!de(e) || !/^[\w-]+\.woff2$/.test(String(archivo))) return null
      return readFile(join(this.o.extension, 'fuentes', String(archivo))).catch(() => null)
    })
  }

  /** La Revisión ya arrancó: recién ahora hay quien guarde. Sin ella, no se comenta. */
  usar(guarda: GuardaComentarios): void {
    this.guarda = guarda
    for (const v of this.vistas.values()) if (!v.wc.isLoading()) v.puesto = this.meter(v)
  }

  /** Se adjuntó la página de una vista propia a su sección. */
  conectar(wc: WebContents, p: PluginADespertar): void {
    const id = wc.id
    const v: Vista = { wc, p, puesto: Promise.resolve(false), comentando: false }
    this.vistas.set(id, v)
    wc.on('did-finish-load', () => {
      this.marcar(v, false)
      v.puesto = this.meter(v)
    })
    wc.on('before-input-event', (e, tecla) => {
      if (tecla.type !== 'keyDown') return
      if (tecla.key === 'F8') {
        e.preventDefault()
        if (!tecla.isAutoRepeat) void this.alternarVista(v)
      } else if (tecla.key === 'Escape' && v.comentando)
        setTimeout(() => void this.verificar(v), VERIFICAR_MS)
    })
    wc.once('destroyed', () => {
      this.vistas.delete(id)
      this.marcar(v, false)
    })
  }

  /** El botón Comentar de su cabecera. Devuelve false si el plugin no tiene su vista propia abierta. */
  alternar(ruta: string, carpeta: string): boolean {
    const v = [...this.vistas.values()].find(
      (x) => x.p.ruta === ruta && x.p.carpeta === carpeta && !x.wc.isDestroyed(),
    )
    if (!v) return false
    v.wc.focus()
    void this.alternarVista(v)
    return true
  }

  private marcar(v: Vista, comentando: boolean): void {
    if (v.comentando === comentando) return
    v.comentando = comentando
    this.o.alCambiar(v.p, comentando)
  }

  private enSuMundo(v: Vista, codigo: string): Promise<unknown> {
    if (v.wc.isDestroyed()) return Promise.resolve(null)
    return v.wc.executeJavaScriptInIsolatedWorld(MUNDO_COMENTAR, [{ code: codigo }]).catch(() => null)
  }

  private async alternarVista(v: Vista): Promise<void> {
    if (!(await v.puesto)) return
    await this.enSuMundo(v, 'iridiumAlternar()')
    await this.verificar(v)
  }

  /** Si su capa está puesta, se está comentando (Esc con la tarjeta abierta la cierra y sigue). */
  private async verificar(v: Vista): Promise<void> {
    this.marcar(v, (await this.enSuMundo(v, `!!document.querySelector('iridium-revision')`)) === true)
  }

  private async meter(v: Vista): Promise<boolean> {
    if (!this.guarda || v.wc.isDestroyed()) return false
    try {
      const mundo = (codigo: string) =>
        v.wc.executeJavaScriptInIsolatedWorld(MUNDO_COMENTAR, [{ code: codigo }])
      const hay = await mundo(`typeof iridiumPuente + ' ' + typeof iridiumAlternar`)
      if (hay === 'object function') return true
      if (hay !== 'object undefined') throw new Error('la página no tiene su puente')
      const [pagina, selector] = await Promise.all(
        ['pagina', 'inyectado'].map((n) => readFile(join(this.o.extension, 'js', `${n}.js`), 'utf8')),
      )
      const opciones = {
        version: VERSION_EXTENSION,
        proyectoFijo: basename(v.p.ruta),
        teclaAparte: true,
      }
      // Contesta las pistas de React; un plugin no suele tenerlo, y sin respuesta la tarjeta tardaría en salir.
      await v.wc.executeJavaScript(`${pagina}\n;0`)
      await mundo(`globalThis.iridiumOpciones = ${JSON.stringify(opciones)}`)
      await mundo(`${selector}\n;0`)
      return true
    } catch (e) {
      this.o.registrar?.(
        `Plugins: ${v.p.carpeta} — no se puede comentar con F8: ${e instanceof Error ? e.message : String(e)}`,
      )
      return false
    }
  }

  /** Lo que pide el selector: lo mismo que atiende el service worker de la extensión (`extension/src/sw.ts`). */
  private async atender(v: Vista, crudo: unknown): Promise<unknown> {
    const p = (typeof crudo === 'object' && crudo !== null ? crudo : {}) as Record<string, unknown>
    const proyecto = basename(v.p.ruta)
    if (p.tipo === 'estado')
      return { tipo: 'abierto', version: VERSION_EXTENSION, proyecto, proyectos: [proyecto] }
    if (p.tipo === 'capturar') return this.capturar(v, p.rect).catch(() => null)
    if (p.tipo !== 'dejar') return null
    const pedido = PedidoComentario.safeParse(p.pedido)
    if (!pedido.success || !this.guarda) return { tipo: 'error', mensaje: 'Iridium no lo pudo guardar' }
    try {
      return await this.guarda.comentarioDePlugin(v.p.ruta, v.p.carpeta, pedido.data)
    } catch (e) {
      this.o.registrar?.(`Plugins: ${v.p.carpeta} — no se guardó un comentario: ${String(e)}`)
      return { tipo: 'error', mensaje: 'Iridium no lo pudo guardar' }
    }
  }

  private async capturar(v: Vista, crudo: unknown): Promise<string | null> {
    const r = crudo as { x: number; y: number; w: number; h: number } | null
    if (!r || ![r.x, r.y, r.w, r.h].every(Number.isFinite)) return null
    const zoom = v.wc.getZoomFactor()
    let imagen = await v.wc.capturePage({
      x: Math.max(0, Math.round(r.x * zoom)),
      y: Math.max(0, Math.round(r.y * zoom)),
      width: Math.max(1, Math.round(r.w * zoom)),
      height: Math.max(1, Math.round(r.h * zoom)),
    })
    if (imagen.isEmpty()) return null
    if (imagen.getSize().width > ANCHO_MAXIMO) imagen = imagen.resize({ width: ANCHO_MAXIMO })
    return imagen.toDataURL()
  }
}
