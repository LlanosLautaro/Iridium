// `docs/decisiones.md` (En paralelo, D-254): una `D-n` no se repite. Con dos IA en el mismo proyecto (una en una copia),
// las dos pueden sacar el mismo número si una no usó `iridium-numero`; al juntar, `decisiones.md` suma las dos y acá se
// ve. Se mira solo el título de cada una (`## D-n — …`), no el índice ni las citas.
import { lineasFueraDeCodigo, partirLineas } from '../visor/lineas'
import type { Aviso, Regla } from './tipos'

const ARCHIVO = 'docs/decisiones.md'
const TITULO = /^#{2,3}\s+D-0*(\d{1,5})\b/

export const reglaDecisiones: Regla = (a) => {
  const texto = a.documentos.find((d) => d.ruta === ARCHIVO)?.texto
  if (!texto) return []
  const avisos: Aviso[] = []
  const vistas = new Map<number, number>()
  for (const l of lineasFueraDeCodigo(partirLineas(texto))) {
    const m = TITULO.exec(l.texto)
    if (!m?.[1]) continue
    const n = Number(m[1])
    const antes = vistas.get(n)
    if (antes === undefined) vistas.set(n, l.n)
    else
      avisos.push({
        regla: 'decisiones',
        archivo: ARCHIVO,
        linea: l.n + 1,
        texto: `D-${n} está repetida (también en la línea ${antes + 1}): la más nueva lleva otro número (\`iridium-numero D\` o el más alto + 1) y se cambia donde se la cita`,
      })
  }
  return avisos
}
