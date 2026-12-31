// La ruta de un frente (Mapa, D-139, D-145; `modulos/mapa/diseno-tecnico.md`): la sección `## Ruta` del `estado.md`
// de un frente, una lista de casillas en orden con sus ramas. Los códigos de cada línea no se muestran: dicen qué
// pregunta espera, qué trabajo es y a qué iteración lleva. Sin disco.
import { mismoNombre } from '../../compartido/orden'
import { leerIteraciones } from './mapa'
import { lineasFueraDeCodigo, partirLineas, textoPlano } from './visor/lineas'

export type MarcaRuta = 'hecho' | 'viene' | 'descartado' | 'otro'

/** Cuánto cuesta un paso (Frentes, D-175, D-178): una iteración, no el frente entero. */
export type TamanoPaso = 'chico' | 'mediano' | 'grande'

export interface PasoRuta {
  /** Lo que se muestra: sin los códigos. */
  texto: string
  /** El nombre para mirarlo en Frentes: con los códigos que son parte de una frase, «después de T-7 y T-8» (T-398). */
  entero: string
  marca: MarcaRuta
  /** Las `Q-n`, los `T-n` y la iteración (`MA-I1`) que nombra la línea. */
  preguntas: string[]
  trabajo: string[]
  iteracion: string | null
  /** Las marcas del paréntesis final (D-178): el tamaño y si la IA lo puede hacer sin preguntar. */
  tamano: TamanoPaso | null
  sola: boolean
  /** No va solo porque espera algo que no es del usuario: otro frente o algo que tiene que pasar, dicho en el paso. */
  depende: boolean
  /** Desde 1, en el `estado.md`. */
  linea: number
  ramas: PasoRuta[]
}

export interface ProblemaRuta {
  linea: number
  texto: string
}

export interface RutaLeida {
  pasos: PasoRuta[]
  problemas: ProblemaRuta[]
}

const CODIGO = /\b(?:Q-\d+|T-\d+|D-\d+|R-\d+|[A-Z]{1,3}-I\d+|I-\d+)\b/g

const MARCA = /^(?:chico|mediano|grande|sola|depende)$/

/** Las palabras sueltas del paréntesis final de un paso: ahí van los códigos y las marcas (D-178). */
function finalDe(plano: string): { dentro: string; palabras: string[] } | null {
  const m = /\(([^()]*)\)\s*$/.exec(plano)
  if (!m) return null
  const dentro = m[1] ?? ''
  return { dentro, palabras: dentro.split(/[\s,;·]+/).filter(Boolean) }
}

/** El tamaño y `sola` del paréntesis final de un paso; solo ahí, para que «grande» en el texto siga siendo texto. */
export function marcasDe(texto: string): {
  tamano: TamanoPaso | null
  sola: boolean
  depende: boolean
  tamanos: TamanoPaso[]
} {
  const palabras = finalDe(textoPlano(texto))?.palabras ?? []
  const tamanos = palabras.filter((p): p is TamanoPaso => p === 'chico' || p === 'mediano' || p === 'grande')
  return {
    tamano: tamanos[0] ?? null,
    sola: palabras.includes('sola'),
    depende: palabras.includes('depende'),
    tamanos,
  }
}

/**
 * Los trabajos y las iteraciones que nombra lo que espera un `depende`: `(T-261, grande, depende; después de las
 * maquetas desde la UX, T-259)` da `T-259`. Los sueltos de antes de la marca son los del paso.
 */
export function esperaDeDepende(texto: string): string[] {
  return (motivoDeDepende(texto).match(CODIGO) ?? []).filter((c) => DE_TRABAJO.test(c))
}

const DE_TRABAJO = /^(?:T-\d+|[A-Z]{1,3}-I\d+|I-\d+)$/
const DE_ITERACION = /^(?:[A-Z]{1,3}-I\d+|I-\d+)$/

/** Si una parte del paréntesis es solo códigos y marcas: «T-8», «T-8 y T-9», «AR-I1 chico». */
const esSuelta = (parte: string) =>
  parte
    .replace(CODIGO, ' ')
    .split(/\s+/)
    .every((p) => !p || p === 'y' || p === 'e' || MARCA.test(p))

/** Las partes de un paréntesis: las palabras del paso (sus códigos) y, si lleva `depende`, lo que dice que espera. */
function partirParentesis(dentro: string): { propias: string[]; espera: string[] } {
  const partir = (t: string) =>
    t
      .split(/[,;·]/)
      .map((p) => p.trim())
      .filter(Boolean)
  const m = /(?:^|[\s,;·])depende(?=$|[\s,;·])/.exec(dentro)
  if (!m) return { propias: partir(dentro), espera: [] }
  const propias: string[] = []
  const espera: string[] = []
  // Antes de la marca, los códigos sueltos son los del paso, salvo que sigan a algo dicho en palabras: «después de T-7,
  // T-8, chico, depende» espera a los dos.
  let enFrase = false
  for (const p of partir(dentro.slice(0, m.index))) {
    if (MARCA.test(p)) enFrase = false
    else if (!esSuelta(p)) enFrase = true
    if (enFrase) espera.push(p)
    else propias.push(p)
  }
  const [primera, ...resto] = partir(dentro.slice(m.index + m[0].length)).filter((p) => !MARCA.test(p))
  // «depende de T-8»: el «de» es de la marca.
  if (primera) espera.push(primera.replace(/^del?\s+/i, ''))
  return { propias, espera: [...espera, ...resto] }
}

const EMPIEZA_A_ESPERAR = String.raw`(?:despu[eé]s de|luego de|tras|cuando|hasta|una vez|apenas|en cuanto|esperar?|si|con)\s`
const ALGO_NOMBRADO = String.raw`(?:\b(?:T-\d+|Q-\d+|[A-Z]{1,3}-I\d+|I-\d+)\b|\b[Hh]itos?\s+\d)`

/**
 * Lo que se espera, dicho en el nombre del paso y no en el paréntesis: «La torre, después de T-8 (chico, depende)». El
 * formato lo pide adentro; si nombra algo, se lee igual.
 */
const ESPERA_EN_EL_NOMBRE = new RegExp(
  `(?:^|[\\s(])(${EMPIEZA_A_ESPERAR}[^()]*?${ALGO_NOMBRADO}[^()]*)\\)?\\s*$`,
  'i',
)
/** Sin nombrar nada no se sabe si es lo que espera o lo que el paso hace: «Un sonido, tras cada partida». */
const QUIZAS_ESPERA = new RegExp(`(?:^|[\\s(])${EMPIEZA_A_ESPERAR.replace('|si|con', '|si')}`, 'i')

const nombreDelPaso = (plano: string) => plano.replace(/\s*\([^()]*\)\s*$/, '')

/** El nombre de un paso que espera, sin el final que queda suelto al sacarle los códigos: «La torre, después de». */
export const sinEsperaSuelta = (texto: string) =>
  texto.replace(
    /[\s,;:.—–-]+(?:despu[eé]s de|luego de|tras|cuando|hasta|una vez|apenas|en cuanto|si|con)(?:\s+(?:est[eé]n?|lleguen?|llega|terminen?|terminad[oa]|hech[oa]|el|la|los|las))*\s*$/i,
    '',
  )

/** Lo que dice que espera un paso `depende`, a los dos lados de la marca, con sus códigos: «después de T-259». */
export function motivoDeDepende(texto: string): string {
  if (!marcasDe(texto).depende) return ''
  const plano = textoPlano(texto)
  const antes = ESPERA_EN_EL_NOMBRE.exec(nombreDelPaso(plano))?.[1]
  return [...(antes ? [antes] : []), ...partirParentesis(finalDe(plano)?.dentro ?? '').espera].join(', ')
}

/** Una iteración, por los pasos de las rutas que la llevan: `parte`, con uno hecho y otro por hacer. */
export interface IteracionDeRutas {
  titulo: string
  frente: string | null
  /** `nombrada`: ningún paso la lleva, pero uno hecho termina con ella; no alcanza para darla por hecha. */
  estado: 'hecha' | 'parte' | 'falta' | 'descartada' | 'nombrada'
}

/** Las iteraciones que un paso lleva como suyas: al empezar o sueltas en un paréntesis, no las que solo menciona. */
function iteracionesPropias(linea: string): string[] {
  const plano = textoPlano(linea.replace(/^\s*[-*]\s+\[.?\]\s+/, ''))
  const deParentesis = [...plano.matchAll(/\(([^()]*)\)/g)].flatMap((m) =>
    partirParentesis(m[1] ?? '').propias.filter(esSuelta),
  )
  return [/^\S+/.exec(plano)?.[0] ?? '', ...deParentesis]
    .flatMap((p) => p.match(CODIGO) ?? [])
    .filter((c) => DE_ITERACION.test(c))
}

/**
 * Cómo está cada iteración que llevan las rutas de un proyecto (D-361): un paso puede esperar una de otro frente. La que
 * tiene un paso hecho y otro por hacer no está hecha.
 */
export function iteracionesDeRutas(
  documentos: readonly { texto: string; frente: string | null }[],
): Map<string, IteracionDeRutas> {
  const r = new Map<string, IteracionDeRutas>()
  // Si ningún paso la lleva como suya: lo que dice la tabla de iteraciones de su documento, y si tampoco está ahí, un
  // paso hecho que termina con ella («Hacer AR-I1», pero también «Preparar lo que usa AR-I1»).
  const deTabla = new Map<string, IteracionDeRutas>()
  const alFinal = new Map<string, IteracionDeRutas>()
  for (const { texto, frente } of documentos) {
    const lineas = texto.split(/\r?\n/)
    const recorrer = (ps: readonly PasoRuta[]) => {
      for (const p of ps) {
        if (p.marca !== 'otro') {
          const linea = lineas[p.linea - 1] ?? ''
          const estado = p.marca === 'hecho' ? 'hecha' : p.marca === 'viene' ? 'falta' : 'descartada'
          const titulo = p.texto.replace(/\s*\([^()]*\)\s*$/, '') || p.texto
          for (const c of iteracionesPropias(linea)) {
            const ya = r.get(c)
            if (!ya) r.set(c, { titulo, frente, estado })
            else if (ya.estado === 'descartada') ya.estado = estado
            else if (estado !== 'descartada' && ya.estado !== estado) ya.estado = 'parte'
          }
          const final = /(\S+)\s*(?:\([^()]*\)\s*)?$/.exec(textoPlano(linea))?.[1] ?? ''
          if (estado === 'hecha' && DE_ITERACION.test(final))
            alFinal.set(final, { titulo: '', frente, estado: 'nombrada' })
        }
        recorrer(p.ramas)
      }
    }
    recorrer(leerRuta(texto)?.pasos ?? [])
    for (const { codigo, texto: t, estado } of leerIteraciones(texto, null, true))
      if (codigo)
        deTabla.set(codigo, {
          titulo: t.slice(codigo.length).replace(/^\s*—\s*/, ''),
          frente,
          estado: estado === 'hecho' ? 'hecha' : estado === 'saltado' ? 'descartada' : 'falta',
        })
  }
  for (const [c, i] of [...deTabla, ...alFinal]) if (!r.has(c)) r.set(c, i)
  return r
}

/** Los documentos con rutas donde se buscan las iteraciones: el `estado.md` de cada frente y los de los hitos. */
export const llevaIteraciones = (ruta: string) =>
  /^docs\/modulos\/[^/]+\/estado\.md$/.test(ruta) || /^docs\/\d{2}-[^/]+\.md$/.test(ruta)

/** Lo que se sabe del proyecto para decir si lo que espera un paso ya está. */
export interface LoQueYaEsta {
  trabajos: ReadonlyMap<string, { titulo: string; estado: string | null; frente?: string | null }>
  iteraciones: ReadonlyMap<string, IteracionDeRutas>
  hito: number | null
  /** Si el hito actual ya está hecho: «6 — UI — hecho». */
  hitoHecho: boolean
  /** Si una `Q-n` ya se respondió y se procesó. */
  procesada: (q: string) => boolean
}

/** Algo que nombra lo que espera un paso: `ya` dice cómo está, o null si todavía falta. */
interface Nombrado {
  codigo: string
  titulo: string | null
  frente: string | null
  ya: string | null
  /** Lo que se muestra al lado cuando todavía falta: «hecha solo en parte». */
  nota?: string
  /** No se sabe si está. */
  dudoso?: boolean
}

export interface EsperaMirada {
  /** Lo que espera, con el título de lo que nombra y lo que ya está; vacío si no lo dice. */
  detalle: string
  /**
   * `lista`, no queda nada por esperar. `duda`, lo que nombra ya está y dice algo más que Iridium no puede comprobar: no
   * se afirma ni que espera ni que no.
   */
  estado: 'falta' | 'duda' | 'lista'
  /** Lo que nombra y ya está, con cómo está cada cosa. */
  ya: { codigo: string; como: string }[]
}

const HITO = String.raw`\b[Hh]itos\s+\d+(?:\s*(?:,|y|o|a|al)\s*\d+\b)*|\b[Hh]ito\s+\d+\b`
const RANGO = /\b(T-|I-|[A-Z]{1,3}-I)(\d+)\s+(?:a|al|hasta)\s+(?:la\s+|el\s+)?\1(\d+)\b/g
const NOMBRADO = new RegExp(`${HITO}|${CODIGO.source}`, 'g')

const sinTildes = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Las palabras que dicen algo, sin las que solo enlazan, en singular. */
const palabrasDe = (t: string) =>
  (sinTildes(t).match(/[\p{L}\d]+/gu) ?? [])
    .filter((p) => !DE_ENLACE.has(p))
    .map((p) => p.replace(/(?<=\p{L}{3})(?:es|s)$/u, ''))

const DE_ENLACE = new Set(
  (
    'despues de del luego tras cuando este esten termine terminen se haga hagan cierre cierren terminado terminada ' +
    'terminados terminadas cerrado cerrada cerrados cerradas aprobado aprobada aprobados aprobadas hecho hecha ' +
    'hechos hechas listo lista listos listas que y e o u a al el la los las en con ya tambien primero apenas desde ' +
    'cuanto espera esperar hasta llegue lleguen lleguemos estemos empiece pase apruebe aprueben haya hayan'
  ).split(' '),
)

/** Un artículo con una palabra al lado la hace una cosa: «la lista», «del cierre». Ahí no enlaza, nombra. */
const UNA_COSA = /(?<!\p{L})(?:del|el|la|los|las|un|una|al|con)\s+\p{L}/iu

/** Si unas palabras solo dicen de qué se trata lo que nombran: «el cielo, CL-I1» con CL-I1 «El cielo del juego». */
function soloDescribe(palabras: string, n: Nombrado): boolean {
  const suyas = new Set(palabrasDe(n.titulo ?? ''))
  const dichas = palabrasDe(palabras)
  return dichas.length > 0 && dichas.every((p) => suyas.has(p))
}

/** Un hito está cuando se llegó a él; el que tiene que terminar («después del hito 5»), cuando se lo pasó. */
function hitoListo(codigo: string, antes: string, despues: string, e: LoQueYaEsta): string | null {
  const { hito, hitoHecho } = e
  const numeros = (codigo.match(/\d+/g) ?? []).map(Number)
  const n = / o /.test(codigo) ? Math.min(...numeros) : Math.max(...numeros)
  const LLEGA =
    /\b(?:lleg|empie|empez|comien|comenz|arran|entr|alcan|pas\w* al\b|esten? en\b|hasta\b|desde\b)/g
  const TERMINA = /\b(?:despues|luego|tras|termin|cierr|cerr|hech|list|complet|aprob|aprueb|pas|esten?\b)/g
  const ultima = (t: string, r: RegExp) => [...sinTildes(t).matchAll(r)].at(-1)?.index ?? -1
  const alLado = /^(?:(?!\s[yo]\s)[^,;])*/.exec(despues)?.[0] ?? ''
  const conVerbo = ultima(alLado, LLEGA) + ultima(alLado, TERMINA) > -2 ? alLado : antes
  const termina = ultima(conVerbo, TERMINA) > ultima(conVerbo, LLEGA)
  if (hito === null) return null
  const paso = hito > n || (hito === n && hitoHecho)
  return termina ? (paso ? 'ya terminó' : null) : hito >= n ? 'ya llegó' : null
}

/**
 * Lo que espera un paso `depende` y si ya está todo. Es la misma regla para la lista de lo que se podría repartir y para
 * el control (E-124): solo está todo si cada cosa que nombra está y no pide nada más.
 */
export function mirarEspera(linea: string, e: LoQueYaEsta): EsperaMirada {
  const nombrados: Nombrado[] = []
  const uno = (c: string, antes: string, despues: string): Nombrado => {
    const nada = { codigo: c, titulo: null, frente: null, ya: null }
    if (/^hito/i.test(c)) return { ...nada, ya: hitoListo(c, antes, despues, e) }
    if (c.startsWith('Q-')) return { ...nada, ya: e.procesada(c) ? 'ya respondida' : null }
    if (c.startsWith('T-')) {
      const t = e.trabajos.get(c)
      const ya = t?.estado === 'hecho' ? 'ya hecho' : t?.estado === 'descartado' ? 'se descartó' : null
      return t ? { codigo: c, titulo: t.titulo, frente: t.frente ?? null, ya } : nada
    }
    const i = e.iteraciones.get(c)
    if (!i) return nada
    if (i.estado === 'nombrada') return { ...nada, nota: 'la nombra un paso hecho', dudoso: true }
    const ya = i.estado === 'hecha' ? 'ya hecha' : i.estado === 'descartada' ? 'se descartó' : null
    return { codigo: c, ...i, ya, ...(i.estado === 'parte' ? { nota: 'hecha solo en parte' } : {}) }
  }
  // «T-7 a T-9» espera también a T-8.
  const dice = motivoDeDepende(linea).replace(RANGO, (todo, letra: string, de: string, a: string) => {
    const [desde, hasta] = [Number(de), Number(a)]
    if (hasta <= desde || hasta - desde > 30) return todo
    return Array.from({ length: hasta - desde + 1 }, (_, k) => `${letra}${desde + k}`)
      .join(', ')
      .replace(/, (?=[^,]*$)/, ' y ')
  })
  // Cada cosa nombrada queda como «‹0›»: lo demás son las palabras.
  let marcado = dice.replace(NOMBRADO, (c, donde: number) => {
    nombrados.push(uno(c, dice.slice(0, donde), dice.slice(donde + c.length)))
    return `‹${nombrados.length - 1}›`
  })
  // El título escrito al lado del código no se repite.
  marcado = marcado.replace(/‹(\d+)›\s*[«"“]([^»"”]*)[»"”]/g, (todo, i: string, t: string) => {
    const n = nombrados[Number(i)]
    return n?.titulo && soloDescribe(t, n) ? `‹${i}›` : todo
  })
  const detalle = marcado.replace(/‹(\d+)›/g, (_, i: string) => {
    const n = nombrados[Number(i)]
    if (!n) return ''
    const como = n.ya ?? n.nota
    return `${n.codigo}${n.titulo ? ` «${n.titulo}»` : ''}${como ? ` (${como})` : ''}`
  })
  const algunaAlcanza =
    /\s[ou]\s/.test(marcado) && !/[,;]|\s[ye]\s/.test(marcado) && nombrados.some((n) => n.ya)
  const nombre = nombreDelPaso(textoPlano(linea))
  const enElNombre = QUIZAS_ESPERA.test(nombre) && !ESPERA_EN_EL_NOMBRE.test(nombre)
  const lista = !enElNombre && todoListo(soloNombrados(marcado, nombrados), nombrados)
  const duda = nombrados.length > 0 && (algunaAlcanza || nombrados.every((n) => n.ya || n.dudoso))
  return {
    detalle,
    estado: lista ? 'lista' : duda ? 'duda' : 'falta',
    ya: nombrados.flatMap((n) => (n.ya ? [{ codigo: n.codigo, como: n.ya }] : [])),
  }
}

/** Saca las palabras que solo describen lo que está nombrado al lado: su título, su frente o qué es. */
function soloNombrados(marcado: string, nombrados: readonly Nombrado[]): string {
  const de = (i: string) => nombrados[Number(i)]
  let t = marcado
    .replace(/(?:\bel\s+)?\b(?:proyecto|juego)\b(?=[^,;‹]*‹(\d+)›)/gi, (todo, i: string) =>
      /^hito/i.test(de(i)?.codigo ?? '') ? '' : todo,
    )
    .replace(/\b(?:el trabajo|la tarea|la iteraci[oó]n|el paso|la idea|la pregunta)\s+(?=‹)/gi, '')
    .replace(
      /\b(?:respondas|contestes|respondan|(?:est[eé] )?tu respuesta) (?:a )?(?=‹(\d+)›)/gi,
      (todo, i: string) => (de(i)?.codigo.startsWith('Q-') ? '' : todo),
    )
    .replace(/\buna vez\b/gi, '')
    .replace(/\blos dos\b:?/gi, (todo) => (nombrados.length === 2 ? '' : todo))
  // El frente de lo que nombra: «AR-I1 de Armas», «cuando Armas termine AR-I1».
  for (const f of new Set(nombrados.flatMap((n) => (n.frente ? [n.frente] : [])))) {
    const nombre = f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    t = t
      .replace(new RegExp(`(?:del|de|en)\\s+(?:el\\s+)?(?:frente\\s+)?${nombre}(?![\\p{L}\\d])`, 'giu'), '')
      .replace(
        new RegExp(
          `(?:el\\s+)?(?:frente\\s+)?(?<!\\p{L})${nombre}\\s+(?=(?:termin|cierr|haga)\\p{L}*\\s+‹)`,
          'giu',
        ),
        '',
      )
  }
  return t.replace(/([^,;›]+),\s*‹(\d+)›/g, (todo, dicho: string, i: string) => {
    const n = de(i)
    if (!n?.titulo || !soloDescribe(dicho, n)) return todo
    // «el plano y el puente, T-7» son dos cosas, salvo que el título también lo diga así.
    if (/\S\s[ye]\s/.test(dicho.replace(/^\s+[yo]\s/, '')) && !/\s[ye]\s/.test(n.titulo)) return todo
    // El «y» o el «o» que lo une a lo de antes queda.
    return `${/^\s+[yo]\s/.exec(dicho)?.[0] ?? ' '}‹${i}›`
  })
}

function todoListo(texto: string, nombrados: readonly Nombrado[]): boolean {
  /** Un pedazo que solo nombra: cada parte, entre comas o «y», nombra algo y no dice nada más. */
  const pura = (t: string) =>
    /‹/.test(t) &&
    !UNA_COSA.test(t) &&
    t
      .split(/[,;]/)
      .filter((p) => p.trim())
      .every((p) =>
        p.split(/\s[ye]\s/).every((x) => /‹/.test(x) && palabrasDe(x.replace(/‹\d+›/g, ' ')).length === 0),
      )
  const esta = (t: string) =>
    pura(t) && [...t.matchAll(/‹(\d+)›/g)].every((m) => nombrados[Number(m[1])]?.ya != null)
  if (esta(texto)) return true
  // «T-7 o T-8»: alcanza con una. Mezclado con «y», o con comas que traen otra cosa, no se adivina.
  if (!/\s[ou]\s/.test(texto) || /\s[ye]\s/.test(texto)) return false
  const partes = texto.split(/\s[ou]\s|[,;]/)
  return (!/[,;]/.test(texto) || partes.every(pura)) && partes.some(esta)
}

/** Las palabras del paréntesis final que parecen una marca mal escrita (`chica`, `solo`, `Mediano`…). */
export function marcasDudosas(texto: string): string[] {
  const palabras = finalDe(textoPlano(texto))?.palabras ?? []
  const parecida = /^(?:chic[oa]s?|median[oa]s?|medio|grandes?|s[oó]l[oa]s?)$/i
  return palabras.filter((p) => parecida.test(p) && !MARCA.test(p))
}

/** El texto que se muestra de un paso: sin los códigos y, si quedan solos en un paréntesis final, sin el paréntesis. */
export function textoSinCodigos(texto: string): string {
  const plano = textoPlano(texto)
  const sinParentesis = plano.replace(/\s*\(([^()]*)\)\s*$/, (todo, dentro: string) => {
    const partes = dentro.split(/\s*[,;·]\s*/)
    const sinMarcas = partes.filter((p) => !MARCA.test(p.trim()))
    const resto = sinMarcas.join(', ')
    if (resto.replace(CODIGO, '').replace(/[\s,;·y]+/g, '') === '') return ''
    if (sinMarcas.length === partes.length) return todo
    const quedan = sinMarcas.map((p) => p.replace(CODIGO, '').trim()).filter(Boolean)
    return ` (${quedan.join(', ')})`
  })
  return sacarCodigos(sinParentesis)
}

function sacarCodigos(texto: string): string {
  const limpio = texto
    .replace(CODIGO, '')
    .replace(/\(\s*\)/g, '')
    .replace(/\(\s*[,;·]\s*/g, '(')
    .replace(/\s*[,;·]\s*\)/g, ')')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.;:)])(?!\w)/g, '$1')
    .trim()
  // «PG-I4: construir la parte…» sin su código no empieza con los dos puntos.
  return limpio.replace(/^:\s*(\S)/, (_, letra: string) => letra.toLocaleUpperCase('es'))
}

/**
 * El paréntesis con que termina un paso, con los que tenga adentro. `desde`, dónde abre. Uno que no se cierra llega al
 * final, si lleva marcas; si no, el que vale es el último que sí se cierra.
 */
function ultimoParentesis(plano: string): { desde: number; dentro: string; anidado: boolean } | null {
  let nivel = 0
  let desde = -1
  let hasta = -1
  let anidado = false
  for (let i = 0; i < plano.length; i++) {
    if (plano[i] === '(') {
      if (nivel++ === 0) {
        desde = i
        hasta = -1
        anidado = false
      } else anidado = true
    } else if (plano[i] === ')' && nivel > 0 && --nivel === 0) hasta = i
  }
  if (desde < 0 || (hasta >= 0 && plano.slice(hasta + 1).trim())) return null
  const cerrado = finalDe(plano)
  const dentro = plano.slice(desde + 1, hasta < 0 ? undefined : hasta)
  if (
    hasta < 0 &&
    (!anidado || cerrado?.palabras.some((p) => MARCA.test(p)) || marcasSueltas(dentro).length === 0)
  )
    return cerrado && { desde: plano.lastIndexOf('('), dentro: cerrado.dentro, anidado: false }
  return { desde, dentro, anidado }
}

/** Las partes de un paréntesis, sin cortar las de los que tenga adentro. */
function partesDe(dentro: string): string[] {
  const partes = ['']
  let nivel = 0
  for (const c of dentro) {
    if (c === '(') nivel++
    else if (c === ')') nivel--
    if (nivel <= 0 && /[,;·]/.test(c)) partes.push('')
    else partes[partes.length - 1] += c
  }
  return partes.map((p) => p.trim()).filter(Boolean)
}

const sinAdentro = (t: string): string => {
  const r = t.replace(/\([^()]*\)/g, ' ')
  return r === t ? t.replace(/\(.*$/, ' ') : sinAdentro(r)
}

const marcasSueltas = (dentro: string): string[] =>
  partesDe(dentro)
    .map((p) => sinAdentro(p).trim())
    .filter((p) => esSuelta(p) || /^depende\s/.test(p))
    .flatMap((p) => p.split(/\s+/).filter((x) => MARCA.test(x)))

/**
 * Un paso con un paréntesis dentro del de las marcas (T-398): `marcasDe` no las encuentra. Dice cuáles pierde y cómo
 * escribirlo; null si no pierde ninguna. No se leen igual: eso cambiaría lo que toma el avance solo.
 */
export function marcasPerdidas(texto: string): { marcas: string[]; bien: string } | null {
  const plano = textoPlano(texto)
  const final = ultimoParentesis(plano)
  if (!final?.anidado || finalDe(plano)?.palabras.some((p) => MARCA.test(p))) return null
  const { dentro } = final
  const marcas = marcasSueltas(dentro)
  if (marcas.length > 0) {
    const conComillas = `(${dentro.replace(/\(/g, '«').replace(/\)/g, '»')})`
    const leidas = marcasDe(conComillas)
    const igual =
      leidas.tamanos.length === marcas.filter((m) => m !== 'sola' && m !== 'depende').length &&
      leidas.sola === marcas.includes('sola') &&
      leidas.depende === marcas.includes('depende')
    // Si lo de adentro nombra una marca («el grande del medio»), entre comillas se leería: va sin eso.
    const sinEso = `(${sinAdentro(dentro)
      .replace(/\s+/g, ' ')
      .replace(/\s+([,;·])/g, '$1')
      .trim()})`
    return { marcas, bien: igual ? conComillas : sinEso }
  }
  // Las marcas en el de adentro, al final: «(después de T-7 (chico, depende))».
  const adentro = ultimoParentesis(dentro)
  if (!adentro || adentro.anidado) return null
  const partes = partesDe(adentro.dentro)
  const suyas = marcasSueltas(adentro.dentro)
  // Una sola palabra, «(la versión (grande))», es texto.
  if (suyas.length === 0 || partes.length < 2) return null
  return { marcas: suyas, bien: `(${adentro.dentro.trim()}; ${dentro.slice(0, adentro.desde).trim()})` }
}

const AL_EMPEZAR = new RegExp(`^(?:${CODIGO.source})(?:\\s*[:—–]\\s*|\\s+(?=\\p{Lu}\\p{Ll}))`, 'u')

/** El nombre sin los códigos sueltos, al empezar o en un paréntesis. Los de una frase, «Unir T-7 con T-8», quedan. */
function nombreEntero(nombre: string): string {
  const limpio = nombre
    .trim()
    .replace(AL_EMPEZAR, '')
    .replace(/\s*\(([^()]*)\)/g, (todo, dentro: string) =>
      dentro.match(CODIGO) && partesDe(dentro).every(esSuelta) ? '' : todo,
    )
    .trim()
  return limpio.replace(/^\p{Ll}/u, (letra) =>
    AL_EMPEZAR.test(nombre.trim()) ? letra.toLocaleUpperCase('es') : letra,
  )
}

/**
 * El nombre de un paso para mirarlo en Frentes (T-398): sin las marcas ni los códigos sueltos, pero con los que son parte
 * de lo que dice. `textoSinCodigos` los saca todos y deja «(después de y)»; ese lo usa el avance solo para reconocerlo.
 */
export function textoEntero(crudo: string): string {
  const plano = textoPlano(crudo)
  const final = ultimoParentesis(plano)
  const limpio = nombreEntero(final ? plano.slice(0, final.desde) : plano)
  if (!final) return limpio
  const quedan: string[] = []
  let trasDepende = false
  let conPalabras = false
  for (const p of partesDe(final.dentro)) {
    if (MARCA.test(p)) trasDepende ||= p === 'depende'
    else if (!esSuelta(p)) {
      quedan.push(p)
      conPalabras = true
    }
    // «después de T-7, T-8 y T-9»: los que siguen a uno nombrado son de la misma frase.
    else if (trasDepende || quedan.at(-1)?.match(CODIGO)) quedan.push(p)
  }
  return conPalabras ? `${limpio} (${quedan.join(', ')})`.trim() : limpio
}

function paso(linea: number, marca: MarcaRuta, crudo: string): PasoRuta {
  const codigos = textoPlano(crudo).match(CODIGO) ?? []
  const { tamano, sola, depende } = marcasDe(crudo)
  return {
    texto: textoSinCodigos(crudo) || textoPlano(crudo).trim(),
    entero: textoEntero(crudo) || textoPlano(crudo).trim(),
    marca,
    preguntas: codigos.filter((c) => c.startsWith('Q-')),
    trabajo: codigos.filter((c) => c.startsWith('T-')),
    iteracion: codigos.find((c) => /^(?:[A-Z]{1,3}-I\d+|I-\d+)$/.test(c)) ?? null,
    tamano,
    sola,
    depende,
    linea,
    ramas: [],
  }
}

/** La sección `## Ruta` de un `estado.md`, o null si no la tiene. Lo que no se entiende va como paso `otro`. */
export function leerRuta(estado: string): RutaLeida | null {
  const lineas = partirLineas(estado)
  const fuera = lineasFueraDeCodigo(lineas)
  const inicio = fuera.find((l) => /^ {0,3}##\s+Ruta\s*$/i.test(l.texto))
  if (!inicio) return null
  const fin = fuera.find((l) => l.n > inicio.n && /^ {0,3}#{1,2}\s/.test(l.texto))?.n ?? lineas.length
  const pasos: PasoRuta[] = []
  const problemas: ProblemaRuta[] = []
  const deTexto = new Set(fuera.map((l) => l.n))
  let comentario = false
  for (let n = inicio.n + 1; n < fin; n++) {
    const l = lineas[n] ?? ''
    // Un bloque de código no es parte del camino: se salta entero, con un aviso al abrirlo.
    if (!deTexto.has(n)) {
      if (deTexto.has(n - 1))
        problemas.push({ linea: n + 1, texto: 'la ruta no lleva bloques de código: un paso por línea' })
      continue
    }
    if (comentario || /^\s*<!--/.test(l)) {
      comentario = !/-->/.test(l)
      continue
    }
    if (l.trim() === '') continue
    const m = /^(\s*)[-*]\s+\[(.?)\]\s+(.+)$/.exec(l)
    // Dos espacios o una tabulación: la IA a veces escribe la sangría con tabulación.
    const sangria = m?.[1] ?? /^\s*/.exec(l)?.[0] ?? ''
    const rama = sangria.length >= 2 || sangria.includes('\t')
    let marca: MarcaRuta = 'otro'
    if (!m) problemas.push({ linea: n + 1, texto: 'cada línea de «Ruta» es una casilla: `- [ ] Paso`' })
    else if (m[2] === 'x' || m[2] === 'X') marca = 'hecho'
    else if (m[2] === ' ') marca = 'viene'
    else if (m[2] === '-') marca = 'descartado'
    else
      problemas.push({
        linea: n + 1,
        texto: `«[${m[2]}]» no es una marca de la ruta: \`[x]\`, \`[ ]\` o \`[-]\``,
      })
    const p = paso(n + 1, marca, m?.[3] ?? l.replace(/^\s*[-*]?\s*/, ''))
    const padre = pasos.at(-1)
    if (rama && padre) padre.ramas.push(p)
    else {
      if (rama)
        problemas.push({ linea: n + 1, texto: 'una rama va con sangría debajo del paso del que sale' })
      pasos.push(p)
    }
  }
  return { pasos, problemas }
}

/** Todos los códigos de trabajo (`T-n`) que nombra una ruta, con sus ramas. */
export function trabajoDeRuta(ruta: RutaLeida | null): Set<string> {
  const r = new Set<string>()
  const juntar = (ps: PasoRuta[]) => {
    for (const p of ps) {
      for (const t of p.trabajo) r.add(t)
      juntar(p.ramas)
    }
  }
  if (ruta) juntar(ruta.pasos)
  return r
}

/** El trabajo que originó un frente: los `T-n` de la línea `**Tipo:**` de su `estado.md` (D-145). */
export function origenDeFrente(texto: string): string[] {
  const tipo = texto.split(/\r?\n/).find((l) => /^\*\*Tipo:\*\*/.test(l.trim()))
  return tipo?.match(/\bT-\d+\b/g) ?? []
}

// Las listas del Mapa que salen de `trabajo.md` al leer (D-143, D-145): «Aprobado, sin lugar en la ruta» de cada
// frente y «Por empezar». Cuenta el trabajo abierto (`pendiente` o `en curso`); lo `nueva` sigue solo en Ideas.

export interface TrabajoDelMapa {
  codigo: string
  titulo: string
}

/** Un frente con carpeta: los nombres con que lo nombra `Frente:`, su ruta y el trabajo que lo originó. */
export interface FrenteConRuta {
  nombres: string[]
  ruta: RutaLeida | null
  origen: string[]
}

/** Una fila de la tabla «Módulos» que espera sin carpeta, con el trabajo que es el frente mismo (`Capacidades (T-28)`). */
export interface FrenteQueEspera {
  nombre: string
  trabajo: string[]
}

export interface ListasDelMapa {
  /** Una por frente con carpeta, en el mismo orden. */
  sinLugar: TrabajoDelMapa[][]
  porEmpezar: {
    frentes: { nombre: string; pasos: TrabajoDelMapa[] }[]
    sinFrente: (TrabajoDelMapa & { enCurso: boolean })[]
  }
}

const mismo = mismoNombre

export function listasDelMapa(
  conCarpeta: readonly FrenteConRuta[],
  esperan: readonly FrenteQueEspera[],
  trabajo: readonly ItemDelMapa[],
): ListasDelMapa {
  const abiertos = trabajo.filter((i) => i.estado === 'pendiente' || i.estado === 'en curso')
  const enRutas = new Set(conCarpeta.flatMap((f) => [...trabajoDeRuta(f.ruta)]))
  const sonFrentes = new Set([...conCarpeta.flatMap((f) => f.origen), ...esperan.flatMap((f) => f.trabajo)])
  const corto = (i: ItemDelMapa) => ({ codigo: i.codigo, titulo: i.titulo })
  const de = (i: ItemDelMapa, nombres: readonly string[]) =>
    i.frente !== null && nombres.some((n) => mismo(n, i.frente ?? ''))
  const sinLugar = conCarpeta.map((f) => {
    const nombrados = trabajoDeRuta(f.ruta)
    return abiertos
      .filter((i) => de(i, f.nombres) && !nombrados.has(i.codigo) && !f.origen.includes(i.codigo))
      .map(corto)
  })
  const frentes = esperan.map((f) => ({
    nombre: f.nombre,
    pasos: abiertos.filter((i) => de(i, [f.nombre]) && !f.trabajo.includes(i.codigo)).map(corto),
  }))
  const conocido = (i: ItemDelMapa) =>
    conCarpeta.some((f) => de(i, f.nombres)) || esperan.some((f) => de(i, [f.nombre]))
  const sinFrente = abiertos
    .filter((i) => !conocido(i) && !enRutas.has(i.codigo) && !sonFrentes.has(i.codigo))
    .map((i) => ({ ...corto(i), enCurso: i.estado === 'en curso' }))
    .sort((a, b) => Number(b.enCurso) - Number(a.enCurso))
  return { sinLugar, porEmpezar: { frentes, sinFrente } }
}

/** Lo que las listas usan de un ítem de `trabajo.md`. */
export interface ItemDelMapa {
  codigo: string
  titulo: string
  estado: string | null
  frente: string | null
}
