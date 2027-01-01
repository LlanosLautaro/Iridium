// Lo que dicen el botón, el cartel y el aviso del enjambre (T-197, D-284; R-182: por qué no tomó cada proyecto).
import type {
  CandidatoEnjambre,
  EsperaEnjambre,
  EstadoEnjambre,
  FrenoEnjambre,
  MotivoEspera,
  VistaEnjambre,
} from '../../../compartido/puente'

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
  actualizar: 'le deja lugar a una versión nueva de Iridium, y sigue solo después',
  apagar: 'está armado Cerrar o Apagar al terminar',
}

/** Lo que frena a todos, para el cartel. */
export const textoDelFreno = (freno: FrenoEnjambre): string => FRENOS[freno]

/** Por qué no tomaría una cosa (la vista previa del cartel), en una frase sin punto. */
export function porQueNoVa(c: CandidatoEnjambre): string {
  switch (c.motivo) {
    case null:
      return ''
    case 'apagado':
      return 'el avance solo está apagado ahí'
    case 'usando':
      return 'lo usaste en los últimos 10 minutos o tu chat trabaja ahí: su carpeta no se toca'
    case 'trabajando':
      return 'ya trabaja una IA ahí: espera a que termine'
    case 'copia-abierta':
      return 'su frente ya tiene una copia en paralelo con una IA trabajando, o choca con una'
    case 'nucleo':
      return 'no es de un frente: va en la carpeta del proyecto, que está ocupada'
    case 'sin-toca':
      return 'su frente no dice qué toca, así que no puede ir en una copia aparte'
    case 'choca':
      return 'toca lo mismo que el frente que ya trabaja ahí'
    case 'copia':
      return c.detalle
        ? `no puede ir en una copia aparte: ${c.detalle.charAt(0).toLowerCase()}${c.detalle.slice(1)}`
        : 'no puede ir en una copia aparte ahora'
    case 'reciente':
      return 'ya se tomó en las últimas 12 horas y sigue sin hacer: algo lo frenó'
    case 'tamano':
      return `es ${c.tamano} y Ajustes › Capacidades no deja tomar ese tamaño`
    case 'uso':
      return c.detalle ? `no entra en el uso que queda: ${c.detalle}` : 'no entra en el uso que queda'
  }
}

/** «Galería · chico · en una copia»: los datos de una cosa de la vista previa. */
export const datosDe = (c: CandidatoEnjambre): string =>
  [c.frente, c.tamano, c.enCopia && !c.motivo ? 'en una copia' : null].filter(Boolean).join(' · ')

const cosas = (n: number) => (n === 1 ? '1 cosa' : `${n} cosas`)
const proyectos = (n: number) => (n === 1 ? '1 proyecto' : `${n} proyectos`)

/** La línea de arriba de la vista previa: cuánto puede tomar y cuánto no. */
export function resumenDeLaVista(v: VistaEnjambre): string {
  const todos = v.proyectos.flatMap((p) => p.candidatos)
  const van = todos.filter((c) => !c.motivo).length
  const no = todos.length - van
  const conAlgo = v.proyectos.filter((p) => p.candidatos.some((c) => !c.motivo)).length
  if (todos.length === 0)
    return 'Ningún proyecto tiene nada que pueda ir solo: ni respuestas sin procesar, ni ideas sin revisar, ni pasos marcados para ir solos.'
  if (van === 0) return `No puede tomar nada: hay ${cosas(no)} y ninguna puede ir ahora.`
  return `Puede tomar ${cosas(van)} en ${proyectos(conAlgo)}${no ? `; ${no === 1 ? 'otra no' : `otras ${no} no`}, con su porqué` : ''}.`
}

/** «Alfa», «Alfa y Beta», «Alfa, Beta y Gamma». */
function lista(nombres: string[]): string {
  if (nombres.length <= 1) return nombres.join('')
  return `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}`
}

/**
 * Lo que no tomó y por qué, agrupado por motivo (R-182): «Iridium: lo estás usando…; Alfa y Beta: lo suyo ya se tomó
 * hace poco»; lo que no entra en el uso, con cuánto pide si se sabe. Vacío si no hay nada que decir.
 */
export function porQueNoTomo(
  esperan: readonly EsperaEnjambre[],
  freno: FrenoEnjambre | null | undefined,
): string {
  const partes: string[] = []
  if (freno) partes.push(FRENOS[freno])
  for (const motivo of ORDEN) {
    // Lo que no entra en el uso y dice cuánto pide (D-328) va de a uno: «Iridium: pide 26 % libre y quedan 13 %».
    for (const e of esperan) if (e.motivo === motivo && e.detalle) partes.push(`${e.nombre}: ${e.detalle}`)
    const nombres = esperan.filter((e) => e.motivo === motivo && !e.detalle).map((e) => e.nombre)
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
        texto: 'El enjambre no tomó nada: está armado Cerrar o Apagar al terminar.',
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
