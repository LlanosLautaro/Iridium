// Los programas de los encargos (T-339, D-414; `docs/modulos/paralelo/encargos.md` › PA-I15): de la lista de procesos
// de Windows, cuáles son de uno que lanzó Iridium y qué motor abrió otro. Sin disco ni Windows: recibe la lista.
import { mismoProyecto, type Programa } from './encargos'

export interface Proceso {
  pid: number
  /** El número de quien lo lanzó, aunque ya no esté. */
  padre: number
  /** Cuándo nació (ms); 0 si Windows no lo dijo. */
  nacio: number
  nombre: string
  /** Cómo se lanzó; solo de los que hace falta (`CON_COMANDO`). */
  comando?: string
}

/** De cuáles se pide cómo se lanzaron: los motores y los que a veces quedan de fondo. */
export const CON_COMANDO = '^(unrealeditor|ue4editor|godot|dotnet|msbuild|java|git)'

/** Lo que queda abierto a propósito después de compilar o de abrir un motor, para la próxima: no es trabajo de nadie. */
const DE_FONDO = new Set([
  'conhost.exe',
  'openconsole.exe',
  'mspdbsrv.exe',
  'vctip.exe',
  'vbcscompiler.exe',
  'zenserver.exe',
  'unrealtraceserver.exe',
  'adb.exe',
])
const COMANDO_DE_FONDO = /\/nodemode:|fsmonitor--daemon|GradleDaemon|VBCSCompiler/i

const deFondo = (p: Proceso) => DE_FONDO.has(p.nombre.toLowerCase()) || COMANDO_DE_FONDO.test(p.comando ?? '')

/** Las dos formas de leer la hora de un proceso redondean distinto. */
const MISMA_HORA_MS = 2
/** Entre que un programa termina y queda escrita su marca. */
const MARGEN_FIN_MS = 5_000

type Cual = { pid: number; nacio: number }
const esEl = (p: Proceso | undefined, c: Cual): boolean =>
  p !== undefined && p.nacio > 0 && Math.abs(p.nacio - c.nacio) <= MISMA_HORA_MS

/**
 * Lo que sigue abierto de un programa: él y los que lanzó, también los que quedaron cuando él terminó. Un número que
 * Windows volvió a usar no cuenta, ni lo que haya lanzado su dueño nuevo. `fin`: cuándo dejó su marca, si la dejó.
 */
export function abiertosDe(
  p: Pick<Programa, 'pid' | 'nacio' | 'hijos'>,
  procesos: readonly Proceso[],
  fin?: number,
): { raiz: boolean; hijos: Proceso[] } {
  const porPid = new Map(procesos.map((x) => [x.pid, x]))
  const porPadre = new Map<number, Proceso[]>()
  for (const x of procesos) porPadre.set(x.padre, [...(porPadre.get(x.padre) ?? []), x])
  const hijos = new Map<number, Proceso>()
  const mirados = new Set<number>()
  const faltan: (Cual & { hasta?: number })[] = [
    { pid: p.pid, nacio: p.nacio, ...(fin === undefined ? {} : { hasta: fin + MARGEN_FIN_MS }) },
    ...p.hijos,
  ]
  for (let c = faltan.pop(); c; c = faltan.pop()) {
    if (mirados.has(c.pid)) continue
    mirados.add(c.pid)
    const ahora = porPid.get(c.pid)
    const vive = esEl(ahora, c)
    if (ahora && vive && c.pid !== p.pid) {
      if (deFondo(ahora)) continue
      hijos.set(c.pid, ahora)
    }
    for (const h of porPadre.get(c.pid) ?? []) {
      if (h.pid === c.pid || h.nacio === 0 || h.nacio < c.nacio - MISMA_HORA_MS) continue
      // El número ya es de otro: lo que nació después de ese otro es suyo.
      if (!vive && ahora && h.nacio >= ahora.nacio) continue
      if (!vive && c.hasta !== undefined && h.nacio > c.hasta) continue
      if (h.pid !== p.pid && !deFondo(h)) faltan.push({ pid: h.pid, nacio: h.nacio })
    }
  }
  return { raiz: esEl(porPid.get(p.pid), p), hijos: [...hijos.values()] }
}

/** El motor que es un proceso, o null. */
export function motorDe(nombre: string): 'Unreal' | 'Godot' | null {
  if (/^(unrealeditor|ue4editor)(-[\w-]+)?\.exe$/i.test(nombre)) return 'Unreal'
  return /^godot.*\.exe$/i.test(nombre) ? 'Godot' : null
}

/** La carpeta que abrió un motor, si lo dice cómo se lanzó con una ruta entera. */
export function carpetaDelMotor(comando: string): string | null {
  const archivo = /([a-z]:[\\/][^":*?<>|]*[\\/])[^":*?<>|\\/]+\.(?:uproject|godot)\b/i.exec(comando)?.[1]
  const r = /--path(?:\s+|=)(?:"([^"]+)"|(\S+))/i.exec(comando)
  const carpeta = archivo ?? r?.[1] ?? r?.[2]
  if (!carpeta || !/^[a-z]:[\\/]/i.test(carpeta)) return null
  return carpeta.replace(/\//g, '\\').replace(/\\+$/, '')
}

/** Los Unreal y Godot que no salieron de un programa de Iridium: son del usuario y nadie los cierra. */
export function motoresAjenos(
  procesos: readonly Proceso[],
  propios: ReadonlySet<number>,
  proyectos: readonly string[],
): { nombre: string; proyecto?: string; carpeta?: string }[] {
  return procesos.flatMap((p) => {
    const nombre = motorDe(p.nombre)
    if (!nombre || propios.has(p.pid)) return []
    const abre = carpetaDelMotor(p.comando ?? '')
    if (!abre) return [{ nombre }]
    // El más de adentro, si un proyecto está dentro de otro.
    const de = proyectos
      .map((x) => ({ x, raiz: x.replace(/\//g, '\\').replace(/\\+$/, '') }))
      .filter(
        ({ raiz }) => mismoProyecto(raiz, abre) || abre.toLowerCase().startsWith(`${raiz.toLowerCase()}\\`),
      )
      .sort((a, b) => b.raiz.length - a.raiz.length)[0]
    if (!de) return [{ nombre }]
    return [{ nombre, proyecto: de.x, carpeta: abre.slice(de.raiz.length + 1).replace(/\\/g, '/') }]
  })
}
