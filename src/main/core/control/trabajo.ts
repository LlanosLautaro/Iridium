// `docs/trabajo.md` (D-094): cada ítem con código, `Estado:` del vocabulario y `Frente:` válido; ningún código
// repetido. Las ideas (D-130): `Idea:` con un valor conocido, un enlace con su dirección y cada nota de `docs/ideas/`
// con su `T-n`; `De:` solo en un pedido (D-374). El `Tamaño:` de los del Núcleo (D-193). El título corto de una idea del usuario ya evaluada o
// aprobada y abierta (D-203). La `Recomendación:` de una idea evaluada (D-383). La `Respuesta el …` a un comentario del usuario (R-218).
// El `Rechazada el …` de una idea (T-248): que se entienda y que no quede en una que volvió.
import { comentariosDe, esLineaDeRechazo, leerRecomendacion } from '../../../compartido/ideas'
import { ESTADOS } from '../estados'
import { leerTrabajo } from '../trabajo'
import { type Aviso, type Regla, sinAcentos } from './tipos'

const ARCHIVO = 'docs/trabajo.md'

/** Más que esto no es un título: es el párrafo que escribió el usuario (D-203). */
export const LARGO_TITULO_IDEA = 80
const EVALUADA = /^\s*Evaluada el \d{4}-\d{2}-\d{2}/m

export const reglaTrabajo: Regla = (a) => {
  if (a.trabajo === null)
    return [
      {
        regla: 'trabajo',
        archivo: ARCHIVO,
        linea: null,
        texto: 'falta `docs/trabajo.md` (las ideas y los pendientes)',
      },
    ]
  const frentes = new Set([
    'nucleo',
    ...a.frentes.flatMap((f) => [sinAcentos(f.carpeta), sinAcentos(f.nombre)]),
  ])
  const { items, problemas } = leerTrabajo(a.trabajo)
  const avisos: Aviso[] = problemas.map((p) => ({
    regla: 'trabajo',
    archivo: ARCHIVO,
    linea: p.linea + 1,
    texto: p.texto,
  }))
  const vistos = new Set<string>()
  for (const i of items) {
    const av = (texto: string) =>
      avisos.push({ regla: 'trabajo', archivo: ARCHIVO, linea: i.linea + 1, texto: `${i.codigo}: ${texto}` })
    if (vistos.has(i.codigo)) av('el código está repetido: renumera el más nuevo')
    vistos.add(i.codigo)
    if (i.estadoTexto && i.estado === null) av(`«${i.estadoTexto}» no es un estado (${ESTADOS.join(', ')})`)
    if (i.frente && !frentes.has(sinAcentos(i.frente))) av(`el frente «${i.frente}» no existe`)
    if (i.ideaTexto && i.idea === null)
      av(`«Idea: ${i.ideaTexto}» no se entiende (usuario, IA, enlace o pedido)`)
    if (i.de && i.idea !== 'pedido')
      av('«De:» es solo de un pedido a Iridium (`Idea: pedido`): dice qué proyecto lo pidió')
    if (i.idea === 'enlace' && !/^https?:\/\/\S+$/i.test(i.enlace ?? ''))
      av('un enlace para revisar lleva «Enlace: https://…» en su línea de datos')
    if (i.tamanoTexto && i.tamano === null)
      av(
        `«Tamaño: ${i.tamanoTexto}» no se entiende: \`chico\`, \`mediano\` o \`grande\`, y \`, sola\` si la IA lo hace sola`,
      )
    if (
      i.idea === 'usuario' &&
      [...i.titulo].length > LARGO_TITULO_IDEA &&
      i.estado !== null &&
      i.estado !== 'hecho' &&
      i.estado !== 'descartado' &&
      (i.estado !== 'nueva' || EVALUADA.test(i.texto))
    )
      av(
        `el título es todo lo que escribió el usuario: ponle uno corto (de tres a ocho palabras) y pasa su texto tal cual al principio de su nota \`docs/ideas/${i.codigo}.md\``,
      )
    if (i.estado === 'nueva' && leerRecomendacion(i.texto) === 'mal')
      av(
        'la recomendación no se entiende: `Recomendación: aprobar — por qué` o `Recomendación: rechazar — por qué`',
      )
    // Una respuesta mal escrita no se ve en Ideas y el comentario seguiría esperando (R-218).
    if (
      comentariosDe(i.texto).some((c) => c.de === 'usuario') &&
      i.texto
        .split('\n')
        .some((l) => /^\s*[*_]*Respuesta\b[^:]{0,30}:/i.test(l) && comentariosDe(l).length === 0)
    )
      av('la respuesta al comentario no se entiende: `Respuesta el AAAA-MM-DD: …`, en un renglón')
    // El rechazo (T-248): mal escrito, Ideas no muestra el porqué; fuera de `descartado`, no se vería en ningún lado.
    const rechazo = i.texto
      .split('\n')
      .filter((l) => /^\s*Rechazada(?: el\b[^:]*)?:|^\s*Rechazada el\b/i.test(l))
    if (i.estado === 'descartado' && rechazo.some((l) => !esLineaDeRechazo(l)))
      av('el rechazo no se entiende: `Rechazada el AAAA-MM-DD: por qué`, en un renglón')
    if (i.estado !== null && i.estado !== 'descartado' && rechazo.some(esLineaDeRechazo))
      av('tiene «Rechazada el …» y ya no está descartada: saca esa línea')
    if (i.tamanoTexto && i.frente)
      av(
        'el tamaño de un trabajo de un frente va en la ruta de su frente, no en `trabajo.md` (solo el Núcleo lo lleva acá)',
      )
  }
  for (const d of a.documentos) {
    const m = /^docs\/ideas\/T-0*(\d{1,4})\.md$/.exec(d.ruta)
    if (m && !vistos.has(`T-${Number(m[1])}`))
      avisos.push({
        regla: 'trabajo',
        archivo: d.ruta,
        linea: null,
        texto: `la nota no tiene su T-${Number(m[1])} en \`docs/trabajo.md\`: si lo renumeraste, renombra la nota y su carpeta de imágenes`,
      })
  }
  return avisos
}
