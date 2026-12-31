// El perfil del arranque (T-187): con IRIDIUM_PERFIL=<archivo>, graba en qué gasta el procesador el proceso principal
// desde que arranca y lo deja en ese archivo (.cpuprofile) a los IRIDIUM_PERFIL_SEG segundos (30 si no se dice); al
// lado, en `<archivo>.canales.json`, cada pedido de la ventana con cuándo llegó y cuánto tardó en contestarse, y en
// `<archivo>.esperas.json`, lo que el proceso principal espera sin gastar procesador: cada programa que lanzó (git,
// Claude Code) con lo que duró, cada lectura o escritura del disco que tardó 100 ms o más, y cuánto tardó el disco en
// contestar una consulta mínima, segundo a segundo (si sube, las lecturas hacen fila). Solo para medir
// (`tools/medir-arranque.ts`, `tools/medir-instalada.ts`): sin la variable no hace nada.
import { writeFile } from 'node:fs/promises'
import { Session } from 'node:inspector'
import { createRequire, syncBuiltinESMExports } from 'node:module'
import { dirname } from 'node:path'
import { ipcMain } from 'electron'
import { observador } from './programas-aparte'

/** Un pedido de la ventana: el canal, a los cuántos ms del arranque llegó y cuánto tardó (null, sin contestar). */
interface Pedido {
  canal: string
  a: number
  ms: number | null
}

/** Algo que se esperó: un programa lanzado o una operación del disco, cuándo empezó y cuánto duró (null, sin terminar). */
export interface Espera {
  que: string
  dato: string
  a: number
  ms: number | null
}

/** Lo que queda en `<archivo>.esperas.json`. */
export interface EsperasDelArranque {
  programas: Espera[]
  disco: Espera[]
  /** Las operaciones del disco que empezaron en cada segundo. */
  discoPorSegundo: number[]
  /** Lo más que tardó el disco en contestar una consulta mínima, en ms, en cada segundo. */
  filaPorSegundo: number[]
}

const DISCO_LENTO_MS = 100
const corto = (dato: unknown): string => {
  const texto = typeof dato === 'string' ? dato : Array.isArray(dato) ? dato.join(' ') : ''
  return texto.length > 200 ? `${texto.slice(0, 200)}…` : texto
}

/**
 * Anota lo que el proceso principal espera: envuelve las funciones de `node:fs/promises` y `spawn` y `execFile` de
 * `node:child_process` (las que usa la app ya armada las ve por `syncBuiltinESMExports`).
 */
export function anotarEsperas(desde: number, sonda: string): EsperasDelArranque {
  const e: EsperasDelArranque = { programas: [], disco: [], discoPorSegundo: [], filaPorSegundo: [] }
  const ahora = () => Math.round(performance.now() - desde)
  const requerir = createRequire(import.meta.url)
  const fs = requerir('node:fs/promises') as Record<string, unknown>
  const statReal = fs.stat as (ruta: string) => Promise<unknown>
  for (const [nombre, original] of Object.entries(fs)) {
    if (typeof original !== 'function' || nombre === 'watch') continue
    const f = original as (...args: unknown[]) => unknown
    fs[nombre] = (...args: unknown[]) => {
      const a = ahora()
      const s = Math.floor(a / 1000)
      e.discoPorSegundo[s] = (e.discoPorSegundo[s] ?? 0) + 1
      const r = f(...args)
      if (r instanceof Promise) {
        const anotar = () => {
          const ms = ahora() - a
          if (ms >= DISCO_LENTO_MS) e.disco.push({ que: nombre, dato: corto(args[0]), a, ms })
        }
        r.then(anotar, anotar)
      }
      return r
    }
  }
  const procesos = requerir('node:child_process') as Record<string, unknown>
  for (const nombre of ['spawn', 'execFile']) {
    const f = procesos[nombre] as (...args: unknown[]) => { once?: (evento: string, f: () => void) => void }
    procesos[nombre] = (...args: unknown[]) => {
      const espera: Espera = {
        que: nombre,
        dato: `${corto(args[0])} ${corto(args[1])}`.trim(),
        a: ahora(),
        ms: null,
      }
      e.programas.push(espera)
      const hijo = f(...args)
      hijo?.once?.('close', () => {
        espera.ms = ahora() - espera.a
      })
      return hijo
    }
  }
  syncBuiltinESMExports()
  // Los que salen del hilo aparte (T-303): lo que se esperan, sin trabar.
  observador.alLanzar = (programa, args) => {
    const espera: Espera = { que: 'aparte', dato: `${programa} ${corto(args)}`.trim(), a: ahora(), ms: null }
    e.programas.push(espera)
    return () => {
      espera.ms = ahora() - espera.a
    }
  }
  // La fila del disco: una consulta mínima cada 250 ms; lo que tarda de más es lo que esperan las demás lecturas.
  const medir = setInterval(() => {
    const a = ahora()
    const anotar = () => {
      const s = Math.floor(a / 1000)
      e.filaPorSegundo[s] = Math.max(e.filaPorSegundo[s] ?? 0, ahora() - a)
    }
    statReal(sonda).then(anotar, anotar)
  }, 250)
  medir.unref()
  return e
}

export function grabarPerfilDelArranque(): void {
  const archivo = process.env.IRIDIUM_PERFIL
  if (!archivo) return
  const desde = performance.now()
  const esperas = anotarEsperas(desde, dirname(archivo))
  const pedidos: Pedido[] = []
  const registrar = ipcMain.handle.bind(ipcMain)
  ipcMain.handle = (canal, atender) =>
    registrar(canal, async (...args) => {
      const pedido: Pedido = { canal, a: Math.round(performance.now() - desde), ms: null }
      pedidos.push(pedido)
      try {
        return await atender(...args)
      } finally {
        pedido.ms = Math.round(performance.now() - desde - pedido.a)
      }
    })
  const sesion = new Session()
  sesion.connect()
  sesion.post('Profiler.enable', () => sesion.post('Profiler.start'))
  const fin = setTimeout(
    () => {
      void writeFile(`${archivo}.canales.json`, JSON.stringify(pedidos)).catch(() => {})
      void writeFile(`${archivo}.esperas.json`, JSON.stringify(esperas)).catch(() => {})
      sesion.post('Profiler.stop', (error, r) => {
        if (!error) void writeFile(archivo, JSON.stringify(r.profile)).catch(() => {})
        sesion.disconnect()
      })
    },
    (Number(process.env.IRIDIUM_PERFIL_SEG) || 30) * 1000,
  )
  fin.unref()
}
