// Los subagentes en la conversación (T-156): cuando la IA le pasa una tarea a otro agente, qué hace y qué gastó.

/** Un paso del subagente, en palabras de la app: «Leyó» `docs/estado.md`. */
export interface PasoAgente {
  accion: string
  objeto: string | null
  /**
   * Lo que dijo entre sus herramientas, en lugar de una herramienta (T-281): solo el evaluador, que habla en la
   * conversación como la IA. En el motor, en Markdown; en una entrada de la conversación, ya en HTML seguro.
   */
  dice?: string
  /** Lo que dijo es la respuesta con que cerró una vuelta anterior: la IA lo volvió a llamar y siguió (T-405). */
  respuesta?: true
}

/**
 * Un subagente que la IA lanzó (la herramienta `Agent` de Claude Code). `id`: el de esa llamada, que une lo que llega
 * después. `estado` null: no se sabe (una conversación vieja sin el resultado guardado). `usos`, `tokens` y
 * `duracionMs` los da Claude Code; null mientras no los dijo.
 */
export interface AgenteTrabajo {
  id: string
  /** El tipo que pidió la IA (`Explore`, `general-purpose`…); null si no dijo. */
  tipo: string | null
  estado: 'trabajando' | 'listo' | 'fallo' | 'detenido' | null
  /** Lo que hizo, en orden; hasta `MAX_PASOS_AGENTE` (los de antes se descartan y cuentan en `pasosOcultos`). */
  pasos: PasoAgente[]
  pasosOcultos?: number
  usos: number | null
  tokens: number | null
  duracionMs: number | null
  /** Si es el evaluador aparte (D-358): va en la conversación con su propia burbuja. */
  evaluador?: DichoEvaluador
  /** Trabajó de fondo y su final no quedó guardado (T-405): no se sabe si terminó. */
  sinFinal?: true
}

/**
 * Lo que dijo el evaluador aparte (D-358): lo primero que escribió (qué va a hacer) y su respuesta final. En el motor,
 * en Markdown; en una entrada de la conversación, ya en HTML seguro. null mientras no lo dijo.
 */
export interface DichoEvaluador {
  /** De qué IA es: «Evaluador de Claude». */
  de: 'Claude' | 'Codex'
  dice: string | null
  respuesta: string | null
}

/**
 * Si el pedido de un subagente es el del evaluador (D-358): el pedido fijo de `referencias/evaluador.md` empieza con
 * «Sos el evaluador» (o «Eres el evaluador»), que es su marca.
 */
export function esPedidoDeEvaluador(pedido: unknown): boolean {
  return typeof pedido === 'string' && /^\s*(?:>\s*)?(?:sos|eres)\s+el\s+evaluador\b/i.test(pedido)
}

/** El nombre del evaluador arriba de su burbuja. */
export const nombreDelEvaluador = (d: Pick<DichoEvaluador, 'de'>) => `Evaluador de ${d.de}`

/** Cuánto tardó y gastó, para arriba de su burbuja: «3 min · 41 mil tokens»; vacío si no se sabe. */
export function cuantoDeAgente(a: AgenteTrabajo): string {
  return [
    a.duracionMs === null ? null : duracionCorta(a.duracionMs),
    a.tokens === null || a.tokens === 0 ? null : tokensCortos(a.tokens),
  ]
    .filter(Boolean)
    .join(' · ')
}

/** Cuántos pasos de un subagente se guardan para mostrar: uno que trabaja horas no agranda sin fin la conversación. */
export const MAX_PASOS_AGENTE = 200

/** Los tipos de agente que trae Claude Code, en palabras; los propios (de un complemento) van como se llaman. */
const TIPOS: Record<string, string> = {
  'general-purpose': 'General',
  claude: 'General',
  Explore: 'Explorar',
  Plan: 'Planear',
  'web-fetch': 'Leer la web',
  'statusline-setup': 'Configurar la barra',
}

/** El nombre del tipo para mostrar: «Explorar»; un complemento («plugin:agente») va sin el complemento. */
export function nombreDeAgente(tipo: string | null): string | null {
  if (!tipo) return null
  return TIPOS[tipo] ?? tipo.replace(/^[^:]+:/, '')
}

/** Una duración corta: «8 s», «2 min», «1 h 5 min». */
export function duracionCorta(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000))
  if (s < 60) return `${s} s`
  const min = Math.round(s / 60)
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  const resto = min % 60
  return resto ? `${h} h ${resto} min` : `${h} h`
}

/** Los tokens que gastó, redondeados: «850 tokens», «108 mil tokens», «1,2 millones de tokens». */
export function tokensCortos(n: number): string {
  if (n < 1000) return `${n} ${n === 1 ? 'token' : 'tokens'}`
  if (n < 1_000_000) return `${Math.round(n / 1000)} mil tokens`
  const m = Math.round(n / 100_000) / 10
  return `${String(m).replace('.', ',')} ${m === 1 ? 'millón' : 'millones'} de tokens`
}

/** Cuántos pasos dio: lo que dice Claude Code o, si no lo dijo, los que vio Iridium. */
export function pasosDeAgente(a: AgenteTrabajo): number {
  return a.usos ?? a.pasos.filter((p) => p.dice === undefined).length + (a.pasosOcultos ?? 0)
}

/**
 * La línea de un subagente debajo de su tarea: «Trabajando · 6 pasos · 40 s», «Terminó en 2 min · 16 pasos · 108 mil
 * tokens», «Falló a los 30 s · 3 pasos», «Se detuvo · 3 pasos». Vacía si no se sabe nada.
 */
export function lineaDeAgente(a: AgenteTrabajo): string {
  const n = pasosDeAgente(a)
  const pasos = n > 0 ? `${n} ${n === 1 ? 'paso' : 'pasos'}` : null
  const tiempo = a.duracionMs === null ? null : duracionCorta(a.duracionMs)
  const tokens = a.tokens === null || a.tokens === 0 ? null : tokensCortos(a.tokens)
  const cabeza =
    a.estado === 'trabajando'
      ? ['Trabajando', tiempo]
      : a.estado === 'listo'
        ? [tiempo ? `Terminó en ${tiempo}` : 'Terminó']
        : a.estado === 'fallo'
          ? [tiempo ? `Falló a los ${tiempo}` : 'Falló']
          : a.estado === 'detenido'
            ? ['Se detuvo', tiempo]
            : [a.sinFinal ? 'No se sabe si terminó' : tiempo]
  return [...cabeza, pasos, tokens].filter(Boolean).join(' · ')
}

/** Suma pasos a un subagente, sin pasar de `MAX_PASOS_AGENTE` (los más viejos se cuentan aparte). */
export function sumarPasos(a: AgenteTrabajo, nuevos: readonly PasoAgente[]): AgenteTrabajo {
  if (nuevos.length === 0) return a
  const todos = [...a.pasos, ...nuevos]
  const sobran = Math.max(0, todos.length - MAX_PASOS_AGENTE)
  if (sobran === 0) return { ...a, pasos: todos }
  // La respuesta de una vuelta anterior no se descarta con los pasos viejos (T-405).
  const quedan = todos.slice(0, sobran).filter((p) => p.respuesta)
  return {
    ...a,
    pasos: [...quedan, ...todos.slice(sobran)],
    pasosOcultos: (a.pasosOcultos ?? 0) + sobran - quedan.length,
  }
}

/** Lo que gastó un subagente hasta un momento: lo dice Claude Code. */
export type GastoAgente = Pick<AgenteTrabajo, 'usos' | 'tokens' | 'duracionMs'>

/**
 * El gasto de un subagente que la IA volvió a llamar (T-405): `antes`, lo que llevaba al terminar la vuelta anterior
 * (`cuando`), más lo que dice Claude Code ahora. A veces lo dice desde el principio y a veces solo de esta vuelta: una
 * vuelta no puede durar más de lo que pasó desde la anterior, y así se distinguen. Los tokens no se suman: son los que
 * ocupa su conversación, que ya trae lo de antes.
 */
export function gastoConVueltas(
  antes: (GastoAgente & { cuando: number | null }) | null,
  ahora: GastoAgente,
  cuando: number | null,
): GastoAgente {
  if (!antes) return ahora
  const suma = (x: number | null, y: number | null) => (x === null ? y : y === null ? x : x + y)
  const previo = antes.duracionMs ?? 0
  const deTodo =
    antes.cuando !== null && cuando !== null
      ? (ahora.duracionMs ?? 0) > cuando - antes.cuando + previo / 2
      : (ahora.duracionMs ?? 0) >= previo && (ahora.usos ?? 0) >= (antes.usos ?? 0)
  const tokens = Math.max(antes.tokens ?? 0, ahora.tokens ?? 0)
  return {
    usos: deTodo ? ahora.usos : suma(antes.usos, ahora.usos),
    duracionMs: deTodo ? ahora.duracionMs : suma(antes.duracionMs, ahora.duracionMs),
    tokens: antes.tokens === null && ahora.tokens === null ? null : tokens,
  }
}

/** Hasta dónde llega lo que hizo sin lo último que dijo, que es su respuesta y va aparte. */
export function sinLoUltimoQueDijo(pasos: readonly PasoAgente[]): PasoAgente[] {
  return pasos.slice(0, pasos.findLastIndex((p) => p.dice === undefined || p.respuesta) + 1)
}

/** La IA lo volvió a llamar (T-405): la respuesta del evaluador queda en su lugar entre los pasos y sigue debajo. */
export function cerrarVuelta(a: AgenteTrabajo): AgenteTrabajo {
  const respuesta = a.evaluador?.respuesta
  if (!a.evaluador || !respuesta) return a
  const cierre: PasoAgente = { accion: '', objeto: null, dice: respuesta, respuesta: true }
  return sumarPasos(
    { ...a, pasos: sinLoUltimoQueDijo(a.pasos), evaluador: { ...a.evaluador, respuesta: null } },
    [cierre],
  )
}
