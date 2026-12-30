// La ruta de un frente (Mapa, D-139, D-145; `modulos/mapa/diseno-tecnico.md`): la sección `## Ruta` del `estado.md`
// de un frente, una lista de casillas en orden con sus ramas. Los códigos de cada línea no se muestran: dicen qué
// pregunta espera, qué trabajo es y a qué iteración lleva. Sin disco.
import { lineasFueraDeCodigo, partirLineas, textoPlano } from './visor/lineas'

export type MarcaRuta = 'hecho' | 'viene' | 'descartado' | 'otro'

/** Cuánto cuesta un paso (Frentes, D-175, D-178): una iteración, no el frente entero. */
export type TamanoPaso = 'chico' | 'mediano' | 'grande'

export interface PasoRuta {
  /** Lo que se muestra: sin los códigos. */
  texto: string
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
 * Los trabajos y las iteraciones que nombra el motivo de un `depende` (lo que va después de la marca, en el paréntesis
 * final): `(T-261, grande, depende; después de las maquetas desde la UX, T-259)` da `T-259`. Con ellos el control ve
 * un `depende` que espera algo que ya se hizo (D-361).
 */
export function esperaDeDepende(texto: string): string[] {
  return (partesDeDepende(texto)?.despues.match(CODIGO) ?? []).filter((c) => DE_TRABAJO.test(c))
}

const DE_TRABAJO = /^(?:T-\d+|[A-Z]{1,3}-I\d+|I-\d+)$/

/** El paréntesis final de un paso `depende`, a cada lado de la marca; null si no la lleva. */
function partesDeDepende(texto: string): { antes: string; despues: string } | null {
  const dentro = finalDe(textoPlano(texto))?.dentro ?? ''
  const m = /(?:^|[\s,;·])depende(?=$|[\s,;·])/.exec(dentro)
  return m && { antes: dentro.slice(0, m.index), despues: dentro.slice(m.index + m[0].length) }
}

/**
 * Lo que dice que espera un paso `depende`, con sus códigos y sin las otras marcas: «después de T-259». Va después de la
 * marca; si ahí no hay nada, lo que esté antes, menos los códigos sueltos, que son los del paso.
 */
export function motivoDeDepende(texto: string): string {
  const partes = partesDeDepende(texto)
  if (!partes) return ''
  const sinMarcas = (t: string) => t.split(/\s*[,;·]\s*/).filter((p) => p.trim() && !MARCA.test(p.trim()))
  const despues = sinMarcas(partes.despues)
  const dichas = despues.length
    ? despues
    : sinMarcas(partes.antes).filter((p) => p.replace(CODIGO, '').trim())
  return dichas.join(', ').trim()
}

/** Si el motivo de un `depende` no dice nada más que lo que nombra: «después de T-7 y T-8», «cuando llegue al hito 5». */
export function soloLoQueNombra(motivo: string): boolean {
  const resto = motivo
    .replace(CODIGO, ' ')
    .replace(/\bhitos?\s+\d+/gi, ' ')
    .match(/[\p{L}\d]+/gu)
  return (resto ?? []).every((p) => DE_ENLACE.has(p.toLowerCase()))
}

const DE_ENLACE = new Set(
  (
    'después despues de del luego tras cuando esté este estén esten termine terminen se haga hagan cierre cierren ' +
    'hecho hecha hechos listo lista listos que y e a al el la los las espera esperar hasta proyecto llegue pase'
  ).split(' '),
)

/** Las iteraciones de los pasos hechos de una ruta: lo que un `depende` de ese frente ya no espera (D-361). */
export function iteracionesHechas(ruta: RutaLeida, lineas: readonly string[]): Set<string> {
  const todos = (ps: PasoRuta[]): PasoRuta[] => ps.flatMap((p) => [p, ...todos(p.ramas)])
  return new Set(
    todos(ruta.pasos)
      .filter((p) => p.marca === 'hecho')
      .flatMap((p) => (lineas[p.linea - 1] ?? '').match(/\b(?:[A-Z]{1,3}-I\d+|I-\d+)\b/g) ?? []),
  )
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
  const limpio = sinParentesis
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

function paso(linea: number, marca: MarcaRuta, crudo: string): PasoRuta {
  const codigos = textoPlano(crudo).match(CODIGO) ?? []
  const { tamano, sola, depende } = marcasDe(crudo)
  return {
    texto: textoSinCodigos(crudo) || textoPlano(crudo).trim(),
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

const mismo = (a: string, b: string) => a.localeCompare(b, 'es', { sensitivity: 'base' }) === 0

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
