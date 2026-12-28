// Los filtros de la Bandeja de entrada (W-5, H-9): por frente, con su cuenta, y las preguntas en pausa aparte.
import type { PendienteVista } from '../../../compartido/puente'

/** La clave del filtro «Todos». */
export const TODOS = '*'

/** En pausa (OR-6): al final, plegada y sin contar. Una ya respondida se ve con las respondidas. */
export const enPausa = (p: PendienteVista) => p.enPausa && p.estado !== 'respondida' && !paraProbar(p)

/**
 * Aprobada provisionalmente y ya procesada (T-164, D-230): al final, plegada en «Para probar con el uso», sin contar
 * ni frenar. Una que se contestó de verdad se ve con las respondidas.
 */
export const paraProbar = (p: PendienteVista) => p.paraProbar && p.estado !== 'respondida'

/** Las que no van en los grupos de arriba ni cuentan. */
export const aparte = (p: PendienteVista) => enPausa(p) || paraProbar(p)

/** La clave del filtro del núcleo (las preguntas sin frente). */
export const NUCLEO = ''

/** Si una pregunta va con el filtro elegido. Vale para todos los grupos, también los plegados del final (R-243). */
export const delFiltro = (p: PendienteVista, elegido: string) =>
  elegido === TODOS || (p.frente ?? NUCLEO) === elegido

/**
 * Los filtros por frente (H-9): solo si hay preguntas de más de uno, con lo que queda por responder de cada uno
 * («Todos 3 · Núcleo 2 · Compartir 1»). Uno que solo tiene preguntas en pausa o para probar también se elige, sin
 * número: no espera nada (T-390). El núcleo va primero y los frentes, por nombre.
 */
export function filtrosPorFrente(
  ps: readonly PendienteVista[],
): { clave: string; nombre: string; n?: number }[] {
  const espera = (p: PendienteVista) => !aparte(p) && p.estado !== 'respondida'
  const cuentas = new Map<string, number>()
  for (const p of ps) {
    const clave = p.frente ?? NUCLEO
    cuentas.set(clave, (cuentas.get(clave) ?? 0) + (espera(p) ? 1 : 0))
  }
  if (cuentas.size < 2) return []
  const claves = [...cuentas.keys()].sort((a, b) =>
    a === NUCLEO ? -1 : b === NUCLEO ? 1 : a.localeCompare(b, 'es'),
  )
  const filtro = (clave: string, nombre: string, n: number) =>
    n > 0 ? { clave, nombre, n } : { clave, nombre }
  return [
    filtro(TODOS, 'Todos', ps.filter(espera).length),
    ...claves.map((c) => filtro(c, c === NUCLEO ? 'Núcleo' : c, cuentas.get(c) ?? 0)),
  ]
}

/** La señal del tipo de una pregunta, cada uno con su color (R-201): «decisión» → `tipo-decision`. */
export const claseDelTipo = (tipo: string): string =>
  `tipo-${tipo
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()}`
