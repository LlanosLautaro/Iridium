// Una IA por vez usa la PC (T-166, D-279): quién la tiene y quiénes esperan, y cómo se dice. Lo que ve la ventana.

/** Una conversación que tiene la PC o la espera: la carpeta de su sesión (la del proyecto o la de su copia). */
export interface QuienPc {
  carpeta: string
  /** La carpeta del proyecto: la misma, o de quién es la copia en paralelo. */
  proyecto: string
  /** En una copia en paralelo, la carpeta de su frente (`paridad`); si no, null. */
  frente: string | null
}

/**
 * Cómo se nombra: el proyecto como se lo ve en Iridium (`nombreDe`, de la lista; sin ella, su carpeta) y, en una copia,
 * su frente: «Alfa» o «Alfa · paridad».
 */
export function nombrePc(q: QuienPc, nombreDe: (ruta: string) => string | null = () => null): string {
  const proyecto = nombreDe(q.proyecto) ?? q.proyecto.split(/[\\/]/).filter(Boolean).at(-1) ?? q.proyecto
  return q.frente ? `${proyecto} · ${q.frente}` : proyecto
}

export interface EstadoTurnoPc {
  tiene: QuienPc | null
  /** En el orden en que la pidieron: la primera es la que sigue. */
  esperan: QuienPc[]
}

export const TURNO_PC_LIBRE: EstadoTurnoPc = { tiene: null, esperan: [] }

/**
 * La conversación suelta la PC si pasa este rato sin usarla, aunque siga trabajando (escribiendo código, corriendo
 * las pruebas): así la otra no espera un turno entero. Si la vuelve a necesitar, la pide de nuevo.
 */
export const SUELTA_PC_MS = 90_000

/**
 * Lo más que una conversación espera la PC. Pasado esto, la herramienta no corre y la IA lee por qué (la tiene otra),
 * para seguir con otra cosa o terminar dejándolo anotado, en vez de quedarse quieta sin fin.
 */
export const ESPERA_PC_MAX_MS = 20 * 60_000

/** La línea en vivo de la conversación que espera: «Esperando la PC: la tiene Alfa». */
export function textoEsperandoPc(tiene: string | null): string {
  return tiene ? `Esperando la PC: la tiene ${tiene}` : 'Esperando la PC'
}

/** Si esa conversación está esperando la PC. */
export function esperaLaPc(estado: EstadoTurnoPc, carpeta: string): boolean {
  return estado.esperan.some((q) => mismaCarpeta(q.carpeta, carpeta))
}

/** Si esa conversación tiene la PC. */
export function tieneLaPc(estado: EstadoTurnoPc, carpeta: string): boolean {
  return !!estado.tiene && mismaCarpeta(estado.tiene.carpeta, carpeta)
}

/**
 * Lo que dice la fila «Usar la PC» de Capacidades: «La está usando Alfa» y, si hay, «· espera Beta» o «· esperan Beta
 * y Gamma». null con la PC libre.
 */
export function textoTurnoPc(
  estado: EstadoTurnoPc,
  nombreDe: (ruta: string) => string | null = () => null,
): string | null {
  if (!estado.tiene) return null
  const base = `La está usando ${nombrePc(estado.tiene, nombreDe)}`
  const n = estado.esperan.length
  if (n === 0) return base
  const nombres = estado.esperan.map((q) => nombrePc(q, nombreDe))
  const lista = n === 1 ? nombres[0] : `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}`
  return `${base} · ${n === 1 ? 'espera' : 'esperan'} ${lista}`
}

/** Lo que lee la IA si esperó de más: que la tiene otra, y qué hacer. */
export function motivoPcOcupada(tiene: QuienPc | null, minutos: number): string {
  return (
    `La PC la está usando otra conversación de Iridium${tiene ? ` (${nombrePc(tiene)})` : ''} y la esperaste ${minutos} ` +
    'minutos. Sigue con lo que no necesita la PC y vuelve a intentarlo más tarde; si no hay nada más, termina el turno ' +
    'dejando anotado que falta lo de la PC.'
  )
}

/** Las carpetas de Windows no distinguen mayúsculas ni el tipo de barra. */
export function mismaCarpeta(a: string, b: string): boolean {
  const n = (s: string) =>
    s
      .replace(/[\\/]+$/, '')
      .replace(/\//g, '\\')
      .toLowerCase()
  return n(a) === n(b)
}
