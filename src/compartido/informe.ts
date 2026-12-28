// El pedido del informe de avance (T-389): una cita del cuadro del chat (D-196). Iridium lo reconoce por su marca, nunca
// por las palabras del mensaje, y al mandarlo le suma la lista.
import { type Cita, leerCitas } from './citas'

const TIPO = 'Informe'
export const CLAVE_INFORME = 'informe'

/** Lo que muestra el chat: cuándo fue el último y si hay algo nuevo. */
export interface VistaInforme {
  /** null: el proyecto todavía no tuvo ninguno. */
  ultimo: number | null
  nuevas: number
  /** Lo nuevo, contado: «2 encargos, 14 commits». */
  resumen: string
  /** Del más nuevo al más viejo. */
  anteriores: { n: number; desde: number; hasta: number }[]
}

/** Uno anterior, para leerlo. */
export interface InformeLeido {
  n: number
  desde: number
  hasta: number
  html: string
  listaHtml: string
}

const SIN_LISTA =
  'La lista de lo que pasó la junta Iridium y viene con este mensaje; si no la ves, pídela con la herramienta `informe_avance`.'

export const citaInforme = (desde: string | null): Cita => ({
  clave: CLAVE_INFORME,
  tipo: TIPO,
  nombre: desde ? `Lo nuevo desde ${desde}` : 'El primero',
  texto: `Dame el informe de avance: qué pasó en el proyecto desde el último que recibí. ${SIN_LISTA}`,
})

export const citaRepetirInforme = (n: number, periodo: string): Cita => ({
  clave: CLAVE_INFORME,
  tipo: TIPO,
  nombre: `Otra vez, ${periodo}`,
  texto: `Dame otra vez el informe nº ${n}. ${SIN_LISTA}`,
})

/** Si un mensaje lleva el pedido: `repetir`, el número del que pide otra vez. */
export function leerPedidoInforme(texto: string): { repetir: number | null } | null {
  const { citas, etiquetas } = leerCitas(texto)
  const i = etiquetas.findIndex((e) => e?.tipo === TIPO)
  if (i < 0) return null
  const n = /^Dame otra vez el informe nº (\d+)\./.exec(citas[i] ?? '')?.[1]
  return { repetir: n ? Number(n) : null }
}
