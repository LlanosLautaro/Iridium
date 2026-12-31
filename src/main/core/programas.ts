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
  /** Los bytes que lleva escritos, también lo que les manda a otros procesos. */
  escribio?: number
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

// ── Si avanza o está colgado (T-408) ─────────────────────────────────────────────────────────────────────────────

const MIN = 60_000

/**
 * Los tiempos con los que se decide, medidos en 596 corridas de verdad (diciembre de 2026): con el turno de las pruebas,
 * la mitad tardó un minuto y la más larga 29; con el del motor, 89. La que se colgó llevaba 634.
 */
export interface Plazos {
  /** Pruebas: sin ninguna señal, está colgado. */
  quieto: number
  /** Pruebas: sin nada escrito a la vista pero con algún movimiento, que un programa colgado también puede tener. */
  dudoso: number
  /** Pruebas: escribe y no termina. Se avisa. */
  largo: number
  /** Pruebas: lo más que puede correr, escriba o no. */
  tope: number
  motorQuieto: number
  motorLargo: number
  /** Lo que se lo mira de corrido antes de decidir: al abrir Iridium o al despertar la PC, todavía no se sabe. */
  mirar: number
  /** Más que esto entre dos miradas: la PC durmió. Ese rato no cuenta. */
  salto: number
  /** Cada cuánto se buscan archivos nuevos en su carpeta, si no escribe en su salida. */
  archivos: number
}

export const PLAZOS: Plazos = {
  quieto: 20 * MIN,
  dudoso: 60 * MIN,
  largo: 90 * MIN,
  tope: 240 * MIN,
  motorQuieto: 45 * MIN,
  motorLargo: 180 * MIN,
  mirar: 10 * MIN,
  salto: 5 * MIN,
  archivos: 3 * MIN,
}

/** Los mismos, tantas veces más cortos, para las pruebas con la app abierta. Lo que tarda cada vuelta no cambia. */
export function plazosRapidos(veces: number): Plazos {
  const cortos = Object.fromEntries(
    Object.entries(PLAZOS).map(([k, ms]) => [k, ms / veces]),
  ) as unknown as Plazos
  return { ...cortos, salto: PLAZOS.salto }
}

/** Lo más que se le cree a quien dice cuánto va a tardar. */
export const MAXIMO_MINUTOS = 12 * 60

/** Lo que se sabe de un programa mientras corre. Vive en la memoria: al abrir Iridium se empieza a mirar de nuevo. */
export interface Vigilado {
  /** Desde cuándo se lo mira sin cortes. */
  desde: number
  ultima: number
  /** Cuándo escribió por última vez algo que se ve: su salida o un archivo de su carpeta. */
  avance: number
  /** Hasta cuándo se comprobó que no hubo nada más que `avance`. */
  revisado: number
  /** Su carpeta no se pudo mirar entera: que no haya nada nuevo no prueba nada. */
  aCiegas: boolean
  /** La última vez que escribió en algún lado o abrió otro proceso: puede ser trabajo, o un colgado que late. */
  movio: number
  dormido: number
  /** Cuánto ocupaba su salida. */
  salida: number
  /** Los bytes que llevaba escritos cada proceso. */
  escribio: Map<number, number>
}

export interface Mirada {
  ahora: number
  /** Su archivo de salida: cuándo cambió y cuánto ocupa. */
  salida: { cuando: number; tamano: number }
  /** Los procesos que son suyos y siguen. */
  procesos: readonly Proceso[]
}

/** Lo que un programa quieto escribe igual, en bytes por minuto: mensajes entre sus procesos. */
const LATIDO = 64 * 1024

/** Suma una mirada. `antes`: null la primera vez. */
export function alMirar(
  antes: Vigilado | null,
  p: Pick<Programa, 'nacio'>,
  m: Mirada,
  plazos: Plazos = PLAZOS,
): Vigilado {
  const { ahora, salida, procesos } = m
  const bytes = new Map(procesos.map((x) => [x.pid, x.escribio ?? 0]))
  const nacidos = procesos.map((x) => x.nacio)
  if (!antes) {
    const avance = Math.min(ahora, Math.max(p.nacio, salida.cuando))
    return {
      desde: ahora,
      ultima: ahora,
      avance,
      revisado: avance,
      aCiegas: false,
      movio: Math.min(ahora, Math.max(avance, ...nacidos)),
      dormido: 0,
      salida: salida.tamano,
      escribio: bytes,
    }
  }
  const paso = ahora - antes.ultima
  const durmio = paso > plazos.salto
  // Lo que durmió no es tiempo sin avanzar.
  const corre = durmio ? paso : 0
  const v: Vigilado = {
    ...antes,
    avance: antes.avance + corre,
    revisado: antes.revisado + corre,
    movio: antes.movio + corre,
    ultima: ahora,
    desde: durmio ? ahora : antes.desde,
    dormido: antes.dormido + corre,
    salida: salida.tamano,
    escribio: bytes,
  }
  if (salida.tamano !== antes.salida || salida.cuando > antes.avance)
    v.avance = Math.max(v.avance, salida.tamano !== antes.salida ? ahora : Math.min(ahora, salida.cuando))
  let nuevo = 0
  for (const [pid, n] of bytes) nuevo += Math.max(0, n - (antes.escribio.get(pid) ?? 0))
  if (nuevo > (LATIDO * paso) / MIN) v.movio = ahora
  v.movio = Math.max(v.movio, v.avance, ...nacidos.filter((n) => n <= ahora))
  v.revisado = Math.max(v.revisado, v.avance)
  return v
}

/** Lo que salió de buscar en su carpeta. `cuando`: cuándo se empezó a buscar. */
export function alBuscar(
  v: Vigilado,
  cuando: number,
  r: { archivo: { cuando: number } | null; entero: boolean },
): Vigilado {
  const avance = Math.max(v.avance, Math.min(cuando, r.archivo?.cuando ?? 0))
  return {
    ...v,
    avance,
    movio: Math.max(v.movio, avance),
    revisado: Math.max(v.revisado, cuando, avance),
    aCiegas: !r.entero,
  }
}

export type ComoAnda =
  | { como: 'anda' }
  /** Puede estar colgado: se avisa y no se toca. */
  | { como: 'duda'; porque: string }
  /** Se corta. */
  | { como: 'colgado'; porque: string }

/** «20 min», «10 h 5 min». */
export const enPalabras = (ms: number): string => {
  const min = Math.max(1, Math.floor(ms / MIN))
  const h = Math.floor(min / 60)
  if (!h) return `${min} min`
  return min % 60 ? `${h} h ${min % 60} min` : `${h} h`
}

/**
 * Si un programa avanza, puede estar colgado o lo está. Con el turno del motor nunca se corta: un juego abierto a
 * propósito se ve igual que uno colgado. Que gaste procesador no cuenta: el que se colgó de verdad gastaba uno entero.
 */
export function comoAnda(
  v: Vigilado,
  p: Pick<Programa, 'nacio' | 'turno' | 'minutos' | 'ordenTermino'>,
  plazos: Plazos = PLAZOS,
): ComoAnda {
  const ahora = v.ultima
  if (ahora - v.desde < plazos.mirar) return { como: 'anda' }
  const dicho = (p.minutos ?? 0) * MIN
  const corrio = ahora - p.nacio - v.dormido
  const sinEscribir = v.revisado - v.avance
  const sinMoverse = ahora - v.movio
  const nada = `lleva ${enPalabras(ahora - v.avance)} sin escribir nada`
  const mucho = `corre hace ${enPalabras(corrio)}`
  if (p.turno === 'motor') {
    const quieto = Math.max(plazos.motorQuieto, dicho)
    if (sinEscribir >= quieto && sinMoverse >= quieto) return { como: 'duda', porque: nada }
    return corrio >= Math.max(plazos.motorLargo, dicho * 1.5)
      ? { como: 'duda', porque: mucho }
      : { como: 'anda' }
  }
  if (corrio >= Math.max(plazos.tope, dicho * 2)) return { como: 'colgado', porque: mucho }
  const quieto = Math.max(plazos.quieto, dicho)
  if (sinEscribir >= quieto) {
    // Lo que dejó abierto al terminar puede ser a propósito: a su IA ya se le dijo que lo cierre.
    const seguro = !v.aCiegas && p.ordenTermino === undefined && sinMoverse >= quieto
    const demasiado = !v.aCiegas && sinEscribir >= Math.max(plazos.dudoso, dicho)
    return { como: seguro || demasiado ? 'colgado' : 'duda', porque: nada }
  }
  return corrio >= Math.max(plazos.largo, dicho * 1.5) ? { como: 'duda', porque: mucho } : { como: 'anda' }
}
