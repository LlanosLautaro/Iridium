// La ruta de un hito y los frentes antes de operación (En paralelo, parte 6, T-165, D-278, D-327;
// `modulos/paralelo/definicion.md` › Parte 6). El documento del hito en curso lleva `## Ruta` como la de un frente; el
// avance solo toma de ella y frena en el portón. Un frente puede abrirse en cualquier hito, pero no se adelanta al
// proyecto: su diseño técnico espera el hito 5 y su construcción el 7. Sin disco.
import { leerGuia } from './guia'
import { leerHitos, leerPasosDeModulo } from './mapa'
import type { PasoRuta } from './ruta'

/** Desde este hito el proyecto está en operación: ya no hay hito en curso con ruta. */
export const OPERACION = 10
/** Antes de este hito no se escribe código de producto: un frente no construye. */
export const CONSTRUCCION = 7

export interface HitoEnCurso {
  numero: number
  nombre: string
  /** Como lo nombra la tabla (`04-ux.md`); null si la fila no lo dice. */
  documento: string | null
}

function sinAcentos(t: string): string {
  return t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}

/** El hito actual de `estado.md` (la línea de «Hito actual»), o null. */
export function hitoDelProyecto(estado: string): number | null {
  return leerGuia(estado)?.hito ?? null
}

/** Si el hito actual ya está hecho («6 — UI — hecho», o su fila de la tabla), y todavía no empezó el que sigue. */
export function hitoActualHecho(estado: string): boolean {
  const guia = leerGuia(estado)
  if (!guia || guia.hito === null) return false
  return (
    /^(?:hecho|completo)\b/i.test(guia.estadoHito ?? '') ||
    leerHitos(estado, true).some((h) => h.numero === guia.hito && h.estado === 'completo')
  )
}

/**
 * Los hitos en curso antes de operación, del 1 al 9 (el 0 es del usuario: la idea la cuenta él). Normalmente uno; el 5 y
 * el 6 pueden ir a la vez. Con el proyecto en operación (o más allá), ninguno.
 */
export function hitosEnCurso(estado: string, framework = true): HitoEnCurso[] {
  const actual = hitoDelProyecto(estado)
  if (actual !== null && actual >= OPERACION) return []
  const leidos = leerHitos(estado, framework)
  const r = leidos.filter((h) => h.estado === 'en-curso' && h.numero >= 1 && h.numero < OPERACION)
  // El hito de «Hito actual» cuenta aunque la tabla no lo diga en curso.
  const delActual = actual !== null && actual >= 1 ? leidos.find((h) => h.numero === actual) : undefined
  if (
    delActual &&
    !r.includes(delActual) &&
    delActual.estado !== 'completo' &&
    delActual.estado !== 'saltado'
  )
    r.push(delActual)
  return r
    .sort((a, b) => a.numero - b.numero)
    .map((h) => ({ numero: h.numero, nombre: h.nombre, documento: h.documento }))
}

/** El número de un paso del ciclo reducido («5. Diseño técnico» → 5), o null. */
function numeroDePaso(texto: string): number | null {
  const m = /^\s*(\d+)\s*[.)]/.exec(texto)
  return m?.[1] ? Number(m[1]) : null
}

/**
 * Si un frente se adelanta al proyecto (parte 6 › A): un paso de su `## Progreso` del 5 al 9 empezado o hecho con el
 * proyecto en un hito anterior a ese. Devuelve el paso («7. Construcción») o null. Con el proyecto en operación, nunca.
 */
export function pasoAdelantado(textoFrente: string, hito: number | null): string | null {
  if (hito === null || hito >= OPERACION) return null
  for (const p of leerPasosDeModulo(textoFrente, true)) {
    const n = numeroDePaso(p.texto)
    if (n === null || n < 5 || n > 9 || n <= hito) continue
    if (p.estado === 'en-curso' || p.estado === 'hecho' || p.estado === 'espera') return p.texto
  }
  return null
}

/** Un paso que es la construcción: empieza con «Construir…» o «La construcción…» (no un paso que la menciona de paso). */
export function nombraConstruccion(texto: string): boolean {
  return /^(?:la\s+)?constru(?:ir|irl[oa]s?|ccion)\b/.test(sinAcentos(texto))
}

/** Un paso `sola` de un frente que no se puede tomar todavía: construye y el proyecto no llegó al hito 7. */
export function construyeAntes(p: PasoRuta, hito: number | null): boolean {
  return hito !== null && hito < CONSTRUCCION && nombraConstruccion(p.texto)
}

/**
 * El hito que espera un paso `depende` («… depende; cuando el proyecto llegue al hito 5»), o null. «Los hitos 5 y 6»
 * espera el primero que nombra.
 */
export function hitoQueEspera(texto: string): number | null {
  const m = /\bhitos?\s+(\d+)\b/.exec(sinAcentos(texto))
  return m?.[1] ? Number(m[1]) : null
}

/** Si un paso es el visto bueno del portón: nombra el portón o el visto bueno. */
export function esVistoBueno(texto: string): boolean {
  const t = sinAcentos(texto)
  return /\bporton\b/.test(t) || /\bvisto bueno\b/.test(t)
}
