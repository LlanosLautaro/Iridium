// El proceso de una respuesta en el celular (T-350): qué va junto en la línea «Proceso» y qué queda a la vista. Es la
// regla de la PC (D-061, `Conversacion.tsx` › `Tramo`), sobre lo que le llega al celular: si cambia allá, cambia acá.
import { duracionCorta } from './agentes'
import type { EntradaCelular } from './celular'

type DeLaIa = Exclude<EntradaCelular, { tipo: 'yo' }>
/** Lo que va en el proceso: los pasos y lo que la IA fue contando entre ellos. */
export type DelProceso = Extract<EntradaCelular, { tipo: 'ia' | 'paso' }>

export type PiezaCelular =
  | {
      tipo: 'proceso'
      pasos: DelProceso[]
      /** Ya hay una respuesta debajo: queda en una línea. */
      plegable: boolean
      /** «12 herramientas · 2 notas · 4 min». */
      resumen: string
    }
  | { tipo: 'suelta'; entrada: EntradaCelular }

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

function ultimoCuando(entradas: readonly EntradaCelular[]): number | null {
  const e = entradas.findLast((x) => x.tipo === 'ia' && x.cuando !== null)
  return e?.tipo === 'ia' ? e.cuando : null
}

/** Cuánto trabajó (R-172): desde el mensaje que lo empezó, o su primer texto, hasta la respuesta. */
function duracion(entradas: readonly EntradaCelular[], desde: number | null): number | null {
  const primero = entradas.find((e) => e.tipo === 'ia' && e.cuando !== null)
  const empezo = desde ?? (primero?.tipo === 'ia' ? primero.cuando : null)
  const termino = ultimoCuando(entradas)
  return empezo === null || termino === null || termino < empezo ? null : termino - empezo
}

function resumen(pasos: readonly DelProceso[], ms: number | null): string {
  const h = pasos.filter((e) => e.tipo === 'paso').length
  const n = pasos.length - h
  return [
    h > 0 && plural(h, 'herramienta', 'herramientas'),
    n > 0 && plural(n, 'nota', 'notas'),
    ms !== null && ms >= 1000 && duracionCorta(ms),
  ]
    .filter(Boolean)
    .join(' · ')
}

/**
 * Empieza otro turno de la IA: lo que le escribió Iridium (D-416). Una Iridium de antes manda sus avisos sin `clase`:
 * ante la duda corta, así una respuesta no queda escondida.
 */
const cortaElTurno = (e: EntradaCelular) =>
  e.tipo === 'aviso' && !e.error && (e.clase === undefined || e.clase === 'iridium')

/** Corta después de cada respuesta final que tiene herramientas más adelante (R-72). */
function tramosDe(entradas: DeLaIa[]): DeLaIa[][] {
  const tramos: DeLaIa[][] = []
  let desde = 0
  const ultimo = entradas.findLastIndex((e) => e.tipo === 'paso')
  for (let i = 0; i < ultimo; i++) {
    const e = entradas[i]
    const siguiente = entradas[i + 1]
    if (e?.tipo === 'ia' && e.final && !(siguiente?.tipo === 'ia' && siguiente.final)) {
      tramos.push(entradas.slice(desde, i + 1))
      desde = i + 1
    }
  }
  tramos.push(entradas.slice(desde))
  return tramos
}

function piezasDeTramo(entradas: DeLaIa[], enCurso: boolean, desde: number | null): PiezaCelular[] {
  const corte = enCurso ? entradas.length : entradas.findLastIndex((e) => e.tipo === 'paso') + 1
  const respuesta = entradas.slice(corte)
  // Lo que alcanzó a contar antes de que la frenaran o fallara no es su respuesta: se ve todo.
  const cortada =
    respuesta.some((e) => e.tipo === 'aviso' && (e.error || e.clase === 'detenida')) &&
    !respuesta.some((e) => e.tipo === 'ia' && e.final)
  const plegable = !enCurso && !cortada && respuesta.some((e) => e.tipo === 'ia')
  const piezas: PiezaCelular[] = []
  const sueltas: DeLaIa[] = []
  let pasos: DelProceso[] = []
  let inicio = desde
  const soltar = (despues: DeLaIa[] = []) => {
    if (!pasos.length) return
    const ms = enCurso ? null : duracion([...pasos, ...despues], inicio)
    piezas.push({ tipo: 'proceso', pasos, plegable, resumen: resumen(pasos, ms) })
  }
  for (const e of entradas.slice(0, corte)) {
    if (e.tipo === 'ia' || e.tipo === 'paso') pasos.push(e)
    else if (e.tipo === 'aviso' && e.clase === 'resumida') {
      // Se resumió a mitad del trabajo: la línea va donde pasó y parte el proceso en dos (T-406).
      soltar()
      piezas.push({ tipo: 'suelta', entrada: e })
      inicio = ultimoCuando(pasos)
      pasos = []
    } else sueltas.push(e)
  }
  soltar(respuesta)
  for (const e of [...sueltas, ...respuesta]) piezas.push({ tipo: 'suelta', entrada: e })
  return piezas
}

/**
 * Lo que hizo la IA entre dos mensajes tuyos, en piezas: cada proceso y lo que va a la vista. Los avisos, los errores y
 * las preguntas nunca quedan en el proceso; mientras trabaja (`enCurso`), o si no llegó a responder, nada se pliega.
 * `desde`: cuándo se mandó el mensaje que lo empezó.
 */
export function piezasDeLaIa(
  entradas: readonly EntradaCelular[],
  enCurso: boolean,
  desde: number | null,
): PiezaCelular[] {
  const piezas: PiezaCelular[] = []
  let turno: DeLaIa[] = []
  let inicio = desde
  const soltar = (esUltimo: boolean) => {
    if (!turno.length) return
    const tramos = tramosDe(turno)
    tramos.forEach((t, i) => {
      piezas.push(...piezasDeTramo(t, enCurso && esUltimo && i === tramos.length - 1, inicio))
      inicio = ultimoCuando(t)
    })
    turno = []
  }
  for (const e of entradas) {
    if (e.tipo === 'yo') continue
    if (cortaElTurno(e)) {
      soltar(false)
      piezas.push({ tipo: 'suelta', entrada: e })
      inicio = e.tipo === 'aviso' ? (e.cuando ?? null) : null
    } else turno.push(e)
  }
  soltar(true)
  return piezas
}

/**
 * Lo que llegó, con lo de antes que ya se veía: al celular llegan solo las últimas y, a quien lee más arriba, lo que lee
 * se le iba con cada paso nuevo. Si no se tocan (otra conversación, o pasó demasiado), queda solo lo que llegó.
 */
export function conLoDeAntes(
  antes: readonly EntradaCelular[],
  llego: readonly EntradaCelular[],
): EntradaCelular[] {
  const desde = antes.findIndex((e) => e.id === llego[0]?.id)
  const quedan = antes.slice(0, Math.max(0, desde))
  return [...quedan.map((e) => (e.tipo === 'paso' ? { ...e, vivo: false } : e)), ...llego]
}

/**
 * Una clave por grupo que no cambia aunque al grupo se le vayan sus primeras entradas: al celular llegan solo las
 * últimas, y con cada paso nuevo se va el más viejo. `conocidas` guarda la clave de cada entrada entre una vez y otra.
 */
export function clavesDe(
  grupos: readonly (readonly { id: string }[])[],
  conocidas: Map<string, string>,
): string[] {
  const usadas = new Set<string>()
  return grupos.map((g) => {
    const vista = g.map((e) => conocidas.get(e.id)).find((k) => k !== undefined && !usadas.has(k))
    const clave = vista ?? g[0]?.id ?? ''
    usadas.add(clave)
    for (const e of g) conocidas.set(e.id, clave)
    return clave
  })
}
