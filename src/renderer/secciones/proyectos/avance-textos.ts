// Cómo va el avance solo, en palabras (T-358): lo dicen Ajustes › Avance solo y el cartel del enjambre.
import type { EstadoAvance, FrenoAvance } from '../../../compartido/puente'
import { pasos, porQueNoTomo } from './enjambre-textos'

const hora = (ms: number) => {
  const d = new Date(ms)
  return [d.getHours(), d.getMinutes()].map((n) => String(n).padStart(2, '0')).join(':')
}

/** Por qué no toma nada, en una frase sin punto y sin mayúscula. */
function porQue(f: FrenoAvance, conHora: boolean): string {
  const hasta = conHora && f.hasta !== undefined ? hora(f.hasta) : null
  switch (f.motivo) {
    case 'apagado':
      return 'está apagado o sin ningún tamaño elegido'
    case 'horario':
      return 'está fuera del horario que elegiste'
    case 'usando':
      return 'estás usando Iridium'
    case 'tuyas': {
      const p = f.proyectos ?? []
      return `trabaja una IA tuya${p.length > 0 ? ` (${p.join(', ')})` : ''} y elegiste «Solo cuando no uso Iridium»`
    }
    case 'sin-uso':
      return `no queda uso libre${hasta ? `; vuelve a las ${hasta}` : ''}`
    case 'actualizar':
      return `le deja lugar a una versión nueva de Iridium${hasta ? `; si no entra, sigue a las ${hasta}` : ''}`
    case 'sin-sesion':
      return 'Claude Code no tiene la sesión iniciada'
    case 'apagar':
      return 'está armado Cerrar o Apagar al terminar'
    case 'esperan':
      return `lo que hay no puede ir ahora (${porQueNoTomo(f.esperan ?? [], null)})`
    case 'nada':
      return 'no hay nada que pueda ir solo en tus proyectos'
  }
}

/** «Ahora trabaja en 1 paso.» o «Ahora no toma nada nuevo: …». Vacío si no hay nada que decir. */
export function textoDelAvance(e: EstadoAvance): string {
  const trabaja = e.trabajando > 0 ? `Ahora trabaja en ${pasos(e.trabajando)}.` : ''
  if (!e.freno) return trabaja
  return [trabaja, `Ahora no toma nada${trabaja ? ' más' : ''}: ${porQue(e.freno, true)}.`]
    .filter(Boolean)
    .join(' ')
    .replace('. Ahora no', '. No')
}

/** «De 23:10 a 07:02 no tomó nada: …», o vacío si no hubo un rato largo sin tomar. */
export function textoDeAntes(e: EstadoAvance): string {
  if (!e.antes) return ''
  const { desde, hasta, freno } = e.antes
  return `De ${hora(desde)} a ${hora(hasta)} no tomó nada: ${porQue(freno, false)}.`
}
