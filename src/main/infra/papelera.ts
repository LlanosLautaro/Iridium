// La papelera de las copias en paralelo en disco (T-340, D-407): `<datos>/papelera/<proyecto>/<id>/` con los archivos en
// su misma ruta y `<id>.json` al lado. Guardar no mueve nada: enlaza cada archivo (es el mismo disco) y la copia sigue
// entera hasta que se borra; si algo falla en el medio, no se perdió nada.
import { existsSync } from 'node:fs'
import { mkdir, readdir, readFile, statfs } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'
import {
  esDePaso,
  type FichaPapelera,
  hacerLugar,
  idDeAntes,
  idEnPapelera,
  leerFichaPapelera,
  MAXIMO_NOMBRES,
  seVuelveAGenerar,
  TOPE_PAPELERA,
  venceEn,
} from '../core/papelera'
import type { Copia } from '../core/paralelo'
import { escribirAtomico } from './escritura'
import {
  abrirArchivo,
  borrarTodo,
  copiarArchivo,
  enlazarOCopiar,
  leerCarpeta,
  mirar,
  renombrar,
} from './fs-sin-asar'

/** La papelera no tiene lugar y lo que hay es de esta semana: la copia queda como está. */
export class PapeleraLlena extends Error {}

/** Cómo termina la carpeta de una copia de antes que todavía se está copiando. */
const A_MEDIAS = '.a-medias'

export interface OpcionesPapelera {
  ahora?: number
  tope?: number
  /** El usuario descartó la copia: a la IA no se le pide que lo rescate. */
  descartada?: boolean
}

/** La papelera de todos los proyectos: el tope es de todos juntos. */
export const papeleraEntera = (datos: string): string => join(datos, 'papelera')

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

/** Borra lo que ya cumplió su mes. */
export async function limpiarPapelera(datos: string, ahora = Date.now()): Promise<void> {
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

/**
 * Guarda en la papelera lo ignorado de una copia que está por borrarse. Tira si algo no se pudo guardar: entonces la
 * copia no se borra.
 * @param ignoradas lo que git ignora en la copia; null si git no lo pudo decir (se mira la carpeta entera).
 */
export async function guardarEnPapelera(
  datos: string,
  c: Copia,
  ignoradas: readonly string[] | null,
  { ahora = Date.now(), tope = TOPE_PAPELERA, descartada = false }: OpcionesPapelera = {},
): Promise<FichaPapelera | null> {
  const archivos = await queCuidar(c.carpeta, ignoradas ?? [''], { yaEsta: c.proyecto })
  if (archivos.length === 0) return null
  const bytes = archivos.reduce((t, a) => t + a.bytes, 0)
  const id = idEnPapelera(basename(c.carpeta), c.desde)
  const donde = papeleraDe(datos, dirname(c.carpeta))
  const carpeta = join(donde, id)
  const { sobran, entra } = hacerLugar(
    (await todas(datos)).filter((f) => f.carpeta !== carpeta),
    bytes,
    ahora,
    tope,
  )
  if (!entra)
    throw new PapeleraLlena(
      'La papelera está llena con archivos de esta semana. Ábrela y borra lo que no sirva: la copia sigue entera.',
    )
  await quitar(sobran)
  for (const a of archivos) {
    const destino = join(carpeta, a.relativa)
    await mkdir(dirname(destino), { recursive: true })
    await enlazarOCopiar(join(c.carpeta, a.relativa), destino)
  }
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

const enGB = (bytes: number): string =>
  `${(bytes / 1024 ** 3).toLocaleString('es', { maximumFractionDigits: 1 })} GB`

/** Por qué no entran la copia de antes (`antes`) y lo que se lleva al proyecto (`llevar`), en bytes; null si entran. */
export async function faltaLugar(
  datos: string,
  proyecto: string,
  antes: number,
  llevar: number,
  { ahora = Date.now(), tope = TOPE_PAPELERA, libre = libreEn }: OpcionesLugar = {},
): Promise<string | null> {
  if (antes > 0 && !hacerLugar(await todas(datos), antes, ahora, tope, true).entra)
    return `La copia de antes ocupa ${enGB(antes)} y no entra en la papelera, que está llena con archivos de esta semana`
  // Si son discos distintos se pide de más en cada uno: mejor esperar que llenarlo a mitad de una entrega.
  const pide = antes + llevar
  if (pide === 0) return null
  for (const donde of [datos, proyecto]) {
    const hay = await libre(donde)
    if (hay !== null && hay < pide + MARGEN)
      return `No hay lugar en el disco: hacen falta ${enGB(pide + MARGEN)} y quedan ${enGB(hay)}`
  }
  return null
}

export interface OpcionesLugar {
  ahora?: number
  tope?: number
  /** Los bytes libres donde está esa carpeta; null si no se sabe. */
  libre?: (carpeta: string) => Promise<number | null>
}

async function libreEn(carpeta: string): Promise<number | null> {
  const s = await statfs(carpeta).catch(() => null)
  return s ? s.bavail * s.bsize : null
}

/**
 * La copia de antes de una entrega (T-339, D-414): los archivos del proyecto, copiados de verdad, porque el proyecto
 * sigue vivo y un enlace cambiaría con él. Hasta que está entera lleva otro nombre: si se corta, se hace de nuevo. Si
 * ya estaba hecha, devuelve esa y no copia nada: lo de ahora puede tener media entrega adentro. Se hace también vacía,
 * para saber que se hizo.
 */
export async function guardarAntes(
  datos: string,
  q: QueEntrega,
  archivos: readonly { relativa: string; bytes: number }[],
  { ahora = Date.now(), tope = TOPE_PAPELERA }: Omit<OpcionesLugar, 'libre'> = {},
): Promise<FichaPapelera & { carpeta: string }> {
  const hecha = await antesDe(datos, q)
  if (hecha) return hecha
  const bytes = archivos.reduce((t, a) => t + a.bytes, 0)
  const { sobran, entra } = hacerLugar(await todas(datos), bytes, ahora, tope, true)
  if (!entra && bytes > 0)
    throw new PapeleraLlena(`La copia de antes ocupa ${enGB(bytes)} y no entra en la papelera.`)
  await quitar(sobran)
  const carpeta = carpetaDeAntes(datos, q)
  const aMedias = `${carpeta}${A_MEDIAS}`
  await borrarTodo(aMedias, { maxRetries: 3, retryDelay: 100 })
  await borrarTodo(carpeta, { maxRetries: 3, retryDelay: 100 })
  await mkdir(aMedias, { recursive: true })
  for (const a of archivos) {
    const destino = join(aMedias, a.relativa)
    await mkdir(dirname(destino), { recursive: true })
    await copiarArchivo(join(q.proyecto, a.relativa), destino)
  }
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
