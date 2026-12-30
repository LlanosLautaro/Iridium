// El archivo de respuesta que no cuenta (T-338), con la pregunta abierta en el celular: qué se ve cuando la PC manda la
// pregunta de nuevo, sin perder lo escrito ni pisar una respuesta que el usuario no vio.
import type { PreguntaEntera } from '@iridium/src/compartido/celular'

/**
 * La pregunta que queda abierta al llegar `nueva` de la PC. Solo cambia por el archivo que no cuenta: si aparece o es
 * otro, se muestra; si se borró o pasó a contar, el aviso se va. Con algo escrito y una respuesta que ahora cuenta, sigue
 * con la huella de antes: así la PC no la pisa.
 */
export function alLlegar(
  abierta: PreguntaEntera,
  nueva: PreguntaEntera | undefined,
  escribio: boolean,
): PreguntaEntera {
  if (!nueva || (!nueva.sinContar && !abierta.sinContar)) return abierta
  if (nueva.sinContar && abierta.sinContar && nueva.huella === abierta.huella) return abierta
  if (nueva.sinContar || nueva.estado !== 'respondida' || !escribio) return nueva
  const { sinContar: _, ...sinAviso } = abierta
  return sinAviso
}
