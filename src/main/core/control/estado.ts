// Los `estado.md` (OR-5, A-21): las tablas con columna Estado usan solo el vocabulario, y el general tiene los campos
// que lee la tarjeta (fecha, hito actual, Próximo paso).
import { conHitos, type TipoProyecto, tipoDeFicha } from '../../../compartido/tipos-proyecto'
import { ESTADOS, leerEstado } from '../estados'
import { celdas, proximoPaso, seccionDeTitulo } from '../mapa'
import { lineasFueraDeCodigo, partirLineas, textoPlano } from '../visor/lineas'
import { type ArchivoLeido, type Aviso, type Regla, sinAcentos } from './tipos'

function avisosDeTablas(a: ArchivoLeido): Aviso[] {
  const avisos: Aviso[] = []
  const fuera = lineasFueraDeCodigo(partirLineas(a.texto))
  for (let i = 0; i < fuera.length; i++) {
    const cab = fuera[i]
    const sep = fuera[i + 1]
    if (!cab || !sep || !cab.texto.trim().startsWith('|') || !/^\s*\|?\s*:?-{2,}/.test(sep.texto)) continue
    const iEstado = celdas(cab.texto).findIndex((c) => sinAcentos(textoPlano(c)) === 'estado')
    let j = i + 2
    for (; j < fuera.length && (fuera[j]?.texto ?? '').trim().startsWith('|'); j++) {
      const fila = fuera[j]
      const celda = textoPlano(celdas(fila?.texto ?? '')[iEstado] ?? '').trim()
      if (iEstado < 0 || !fila || celda === '' || leerEstado(celda)) continue
      avisos.push({
        regla: 'estados',
        archivo: a.ruta,
        linea: fila.n + 1,
        texto: `«${celda.slice(0, 40)}» no es un estado (${ESTADOS.slice(0, 5).join(', ')})`,
      })
    }
    i = j - 1
  }
  return avisos
}

function avisosDeCampos(a: ArchivoLeido, tipo: TipoProyecto): Aviso[] {
  const avisos: Aviso[] = []
  const av = (texto: string) => avisos.push({ regla: 'campos', archivo: a.ruta, linea: null, texto })
  if (!/^\s*\*\*Última actualización:\*\*\s*\d{4}-\d{2}-\d{2}\s*$/m.test(a.texto))
    av('falta `**Última actualización:** AAAA-MM-DD`')
  const hito = seccionDeTitulo(a.texto, 'Hito actual').find((l) => l.trim() !== '')
  if (!conHitos(tipo)) {
    // Un espacio o un juego: si quedaron escritos de cuando era otro tipo, no se muestran ni se revisan (D-395, D-403).
  } else if (!hito) av('falta `## Hito actual` con la línea «N — Nombre — estado»')
  else {
    const partes = hito.split(/\s+—\s+/)
    if (partes.length < 3 || !leerEstado(partes[2] ?? ''))
      av('«Hito actual» va en una línea «N — Nombre — estado», con un estado del vocabulario')
  }
  if (!proximoPaso(a.texto)) av('falta `## Próximo paso` con una acción concreta en su primera línea')
  return avisos
}

/** Lo más largo que puede ser «En qué estamos ahora» del `estado.md` general (T-279): se lee al empezar cada chat. */
export const PRESENTE_MAX_RENGLONES = 5
export const PRESENTE_MAX_CARACTERES = 2500

/** A dónde va lo que ya no es de hoy, según el tipo: un espacio (D-395) y un juego (D-403) no tienen documento del hito. */
const LO_ANTERIOR: Record<TipoProyecto, string> = {
  app: 'lo anterior pasa al documento del hito y queda «Antes:» con un enlace, sin la lista',
  herramienta: 'lo anterior pasa al documento del hito y queda «Antes:» con un enlace, sin la lista',
  juego: 'lo anterior pasa al `estado.md` del frente que lo hizo, o al `T-n` en `trabajo.md`',
  espacio: 'lo anterior queda en el `T-n` que lo hizo, en `trabajo.md`',
}

/** «En qué estamos ahora» es el presente, no un diario: más de cinco renglones o de unos 2500 caracteres se marca. */
function avisosDelPresente(a: ArchivoLeido, tipo: TipoProyecto): Aviso[] {
  const renglones = seccionDeTitulo(a.texto, 'En qué estamos ahora').filter((l) => l.trim() !== '')
  const caracteres = renglones.reduce((n, l) => n + l.trim().length, 0)
  if (renglones.length <= PRESENTE_MAX_RENGLONES && caracteres <= PRESENTE_MAX_CARACTERES) return []
  const titulo = partirLineas(a.texto).findIndex((l) => /^ {0,3}##\s+En qu[eé] estamos ahora\s*$/i.test(l))
  const medida =
    renglones.length > PRESENTE_MAX_RENGLONES ? `${renglones.length} renglones` : `${caracteres} caracteres`
  return [
    {
      regla: 'presente',
      archivo: a.ruta,
      linea: titulo >= 0 ? titulo + 1 : null,
      texto: `«En qué estamos ahora» tiene ${medida}: va hasta ${PRESENTE_MAX_RENGLONES} renglones y unos ${PRESENTE_MAX_CARACTERES} caracteres, lo de hoy; ${LO_ANTERIOR[tipo]}`,
    },
  ]
}

export const reglaEstados: Regla = (a) => [
  ...a.estados.flatMap(avisosDeTablas),
  ...a.estados
    .filter((e) => e.ruta === 'docs/estado.md')
    .flatMap((e) => avisosDeCampos(e, tipoDeFicha(a.ficha))),
  ...a.estados
    .filter((e) => e.ruta === 'docs/estado.md')
    .flatMap((e) => avisosDelPresente(e, tipoDeFicha(a.ficha))),
]
