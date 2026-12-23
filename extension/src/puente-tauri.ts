// En una app Tauri no entra la extensión (Windows muestra la app con WebView2, no con Chrome ni Edge). El ayudante de
// Tauri (`extension/tauri/iridium_revision.rs`, D-320) mete este archivo en cada página de la app y atiende sus pedidos
// por un protocolo propio, `iridium-revision`: le pasa a Iridium lo que manda, con el origen de la extensión (como el
// proceso principal de Electron, D-073), y le pide la captura con la posición de la ventana en la pantalla.
// Acá va lo que en la extensión hace el service worker (sw.ts › atender): el estado, dejar, la dirección y la cola.
// Tiene que evaluarse antes que el selector: `tauri.ts` lo importa primero.
import type {
  Estado,
  Pedido,
  PedidoComentario,
  RespuestaComentario,
  RespuestaEstado,
  ResultadoDejar,
} from './comun'

declare const __VERSION_EXTENSION__: string

interface OpcionesTauri {
  /** La carpeta de la app (la de `src-tauri`, de cuando se compiló): el proyecto es el que la contiene. */
  carpeta?: string
  /** `false`: sin captura, sin el texto de lo señalado, o apagada al abrir (T-319). Un ayudante viejo no los manda. */
  captura?: boolean
  textoElemento?: boolean
  prendida?: boolean
}

const g = globalThis as unknown as {
  iridiumTauri?: OpcionesTauri
  iridiumFuente?: (archivo: string) => Promise<BufferSource>
  chrome?: Record<string, unknown>
  /** Los llama el ayudante cuando la app prende o apaga la Revisión, y al cargar cada página. */
  iridiumPrender?: () => void
  iridiumApagar?: () => void
  /** Lo mira el selector: con la Revisión apagada, F8 es de la app. */
  iridiumApagada?: boolean
}
const carpeta = g.iridiumTauri?.carpeta || undefined
const conCaptura = g.iridiumTauri?.captura !== false
const conTexto = g.iridiumTauri?.textoElemento !== false
g.iridiumApagada = g.iridiumTauri?.prendida === false
const VERSION = __VERSION_EXTENSION__
const CLAVE_COLA = 'iridium-revision:cola'
const PREFIJO_BORRADOR = 'iridium-revision:'

/**
 * El protocolo propio de la app: en Windows se llama como `http://iridium-revision.localhost/`, o con `https` si la app
 * usa ese esquema (`useHttpsScheme`); en macOS y Linux, `iridium-revision://localhost/`. Se prueba el de la página y,
 * si no contesta, el otro; el que anduvo queda.
 */
const bases = /Windows/.test(navigator.userAgent)
  ? location.protocol === 'https:'
    ? ['https://iridium-revision.localhost', 'http://iridium-revision.localhost']
    : ['http://iridium-revision.localhost', 'https://iridium-revision.localhost']
  : ['iridium-revision://localhost']
let base: string | null = null

async function alAyudante(ruta: string, cuerpo?: unknown, esperaMs = 4000): Promise<Response> {
  let ultimo: unknown = null
  for (const b of base ? [base] : bases) {
    try {
      const res = await fetch(`${b}${ruta}`, {
        method: cuerpo === undefined ? 'GET' : 'POST',
        // Texto y no JSON: así el navegador no pide permiso antes (otro origen que la página).
        headers: cuerpo === undefined ? {} : { 'content-type': 'text/plain' },
        body: cuerpo === undefined ? null : JSON.stringify(cuerpo),
        signal: AbortSignal.timeout(esperaMs),
      })
      base = b
      return res
    } catch (e) {
      ultimo = e
    }
  }
  throw ultimo
}

// ---------- Cola (en el almacenamiento de la página: el ayudante no guarda nada) ----------

/** Lo que sale de la página, o queda en su cola: sin la captura ni el texto, si la app no los permite. */
function limpiar(p: PedidoComentario): PedidoComentario {
  return {
    ...p,
    ...(conCaptura ? {} : { captura: null }),
    ...(conTexto ? {} : { elemento: { ...p.elemento, texto: '' } }),
  }
}

function leerCola(): PedidoComentario[] {
  try {
    const cola = JSON.parse(localStorage.getItem(CLAVE_COLA) ?? '[]') as unknown
    return Array.isArray(cola) ? (cola as PedidoComentario[]) : []
  } catch {
    return []
  }
}

function escribirCola(cola: PedidoComentario[]): void {
  try {
    localStorage.setItem(CLAVE_COLA, JSON.stringify(cola))
  } catch {
    // Lleno (las capturas pesan): se guarda sin las capturas.
    try {
      localStorage.setItem(CLAVE_COLA, JSON.stringify(cola.map((p) => ({ ...p, captura: null }))))
    } catch {
      // Sin lugar: lo que no entra se pierde, como sin cola.
    }
  }
}

function encolar(p: PedidoComentario): number {
  const cola = leerCola().filter((x) => x.id !== p.id)
  // Lo que sale de la cola no se manda a la sesión (sw.ts › encolar).
  cola.push({ ...p, enviar: false })
  escribirCola(cola)
  return cola.length
}

// Lo que esperaba de antes de que la app pidiera ir sin captura o sin texto tampoco los conserva.
if ((!conCaptura || !conTexto) && leerCola().length) escribirCola(leerCola().map(limpiar))

let vaciando: Promise<void> | null = null
/** Manda la cola de a uno y en orden; sale solo lo que Iridium guardó (sw.ts › vaciarCola). */
function vaciarCola(): Promise<void> {
  if (g.iridiumApagada) return Promise.resolve()
  vaciando ??= (async () => {
    try {
      for (const p of leerCola()) {
        let r: RespuestaComentario
        try {
          const res = await alAyudante('/iridium/comentarios', { ...p, enviar: false }, 10_000)
          if (!res.ok) continue
          r = (await res.json()) as RespuestaComentario
        } catch {
          return
        }
        if (r.tipo !== 'guardado') continue
        escribirCola(leerCola().filter((x) => x.id !== p.id))
      }
    } finally {
      vaciando = null
    }
  })()
  return vaciando
}

// ---------- Lo que pide el selector ----------

async function atender(p: Pedido): Promise<unknown> {
  if (p.tipo === 'estado') {
    try {
      const res = await alAyudante('/iridium/estado', { direccion: p.direccion, version: VERSION, carpeta })
      if (!res.ok) return { tipo: 'cerrado' } satisfies Estado
      const estado = (await res.json()) as RespuestaEstado
      void vaciarCola()
      return { tipo: 'abierto', ...estado } satisfies Estado
    } catch {
      return { tipo: 'cerrado' } satisfies Estado
    }
  }
  if (p.tipo === 'capturar') {
    if (!conCaptura) return null
    const r = p.rect
    try {
      const res = await alAyudante(
        `/capturar?x=${Math.round(r.x)}&y=${Math.round(r.y)}&w=${Math.round(r.w)}&h=${Math.round(r.h)}`,
        undefined,
        6000,
      )
      if (!res.ok) return null
      return ((await res.json()) as { captura?: string | null }).captura ?? null
    } catch {
      return null // Sin captura, el comentario se guarda igual (H-R4).
    }
  }
  if (p.tipo === 'direccion') {
    await alAyudante('/iridium/direcciones', { direccion: p.direccion, proyecto: p.proyecto, carpeta }).catch(
      () => {},
    )
    return null
  }
  if (p.tipo === 'dejar') {
    const pedido = limpiar(carpeta ? { ...p.pedido, carpeta } : p.pedido)
    let res: Response
    try {
      res = await alAyudante('/iridium/comentarios', pedido, 10_000)
    } catch {
      return { tipo: 'en-cola', esperando: encolar(pedido) } satisfies ResultadoDejar
    }
    // 502: el ayudante está pero Iridium no contestó (cerrado): a la cola, como en la extensión.
    if (res.status === 502) return { tipo: 'en-cola', esperando: encolar(pedido) } satisfies ResultadoDejar
    if (!res.ok)
      return { tipo: 'error', mensaje: `Iridium no lo pudo guardar (${res.status})` } satisfies ResultadoDejar
    return (await res.json()) as ResultadoDejar
  }
  return null
}

// ---------- El reemplazo de lo poco de `chrome.*` que usa el selector ----------
// WebView2 ya tiene un `chrome` (con `chrome.webview`, que Tauri usa para hablar con su proceso): no se reemplaza, se le
// suman `runtime` y `storage`.

const oyentes: ((mensaje: unknown) => unknown)[] = []
const borrador = (clave: string) => `${PREFIJO_BORRADOR}${clave}`
g.chrome ??= {}
const chromeDeLaPagina = g.chrome
chromeDeLaPagina.runtime = {
  sendMessage: (mensaje: unknown) => atender(mensaje as Pedido),
  getURL: (ruta: string) => ruta,
  getManifest: () => ({ version: VERSION }),
  onMessage: { addListener: (f: (mensaje: unknown) => unknown) => void oyentes.push(f) },
}
chromeDeLaPagina.storage = {
  local: {
    get: async (clave: string) => {
      try {
        return { [clave]: sessionStorage.getItem(borrador(clave)) ?? undefined }
      } catch {
        return {}
      }
    },
    set: async (datos: Record<string, unknown>) => {
      try {
        for (const [k, v] of Object.entries(datos))
          sessionStorage.setItem(borrador(k), String(v).slice(0, 20_000))
      } catch {
        // Sin lugar: el borrador no se guarda.
      }
    },
    remove: async (clave: string) => {
      try {
        sessionStorage.removeItem(borrador(clave))
      } catch {
        // Nada que borrar.
      }
    },
  },
}

g.iridiumFuente = async (archivo) => {
  const res = await alAyudante(`/fuente?f=${encodeURIComponent(archivo)}`)
  if (!res.ok) throw new Error('sin la letra')
  return res.arrayBuffer()
}

g.iridiumPrender = () => {
  if (!g.iridiumApagada) return
  g.iridiumApagada = false
  void vaciarCola()
}
g.iridiumApagar = () => {
  g.iridiumApagada = true
  for (const f of oyentes) f({ tipo: 'salir' })
}

// La cola sale sola al abrir la app y cada minuto, mientras haya algo esperando.
setTimeout(() => void vaciarCola(), 3000)
setInterval(() => {
  if (leerCola().length) void vaciarCola()
}, 60_000)
