// El turno del usuario con la PC (T-472, AB-I4, `modulos/abrir/turno-usuario.md`): lo que la ventana muestra de «Quiero
// probar» y cómo se dice. Van los datos y no el texto armado: el tiempo corre solo en la ventana, sin un aviso por minuto.

const MIN = 60_000

/** Algo pesado que corre ahora y termina antes de que la PC sea del usuario. */
export interface EnLaPc {
  /** Lo que se lee primero: el título del encargo, «Todas las pruebas», «Armar la app». */
  que: string
  /** El nombre del proyecto. */
  de: string
  clase: 'motor' | 'medicion' | 'pruebas' | 'armado'
  desde: number
  /** Lo que suele tardar esa misma orden (ms); falta si nunca corrió. */
  suele?: number
  /** La orden terminó y dejó el motor abierto: se le pidió a su IA que lo cierre. */
  cerrando?: true
}

/** Quiénes esperan a que el usuario termine. */
export interface EsperanLaPc {
  encargos: number
  /** Lo que no es un encargo: lo que pidió el chat de un proyecto, las pruebas completas. */
  otros: number
}

export interface TurnoUsuarioVisto {
  estado: 'sin-pedir' | 'espera' | 'tuyo'
  /** Lo que corre, del que más falta al que menos. */
  corre: EnLaPc[]
  esperan: EsperanLaPc
  /** Con `tuyo`, desde cuándo. */
  dio?: number
  /** Con `tuyo`: desde cuándo está la pregunta «¿Sigues probando?» y por qué salió. */
  pregunta?: { desde: number; por: 'sin-abrir' | 'sin-tocar' | 'desperto'; sueltaEn: number }
  /** Lo que pasó y el usuario todavía no cerró: le tocó tras esperar, se soltó sola, o se retiró su pedido. */
  aviso?: AvisoDelTurno
}
export type AvisoDelTurno = 'te-toca' | 'se-solto' | 'se-retiro'

export const alguienEspera = (e: EsperanLaPc): boolean => e.encargos + e.otros > 0

/** Lo que se toca: `soltar` también deja de esperar; `visto` cierra el aviso. */
export const COSAS_DEL_TURNO = ['pedir', 'soltar', 'sigo', 'visto'] as const
export type QueHacerConElTurno = (typeof COSAS_DEL_TURNO)[number]

// ── El tiempo ────────────────────────────────────────────────────────────────────────────────────────────────────

/** Desde cuánto falta que lo que termina antes puede empezar igual mientras el usuario espera. */
export const LARGA_MS = 30 * MIN

/** Cuánto le falta (ms) por lo que suele tardar; null si nunca corrió, si ya lo pasó o si solo falta que cierre. */
export function faltaDeUno(c: EnLaPc, ahora: number): number | null {
  if (c.cerrando || c.suele === undefined) return null
  const falta = c.suele - (ahora - c.desde)
  return falta > 0 ? falta : null
}

/** Cuánto falta para que termine todo: lo que más tarda. Con uno que no se sabe, no se sabe. */
export function faltaDeTodo(corre: readonly EnLaPc[], ahora: number): number | null {
  const faltan = corre.map((c) => faltaDeUno(c, ahora))
  return faltan.some((f) => f === null) ? null : Math.max(0, ...(faltan as number[]))
}

/** «unos 20 min», de a 5; con menos de 10, el minuto; el último, «1 min»; desde una hora, las horas. */
export function cuantoFalta(ms: number): string {
  const min = Math.ceil(ms / MIN)
  if (min <= 1) return '1 min'
  if (min < 10) return `unos ${min} min`
  const de5 = Math.round(min / 5) * 5
  if (de5 < 60) return `unos ${de5} min`
  const horas = Math.round(min / 60)
  return horas <= 1 ? 'una hora' : `unas ${horas} h`
}

const enMinutos = (ms: number) => `${Math.max(1, Math.round(ms / MIN))} min`

/** Lo que dice el renglón de cada cosa que corre. */
export function faltaEnTexto(c: EnLaPc, ahora: number): string {
  if (c.cerrando) return `${c.de} está cerrando el motor`
  const falta = faltaDeUno(c, ahora)
  if (falta !== null) {
    const cuanto = cuantoFalta(falta)
    return `${/^(1 min|una hora)$/.test(cuanto) ? 'falta' : 'faltan'} ${cuanto}`
  }
  const lleva = enMinutos(ahora - c.desde)
  return c.suele === undefined
    ? `no se sabe cuánto falta: es la primera vez que corre, lleva ${lleva}`
    : `no se sabe cuánto falta: suele tardar ${enMinutos(c.suele)}, lleva ${lleva}`
}

/** Qué parte de lo que suele tardar lleva, de 0 a 100; null si no se sabe. */
export const avanceDe = (c: EnLaPc, ahora: number): number | null =>
  faltaDeUno(c, ahora) === null || !c.suele
    ? null
    : Math.max(0, Math.min(100, Math.round((100 * (ahora - c.desde)) / c.suele)))

// ── Lo que se lee ────────────────────────────────────────────────────────────────────────────────────────────────

/** «Te toca en unos 20 min», para quien espera. */
export function cuandoTeToca(v: Pick<TurnoUsuarioVisto, 'corre'>, ahora: number): string {
  const falta = faltaDeTodo(v.corre, ahora)
  return falta === null || !v.corre.length ? 'Te toca cuando termine' : `Te toca en ${cuantoFalta(falta)}`
}

/** Lo que dice el botón de la barra de abajo. */
export function textoDelBoton(v: TurnoUsuarioVisto, ahora: number): string {
  if (v.estado === 'espera') return cuandoTeToca(v, ahora)
  if (v.estado === 'tuyo') {
    if (v.pregunta) return '¿Sigues probando?'
    const min = Math.floor((ahora - (v.dio ?? ahora)) / MIN)
    return min < 1
      ? 'Tu turno'
      : `Tu turno · ${min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60} min`}`
  }
  if (!v.corre.length) return 'Quiero probar'
  const falta = faltaDeTodo(v.corre, ahora)
  return `Quiero probar · ${falta === null ? 'no se sabe cuánto falta' : `te toca en ${cuantoFalta(falta)}`}`
}

/** Qué pasa mientras el usuario espera: si falta mucho, entra lo que termina antes. */
export const mientrasEsperas = (corre: readonly EnLaPc[], ahora: number): string =>
  (faltaDeTodo(corre, ahora) ?? 0) > LARGA_MS
    ? 'Mientras esperas entra solo lo que termina antes que esto.'
    : 'No empieza nada más hasta que termines.'

/** «2 encargos esperan la PC»; vacío si nadie espera. */
export function quienesEsperan(e: EsperanLaPc): string {
  if (e.encargos) return e.encargos === 1 ? '1 encargo espera la PC' : `${e.encargos} encargos esperan la PC`
  return e.otros ? 'Hay pruebas que esperan la PC' : ''
}

const POR_QUE_PREGUNTA = {
  'sin-abrir': 'Hace un rato que la PC es tuya y no abriste nada desde Iridium.',
  'sin-tocar': 'Hace un rato que no tocas la PC.',
  desperto: 'La PC estuvo dormida.',
} as const

/** La pregunta, igual en el panel, en el aviso y en el de Windows. */
export function textoDeLaPregunta(v: TurnoUsuarioVisto, ahora: number): string {
  if (!v.pregunta) return ''
  const queda = enMinutos(Math.max(0, v.pregunta.sueltaEn - ahora))
  return `${POR_QUE_PREGUNTA[v.pregunta.por]} ${quienesEsperan(v.esperan)}. Si no contestas en ${queda}, se suelta. Lo que tengas abierto no se cierra.`
}

export const AVISOS_DEL_TURNO: Record<AvisoDelTurno, { titulo: string; texto: string }> = {
  'te-toca': {
    titulo: 'La PC es tuya',
    texto: 'Terminó lo que corría y no empieza nada más. Suéltala cuando acabes de probar.',
  },
  'se-solto': {
    titulo: 'Se soltó la PC',
    texto: 'No contestaste si seguías probando, y otros la esperaban. Lo que dejaste abierto sigue abierto.',
  },
  'se-retiro': {
    titulo: 'Ya no esperas la PC',
    texto:
      'Iridium estuvo cerrado más de 2 horas y perdiste el lugar. Si todavía quieres probar, pídela de nuevo.',
  },
}
