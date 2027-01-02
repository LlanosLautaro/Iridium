// Responder una `Q-n` desde Pendientes (H-10, H-11, 05-arquitectura.md › Responder una pregunta). Reglas puras:
// qué partes tiene el formulario de una pregunta, cómo queda el archivo `docs/respuestas/Q-n.md` y cómo se lee de
// vuelta para corregirla. El formato es el de la guía, con las casillas de D-019:
//   # Q-12 — ¿I-4 funciona como esperabas?
//
//   **Opción:** B) Encontré algo          ← con «Otro»: `**Opción:** Otro: <lo que escribió>`
//
//   - [x] Abre la app sin errores
//   - [ ] Clasifica en Pendientes — no aparece la tarjeta
//
//   La nota general.
import { type Borrador, borradorVacio, LINEA_PROVISIONAL } from '../../compartido/respuestas'
import type { OpcionPregunta } from '../../compartido/visor'
import { diceQueMuestra, type ListaDeMuestra, leerCosas, lineaMuestra, tieneMuestra } from './muestra'
import { leerRespuesta, OTRO } from './visor/respuestas'

const PUNTO = /^[-*+]\s+\[([ xX])\]\s+(.+)$/
/** En el contexto, un punto de la prueba es `- [ ] …` (D-019) o un paso numerado `1. …` (Q-70). */
const PASO = /^(?:[-*+]\s+\[[ xX]\]|\d{1,2}[.)])\s+(.+)$/

/** Un paso numerado, que puede ser parte de las instrucciones. */
const NUMERADO = /^\d{1,2}[.)]\s+/

/** Un rótulo al principio de la línea (`Contexto:`, `Decide:`): corta lo que venía de la línea anterior. */
const ROTULO = /^\s*[A-ZÁÉÍÓÚÑ][\p{L} ]{0,24}:\s/u

/**
 * Separa el contexto de una pregunta (ya sin el tramo `Opciones:`): quita la línea `Tipo:` y el rótulo
 * `Contexto:`, saca la línea `Decide:` (qué se decide, D-325; con las que la siguen hasta otro rótulo), la línea
 * `Comprobado:` (el informe del evaluador aparte, D-341) y los puntos
 * `- [ ]` de las pruebas y las tareas (D-019), que pasan a ser casillas. Los pasos `1.` también son casillas (Q-70),
 * salvo en una pregunta que dice qué muestra (D-491) y tiene alguna `- [ ]`: ahí dicen cómo se hace y quedan en el
 * contexto. Las líneas `Muestra:` van aparte, en `muestra`, con lo que tienen arriba.
 */
export function partesDelContexto(contexto: string): {
  texto: string
  puntos: string[]
  decide: string
  comprobado: string
  /** Solo si tiene alguna línea `Muestra:` (D-491). */
  muestra?: { decide: string[]; arriba: string[]; puntos: string[][] }
} {
  const lineas = contexto.split('\n')
  if (/^\s*Tipo:/i.test(lineas[0] ?? '')) lineas.shift()
  const conInstrucciones = diceQueMuestra(contexto, []) && lineas.some((l) => PUNTO.test(l.trim()))
  const muestra = { decide: [] as string[], arriba: [] as string[], puntos: [] as string[][] }
  const puntos: string[] = []
  const texto: string[] = []
  const decide: string[] = []
  let comprobado = ''
  let enDecide = false
  // De quién es la próxima línea `Muestra:`: de lo último que se leyó.
  let lugar = muestra.arriba
  for (const l of lineas) {
    const dice = lineaMuestra(l)
    if (dice !== null) {
      enDecide = false
      lugar.push(dice)
      continue
    }
    const p = PASO.exec(l.trim())
    const d = /^\s*Decide:\s*(.*)$/i.exec(l)
    const c = /^\s*Comprobado:\s*(.*)$/i.exec(l)
    if (c) {
      enDecide = false
      comprobado = (c[1] ?? '').trim()
    } else if (d) {
      enDecide = true
      lugar = muestra.decide
      decide.push(d[1] ?? '')
    } else if (p?.[1] && !(conInstrucciones && NUMERADO.test(l.trim()))) {
      enDecide = false
      lugar = []
      muestra.puntos.push(lugar)
      puntos.push(p[1].trim())
    } else if (enDecide && l.trim() !== '' && !ROTULO.test(l)) decide.push(l.trim())
    else {
      enDecide = false
      lugar = muestra.arriba
      texto.push(l.replace(/^\s*Contexto:\s*/i, ''))
    }
  }
  return {
    texto: texto.join('\n').trim(),
    puntos,
    decide: decide.join(' ').trim(),
    comprobado,
    ...(tieneMuestra(contexto, []) ? { muestra } : {}),
  }
}

/** Donde una pregunta puede nombrar un script: lo miran la tarjeta, para su botón, y el control (T-400). */
export function textosConScripts(q: {
  pregunta: string
  contexto: string
  opciones: readonly OpcionPregunta[]
}): string[] {
  const { texto, puntos, decide } = partesDelContexto(q.contexto)
  return [q.pregunta, decide, texto, ...puntos, ...q.opciones.flatMap((o) => [o.texto, o.cambia ?? ''])]
}

/** Una línea: lo que va en la línea de la opción o de un punto no puede partirla. */
function enUnaLinea(t: string): string {
  return t.replace(/\s*\r?\n\s*/g, ' ').trim()
}

export interface PreguntaParaResponder {
  codigo: string
  pregunta: string
  opciones: readonly OpcionPregunta[]
  puntos: readonly string[]
}

/**
 * El archivo de la respuesta. `provisional`: la prueba queda aprobada provisionalmente (T-164), con todas sus casillas
 * marcadas como bien, provisionalmente (R-143); las notas se conservan.
 */
export function armarRespuestaDe(q: PreguntaParaResponder, b: Borrador, provisional = false): string {
  const partes = [`# ${q.codigo} — ${q.pregunta}`.trimEnd()]
  const elegida = q.opciones.find((o) => o.letra === b.opcion)
  if (provisional) partes.push(LINEA_PROVISIONAL)
  else if (elegida) partes.push(`**Opción:** ${elegida.letra}) ${elegida.texto}`)
  else if (q.opciones.length > 0 && b.opcion === OTRO) {
    const otro = enUnaLinea(b.otro)
    partes.push(otro === '' ? `**Opción:** ${OTRO}` : `**Opción:** ${OTRO}: ${otro}`)
  }
  if (q.puntos.length > 0)
    partes.push(
      q.puntos
        .map((p, i) => {
          const nota = enUnaLinea(b.notas[i] ?? '')
          return `- [${provisional || b.marcas[i] ? 'x' : ' '}] ${p}${nota === '' ? '' : ` — ${nota}`}`
        })
        .join('\n'),
    )
  const nota = b.nota.replace(/\r\n/g, '\n').trim()
  if (nota !== '') partes.push(nota)
  // Las imágenes pegadas (R-158), una por línea, como las lee `leerRespuesta` y como dice la guía (`respuestas/Q-n/`).
  const imagenes = (b.imagenes ?? []).filter((r) => r.startsWith(`${q.codigo}/`))
  if (imagenes.length > 0) partes.push(imagenes.map((r, i) => `![imagen ${i + 1}](${r})`).join('\n'))
  return `${partes.join('\n\n')}\n`
}

/** Lee una respuesta guardada como borrador del formulario (para Corregir). Tolera las escritas a mano. */
export function borradorDeRespuesta(texto: string, q: PreguntaParaResponder): Borrador {
  const leida = leerRespuesta(texto, q.codigo)
  const b = borradorVacio(q.puntos.length)
  const conLetra = q.opciones.some((o) => o.letra === leida.opcion)
  if (conLetra || (leida.opcion === OTRO && q.opciones.length > 0)) b.opcion = leida.opcion
  if (b.opcion === OTRO) b.otro = leida.otro

  const resto: string[] = []
  let siguiente = 0
  for (const linea of leida.texto.split('\n')) {
    const m = q.puntos.length > 0 ? PUNTO.exec(linea.trim()) : null
    if (!m?.[2]) {
      resto.push(linea)
      continue
    }
    const contenido = m[2].trim()
    // Se busca el punto por su texto; si la IA lo cambió, por su orden.
    let i = q.puntos.findIndex((p) => contenido === p || contenido.startsWith(`${p} — `))
    let nota = i >= 0 ? contenido.slice((q.puntos[i] ?? '').length).replace(/^\s*—\s*/, '') : ''
    if (i < 0 && siguiente < q.puntos.length) {
      i = siguiente
      nota = /\s—\s(.*)$/.exec(contenido)?.[1] ?? ''
    }
    if (i < 0) {
      resto.push(linea)
      continue
    }
    b.marcas[i] = m[1] !== ' '
    b.notas[i] = nota.trim()
    siguiente = i + 1
  }
  b.nota = resto.join('\n').trim()
  b.imagenes = [...leida.imagenes]
  return b
}

/** La lista de lo que muestra una pregunta (D-491), cada cosa en su lugar; null en una de antes, que no lo dice. */
export function listaDeMuestra(q: {
  contexto: string
  opciones: readonly OpcionPregunta[]
}): ListaDeMuestra | null {
  if (!diceQueMuestra(q.contexto, q.opciones)) return null
  const { muestra } = partesDelContexto(q.contexto)
  const de = (lineas: readonly string[] = []) => lineas.flatMap(leerCosas)
  return {
    decide: de(muestra?.decide),
    arriba: de(muestra?.arriba),
    puntos: (muestra?.puntos ?? []).map((x) => de(x)),
    opciones: q.opciones.map((o) => de(o.muestra)),
  }
}
