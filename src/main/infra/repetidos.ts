// Lo repetido en la papelera de las copias (T-382, D-439): un archivo que ya está igual en otra copia del mismo proyecto
// se guarda como otro nombre del mismo archivo del disco (un enlace duro). Cada copia se ve y se recupera entera, y lo
// compartido se libera recién cuando se borra la última que lo usa.
//
// Solo se enlazan archivos cuyos nombres están todos dentro de la papelera: uno que además vive en un proyecto o en una
// copia abierta puede cambiar, y arrastraría a la papelera con él.
import { createHash, randomBytes } from 'node:crypto'
import type { BigIntStats } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { escribirAtomico } from './escritura'
import { abrirArchivo, borrarTodo, enlazar, leerCarpeta, mirarExacto, renombrar } from './fs-sin-asar'

/** Cómo termina lo que todavía se está guardando; al otro día, `limpiarPapelera` borra lo que haya quedado. */
export const A_MEDIAS = '.a-medias'
/** Windows deja 1023 nombres por archivo: antes de llegar se empieza otro. */
const MAXIMO_NOMBRES_DE_UNO = 1000
/** Cuánto se recuerda la huella de un archivo que no se volvió a mirar. */
const RECUERDA_MS = 60 * 24 * 60 * 60_000
/** Cada cuánto se guarda lo leído mientras se compara: si Iridium se cierra, sigue desde ahí. */
const GUARDA_CADA_MS = 15_000

/** La huella de lo que dice un archivo, leído entero de a partes. */
export async function resumen(ruta: string): Promise<string> {
  const f = await abrirArchivo(ruta)
  try {
    const h = createHash('sha256')
    const p = Buffer.alloc(1024 * 1024)
    for (let desde = 0; ; ) {
      const { bytesRead } = await f.read(p, 0, p.length, desde)
      if (bytesRead === 0) return h.digest('hex')
      h.update(p.subarray(0, bytesRead))
      desde += bytesRead
    }
  } finally {
    await f.close()
  }
}

// ── Las huellas ya leídas ────────────────────────────────────────────────────────────────────────────────────────

const cual = (s: BigIntStats) => `${s.dev}:${s.ino}`

/**
 * Las huellas que ya se leyeron, en `papelera-huellas.json`: comparar gigas pasa una vez, no en cada intento. Valen
 * mientras el archivo siga igual por su número, tamaño y fechas. Perder el archivo solo cuesta volver a leer.
 */
export class Huellas {
  private cambio = false
  private guardado = Date.now()
  private constructor(
    private readonly archivo: string,
    private readonly sabe: Map<string, { sha: string; visto: number }>,
  ) {}

  static async abrir(datos: string): Promise<Huellas> {
    const archivo = join(datos, 'papelera-huellas.json')
    const sabe = new Map<string, { sha: string; visto: number }>()
    try {
      for (const [k, v] of Object.entries(JSON.parse(await readFile(archivo, 'utf8')) as object))
        if (Array.isArray(v) && typeof v[0] === 'string' && typeof v[1] === 'number')
          sabe.set(k, { sha: v[0], visto: v[1] })
    } catch {}
    return new Huellas(archivo, sabe)
  }

  /**
   * La huella de un archivo; null si no se pudo leer o cambió mientras se leía.
   * @param vivo está en un proyecto: cuenta también su fecha de cambio, que ningún programa puede dejar como estaba. En la
   * papelera no sirve, porque enlazarlo la mueve.
   */
  async de(ruta: string, s: BigIntStats, vivo: boolean): Promise<string | null> {
    const clave = (x: BigIntStats) => `${cual(x)}:${x.size}:${x.mtimeNs}${vivo ? `:${x.ctimeNs}` : ''}`
    const k = clave(s)
    const ya = this.sabe.get(k)
    if (ya) {
      ya.visto = Date.now()
      return ya.sha
    }
    try {
      const sha = await resumen(ruta)
      if (clave(await mirarExacto(ruta)) !== k) return null
      this.sabe.set(k, { sha, visto: Date.now() })
      this.cambio = true
      if (Date.now() - this.guardado > GUARDA_CADA_MS) await this.guardar()
      return sha
    } catch {
      return null
    }
  }

  async guardar(): Promise<void> {
    if (!this.cambio) return
    const desde = Date.now() - RECUERDA_MS
    const quedan = [...this.sabe].filter(([, v]) => v.visto > desde)
    // Sin poder anotarlo, la próxima vez se lee de nuevo: no es motivo para frenar una entrega.
    await escribirAtomico(
      this.archivo,
      JSON.stringify(Object.fromEntries(quedan.map(([k, v]) => [k, [v.sha, v.visto]]))),
    ).catch(() => {})
    this.cambio = false
    this.guardado = Date.now()
  }
}

// ── Lo que hay en la papelera ────────────────────────────────────────────────────────────────────────────────────

interface Archivo {
  ruta: string
  relativa: string
  s: BigIntStats
}

/** Lo que hay guardado de un proyecto, archivo por archivo, sin leer ninguno. */
export interface Guardado {
  /** Los archivos de cada copia, por su carpeta. */
  copias: Map<string, Archivo[]>
  /** Cuántos nombres de cada archivo del disco están acá. */
  nombres: Map<string, number>
}

async function archivosExactos(carpeta: string): Promise<Archivo[]> {
  const salen: Archivo[] = []
  const pendientes = ['']
  while (pendientes.length) {
    const rel = pendientes.pop() as string
    const hay = await leerCarpeta(join(carpeta, rel)).catch(() => [])
    await Promise.all(
      hay.map(async (e) => {
        const relativa = rel === '' ? e.name : `${rel}/${e.name}`
        if (e.isDirectory()) pendientes.push(relativa)
        else if (e.isFile()) {
          const ruta = join(carpeta, relativa)
          const s = await mirarExacto(ruta).catch(() => null)
          if (s) salen.push({ ruta, relativa, s })
        }
      }),
    )
  }
  return salen
}

/** @param copias las carpetas con su ficha; las demás (una a medias) solo cuentan sus nombres. */
export async function mirarGuardado(deProyecto: string, copias: ReadonlySet<string>): Promise<Guardado> {
  const g: Guardado = { copias: new Map(), nombres: new Map() }
  const hay = await readdir(deProyecto, { withFileTypes: true }).catch(() => [])
  for (const e of hay) {
    if (!e.isDirectory()) continue
    const carpeta = join(deProyecto, e.name)
    const archivos = await archivosExactos(carpeta)
    for (const a of archivos) g.nombres.set(cual(a.s), (g.nombres.get(cual(a.s)) ?? 0) + 1)
    if (copias.has(carpeta)) g.copias.set(carpeta, archivos)
  }
  return g
}

/** Los bytes de cada archivo del disco que usa una copia: el que tiene un solo nombre es suyo aunque el disco repita números. */
export const partesDe = (archivos: readonly Archivo[]): Map<string, number> =>
  new Map(archivos.map((a) => [parteDe(a), Number(a.s.size)]))
const parteDe = (a: Archivo) => (a.s.nlink > 1n ? cual(a.s) : a.ruta)

/** Si se le puede sumar un nombre: todos los suyos están en la papelera y no llegó al máximo. */
const enlazable = (g: Guardado, a: Archivo) =>
  a.s.size > 0n && Number(a.s.nlink) === g.nombres.get(cual(a.s)) && Number(a.s.nlink) < MAXIMO_NOMBRES_DE_UNO

export interface Encontrados {
  /** De cada archivo que ya está, dónde. */
  iguales: Map<string, string>
  /** Lo que ocupan esos, por archivo del disco. */
  comparte: Map<string, number>
}

/**
 * Cuáles de esos archivos ya están guardados iguales. Se comparan solo con los del mismo tamaño, primero con el de su
 * misma ruta.
 * @param vivo están en un proyecto, que sigue cambiando.
 */
export async function buscarIguales(
  g: Guardado,
  carpeta: string,
  relativas: readonly string[],
  huellas: Huellas,
  vivo: boolean,
): Promise<Encontrados> {
  const r: Encontrados = { iguales: new Map(), comparte: new Map() }
  const porTamano = new Map<bigint, Map<string, Archivo>>()
  const porRuta = new Map<string, Map<string, Archivo>>()
  for (const a of [...g.copias.values()].flat()) {
    if (!enlazable(g, a)) continue
    const k = parteDe(a)
    porTamano.set(a.s.size, (porTamano.get(a.s.size) ?? new Map()).set(k, a))
    const enRuta = `${a.s.size}|${a.relativa.toLowerCase()}`
    porRuta.set(enRuta, (porRuta.get(enRuta) ?? new Map()).set(k, a))
  }
  for (const relativa of relativas) {
    const ruta = join(carpeta, relativa)
    const s = await mirarExacto(ruta).catch(() => null)
    const hay = s && porTamano.get(s.size)
    if (!hay) continue
    const primero = porRuta.get(`${s.size}|${relativa.toLowerCase()}`) ?? new Map<string, Archivo>()
    const suya = await huellas.de(ruta, s, vivo)
    if (suya === null) continue
    for (const [k, a] of [...primero, ...[...hay].filter(([x]) => !primero.has(x))])
      if ((await huellas.de(a.ruta, a.s, false)) === suya) {
        r.iguales.set(relativa, a.ruta)
        r.comparte.set(k, Number(a.s.size))
        break
      }
  }
  return r
}

/**
 * Junta lo repetido entre las copias de un proyecto: del que está igual en dos, queda uno con dos nombres. Cada cambio es
 * de una sola vez: si se corta, el archivo está como antes o ya junto, nunca falta.
 * @returns si juntó algo.
 */
export async function juntarRepetidos(deProyecto: string, g: Guardado, huellas: Huellas): Promise<boolean> {
  const porTamano = new Map<bigint, Archivo[]>()
  for (const a of [...g.copias.values()].flat())
    if (enlazable(g, a)) {
      const hay = porTamano.get(a.s.size)
      if (hay) hay.push(a)
      else porTamano.set(a.s.size, [a])
    }
  let junto = false
  // Lo que más ocupa va primero: si se corta, ya dio lugar.
  for (const [, hay] of [...porTamano].sort(([a], [b]) => (a < b ? 1 : -1))) {
    if (new Set(hay.map((a) => cual(a.s))).size < 2) continue
    const queda = new Map<string, { a: Archivo; nombres: number }>()
    // El que ya tiene más nombres recibe a los demás.
    for (const a of hay.sort((x, y) => Number(y.s.nlink - x.s.nlink))) {
      const sha = await huellas.de(a.ruta, a.s, false)
      if (sha === null) continue
      const con = queda.get(sha)
      if (!con || con.nombres >= MAXIMO_NOMBRES_DE_UNO) {
        queda.set(sha, { a, nombres: Number(a.s.nlink) })
        continue
      }
      if (cual(con.a.s) === cual(a.s)) continue
      const paso = join(deProyecto, `${randomBytes(6).toString('hex')}${A_MEDIAS}`)
      try {
        await enlazar(con.a.ruta, paso)
        await renombrar(paso, a.ruta, 2)
        con.nombres++
        junto = true
      } catch {
        // En uso, o un disco sin enlaces: queda como estaba.
        await borrarTodo(paso).catch(() => {})
      }
    }
  }
  return junto
}
