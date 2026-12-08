// Las reglas de la demo (frente Demo, D-264 y sus ajustes de D-269): elegir el modelo entre los que hay y la máquina de
// pasos. Puras: reciben lo que pasó y devuelven el estado nuevo; `app/demo.ts` mira el disco y las conversaciones.
import type { CorteDemo, DemoEnCurso, ModeloDemo } from '../../compartido/demo'
import { PASOS_DEMO } from '../../compartido/demo'
import { type EstadoMotor, esDeCodex, type ModeloIa, modelosDelMotor } from '../../compartido/puente'
import type { FinDeTrabajo } from './sonido'

/** Las familias baratas de cada IA, en orden de preferencia (D-261): se busca en el id o en el nombre, sin mayúsculas. */
export const FAMILIAS_BARATAS = { claude: ['haiku'], codex: ['luna', 'mini', 'nano'] } as const

const familiaDe = (m: ModeloIa, ia: 'claude' | 'codex'): string | null => {
  const texto = `${m.id} ${m.nombre}`.toLowerCase()
  return FAMILIAS_BARATAS[ia].find((f) => texto.includes(f)) ?? null
}

/** Lo que gasta una demo con cada familia, medido en la investigación (D-258). */
export function estimadoDe(familia: string | null): string {
  if (familia === 'haiku') return 'casi nada de tu plan'
  if (familia) return 'cerca del 1 % de tu uso gratis del mes'
  return 'No sé cuánto gasta este modelo'
}

/** El esfuerzo más bajo que acepta el modelo (`low` si está), o ninguno. */
const esfuerzoMinimo = (m: ModeloIa) => (m.esfuerzos.includes('low') ? 'low' : (m.esfuerzos[0] ?? null))

const aModeloDemo = (m: ModeloIa): ModeloDemo => {
  const ia = esDeCodex(m.id) || m.motor === 'codex' ? 'codex' : 'claude'
  const familia = familiaDe(m, ia)
  return {
    id: m.id,
    nombre: m.nombre,
    ia,
    esfuerzo: esfuerzoMinimo(m),
    estimado: estimadoDe(familia),
    barato: familia !== null,
  }
}

/**
 * El modelo de la demo (`diseno-tecnico.md` › Elegir el modelo): la IA con sesión (Claude, si no Codex) y en ella la
 * primera familia barata; ninguna, el predeterminado. Sin sesión de ninguna IA, sin modelo. `modelos` es lo que ofrece
 * Cambiar: los de cada IA, con el barato primero.
 */
export function elegirModeloDemo(motor: EstadoMotor): { modelo: ModeloDemo | null; modelos: ModeloDemo[] } {
  // Sin Claude Code listo, los de Codex si tiene sesión (T-228).
  const todos = modelosDelMotor(motor).map(aModeloDemo)
  const ordenar = (ia: 'claude' | 'codex') => {
    const de = todos.filter((m) => m.ia === ia)
    const orden = FAMILIAS_BARATAS[ia]
    const rango = (m: ModeloDemo) => {
      const f = orden.findIndex((x) => `${m.id} ${m.nombre}`.toLowerCase().includes(x))
      return f === -1 ? orden.length : f
    }
    return [...de].sort((a, b) => rango(a) - rango(b))
  }
  const claude = ordenar('claude')
  const codex = ordenar('codex')
  const modelos = [...claude, ...codex]
  const deLaIa = claude.length > 0 ? claude : codex
  const barato = deLaIa.find((m) => m.barato)
  const predeterminado = deLaIa.find((m) => m.id === 'default') ?? deLaIa[0] ?? null
  return { modelo: barato ?? predeterminado, modelos }
}

/** Una pregunta de la Bandeja, como la ve la demo. */
export interface PreguntaDemo {
  codigo: string
  tipo: string
  respondida: boolean
}

/** Lo que pasó en Iridium y le interesa a la demo. */
export type HechoDemo =
  /** La ventana vio algo: el cuadro de Nuevo proyecto abierto. */
  | { tipo: 'vio'; marca: 'nuevo-proyecto' }
  /** Se creó un proyecto con Nuevo proyecto. */
  | { tipo: 'creado'; ruta: string }
  /** Empezó un turno en ese proyecto. */
  | { tipo: 'turno'; ruta: string }
  /** Las preguntas abiertas del proyecto, leídas de nuevo. */
  | { tipo: 'preguntas'; ruta: string; lista: PreguntaDemo[] }
  /** Continuar del globo (pasos 8 a 10). */
  | { tipo: 'siguiente' }

const esDecision = (tipo: string) => /^decisi[oó]n/i.test(tipo.trim())
const esPrueba = (tipo: string) => /^prueba/i.test(tipo.trim())

/** El paso nuevo; sin cambios, el mismo objeto (así `app/demo.ts` sabe que no hay nada que guardar). */
export function avanzarDemo(e: DemoEnCurso, h: HechoDemo): DemoEnCurso {
  if ('ruta' in h && h.tipo !== 'creado' && h.ruta !== e.ruta) return e
  switch (h.tipo) {
    case 'vio':
      return e.paso === 1 ? { ...e, paso: 2 } : e
    case 'creado':
      // Lo adopta si todavía no tiene uno (paso 1 o 2: puede crearlo sin que se vea el cuadro, con Enter).
      return e.paso <= 2 && e.ruta === null ? { ...e, ruta: h.ruta, paso: 3 } : e
    case 'turno':
      return e.paso === 3 ? { ...e, paso: 4 } : e
    case 'preguntas':
      return conPreguntas(e, h.lista)
    case 'siguiente':
      return e.paso >= 8 && e.paso < PASOS_DEMO ? { ...e, paso: e.paso + 1 } : e
  }
}

function conPreguntas(e: DemoEnCurso, lista: readonly PreguntaDemo[]): DemoEnCurso {
  const abiertas = (filtro: (t: string) => boolean) =>
    lista.filter((q) => filtro(q.tipo) && !q.respondida).map((q) => q.codigo)
  // Pasos 3 y 4: la IA dejó sus preguntas (con un motor rápido pueden llegar antes de ver el turno).
  if (e.paso === 3 || e.paso === 4) {
    const nuevas = abiertas(esDecision)
    if (nuevas.length > 0) return { ...e, paso: 5, preguntas: nuevas }
    return e
  }
  // Paso 5: todas contestadas (o ya procesadas: no están). Si dejó una de más, también se espera.
  if (e.paso === 5) {
    const mas = abiertas(esDecision).filter((c) => !e.preguntas.includes(c))
    const preguntas = [...e.preguntas, ...mas]
    const falta = preguntas.some((c) => lista.some((q) => q.codigo === c && !q.respondida))
    if (falta) return mas.length > 0 ? { ...e, preguntas } : e
    return { ...e, paso: 6, preguntas }
  }
  // Paso 6: llegó la prueba.
  if (e.paso === 6) {
    const prueba = abiertas(esPrueba)[0]
    return prueba ? { ...e, paso: 7, prueba } : e
  }
  // Paso 7: la prueba contestada (aprobada o con algo que falla) o ya procesada.
  if (e.paso === 7 && e.prueba) {
    const sigue = lista.some((q) => q.codigo === e.prueba && !q.respondida)
    return sigue ? e : { ...e, paso: 8 }
  }
  return e
}

/** La demo está en un paso donde la IA de verdad trabaja (4 y 6, en vivo): ahí puede cortarse o tardar. */
export function iaConCorte(e: DemoEnCurso): boolean {
  return e.modo === 'vivo' && e.ruta !== null && (e.paso === 4 || e.paso === 6)
}

/**
 * El corte que deja un turno terminado (`ux.md` › Estados): con error mientras la IA trabaja, el uso agotado (con la
 * hora en que vuelve) o la conexión (cualquier otro error: Reintentar). Bien o detenido, ninguno.
 */
export function corteDeTurno(e: DemoEnCurso, fin: FinDeTrabajo): CorteDemo | null {
  if (!iaConCorte(e) || fin.resultado !== 'error') return null
  const ia = fin.codex || esDeCodex(e.modelo) ? 'codex' : 'claude'
  if (fin.agotado) return { tipo: 'agotado', ia, libera: fin.agotado.libera }
  return { tipo: 'conexion', ia }
}
