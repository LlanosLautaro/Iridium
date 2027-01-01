// Lo que tiene un guion para terminar siempre (T-432; `referencias/evaluador.md` › Sus guiones terminan siempre):
// anota cada programa apenas lo lanza, cierra todos los anotados al final (también uno que no terminó de abrir) y, si
// uno no se cierra en unos segundos, corta su proceso con lo que haya abierto. Y un tope de tiempo: al cumplirse dice
// en qué paso estaba, cierra todo y sale con error. Solo toca lo anotado, nunca un proceso por su nombre.
// Para abrir Iridium o un navegador, `abiertas.ts`, que los anota solo.
//
//   conTope(5)                                                   // minutos: el doble de lo que tendría que tardar
//   const terminar = alTerminar(() => rm(datos, { … }))          // después de cerrar todo; también si se corta
//   try {
//     enPaso('la grilla')                                        // una línea por paso
//     …
//   } finally {
//     await terminar()
//   }
import { type ChildProcess, execFile, type SpawnOptions, spawn } from 'node:child_process'

/** Algo que el guion abrió: cómo se cierra por las buenas y cómo se corta. */
export interface Abierta {
  /** `true` si ya no corre. */
  termino(): boolean
  cerrar(): Promise<unknown>
  cortar(): Promise<unknown>
}

/** Cuánto se espera a que algo cierre por las buenas antes de cortarlo. */
const PACIENCIA = 5000
/** Cuánto se espera a lo que se estaba abriendo justo al cerrar. */
const ABRIENDO = 10_000

let abiertas: Abierta[] = []
const abriendo = new Set<Promise<unknown>>()
/** Sube con cada cierre: lo que termina de abrirse después de uno se cierra solo. */
let vuelta = 0
let cortado = false

const alCabo = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
/** Espera a `p`, pero no más de `ms`; nunca falla. */
const comoMucho = (p: Promise<unknown>, ms: number) => {
  let reloj: NodeJS.Timeout | undefined
  const tope = new Promise<void>((r) => {
    reloj = setTimeout(r, ms)
  })
  return Promise.race([p.then(() => {}).catch(() => {}), tope]).finally(() => clearTimeout(reloj))
}

export function anotar(a: Abierta): void {
  // Con el tope cumplido no se abre nada más: el guion puede seguir un momento, ya sin sus apps.
  if (cortado) void a.cortar().catch(() => {})
  else abiertas.push(a)
}

/** Lanza algo y lo anota antes de devolverlo. Si mientras abría se cerró todo, lo cierra y falla. */
export function abrirAnotada<T>(lanzar: () => Promise<T>, comoAbierta: (t: T) => Abierta): Promise<T> {
  if (cortado) return Promise.reject(new Error('El guion ya pasó su tope de tiempo.'))
  const mia = vuelta
  const p = lanzar().then(async (t) => {
    const a = comoAbierta(t)
    if (mia !== vuelta) {
      await cerrarUna(a)
      throw new Error('Se cerró todo mientras esto se abría.')
    }
    anotar(a)
    return t
  })
  abriendo.add(p)
  const listo = () => abriendo.delete(p)
  p.then(listo, listo)
  return p
}

async function cerrarUna(a: Abierta): Promise<void> {
  if (a.termino()) return
  await comoMucho(a.cerrar(), PACIENCIA)
  // Recién cerrada, Windows tarda un momento en avisar que el proceso terminó.
  for (let i = 0; i < 10 && !a.termino(); i++) await alCabo(50)
  if (!a.termino()) await comoMucho(a.cortar(), 15_000)
}

/** Cierra todo lo anotado, también lo que se está abriendo en este momento. Nunca falla. */
export async function cerrarAbiertas(): Promise<void> {
  vuelta++
  const suyas = abiertas
  abiertas = []
  await Promise.all([
    ...suyas.map((a) => cerrarUna(a).catch(() => {})),
    ...[...abriendo].map((p) => comoMucho(p, ABRIENDO)),
  ])
}

/** Corta un proceso con todo lo que abrió. */
export const cortarArbol = (pid: number | undefined) =>
  new Promise<void>((listo) => {
    if (!pid) return listo()
    if (process.platform !== 'win32') {
      try {
        process.kill(pid, 'SIGKILL')
      } catch {
        // Ya no estaba.
      }
      return listo()
    }
    execFile('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true, timeout: 10_000 }, () =>
      listo(),
    )
  })

export const terminoProceso = (p: ChildProcess) => p.exitCode !== null || p.signalCode !== null

/** Anota un programa recién lanzado con `spawn`: al cerrar se corta con lo que haya abierto. */
export function anotarProceso<P extends ChildProcess>(p: P): P {
  anotar({
    termino: () => !p.pid || terminoProceso(p),
    cerrar: () => cortarArbol(p.pid),
    cortar: () => cortarArbol(p.pid),
  })
  return p
}

/**
 * Corre un programa anotado y espera a que termine; devuelve con qué código. A diferencia de `spawnSync`, deja que el
 * tope de tiempo del guion lo corte. `alSalir` recibe lo que escribe, si no va a otro lado.
 */
export function correr(
  comando: string,
  args: string[],
  { alSalir, ...opciones }: SpawnOptions & { alSalir?: (texto: string) => void } = {},
): Promise<number | null> {
  return new Promise((listo, mal) => {
    const p = anotarProceso(spawn(comando, args, { windowsHide: true, ...opciones }))
    for (const salida of [p.stdout, p.stderr]) salida?.on('data', (d) => alSalir?.(String(d)))
    p.once('error', mal)
    p.once('close', listo)
  })
}

// ── El paso y el tope ──

const empezo = Date.now()
let paso = 'empezar'
const segundos = () => `${Math.round((Date.now() - empezo) / 1000)} s`

/** Anota en qué va el guion, para decirlo si se corta. `callado`: el guion ya lo escribe por su cuenta. */
export function enPaso(texto: string, { callado = false } = {}): void {
  paso = texto
  if (!callado) console.log(`» ${texto} (${segundos()})`)
}

const finales: (() => Promise<void>)[] = []
/**
 * Lo que va en el `finally` del guion: cierra todo lo anotado y después hace `limpiar` (borrar las temporales,
 * desinstalar), una sola vez aunque se llame dos. Si se cumple el tope, corre igual.
 */
export function alTerminar(limpiar: () => unknown = () => {}): () => Promise<void> {
  let hecho: Promise<void> | null = null
  const terminar = () => {
    hecho ??= cerrarAbiertas().then(async () => {
      await limpiar()
    })
    return hecho
  }
  finales.push(terminar)
  return terminar
}

/**
 * El tope del guion, en minutos: el doble de lo que tendría que tardar. Al cumplirse dice en qué paso estaba, cierra lo
 * que abrió y sale con error. `IRIDIUM_TOPE_MIN` lo cambia (para una PC lenta, o para probar que corta).
 */
export function conTope(minutos: number): void {
  const tope = Number(process.env.IRIDIUM_TOPE_MIN) || minutos
  setTimeout(() => void cortar(tope), tope * 60_000).unref()
}

async function cortar(tope: number): Promise<void> {
  cortado = true
  // Al cerrarle la app, lo que esperaba el guion falla y él también puede terminar por su lado: siempre con error.
  process.once('exit', () => {
    process.exitCode = 1
  })
  console.error(`✕ Pasó el tope de ${tope} min en el paso «${paso}». Cierro lo que abrí y salgo.`)
  await cerrarAbiertas()
  for (const terminar of finales) await comoMucho(terminar(), 90_000)
  process.exit(1)
}
