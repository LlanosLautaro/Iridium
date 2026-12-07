// La demo de la primera vez (frente Demo, D-261, D-264, D-269): lo que viaja entre el proceso principal y la ventana.
// Once pasos en dos partes: «Tu primer proyecto» (1 a 7, haciendo) y «Conocer Iridium» (8 a 11, mirando).
import type { Esfuerzo } from './puente'

export const PASOS_DEMO = 11
/** Los pasos de la primera parte; los demás son la vuelta por las secciones. */
export const PASOS_PRIMERA_PARTE = 7

/** Un modelo que la demo puede usar, con lo que gasta en palabras (D-250, D-258). */
export interface ModeloDemo {
  /** El id del modelo, como en `ajustesIa` (`haiku`, `codex:gpt-6-luna`). */
  id: string
  nombre: string
  ia: 'claude' | 'codex'
  /** El esfuerzo más bajo que acepta; null si no tiene. */
  esfuerzo: Esfuerzo | null
  /** «casi nada de tu plan», «cerca del 1 % de tu uso gratis del mes» o «No sé cuánto gasta este modelo». */
  estimado: string
  /** Es de una familia barata (haiku; luna, mini, nano). */
  barato: boolean
}

/** La demo a medio hacer (`demo.json` › `enCurso`). */
export interface DemoEnCurso {
  /** 1 a 11. */
  paso: number
  /** La carpeta del proyecto que creó la persona; null hasta el paso 2. */
  ruta: string | null
  modelo: string | null
  esfuerzo: Esfuerzo | null
  /** Cuándo empezó. */
  desde: number
  /** Las preguntas de tipo decisión que dejó la IA (paso 5): se avanza cuando están todas contestadas. */
  preguntas: string[]
  /** La prueba que dejó la IA (paso 7). */
  prueba: string | null
}

export interface EstadoDemo {
  /** Ya se ofreció sola en esta PC (D-261): el cartel no vuelve a aparecer solo. */
  ofrecida: boolean
  enCurso: DemoEnCurso | null
  /** El modelo recomendado; null sin sesión de ninguna IA. */
  modelo: ModeloDemo | null
  /** Los que se pueden elegir con Cambiar, el recomendado primero dentro de su IA. */
  modelos: ModeloDemo[]
}

/**
 * Lo que el globo señala en cada paso (`ux.md` › Lo que el globo necesita encontrar): la primera marca `data-demo` que
 * esté en pantalla. La prueba automática falla con el nombre de la que falte.
 */
export const MARCAS_DEMO: Record<number, readonly string[]> = {
  1: ['nuevo-proyecto'],
  2: ['nombre-proyecto'],
  3: ['compositor'],
  4: ['trabajando', 'compositor'],
  5: ['pregunta'],
  6: ['continuar'],
  7: ['prueba'],
  8: ['seccion-mapa'],
  9: ['seccion-ideas'],
  10: ['seccion-docs'],
  11: ['seccion-git'],
}

/** La sección del proyecto que abre cada paso de la vuelta (8 a 11). */
export const SECCION_DEMO: Record<number, 'mapa' | 'ideas' | 'docs' | 'git'> = {
  8: 'mapa',
  9: 'ideas',
  10: 'docs',
  11: 'git',
}

/** La parte y el número dentro de ella: «Tu primer proyecto · 3 de 7», «Conocer Iridium · 2 de 4». */
export function parteDe(paso: number): { parte: string; n: number; de: number } {
  return paso <= PASOS_PRIMERA_PARTE
    ? { parte: 'Tu primer proyecto', n: paso, de: PASOS_PRIMERA_PARTE }
    : { parte: 'Conocer Iridium', n: paso - PASOS_PRIMERA_PARTE, de: PASOS_DEMO - PASOS_PRIMERA_PARTE }
}
