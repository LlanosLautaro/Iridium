// Cómo se nombran y se eligen el modelo y el esfuerzo de una conversación (D-045, C-58): lo mismo en el selector de la
// PC (`AjustesIa.tsx`) y en el del celular (T-320). Sin interfaz ni Node.
import { type AjusteIa, type Esfuerzo, esDeCodex, type ModeloIa } from './puente'

export const NOMBRE_ESFUERZO: Record<Esfuerzo, string> = {
  low: 'Bajo',
  medium: 'Medio',
  high: 'Alto',
  xhigh: 'Muy alto',
  max: 'Máximo',
}

/**
 * El nombre del modelo que usa Claude Code si no se elige otro: el de la fila con el mismo modelo de verdad («Opus
 * 5.5»), o el comienzo de su descripción («Opus 5.5 · …»). null si no se sabe.
 */
export function cualEsElPredeterminado(m: ModeloIa, modelos: readonly ModeloIa[]): string | null {
  const igual = modelos.find(
    (x) => x.id !== 'default' && m.modeloReal !== null && x.modeloReal === m.modeloReal,
  )
  if (igual) return igual.nombre
  const cual = m.descripcion.split(' · ')[0]
  return cual && cual !== m.descripcion ? cual : null
}

/** El de Claude Code se llama «Default (recommended)»: en la lista, «Predeterminado (Opus 5.5)». */
export function nombreModelo(m: ModeloIa, modelos: readonly ModeloIa[]): string {
  if (m.id !== 'default') return m.nombre
  const cual = cualEsElPredeterminado(m, modelos)
  return cual ? `Predeterminado (${cual})` : 'Predeterminado'
}

export function descripcionModelo(m: ModeloIa): string {
  if (m.id !== 'default') return m.descripcion
  return 'El que usa Claude Code si no eliges otro'
}

/** «Plan free · usaste el 3 %»: lo que se sabe de la cuenta de Codex, en la cabecera de sus modelos. */
export function detalleCodex(plan: string | null, usado: number | null): string {
  const partes = [plan ? `Plan ${plan}` : null, usado === null ? null : `usaste el ${Math.round(usado)} %`]
  return partes.filter(Boolean).join(' · ') || 'Con tu cuenta de ChatGPT'
}

/** Con qué trabaja una conversación, para mostrarlo: la fila elegida, su esfuerzo y cómo se nombran los dos. */
export interface ElegidoIa {
  modelo: ModeloIa
  /** El elegido; null, el de siempre de ese modelo. */
  esfuerzo: Esfuerzo | null
  /** El que se usa de verdad (Q-77); null si no se sabe. */
  esfuerzoQueSeUsa: Esfuerzo | null
  /** «Opus 5.5», no «Predeterminado». */
  nombre: string
}

/**
 * El modelo y el esfuerzo con que va una conversación (`null`, una nueva). Sin elegir, el de Claude Code: la fila
 * `default`. Una conversación sigue con la IA con la que empezó (D-241): si lo elegido es de la otra, se ve la que
 * trabaja. null sin modelos.
 */
export function elegidoDe(
  modelos: readonly ModeloIa[],
  ajuste: AjusteIa,
  conversacion: string | null,
): ElegidoIa | null {
  let modelo = modelos.find((m) => m.id === (ajuste.modelo ?? 'default')) ?? modelos[0]
  const conCodex = esDeCodex(conversacion)
  if (conversacion !== null && modelo && esDeCodex(modelo.id) !== conCodex) {
    const deClaude = modelos.filter((m) => m.motor !== 'codex')
    modelo = conCodex
      ? modelos.find((m) => m.motor === 'codex')
      : (deClaude.find((m) => m.id === 'default') ?? deClaude[0])
  }
  if (!modelo) return null
  const esfuerzo = ajuste.esfuerzo && modelo.esfuerzos.includes(ajuste.esfuerzo) ? ajuste.esfuerzo : null
  return {
    modelo,
    esfuerzo,
    esfuerzoQueSeUsa: esfuerzo ?? modelo.esfuerzoPredeterminado,
    nombre:
      modelo.id === 'default' ? (cualEsElPredeterminado(modelo, modelos) ?? 'Predeterminado') : modelo.nombre,
  }
}

/**
 * El ajuste al elegir el modelo `m` viniendo de `antes`. Un esfuerzo que el modelo nuevo no tiene vuelve al de Claude
 * Code; al pasar a Codex, el más bajo (D-242).
 */
export function ajusteAlElegir(m: ModeloIa, antes: ElegidoIa): AjusteIa {
  const queda = antes.esfuerzo && m.esfuerzos.includes(antes.esfuerzo) ? antes.esfuerzo : null
  const pasaACodex = esDeCodex(m.id) && !esDeCodex(antes.modelo.id)
  return {
    modelo: m.id === 'default' ? null : m.id,
    esfuerzo: pasaACodex && m.esfuerzos.includes('low') ? 'low' : queda,
  }
}
