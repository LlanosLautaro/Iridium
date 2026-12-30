// Publicar la Biblioteca (PL-I30, T-372, D-430), sin disco ni red: la ficha y el zip de lo publicado, cómo se comprueba
// el que se baja, cuál es más nueva y el repaso que corre antes de subir. Lo usan la app y `tools/publicar.ts`, que lo
// carga con Node solo: por eso los imports llevan la extensión.
import { createHash } from 'node:crypto'
import type { Hallado, LoHallado } from '../../compartido/biblioteca.ts'
import { leerEntrada } from './biblioteca.ts'
import {
  EXTENSIONES_BIBLIOTECA,
  entradaDe,
  type FichaPublicada,
  FORMATO_BIBLIOTECA,
  type Huellas,
  huellaDe,
  leerFicha,
  rutaDeBiblioteca,
} from './biblioteca-cambios.ts'
import {
  comoSeGuarda,
  type LugarPrivado,
  lineaDe,
  loPrivado,
  lugaresPrivados,
  malEscritas,
  type ReglaPrivada,
  reglasPrivadas,
} from './biblioteca-guardar.ts'
import type { Privado } from './repaso.ts'
import { armarZip, leerZip, type TopesDeZip } from './zip.ts'

export const ZIP_BIBLIOTECA = 'biblioteca.zip'
export const FICHA_BIBLIOTECA = 'biblioteca.json'
/** Lo que puede traer una biblioteca publicada. */
export const TOPES_BIBLIOTECA: TopesDeZip = { archivos: 2000, bytes: 20 * 1024 * 1024 }
/** La ficha de 2000 archivos pesa la mitad de esto. */
export const LARGO_FICHA = 512 * 1024

/** Una biblioteca lista para subir, o recién bajada y comprobada. */
export interface Publicada {
  ficha: FichaPublicada & { huella: string }
  zip: Buffer
  /** El texto de cada archivo, por su ruta. */
  archivos: Map<string, Buffer>
}

const huellaDelZip = (zip: Buffer) => createHash('sha256').update(zip).digest('hex')
const porRuta = ([a]: [string, unknown], [b]: [string, unknown]) => (a < b ? -1 : a > b ? 1 : 0)

/** La ficha y el zip de estos textos: solo entradas y sus archivos, siempre en el mismo orden. */
export function armarPublicada(textos: ReadonlyMap<string, string>, publicada: string): Publicada {
  const archivos = new Map(
    [...textos].sort(porRuta).map(([ruta, texto]) => {
      if (!rutaDeBiblioteca(ruta)) throw new Error(`${ruta} no es un archivo de la biblioteca`)
      return [ruta, Buffer.from(comoSeGuarda(texto), 'utf8')] as const
    }),
  )
  if (!archivos.size) throw new Error('no hay ninguna entrada')
  const zip = armarZip([...archivos].map(([ruta, datos]) => ({ ruta, datos })))
  const ficha = {
    formato: FORMATO_BIBLIOTECA,
    publicada,
    huella: huellaDelZip(zip),
    archivos: Object.fromEntries([...archivos].map(([r, d]) => [r, huellaDe(d.toString('utf8'))])),
  }
  return { ficha, zip, archivos }
}

export const textoDeFicha = (f: FichaPublicada): string => `${JSON.stringify(f, null, 2)}\n`

/** La ficha de una publicada, que viene de afuera: revisada antes de pedir su zip. */
export function leerFichaPublicada(texto: string): Publicada['ficha'] {
  const f = leerFicha(texto)
  if (f.formato > FORMATO_BIBLIOTECA)
    throw new Error('es de un formato más nuevo: entra cuando Iridium se actualice')
  const { huella } = f
  if (!huella || !/^[a-f\d]{64}$/.test(huella)) throw new Error('la ficha no dice la huella de su zip')
  if (!/^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(f.publicada) || Number.isNaN(Date.parse(f.publicada)))
    throw new Error('la ficha no dice cuándo se publicó')
  const rutas = Object.keys(f.archivos)
  if (!rutas.length || rutas.length > TOPES_BIBLIOTECA.archivos)
    throw new Error(`la ficha dice que trae ${rutas.length} archivos`)
  const mala = rutas.find((r) => !rutaDeBiblioteca(r))
  if (mala) throw new Error(`la ficha nombra ${mala}, que no es de la biblioteca`)
  return { ...f, huella }
}

/** El zip comprobado contra su ficha: entero, con esos archivos y ninguno más. Si algo no coincide, falla. */
export function abrirPublicada(ficha: Publicada['ficha'], zip: Buffer): Publicada {
  if (huellaDelZip(zip) !== ficha.huella) throw new Error('el zip no es el que dice su ficha')
  const leidos = leerZip(zip, TOPES_BIBLIOTECA, (r) => rutaDeBiblioteca(r) && r in ficha.archivos)
  const archivos = new Map(leidos.map((x) => [x.ruta, x.datos]))
  for (const [ruta, huella] of Object.entries(ficha.archivos)) {
    const datos = archivos.get(ruta)
    if (!datos) throw new Error(`al zip le falta ${ruta}`)
    if (huellaDe(datos.toString('utf8')) !== huella) throw new Error(`${ruta} no es el que dice la ficha`)
  }
  return { ficha, zip, archivos }
}

// ---------- El repaso ----------

export interface ParaRepasar {
  textos: ReadonlyMap<string, string>
  privado: Privado
  /** Lo que ya trae la app: un nombre de proyecto que aparece ahí es una palabra común («Scripts»). */
  comunes: string
  /** Las entradas que nombra el framework: tienen que estar. */
  fijas: ReadonlySet<string>
  /** Las que tienen una versión nueva sin elegir. */
  esperan: readonly string[]
  /** Los programas que ya se miraron: los de la última publicada, o los que trajo la app. */
  programas: Huellas
  /** Entre una entrada y otra: el repaso tarda, y la ventana no se puede trabar mientras tanto. */
  respiro?: () => Promise<void>
}

const DICHO: Record<string, string> = {
  'una ruta de la PC': 'Dice una carpeta de tu PC',
  'un correo': 'Dice un correo',
  'el nombre de un proyecto': 'Dice el nombre de uno de tus proyectos',
  'una clave': 'Tiene algo que parece una clave',
  'una carpeta de otra persona': 'Nombra una carpeta de otra persona. No frena: puede ser de un ejemplo',
}
const DE_OTRA = 'una carpeta de otra persona'
const LARGO_RENGLON = 160
/** Lo que se ve antes y después de lo encontrado en un renglón largo: una clave puede estar justo después. */
const ANTES = 50
const DESPUES = 90
type Trozo = LoHallado['renglones'][number]
/** Un pedazo de un renglón: de qué letra a qué letra del texto. */
interface Pedazo {
  inicio: number
  desde: number
  hasta: number
  fin: number
}
/** Un renglón para mirarlo: entero, o si es largo, el pedazo donde está lo encontrado (`de` y `a`, letras del texto). */
function pedazoDe(texto: string, de: number, a: number): Pedazo {
  const inicio = texto.lastIndexOf('\n', de - 1) + 1
  const corte = texto.indexOf('\n', de)
  const fin = inicio + texto.slice(inicio, corte < 0 ? texto.length : corte).trimEnd().length
  if (fin - inicio <= LARGO_RENGLON) return { inicio, desde: inicio, hasta: fin, fin }
  const desde = Math.max(inicio, de - ANTES)
  return { inicio, desde, hasta: Math.min(fin, Math.max(a + DESPUES, desde + LARGO_RENGLON)), fin }
}
/**
 * Los renglones de lo encontrado; si sigue abajo («Contraseña» y la clave en el otro renglón), también ese.
 * @param todos lo encontrado de cualquier clase en ese archivo: un renglón con un correo y un enlace roto es uno solo.
 * @param mostrados los que ya salieron con lo anterior, para no repetirlos.
 */
function renglonesDe(
  texto: string,
  lugares: readonly LugarPrivado[],
  todos: readonly LugarPrivado[],
  mostrados: Set<number>,
): Trozo[] {
  const r: Pedazo[] = []
  // Dos pedazos del mismo renglón que se pisan se muestran como uno solo.
  const sumar = (x: Pedazo) => {
    const otro = r.find((y) => y.inicio === x.inicio && x.desde <= y.hasta && y.desde <= x.hasta)
    if (!otro) {
      if (x.hasta > x.desde) r.push(x)
      return
    }
    otro.desde = Math.min(otro.desde, x.desde)
    otro.hasta = Math.max(otro.hasta, x.hasta)
  }
  const suyos: number[] = []
  for (const l of [...todos].sort((a, b) => a.desde - b.desde)) {
    const corte = texto.slice(l.desde, l.hasta).trimEnd().indexOf('\n')
    const donde = [pedazoDe(texto, l.desde, corte < 0 ? l.hasta : l.desde + corte)]
    if (texto.slice(l.desde, l.hasta).includes('\n')) {
      const abajo = l.hasta + (/^\s*/.exec(texto.slice(l.hasta, l.hasta + 200))?.[0].length ?? 0)
      donde.push(pedazoDe(texto, abajo, abajo))
    }
    for (const x of donde) {
      sumar(x)
      if (lugares.includes(l)) suyos.push(x.desde)
    }
  }
  return r
    .filter((x) => !mostrados.has(x.desde) && suyos.some((d) => d >= x.desde && d <= x.hasta))
    .slice(0, MAXIMO_RENGLONES)
    .map((x) => {
      mostrados.add(x.desde)
      return {
        linea: lineaDe(texto, x.desde),
        texto: `${x.desde > x.inicio ? '…' : ''}${texto.slice(x.desde, x.hasta).trim()}${x.hasta < x.fin ? '…' : ''}`,
      }
    })
}
const MAXIMO_RENGLONES = 6

/**
 * Un texto sin lo privado que diga: es lo que va en el pedido y en el registro. De una clave no se sabe dónde termina, así
 * que se tapa todo.
 */
function tapar(texto: string, reglas: readonly ReglaPrivada[]): string {
  const lugares = lugaresPrivados(texto, reglas)
  if (lugares.some((l) => l.que === 'una clave')) return '…'
  let r = ''
  let sigo = 0
  for (const { desde, hasta } of lugares.sort((a, b) => a.desde - b.desde)) {
    if (hasta <= sigo) continue
    r += desde > sigo || !r ? `${texto.slice(sigo, desde)}…` : ''
    sigo = hasta
  }
  return r + texto.slice(sigo)
}

/** Dónde está lo mal escrito, si es algo que está y no algo que falta: el dato de arriba, o el enlace que no lleva a nada. */
function dondeEsta(texto: string, p: { linea: number | null; texto: string }): number | null {
  // Lo de un bloque de código es un ejemplo, no el enlace; tapado mide lo mismo.
  const lineas = texto.replace(/^```[\s\S]*?^```/gm, (b) => b.replace(/[^\n]/g, ' ')).split('\n')
  const lugar = (i: number, que = '') =>
    lineas.slice(0, i).reduce((n, l) => n + l.length + 1, 0) + Math.max(0, (lineas[i] ?? '').indexOf(que))
  if (p.linea) return lugar(p.linea - 1)
  const dato = /^\*\*[^*]+:\*\*/.exec(p.texto)?.[0]
  const nombrado = /^(?:enlaza a|nombra) `([^`]+)`/.exec(p.texto)?.[1]
  const escrito =
    nombrado && ['(', '`'].map((s) => s + nombrado).find((x) => lineas.some((l) => l.includes(x)))
  const titulo = /^termina con `([^`]+)`/.exec(p.texto)?.[1]
  const i = lineas.findIndex((l) =>
    dato
      ? l.startsWith(dato)
      : nombrado
        ? l.includes(escrito || nombrado)
        : titulo !== undefined && l === titulo,
  )
  return i < 0 ? null : lugar(i, escrito || nombrado)
}
const enLineas = (l: readonly number[]) =>
  l.length === 1 ? `la línea ${l[0]}` : `las líneas ${l.slice(0, -1).join(', ')} y ${l.at(-1)}`
/** Un problema de la biblioteca sin las marcas de Markdown: «enlaza a juegos/mapas.md, que no existe». */
const sinMarcas = (t: string) =>
  t.replace(/\*\*/g, '').replace(/`([^`]*)`/g, (_, x: string) => (/[ ·#]/.test(x) ? `«${x.trim()}»` : x))

/**
 * El repaso de antes de publicar: nada mal escrito (en ninguna entrada, no solo en lo que cambió) y nada privado, con la
 * duda del lado de frenar (`enDuda`). Dice qué es y en qué línea; nunca lo encontrado. Lo que solo avisa no impide publicar. Lo que frena va primero.
 */
export async function repasarBiblioteca(p: ParaRepasar): Promise<Hallado[]> {
  const reglas = reglasPrivadas(p.privado, p.comunes, { enDuda: true })
  const tituloDe = (entrada: string) => leerEntrada(p.textos.get(entrada) ?? '').titulo ?? entrada
  const r = new Map<string, Hallado>()
  const sumar = (ruta: string, frena: boolean, texto: string, renglones: LoHallado['renglones'] = []) => {
    const entrada = entradaDe(ruta)
    const clave = `${frena} ${entrada}`
    const suyo = r.get(clave) ?? {
      ruta: entrada,
      titulo: tituloDe(entrada),
      sinDato: { ruta: tapar(entrada, reglas), titulo: tapar(tituloDe(entrada), reglas) },
      frena,
      abre: p.textos.has(entrada) && rutaDeBiblioteca(entrada),
      que: [],
    }
    const donde = ruta === entrada ? '' : `${tapar(ruta.split('/').pop() ?? '', reglas)}: `
    suyo.que.push({ texto: `${donde}${texto}`, renglones })
    r.set(clave, suyo)
  }

  const bytes = [...p.textos.values()].reduce((n, t) => n + Buffer.byteLength(t), 0)
  if (p.textos.size > TOPES_BIBLIOTECA.archivos || bytes > TOPES_BIBLIOTECA.bytes)
    sumar('La biblioteca entera', true, 'Es demasiado grande para publicarla: hasta 2000 archivos y 20 MB')
  for (const ruta of p.textos.keys())
    if (!rutaDeBiblioteca(ruta))
      sumar(
        ruta,
        true,
        `Su nombre no sirve para publicarla: va sin espacios ni tildes, en la carpeta de su área (${EXTENSIONES_BIBLIOTECA.join(', ')})`,
      )
  const privados = new Map<string, LugarPrivado[]>()
  for (const [ruta, texto] of p.textos) {
    await p.respiro?.()
    privados.set(ruta, lugaresPrivados(texto, reglas))
  }
  const malas = malEscritas(p.textos).map((x) => {
    const lugar = dondeEsta(p.textos.get(x.archivo) ?? '', x)
    return { ...x, lugar, lugares: lugar === null ? [] : [{ que: '', desde: lugar, hasta: lugar }] }
  })
  const mostrados = new Map<string, Set<number>>()
  // Lo que frena y lo que avisa van en tarjetas aparte: cada una muestra sus renglones.
  const ver = (ruta: string, frena: boolean, lugares: readonly LugarPrivado[]) => {
    const clave = `${frena} ${ruta}`
    const ya = mostrados.get(clave) ?? new Set<number>()
    mostrados.set(clave, ya)
    const todos = [
      ...(frena ? malas.filter((m) => m.archivo === ruta).flatMap((m) => m.lugares) : []),
      ...(privados.get(ruta) ?? []).filter((l) => (l.que !== DE_OTRA) === frena),
    ]
    return renglonesDe(p.textos.get(ruta) ?? '', lugares, todos, ya)
  }
  for (const x of malas) {
    const texto = p.textos.get(x.archivo) ?? ''
    const { lugar } = x
    sumar(
      x.archivo,
      true,
      `Está mal escrita${lugar === null ? '' : `, en la línea ${lineaDe(texto, lugar)}`}: ${tapar(sinMarcas(x.texto), reglas)}`,
      ver(x.archivo, true, x.lugares),
    )
  }
  for (const ruta of p.fijas)
    if (!p.textos.has(ruta))
      sumar(ruta, true, 'No está, y el framework la nombra: recupérala de sus versiones')

  for (const [ruta, texto] of p.textos) {
    const lugares = privados.get(ruta) ?? []
    for (const que of new Set(lugares.map((l) => l.que))) {
      const suyos = lugares.filter((l) => l.que === que)
      const lineas = [...new Set(suyos.map((l) => lineaDe(texto, l.desde)))].sort((a, b) => a - b)
      const dicho = DICHO[que] ?? `Dice ${que}`
      const [antes = dicho, ...resto] = dicho.split('. ')
      sumar(
        ruta,
        que !== DE_OTRA,
        [`${antes}, en ${enLineas(lineas)}`, ...resto].join('. '),
        ver(ruta, que !== DE_OTRA, suyos),
      )
    }
    for (const { que } of loPrivado(ruta, reglas))
      sumar(ruta, true, `${DICHO[que] ?? `Dice ${que}`}, en su nombre`)
    if (ruta.endsWith('.py') && p.programas[ruta] !== huellaDe(texto))
      sumar(
        ruta,
        false,
        'Es un programa nuevo o cambiado, y otras IA lo van a correr. Míralo antes de publicar',
      )
  }
  for (const ruta of p.esperan)
    if (p.textos.has(ruta))
      sumar(ruta, false, 'Tiene una versión nueva que todavía no elegiste. Sale la tuya')
  return [...r.values()].sort((a, b) => Number(b.frena) - Number(a.frena))
}
