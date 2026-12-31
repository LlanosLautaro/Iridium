// Las citas del campo de la conversación (Q-182): lo que otra sección deja arriba del cuadro de escribir, como una
// etiqueta con ✕, sin enviarlo. Al enviar, cada cita va al principio del mensaje, como cita, y después lo escrito.

export interface Cita {
  /** Una cita por cosa: citar lo mismo otra vez la reemplaza. */
  clave: string
  /** Lo que dice la etiqueta, corto: «Revisar», «Idea». */
  tipo: string
  /** Lo que sigue en la etiqueta: el nombre, sin el código (Q-183). */
  nombre: string
  /** Lo que le llega a la IA. */
  texto: string
}

/** Suma una cita a las de una conversación; si ya estaba (misma clave), la reemplaza en su lugar. */
export function sumarCita(citas: readonly Cita[], cita: Cita): Cita[] {
  return citas.some((c) => c.clave === cita.clave)
    ? citas.map((c) => (c.clave === cita.clave ? cita : c))
    : [...citas, cita]
}

/**
 * La marca de una cita en el mensaje (Q-309): su primera línea dice qué es (`<!-- cita: Diseño · Una dirección nueva -->`),
 * para que el hilo la muestre como una ficha corta, como la llamada a una skill, y no el pedido entero. La IA la lee
 * como un rótulo y sigue recibiendo el texto completo.
 */
const MARCA = /^<!-- cita: (.+?) · (.+) -->$/

/** Lo que va en la marca: en una línea y sin cerrar el comentario antes de tiempo. */
const enMarca = (s: string) => s.replace(/\s+/g, ' ').replace(/-->/g, '→').trim()

/** El mensaje que sale: las citas al principio, cada una como cita de Markdown con su marca, y después lo escrito. */
export function mensajeConCitas(citas: readonly Cita[], texto: string): string {
  const partes = citas.map((c) =>
    [`<!-- cita: ${enMarca(c.tipo)} · ${enMarca(c.nombre)} -->`, ...c.texto.trim().split(/\r?\n/)]
      .map((l) => (l.trim() ? `> ${l}` : '>'))
      .join('\n'),
  )
  if (texto.trim()) partes.push(texto)
  return partes.join('\n\n')
}

/** Lo que dice la ficha de una cita enviada: su tipo y su nombre. Las de antes de Q-309 no la tienen. */
export interface EtiquetaCita {
  tipo: string
  nombre: string
}

/**
 * Lo contrario, para mostrar un mensaje propio en el hilo: las citas del principio (los párrafos que son todo cita de
 * Markdown) sin los `>` ni la marca, con su etiqueta si la tienen (`null` si no), y lo escrito después. Un mensaje sin
 * citas devuelve `citas` vacío y el texto tal cual.
 */
export function leerCitas(mensaje: string): {
  citas: string[]
  etiquetas: (EtiquetaCita | null)[]
  texto: string
} {
  const parrafos = mensaje.replace(/\r\n/g, '\n').split(/\n{2,}/)
  const citas: string[] = []
  const etiquetas: (EtiquetaCita | null)[] = []
  let i = 0
  for (; i < parrafos.length; i++) {
    const lineas = (parrafos[i] ?? '').split('\n')
    if (!lineas.every((l) => /^>( |$)/.test(l))) break
    const sin = lineas.map((l) => l.replace(/^> ?/, ''))
    const marca = MARCA.exec(sin[0]?.trim() ?? '')
    etiquetas.push(marca ? { tipo: marca[1] ?? '', nombre: marca[2] ?? '' } : null)
    citas.push((marca ? sin.slice(1) : sin).join('\n').trim())
  }
  return citas.length
    ? { citas, etiquetas, texto: parrafos.slice(i).join('\n\n') }
    : { citas, etiquetas, texto: mensaje }
}

/**
 * Citar una entrada de la Biblioteca abierta dentro de un proyecto (T-383): queda en la conversación de ese proyecto, sin
 * enviar (D-196). La IA la lee con el conector de Iridium, por su ruta.
 */
export function citaEntrada(e: { ruta: string; titulo: string }): Cita {
  return {
    clave: `biblioteca:${e.ruta}`,
    tipo: 'Biblioteca',
    nombre: e.titulo,
    texto: `Quiero hablar de la entrada «${e.titulo}» de la Biblioteca de Iridium (\`${e.ruta}\`) para este proyecto. Léela con \`biblioteca_leer\` antes de contestar.`,
  }
}

/** La clave de una muestra mencionada: por ella se sabe si sigue en el chat. */
export const claveMuestra = (ruta: string) => `biblioteca-muestra:${ruta}`

/**
 * Mencionar un estilo o un movimiento de un catálogo en el chat de un proyecto (T-318, D-196): una cita por cada uno. Es
 * una referencia a mano, no un pedido: dice cuál es y dónde se lee, y usarla o no sale de lo que el usuario escriba.
 */
export function citaMuestra(
  m: { que: 'estilo' | 'movimiento'; ruta: string; nombre: string; detalle: string },
  entrada: { ruta: string; titulo: string },
): Cita {
  const que = m.que === 'estilo' ? 'El estilo' : 'El movimiento'
  return {
    clave: claveMuestra(m.ruta),
    tipo: m.que === 'estilo' ? 'Estilo' : 'Movimiento',
    nombre: m.nombre,
    texto: [
      `${que} «${m.nombre}» de la Biblioteca de Iridium, como referencia a mano.${m.detalle ? ` ${m.detalle}.` : ''}`,
      `Se lee con \`biblioteca_leer\`: el archivo es \`${m.ruta}\`, y cuándo va y cuándo no lo dice \`${entrada.ruta}\` («${entrada.titulo}»). Es solo una mención: puede servir o no.`,
    ].join('\n'),
  }
}

/** La clave de lo citado al pedir que junte dos versiones: por ella se sabe si el pedido sigue en el chat. */
export const claveJuntar = (ruta: string) => `biblioteca-juntar:${ruta}`

/**
 * Pedirle a la IA que junte la entrada del usuario con la nueva publicada (PL-I29): queda en el chat, sin enviar (D-196).
 * La nueva no la da el conector: está en la carpeta Biblioteca, que la conversación conoce por su variable.
 */
export function citaJuntar(e: { ruta: string; titulo: string }): Cita {
  return {
    clave: claveJuntar(e.ruta),
    tipo: 'Biblioteca',
    nombre: `Juntar «${e.titulo}»`,
    texto: [
      `Junta las dos versiones de la entrada «${e.titulo}» de la Biblioteca de Iridium (\`${e.ruta}\`). La cambié yo y también cambió en la biblioteca publicada.`,
      `- La mía, la que se usa ahora: léela con \`biblioteca_leer\`, que además da su huella.`,
      `- La nueva, que espera: está en la carpeta de la variable \`IRIDIUM_CARPETA_BIBLIOTECA\`, en \`.iridium/nuevas/${e.ruta}\`. Solo se lee. Si tiene estilos propios, están en la carpeta con su nombre, al lado.`,
      'Quédate con lo bueno de cada una. Si se contradicen, vale la mía, y dime en qué. Guárdala con `biblioteca_guardar` y esa huella, y cuéntame en pocas líneas qué tomaste de la nueva. Después, yo toco «Quedarme con la mía» en la Biblioteca.',
    ].join('\n'),
  }
}

/** La clave de «Corregir lo que frena». */
export const CLAVE_CORREGIR_BIBLIOTECA = 'biblioteca-corregir'

/**
 * Pedirle a la IA que corrija lo que no deja publicar la Biblioteca (PL-I30): queda en el chat, sin enviar (D-196). Dice
 * la entrada, qué clase de cosa es y en qué línea, nunca lo encontrado.
 */
export function citaCorregir(entradas: readonly { ruta: string; titulo: string; que: string[] }[]): Cita {
  return {
    clave: CLAVE_CORREGIR_BIBLIOTECA,
    tipo: 'Corregir lo que frena',
    nombre: entradas.length === 1 ? '1 entrada' : `${entradas.length} entradas`,
    texto: [
      'Quiero publicar la Biblioteca de Iridium y el repaso la frena. Corrige esto en cada entrada:',
      ...entradas.map((e) => `- «${e.titulo}» (\`${e.ruta}\`): ${e.que.join('; ')}.`),
      'Lee cada una con `biblioteca_leer` y corrígela con `biblioteca_guardar`, cambiando solo eso. Donde dice «…» hay algo privado que no te escribo: encuentra la entrada con `biblioteca_buscar`. Si lo privado está en el nombre del archivo, guárdala con otro nombre y dime cuál es la vieja, que la borro yo. Lo privado se dice sin nombrarlo: «un juego en primera persona», `<carpeta del proyecto>`, `<tu clave>`. No repitas en el chat el dato que encuentres. Si algo no lo puedes corregir así, dime qué y dónde. Después, yo repaso de nuevo.',
    ].join('\n'),
  }
}

/**
 * Citar una pregunta de la Bandeja (T-296, R-216): queda citada en la conversación del proyecto, sin enviar (D-196),
 * para hablarla con la IA antes de avanzar. Una respondida sin procesar le dice a la IA dónde está la respuesta.
 */
export function citaPregunta(q: { codigo: string; pregunta: string; respondida: boolean }): Cita {
  const respuesta = q.respondida
    ? `\nYa la respondí, pero todavía no la procesaste: la respuesta está en \`docs/respuestas/${q.codigo}.md\`.`
    : ''
  return {
    clave: `pregunta:${q.codigo}`,
    tipo: 'Pregunta',
    nombre: q.pregunta,
    texto: `Quiero hablar de la pregunta ${q.codigo} «${q.pregunta}» antes de avanzar.${respuesta}`,
  }
}
