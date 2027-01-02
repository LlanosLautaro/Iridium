// Lo que muestra un pendiente, dicho a propósito (T-483, D-491; framework, `formatos/preguntas.md` › Lo que se muestra):
// una línea `Muestra:` debajo de lo que ilustra (el contexto, «Decide:», una casilla o una opción), con cada cosa por su
// nombre y su cita, separadas por ` · `:
//   Muestra: Así tiene que quedar: `evidencia/I-1/nota.png` · Antes: `evidencia/I-1/antes.png`
// Solo eso se muestra; lo que nombra el texto queda como enlace. `Muestra: nada` si no hay nada. Una pregunta sin ninguna
// línea, o con `Muestra: como antes`, es de antes de D-491: se ve lo que cita, como siempre (`core/citado.ts`).
// Qué clase de cosa es lo dice su cita (la extensión, el enlace): una clase nueva (un video, un modelo) no cambia el
// formato, suma un caso en `cosaDe`. Reglas puras: la tarjeta, el control y `anotar_pregunta` leen con estas.
import type { OpcionPregunta } from '../../compartido/visor'
import { citasDePlugin } from './cita-plugin'
import { capturasCitadas, maquetasCitadas, sitiosCitados } from './citado'

/** Cuántas cosas se ven como mucho en una casilla o una opción, y arriba; las demás las marca el control. */
export const TOPE_JUNTO = 4
export const TOPE_ARRIBA = 6

const LINEA = /^\s*Muestra:\s*(.*)$/i

/** Lo que dice una línea `Muestra:`; null si no es una. */
export const lineaMuestra = (linea: string): string | null => LINEA.exec(linea)?.[1]?.trim() ?? null

/** Un texto sin sus líneas `Muestra:`, para donde se lee y no se muestra nada. */
export const sinMuestra = (texto: string): string =>
  texto
    .split('\n')
    .filter((l) => lineaMuestra(l) === null)
    .join('\n')

const normal = (valor: string) =>
  valor
    .replace(/[*_`.]/g, '')
    .trim()
    .toLowerCase()
const esNada = (valor: string) => normal(valor) === 'nada'
const esComoAntes = (valor: string) => normal(valor) === 'como antes'

type Que =
  | { tipo: 'maqueta'; archivo: string }
  | { tipo: 'imagen'; ruta: string }
  | { tipo: 'sitio'; url: string }
  | { tipo: 'plugin'; carpeta: string; que: string; captura: string | null }
  /** Un documento, una de sus secciones o un script (`scripts.md` › Nombre): cuál, lo dice el índice. */
  | { tipo: 'documento' }

/** Una cosa de la lista. `cita`: cómo se nombra, para decir cuál falta. `mal`: por qué no se entiende. */
export type Cosa = { nombre: string; cita: string } & (Que | { tipo: 'mal'; mal: string })

const ARCHIVO = /(?<![\w./~\\`-])[\w.~/\\-]+\.(?:md|png|jpe?g|gif|webp|svg|html?)(?![\w/-])/i
const EMPIEZA = /`|https?:\/\/|\]\(/

/** El nombre, sin lo que lo separa de la cita. */
function nombreLimpio(t: string): string {
  const n = t
    .replace(/[*_«»]/g, '')
    .replace(/^[\s,;:·—–-]+|[\s,;:·—–(-]+$/g, '')
    .trim()
  return n.charAt(0).toLocaleUpperCase('es') + n.slice(1)
}

function cosaDe(trozo: string): Cosa {
  const t = trozo.trim()
  const mal = (texto: string): Cosa => ({ nombre: '', cita: t, tipo: 'mal', mal: texto })
  const plugin = citasDePlugin(t)[0]
  if (plugin)
    return {
      nombre: plugin.nombre,
      cita: `plugin:${plugin.carpeta}/${plugin.que}`,
      tipo: 'plugin',
      carpeta: plugin.carpeta,
      que: plugin.que,
      captura: capturasCitadas([plugin.resto])[0] ?? null,
    }
  // Escrito como un enlace de Markdown, `[Antes](evidencia/a.png)`, dice lo mismo.
  const enlace = /^!?\[([^\]]*)\]\(\s*<?([^)>]+?)>?\s*\)[\s.]*$/.exec(t)
  if (enlace?.[2] && !/^plugin:/i.test(enlace[2]))
    return cosaDe(
      `${enlace[1] ?? ''}: ${/^https?:/i.test(enlace[2]) ? enlace[2] : `\`${enlace[2].replace(/`/g, '')}\``}`,
    )
  const url = sitiosCitados([t])[0]
  if (url) {
    const antes = t.slice(0, t.indexOf(url))
    return { nombre: nombreLimpio(antes.replace(/`$/, '')), cita: url, tipo: 'sitio', url }
  }
  const suelto = t.includes('`') ? null : ARCHIVO.exec(t)
  const con = suelto
    ? `${t.slice(0, suelto.index)}\`${suelto[0]}\`${t.slice(suelto.index + suelto[0].length)}`
    : t
  const m = /^([^`]*)`([^`]+)`([\s\S]*)$/.exec(con)
  if (!m) return mal('no dice qué mostrar: va `Nombre: ` y su ruta entre comillas invertidas')
  const nombre = nombreLimpio(m[1] ?? '')
  const codigo = (m[2] ?? '').trim()
  const resto = (m[3] ?? '').replace(/[\s.]+$/, '')
  if (/\.md$/i.test(codigo)) {
    if (resto !== '' && !/^\s*›\s*\S/.test(resto))
      return mal('después de un documento va solo `› ` y el título de su sección')
    return { nombre, cita: `\`${codigo}\`${resto}`, tipo: 'documento' }
  }
  if (resto !== '') return mal('después de la ruta no va nada más: cada cosa se separa con ` · `')
  const maqueta = maquetasCitadas([`\`${codigo}\``])[0]
  if (maqueta) return { nombre, cita: codigo, tipo: 'maqueta', archivo: maqueta }
  const ruta = capturasCitadas([`\`${codigo}\``])[0]
  if (ruta) return { nombre, cita: codigo, tipo: 'imagen', ruta }
  if (/^[^\s/\\]+\.(?:png|jpe?g|gif|webp|svg|html?)$/i.test(codigo))
    return mal(`\`${codigo}\` va con su carpeta (\`evidencia/…/${codigo}\`)`)
  return mal(
    'se muestra una imagen, una maqueta de `diseno/`, un `archivo.md` (o una de sus secciones), un script de `scripts.md`, un enlace https o algo de un plugin',
  )
}

/** Las cosas de una línea. El ` · ` de adentro de un título no separa: la parte que sigue no tiene una cita. */
export function leerCosas(valor: string): Cosa[] {
  if (esNada(valor) || esComoAntes(valor)) return []
  const trozos: string[] = []
  for (const parte of valor.split(/\s+·\s+/)) {
    const conCita = EMPIEZA.test(parte) || ARCHIVO.test(parte)
    if (trozos.length > 0 && !conCita) trozos[trozos.length - 1] += ` · ${parte}`
    else trozos.push(parte)
  }
  return trozos.filter((t) => t.trim() !== '').map(cosaDe)
}

/** La lista de una pregunta, cada cosa en su lugar. */
export interface ListaDeMuestra {
  /** Debajo de «Qué se decide»: lo que se aprueba. */
  decide: Cosa[]
  arriba: Cosa[]
  puntos: Cosa[][]
  /** En el orden de las opciones. */
  opciones: Cosa[][]
}

/** Si la pregunta dice qué muestra. Sin ninguna línea, o con «como antes», es de las de antes. */
export function diceQueMuestra(contexto: string, opciones: readonly OpcionPregunta[]): boolean {
  const lineas = contexto.split('\n').flatMap((l) => lineaMuestra(l) ?? [])
  if (lineas.some(esComoAntes)) return false
  return lineas.length > 0 || opciones.some((o) => o.muestra !== undefined)
}

/** Si tiene alguna línea, también «como antes»: el control la pide en toda pregunta nueva. */
export const tieneMuestra = (contexto: string, opciones: readonly OpcionPregunta[]): boolean =>
  contexto.split('\n').some((l) => lineaMuestra(l) !== null) || opciones.some((o) => o.muestra !== undefined)
