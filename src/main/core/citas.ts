// Lo que cita una `Q-n` (D-022, 05-arquitectura.md › Pendientes con su contexto): los códigos que nacen en el
// proyecto y las citas `archivo.md` › Sección, para mostrar su texto dentro del pendiente. Reglas puras: usan el
// índice de códigos del visor y las mismas reglas que convierten las citas en enlaces.
import { CITA, type Encabezado, type Indice, normalizarCodigo, resolverCodigo } from './visor/codigos'
import { documentoCitado, nombreEntreComillas, seccionCitada, sinAclaracion } from './visor/markdown'
import { RUTA_SCRIPTS } from './visor/scripts'

export type Cita =
  /** Una sección (de un título, de una fila de tabla o de otra pregunta) que se puede mostrar. */
  | { tipo: 'seccion'; etiqueta: string; ruta: string; ancla: string; codigo?: string }
  /** Un documento entero, citado sin sección. */
  | { tipo: 'documento'; etiqueta: string; ruta: string }
  /** Una cita a un documento o a una sección que no existe. */
  | { tipo: 'falta'; etiqueta: string }

export interface EntornoCitas {
  indice: Indice
  existe: (ruta: string) => boolean
  /** Documento donde está la pregunta (las rutas citadas se resuelven desde ahí). */
  desde: string
  /** El código de la propia pregunta: no se cita a sí misma. */
  propio: string
}

const CITA_DOCUMENTO = /`([^`\s]+\.md)`(\s*›\s*)?/gi

/** Sin la ruta `docs/` delante, como se citan en los documentos. */
function sinDocs(ruta: string): string {
  return ruta.startsWith('docs/') ? ruta.slice('docs/'.length) : ruta
}

/** Lo que queda de una cita que no se encontró, hasta el primer signo que la corta. */
function textoCitado(resto: string): string {
  return (/^[^.,;:()?!`\n]+/.exec(resto)?.[0] ?? '').trim()
}

/** Un subtítulo dentro de la sección de `padre` cuyo texto empieza `resto` (`› I-2 — … › Prueba del usuario`). */
function subseccion(
  resto: string,
  padre: Encabezado,
  encabezados: readonly Encabezado[],
): { encabezado: Encabezado; texto: string } | null {
  const fin = encabezados.find((e) => e.n > padre.n && e.nivel <= padre.nivel)?.n ?? Number.POSITIVE_INFINITY
  const dentro = encabezados.filter((e) => e.n > padre.n && e.n < fin)
  const elegida = seccionCitada(resto, dentro)
  const encabezado = elegida ? dentro.find((e) => e.ancla === elegida.ancla) : undefined
  return elegida && encabezado ? { encabezado, texto: elegida.texto } : null
}

/** `Scripts › …`, la sección de Iridium, sin nombrar el archivo (T-400). */
const CITA_SCRIPTS = /(?<![\p{L}\p{N}/\\])(?:\*\*)?Scripts(?:\*\*)?\s*›\s*/giu
/** Lo que puede seguir al nombre de un script sin comillas: si sigue la frase con otra palabra, es otro nombre. */
const FIN_DE_NOMBRE =
  /^\s*(?:$|[.,;:()!?·—–»”"*`]|(?:y|e|o|u|para|antes|después|cuando|hasta|si|mientras)\s)/iu
/** El nombre entre comillas justo antes de `scripts.md`: `«Jugar el borrador» (`, `«Jugar el borrador», en `. */
const NOMBRE_ANTES = /(?:«[^«»]+»|“[^“”]+”|"[^"]+"|\*\*[^*]+\*\*|`[^`]+`)(?=[\s,(]*(?:(?:de|en)\s+)?$)/u
/** El archivo que sigue a `Scripts › Nombre`: `(`docs/scripts.md`)`. */
const ARCHIVO_DESPUES = /^\s*\(?\s*`(?:docs\/)?scripts\.md`(?!\s*›)\s*\)?/i

/**
 * El script con cuyo nombre empieza `resto`, entero y sin distinguir mayúsculas (T-400): entre comillas, o seguido de un
 * signo o de una palabra que corta. Nunca por parecido: el botón correría otra cosa.
 */
function scriptCitado(
  resto: string,
  encabezados: readonly Encabezado[],
): { ancla: string; texto: string } | null {
  // Un título con una aclaración al final se cita también sin ella (R-169), como cualquier sección.
  const nombres = encabezados
    .flatMap((e) => [...new Set([e.texto, sinAclaracion(e.texto)])].map((nombre) => ({ e, nombre })))
    .filter((x) => x.nombre !== '')
    .sort((a, b) => b.nombre.length - a.nombre.length)
  const comillas = nombreEntreComillas(resto)
  if (comillas) {
    const x = nombres.find((y) => y.nombre.toLowerCase() === comillas.nombre.toLowerCase())
    return x ? { ancla: x.e.ancla, texto: resto.slice(0, comillas.largo) } : null
  }
  const minus = resto.toLowerCase().replace(/\s/g, ' ')
  const x = nombres.find(
    (y) => minus.startsWith(y.nombre.toLowerCase()) && FIN_DE_NOMBRE.test(resto.slice(y.nombre.length)),
  )
  return x ? { ancla: x.e.ancla, texto: resto.slice(0, x.nombre.length) } : null
}

/** Lo que se cita y no está: el documento y lo que se buscó en él. `RUTA_SCRIPTS` también si no hay `scripts.md`. */
export interface CitaSinSeccion {
  ruta: string
  texto: string
}

/** Las citas del contexto de una pregunta, en el orden en que aparecen y sin repetir. */
export function citasDe(contexto: string, env: EntornoCitas): Cita[] {
  return leerCitas(contexto, env).citas
}

/** Las secciones y los scripts que cita una pregunta y no se encuentran, para el control (T-400). */
export function citasSinSeccion(contexto: string, env: EntornoCitas): CitaSinSeccion[] {
  return leerCitas(contexto, env).sinSeccion
}

function leerCitas(contexto: string, env: EntornoCitas): { citas: Cita[]; sinSeccion: CitaSinSeccion[] } {
  const citas: { pos: number; cita: Cita }[] = []
  const sinSeccion: CitaSinSeccion[] = []
  const vistas = new Set<string>()
  const anotar = (pos: number, cita: Cita, clave: string) => {
    if (vistas.has(clave)) return
    vistas.add(clave)
    citas.push({ pos, cita })
  }
  const scripts = env.indice.encabezados.get(RUTA_SCRIPTS) ?? []
  const anotarScript = (pos: number, ancla: string) => {
    const nombre = scripts.find((e) => e.ancla === ancla)?.texto ?? ''
    const etiqueta = `scripts.md › ${nombre}`
    anotar(pos, { tipo: 'seccion', etiqueta, ruta: RUTA_SCRIPTS, ancla }, `${RUTA_SCRIPTS}#${ancla}`)
  }
  // Lo que ya es parte de una cita a un documento no se vuelve a leer como código (`› I-2 — …`).
  let sinDocumentos = contexto

  const tapar = (pos: number, largo: number) => {
    sinDocumentos = sinDocumentos.slice(0, pos) + ' '.repeat(largo) + sinDocumentos.slice(pos + largo)
  }

  for (const m of contexto.matchAll(CITA_SCRIPTS)) {
    const inicio = m.index + m[0].length
    const resto = contexto.slice(inicio)
    const s = scriptCitado(resto, scripts)
    if (!s) {
      const nombre = nombreEntreComillas(resto)?.nombre ?? textoCitado(resto)
      sinSeccion.push({ ruta: RUTA_SCRIPTS, texto: nombre })
      continue
    }
    anotarScript(m.index, s.ancla)
    const despues = ARCHIVO_DESPUES.exec(resto.slice(s.texto.length))
    tapar(m.index, m[0].length + s.texto.length + (despues?.[0].length ?? 0))
  }

  for (const m of contexto.matchAll(CITA_DOCUMENTO)) {
    const citado = m[1] ?? ''
    const pos = m.index ?? 0
    // Ya es parte de un `Scripts › Nombre (`scripts.md`)`.
    if (sinDocumentos[pos] === ' ') continue
    let largo = m[0].length
    const ruta = documentoCitado(citado, { ruta: env.desde, existe: env.existe })
    const resto = contexto.slice(pos + m[0].length)
    if (!m[2]) {
      const antes = ruta === RUTA_SCRIPTS ? NOMBRE_ANTES.exec(contexto.slice(0, pos)) : null
      const s = antes ? scriptCitado(antes[0], scripts) : null
      if (antes && s) {
        anotarScript(antes.index, s.ancla)
        tapar(antes.index, pos - antes.index)
      } else if (ruta) {
        // «Elegir la luz» (`scripts.md`), sin un script que se llame así.
        if (antes) sinSeccion.push({ ruta, texto: nombreEntreComillas(antes[0])?.nombre ?? antes[0] })
        anotar(pos, { tipo: 'documento', etiqueta: sinDocs(ruta), ruta }, ruta)
      } else anotar(pos, { tipo: 'falta', etiqueta: citado }, citado)
    } else if (!ruta) {
      const etiqueta = `${citado} › ${textoCitado(resto)}`
      anotar(pos, { tipo: 'falta', etiqueta }, etiqueta)
    } else {
      const encabezados = env.indice.encabezados.get(ruta) ?? []
      const primera =
        ruta === RUTA_SCRIPTS ? scriptCitado(resto, encabezados) : seccionCitada(resto, encabezados)
      let encabezado = primera ? encabezados.find((e) => e.ancla === primera.ancla) : undefined
      if (!primera || !encabezado) {
        const texto = nombreEntreComillas(resto)?.nombre ?? textoCitado(resto)
        const etiqueta = `${sinDocs(ruta)} › ${texto}`
        anotar(pos, { tipo: 'falta', etiqueta }, etiqueta)
        sinSeccion.push({ ruta, texto })
      } else {
        const partes = [nombreEntreComillas(primera.texto)?.nombre ?? primera.texto]
        let consumido = primera.texto.length
        for (;;) {
          const flecha = /^\s*›\s*/.exec(resto.slice(consumido))
          if (!flecha) break
          const sub = subseccion(resto.slice(consumido + flecha[0].length), encabezado, encabezados)
          if (!sub) break
          encabezado = sub.encabezado
          partes.push(nombreEntreComillas(sub.texto)?.nombre ?? sub.texto)
          consumido += flecha[0].length + sub.texto.length
        }
        largo += consumido
        if (ruta === RUTA_SCRIPTS) anotarScript(pos, encabezado.ancla)
        else
          anotar(
            pos,
            {
              tipo: 'seccion',
              etiqueta: [sinDocs(ruta), ...partes].join(' › '),
              ruta,
              ancla: encabezado.ancla,
            },
            `${ruta}#${encabezado.ancla}`,
          )
      }
    }
    tapar(pos, largo)
  }

  for (const m of sinDocumentos.matchAll(CITA)) {
    if (!m[1] || !m[2] || m.index === undefined) continue
    const codigo = normalizarCodigo(m[1], m[2])
    if (codigo === env.propio) continue
    const e = resolverCodigo(env.indice, codigo, env.desde)
    if (!e) continue
    anotar(
      m.index,
      { tipo: 'seccion', etiqueta: m[0], ruta: e.ruta, ancla: e.ancla, codigo },
      `${e.ruta}#${e.ancla}`,
    )
  }

  return { citas: citas.sort((a, b) => a.pos - b.pos).map((c) => c.cita), sinSeccion }
}
