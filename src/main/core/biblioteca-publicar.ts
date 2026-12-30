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
import { comoSeGuarda, loPrivado, malEscritas, reglasPrivadas } from './biblioteca-guardar.ts'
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
const LARGO_RENGLON = 160
const renglon = (texto: string, linea: number) => {
  const t = (texto.split('\n')[linea - 1] ?? '').trim()
  return { linea, texto: t.length > LARGO_RENGLON ? `${t.slice(0, LARGO_RENGLON)}…` : t }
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
  const r = new Map<string, Hallado>()
  const sumar = (ruta: string, frena: boolean, texto: string, renglones: LoHallado['renglones'] = []) => {
    const entrada = entradaDe(ruta)
    const clave = `${frena} ${entrada}`
    const suyo = r.get(clave) ?? {
      ruta: entrada,
      titulo: leerEntrada(p.textos.get(entrada) ?? '').titulo ?? entrada,
      frena,
      abre: p.textos.has(entrada) && rutaDeBiblioteca(entrada),
      que: [],
    }
    const donde = ruta === entrada ? '' : `${ruta.split('/').pop()}: `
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
  for (const x of malEscritas(p.textos)) sumar(x.archivo, true, `Está mal escrita: ${sinMarcas(x.texto)}`)
  for (const ruta of p.fijas)
    if (!p.textos.has(ruta))
      sumar(ruta, true, 'No está, y el framework la nombra: recupérala de sus versiones')

  const reglas = reglasPrivadas(p.privado, p.comunes, { enDuda: true })
  for (const [ruta, texto] of p.textos) {
    await p.respiro?.()
    for (const { que, lineas } of loPrivado(texto, reglas)) {
      const dicho = DICHO[que] ?? `Dice ${que}`
      const [antes = dicho, ...resto] = dicho.split('. ')
      sumar(
        ruta,
        que !== 'una carpeta de otra persona',
        [`${antes}, en ${enLineas(lineas)}`, ...resto].join('. '),
        lineas.slice(0, 5).map((l) => renglon(texto, l)),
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
