// Los turnos de una conversación: qué entradas van juntas. Aparte del componente: lo usan también las pruebas.
import type { AgenteTrabajo, DichoEvaluador } from '../../../compartido/agentes'
import type { Entrada } from '../../../compartido/puente'

export type EntradaIa = Exclude<Entrada, { tipo: 'usuario' | 'desperto' }>

export type ConEvaluador = Extract<Entrada, { tipo: 'herramienta' }> & {
  agente: AgenteTrabajo & { evaluador: DichoEvaluador }
}

export const esEvaluador = (e: Entrada): e is ConEvaluador =>
  e.tipo === 'herramienta' && !!e.agente?.evaluador

export type Turno =
  | { quien: 'usuario'; clave: string; entrada: Extract<Entrada, { tipo: 'usuario' }> }
  | { quien: 'ia'; clave: string; entradas: EntradaIa[] }
  /** El evaluador aparte (D-358): habla con su propia burbuja, entre lo que la IA dice antes y después. */
  | { quien: 'evaluador'; clave: string; entrada: ConEvaluador }
  /** Iridium le escribió a la IA (D-416, T-360): una línea suya, que no parece ni un mensaje tuyo ni de la IA. */
  | { quien: 'iridium'; clave: string; entrada: Extract<Entrada, { tipo: 'desperto' }> }

/**
 * El aviso de que falta la sesión (de Claude o de Codex) vale solo mientras es lo último que pasó (R-223): con otro más nuevo, o si
 * ya se mandó algo después, no se muestra. Así no se acumulan.
 */
function sinAvisosViejos(entradas: readonly Entrada[]): Entrada[] {
  const deSesion = (e: Entrada) => e.tipo === 'sin-sesion' || (e.tipo === 'aviso' && e.sesion === true)
  const ultimo = entradas.findLastIndex((e) => e.tipo === 'usuario' || deSesion(e))
  return entradas.filter((e, i) => !deSesion(e) || i === ultimo)
}

/**
 * Junta las entradas en turnos: lo que escribió el usuario y, después, todo lo que hizo la IA. La entrada del control
 * cierra el turno de la IA: lo que corrige después es otro turno (W-12).
 */
export function enTurnos(entradas: readonly Entrada[]): Turno[] {
  const turnos: Turno[] = []
  let cortar = false
  for (const e of sinAvisosViejos(entradas)) {
    if (e.tipo === 'usuario') {
      turnos.push({ quien: 'usuario', clave: e.id, entrada: e })
      continue
    }
    if (e.tipo === 'desperto') {
      turnos.push({ quien: 'iridium', clave: e.id, entrada: e })
      continue
    }
    if (esEvaluador(e)) {
      turnos.push({ quien: 'evaluador', clave: e.id, entrada: e })
      cortar = true
      continue
    }
    const ultimo = turnos.at(-1)
    if (ultimo?.quien === 'ia' && !cortar) ultimo.entradas.push(e)
    else turnos.push({ quien: 'ia', clave: e.id, entradas: [e] })
    cortar = e.tipo === 'control' || e.tipo === 'llego'
  }
  return turnos
}

/** Las entradas de un turno. */
const entradasDe = (t: Turno): readonly Entrada[] => (t.quien === 'ia' ? t.entradas : [t.entrada])

/**
 * Los turnos de ahora, con el objeto de antes en los que tienen las mismas entradas (T-417): cada mensaje arma la lista
 * entera de nuevo y, sin esto, volvía a dibujar toda la conversación.
 */
export function conservarTurnos(antes: readonly Turno[], ahora: readonly Turno[]): Turno[] {
  const deAntes = new Map(antes.map((t) => [t.clave, t]))
  return ahora.map((t) => {
    const viejo = deAntes.get(t.clave)
    if (viejo?.quien !== t.quien) return t
    const a = entradasDe(viejo)
    const b = entradasDe(t)
    return a.length === b.length && a.every((e, i) => e === b[i]) ? viejo : t
  })
}
