// En una copia en paralelo (Q-465): lo pendiente del usuario tiene un solo dueño, la conversación de la carpeta del
// proyecto. La copia trabaja su frente: no cierra ni anota comentarios de la Revisión, no procesa respuestas y no toca
// el `estado.md` general. Si los cambió, se le pide que lo deshaga antes de que se junte (si no, las dos IA hacen lo
// mismo de dos maneras y la copia no se puede juntar).
import type { Aviso, Regla } from './tipos'

const PROPIOS_DE_LA_CARPETA: readonly { patron: RegExp; que: string }[] = [
  { patron: /^docs\/revision\/R-\d+\.(md|png)$/i, que: 'un comentario de la Revisión' },
  { patron: /^docs\/respuestas\/Q-\d+(\.md|\/)/i, que: 'una respuesta del usuario' },
  { patron: /^docs\/estado\.md$/i, que: 'el `estado.md` general' },
]

export const reglaCopia: Regla = (a) => {
  if (!a.copia) return []
  const avisos: Aviso[] = []
  for (const ruta of a.copia.cambiados) {
    const propio = PROPIOS_DE_LA_CARPETA.find((p) => p.patron.test(ruta))
    if (!propio) continue
    avisos.push({
      regla: 'copia',
      archivo: ruta,
      linea: null,
      texto:
        `en una copia del frente ${a.copia.frente} cambiaste ${propio.que}, que procesa la conversación de la ` +
        `carpeta del proyecto: déjalo como en el proyecto (\`git checkout ${a.copia.base} -- ${ruta}\`, o bórralo ` +
        'si lo creaste) y commitea; si cambiaste código para eso, sácalo también.',
    })
  }
  return avisos
}
