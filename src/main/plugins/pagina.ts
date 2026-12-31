// La página de un plugin con código en Electron (frente Plugins, PG-I2; `modulos/plugins/diseno-tecnico.md` › Despertar,
// pedir y dormir › 2 y 3; S-11). Una ventana escondida con el sandbox de Chromium (sin Node), su propia sesión sin nada
// guardado, la red cerrada salvo los orígenes de su ficha, sin permisos, sin ventanas nuevas ni navegación, y un
// protocolo propio (`iridium-plugin://<carpeta>/`) que solo entrega la página, su arranque y los `.js` de su carpeta.
// Lo único que ve el plugin es `$` (`preload/plugin.ts` y el arranque de abajo). Nada fuera de `main/plugins/` toca un
// `webContents` de plugin.
// La vista propia (D-268, `diseno-tecnico.md` › La vista propia): la misma página, con los estilos de Iridium
// (`__iridium.css`) y los archivos de su carpeta, se ve en un `<webview>` de su sección, que el anfitrión adopta.
import { readFile, realpath } from 'node:fs/promises'
import { extname, join, relative, sep } from 'node:path'
import { BrowserWindow, ipcMain, type Session, session, type WebContents } from 'electron'
import tokens from '../../../docs/diseno/tokens.css?raw'
import type { EventoPlugin } from '../../compartido/plugins'
import piezas from '../../renderer/estilos/piezas.css?raw'
import type { AbrirPagina, DesdeLaPagina, Pagina, PluginADespertar } from './anfitrion'

export const ESQUEMA = 'iridium-plugin'

/**
 * El protocolo propio carga módulos (`import`): va en el único `registerSchemesAsPrivileged` de `main/index.ts`, antes de
 * que Electron esté listo (llamarlo dos veces pisa lo de la primera).
 */
export const ESQUEMA_PLUGINS: Electron.CustomScheme = {
  scheme: ESQUEMA,
  privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true },
}

/** El arranque: arma `$` con el puente y carga `plugin.js`. Corre dentro de la página, sin Node. */
const ARRANQUE = `
const puente = window.iridiumPlugin
const manejadores = {}
const limpio = (e) => String((e && (e.stack || e.message)) || e).replace(/^Error: Error invoking remote method '[^']+': (Error: )?/, '')
const pedir = async (pedido) => {
  try { return await puente.pedir(pedido) } catch (e) { throw new Error(limpio(e)) }
}
const $ = {
  leer: (ruta) => pedir({ que: 'leer', ruta }),
  listar: (carpeta = '') => pedir({ que: 'listar', carpeta }),
  mostrar: (piezas) => pedir({ que: 'mostrar', piezas }),
  confirmar: (o) => pedir({ que: 'confirmar', ...(typeof o === 'string' ? { texto: o } : o) }),
  abrir: (ruta) => pedir({ que: 'abrir', ruta }),
  avisar: (texto, estado) => pedir(estado ? { que: 'avisar', texto, estado } : { que: 'avisar', texto }),
  guardar: (clave, valor) => pedir({ que: 'guardar', clave, valor: valor === undefined ? null : valor }),
  recuperar: (clave) => pedir({ que: 'recuperar', clave }),
  portapapeles: () => pedir({ que: 'portapapeles' }),
  al: (evento, fn) => { manejadores[evento] = fn },
  proyecto: null,
}
window.addEventListener('error', (e) => puente.fallo(limpio(e.error || e.message)))
window.addEventListener('unhandledrejection', (e) => puente.fallo(limpio(e.reason)))
puente.alEvento(async (id, e) => {
  try {
    // T-356: volver a verse solo le llega a uno que escucha \`ocultar\`; los demás siguen como estaban, sin redibujarse.
    const fn = e.dato && e.dato.vuelve && !manejadores.ocultar ? null : manejadores[e.evento]
    const r = fn ? await fn(e.dato) : undefined
    const noSabe = !fn && (e.evento === 'ver' || e.evento === 'ocultar')
    puente.terminado(id, null, noSabe ? 'no-sabe' : e.evento === 'ver' && r === false ? 'no-esta' : null)
  } catch (err) {
    puente.terminado(id, limpio(err))
  }
})
try {
  $.proyecto = await pedir({ que: 'proyecto' })
  if ($.proyecto.acceso === 'completo') {
    $.correr = (comando, o = {}) => pedir({ que: 'correr', comando, ...o })
    $.escribir = (ruta, texto) => pedir({ que: 'escribir', ruta, texto })
  }
  // D-373: lo que le pide a su parte de fondo con Node; lo que ella manda sola llega en $.al('fondo', fn).
  if ($.proyecto.fondo) $.fondo = (dato) => pedir({ que: 'fondo', dato: dato === undefined ? null : dato })
  const m = await import('./plugin.js')
  if (typeof m.default !== 'function') throw new Error('plugin.js no exporta su función: export default function ($) { … }')
  await m.default($)
  puente.listo()
} catch (e) {
  puente.fallo('Al cargar: ' + limpio(e))
}
`

function paginaHtml(): string {
  return `<!doctype html><html lang="es"><meta charset="utf-8"><title>plugin</title><link rel="stylesheet" href="./__iridium.css"><body></body><script type="module" src="./__arranque.js"></script></html>`
}

/**
 * Los estilos de Iridium para la página (D-268): los tokens y las piezas tal cual, con la base de la ventana (el fondo,
 * la letra, el foco, el desplazamiento). Con sus clases (`boton`, `fila`, `filas con-lineas`, `senal verde`…) una
 * vista propia se ve como el resto de la app.
 */
const BASE = `
* { box-sizing: border-box; margin: 0; }
html, body { min-height: 100%; }
body { background: var(--fondo); color: var(--texto); font: 400 var(--tam-base) / 1.5 var(--ui); font-variant-numeric: tabular-nums; padding: var(--esp-5) var(--esp-6) var(--esp-7); }
::selection { background: var(--seleccion); color: var(--texto); }
:focus-visible { outline: 1px solid var(--texto); outline-offset: -1px; }
* { scrollbar-width: thin; scrollbar-color: var(--borde-fuerte) transparent; }
a { color: var(--enlace); }
img, svg { max-width: 100%; }
`
export const ESTILOS_IRIDIUM = `${tokens}\n${BASE}\n${piezas}`

/** Lo que entrega el protocolo de la carpeta de un plugin, por extensión. Lo demás no se entrega. */
const TIPOS: Record<string, string> = {
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
}

/** La partición de la sesión de un plugin: la red aprobada va en el nombre (si cambia, es otra sesión). */
export function particionDe(p: PluginADespertar): string {
  return `plugin:${hashCorto(p.ruta)}:${p.carpeta}:${hashCorto(p.red.join(' '))}`
}

/** La política de contenido de su página: solo su protocolo, y a la red solo lo de su ficha. */
export function politicaDe(red: readonly string[]): string {
  const r = red.join(' ')
  return [
    "default-src 'none'",
    `script-src ${ESQUEMA}:`,
    `style-src ${ESQUEMA}: 'unsafe-inline'`,
    `img-src ${ESQUEMA}: data: blob:${r ? ` ${r}` : ''}`,
    `font-src ${ESQUEMA}: data:`,
    `connect-src ${r || "'none'"}`,
  ].join('; ')
}

/** Las páginas abiertas, por el `webContents` que las tiene: lo que llega se atribuye por quién lo manda, nunca por lo que dice. */
const paginas = new Map<number, DesdeLaPagina>()
let canales = false

function registrarCanales(): void {
  if (canales) return
  canales = true
  ipcMain.handle('plugin:pedir', (e, pedido: unknown) => {
    const d = paginas.get(e.sender.id)
    if (!d) throw new Error('no es una página de plugin')
    return d.pedir(pedido)
  })
  ipcMain.on('plugin:listo', (e) => paginas.get(e.sender.id)?.listo())
  ipcMain.on('plugin:fallo', (e, motivo: unknown) =>
    paginas.get(e.sender.id)?.fallo(String(motivo).slice(0, 4000)),
  )
  ipcMain.on('plugin:terminado', (e, id: unknown, error: unknown, ver: unknown) => {
    if (typeof id !== 'number') return
    paginas
      .get(e.sender.id)
      ?.terminado(
        id,
        error === null ? null : String(error).slice(0, 4000),
        ver === 'no-sabe' || ver === 'no-esta' ? ver : undefined,
      )
  })
}

const sesionesListas = new WeakMap<Session, Promise<void>>()

/**
 * Un proxy que no existe: lo que no sea de `red` y se salte `webRequest` (WebRTC, que no pasa por ahí) va a él y no
 * llega a ningún lado. Lo de `red` va directo; `<-loopback>` hace que la propia PC también pase por el proxy.
 */
export const PROXY_CERRADO = 'http://127.0.0.1:9'

export function reglasProxy(red: readonly string[]): Electron.ProxyConfig {
  return {
    mode: 'fixed_servers',
    proxyRules: PROXY_CERRADO,
    proxyBypassRules: ['<-loopback>', ...red].join(','),
  }
}

/** Un archivo de la carpeta del plugin (`.js`), sin salir de ella ni por un enlace. */
async function dentroDelPlugin(dir: string, ruta: string): Promise<string | null> {
  try {
    const base = await realpath(dir)
    const real = await realpath(join(dir, ...ruta.split('/').filter(Boolean)))
    const rel = relative(base, real)
    if (rel === '' || rel.startsWith('..') || rel.includes(`..${sep}`) || /^[a-z]:/i.test(rel)) return null
    return real
  } catch {
    return null
  }
}

function prepararSesion(s: Session, p: PluginADespertar): Promise<void> {
  const ya = sesionesListas.get(s)
  if (ya) return ya
  const lista = s.setProxy(reglasProxy(p.red))
  sesionesListas.set(s, lista)
  const csp = politicaDe(p.red)
  s.protocol.handle(ESQUEMA, async (pedido) => {
    const url = new URL(pedido.url)
    const cabeceras = { 'content-security-policy': csp }
    if (url.hostname !== p.carpeta) return new Response('', { status: 404 })
    if (url.pathname === '/' || url.pathname === '/__pagina.html')
      return new Response(paginaHtml(), {
        headers: { ...cabeceras, 'content-type': 'text/html; charset=utf-8' },
      })
    if (url.pathname === '/__arranque.js')
      return new Response(ARRANQUE, {
        headers: { ...cabeceras, 'content-type': 'text/javascript; charset=utf-8' },
      })
    if (url.pathname === '/__iridium.css')
      return new Response(ESTILOS_IRIDIUM, {
        headers: { ...cabeceras, 'content-type': 'text/css; charset=utf-8' },
      })
    const tipo = TIPOS[extname(url.pathname).toLowerCase()]
    if (!tipo) return new Response('', { status: 404 })
    const archivo = await dentroDelPlugin(p.dir, decodeURIComponent(url.pathname))
    if (!archivo) return new Response('', { status: 404 })
    try {
      return new Response(await readFile(archivo), {
        headers: { ...cabeceras, 'content-type': tipo, 'cache-control': 'no-store' },
      })
    } catch {
      return new Response('', { status: 404 })
    }
  })
  // La red: solo su protocolo y los orígenes de su ficha (diseño técnico › Seguridad).
  const permitidos = new Set(p.red.map((o) => o.toLowerCase()))
  s.webRequest.onBeforeRequest((d, responder) => {
    let ok = false
    try {
      const u = new URL(d.url)
      ok = u.protocol === `${ESQUEMA}:` || permitidos.has(u.origin.toLowerCase())
    } catch {
      ok = false
    }
    responder({ cancel: !ok })
  })
  s.setPermissionRequestHandler((_w, _permiso, responder) => responder(false))
  s.setPermissionCheckHandler(() => false)
  return lista
}

/**
 * Abre las páginas de plugins con Electron. `preload` es `out/preload/plugin.cjs`; `particion`, cómo se llama la sesión
 * de cada uno (sin `persist:`: no guarda nada en el disco).
 */
export function abrirPaginaElectron(preload: string): AbrirPagina {
  registrarCanales()
  return (p, desde) => {
    // La red aprobada va en el nombre: si cambia, es otra sesión (la de antes quedó armada con la red vieja).
    const ses = session.fromPartition(particionDe(p), { cache: false })
    const sesionLista = prepararSesion(ses, p)
    const v = new BrowserWindow({
      show: false,
      width: 400,
      height: 300,
      skipTaskbar: true,
      webPreferences: {
        sandbox: true,
        contextIsolation: true,
        nodeIntegration: false,
        webSecurity: true,
        session: ses,
        preload,
        devTools: false,
        spellcheck: false,
        backgroundThrottling: false,
      },
    })
    const wc: WebContents = v.webContents
    const id = wc.id
    vigilar(wc, desde)
    v.on('closed', () => paginas.delete(id))
    // Sin su red cerrada, no carga: antes una falla que un plugin con salida libre.
    sesionLista.then(
      () => {
        if (!v.isDestroyed()) v.loadURL(`${ESQUEMA}://${p.carpeta}/__pagina.html`).catch(() => {})
      },
      (e: unknown) => desde.fallo(`no se pudo cerrar su red: ${e instanceof Error ? e.message : String(e)}`),
    )
    const pagina: Pagina = {
      enviar: (n: number, e: EventoPlugin) => {
        if (!wc.isDestroyed()) wc.send('plugin:evento', n, e)
      },
      cerrar: () => {
        paginas.delete(id)
        if (!v.isDestroyed()) v.destroy()
      },
      frenar: () => {
        paginas.delete(id)
        if (!wc.isDestroyed()) wc.forcefullyCrashRenderer()
        if (!v.isDestroyed()) v.destroy()
      },
    }
    return pagina
  }
}

/** Lo de toda página de plugin, escondida o en su sección: de quién es lo que manda, sin salir ni navegar. */
function vigilar(wc: WebContents, desde: DesdeLaPagina): void {
  paginas.set(wc.id, desde)
  // WebRTC no pasa por `webRequest` ni por la CSP: sin UDP, y lo de TCP va al proxy cerrado (prueba de calidad).
  wc.setWebRTCIPHandlingPolicy('disable_non_proxied_udp')
  wc.setWindowOpenHandler(() => ({ action: 'deny' }))
  wc.on('will-navigate', (e) => e.preventDefault())
  wc.on('will-redirect', (e) => e.preventDefault())
  wc.on('render-process-gone', (_e, d) => {
    if (d.reason !== 'clean-exit') desde.fallo(`su página se cayó (${d.reason})`)
  })
  wc.on('did-fail-load', (_e, codigo, texto, _url, principal) => {
    if (principal && codigo !== -3) desde.fallo(`Al cargar: ${texto} (${codigo})`)
  })
}

/** Dónde se ve la página de una vista propia: la partición de su sesión y su dirección. */
export interface VistaPlugin {
  particion: string
  src: string
}

/**
 * Las vistas propias (D-268): la sección pide la suya (`preparar`), monta un `<webview>` con esa partición y esa
 * dirección, y el proceso principal lo acepta solo si estaba esperado (`aceptar`, en `will-attach-webview`), con el
 * preload de plugins y el sandbox forzados. Al adjuntarse (`adjuntado`), el anfitrión lo adopta (`alAdoptar`).
 */
export function vistasDePlugins(
  preload: string,
  alAdoptar: (p: PluginADespertar, abrir: AbrirPagina) => void,
  /** El anfitrión la cerró con el `webview` todavía montado (se recargó, Reintentar): la sección lo vuelve a montar. */
  alCerrarVista: (p: PluginADespertar) => void,
  /** Se adjuntó la página de una vista propia: F8 comenta en ella (`comentar.ts`, D-387). */
  alAdjuntar: (wc: WebContents, p: PluginADespertar) => void = () => {},
): {
  preparar(p: PluginADespertar): Promise<VistaPlugin>
  esDePlugin(particion: string | undefined): boolean
  aceptar(prefs: Electron.WebPreferences, params: Record<string, string>): boolean
  adjuntado(wc: WebContents): boolean
} {
  registrarCanales()
  /** Lo esperado, por sesión: cada `preparar` deja uno; el `webview` que llega con esa sesión lo usa. */
  const esperadas = new Map<Session, { p: PluginADespertar; src: string }>()
  return {
    async preparar(p) {
      const particion = particionDe(p)
      const ses = session.fromPartition(particion, { cache: false })
      await prepararSesion(ses, p)
      const src = `${ESQUEMA}://${p.carpeta}/__pagina.html`
      esperadas.set(ses, { p, src })
      return { particion, src }
    },
    esDePlugin: (particion) => typeof particion === 'string' && particion.startsWith('plugin:'),
    aceptar(prefs, params) {
      const particion = params.partition ?? ''
      if (!particion.startsWith('plugin:')) return false
      const ses = session.fromPartition(particion, { cache: false })
      const e = esperadas.get(ses)
      if (!e || params.src !== e.src) return false
      prefs.preload = preload
      prefs.sandbox = true
      prefs.contextIsolation = true
      prefs.nodeIntegration = false
      prefs.nodeIntegrationInSubFrames = false
      prefs.webSecurity = true
      prefs.devTools = false
      prefs.spellcheck = false
      // Con Iridium tapado por otra ventana (se copia desde el navegador), Chromium espaciaría sus relojes hasta uno por
      // minuto y un plugin que mira algo seguido (Enlaces) tardaría en enterarse (T-283).
      prefs.backgroundThrottling = false
      return true
    },
    adjuntado(wc) {
      const e = esperadas.get(wc.session)
      if (!e) return false
      esperadas.delete(wc.session)
      // El tamaño de letra de Iridium (Ctrl+= y los demás los atiende la ventana).
      const zoom = wc.hostWebContents?.getZoomFactor() ?? 1
      wc.on('did-finish-load', () => {
        if (!wc.isDestroyed()) wc.setZoomFactor(zoom)
      })
      alAdjuntar(wc, e.p)
      alAdoptar(e.p, (_p, desde) => {
        vigilar(wc, desde)
        let cerrada = false
        const cerrar = (motivo?: string) => {
          if (cerrada) return
          cerrada = true
          paginas.delete(wc.id)
          if (motivo !== undefined && motivo !== 'pasó a su sección' && !wc.isDestroyed()) alCerrarVista(e.p)
        }
        wc.once('destroyed', () => {
          if (cerrada) return
          cerrar()
          desde.cerrada()
        })
        return {
          enviar: (n: number, ev: EventoPlugin) => {
            if (!wc.isDestroyed()) wc.send('plugin:evento', n, ev)
          },
          // El `webview` es de la sección: se cierra cuando se desmonta. Acá, que no reciba ni mande más nada.
          cerrar,
          // Frenado, su página queda caída: la sección muestra el error con Reintentar, que lo vuelve a montar.
          frenar: () => {
            cerrar()
            if (!wc.isDestroyed()) wc.forcefullyCrashRenderer()
          },
        }
      })
      return true
    },
  }
}

function hashCorto(texto: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.toLowerCase().charCodeAt(i), 16777619)
  return (h >>> 0).toString(16)
}
