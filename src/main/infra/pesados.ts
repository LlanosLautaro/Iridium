// Los archivos que git no guarda, entre la copia de un encargo y la carpeta del proyecto (En paralelo, parte 7; T-339,
// D-414, `modulos/paralelo/encargos.md` › Llevar un archivo). Siempre copias de verdad: los dos lados siguen vivos.
// La `huella` de un archivo del proyecto dice cómo quedó la última vez que Iridium lo miró o lo llevó: es la base común
// que permite saber quién cambió qué, y nunca pisar lo que cambió otro.
import { mkdir, realpath } from 'node:fs/promises'
import { dirname, join, relative } from 'node:path'
import { clave, enComun, estaEn, limpia, problemaDeRuta, seArmaDentro } from '../core/encargos'
import { esNivel, type PapeleraSinLugar, TOPE_PAPELERA } from '../core/papelera'
import { agruparPesadas, minimoPesada, type Pesada } from '../core/pesadas'
import { ignoradas, sinGit } from './copias'
import { borrarTodo, copiarArchivo, leerCarpeta, mirar, renombrar } from './fs-sin-asar'
import { antesDe, faltaLugar, iguales, type OpcionesLugar, type QueEntrega, queCuidar } from './papelera'
import { resumen } from './repetidos'

export type Huellas = Record<string, string>
type Par = { de: string; a: string }

/** El nombre de lo que todavía se está copiando, al lado de su destino. */
const A_MEDIAS = '.iridium-a-medias'

// ── La huella ────────────────────────────────────────────────────────────────────────────────────────────────────

interface Medida {
  size: number
  mtimeMs: number
}

const escribirHuella = (m: Medida, sha: string) => `${m.size}:${Math.round(m.mtimeMs)}:${sha}`

const mismaHora = (a: number, b: number) => Math.abs(a - b) <= 1

/** Si el archivo sigue como dice la huella. Solo lo lee entero si cambió la fecha y no el tamaño. */
async function sigueComo(ruta: string, m: Medida, huella: string | undefined): Promise<boolean> {
  const [size, hora, sha] = (huella ?? '').split(':')
  if (!sha || Number(size) !== m.size) return false
  return mismaHora(Number(hora), m.mtimeMs) || (await resumen(ruta)) === sha
}

/**
 * Si dos archivos son iguales. Sin leerlos, solo si los dos siguen con el tamaño y la fecha de la huella: dos que nunca
 * se compararon pueden coincidir en eso y ser distintos.
 */
async function sonIguales(
  a: string,
  ma: Medida,
  b: string,
  mb: Medida,
  huella: string | undefined,
): Promise<boolean> {
  if (ma.size !== mb.size) return false
  const [size, hora] = (huella ?? '').split(':').map(Number)
  const como = (m: Medida) => size === m.size && hora !== undefined && mismaHora(hora, m.mtimeMs)
  return (como(ma) && como(mb)) || (await iguales(a, b))
}

// ── Las rutas ────────────────────────────────────────────────────────────────────────────────────────────────────

/** Un problema que tiene que resolver una persona o su IA: no se arregla probando de nuevo. */
export class RutaMala extends Error {}

const noEsta = (e: unknown): null => {
  const c = (e as NodeJS.ErrnoException).code
  if (c === 'ENOENT' || c === 'ENOTDIR') return null
  throw e
}

/** Comprueba que una ruta no salga de su carpeta ni entre en `.git`, tampoco por un enlace en el camino. */
async function comprobarRuta(raiz: string, rel: string): Promise<void> {
  const p = problemaDeRuta(rel)
  if (p) throw new RutaMala(p)
  const verdadera = await realpath(raiz)
  const partes = rel.split('/')
  for (let n = partes.length; n > 0; n--) {
    const hasta = join(raiz, ...partes.slice(0, n))
    const s = await mirar(hasta).catch(noEsta)
    if (!s) continue
    if (n < partes.length && !s.isDirectory() && !s.isSymbolicLink())
      throw new RutaMala(`«${partes.slice(0, n).join('/')}» es un archivo, no una carpeta`)
    // Un enlace que no lleva a ningún lado tampoco sirve: no se sabe a dónde escribiría.
    const real = await realpath(hasta).catch(noEsta)
    const desde = real === null ? '..' : relative(verdadera, real).replace(/\\/g, '/')
    if (
      desde === '..' ||
      desde.startsWith('../') ||
      /^[a-z]:|^\//i.test(desde) ||
      /^\.git(?:\/|$)/i.test(desde)
    )
      throw new RutaMala(`«${rel}» pasa por un enlace que sale de la carpeta`)
    return
  }
}

/** Los archivos de una ruta (ella misma o los de su carpeta), relativos a la raíz; null si no está. Los enlaces, aparte. */
async function archivosBajo(
  raiz: string,
  rel: string,
): Promise<{ archivos: string[]; enlaces: string[] } | null> {
  const s = await mirar(join(raiz, rel)).catch(noEsta)
  if (!s) return null
  if (s.isSymbolicLink()) return { archivos: [], enlaces: [rel] }
  if (!s.isDirectory()) return { archivos: [rel], enlaces: [] }
  const archivos: string[] = []
  const enlaces: string[] = []
  const pendientes = [rel]
  while (pendientes.length) {
    const c = pendientes.pop() as string
    for (const e of await leerCarpeta(join(raiz, c))) {
      const suya = `${c}/${e.name}`
      if (e.name.toLowerCase() === '.git' || e.name.endsWith(A_MEDIAS)) continue
      if (e.isDirectory()) pendientes.push(suya)
      else if (e.isFile()) archivos.push(suya)
      else enlaces.push(suya)
    }
  }
  return { archivos: archivos.sort(), enlaces }
}

const cambiarRaiz = (archivo: string, de: string, a: string) => `${a}${archivo.slice(de.length)}`

/**
 * Copia un archivo a un nombre provisorio al lado del destino, comprueba que llegó entero y recién ahí le cambia el
 * nombre: un corte nunca deja uno a medias. `antes`: cómo estaba el destino al decidirlo; si cambió mientras tanto, no
 * lo pisa. Devuelve su huella.
 */
async function llevarUno(origen: string, destino: string, antes: Medida | null): Promise<string> {
  const provisorio = `${destino}${A_MEDIAS}`
  await mkdir(dirname(destino), { recursive: true })
  await borrarTodo(provisorio)
  try {
    await copiarArchivo(origen, provisorio)
    const [sha, llego] = await Promise.all([resumen(origen), resumen(provisorio)])
    if (sha !== llego) throw new Error(`«${origen}» no llegó entero: cambió mientras se copiaba`)
    const ahora = await mirar(destino).catch(noEsta)
    if (antes ? !ahora || ahora.size !== antes.size || ahora.mtimeMs !== antes.mtimeMs : ahora)
      throw new Error(`«${destino}» cambió mientras se copiaba`)
    await renombrar(provisorio, destino)
    return escribirHuella(await mirar(destino), sha)
  } catch (e) {
    await borrarTodo(provisorio).catch(() => {})
    throw e
  }
}

// ── Al abrir ─────────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Cómo están hoy esas rutas del proyecto. Al abrir el encargo, las de lo que va a entregar; después, para dar por vista
 * una que cambió por otro lado. Las que no están no llevan huella; lo que se arma ahí, tampoco.
 */
export async function mirarDestinos(
  proyecto: string,
  rutas: readonly string[],
  arma?: readonly string[],
): Promise<Huellas> {
  const h: Huellas = {}
  for (const r of rutas.map(limpia)) {
    await comprobarRuta(proyecto, r)
    for (const f of (await archivosBajo(proyecto, r))?.archivos ?? []) {
      if (seArmaDentro(f, r, arma)) continue
      const ruta = join(proyecto, f)
      h[clave(f)] = escribirHuella(await mirar(ruta), await resumen(ruta))
    }
  }
  return h
}

// ── Traer ────────────────────────────────────────────────────────────────────────────────────────────────────────

export interface Traido {
  traidos: string[]
  /** El frente los cambió en su copia y en el proyecto son otros: queda el de la copia. */
  conservados: string[]
  /** Los pidió y no están en el proyecto. */
  faltan: string[]
  /** El proyecto los tenía y ya no; la copia los conserva. */
  yaNoEstan: string[]
  /** Las de lo que quedó igual en los dos lados. Un conservado sigue con la de antes. */
  huellas: Huellas
}

/**
 * Lleva a la copia lo del proyecto: lo que el encargo pide (`trae`) y, al soltar la carpeta, lo que cambió en los
 * destinos de lo que entrega (`entrega`), sin lo que se arma ahí. Nunca pisa lo que el frente cambió en su copia.
 */
export async function traer(
  q: {
    proyecto: string
    copia: string
    trae: readonly string[]
    entrega?: readonly Par[]
    arma?: readonly string[]
  },
  huellas: Huellas,
): Promise<Traido> {
  const r: Traido = { traidos: [], conservados: [], faltan: [], yaNoEstan: [], huellas: {} }
  const vistos = new Set<string>()
  const pares = [
    // Primero lo entregado: si también lo trae, vale el lugar de la copia de donde sale.
    ...(q.entrega ?? []).map((x) => ({ en: limpia(x.a), copia: limpia(x.de), pedido: false })),
    ...q.trae.map((t) => ({ en: limpia(t), copia: limpia(t), pedido: true })),
  ]
  for (const p of pares) {
    await comprobarRuta(q.proyecto, p.en)
    await comprobarRuta(q.copia, p.copia)
    const hay = await archivosBajo(q.proyecto, p.en)
    if (p.pedido && !hay?.archivos.length) r.faltan.push(p.en)
    for (const f of hay?.archivos ?? []) {
      if (seArmaDentro(f, p.en, q.arma)) continue
      const suyo = cambiarRaiz(f, p.en, p.copia)
      if (vistos.has(clave(suyo))) continue
      vistos.add(clave(suyo))
      await comprobarRuta(q.copia, suyo)
      const [origen, destino] = [join(q.proyecto, f), join(q.copia, suyo)]
      const mo = await mirar(origen)
      const md = await mirar(destino).catch(noEsta)
      const base = huellas[clave(f)]
      if (!md) {
        // De un destino, lo que ya estaba y nadie cambió no hace falta: la carpeta puede ser enorme.
        // Si además lo pidió, lo lleva su propia vuelta.
        if (!p.pedido && (await sigueComo(origen, mo, base))) {
          vistos.delete(clave(suyo))
          continue
        }
      } else if (!md.isFile()) {
        r.conservados.push(suyo)
        continue
      } else if (await sonIguales(origen, mo, destino, md, base)) {
        r.huellas[clave(f)] = escribirHuella(mo, await resumen(origen))
        continue
      } else if (!(await sigueComo(destino, md, base))) {
        r.conservados.push(suyo)
        continue
      }
      // Lo que se llevó es lo que se leyó: si el del proyecto cambia después, su fecha ya no coincide.
      const sha = (await llevarUno(origen, destino, md)).split(':')[2] ?? ''
      r.huellas[clave(f)] = escribirHuella(mo, sha)
      r.traidos.push(suyo)
    }
    for (const f of (await archivosBajo(q.copia, p.copia))?.archivos ?? []) {
      const suyo = cambiarRaiz(f, p.copia, p.en)
      if (huellas[clave(suyo)] === undefined || r.yaNoEstan.includes(suyo)) continue
      if (!(await mirar(join(q.proyecto, suyo)).catch(noEsta))) r.yaNoEstan.push(suyo)
    }
  }
  return r
}

// ── Entregar ─────────────────────────────────────────────────────────────────────────────────────────────────────

type Que =
  /** No está en el proyecto, o está como lo dejó Iridium: se lleva. */
  | { que: 'llevar'; antes: Medida | null; bytes: number }
  /** Ya es el mismo. */
  | { que: 'igual' }
  /** El frente no lo cambió y en el proyecto es otro o ya no está: no hay nada que llevar. */
  | { que: 'ajeno' }
  /** Cambiaron los dos lados: no se toca. */
  | { que: 'choca' }

async function queHacer(origen: string, destino: string, base: string | undefined): Promise<Que> {
  const mo = await mirar(origen)
  const md = await mirar(destino).catch(noEsta)
  if (md && !md.isFile()) return { que: 'choca' }
  if (md && (await sonIguales(origen, mo, destino, md, base))) return { que: 'igual' }
  if (await sigueComo(origen, mo, base)) return { que: 'ajeno' }
  // Estaba y ya no: otro lo borró, y borrar también es un cambio.
  if (!md) return base ? { que: 'choca' } : { que: 'llevar', antes: null, bytes: mo.size }
  return (await sigueComo(destino, md, base))
    ? { que: 'llevar', antes: md, bytes: mo.size }
    : { que: 'choca' }
}

/** Cada archivo de lo que entrega, con su lugar en la copia y en el proyecto. */
async function deLaEntrega(
  q: { proyecto: string; copia: string; entrega: readonly Par[]; arma?: readonly string[] },
  faltan: string[],
): Promise<Par[]> {
  const salen: Par[] = []
  for (const x of q.entrega) {
    const [de, a] = [limpia(x.de), limpia(x.a)]
    await comprobarRuta(q.copia, de)
    await comprobarRuta(q.proyecto, a)
    const hay = await archivosBajo(q.copia, de)
    if (hay?.enlaces.length)
      throw new RutaMala(`«${hay.enlaces[0]}» es un enlace: hay que entregar el archivo de verdad`)
    if (!hay?.archivos.length) faltan.push(de)
    for (const f of hay?.archivos ?? []) {
      const suyo = cambiarRaiz(f, de, a)
      if (seArmaDentro(suyo, a, q.arma)) continue
      await comprobarRuta(q.proyecto, suyo)
      salen.push({ de: f, a: suyo })
    }
  }
  return salen
}

/**
 * Los que nombró para borrar y todavía están en el proyecto. `choca`: cambió por otro lado, el frente nunca lo vio o sigue
 * en su copia, que lo volvería a llevar.
 */
async function porBorrar(
  q: Entrega,
  huellas: Huellas,
): Promise<{ a: string; antes: Medida; choca: boolean }[]> {
  const salen: { a: string; antes: Medida; choca: boolean }[] = []
  for (const a of (q.borra ?? []).map(limpia)) {
    const x = q.entrega.find((y) => estaEn(a, limpia(y.a)))
    if (!x) continue
    await comprobarRuta(q.proyecto, a)
    const ruta = join(q.proyecto, a)
    const m = await mirar(ruta).catch(noEsta)
    if (!m) continue
    if (!m.isFile())
      throw new RutaMala(
        `«${a}» no es un archivo: para borrar se nombra cada archivo. Sácalo nombrándolo en \`seQuedan\``,
      )
    const enCopia = await mirar(join(q.copia, cambiarRaiz(a, limpia(x.a), limpia(x.de)))).catch(noEsta)
    if (enCopia)
      throw new RutaMala(
        `«${a}» se iba a borrar del proyecto y sigue en tu copia: bórralo también ahí, o nómbralo en \`seQuedan\` si no va a borrarse`,
      )
    salen.push({ a, antes: m, choca: !(await sigueComo(ruta, m, huellas[clave(a)])) })
  }
  return salen
}

/**
 * Lo que git no guarda y el frente hizo o cambió en su copia sin que su encargo lo nombre en `entrega`. Iridium no lo
 * llevaría, y el frente lo copiaría a mano: sin la copia de antes y pisando lo que haya cambiado otro (PA-I17).
 */
export async function sinNombrar(
  q: { proyecto: string; copia: string; entrega: readonly Par[]; arma?: readonly string[] },
  huellas: Huellas,
): Promise<string[]> {
  const salen: string[] = []
  const nombradas = [...q.entrega.map((x) => x.de), ...(q.arma ?? [])].map((r) => clave(limpia(r)))
  for (const { relativa } of await queCuidar(q.copia, (await ignoradas(q.copia)) ?? [])) {
    const suya = clave(relativa)
    if (nombradas.some((n) => suya === n || suya.startsWith(`${n}/`))) continue
    const [origen, destino] = [join(q.copia, relativa), join(q.proyecto, relativa)]
    const mo = await mirar(origen)
    // Lo trajo Iridium y no lo tocó.
    if (await sigueComo(origen, mo, huellas[suya])) continue
    const md = await mirar(destino).catch(noEsta)
    if (md?.isFile() && (await sonIguales(origen, mo, destino, md, huellas[suya]))) continue
    salen.push(relativa)
  }
  return salen
}

export interface Entrega extends QueEntrega {
  cambia: readonly string[]
  entrega: readonly Par[]
  /** Lo que se arma en el proyecto: no se lleva, y no va a la copia de antes. */
  arma?: readonly string[]
  /** Archivos del proyecto, dentro de lo que entrega, que nombró para borrar. */
  borra?: readonly string[]
  hoja?: string
}

export interface Revision {
  /** Lo que no está en la copia, con la hoja. */
  faltan: string[]
  /** Los del proyecto que cambiaron por otro lado. */
  chocan: string[]
  /** Los del proyecto que son otros o ya no están y el frente no cambió: quedan como están. */
  ajenos: string[]
  /** Los del proyecto que hay que llevar. */
  llevar: string[]
  /** Lo que va a la copia de antes, para `guardarAntes`. */
  antes: { relativa: string; bytes: number }[]
  /** De eso, las carpetas pesadas que git ignora: quizá se vuelven a armar (T-431). */
  pesadas: Pesada[]
  /** Por qué no entra; el turno espera. */
  sinLugar: string | null
  /** Si es la papelera la que no tiene lugar, qué se puede hacer (T-382). */
  papelera?: PapeleraSinLugar
}

/**
 * Lo que se comprueba antes de dar la carpeta, sin tocar nada. Tira `RutaMala` si una ruta sale de su carpeta. Con la
 * copia de antes ya hecha (se cortó y sigue), no la vuelve a calcular.
 */
export async function revisarEntrega(
  datos: string,
  q: Entrega,
  huellas: Huellas,
  lugar: OpcionesLugar = {},
): Promise<Revision> {
  const r: Revision = {
    faltan: [],
    chocan: [],
    ajenos: [],
    llevar: [],
    antes: [],
    pesadas: [],
    sinLugar: null,
  }
  if (q.hoja) {
    await comprobarRuta(q.copia, limpia(q.hoja))
    if (!(await mirar(join(q.copia, limpia(q.hoja))).catch(noEsta))?.isFile()) r.faltan.push(limpia(q.hoja))
  }
  const pisa: { relativa: string; bytes: number }[] = []
  let llevar = 0
  for (const x of await deLaEntrega(q, r.faltan)) {
    const h = await queHacer(join(q.copia, x.de), join(q.proyecto, x.a), huellas[clave(x.a)])
    if (h.que === 'choca') r.chocan.push(x.a)
    else if (h.que === 'ajeno') r.ajenos.push(x.a)
    else if (h.que === 'llevar') {
      r.llevar.push(x.a)
      llevar += h.bytes
      if (h.antes) pisa.push({ relativa: x.a, bytes: h.antes.size })
    }
  }
  for (const b of await porBorrar(q, huellas)) {
    if (b.choca) r.chocan.push(b.a)
    else pisa.push({ relativa: b.a, bytes: b.antes.size })
  }
  if (!(await antesDe(datos, q))) {
    r.antes = await loDeAntes(q, pisa)
    r.pesadas = await lasPesadas(q, r.antes, lugar.tope)
  }
  const falta = await faltaLugar(datos, q, r.antes, llevar, lugar)
  if (falta) {
    r.sinLugar = falta.motivo
    if (falta.papelera) r.papelera = falta.papelera
  }
  return r
}

/** Lo que un encargo cambia, entrega y arma en su proyecto. */
type QueCambia = Pick<Entrega, 'proyecto' | 'cambia' | 'entrega' | 'arma'>

/** De la copia de antes, las carpetas pesadas que git ignora. */
async function lasPesadas(
  q: QueCambia,
  antes: readonly { relativa: string; bytes: number }[],
  tope = TOPE_PAPELERA,
): Promise<Pesada[]> {
  const minimo = minimoPesada(tope)
  if (antes.reduce((t, a) => t + a.bytes, 0) < minimo) return []
  const deGit = await ignoradas(q.proyecto)
  if (!deGit) return []
  const cambia = q.cambia.map(limpia)
  const archivos = antes.map((a) => ({ ...a, entrega: !cambia.some((c) => estaEn(a.relativa, c)) }))
  return agruparPesadas(archivos, deGit, [...cambia, ...q.entrega.map((x) => x.a)], minimo)
}

/**
 * Las carpetas pesadas que se copiarían antes de cada turno, al dejar o cambiar un encargo. De lo que entrega todavía no
 * se sabe qué va a pisar: eso se ve al darle la carpeta.
 */
export async function pesadasDe(q: QueCambia, tope?: number): Promise<Pesada[]> {
  return q.cambia.length ? lasPesadas(q, await loDeAntes(q, []), tope) : []
}

/**
 * Lo que git no podría devolver: de lo que cambia, lo ignorado y lo sin guardar; los niveles; y todo lo que se pisa o se
 * borra. De una carpeta que se entrega, solo eso: lo que la copia no tiene no se toca, y guardarlo podía ser copiar 7 GB
 * (T-387). Lo que se arma en el proyecto se vuelve a armar.
 */
async function loDeAntes(
  q: QueCambia,
  pisa: readonly { relativa: string; bytes: number }[],
): Promise<{ relativa: string; bytes: number }[]> {
  const cambia = [...new Set(q.cambia.map(limpia))]
  const seArma = (r: string) => (q.arma ?? []).some((a) => estaEn(r, limpia(a)))
  for (const c of [...cambia, ...(q.arma ?? []).map(limpia)]) await comprobarRuta(q.proyecto, c)
  const sueltas = await sinGit(q.proyecto)
  const estan = async (rutas: readonly string[]) => {
    const hay = await Promise.all(rutas.map((x) => mirar(join(q.proyecto, x)).catch(noEsta)))
    return rutas.filter((_, i) => hay[i])
  }
  const rutas = (sueltas ? enComun(cambia, sueltas) : cambia).filter((r) => !seArma(r))
  const suyas = (await queCuidar(q.proyecto, await estan(rutas))).filter((a) => !seArma(a.relativa))
  const niveles = await queCuidar(q.proyecto, sueltas ? await estan(sueltas) : [''], { solo: esNivel })
  const todo = new Map([...niveles, ...suyas, ...pisa].map((a) => [clave(a.relativa), a]))
  return [...todo.values()].sort((a, b) => a.relativa.localeCompare(b.relativa, 'es'))
}

/** Un archivo del proyecto cambió por otro lado entre que se revisó y se llevó. */
export class EntregaChoca extends Error {
  constructor(readonly archivos: string[]) {
    super(`Cambió por otro lado: ${archivos.join(', ')}`)
  }
}

/**
 * Lleva al proyecto lo que cambió, con la copia de antes ya hecha. Se puede repetir: lo que ya llegó queda igual y
 * sigue desde el que faltaba. Si alguno choca, no lleva ninguno. `alLlevar` anota la huella de cada uno al terminarlo.
 * Lo que está en el proyecto y no en la copia queda como está: se borra solo lo que nombró en `borra`.
 */
export async function entregar(
  datos: string,
  q: Entrega,
  huellas: Huellas,
  alLlevar: (huellas: Huellas, sin?: string[]) => Promise<unknown>,
): Promise<{ llevados: string[]; ajenos: string[]; borrados: string[] }> {
  const antes = await antesDe(datos, q)
  if (!antes) throw new Error('Falta la copia de antes: sin ella no se toca el proyecto')
  const faltan: string[] = []
  const pares = await deLaEntrega(q, faltan)
  if (faltan.length) throw new Error(`No está en la copia: ${faltan.join(', ')}`)
  const hacer = async (x: Par) => queHacer(join(q.copia, x.de), join(q.proyecto, x.a), huellas[clave(x.a)])
  const chocan: string[] = []
  // De a uno: pueden ser miles y pesados.
  for (const x of pares) if ((await hacer(x)).que === 'choca') chocan.push(x.a)
  for (const b of await porBorrar(q, huellas)) if (b.choca) chocan.push(b.a)
  if (chocan.length) throw new EntregaChoca(chocan)

  const guardado = async (a: string) => {
    if (!(await mirar(join(antes.carpeta, a)).catch(noEsta)))
      throw new Error(`«${a}» no está en la copia de antes: no se toca`)
  }
  const r = { llevados: [] as string[], ajenos: [] as string[], borrados: [] as string[] }
  for (const x of pares) {
    const destino = join(q.proyecto, x.a)
    // De nuevo, por si cambió mientras se llevaban los demás.
    const h = await hacer(x)
    if (h.que === 'choca') throw new EntregaChoca([x.a])
    if (h.que === 'ajeno') r.ajenos.push(x.a)
    else if (h.que === 'igual') {
      // Llegó y se cortó antes de anotarlo.
      await borrarTodo(`${destino}${A_MEDIAS}`)
      const m = await mirar(destino)
      if (!(await sigueComo(destino, m, huellas[clave(x.a)])))
        await alLlevar({ [clave(x.a)]: escribirHuella(m, await resumen(destino)) })
    } else {
      if (h.antes) await guardado(x.a)
      await alLlevar({ [clave(x.a)]: await llevarUno(join(q.copia, x.de), destino, h.antes) })
      r.llevados.push(x.a)
    }
  }
  for (const b of await porBorrar(q, huellas)) {
    if (b.choca) throw new EntregaChoca([b.a])
    await guardado(b.a)
    await borrarTodo(join(q.proyecto, b.a))
    await alLlevar({}, [clave(b.a)])
    r.borrados.push(b.a)
  }
  return r
}
