// El tipo de un proyecto (frente Tipos de proyecto, D-212 a D-214, D-221; `modulos/tipos/diseno-tecnico.md`): app,
// herramienta personal, juego o espacio (sin hitos, D-395). Vive en la ficha (`"tipo"`); sin el campo, o con uno que no existe, es una app.
// Puro: lo usan la ventana y el proceso principal.

export const TIPOS_PROYECTO = ['app', 'herramienta', 'juego', 'espacio'] as const
export type TipoProyecto = (typeof TIPOS_PROYECTO)[number]

/** El nombre y la línea que lo explica, como en Nuevo proyecto (`modulos/tipos/ux.md` › Pantallas). */
export const DATOS_TIPO: Record<TipoProyecto, { nombre: string; corto: string; explicacion: string }> = {
  app: { nombre: 'App', corto: 'app', explicacion: 'Algo que se usa y llega a otros, aunque sean pocos.' },
  herramienta: {
    nombre: 'Herramienta personal',
    corto: 'herramienta',
    explicacion: 'La usas solo tú, para una tarea tuya.',
  },
  juego: {
    nombre: 'Juego',
    corto: 'juego',
    explicacion: 'Historia, arte y mundo. Por ahora, los hitos de una app.',
  },
  espacio: {
    nombre: 'Espacio',
    corto: 'espacio',
    explicacion: 'Trabajos sueltos sobre algo tuyo, sin una app que terminar.',
  },
}

/** Un espacio se trabaja por tareas sueltas: no recorre hitos (T-278, D-395). Los demás, sí. */
export const conHitos = (tipo: TipoProyecto): boolean => tipo !== 'espacio'

/** El tipo que dice el texto de `.proyecto.json`; sin ficha, rota o sin el campo, app. */
export function tipoDeFicha(ficha: string | null | undefined): TipoProyecto {
  if (!ficha) return 'app'
  try {
    const json: unknown = JSON.parse(ficha.replace(/^\uFEFF/, ''))
    return typeof json === 'object' && json !== null ? leerTipo((json as { tipo?: unknown }).tipo) : 'app'
  } catch {
    return 'app'
  }
}

/** El tipo de lo escrito en la ficha: sin campo, vacío o desconocido, app (lo desconocido lo marca el control). */
export function leerTipo(valor: unknown): TipoProyecto {
  if (typeof valor !== 'string') return 'app'
  const v = valor.trim().toLowerCase()
  return (TIPOS_PROYECTO as readonly string[]).includes(v) ? (v as TipoProyecto) : 'app'
}

/** Si lo escrito en la ficha no es un tipo que exista (para el control); null si está bien o no hay campo. */
export function tipoDesconocido(valor: unknown): string | null {
  if (valor === undefined || valor === null) return null
  if (typeof valor !== 'string') return JSON.stringify(valor)
  return (TIPOS_PROYECTO as readonly string[]).includes(valor) ? null : valor
}

/** Los hitos que cambian con el tipo (D-213): al cambiarlo con uno de estos ya pasado, conviene revisarlos. */
export const HITOS_QUE_CAMBIAN = [1, 2, 9, 10] as const

const HITO_9: Record<Exclude<TipoProyecto, 'espacio'>, string> = {
  app: 'Lanzamiento',
  herramienta: 'Ponerla en uso',
  juego: 'Lanzamiento',
}

/**
 * El nombre que se muestra de un hito (TP-H4): el 9 se llama según el tipo, aunque `estado.md` diga otro; los demás,
 * lo escrito.
 */
export function nombreDelHito(numero: number | null, tipo: TipoProyecto, escrito: string): string {
  if (numero !== 9) return escrito
  if (tipo === 'espacio' || (tipo === 'app' && escrito.trim())) return escrito
  return HITO_9[tipo]
}

const UN_TIPO: Record<TipoProyecto, string> = {
  app: 'una app',
  herramienta: 'una herramienta personal',
  juego: 'un juego',
  espacio: 'un espacio',
}

/**
 * El aviso al cambiar el tipo (TP-F2): si el proyecto ya pasó alguno de los hitos que cambian (está en el 2 o más), y
 * siempre que pasa a ser un espacio o deja de serlo (D-395), porque cambian sus documentos; null si no hace falta.
 */
export function avisoAlCambiarTipo(
  nombre: string,
  tipo: TipoProyecto,
  hitoActual: number | null,
  antes: TipoProyecto = 'app',
): string | null {
  if (tipo === antes) return null
  if (!conHitos(tipo))
    return `${nombre} ahora es un espacio: deja de mostrar los hitos. Sus documentos quedan como están.`
  if (!conHitos(antes)) return `${nombre} ahora es ${UN_TIPO[tipo]}: vuelve a tener hitos.`
  if (hitoActual === null || hitoActual < 2) return null
  return `${nombre} ahora es ${UN_TIPO[tipo]}. Sus hitos 1, 2, 9 y 10 cambian.`
}

/** El pedido que queda citado en la conversación del proyecto con **Pedírselo a la IA** (D-196). */
export function pedidoAlCambiarTipo(nombre: string, tipo: TipoProyecto, antes: TipoProyecto = 'app'): string {
  const que = UN_TIPO[tipo].replace(/^una? /, '')
  if (!conHitos(tipo))
    return `${nombre} pasó a espacio: pasa sus documentos al formato de un espacio, como dice el framework (Los hitos › Un espacio). Si los hitos se recorrieron de verdad, deja en \`estado.md\` «Hito actual» y su tabla como están (Iridium no los muestra, y vuelven si cambia el tipo); si eran inventados, sácalos.`
  if (!conHitos(antes))
    return `${nombre} pasó de espacio a ${que}: revisa en qué hito está de verdad y escribe en \`estado.md\` «Hito actual» y la tabla de hitos con ese tipo, y \`perfil-proyecto.md\` si falta.`
  return `${nombre} pasó a ${que}: revisa los hitos ya hechos con ese tipo (el portón del 9, los huecos aceptados que ya no hagan falta) y escribe en la tabla de hitos de \`estado.md\` el nombre del hito 9 que le corresponde.`
}
