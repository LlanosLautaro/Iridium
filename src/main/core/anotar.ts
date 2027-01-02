// Anotar con el conector de Iridium (frente Biblioteca, T-118): la IA le pasa a Iridium una pregunta, un trabajo o una
// decisión por sus partes y Iridium la escribe con su número y su formato. Este módulo, sin disco: lee lo que mandó la
// IA (y dice qué falta o qué está mal, en palabras que la IA corrige sola) y arma el texto nuevo de cada documento.
// Lo que toca el disco (el número, escribir sin pisar a otra IA y pasar por el control) está en `app/anotar.ts`.
import { rutaEnDocs } from './comprobado'
import { leerCosas } from './muestra'
import { TIPOS_PREGUNTA, type TipoPregunta } from './pendientes'
import { partirLineas, titulos } from './visor/lineas'

export const ESTADOS_TRABAJO = ['nueva', 'pendiente', 'en curso'] as const
export type EstadoTrabajo = (typeof ESTADOS_TRABAJO)[number]
export const TAMANOS = ['chico', 'mediano', 'grande'] as const
export type Tamano = (typeof TAMANOS)[number]

export interface OpcionNueva {
  texto: string
  /** Lo que cambia si se elige (D-325); null si no lo dice (solo fuera de una decisión). */
  cambia: string | null
  /** Por qué es la recomendada; null si no lo es. */
  recomendada: string | null
  /** Lo que se ve debajo de ella (D-491), ya escrito como va en «Muestra:». */
  muestra: string[]
}

/** Una casilla y lo que se ve debajo de ella. */
export interface CasillaNueva {
  texto: string
  muestra: string[]
}

export interface PreguntaNueva {
  titulo: string
  tipo: TipoPregunta
  frena: boolean
  /** Como lo escribió la IA; Iridium lo cambia por el nombre del frente. */
  frente: string | null
  /** Qué se decide (D-325): obligatorio en una decisión; null si no va. */
  decide: string | null
  contexto: string
  /** Cómo se hace una prueba o una tarea, paso por paso (T-401); vacío si alcanza con el contexto. */
  pasos: string[]
  /** El informe del evaluador aparte (D-341), relativo a `docs/` (`evidencia/PR-I4.md`); null si no va. */
  comprobado: string | null
  opciones: OpcionNueva[]
  casillas: CasillaNueva[]
  /** Lo que se aprueba, entero debajo de «Qué se decide» (T-161); null si no va. */
  aprueba: string | null
  /** Lo que se ve arriba, de toda la pregunta (D-491). */
  muestra: string[]
}

export interface TrabajoNuevo {
  titulo: string
  estado: EstadoTrabajo
  frente: string | null
  origen: string | null
  /** Solo en un trabajo del Núcleo (sin frente): el de un frente va en su ruta. */
  tamano: Tamano | null
  sola: boolean
  texto: string
}

export interface DecisionNueva {
  titulo: string
  ambito: string | null
  hito: string
  contexto: string
  opciones: string[]
  decision: string
  motivo: string
  consecuencias: string
}

type Leido<T> = { ok: T } | { error: string }

/** Una línea: sin saltos, con los espacios juntos. */
export function enUnaLinea(t: string): string {
  return t.replace(/\s+/g, ' ').trim()
}

/** Un título: en una línea, sin `#` ni negritas que rompan `**Q-n — …**` o `## T-n — …`. */
function titulo(t: string): string {
  return enUnaLinea(t)
    .replace(/^[#\s]+/, '')
    .replaceAll('**', '')
    .trim()
}

/** Un dato que va entre ` · ` (frente, origen): sin el separador. */
const dato = (t: string) => enUnaLinea(t).replaceAll(' · ', ', ')

/** Un párrafo de varias líneas: cada línea que empieza con `#` va como `\#`, para que no sea un título del documento. */
function parrafo(t: string): string[] {
  return partirLineas(t.trim()).map((l) => l.replace(/\s+$/, '').replace(/^(\s*)#/, '$1\\#'))
}

const texto = (v: unknown) => (typeof v === 'string' ? v : '')
const lista = (v: unknown) => (Array.isArray(v) ? v : [])
const sinAcentos = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

/**
 * La lista `muestra` de un lugar (D-491): `{ nombre, que, captura }` por cosa, escrita como va en la línea «Muestra:».
 * `donde` es para el error: lo que no se entiende se dice antes de gastar un número.
 */
function leerMuestra(v: unknown, donde: string): Leido<string[]> {
  const r: string[] = []
  for (const x of Array.isArray(v) ? v : v === undefined || v === null ? [] : [v]) {
    const c = (x && typeof x === 'object' ? x : { que: x }) as Record<string, unknown>
    const nombre = dato(texto(c.nombre))
      .replace(/[`[\]]/g, '')
      .replace(/[\s:]+$/, '')
    let que = enUnaLinea(texto(c.que)).replace(/\.$/, '')
    if (!que)
      return { error: `Cada cosa de «muestra» (${donde}) lleva «que»: su ruta, su enlace o su script.` }
    const captura = enUnaLinea(texto(c.captura)).replace(/`/g, '')
    if (/^plugin:/i.test(que)) {
      if (!nombre) return { error: `Lo de un plugin en «muestra» (${donde}) lleva su «nombre».` }
      r.push(`[${nombre}](${/\s/.test(que) ? `<${que}>` : que})${captura ? ` (\`${captura}\`)` : ''}`)
    } else {
      if (!/`|^https:|^\[/.test(que)) {
        const [archivo = '', ...titulo] = que.split(/\s*›\s*/)
        que = [`\`${archivo.trim()}\``, ...titulo].join(' › ')
      }
      r.push(nombre ? `${nombre}: ${que}` : que)
    }
    const mal = leerCosas(r.at(-1) ?? '').find((y) => y.tipo === 'mal')
    if (mal?.tipo === 'mal')
      return { error: `No se entiende «${mal.cita}» de «muestra» (${donde}): ${mal.mal}.` }
  }
  return { ok: r }
}

/** Lo que manda la IA para `anotar_pregunta`. */
export function leerPregunta(args: Record<string, unknown>): Leido<PreguntaNueva> {
  const t = titulo(texto(args.titulo))
  if (!t) return { error: 'Falta el título: la pregunta en una línea, como la va a leer el usuario.' }
  const tipo = TIPOS_PREGUNTA.find((x) => sinAcentos(x) === sinAcentos(texto(args.tipo)))
  if (!tipo) return { error: `«tipo» es uno de: ${TIPOS_PREGUNTA.join(', ')}.` }
  const contexto = enUnaLinea(texto(args.contexto))
  if (!contexto)
    return {
      error:
        'Falta el contexto: en una o dos frases, qué pasa y dónde está el detalle (`archivo.md` › Título), sin copiarlo.',
    }
  const decide = enUnaLinea(texto(args.decide))
  if (decide && tipo !== 'decisión' && tipo !== 'prueba' && tipo !== 'tarea')
    return { error: '«decide» va en una decisión (o en una prueba o una tarea que cierra algo).' }
  const muestra = leerMuestra(args.muestra, 'arriba')
  if ('error' in muestra) return muestra
  const aprueba = leerMuestra(args.aprueba, 'lo que se aprueba')
  if ('error' in aprueba) return aprueba
  if (aprueba.ok.length > 1 || (aprueba.ok[0] && leerCosas(aprueba.ok[0])[0]?.tipo !== 'documento'))
    return {
      error: '«aprueba» es un solo documento o una de sus secciones: `02-definicion.md` › Alcance.',
    }
  if (aprueba.ok.length && !decide)
    return { error: '«aprueba» va debajo de «decide»: di también qué se decide.' }
  const opciones: OpcionNueva[] = []
  for (const o of lista(args.opciones)) {
    const c = (o && typeof o === 'object' ? o : { texto: o }) as Record<string, unknown>
    // La letra la pone Iridium: si la IA ya la escribió («A) Va así»), salía repetida en la Bandeja (R-188).
    const ot = dato(texto(c.texto))
      .replace(/\s*\(recomendad[ao][^)]*\)/gi, '')
      .replace(/^[A-Z]\)\s*/, '')
    if (!ot) return { error: 'Cada opción lleva su «texto».' }
    // Lo que cambia va después de la raya: una raya en el texto lo partiría (D-325).
    const [antes = '', ...tras] = ot.split(/\s+—\s+/)
    const cambia = dato(texto(c.cambia)) || tras.join(', ') || null
    if (/\b(?:(?:con|cuen|cuén)talo|decilo|dilo)\s+en\s+otro\b/i.test(antes))
      return { error: '«Cuéntalo en Otro» no es una opción: Iridium ya suma Otro con texto libre. Sácala.' }
    const r = c.recomendada
    const porque =
      typeof r === 'string' ? dato(r).replace(/[()]/g, '').replace(/\.$/, '') : r === true ? '' : null
    const suya = leerMuestra(c.muestra, `la opción ${String.fromCharCode(65 + opciones.length)}`)
    if ('error' in suya) return suya
    opciones.push({
      texto: antes.replace(/\s+—\s*$/, ''),
      cambia,
      recomendada: porque,
      muestra: suya.ok,
    })
  }
  const casillas: CasillaNueva[] = []
  for (const x of lista(args.casillas)) {
    const c = (x && typeof x === 'object' ? x : { texto: x }) as Record<string, unknown>
    const ct = enUnaLinea(texto(c.texto)).replace(/^\[[ xX]?\]\s*/, '')
    if (!ct) continue
    const suya = leerMuestra(c.muestra, `la casilla ${casillas.length + 1}`)
    if ('error' in suya) return suya
    casillas.push({ texto: ct, muestra: suya.ok })
  }
  // El número lo pone Iridium.
  const pasos = lista(args.pasos)
    .map((c) => enUnaLinea(texto(c)).replace(/^\d{1,2}[.)]\s+/, ''))
    .filter(Boolean)
  if (pasos.length && tipo !== 'prueba' && tipo !== 'tarea')
    return { error: 'Los «pasos» van solo en una prueba o una tarea: cómo se hace, antes de las «casillas».' }
  if (pasos.length > 20) return { error: 'Son demasiados «pasos»: hasta 20; parte la prueba en dos.' }
  if (tipo === 'prueba' || tipo === 'tarea') {
    if (opciones.length)
      return { error: `Una ${tipo} va solo con «casillas» (lo que hay que mirar), sin «opciones».` }
    if (!casillas.length)
      return {
        error: `Una ${tipo} lleva «casillas»: una corta por cosa, la acción y lo que tiene que pasar.`,
      }
  } else if (casillas.length) return { error: 'Las «casillas» van solo en una prueba o una tarea.' }
  if (tipo === 'decisión') {
    if (opciones.length < 2) return { error: 'Una decisión lleva al menos dos «opciones».' }
    const recomendadas = opciones.filter((o) => o.recomendada !== null)
    if (recomendadas.length !== 1)
      return {
        error: 'Una decisión lleva una sola opción recomendada, con su porqué en «recomendada».',
      }
    if (!recomendadas[0]?.recomendada)
      return { error: 'La opción recomendada dice por qué en «recomendada» (unas palabras).' }
    if (!decide)
      return {
        error:
          'Una decisión lleva «decide»: qué se elige, por qué ahora y qué frena, en una o dos frases que se ' +
          'entiendan sin abrir nada (en una aprobación, lo nuevo respecto de lo que el usuario ya eligió).',
      }
    const sinCambia = opciones.flatMap((o, i) => (o.cambia ? [] : [String.fromCharCode(65 + i)]))
    if (sinCambia.length)
      return {
        error: `En una decisión cada opción lleva «cambia»: lo que haces después y lo que el usuario gana o pierde (falta en ${sinCambia.join(', ')}).`,
      }
    if (/^¿?\s*van? así(?!\p{L})/iu.test(t))
      return {
        error:
          'El título de una decisión nombra lo que se elige («¿La primera versión trae X o espera?»), no solo «¿Va así…?».',
      }
  }
  if (opciones.length > 26) return { error: 'Demasiadas opciones: de la A a la Z.' }
  const frente = dato(texto(args.frente))
  const comprobado = dato(texto(args.comprobado)).replace(/`/g, '')
  if (comprobado && !/\.md$/i.test(comprobado))
    return {
      error: '«comprobado» es la ruta del informe del evaluador, relativa a `docs/`: `evidencia/PR-I4.md`.',
    }
  return {
    ok: {
      titulo: t,
      tipo,
      frena: args.frena === true,
      frente: frente || null,
      decide: decide || null,
      contexto,
      pasos,
      comprobado: comprobado ? rutaEnDocs(comprobado) : null,
      opciones,
      casillas,
      aprueba: aprueba.ok[0] ?? null,
      muestra: muestra.ok,
    },
  }
}

/** Lo que manda la IA para `anotar_trabajo`. */
export function leerTrabajo(args: Record<string, unknown>): Leido<TrabajoNuevo> {
  const t = titulo(texto(args.titulo))
  if (!t) return { error: 'Falta el título: qué hay que hacer, en pocas palabras.' }
  if (t.length > 80) return { error: 'El título es largo: de tres a ocho palabras; lo demás va en «texto».' }
  const pedido = sinAcentos(texto(args.estado) || 'pendiente')
  const estado = ESTADOS_TRABAJO.find((x) => x === pedido)
  if (!estado)
    return {
      error: `«estado» es uno de: ${ESTADOS_TRABAJO.join(', ')} (nueva: una idea tuya sin evaluar; pendiente: lo que se va a hacer).`,
    }
  const frente = dato(texto(args.frente)) || null
  const pedidoTamano = sinAcentos(texto(args.tamano))
  const tamano = TAMANOS.find((x) => x === pedidoTamano) ?? null
  if (pedidoTamano && !tamano) return { error: `«tamano» es uno de: ${TAMANOS.join(', ')}.` }
  if (frente && (tamano || args.sola === true))
    return {
      error:
        'Un trabajo de un frente va sin «tamano» ni «sola» (los lleva la ruta de su frente, donde lo sumas después): ' +
        'anótalo con su frente y sin ellos. Solo un trabajo del Núcleo (sin «frente») los lleva acá.',
    }
  if (args.sola === true && !tamano) return { error: '«sola» va siempre con su «tamano».' }
  return {
    ok: {
      titulo: t,
      estado,
      frente,
      origen: dato(texto(args.origen)) || null,
      tamano,
      sola: args.sola === true,
      texto: texto(args.texto).trim(),
    },
  }
}

/** Lo que manda la IA para `anotar_decision`. */
export function leerDecision(args: Record<string, unknown>): Leido<DecisionNueva> {
  const t = titulo(texto(args.titulo))
  if (!t) return { error: 'Falta el título: la decisión en una línea.' }
  const faltan = (['contexto', 'decision', 'consecuencias'] as const).filter((c) => !texto(args[c]).trim())
  if (faltan.length) return { error: `Falta: ${faltan.join(', ')}.` }
  const hito = enUnaLinea(texto(args.hito))
  if (!hito)
    return {
      error:
        'Falta «hito»: el número del hito o el paso del frente (10, PL-I7); en un espacio o un juego, el T-n del que sale.',
    }
  return {
    ok: {
      titulo: t,
      ambito: dato(texto(args.ambito)) || null,
      hito,
      contexto: texto(args.contexto).trim(),
      opciones: lista(args.opciones)
        .map((o) => enUnaLinea(texto(o)))
        .filter(Boolean),
      decision: texto(args.decision).trim(),
      motivo: texto(args.motivo).trim(),
      consecuencias: texto(args.consecuencias).trim(),
    },
  }
}

/** El fin de línea del archivo: lo que escribe Iridium no le cambia los suyos. */
function finDeLinea(t: string): string {
  return t.includes('\r\n') ? '\r\n' : '\n'
}

/** Las líneas del ítem `- **Q-n — …**` con su sangría; `frente` ya es el nombre del frente. */
export function lineasDePregunta(codigo: string, p: PreguntaNueva, frente: string | null): string[] {
  const tipo = [p.tipo, ...(p.frena ? ['frena'] : []), ...(frente ? [`Frente: ${frente}`] : [])].join(' · ')
  const de = (cosas: readonly string[]) => (cosas.length ? [`Muestra: ${cosas.join(' · ')}`] : [])
  // Sin nada que mostrar también se dice: así no se lee como una de antes (D-491).
  const alguna = p.aprueba || [p, ...p.opciones, ...p.casillas].some((x) => x.muestra.length > 0)
  const lineas = [
    `- **${codigo} — ${p.titulo}**`,
    `  Tipo: ${tipo}`,
    ...(p.decide ? [`  Decide: ${p.decide}`] : []),
    ...de(p.aprueba ? [p.aprueba] : []).map((l) => `  ${l}`),
    `  Contexto: ${p.contexto}`,
    ...(alguna ? de(p.muestra) : ['Muestra: nada']).map((l) => `  ${l}`),
    ...(p.comprobado ? [`  Comprobado: \`${p.comprobado}\``] : []),
  ]
  const opcion = (o: OpcionNueva, i: number) =>
    `${String.fromCharCode(65 + i)}) ${o.texto}${o.recomendada !== null ? ` (recomendada: ${o.recomendada})` : ''}${o.cambia ? ` — ${o.cambia}` : ''}`
  // Con lo que cambia, una opción por renglón (D-325); sin él, en una línea como antes.
  if (p.opciones.some((o) => o.cambia || o.muestra.length > 0))
    lineas.push(
      '  Opciones:',
      ...p.opciones.flatMap((o, i) => [`  ${opcion(o, i)}`, ...de(o.muestra).map((l) => `     ${l}`)]),
    )
  else if (p.opciones.length) lineas.push(`  Opciones: ${p.opciones.map(opcion).join(' · ')}`)
  for (const [i, c] of p.pasos.entries()) lineas.push(`  ${i + 1}. ${c}`)
  for (const c of p.casillas) lineas.push(`  - [ ] ${c.texto}`, ...de(c.muestra).map((l) => `    ${l}`))
  return lineas
}

const SECCION_PREGUNTAS = /^preguntas abiertas\b/i
const NINGUNA = /^\s*(?:[-*+]\s+)?\(?ninguna\)?\.?\s*$/i

/**
 * Suma la pregunta al final de `## Preguntas abiertas` (y saca el «(ninguna)»). Sin la sección, la crea antes de
 * `## Próximo paso` o, si tampoco está, al final.
 */
export function agregarPregunta(texto: string, item: readonly string[]): string {
  const eol = finDeLinea(texto)
  const lineas = partirLineas(texto)
  const ts = titulos(lineas)
  const i = ts.findIndex((t) => SECCION_PREGUNTAS.test(t.texto))
  if (i < 0) {
    const proximo = ts.find((t) => /^pr[oó]ximo paso\b/i.test(t.texto))
    const seccion = ['## Preguntas abiertas', ...item, '']
    if (proximo) lineas.splice(proximo.n, 0, ...seccion)
    else {
      while (lineas.length && !lineas[lineas.length - 1]?.trim()) lineas.pop()
      lineas.push('', ...seccion)
    }
    return lineas.join(eol)
  }
  const t = ts[i]
  if (!t) return texto
  let fin = ts.slice(i + 1).find((x) => x.nivel <= t.nivel)?.n ?? lineas.length
  for (let n = fin - 1; n > t.n; n--)
    if (NINGUNA.test(lineas[n] ?? '')) {
      lineas.splice(n, 1)
      fin--
    }
  let ultima = t.n
  for (let n = t.n + 1; n < fin; n++) if (lineas[n]?.trim()) ultima = n
  lineas.splice(ultima + 1, 0, ...item)
  return lineas.join(eol)
}

/** Suma el trabajo al final de `trabajo.md` (o lo crea con su título). */
export function agregarTrabajo(
  texto: string,
  codigo: string,
  t: TrabajoNuevo,
  frente: string | null,
  fecha: string,
): string {
  const eol = finDeLinea(texto)
  const datos = [
    `Estado: ${t.estado}`,
    ...(t.estado === 'nueva' ? ['Idea: IA'] : []),
    ...(frente ? [`Frente: ${frente}`] : []),
    `Fecha: ${fecha}`,
    ...(t.origen ? [`Origen: ${t.origen}`] : []),
    ...(t.tamano ? [`Tamaño: ${t.tamano}${t.sola ? ', sola' : ''}`] : []),
  ].join(' · ')
  const bloque = [`## ${codigo} — ${t.titulo}`, datos, ...(t.texto ? parrafo(t.texto) : [])]
  const base = texto.trim() ? texto.replace(/\s+$/, '') : '# Trabajo'
  return `${base}${eol}${eol}${bloque.join(eol)}${eol}`
}

/** La celda de una tabla: sin `|` ni saltos. */
const celda = (t: string) => enUnaLinea(t).replaceAll('|', '/')

/**
 * Suma la decisión al final de `decisiones.md`, con la forma de la plantilla, y su fila al final de la tabla del
 * `## Índice` si el archivo la tiene.
 */
export function agregarDecision(texto: string, codigo: string, d: DecisionNueva, fecha: string): string {
  const eol = finDeLinea(texto)
  const ambito = d.ambito ?? 'general'
  const bloque = [
    `## ${codigo} — ${d.titulo}`,
    '',
    `- **Fecha:** ${fecha}`,
    `- **Ámbito:** ${ambito}`,
    `- **Hito o paso:** ${d.hito}`,
    '- **Estado:** vigente',
    '',
    ...conRotulo('Contexto', d.contexto),
    '',
    ...(d.opciones.length
      ? ['**Opciones consideradas:**', ...d.opciones.map((o, i) => `${i + 1}. ${o}`), '']
      : []),
    ...conRotulo('Decisión', d.decision),
    '',
    ...(d.motivo ? [...conRotulo('Motivo', d.motivo), ''] : []),
    ...conRotulo('Consecuencias', d.consecuencias),
  ]
  const lineas = partirLineas(texto.trim() ? texto.replace(/\s+$/, '') : '# Registro de decisiones')
  // La fila del índice, al final de su tabla (la primera tabla después de `## Índice`).
  const indice = titulos(lineas).find((t) => /^[ií]ndice\b/i.test(t.texto))
  if (indice) {
    let n = indice.n + 1
    while (n < lineas.length && !lineas[n]?.trim().startsWith('|') && !/^#/.test(lineas[n] ?? '')) n++
    if (lineas[n]?.trim().startsWith('|')) {
      while (lineas[n + 1]?.trim().startsWith('|')) n++
      lineas.splice(
        n + 1,
        0,
        `| ${codigo} | ${fecha} | ${celda(ambito)} | ${celda(d.hito)} | ${celda(d.titulo)} | vigente |`,
      )
    }
  }
  return `${lineas.join(eol)}${eol}${eol}${bloque.join(eol)}${eol}`
}

/** `**Rótulo:** texto`, con las líneas que siguen debajo. */
function conRotulo(rotulo: string, t: string): string[] {
  const [primera = '', ...resto] = parrafo(t)
  return [`**${rotulo}:** ${primera.trim()}`, ...resto]
}
