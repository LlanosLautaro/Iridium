// El tipo de un proyecto (frente Tipos de proyecto, D-212 a D-214, D-221; `modulos/tipos/diseno-tecnico.md`): app,
// herramienta personal o juego. Vive en la ficha (`"tipo"`); sin el campo, o con uno que no existe, es una app.
// Puro: lo usan la ventana y el proceso principal.

export const TIPOS_PROYECTO = ['app', 'herramienta', 'juego'] as const
export type TipoProyecto = (typeof TIPOS_PROYECTO)[number]

/** El nombre y la línea que lo explica, como en Nuevo proyecto (`modulos/tipos/ux.md` › Pantallas). */
export const DATOS_TIPO: Record<TipoProyecto, { nombre: string; corto: string; explicacion: string }> = {
  app: { nombre: 'App', corto: 'app', explicacion: 'Algo que se usa y llega a otros, aunque sean pocos.' },
  herramienta: {
    nombre: 'Herramienta personal',
    corto: 'herramienta',
    explicacion: 'La usás solo vos, para una tarea tuya.',
  },
  juego: {
    nombre: 'Juego',
    corto: 'juego',
    explicacion: 'Historia, arte y mundo. Por ahora, los hitos de una app.',
  },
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

const HITO_9: Record<TipoProyecto, string> = {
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
  if (tipo === 'app' && escrito.trim()) return escrito
  return HITO_9[tipo]
}

/**
 * El aviso al cambiar el tipo (TP-F2): solo si el proyecto ya pasó alguno de los hitos que cambian (está en el 2 o
 * más); null si no hace falta.
 */
export function avisoAlCambiarTipo(
  nombre: string,
  tipo: TipoProyecto,
  hitoActual: number | null,
): string | null {
  if (hitoActual === null || hitoActual < 2) return null
  const que = tipo === 'herramienta' ? 'una herramienta personal' : tipo === 'juego' ? 'un juego' : 'una app'
  return `${nombre} ahora es ${que}. Sus hitos 1, 2, 9 y 10 cambian.`
}

/** El pedido que queda citado en la conversación del proyecto con **Pedírselo a la IA** (D-196). */
export function pedidoAlCambiarTipo(nombre: string, tipo: TipoProyecto): string {
  const que = tipo === 'herramienta' ? 'herramienta personal' : tipo === 'juego' ? 'juego' : 'app'
  return `${nombre} pasó a ${que}: revisá los hitos ya hechos con ese tipo (el portón del 9, los huecos aceptados que ya no hagan falta) y escribí en la tabla de hitos de \`estado.md\` el nombre del hito 9 que le corresponde.`
}
