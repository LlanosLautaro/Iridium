// La página de un plugin con código en Electron (frente Plugins, PG-I2; `modulos/plugins/diseno-tecnico.md` › Despertar,
// pedir y dormir › 2 y 3; S-11). Una ventana escondida con el sandbox de Chromium (sin Node), su propia sesión sin nada
// guardado, la red cerrada salvo los orígenes de su ficha, sin permisos, sin ventanas nuevas ni navegación, y un
// protocolo propio (`iridium-plugin://<carpeta>/`) que solo entrega la página, su arranque y los `.js` de su carpeta.
// Lo único que ve el plugin es `$` (`preload/plugin.ts` y el arranque de abajo). Nada fuera de `main/plugins/` toca un
// `webContents` de plugin.
import { readFile, realpath } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'
import { BrowserWindow, ipcMain, type Session, session, type WebContents } from 'electron'
import type { EventoPlugin } from '../../compartido/plugins'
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
  avisar: (texto, estado) => pedir(estado ? { que: 'avisar', texto, estado } : { que: 'avisar', texto }),
  guardar: (clave, valor) => pedir({ que: 'guardar', clave, valor: valor === undefined ? null : valor }),
  recuperar: (clave) => pedir({ que: 'recuperar', clave }),
  al: (evento, fn) => { manejadores[evento] = fn },
  proyecto: null,
}
window.addEventListener('error', (e) => puente.fallo(limpio(e.error || e.message)))
window.addEventListener('unhandledrejection', (e) => puente.fallo(limpio(e.reason)))
puente.alEvento(async (id, e) => {
  try {
    const fn = manejadores[e.evento]
    if (fn) await fn(e.dato)
    puente.terminado(id, null)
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
  const m = await import('./plugin.js')
  if (typeof m.default !== 'function') throw new Error('plugin.js no exporta su función: export default function ($) { … }')
  await m.default($)
  puente.listo()
} catch (e) {
  puente.fallo('Al cargar: ' + limpio(e))
}
`

function paginaHtml(): string {
  return `<!doctype html><meta charset="utf-8"><title>plugin</title><script type="module" src="./__arranque.js"></script>`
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
  ipcMain.on('plugin:terminado', (e, id: unknown, error: unknown) => {
    if (typeof id !== 'number') return
    paginas.get(e.sender.id)?.terminado(id, error === null ? null : String(error).slice(0, 4000))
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
  const csp = [
    "default-src 'none'",
    `script-src ${ESQUEMA}:`,
    `connect-src ${p.red.length > 0 ? p.red.join(' ') : "'none'"}`,
  ].join('; ')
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
    if (!url.pathname.endsWith('.js')) return new Response('', { status: 404 })
    const archivo = await dentroDelPlugin(p.dir, decodeURIComponent(url.pathname))
    if (!archivo) return new Response('', { status: 404 })
    try {
      return new Response(await readFile(archivo, 'utf8'), {
        headers: {
          ...cabeceras,
          'content-type': 'text/javascript; charset=utf-8',
          'cache-control': 'no-store',
        },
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
    const ses = session.fromPartition(
      // La red aprobada va en el nombre: si cambia, es otra sesión (la de antes quedó armada con la red vieja).
      `plugin:${hashCorto(p.ruta)}:${p.carpeta}:${hashCorto(p.red.join(' '))}`,
      { cache: false },
    )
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
    paginas.set(id, desde)
    // WebRTC no pasa por `webRequest` ni por la CSP: sin UDP, y lo de TCP va al proxy cerrado (prueba de calidad).
    wc.setWebRTCIPHandlingPolicy('disable_non_proxied_udp')
    wc.setWindowOpenHandler(() => ({ action: 'deny' }))
    wc.on('will-navigate', (e) => e.preventDefault())
    wc.on('will-redirect', (e) => e.preventDefault())
    wc.on('render-process-gone', (_e, d) => {
      if (d.reason !== 'clean-exit') desde.fallo(`su página se cayó (${d.reason})`)
    })
    wc.on('did-fail-load', (_e, codigo, texto, _url, principal) => {
      if (principal) desde.fallo(`Al cargar: ${texto} (${codigo})`)
    })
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

function hashCorto(texto: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.toLowerCase().charCodeAt(i), 16777619)
  return (h >>> 0).toString(16)
}
