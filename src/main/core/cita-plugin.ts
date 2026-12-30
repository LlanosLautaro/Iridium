// Lo que la IA nombra de un plugin del proyecto (T-369, D-434): un enlace `[La mochila](plugin:modelos/mochila)`, con su
// captura en el mismo renglón (`evidencia/mochila.png`). El plugin es su carpeta; lo que sigue a la primera barra es
// para él, tal cual: Iridium no lo interpreta. Reglas puras, las mismas en el chat, en la Bandeja y en el control.
import { MAX_QUE_VER, NOMBRE_CARPETA } from '../../compartido/plugins'

export interface CitaPlugin {
  /** La carpeta del plugin en `.iridium/plugins/`. */
  carpeta: string
  /** Lo que tiene que mostrar: un dato para el plugin, nunca algo que corra. */
  que: string
}

/** Un destino de enlace que quiere ser de un plugin, bien o mal escrito. */
export const esDePlugin = (destino: string): boolean => /^plugin:/i.test(destino.trim())

/** `plugin:modelos/mochila` → qué plugin y qué mostrar; null si no dice alguna de las dos cosas. */
export function leerDestino(destino: string): CitaPlugin | null {
  const m = /^plugin:([^/]+)\/(.+)$/i.exec(destino.trim())
  if (!m?.[1] || !m[2] || !NOMBRE_CARPETA.test(m[1])) return null
  let que = m[2]
  try {
    que = decodeURIComponent(que)
  } catch {
    // Un «%» suelto es parte del nombre.
  }
  que = que.trim()
  // biome-ignore lint/suspicious/noControlCharactersInRegex: un nombre no lleva saltos ni otros controles.
  if (que === '' || que.length > MAX_QUE_VER || /[\u0000-\u001f\u007f]/.test(que)) return null
  return { carpeta: m[1], que }
}

/** El enlace en Markdown: con el destino suelto (sin espacios) o entre `<…>`. */
const ENLACE =
  /\[([^\]\n]+)\]\(\s*(?:<(plugin:[^>\n]*)>|(plugin:(?:[^\s()]|\([^\s()]*\))*))(?:\s+"[^"\n]*")?\s*\)/gi

export interface CitaEnTexto extends CitaPlugin {
  /** Cómo la llama la IA: lo que va entre corchetes. */
  nombre: string
  /** Lo que sigue en su renglón hasta la próxima cita: ahí va su captura. */
  resto: string
}

/** Las citas de un texto en Markdown, en orden. Las mal escritas no van. */
export function citasDePlugin(texto: string): CitaEnTexto[] {
  return texto.split(/\r?\n/).flatMap((renglon) => {
    const todas = [...renglon.matchAll(ENLACE)]
    return todas.flatMap((m, i) => {
      const cita = leerDestino(m[2] ?? m[3] ?? '')
      if (!cita) return []
      const resto = renglon.slice(m.index + m[0].length, todas[i + 1]?.index)
      return [{ ...cita, nombre: (m[1] ?? '').replace(/[*_`]/g, '').trim() || cita.que, resto }]
    })
  })
}

/** El texto con cada cita como su nombre: para donde no se abre nada (el celular) y para buscar otras rutas. */
export const sinCitasDePlugin = (texto: string): string => texto.replace(ENLACE, '$1')

/** Una cita con su captura entre paréntesis, pegada: la ruta es parte de la cita, no del texto. */
const CON_CAPTURA = new RegExp(`(${ENLACE.source})\\s*\\(\\s*\`([^\`\n]+)\`\\s*\\)`, 'gi')

/** El texto sin la ruta de las capturas que ya se ven aparte (el celular). La que no se ve queda escrita. */
export const sinCapturasDeCitas = (texto: string, seVe: (ruta: string) => boolean): string =>
  texto.replace(CON_CAPTURA, (todo, cita: string, ...m) => (seVe(String(m[3])) ? cita : todo))

/** Lo que quiso ser una cita y no se entiende, como está escrito. */
export function citasMalEscritas(texto: string): string[] {
  const mal = [...texto.matchAll(ENLACE)].filter((m) => !leerDestino(m[2] ?? m[3] ?? '')).map((m) => m[0])
  // Lo que ni siquiera es un enlace: `plugin:modelos/mochila` suelto o en código, o con un espacio sin `<…>`.
  const resto = texto.replace(ENLACE, ' ')
  for (const m of resto.matchAll(/\]\(\s*<?plugin:[^)\n]*\)?|(?<![\w/-])plugin:[^\s/`<>()]+\/[^\s`<>()]+/gi))
    mal.push(m[0])
  return mal
}
