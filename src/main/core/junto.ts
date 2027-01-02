// Cada cosa junto a lo suyo (T-401, PR-I10; `docs/modulos/preguntas/definicion-piezas.md`): la ruta de una imagen o de
// una maqueta va entre comillas invertidas, en un paréntesis al lado de lo que ilustra, con su nombre adelante:
// `- [ ] La lista queda así (así tiene que quedar `evidencia/lista.png`)`. La tarjeta la muestra ahí y saca el
// paréntesis del texto; lo que no se muestra queda escrito. Reglas puras: la Bandeja, el celular y el control usan estas.
import { citasDePlugin, sinCitasDePlugin } from './cita-plugin'
import { capturasCitadas, maquetasCitadas, sitiosCitados } from './citado'

/** Cuántas cosas se ven como mucho en una casilla o una opción; las demás, solo escritas. */
export const TOPE_JUNTO = 4

/** Hasta cuántas letras es un nombre; más largo es una aclaración y queda en el texto. */
const LARGO_DE_NOMBRE = 80

/** Un paréntesis (sin otros adentro) con algo entre comillas invertidas, con el espacio de antes. */
const PARENTESIS = /[ \t]*\(((?:[^()`\n]*`[^`\n]+`)+[^()`\n]*)\)/g

/** Lo que solo manda a mirar y no dice qué es: «ver», «mira», «como en». */
const RELLENO =
  /^(?:(?:v[eé]r?(?:lo|la)?|m[ií]ra(?:lo|la|r)?|as[ií]|como|est[aá]|en|la|el|las|los|captura|capturas|imagen|im[aá]genes|maqueta|maquetas|foto|fotos|y)(?:\s+|$))+$/i

/** La misma cosa se cita de varias formas (`docs/x.png`, `./x.png`): una sola clave. */
export function claveDeCosa(ruta: string): string {
  return ruta
    .trim()
    .replace(/\\/g, '/')
    .replace(/^(?:\.?\/)+/, '')
    .toLowerCase()
    .replace(/^docs\//, '')
}

/** Lo que nombra un código si es una imagen con su carpeta o una maqueta de Diseño; si no, null. */
function cosaDe(codigo: string): string | null {
  const texto = `\`${codigo}\``
  const maqueta = maquetasCitadas([texto])[0]
  if (maqueta) return claveDeCosa(`diseno/${maqueta}`)
  const captura = capturasCitadas([texto])[0]
  return captura ? claveDeCosa(captura) : null
}

/** El nombre de una cosa, de lo que va antes de su ruta; vacío si no dice ninguno. */
function nombreDe(antes: string): string {
  const t = antes
    .replace(/[*_]/g, '')
    .replace(/^[\s,;:·—–-]+/, '')
    .replace(/^y\s+/i, '')
    .replace(/[\s,;:·—–-]+$/, '')
    .trim()
  if (t === '' || RELLENO.test(t)) return ''
  return t.charAt(0).toLocaleUpperCase('es') + t.slice(1)
}

interface Parentesis {
  /** Como está escrito, con el espacio de antes. */
  entero: string
  cosas: { clave: string; nombre: string }[]
  /** Solo tiene cosas que se miran y sus nombres: sacarlo no pierde nada. */
  soloCosas: boolean
}

function leerParentesis(entero: string, adentro: string): Parentesis {
  const partes = adentro.split('`')
  const cosas: Parentesis['cosas'] = []
  let soloCosas = /^[\s.,;]*$/.test(partes.at(-1) ?? '')
  for (let i = 1; i < partes.length; i += 2) {
    const clave = cosaDe(partes[i] ?? '')
    const nombre = nombreDe(partes[i - 1] ?? '')
    if (!clave || nombre.length > LARGO_DE_NOMBRE) {
      soloCosas = false
      if (clave) cosas.push({ clave, nombre: '' })
    } else cosas.push({ clave, nombre })
  }
  return { entero, cosas, soloCosas }
}

/** El nombre que le da un texto a cada cosa (por su clave); la que no lo dice no está. */
export function nombresDeCosas(texto: string): Map<string, string> {
  const r = new Map<string, string>()
  for (const m of texto.matchAll(PARENTESIS))
    for (const c of leerParentesis(m[0], m[1] ?? '').cosas)
      if (c.nombre !== '' && !r.has(c.clave)) r.set(c.clave, c.nombre)
  return r
}

/** El texto sin los paréntesis de lo que ya se ve aparte. Si algo de un paréntesis no se ve, queda entero. */
export function sinLoQueSeVe(texto: string, seVe: (clave: string) => boolean): string {
  return texto.replace(PARENTESIS, (entero: string, adentro: string) => {
    const p = leerParentesis(entero, adentro)
    return p.soloCosas && p.cosas.every((c) => seVe(c.clave)) ? '' : entero
  })
}

/** Los archivos que se quisieron mostrar sin decir su carpeta: `` (`foto.png`) ``. Sin ella no se encuentran. */
export function sinSuCarpeta(texto: string): string[] {
  const r: string[] = []
  for (const m of texto.matchAll(PARENTESIS)) {
    const codigos = (m[1] ?? '').split('`').filter((_, i) => i % 2 === 1)
    for (const c of codigos)
      if (/^[^\s/\\]+\.(?:png|jpe?g|gif|webp|svg|html?)$/i.test(c.trim()) && !r.includes(c.trim()))
        r.push(c.trim())
  }
  return r
}

/** Cuántas cosas que se miran nombra una casilla o una opción, para el tope. Lo de un plugin y su captura son una. */
export function cuantasCosas(texto: string): number {
  const dePlugin = citasDePlugin(texto)
  const suyas = new Set(dePlugin.flatMap((c) => capturasCitadas([c.resto]).slice(0, 1)).map(claveDeCosa))
  const t = [sinCitasDePlugin(texto)]
  const sueltas = new Set(
    [...maquetasCitadas(t).map((m) => `diseno/${m}`), ...capturasCitadas(t)].map(claveDeCosa),
  )
  return [...sueltas].filter((c) => !suyas.has(c)).length + dePlugin.length + sitiosCitados(t).length
}
