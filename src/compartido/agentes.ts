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
            : [tiempo]
  return [...cabeza, pasos, tokens].filter(Boolean).join(' · ')
}

/** Suma pasos a un subagente, sin pasar de `MAX_PASOS_AGENTE` (los más viejos se cuentan aparte). */
export function sumarPasos(a: AgenteTrabajo, nuevos: readonly PasoAgente[]): AgenteTrabajo {
  if (nuevos.length === 0) return a
  const todos = [...a.pasos, ...nuevos]
  const sobran = Math.max(0, todos.length - MAX_PASOS_AGENTE)
  if (sobran === 0) return { ...a, pasos: todos }
  return { ...a, pasos: todos.slice(sobran), pasosOcultos: (a.pasosOcultos ?? 0) + sobran }
}
