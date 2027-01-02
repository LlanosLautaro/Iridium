// Lo que Iridium escribe en `docs/trabajo.md`, ítem por ítem (T-435): qué `T-n` cambió cada escritura y cómo queda ese
// mismo cambio sobre otra versión del archivo (la de git, sin lo que otro tenga a medio escribir). Sin disco ni git.
import { leerTrabajo } from './trabajo'
import { partirLineas } from './visor/lineas'

/** Un `T-n` antes y después de una escritura de Iridium; null si no estaba (o si se borró). */
export interface CambioItem {
  codigo: string
  antes: string | null
  despues: string | null
}

const lineasDe = (t: string) => partirLineas(t)
const sinColaVacia = (xs: readonly string[]) => {
  const r = [...xs]
  while (r.length && !r.at(-1)?.trim()) r.pop()
  return r
}

/** Dónde empieza y termina cada ítem (sin las líneas vacías del final); con un código repetido, el primero. */
function lugares(lineas: readonly string[]): Map<string, { desde: number; hasta: number }> {
  const salen = new Map<string, { desde: number; hasta: number }>()
  for (const i of leerTrabajo(lineas.join('\n')).items) {
    if (salen.has(i.codigo)) continue
    let hasta = i.linea + 1
    while (hasta < lineas.length && !/^#{1,2}\s/.test(lineas[hasta] ?? '')) hasta++
    while (hasta > i.linea + 1 && !lineas[hasta - 1]?.trim()) hasta--
    salen.set(i.codigo, { desde: i.linea, hasta })
  }
  return salen
}

/** El ítem entero, con finales de línea de Unix; null si no está. */
export function itemDe(texto: string, codigo: string): string | null {
  const lineas = lineasDe(texto)
  const l = lugares(lineas).get(codigo)
  return l ? lineas.slice(l.desde, l.hasta).join('\n') : null
}

/** Los `T-n` que cambian entre los dos textos. */
export function cambiosEntre(antes: string, despues: string): CambioItem[] {
  const [a, b] = [lineasDe(antes), lineasDe(despues)]
  const [la, lb] = [lugares(a), lugares(b)]
  const de = (x: readonly string[], l?: { desde: number; hasta: number }) =>
    l ? x.slice(l.desde, l.hasta).join('\n') : null
  return [...new Set([...la.keys(), ...lb.keys()])].flatMap((codigo) => {
    const c = { codigo, antes: de(a, la.get(codigo)), despues: de(b, lb.get(codigo)) }
    return c.antes === c.despues ? [] : [c]
  })
}

const SEPARADOR = ' · '
const clave = (campo: string) => campo.split(':')[0]?.trim() ?? ''

/** La línea de datos con los campos que cambió Iridium; los demás, como están. */
function mezclarDatos(antes: string, despues: string, actual: string): string {
  if (actual === antes) return despues
  const [a, d, x] = [antes, despues, actual].map((l) => l.split(SEPARADOR)) as [string[], string[], string[]]
  for (const campo of d) {
    if (a.includes(campo)) continue
    const i = x.findIndex((y) => clave(y) === clave(campo))
    if (i >= 0) x[i] = campo
    else x.push(campo)
  }
  for (const campo of a)
    if (!d.some((y) => clave(y) === clave(campo))) {
      const i = x.indexOf(campo)
      if (i >= 0) x.splice(i, 1)
    }
  return x.join(SEPARADOR)
}

/** Lo que cambió Iridium en ese ítem, hecho sobre otra versión de él. `undefined`: no hay sobre qué hacerlo. */
export function mezclarItem(c: CambioItem, actual: string | null): string | null | undefined {
  if (c.despues === null) return null
  // Uno nuevo que ya está entró por otro commit: no se repite ni se vuelve atrás lo que le hayan cambiado.
  if (c.antes === null) return actual ?? c.despues
  if (actual === null) return undefined
  if (actual === c.antes || actual === c.despues) return c.despues
  const [a, d, x] = [c.antes, c.despues, actual].map((t) => t.split('\n')) as [string[], string[], string[]]
  if (a[0] !== d[0]) x[0] = d[0] ?? ''
  if (a[1] !== d[1]) x[1] = mezclarDatos(a[1] ?? '', d[1] ?? '', x[1] ?? '')
  const cuerpo = x.slice(2)
  const [ca, cd] = [a.slice(2), d.slice(2)]
  const cuantas = (xs: readonly string[], l: string) => xs.filter((y) => y === l).length
  for (const l of new Set(ca)) {
    for (let n = cuantas(ca, l) - cuantas(cd, l); n > 0 && l.trim(); n--) {
      const i = cuerpo.lastIndexOf(l)
      if (i >= 0) cuerpo.splice(i, 1)
    }
  }
  for (const l of new Set(cd))
    if (l.trim() && cuantas(cd, l) > cuantas(ca, l))
      for (let n = cuantas(cd, l) - cuantas(cuerpo, l); n > 0; n--) cuerpo.push(l)
  return sinColaVacia([x[0] ?? '', x[1] ?? '', ...cuerpo]).join('\n')
}

/** Si esa versión del archivo ya tiene el cambio. */
export function yaEsta(c: CambioItem, texto: string): boolean {
  const actual = itemDe(texto, c.codigo)
  return mezclarItem(c, actual) === actual
}

const tituloDe = (item: string) => item.split('\n')[0] ?? ''
const palabrasDe = (item: string) =>
  new Set(
    tituloDe(item)
      .replace(/^## T-\d+/, '')
      .toLowerCase()
      .match(/[\p{L}\d]{4,}/gu) ?? [],
  )

const origenDe = (item: string) => /(?:^|· )Idea: ([^·]*)/.exec(item.split('\n')[1] ?? '')?.[1]?.trim()

/**
 * Si parecen la misma idea aunque le hayan cambiado el título: comparten su texto o, con el mismo origen, la mitad de
 * las palabras. Eso último, solo si ya está `guardado` en git: sin guardar también puede ser otro trabajo, escrito
 * después de descartar la idea, y darlo por la misma la perdería (D-496).
 */
function seParecen(a: string, b: string, guardado: boolean): boolean {
  if (tituloDe(a) === tituloDe(b)) return true
  const cuerpo = new Set(b.split('\n').slice(2))
  if (a.split('\n').some((l, i) => i > 1 && l.trim().length > 10 && cuerpo.has(l))) return true
  if (!guardado || origenDe(a) !== origenDe(b)) return false
  const [x, y] = [palabrasDe(a), palabrasDe(b)]
  const comunes = [...x].filter((p) => y.has(p)).length
  return comunes > 0 && comunes * 2 >= Math.min(x.size, y.size)
}

/**
 * Cómo es la nota que hay en un lugar al lado de la que escribió Iridium: la misma, esa con más, esa a medio escribir, o
 * de otro trabajo. `sin`: falta una de las dos.
 */
export type NotaAlLado = 'sin' | 'misma' | 'con más' | 'a medias' | 'otra'

/** Ante la duda, `otra`: una idea repetida es mejor que una nota perdida. */
export function compararNotas(propia: string, hay: string): NotaAlLado {
  const de = (t: string) =>
    lineasDe(t)
      .map((l) => l.trim())
      .filter(Boolean)
  const [a, b] = [de(propia), de(hay)]
  // Una línea corta tiene que ser igual: «Sí» está en cualquier texto.
  const esta = (l: string, xs: readonly string[]) =>
    xs.some((x) => x === l || (l.length > 10 && x.includes(l)))
  const [todaEnHay, todaEnPropia] = [a.every((l) => esta(l, b)), b.every((l) => esta(l, a))]
  if (todaEnHay) return todaEnPropia ? 'misma' : 'con más'
  return todaEnPropia ? 'a medias' : 'otra'
}

/** Si la idea nueva de Iridium sigue en ese texto con su título. `ajeno`: el ítem con su número es de otro, no cuenta. */
export function sigueEn(texto: string, cambios: readonly CambioItem[], ajeno: boolean): boolean {
  const codigo = cambios[0]?.codigo ?? ''
  const resto = ajeno ? (conCambio(texto, { codigo, antes: null, despues: null }) ?? texto) : texto
  return cambios.some((c) => c.despues !== null && lineasDe(resto).includes(tituloDe(c.despues)))
}

/** Si lo que hay con ese número es otro trabajo, no el nuevo de Iridium (llegó de otra PC, o lo escribió otra IA). */
export function esDeOtro(
  actual: string | null,
  cambios: readonly CambioItem[],
  nota: NotaAlLado,
  guardado = true,
): boolean {
  if (!cambios[0] || cambios[0].antes !== null) return false
  // La nota dice más que el título: con otra, es otro trabajo aunque se llame igual.
  if (nota !== 'sin') return nota === 'otra'
  return actual !== null && !cambios.some((c) => c.despues !== null && seParecen(c.despues, actual, guardado))
}

/** El texto de un ítem con otro número. */
export const conCodigo = (item: string | null, de: string, a: string) =>
  item === null ? null : item.replace(`## ${de} `, `## ${a} `)

/** El texto con ese cambio; `undefined` si no hay sobre qué hacerlo. */
export function conCambio(texto: string, c: CambioItem, encabezado = '# Trabajo'): string | undefined {
  const eol = texto.includes('\r\n') ? '\r\n' : '\n'
  const bom = texto.startsWith('\uFEFF') ? '\uFEFF' : ''
  const lineas = lineasDe(texto)
  const l = lugares(lineas).get(c.codigo)
  const actual = l ? lineas.slice(l.desde, l.hasta).join('\n') : null
  const queda = mezclarItem(c, actual)
  if (queda === undefined) return undefined
  if (queda === actual) return texto
  if (!l) {
    const base = texto.trim() ? texto.replace(/\s+$/, '') : encabezado
    return `${base}${eol}${eol}${(queda ?? '').split('\n').join(eol)}${eol}`
  }
  if (queda !== null) lineas.splice(l.desde, l.hasta - l.desde, ...queda.split('\n'))
  else {
    let hasta = l.hasta
    while (hasta < lineas.length && !lineas[hasta]?.trim()) hasta++
    lineas.splice(l.desde, hasta - l.desde)
    if (hasta >= lineas.length) return `${bom}${sinColaVacia(lineas).join(eol)}${eol}`
  }
  return bom + lineas.join(eol)
}

/** Si dicen lo mismo, sin mirar el final de línea ni cuántas líneas vacías hay seguidas. */
export function dicenLoMismo(a: string, b: string): boolean {
  const n = (t: string) =>
    t
      .replace(/^\uFEFF/, '')
      .replace(/\r\n/g, '\n')
      .replace(/\n{2,}/g, '\n\n')
      .trim()
  return n(a) === n(b)
}

/** Si dicen lo mismo y esos ítems, iguales en los dos, solo están en otro lugar del archivo. */
export function mismoSalvoLugar(a: string, b: string, codigos: readonly string[]): boolean {
  let [x, y] = [a, b]
  for (const codigo of new Set(codigos)) {
    const item = itemDe(x, codigo)
    if (item === null || item !== itemDe(y, codigo)) continue
    const sacar = { codigo, antes: item, despues: null }
    x = conCambio(x, sacar) ?? x
    y = conCambio(y, sacar) ?? y
  }
  return dicenLoMismo(x, y)
}

/** El mensaje del commit: solo los `T-n`, que un título puede nombrar un proyecto (D-082). */
export function mensajeDeIdeas(codigos: readonly string[]): string {
  const xs = [...new Set(codigos)].sort((a, b) => Number(a.slice(2)) - Number(b.slice(2)))
  return `Ideas: ${xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}` : (xs[0] ?? '')}`
}
