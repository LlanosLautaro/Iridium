// Las pruebas cortas (T-443), sin disco: cuáles pueden correr al lado de unas largas. Si una orden suele ser corta lo
// dicen sus corridas anteriores en ese proyecto, que ya están en la historia de los encargos.
import { type DatosEncargos, esDelChat } from './encargos'

/** Lo que tarda menos que esto es corto; una corrida que lo pasa deja de contar como corta. */
export const CORTA_MS = 3 * 60_000
/** Cuántas de las últimas corridas se miran. */
const ULTIMAS = 5
/** Cuántas de esas tienen que haber terminado bien: una que falla al empezar no dice cuánto tarda. */
const MINIMO_BIEN = 2

interface Corrida {
  termino: number
  tardo: number
  /** Sin código: la cortaron. */
  codigo?: number
}

/** La misma orden escrita apenas distinto. */
const pareja = (orden: string): string =>
  orden
    .trim()
    .replace(/^call\s+/i, '')
    .replace(/\s+/g, ' ')

const ruta = (r: string): string => r.replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase()

/** Las corridas terminadas de esa orden en ese proyecto, de la más vieja a la más nueva. */
export function corridasDeLaOrden(d: DatosEncargos, proyecto: string, orden: string): Corrida[] {
  const busca = pareja(orden)
  const salen: Corrida[] = []
  for (const e of d.encargos) {
    if (ruta(e.proyecto) !== ruta(proyecto)) continue
    let empezo: number | null = null
    for (const h of e.historia) {
      if (h.que.startsWith('corre: ')) {
        if (pareja(h.que.slice('corre: '.length)) === busca) empezo = h.cuando
        continue
      }
      const fin = /^terminó: ([\s\S]*?)(?: \((-?\d+)\))?$/.exec(h.que)
      if (empezo === null || !fin || pareja(fin[1] ?? '') !== busca) continue
      salen.push({
        termino: h.cuando,
        tardo: h.cuando - empezo,
        ...(fin[2] === undefined ? {} : { codigo: Number(fin[2]) }),
      })
      empezo = null
    }
  }
  // Las del chat del proyecto no tienen encargo donde quedar.
  for (const p of d.programas)
    if (
      esDelChat(p.encargo) &&
      p.termino !== undefined &&
      ruta(p.proyecto) === ruta(proyecto) &&
      pareja(p.orden) === busca
    )
      salen.push({
        termino: p.termino,
        tardo: p.termino - p.nacio,
        ...(p.codigo === undefined ? {} : { codigo: p.codigo }),
      })
  return salen.sort((a, b) => a.termino - b.termino)
}

/** Las partes de una orden que corren una detrás de la otra. */
export const partesDeOrden = (orden: string): string[] =>
  orden
    .split(/&&|\|\||&|;/)
    .map((x) => x.trim().replace(/^call\s+/i, ''))
    .filter(Boolean)

/** Si todo lo que corre son pruebas o controles sin ventana. Lo que no se reconoce (un `.bat`) no entra: puede abrir
 * la app o el motor. Las que miden cuánto tarda algo tampoco. */
export function esSinVentana(orden: string): boolean {
  const partes = partesDeOrden(orden)
  if (/[|<]|\bvelocidad\b|--mode\b|--watch\b/.test(orden.replace(/\|\|/g, ''))) return false
  const controles = partes.filter((p) => !/^cd\s/i.test(p))
  return (
    controles.length > 0 &&
    controles.every((p) =>
      /^(?:(?:pnpm|npm|yarn)(?:\s+(?:exec|run|--silent|-s))*\s+|npx\s+(?:--no-install\s+)?)?(?:vitest|tsc|typecheck|biome|lint)(?:\s|$)/i.test(
        p,
      ),
    )
  )
}

/** Si esa orden puede ir por el lugar de las cortas: sin ventana, y sus últimas corridas fueron todas cortas. */
export function sueleSerCorta(d: DatosEncargos, proyecto: string, orden: string): boolean {
  if (!esSinVentana(orden)) return false
  // Una que cortaron antes de los 3 minutos no dice nada.
  const ultimas = corridasDeLaOrden(d, proyecto, orden)
    .filter((c) => c.codigo !== undefined || c.tardo >= CORTA_MS)
    .slice(-ULTIMAS)
  return (
    ultimas.filter((c) => c.codigo === 0).length >= MINIMO_BIEN && ultimas.every((c) => c.tardo < CORTA_MS)
  )
}
