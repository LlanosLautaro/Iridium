// Lo que dicen el botón, el cartel y el aviso del enjambre (T-197, D-284; R-182: por qué no tomó cada proyecto).
import type { EsperaEnjambre, EstadoEnjambre, FrenoEnjambre, MotivoEspera } from '../../../compartido/puente'

/** El aviso de la grilla (el `AvisoGrilla` de `MenuTarjeta`, sin botón). */
export interface AvisoDelEnjambre {
  texto: string
  error: boolean
}

export const pasos = (n: number) => (n === 1 ? '1 paso' : `${n} pasos`)

/** Cómo se dice cada motivo, para uno o para varios proyectos (R-182). */
const MOTIVOS: Record<MotivoEspera, [uno: string, varios: string]> = {
  usando: ['lo estás usando y su carpeta no se toca', 'los estás usando y su carpeta no se toca'],
  trabajando: ['ya trabaja una IA ahí', 'ya trabaja una IA en cada uno'],
  apagado: ['el avance solo está apagado ahí', 'el avance solo está apagado ahí'],
  reciente: ['lo suyo ya se tomó hace poco', 'lo suyo ya se tomó hace poco'],
  uso: ['lo suyo no entra en el uso que queda', 'lo suyo no entra en el uso que queda'],
  copia: [
    'lo suyo no puede ir en una copia aparte ahora (choca con otro frente o hay cambios sin guardar)',
    'lo suyo no puede ir en una copia aparte ahora (choca con otro frente o hay cambios sin guardar)',
  ],
}
const ORDEN: MotivoEspera[] = ['usando', 'trabajando', 'uso', 'copia', 'reciente', 'apagado']

const FRENOS: Record<FrenoEnjambre, string> = {
  'sin-uso': 'no queda uso libre en el período (o llegó al tope de la semana)',
  'sin-sesion': 'Claude Code no tiene la sesión iniciada',
}

/** «Alfa», «Alfa y Beta», «Alfa, Beta y Gamma». */
function lista(nombres: string[]): string {
  if (nombres.length <= 1) return nombres.join('')
  return `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}`
}

/**
 * Lo que no tomó y por qué, agrupado por motivo (R-182): «Iridium: lo estás usando…; Alfa y Beta: lo suyo ya se tomó
 * hace poco». Vacío si no hay nada que decir.
 */
export function porQueNoTomo(
  esperan: readonly EsperaEnjambre[],
  freno: FrenoEnjambre | null | undefined,
): string {
  const partes: string[] = []
  if (freno) partes.push(FRENOS[freno])
  for (const motivo of ORDEN) {
    const nombres = esperan.filter((e) => e.motivo === motivo).map((e) => e.nombre)
    if (nombres.length === 0) continue
    const [uno, varios] = MOTIVOS[motivo]
    partes.push(`${lista(nombres)}: ${nombres.length === 1 ? uno : varios}`)
  }
  return partes.join('; ')
}

/** Lo que dice el aviso de la grilla cuando el enjambre termina. */
export function textoDelFin(fin: NonNullable<EstadoEnjambre['fin']>): AvisoDelEnjambre {
  const porQue = porQueNoTomo(fin.esperan ?? [], fin.freno)
  switch (fin.motivo) {
    case 'listo':
      return {
        texto: `El enjambre terminó: tomó ${pasos(fin.tomados)}. Lo hecho está en cada proyecto.${porQue ? ` No tomó: ${porQue}.` : ' No queda nada que pueda ir solo.'}`,
        error: false,
      }
    case 'nada':
      return {
        texto: porQue
          ? `El enjambre no tomó nada: ${porQue}.`
          : 'El enjambre no encontró nada que pueda ir solo ahora: ningún proyecto tiene respuestas sin procesar, ideas sin revisar ni pasos marcados para ir solos.',
        error: false,
      }
    case 'fallo':
      return {
        texto: `El enjambre se detuvo por un error al buscar${fin.tomados > 0 ? ` (tomó ${pasos(fin.tomados)})` : ''}: ${fin.detalle ?? 'sin detalle'}. Está en el registro del día.`,
        error: true,
      }
    case 'quieto':
      return {
        texto:
          'El enjambre no tomó nada: está armado Cerrar o Apagar al terminar, o Iridium espera para actualizarse.',
        error: true,
      }
    case 'a-mano':
      return {
        texto: `Terminaste el enjambre: tomó ${pasos(fin.tomados)}. Lo que está trabajando sigue hasta terminar.`,
        error: false,
      }
    case 'cortado':
      return {
        texto: `Cerraste el enjambre: tomó ${pasos(fin.tomados)} y se detuvieron sus sesiones. Lo que alcanzaron a hacer queda en cada proyecto.`,
        error: false,
      }
  }
}
