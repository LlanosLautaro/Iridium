// Los tamaños contra lo gastado (frente Frentes, T-122): con lo que anotó el avance solo en `arranques.json` (el uso
// del período al empezar y al terminar cada paso), cuánto gasta de verdad un paso chico, uno mediano y uno grande, y si
// eso coincide con lo que dice el framework (› La ruta de un frente: chico, menos de un cuarto del período; mediano,
// hasta la mitad; grande, más). Sin disco ni reloj.
import type { GastoDeUnTamano, GastoTamanos, TamanoPaso } from '../../compartido/puente'
import type { RenglonArranque } from '../infra/arranques'

/** Lo que el framework dice de cada tamaño, en % del período de 5 horas. */
export const ESPERADO: Record<TamanoPaso, { desde: number; hasta: number }> = {
  chico: { desde: 0, hasta: 25 },
  mediano: { desde: 25, hasta: 50 },
  grande: { desde: 50, hasta: 100 },
}

/** Con menos pasos limpios de un tamaño no se opina: uno raro haría de regla. */
export const MINIMO_PASOS = 3

/** Un paso sin `termino` (se cerró Iridium a mitad, o es de antes) se supone en marcha hasta una hora después. */
const SIN_FIN_MS = 3_600_000

const ORDEN: readonly TamanoPaso[] = ['chico', 'mediano', 'grande']

/** Lo que gastó un paso del avance solo, o null si no sirve para medir (ver `gastoDeLosTamanos`). */
function gastoLimpio(r: RenglonArranque, todos: readonly RenglonArranque[]): number | null {
  if (r.momento !== 'avance' || r.resultado !== 'arranco' || r.agotado || !r.paso) return null
  // Codex mide otra ventana (la del mes en la cuenta gratis): no se compara con el período de Claude.
  if (r.ia === 'codex') return null
  const antes = r.uso?.antes
  const despues = r.uso?.despues
  if (!antes || !despues || r.termino === undefined) return null
  // Con el usuario al empezar o al terminar, parte de lo gastado puede ser suyo.
  if (r.ausente === false || r.ausenteAlTerminar === false) return null
  // Bajó: el período se reinició en el medio y lo gastado no se sabe.
  if (despues.periodo < antes.periodo) return null
  // Otro paso del avance trabajando a la vez gasta del mismo período.
  const fin = r.termino
  const pisado = todos.some(
    (o) =>
      o !== r &&
      o.momento === 'avance' &&
      o.resultado === 'arranco' &&
      o.cuando < fin &&
      (o.termino ?? o.cuando + SIN_FIN_MS) > r.cuando,
  )
  if (pisado) return null
  return despues.periodo - antes.periodo
}

function mediana(xs: readonly number[]): number {
  const o = [...xs].sort((a, b) => a - b)
  const m = Math.floor(o.length / 2)
  return o.length % 2 === 1 ? (o[m] ?? 0) : Math.round((((o[m - 1] ?? 0) + (o[m] ?? 0)) / 2) * 10) / 10
}

const PLURAL: Record<TamanoPaso, string> = { chico: 'chicos', mediano: 'medianos', grande: 'grandes' }

function rango(t: TamanoPaso): string {
  const e = ESPERADO[t]
  return t === 'chico'
    ? `menos de ${e.hasta} %`
    : t === 'grande'
      ? `más de ${e.desde} %`
      : `de ${e.desde} a ${e.hasta} %`
}

/** Como qué tamaño gasta un paso que gastó `n` % del período. */
function comoTamano(n: number): TamanoPaso {
  return n < ESPERADO.chico.hasta ? 'chico' : n <= ESPERADO.mediano.hasta ? 'mediano' : 'grande'
}

/**
 * Lo que gastó cada tamaño, con los pasos del avance solo que sirven para medir: terminados, con el uso de antes y de
 * después, sin el usuario, sin otro paso del avance a la vez y sin que el período se reinicie en el medio. Lo de Codex no
 * cuenta. `aviso` es la frase para mostrar si algún tamaño, con al menos `MINIMO_PASOS`, gasta fuera de lo esperado;
 * `excedidos`, los pasos que gastaron más de lo que permite su tamaño (un mediano que se come el período entero).
 */
export function gastoDeLosTamanos(momentos: readonly RenglonArranque[]): GastoTamanos {
  const gastos: Record<TamanoPaso, number[]> = { chico: [], mediano: [], grande: [] }
  const excedidos: GastoTamanos['excedidos'] = []
  let desde: number | null = null
  for (const r of momentos) {
    const g = gastoLimpio(r, momentos)
    if (g === null || !r.paso) continue
    gastos[r.paso.tamano].push(g)
    desde = desde === null ? r.cuando : Math.min(desde, r.cuando)
    if (r.paso.tamano !== 'grande' && g > ESPERADO[r.paso.tamano].hasta)
      excedidos.push({ cuando: r.cuando, texto: r.paso.texto, tamano: r.paso.tamano, gasto: g })
  }
  const porTamano: GastoDeUnTamano[] = ORDEN.map((t) => {
    const xs = gastos[t]
    if (xs.length === 0) return { tamano: t, pasos: 0, mediana: null, maximo: null, veredicto: 'pocos' }
    const m = mediana(xs)
    const e = ESPERADO[t]
    const veredicto: GastoDeUnTamano['veredicto'] =
      xs.length < MINIMO_PASOS ? 'pocos' : m < e.desde ? 'menos' : m > e.hasta ? 'mas' : 'acorde'
    return { tamano: t, pasos: xs.length, mediana: m, maximo: Math.max(...xs), veredicto }
  })
  const fuera = porTamano.filter((p) => p.veredicto === 'menos' || p.veredicto === 'mas')
  const partes = fuera.map(
    (p) =>
      `los ${PLURAL[p.tamano]} gastan ${p.mediana} % del período, como uno ${comoTamano(p.mediana ?? 0)} (se esperaba ${rango(p.tamano)})`,
  )
  const aviso =
    partes.length > 0
      ? `Los tamaños no coinciden con lo gastado: ${partes.join('; ')}.`
      : excedidos.length > 0
        ? `${excedidos.length === 1 ? 'Un paso gastó' : `${excedidos.length} pasos gastaron`} más de lo que permite su tamaño.`
        : null
  return { porTamano, excedidos: excedidos.sort((a, b) => b.cuando - a.cuando), desde, aviso }
}
