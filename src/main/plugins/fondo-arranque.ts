// El arranque de fondo (frente Plugins, PG-I4, D-373; `modulos/plugins/diseno-tecnico.md` › La parte de fondo con Node
// › 2 y 3): lo que corre dentro del proceso de fondo de un plugin. Carga su `fondo.js` (`import()` con su ruta: sirve
// CommonJS y módulos), le arma `$` sobre el puerto con el anfitrión y da el latido cada 2 s desde el mismo hilo (un
// bucle que no suelta lo frena, y el anfitrión lo corta). Con Node entero: lo demás, `fondo.js` lo hace solo.
// Se arma aparte (`electron.vite.config.ts`, otra entrada de `main`) y no importa nada de Iridium: solo tipos.
import { pathToFileURL } from 'node:url'
import type { DesdeFondo, HaciaFondo } from '../../compartido/plugins'

/** El camino con el anfitrión: en Electron, `process.parentPort`; en las pruebas, uno de mentira. */
export interface PuertoFondo {
  alMensaje(fn: (m: unknown) => void): void
  mandar(m: DesdeFondo | { tipo: 'apagado' }): void
}

type Manejador = (dato: unknown) => unknown

/** Pasa un valor a JSON y de vuelta: lo que no se puede (funciones, ciclos) falla acá, no en el anfitrión. */
function comoJson(dato: unknown): unknown {
  const t = JSON.stringify(dato === undefined ? null : dato)
  return t === undefined ? null : JSON.parse(t)
}

function textoDe(e: unknown): string {
  return e instanceof Error ? (e.stack ?? e.message) : String(e)
}

export function arrancarFondo(puerto: PuertoFondo): void {
  const manejadores: Record<string, Manejador> = {}
  const pendientes = new Map<number, { resolver(v: unknown): void; rechazar(e: Error): void }>()
  let siguiente = 1
  let latido: ReturnType<typeof setInterval> | null = null
  let iniciado = false

  const pedir = (pedido: Record<string, unknown>) =>
    new Promise<unknown>((resolver, rechazar) => {
      const id = siguiente++
      pendientes.set(id, { resolver, rechazar })
      puerto.mandar({ tipo: 'pedir', id, pedido })
    })

  const $ = {
    /** `pedido`: lo que pide su pantalla con `$.fondo(dato)`; lo que devuelve es la respuesta. `apagar`: antes de cortarse. */
    al(evento: string, fn: Manejador) {
      if (typeof fn !== 'function') throw new Error(`$.al('${evento}', fn): fn tiene que ser una función`)
      manejadores[evento] = fn
    },
    /** Le manda algo a su pantalla sin que lo pida (le llega en `$.al('fondo', fn)`). */
    pantalla(dato: unknown) {
      puerto.mandar({ tipo: 'pantalla', dato: comoJson(dato) })
    },
    avisar: (texto: string, estado?: string) =>
      pedir(estado ? { que: 'avisar', texto, estado } : { que: 'avisar', texto }),
    guardar: (clave: string, valor: unknown) =>
      pedir({ que: 'guardar', clave, valor: valor === undefined ? null : comoJson(valor) }),
    recuperar: (clave: string) => pedir({ que: 'recuperar', clave }),
    proyecto: null as { nombre: string; carpeta: string } | null,
  }

  const iniciar = async (m: Extract<HaciaFondo, { tipo: 'iniciar' }>) => {
    if (iniciado) return
    iniciado = true
    $.proyecto = m.proyecto
    latido = setInterval(() => puerto.mandar({ tipo: 'latido' }), m.latidoMs)
    try {
      const mod = (await import(pathToFileURL(m.archivo).href)) as { default?: unknown }
      const fn = typeof mod.default === 'function' ? mod.default : typeof mod === 'function' ? mod : null
      if (!fn)
        throw new Error(
          'fondo.js no exporta su función: export default function ($) { … } (o module.exports = function ($) { … })',
        )
      await (fn as (x: typeof $) => unknown)($)
      puerto.mandar({ tipo: 'listo' })
    } catch (e) {
      puerto.mandar({ tipo: 'fallo', motivo: textoDe(e).slice(0, 8000) })
    }
  }

  const atender = async (m: Extract<HaciaFondo, { tipo: 'pedido' }>) => {
    const fn = manejadores.pedido
    try {
      if (!fn) throw new Error("fondo.js no atiende lo que pide su pantalla: falta $.al('pedido', fn)")
      const valor = comoJson(await fn(m.dato))
      puerto.mandar({ tipo: 'respuesta', id: m.id, ok: true, valor })
    } catch (e) {
      puerto.mandar({ tipo: 'respuesta', id: m.id, ok: false, error: textoDe(e).slice(0, 8000) })
    }
  }

  puerto.alMensaje((crudo) => {
    const m = crudo as HaciaFondo
    if (!m || typeof m !== 'object') return
    switch (m.tipo) {
      case 'iniciar':
        void iniciar(m)
        return
      case 'pedido':
        void atender(m)
        return
      case 'respuesta': {
        const e = pendientes.get(m.id)
        if (!e) return
        pendientes.delete(m.id)
        if (m.ok) e.resolver(m.valor ?? null)
        else e.rechazar(new Error(m.error ?? 'Iridium no lo atendió'))
        return
      }
      case 'apagar':
        void (async () => {
          try {
            await manejadores.apagar?.(null)
          } catch {
            // Se corta igual.
          }
          if (latido) clearInterval(latido)
          puerto.mandar({ tipo: 'apagado' })
        })()
        return
    }
  })
}

// En el proceso de fondo de verdad: el puerto es `process.parentPort` de Electron.
const padre = (process as unknown as { parentPort?: Electron.ParentPort }).parentPort
if (padre) {
  // Un error sin atrapar es una caída: se imprime (va al registro) y el proceso termina; el anfitrión la cuenta.
  process.on('uncaughtException', (e) => {
    console.error(textoDe(e))
    process.exit(1)
  })
  process.on('unhandledRejection', (e) => {
    console.error(textoDe(e))
    process.exit(1)
  })
  arrancarFondo({
    alMensaje: (fn) => padre.on('message', (e) => fn(e.data)),
    mandar: (m) => padre.postMessage(m),
  })
}
