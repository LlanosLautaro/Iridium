// Los tamaños contra lo gastado (frente Frentes, T-122): con lo que anotó el avance solo en `arranques.json` (el uso
// del período al empezar y al terminar cada paso), cuánto gasta de verdad un paso chico, uno mediano y uno grande, y si
// eso coincide con lo que dice el framework (› La ruta de un frente: chico, menos de un cuarto del período; mediano,
// hasta la mitad; grande, más). Y lo que el avance solo pide libre para empezar cada tamaño, que sale de lo medido
// (D-299). Lo medido se guarda por plan de Claude (T-213): al cambiar de plan, usa lo de ese plan sin olvidar el otro.
// Lo de Codex se mide aparte (T-227): en su ventana, con su plan («codex:plus»), sin mezclarse con lo de Claude.
// Sin disco ni reloj.
import type { GastoDeUnTamano, GastoTamanos, TamanoPaso } from '../../compartido/puente'
import type { MedidaTamano, RenglonArranque } from '../infra/arranques'
import { RESERVA_SIN_MEDIDAS, type Reservas } from './avance'

/** Lo que el framework dice de cada tamaño, en % del período de 5 horas. */
export const ESPERADO: Record<TamanoPaso, { desde: number; hasta: number }> = {
  chico: { desde: 0, hasta: 25 },
  mediano: { desde: 25, hasta: 50 },
  grande: { desde: 50, hasta: 100 },
}

/**
 * Cuántas veces cabe el período de 5 horas de Pro en el del plan (T-286): los tamaños hablan de cuánto trabajo es un
 * paso, con el período de Pro como medida; con Max 5x el período es unas 5 veces más grande y un paso mediano gasta la
 * quinta parte. Max sin decir cuál, como Max 5x; Codex y lo que no se conoce, como Pro.
 */
export function escalaDelPlan(plan: string | null | undefined): number {
  if (plan === 'max-20x') return 20
  if (plan === 'max-5x' || plan === 'max') return 5
  return 1
}

/** Lo esperado de cada tamaño con ese plan (T-286), en % de su período. */
export function esperadoDelPlan(
  plan: string | null | undefined,
): Record<TamanoPaso, { desde: number; hasta: number }> {
  const e = escalaDelPlan(plan)
  const r = (n: number) => Math.round((n / e) * 10) / 10
  return {
    chico: { desde: 0, hasta: r(ESPERADO.chico.hasta) },
    mediano: { desde: r(ESPERADO.mediano.desde), hasta: r(ESPERADO.mediano.hasta) },
    grande: { desde: r(ESPERADO.grande.desde), hasta: 100 },
  }
}

/** Con menos pasos limpios de un tamaño no se opina ni se usa lo medido: uno raro haría de regla (D-328: desde 2). */
export const MINIMO_PASOS = 2

/** Un paso sin `termino` (se cerró Iridium a mitad, o es de antes) se supone en marcha hasta una hora después. */
const SIN_FIN_MS = 3_600_000

const ORDEN: readonly TamanoPaso[] = ['chico', 'mediano', 'grande']

/** Cuántos pasos medidos de cada tamaño se recuerdan por plan (T-213): los más nuevos, sin importar cuándo. */
export const MEDIDAS_POR_TAMANO = 10

/**
 * El plan de Claude, de lo que dice Claude Code de la cuenta (`subscriptionType`: «pro», «max», a veces «Claude Max»):
 * en minúsculas y sin «Claude». Null si no lo dice. Max de 100 y de 200 USD se llaman igual: cuentan como uno.
 * Ojo (D-366): Claude Code lo guarda al iniciar sesión y no lo cambia si después cambia el plan; manda el de la cuenta
 * (`planDeLaCuenta`) cuando se puede leer.
 */
export function planDeClaude(suscripcion: string | null | undefined): string | null {
  const p = (suscripcion ?? '')
    .trim()
    .replace(/^claude/i, '')
    .trim()
    .toLowerCase()
  return p === '' ? null : p
}

/**
 * El plan de Claude según la cuenta misma (D-366), de lo que contesta su perfil (`organization_type`, `rate_limit_tier`):
 * «pro», «max-5x» (100 USD) o «max-20x» (200 USD); «max» si es Max sin decir cuál. Null si no se entiende. A diferencia
 * de lo que guarda Claude Code, está al día aunque el plan haya cambiado después de iniciar sesión.
 */
export function planDeLaCuenta(
  perfil: { tipo?: string | null; nivel?: string | null } | null | undefined,
): string | null {
  const nivel = (perfil?.nivel ?? '').toLowerCase()
  const tipo = (perfil?.tipo ?? '').toLowerCase()
  if (/max_?20x/.test(nivel)) return 'max-20x'
  if (/max_?5x/.test(nivel)) return 'max-5x'
  if (tipo.includes('max') || nivel.includes('max')) return 'max'
  if (tipo.includes('pro')) return 'pro'
  return null
}

/**
 * Lo anotado con el plan viejo que guardaba Claude Code, pasado al de la cuenta (D-366), una sola vez: la primera vez
 * que se conoce el plan de la cuenta (`yaCorregido` falso) y solo si Claude Code dice otro (el suyo quedó viejo, y lo
 * anotado con él desde que se empezó a anotar es del plan de la cuenta). Devuelve las listas cambiadas o null si no
 * hay nada que cambiar.
 */
export function corregirPlanes<M extends { plan?: string | undefined }, D extends { plan: string }>(
  datos: { momentos: readonly M[]; medidas: readonly D[]; yaCorregido: boolean },
  deLaCuenta: string,
  deClaudeCode: string | null,
): { momentos: M[]; medidas: D[] } | null {
  if (datos.yaCorregido || !deClaudeCode || deClaudeCode === deLaCuenta) return null
  const hay =
    datos.momentos.some((m) => m.plan === deClaudeCode) || datos.medidas.some((m) => m.plan === deClaudeCode)
  if (!hay) return null
  return {
    momentos: datos.momentos.map((m) => (m.plan === deClaudeCode ? { ...m, plan: deLaCuenta } : m)),
    medidas: datos.medidas.map((m) => (m.plan === deClaudeCode ? { ...m, plan: deLaCuenta } : m)),
  }
}

/** Con qué IA trabajó un paso:los de Codex lo anotan (`ia: "codex"`); sin la marca, Claude. */
export type IaMedida = 'claude' | 'codex'

/** Lo que antecede al plan de Codex en lo anotado (T-227): así un plan de Codex nunca se toma por uno de Claude. */
export const PREFIJO_CODEX = 'codex:'

/**
 * El plan de Codex, de lo que dice su cuenta (`planType`: «free», «plus», «pro»…), con su prefijo: «codex:plus». Null si
 * no lo dice.
 */
export function planDeCodex(planType: string | null | undefined): string | null {
  const p = (planType ?? '').trim().toLowerCase()
  return p === '' ? null : `${PREFIJO_CODEX}${p}`
}

/** De qué IA es un plan anotado. */
export const iaDelPlan = (plan: string): IaMedida => (plan.startsWith(PREFIJO_CODEX) ? 'codex' : 'claude')

/** Cómo se muestra un plan: «Pro», «Max 5x»; el de Codex, sin el prefijo («Plus»). */
export function nombreDelPlan(plan: string): string {
  const p = plan.startsWith(PREFIJO_CODEX) ? plan.slice(PREFIJO_CODEX.length) : plan
  return p
    .split('-')
    .map((x) => x.charAt(0).toUpperCase() + x.slice(1))
    .join(' ')
}

const iaDe = (r: { ia?: 'codex' | undefined }): IaMedida => r.ia ?? 'claude'

/** Lo menos y lo más que pide libre un tamaño medido (D-299): con más de 90, un paso no empezaría nunca. */
export const RESERVA_MINIMA = 10
export const RESERVA_MAXIMA = 90

type Medido = Omit<GastoDeUnTamano, 'reserva' | 'medida'>

/**
 * Lo que pide libre cada tamaño (D-299): el doble de lo que más gastó un paso de ese tamaño, entre `RESERVA_MINIMA` y
 * `RESERVA_MAXIMA`; con menos de `MINIMO_PASOS` medidos, el número sin medidas. Un tamaño medido nunca pide menos que
 * uno más chico también medido: un mediano que pidiera menos que un chico no tendría sentido.
 */
function lasReservas(
  medidos: readonly Medido[],
): Record<TamanoPaso, Pick<GastoDeUnTamano, 'reserva' | 'medida'>> {
  const r: Record<TamanoPaso, Pick<GastoDeUnTamano, 'reserva' | 'medida'>> = {
    chico: { reserva: RESERVA_SIN_MEDIDAS.chico, medida: false },
    mediano: { reserva: RESERVA_SIN_MEDIDAS.mediano, medida: false },
    grande: { reserva: RESERVA_SIN_MEDIDAS.grande, medida: false },
  }
  let piso = RESERVA_MINIMA
  for (const p of medidos) {
    if (p.maximo === null || p.pasos < MINIMO_PASOS) continue
    piso = Math.min(RESERVA_MAXIMA, Math.max(piso, Math.ceil(p.maximo * 2)))
    r[p.tamano] = { reserva: piso, medida: true }
  }
  return r
}

/** Lo que pide libre cada tamaño para el motor (D-299), de lo que dice `gastoDeLosTamanos`. */
export function reservasDe(g: GastoTamanos): Reservas {
  const r: Reservas = { ...RESERVA_SIN_MEDIDAS }
  for (const p of g.porTamano) r[p.tamano] = p.reserva
  return r
}

/** Un paso del avance que arrancó: lo que gasta del período de su IA. */
const esDelAvance = (o: RenglonArranque) => o.momento === 'avance' && o.resultado === 'arranco'

/** Hasta cuándo trabajó un paso: sin `termino`, una hora después de empezar. */
const finDe = (o: RenglonArranque) => o.termino ?? o.cuando + SIN_FIN_MS

/**
 * Los pasos del avance de la misma IA que trabajaron a la vez que `r`, con él y con los que se pisan con esos (una
 * cadena: A con B y B con C es un solo grupo), en el orden en que empezaron.
 */
function grupoDe(r: RenglonArranque, todos: readonly RenglonArranque[]): RenglonArranque[] {
  const ia = iaDe(r)
  const candidatos = todos.filter((o) => esDelAvance(o) && iaDe(o) === ia)
  const grupo = new Set<RenglonArranque>([r])
  let desde = r.cuando
  let hasta = finDe(r)
  for (let cambio = true; cambio; ) {
    cambio = false
    for (const o of candidatos) {
      if (grupo.has(o) || !(o.cuando < hasta && finDe(o) > desde)) continue
      grupo.add(o)
      desde = Math.min(desde, o.cuando)
      hasta = Math.max(hasta, finDe(o))
      cambio = true
    }
  }
  return [...grupo].sort((a, b) => a.cuando - b.cuando)
}

/** Si lo que se anotó de un paso sirve para medir lo que gastó, sea solo o a la vez que otros. */
function sirve(r: RenglonArranque): boolean {
  if (r.agotado || r.termino === undefined || !r.uso?.antes || !r.uso.despues) return false
  // Con el usuario al empezar o al terminar, parte de lo gastado puede ser suyo.
  if (r.ausente === false || r.ausenteAlTerminar === false) return false
  // Bajó: el período se reinició en el medio y lo gastado no se sabe.
  return r.uso.despues.periodo >= r.uso.antes.periodo
}

/**
 * Lo que gastó un paso del avance solo, o null si no sirve para medir (ver `gastoDeLosTamanos`). Los que trabajaron a
 * la vez con la misma IA gastan del mismo período (T-227: uno de Codex no gasta del de Claude, ni al revés): se
 * reparten lo que subió el período de que empezó el primero a que terminó el último, según cuánto duró cada uno
 * (D-328). Si uno del grupo no sirve (sigue trabajando, estaba el usuario, se agotó), no se mide ninguno.
 */
export function gastoLimpio(r: RenglonArranque, todos: readonly RenglonArranque[]): number | null {
  if (!esDelAvance(r) || !r.paso || !sirve(r)) return null
  const grupo = grupoDe(r, todos)
  if (grupo.length === 1) return (r.uso?.despues?.periodo ?? 0) - (r.uso?.antes?.periodo ?? 0)
  if (!grupo.every(sirve)) return null
  // Lo leído en cada punto, en orden: si en algún momento baja, el período se reinició en el medio.
  const lecturas = grupo
    .flatMap((o) => [
      { t: o.cuando, n: o.uso?.antes?.periodo ?? 0 },
      { t: o.termino ?? o.cuando, n: o.uso?.despues?.periodo ?? 0 },
    ])
    .sort((a, b) => a.t - b.t)
  if (lecturas.some((l, i) => i > 0 && l.n < (lecturas[i - 1]?.n ?? 0))) return null
  const total = (lecturas.at(-1)?.n ?? 0) - (lecturas[0]?.n ?? 0)
  const dura = (o: RenglonArranque) => Math.max(0, (o.termino ?? o.cuando) - o.cuando)
  const suma = grupo.reduce((s, o) => s + dura(o), 0)
  const parte = suma > 0 ? dura(r) / suma : 1 / grupo.length
  return Math.round(total * parte * 10) / 10
}

function mediana(xs: readonly number[]): number {
  const o = [...xs].sort((a, b) => a - b)
  const m = Math.floor(o.length / 2)
  return o.length % 2 === 1 ? (o[m] ?? 0) : Math.round((((o[m - 1] ?? 0) + (o[m] ?? 0)) / 2) * 10) / 10
}

const PLURAL: Record<TamanoPaso, string> = { chico: 'chicos', mediano: 'medianos', grande: 'grandes' }

function rango(t: TamanoPaso, esperado: typeof ESPERADO): string {
  const e = esperado[t]
  return t === 'chico'
    ? `menos de ${e.hasta} %`
    : t === 'grande'
      ? `más de ${e.desde} %`
      : `de ${e.desde} a ${e.hasta} %`
}

/** Como qué tamaño gasta un paso que gastó `n` % del período. */
function comoTamano(n: number, esperado: typeof ESPERADO): TamanoPaso {
  return n < esperado.chico.hasta ? 'chico' : n <= esperado.mediano.hasta ? 'mediano' : 'grande'
}

/**
 * Lo que se recuerda de lo medido (T-213): `medidas` con los pasos limpios de `momentos` que tienen plan, sin repetir,
 * y solo los `MEDIDAS_POR_TAMANO` más nuevos de cada plan y tamaño. Los pasos de antes de T-213 no dicen su plan: no se
 * recuerdan. Devuelve las mismas `medidas` si no cambió nada.
 */
export function recordarMedidas(
  medidas: readonly MedidaTamano[],
  momentos: readonly RenglonArranque[],
): readonly MedidaTamano[] {
  const ya = new Set(medidas.map((m) => `${m.plan}|${m.cuando}`))
  const nuevas: MedidaTamano[] = []
  for (const r of momentos) {
    if (!r.plan || !r.paso || ya.has(`${r.plan}|${r.cuando}`)) continue
    const gasto = gastoLimpio(r, momentos)
    if (gasto === null) continue
    nuevas.push({ plan: r.plan, tamano: r.paso.tamano, cuando: r.cuando, gasto })
  }
  if (nuevas.length === 0) return medidas
  const todas = [...medidas, ...nuevas].sort((a, b) => a.cuando - b.cuando)
  const cuenta = new Map<string, number>()
  const quedan: MedidaTamano[] = []
  for (let i = todas.length - 1; i >= 0; i--) {
    const m = todas[i] as MedidaTamano
    const k = `${m.plan}|${m.tamano}`
    const c = cuenta.get(k) ?? 0
    if (c >= MEDIDAS_POR_TAMANO) continue
    cuenta.set(k, c + 1)
    quedan.unshift(m)
  }
  return quedan
}

/** Con qué plan medir (T-213), lo que se recuerda de cada plan y de qué IA (T-227; sin esto, Claude). */
export interface PlanDeLaMedida {
  plan: string | null
  medidas: readonly MedidaTamano[]
  ia?: IaMedida
}

/**
 * El plan para medir: el que dice la cuenta y, si todavía no lo dijo, el del último paso anotado con un plan de esa IA
 * (`ia`; sin esto, Claude).
 */
export function planParaMedir(
  plan: string | null,
  momentos: readonly RenglonArranque[],
  medidas: readonly MedidaTamano[],
  ia: IaMedida = 'claude',
): string | null {
  if (plan) return plan
  let ultimo: { cuando: number; plan: string } | null = null
  for (const m of [...momentos, ...medidas])
    if (m.plan && iaDelPlan(m.plan) === ia && (ultimo === null || m.cuando > ultimo.cuando))
      ultimo = { cuando: m.cuando, plan: m.plan }
  return ultimo?.plan ?? null
}

/**
 * Lo que gastó cada tamaño, con los pasos del avance solo que sirven para medir: terminados, con el uso de antes y de
 * después, sin el usuario y sin que el período se reinicie en el medio; los que trabajaron a la vez con la misma IA, con
 * su parte de lo gastado (D-328).
 * Solo los de una IA: la de `porPlan.ia` (T-227), y sin ella, Claude. `aviso` es la frase para mostrar si algún tamaño, con al menos `MINIMO_PASOS`, gasta fuera de lo esperado;
 * `excedidos`, los pasos que gastaron más de lo que permite su tamaño (un mediano que se come el período entero).
 *
 * Con `porPlan` (T-213), solo lo de ese plan: los pasos de `momentos` anotados con él y lo recordado en `medidas`, los
 * `MEDIDAS_POR_TAMANO` más nuevos de cada tamaño, sin importar cuándo. Con el plan desconocido (null), los pasos que no
 * dicen plan, como antes. Sin `porPlan`, todos los de `momentos`.
 */
export function gastoDeLosTamanos(
  momentos: readonly RenglonArranque[],
  porPlan?: PlanDeLaMedida,
): GastoTamanos {
  const lista: { tamano: TamanoPaso; cuando: number; gasto: number }[] = []
  const excedidos: GastoTamanos['excedidos'] = []
  const vistos = new Set<number>()
  const ia = porPlan?.ia ?? 'claude'
  // Lo esperado de cada tamaño, en el período del plan (T-286): con Max, un período más grande.
  const esperado = esperadoDelPlan(porPlan?.plan)
  for (const r of momentos) {
    if (iaDe(r) !== ia) continue
    if (porPlan && (r.plan ?? null) !== porPlan.plan) continue
    const g = gastoLimpio(r, momentos)
    if (g === null || !r.paso) continue
    lista.push({ tamano: r.paso.tamano, cuando: r.cuando, gasto: g })
    vistos.add(r.cuando)
    if (r.paso.tamano !== 'grande' && g > esperado[r.paso.tamano].hasta)
      excedidos.push({ cuando: r.cuando, texto: r.paso.texto, tamano: r.paso.tamano, gasto: g })
  }
  if (porPlan?.plan)
    for (const m of porPlan.medidas) if (m.plan === porPlan.plan && !vistos.has(m.cuando)) lista.push(m)
  const gastos: Record<TamanoPaso, number[]> = { chico: [], mediano: [], grande: [] }
  let desde: number | null = null
  for (const t of ORDEN) {
    const deEse = lista.filter((x) => x.tamano === t).sort((a, b) => b.cuando - a.cuando)
    const usados = porPlan ? deEse.slice(0, MEDIDAS_POR_TAMANO) : deEse
    gastos[t] = usados.map((x) => x.gasto)
    for (const x of usados) desde = desde === null ? x.cuando : Math.min(desde, x.cuando)
  }
  const medidos = ORDEN.map((t): Medido => {
    const xs = gastos[t]
    if (xs.length === 0) return { tamano: t, pasos: 0, mediana: null, maximo: null, veredicto: 'pocos' }
    const m = mediana(xs)
    const e = esperado[t]
    const veredicto: GastoDeUnTamano['veredicto'] =
      xs.length < MINIMO_PASOS ? 'pocos' : m < e.desde ? 'menos' : m > e.hasta ? 'mas' : 'acorde'
    return { tamano: t, pasos: xs.length, mediana: m, maximo: Math.max(...xs), veredicto }
  })
  const reservas = lasReservas(medidos)
  const porTamano: GastoDeUnTamano[] = medidos.map((p) => ({ ...p, ...reservas[p.tamano] }))
  // Solo lo que gasta de más (T-286): lo que pide libre cada tamaño ya sale de lo medido (D-299), así que un tamaño que
  // gasta menos no frena nada; uno que gasta más puede quedarse sin período a mitad de un paso.
  const fuera = porTamano.filter((p) => p.veredicto === 'mas')
  const partes = fuera.map(
    (p) =>
      `los ${PLURAL[p.tamano]} gastan ${p.mediana} % del período${ia === 'codex' ? ' de Codex' : ''}, como uno ${comoTamano(p.mediana ?? 0, esperado)} (se esperaba ${rango(p.tamano, esperado)})`,
  )
  const aviso =
    partes.length > 0
      ? `Los tamaños no coinciden con lo gastado: ${partes.join('; ')}.`
      : excedidos.length > 0
        ? `${excedidos.length === 1 ? 'Un paso gastó' : `${excedidos.length} pasos gastaron`} más de lo que permite su tamaño.`
        : null
  return {
    porTamano,
    excedidos: excedidos.sort((a, b) => b.cuando - a.cuando),
    desde,
    aviso,
    plan: porPlan?.plan ?? null,
    ...(ia === 'codex' ? { ia } : {}),
  }
}
