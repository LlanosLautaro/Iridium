// La papelera de las copias en paralelo en disco (T-340, D-407): `<datos>/papelera/<proyecto>/<id>/` con los archivos en
// su misma ruta y `<id>.json` al lado. Guardar no mueve nada: enlaza cada archivo (es el mismo disco) y la copia sigue
// entera hasta que se borra; si algo falla en el medio, no se perdió nada.
import { existsSync } from 'node:fs'
import { mkdir, readdir, readFile, statfs } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'
import { clave, leerEncargos, terminado } from '../core/encargos'
import {
  type Borrada,
  borradasDelMes,
  comoCerrarla,
  cuantoLibera,
  type EsAbierta,
  elQueMasOcupa,
  enGB,
  esDePaso,
  type FichaPapelera,
  hacerLugar,
  idDeAntes,
  idEnPapelera,
  leerBorradas,
  leerFichaPapelera,
  MAXIMO_NOMBRES,
  type OcupaMas,
  PAPELERA_LLENA,
  type PapeleraSinLugar,
  porEncargoAbierto,
  puedeEstarCerca,
  queHacerSinLugar,
  seVuelveAGenerar,
  TOPE_PAPELERA,
  venceEn,
} from '../core/papelera'
import type { Copia } from '../core/paralelo'
import { ARCHIVO_ENCARGOS } from './encargos'
import { escribirAtomico } from './escritura'
import {
  abrirArchivo,
  borrarTodo,
  copiarArchivo,
  enlazar,
  enlazarOCopiar,
  leerCarpeta,
  mirar,
  renombrar,
} from './fs-sin-asar'
import {
  A_MEDIAS,
  buscarIguales,
  type Encontrados,
  type Guardado,
  Huellas,
  juntarRepetidos,
  mirarGuardado,
  partesDe,
} from './repetidos'

/** La papelera no tiene lugar ni borrando lo que se puede borrar solo: la copia queda como está. */
export class PapeleraLlena extends Error {
  constructor(
    motivo: string,
    /** Qué puede hacer el usuario; sin esto, al cerrar una copia, lo dice el motivo. */
    readonly falta?: PapeleraSinLugar,
  ) {
    super(motivo)
  }
}

/** Lo que mueve la papelera va de a uno: otro proyecto podría borrar la copia que este está por enlazar. */
let fila: Promise<unknown> = Promise.resolve()
function deAUno<T>(hacer: () => Promise<T>): Promise<T> {
  const p = fila.then(hacer)
  fila = p.catch(() => {})
  return p
}

export interface OpcionesPapelera {
  ahora?: number
  tope?: number
  /** El usuario descartó la copia: a la IA no se le pide que lo rescate. */
  descartada?: boolean
}

/** La papelera de todos los proyectos: el tope es de todos juntos. */
export const papeleraEntera = (datos: string): string => join(datos, 'papelera')

/** Lo que falta borrar de lo que se le dijo al usuario: lo que él ya borró no se le pide de nuevo. */
export const sinBorrar = (datos: string, borrar: readonly string[]): string[] =>
  borrar.filter((x) => existsSync(join(papeleraEntera(datos), x)))

/** La papelera de un proyecto, con el mismo nombre que la carpeta de sus copias. */
export function papeleraDe(datos: string, carpetaDeSusCopias: string): string {
  return join(datos, 'papelera', basename(carpetaDeSusCopias))
}

async function leerFichas(carpeta: string): Promise<(FichaPapelera & { carpeta: string })[]> {
  const nombres = await readdir(carpeta).catch(() => [] as string[])
  const fichas = await Promise.all(
    nombres
      .filter((n) => n.endsWith('.json'))
      .map(async (n) => {
        const f = leerFichaPapelera(await readFile(join(carpeta, n), 'utf8').catch(() => ''))
        // El nombre del archivo manda: la ficha no puede señalar otra carpeta.
        const suya = join(carpeta, n.slice(0, -'.json'.length))
        return f && f.id === basename(suya) && existsSync(suya) ? [{ ...f, carpeta: suya }] : []
      }),
  )
  return fichas.flat().sort((a, b) => b.cuando - a.cuando)
}

/** Anota que a la IA del proyecto ya se le dijo; lo que ya lo tenía anotado queda igual. */
export async function anotarDicha(
  fichas: readonly (FichaPapelera & { carpeta: string })[],
  ahora: number,
): Promise<void> {
  for (const { carpeta, ...f } of fichas)
    if (f.dicha === undefined)
      await escribirAtomico(`${carpeta}.json`, `${JSON.stringify({ ...f, dicha: ahora }, null, 2)}\n`)
}

/** Lo que hay en la papelera de un proyecto, lo más nuevo primero. */
export const enPapelera = leerFichas

async function todas(datos: string): Promise<(FichaPapelera & { carpeta: string })[]> {
  const raiz = join(datos, 'papelera')
  const proyectos = await readdir(raiz).catch(() => [] as string[])
  return (await Promise.all(proyectos.map((p) => leerFichas(join(raiz, p))))).flat()
}

async function quitar(fichas: readonly { carpeta: string }[]): Promise<void> {
  for (const f of fichas) {
    await borrarTodo(f.carpeta, { maxRetries: 3, retryDelay: 100 })
    await borrarTodo(`${f.carpeta}.json`)
  }
}

// ── Lo que se borra solo para hacer lugar (T-407) ────────────────────────────────────────────────────────────────

const borradasEn = (datos: string): string => join(datos, 'papelera-borradas.json')

/** Lo que se borró solo en el último mes, de todos los proyectos. */
export const lasBorradas = async (datos: string): Promise<Borrada[]> =>
  leerBorradas(await readFile(borradasEn(datos), 'utf8').catch(() => ''))

/**
 * Si una copia de antes es de un encargo abierto, según `encargos.json`. Si no se pudo leer o no se entiende, se cuidan
 * todas enteras: mejor esperar que borrar una que todavía hace falta.
 */
async function losAbiertos(datos: string): Promise<EsAbierta<FichaPapelera>> {
  const de = (proyecto: string, encargo: string) => `${clave(proyecto)}|${encargo}`
  try {
    const texto = await readFile(join(datos, ARCHIVO_ENCARGOS), 'utf8')
    const hay = new Set(
      leerEncargos(texto).encargos.flatMap((e) => (terminado(e) ? [] : [de(e.proyecto, e.id)])),
    )
    return (f) => f.antes !== undefined && hay.has(de(f.proyecto, f.antes))
  } catch (e) {
    const noHay = (e as NodeJS.ErrnoException).code === 'ENOENT'
    return () => (noHay ? false : 'sin-saber')
  }
}

/** Una que se borra para que entre otra. */
interface Sobra extends FichaPapelera {
  carpeta: string
  /** Lo que libera; sin esto, ya había cumplido su mes y no hace falta contarlo. */
  libera?: number
  /** Intermedia de un encargo abierto: los archivos que ninguna anterior suya tiene pasan a la primera (T-429). */
  pasa?: { a: string; archivos: string[] }
}

/** Le suma a una copia los archivos de otra que se va a borrar, y pone al día su ficha. */
async function pasarALaPrimera(de: string, { a, archivos }: NonNullable<Sobra['pasa']>): Promise<void> {
  for (const r of archivos) {
    const destino = join(a, r)
    if (existsSync(destino)) continue
    await mkdir(dirname(destino), { recursive: true })
    await enlazarOCopiar(join(de, r), destino)
  }
  const f = leerFichaPapelera(await readFile(`${a}.json`, 'utf8'))
  if (!f) return
  const estan = await archivosDe(a)
  const nueva: FichaPapelera = {
    ...f,
    archivos: estan.length,
    bytes: estan.reduce((t, x) => t + x.bytes, 0),
    nombres: estan.slice(0, MAXIMO_NOMBRES).map((x) => x.relativa),
  }
  await escribirAtomico(`${a}.json`, `${JSON.stringify(nueva, null, 2)}\n`)
}

/** Borra lo que sobra y anota lo que no había vencido, de a una: si se corta, lo ya borrado quedó dicho. */
async function hacerleLugar(
  datos: string,
  sobran: readonly Sobra[],
  para: Borrada['para'],
  ahora: number,
): Promise<void> {
  const previas = borradasDelMes(await lasBorradas(datos), ahora)
  const solas: Borrada[] = []
  for (const f of sobran) {
    // Si no se puede pasar, tira y esta no se borra: sería el único original de esos archivos.
    if (f.pasa) await pasarALaPrimera(f.carpeta, f.pasa)
    await quitar([f])
    if (f.libera === undefined) continue
    solas.push({
      proyecto: f.proyecto,
      id: f.id,
      frente: f.frente,
      cuando: f.cuando,
      ...(f.antes ? { antes: f.antes } : {}),
      borrada: ahora,
      libero: f.libera,
      para,
    })
    // Sin poder anotarlo, la entrega sigue igual: el lugar ya está hecho.
    const texto = `${JSON.stringify([...previas, ...solas], null, 2)}\n`
    await escribirAtomico(borradasEn(datos), texto).catch(() => {})
  }
}

/** Borra lo que ya cumplió su mes. */
export const limpiarPapelera = (datos: string, ahora = Date.now()): Promise<void> =>
  deAUno(() => limpiar(datos, ahora))

async function limpiar(datos: string, ahora: number): Promise<void> {
  await quitar((await todas(datos)).filter((f) => f.vence <= ahora))
  // Una copia de antes que se cortó y nadie retomó: sin su ficha, no se contaría nunca.
  const raiz = papeleraEntera(datos)
  for (const p of await readdir(raiz).catch(() => [] as string[]))
    for (const n of await readdir(join(raiz, p)).catch(() => [] as string[])) {
      if (!n.endsWith(A_MEDIAS)) continue
      const s = await mirar(join(raiz, p, n)).catch(() => null)
      if (s && ahora - s.mtimeMs > 24 * 60 * 60_000) await borrarTodo(join(raiz, p, n))
    }
}

/** Si dos archivos dicen lo mismo, leyéndolos de a partes. */
export async function iguales(a: string, b: string): Promise<boolean> {
  const [x, y] = await Promise.all([abrirArchivo(a), abrirArchivo(b)])
  try {
    const p = Buffer.alloc(1024 * 1024)
    const q = Buffer.alloc(p.length)
    for (let desde = 0; ; ) {
      const [n, m] = await Promise.all([x.read(p, 0, p.length, desde), y.read(q, 0, q.length, desde)])
      if (n.bytesRead !== m.bytesRead) return false
      if (n.bytesRead === 0) return true
      if (!p.subarray(0, n.bytesRead).equals(q.subarray(0, n.bytesRead))) return false
      desde += n.bytesRead
    }
  } finally {
    await Promise.all([x.close(), y.close()])
  }
}

/** Todos los archivos de una carpeta, con su ruta desde ella. */
async function archivosDe(carpeta: string): Promise<{ relativa: string; bytes: number }[]> {
  const salen: { relativa: string; bytes: number }[] = []
  const pendientes = ['']
  while (pendientes.length) {
    const rel = pendientes.pop() as string
    for (const e of await leerCarpeta(join(carpeta, rel))) {
      const suya = rel === '' ? e.name : `${rel}/${e.name}`
      if (e.isDirectory()) pendientes.push(suya)
      else salen.push({ relativa: suya, bytes: (await mirar(join(carpeta, suya))).size })
    }
  }
  return salen.sort((a, b) => a.relativa.localeCompare(b.relativa, 'es'))
}

/**
 * Los archivos que hay que cuidar de unas rutas (`['']`, la carpeta entera): sin lo que se genera y sin enlaces.
 * @param yaEsta la carpeta del proyecto: lo que ahí está igual no se cuida.
 * @param solo de qué archivos se trata; sin él, de todos.
 */
export async function queCuidar(
  carpeta: string,
  rutas: readonly string[],
  { yaEsta, solo }: { yaEsta?: string; solo?: (relativa: string) => boolean } = {},
): Promise<{ relativa: string; bytes: number }[]> {
  const listas = new Map<string, Promise<string[]>>()
  const nombresEn = (rel: string) => {
    let l = listas.get(rel)
    if (!l) {
      l = leerCarpeta(join(carpeta, rel)).then((es) => es.map((e) => e.name))
      listas.set(rel, l)
    }
    return l
  }
  const padreDe = (rel: string) => (rel.includes('/') ? rel.slice(0, rel.lastIndexOf('/')) : '')
  const generadas = new Map<string, Promise<boolean>>()
  const seGenera = (rel: string) => {
    let g = generadas.get(rel)
    if (!g) {
      const padre = padreDe(rel)
      g = (async () =>
        seVuelveAGenerar({
          nombre: basename(rel),
          propios: await nombresEn(rel),
          alLado: await nombresEn(padre),
          padre: basename(padre),
          arriba: padre ? await nombresEn(padreDe(padre)) : [],
        }))()
      generadas.set(rel, g)
    }
    return g
  }

  const salen: { relativa: string; bytes: number }[] = []
  const archivo = async (rel: string) => {
    if (esDePaso(basename(rel)) || (solo && !solo(rel))) return
    const s = await mirar(join(carpeta, rel))
    if (yaEsta !== undefined) {
      const suyo = join(yaEsta, rel)
      const t = await mirar(suyo).catch(() => null)
      if (t?.isFile() && t.size === s.size && (await iguales(join(carpeta, rel), suyo).catch(() => false)))
        return
    }
    salen.push({ relativa: rel, bytes: s.size })
  }
  const pendientes: string[] = []
  for (const rel of rutas) {
    // Un patrón como `dist/**` nombra cada archivo: la carpeta que se genera puede estar más arriba.
    const partes = rel.split('/')
    let dentro = false
    for (let i = 1; i < partes.length && !dentro; i++) dentro = await seGenera(partes.slice(0, i).join('/'))
    if (dentro) continue
    const s = rel === '' ? null : await mirar(join(carpeta, rel))
    if (s === null || s.isDirectory()) pendientes.push(rel)
    else if (s.isFile()) await archivo(rel)
  }
  while (pendientes.length) {
    const rel = pendientes.pop() as string
    if (rel !== '' && (await seGenera(rel))) continue
    for (const e of await leerCarpeta(join(carpeta, rel))) {
      if (rel === '' && e.name === '.git') continue
      const suya = rel === '' ? e.name : `${rel}/${e.name}`
      if (e.isDirectory()) pendientes.push(suya)
      else if (e.isFile()) await archivo(suya)
    }
  }
  return salen.sort((a, b) => a.relativa.localeCompare(b.relativa, 'es'))
}

/** Lo último que se midió: mirar cada archivo cuesta, y solo cambia cuando entra o sale una copia, o se junta lo repetido. */
let medida: { de: string; es: Promise<OcupaMas | null> } | null = null

/** El encargo que más ocupa, con la papelera cerca de su tope (T-431); si no, null. Solo mira. */
export async function quienOcupaMas(
  datos: string,
  { ahora = Date.now(), tope = TOPE_PAPELERA }: { ahora?: number; tope?: number } = {},
): Promise<OcupaMas | null> {
  const fichas = (await todas(datos)).filter((f) => f.vence > ahora)
  if (!puedeEstarCerca(fichas, tope)) return null
  const de = JSON.stringify([tope, ...fichas.map((f) => [f.carpeta, f.cuando, f.bytes])])
  if (medida?.de !== de) {
    const medir = async () => {
      const copias = new Map<string, Guardado['copias']>()
      for (const d of new Set(fichas.map((f) => dirname(f.carpeta)))) {
        const suyas = new Set(fichas.filter((f) => dirname(f.carpeta) === d).map((f) => f.carpeta))
        copias.set(d, (await mirarGuardado(d, suyas)).copias)
      }
      return elQueMasOcupa(
        fichas.map((f) => ({
          ...f,
          partes: partesDe(copias.get(dirname(f.carpeta))?.get(f.carpeta) ?? []),
        })),
        tope,
      )
    }
    medida = { de, es: medir() }
  }
  const esta = medida
  return esta.es.catch((e) => {
    if (medida === esta) medida = null
    throw e
  })
}

interface Lugar extends Encontrados {
  /** Lo que se borra para que entre. */
  sobran: Sobra[]
  /** Los bytes que hay que copiar: lo que no está ya igual. */
  nuevos: number
  /** No entra: qué puede hacer el usuario. */
  falta?: PapeleraSinLugar
}

/**
 * Cómo entran esos archivos en la papelera: lo que ya está igual en otra copia del proyecto no ocupa de nuevo, y si aun
 * así no entra, antes de borrar nada se junta lo repetido que haya (T-382). No borra: dice qué sobra.
 * @param copia la carpeta donde van; lo que ya tenga no cuenta.
 */
async function buscarLugar(
  datos: string,
  copia: string,
  origen: string,
  archivos: readonly { relativa: string; bytes: number }[],
  { ahora, tope, deVerdad, otros = 0 }: { ahora: number; tope: number; deVerdad: boolean; otros?: number },
): Promise<Lugar> {
  const deEste = dirname(copia)
  const huellas = await Huellas.abrir(datos)
  const fichas = (await todas(datos)).filter((f) => f.carpeta !== copia)
  const deProyecto = (d: string) =>
    mirarGuardado(d, new Set(fichas.filter((f) => dirname(f.carpeta) === d).map((f) => f.carpeta)))
  try {
    let suyo = await deProyecto(deEste)
    const buscar = () =>
      buscarIguales(
        suyo,
        origen,
        archivos.map((a) => a.relativa),
        huellas,
        deVerdad,
      )
    let hay = await buscar()
    const nuevos = () => archivos.reduce((t, a) => t + (hay.iguales.has(a.relativa) ? 0 : a.bytes), 0)
    // Sin compartir nada ya entra: no hace falta mirar los demás proyectos.
    const vivas = fichas.filter((f) => f.vence > ahora)
    if (vivas.reduce((t, f) => t + f.bytes, 0) + nuevos() <= tope)
      return { ...hay, sobran: fichas.filter((f) => f.vence <= ahora), nuevos: nuevos() }

    const proyectos = new Map<string, Guardado>([[deEste, suyo]])
    for (const d of new Set(fichas.map((f) => dirname(f.carpeta))))
      if (!proyectos.has(d)) proyectos.set(d, await deProyecto(d))
    const abierta = await losAbiertos(datos)
    const pasan = new Map<string, NonNullable<Sobra['pasa']>>()
    const conPartes = () => {
      const deEsta = (f: { carpeta: string }) =>
        proyectos.get(dirname(f.carpeta))?.copias.get(f.carpeta) ?? []
      const salen = fichas.map((f) => ({ ...f, partes: partesDe(deEsta(f)) }))
      // Una copia de antes tiene solo lo que pisó esa entrega: lo que el encargo tocó por primera vez en una del medio
      // no está en la primera. Al borrar esa pasa a ella, así que ese lugar no se libera (T-429).
      const siguen = salen.filter((f) => f.vence > ahora)
      for (const [primera, ...demas] of porEncargoAbierto(siguen, abierta)) {
        if (!primera) continue
        const vistos = new Set(deEsta(primera).map((a) => a.relativa.toLowerCase()))
        for (const f of demas) {
          const suyos = deEsta(f).filter((a) => !vistos.has(a.relativa.toLowerCase()))
          for (const a of suyos) vistos.add(a.relativa.toLowerCase())
          for (const [k, b] of partesDe(suyos)) primera.partes.set(k, b)
          if (suyos.length)
            pasan.set(f.carpeta, { a: primera.carpeta, archivos: suyos.map((a) => a.relativa) })
        }
      }
      return salen
    }
    let medidas = conPartes()
    const lugar = () =>
      hacerLugar(medidas, nuevos(), ahora, tope, deVerdad, { comparte: hay.comparte, abierta })
    let r = lugar()
    if (!r.entra || r.sobran.some((f) => f.vence > ahora)) {
      let junto = false
      for (const [d, g] of proyectos)
        if (await juntarRepetidos(d, g, huellas)) {
          medida = null
          proyectos.set(d, await deProyecto(d))
          junto = true
        }
      if (junto) {
        suyo = proyectos.get(deEste) ?? suyo
        hay = await buscar()
        medidas = conPartes()
        r = lugar()
      }
    }
    if (r.entra) {
      const libera = cuantoLibera(medidas, r.sobran, hay.comparte)
      const sobran = r.sobran.map(({ partes: _, ...f }, i) => {
        const pasa = pasan.get(f.carpeta)
        return f.vence > ahora ? { ...f, libera: libera[i] ?? 0, ...(pasa ? { pasa } : {}) } : f
      })
      return { ...hay, sobran, nuevos: nuevos() }
    }
    const falta = queHacerSinLugar(
      medidas,
      nuevos(),
      ahora,
      tope,
      (f) => join(basename(dirname(f.carpeta)), f.id),
      { comparte: hay.comparte, abierta, otros, deVerdad },
    )
    return { ...hay, sobran: [], nuevos: nuevos(), falta }
  } finally {
    await huellas.guardar()
  }
}

/** Lo que ya está igual, con otro nombre en la copia nueva. Devuelve los que hay que copiar. */
async function enlazarIguales<T extends { relativa: string }>(
  carpeta: string,
  archivos: readonly T[],
  iguales: ReadonlyMap<string, string>,
): Promise<T[]> {
  const faltan: T[] = []
  for (const a of archivos) {
    const igual = iguales.get(a.relativa)
    const destino = join(carpeta, a.relativa)
    await mkdir(dirname(destino), { recursive: true })
    if (igual) {
      try {
        await borrarTodo(destino)
        await enlazar(igual, destino)
        continue
      } catch {
        // Un disco sin enlaces: se copia, como lo demás.
      }
    }
    faltan.push(a)
  }
  return faltan
}

/**
 * Guarda en la papelera lo ignorado de una copia que está por borrarse. Tira si algo no se pudo guardar: entonces la
 * copia no se borra.
 * @param ignoradas lo que git ignora en la copia; null si git no lo pudo decir (se mira la carpeta entera).
 */
export const guardarEnPapelera = (
  datos: string,
  c: Copia,
  ignoradas: readonly string[] | null,
  opciones: OpcionesPapelera = {},
): Promise<FichaPapelera | null> => deAUno(() => guardar(datos, c, ignoradas, opciones))

async function guardar(
  datos: string,
  c: Copia,
  ignoradas: readonly string[] | null,
  { ahora = Date.now(), tope = TOPE_PAPELERA, descartada = false }: OpcionesPapelera,
): Promise<FichaPapelera | null> {
  const archivos = await queCuidar(c.carpeta, ignoradas ?? [''], { yaEsta: c.proyecto })
  if (archivos.length === 0) return null
  const id = idEnPapelera(basename(c.carpeta), c.desde)
  const donde = papeleraDe(datos, dirname(c.carpeta))
  const carpeta = join(donde, id)
  const { sobran, falta, iguales } = await buscarLugar(datos, carpeta, c.carpeta, archivos, {
    ahora,
    tope,
    deVerdad: false,
  })
  if (falta) throw new PapeleraLlena(comoCerrarla(falta))
  // Lo que comparte con una que sobra se enlaza antes de borrarla.
  const faltan = await enlazarIguales(carpeta, archivos, iguales)
  await hacerleLugar(datos, sobran, { proyecto: c.proyecto, frente: c.frente }, ahora)
  for (const a of faltan) await enlazarOCopiar(join(c.carpeta, a.relativa), join(carpeta, a.relativa))
  // Se cuenta lo que quedó en la carpeta: un reintento, con la copia ya medio borrada, suma a lo que se guardó antes.
  const estan = await archivosDe(carpeta)
  const ficha: FichaPapelera = {
    id,
    proyecto: c.proyecto,
    frente: c.frente,
    cuando: ahora,
    vence: venceEn(ahora),
    archivos: estan.length,
    bytes: estan.reduce((t, a) => t + a.bytes, 0),
    nombres: estan.slice(0, MAXIMO_NOMBRES).map((a) => a.relativa),
    ...(descartada ? { descartada: true } : {}),
  }
  await escribirAtomico(`${carpeta}.json`, `${JSON.stringify(ficha, null, 2)}\n`)
  return ficha
}

/** De qué entrega es una copia de antes. */
export interface QueEntrega {
  proyecto: string
  /** La carpeta de la copia del frente. */
  copia: string
  frente: string
  encargo: string
  /** Cuándo se dio el turno: una copia de antes por turno. */
  desde: number
}

const carpetaDeAntes = (datos: string, q: QueEntrega): string =>
  join(papeleraDe(datos, dirname(q.copia)), idDeAntes(basename(q.copia), q.encargo, q.desde))

/** La copia de antes de esa entrega, si ya se hizo entera. */
export async function antesDe(
  datos: string,
  q: QueEntrega,
): Promise<(FichaPapelera & { carpeta: string }) | null> {
  const carpeta = carpetaDeAntes(datos, q)
  return (await leerFichas(dirname(carpeta))).find((f) => f.carpeta === carpeta) ?? null
}

/** Lo que tiene que sobrar en el disco después de copiar. */
const MARGEN = 1024 ** 3

/** Por qué todavía no se puede entregar; `papelera`, si es ella la que no tiene lugar. */
export interface FaltaLugar {
  motivo: string
  papelera?: PapeleraSinLugar
}

/**
 * Por qué no entran la copia de antes (`antes`) y lo que se lleva al proyecto (`llevar`, en bytes); null si entran. Del
 * proyecto no toca nada; en la papelera puede juntar lo repetido.
 */
export async function faltaLugar(
  datos: string,
  q: QueEntrega,
  antes: readonly { relativa: string; bytes: number }[],
  llevar: number,
  { ahora = Date.now(), tope = TOPE_PAPELERA, libre = libreEn, otros = 0 }: OpcionesLugar = {},
): Promise<FaltaLugar | null> {
  let nuevos = 0
  if (antes.some((a) => a.bytes > 0)) {
    const r = await deAUno(() =>
      buscarLugar(datos, carpetaDeAntes(datos, q), q.proyecto, antes, { ahora, tope, deVerdad: true, otros }),
    )
    if (r.falta) return { motivo: PAPELERA_LLENA, papelera: r.falta }
    nuevos = r.nuevos
  }
  // Si son discos distintos se pide de más en cada uno: mejor esperar que llenarlo a mitad de una entrega.
  const pide = nuevos + llevar
  if (pide === 0) return null
  for (const donde of [datos, q.proyecto]) {
    const hay = await libre(donde)
    if (hay !== null && hay < pide + MARGEN)
      return { motivo: `No hay lugar en el disco: hacen falta ${enGB(pide + MARGEN)} y quedan ${enGB(hay)}` }
  }
  return null
}

export interface OpcionesLugar {
  ahora?: number
  tope?: number
  /** Los bytes que esperan otros encargos por lo mismo: se le dice al usuario de una vez. */
  otros?: number
  /** Los bytes libres donde está esa carpeta; null si no se sabe. */
  libre?: (carpeta: string) => Promise<number | null>
}

async function libreEn(carpeta: string): Promise<number | null> {
  const s = await statfs(carpeta).catch(() => null)
  return s ? s.bavail * s.bsize : null
}

/**
 * La copia de antes de una entrega (T-339, D-414): los archivos del proyecto, copiados de verdad, porque el proyecto
 * sigue vivo y un enlace cambiaría con él. Los que ya están iguales en otra copia de la papelera se comparten con ella
 * (D-439). Hasta que está entera lleva otro nombre: si se corta, se hace de nuevo. Si
 * ya estaba hecha, devuelve esa y no copia nada: lo de ahora puede tener media entrega adentro. Se hace también vacía,
 * para saber que se hizo.
 */
export const guardarAntes = (
  datos: string,
  q: QueEntrega,
  archivos: readonly { relativa: string; bytes: number }[],
  opciones: Omit<OpcionesLugar, 'libre'> = {},
): Promise<FichaPapelera & { carpeta: string }> => deAUno(() => copiarAntes(datos, q, archivos, opciones))

async function copiarAntes(
  datos: string,
  q: QueEntrega,
  archivos: readonly { relativa: string; bytes: number }[],
  { ahora = Date.now(), tope = TOPE_PAPELERA }: Omit<OpcionesLugar, 'libre'>,
): Promise<FichaPapelera & { carpeta: string }> {
  const hecha = await antesDe(datos, q)
  if (hecha) return hecha
  const bytes = archivos.reduce((t, a) => t + a.bytes, 0)
  const carpeta = carpetaDeAntes(datos, q)
  const { sobran, falta, iguales } = await buscarLugar(datos, carpeta, q.proyecto, archivos, {
    ahora,
    tope,
    deVerdad: true,
  })
  if (falta && bytes > 0) throw new PapeleraLlena(PAPELERA_LLENA, falta)
  const aMedias = `${carpeta}${A_MEDIAS}`
  await borrarTodo(aMedias, { maxRetries: 3, retryDelay: 100 })
  await borrarTodo(carpeta, { maxRetries: 3, retryDelay: 100 })
  await mkdir(aMedias, { recursive: true })
  // Lo que comparte con una que sobra se enlaza antes de borrarla.
  const faltan = await enlazarIguales(aMedias, archivos, iguales)
  const para = { proyecto: q.proyecto, frente: q.frente, encargo: q.encargo }
  await hacerleLugar(datos, sobran, para, ahora)
  for (const a of faltan) await copiarArchivo(join(q.proyecto, a.relativa), join(aMedias, a.relativa))
  const ficha: FichaPapelera = {
    id: basename(carpeta),
    proyecto: q.proyecto,
    frente: q.frente,
    cuando: ahora,
    vence: venceEn(ahora),
    archivos: archivos.length,
    bytes,
    nombres: archivos.slice(0, MAXIMO_NOMBRES).map((a) => a.relativa),
    antes: q.encargo,
  }
  // La ficha va primero: sin su carpeta no cuenta, y el cambio de nombre la da por hecha de una vez.
  await escribirAtomico(`${carpeta}.json`, `${JSON.stringify(ficha, null, 2)}\n`)
  await renombrar(aMedias, carpeta)
  return { ...ficha, carpeta }
}
