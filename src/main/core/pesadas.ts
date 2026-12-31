// Lo pesado que la papelera copia antes de cada turno y quizá se vuelve a armar (Frentes, T-431), sin disco: qué carpetas
// son y qué se le dice a la IA. Iridium avisa y no decide: por el nombre no se sabe si alguien puede rehacerla.
import { tamanoLegible } from '../../compartido/tamanos'
import { clave, limpia } from './encargos'
import { esNivel } from './papelera'

/** Una carpeta (o un archivo suelto) que git ignora y pesa. */
export interface Pesada {
  ruta: string
  bytes: number
  /** Sale de lo que entrega: solo se copia lo que pisa. */
  entrega?: true
}

/** Desde cuánto se avisa: 1/40 del tope, unos 500 MB. Más chica, ni diez turnos seguidos llenan la papelera. */
export const minimoPesada = (tope: number): number => tope / 40

/** La carpeta que tienen en común esos archivos; de uno solo, él mismo. */
function enComunDe(rutas: readonly string[]): string {
  const [primera = '', ...demas] = rutas
  if (!demas.length) return primera
  let partes = primera.split('/').slice(0, -1)
  for (const r of demas) {
    const suyas = r.split('/')
    const n = partes.findIndex((p, i) => p.toLowerCase() !== suyas[i]?.toLowerCase())
    if (n >= 0) partes = partes.slice(0, n)
  }
  return partes.join('/')
}

/** Las carpetas que contienen una ruta, de la más larga a la más corta, empezando por ella. */
function haciaArriba(ruta: string): string[] {
  const partes = ruta.split('/')
  return partes.map((_, i) => partes.slice(0, partes.length - i).join('/'))
}

/**
 * De lo que va a la copia de antes, las carpetas pesadas que git ignora. Los niveles no cuentan: se copian siempre,
 * también si se arman.
 * @param rutas lo que el encargo dice que cambia y los destinos de lo que entrega.
 */
export function agruparPesadas(
  archivos: readonly { relativa: string; bytes: number; entrega?: boolean }[],
  ignoradas: readonly string[],
  rutas: readonly string[],
  minimo: number,
): Pesada[] {
  const ignora = new Set(ignoradas.map((r) => clave(limpia(r))))
  const nombradas = new Set(rutas.map((r) => clave(limpia(r))))
  type Grupo = { ruta: string; bytes: number; entrega: boolean; archivos: string[] }
  const sumar = (en: Map<string, Grupo>, ruta: string, g: Omit<Grupo, 'ruta'>) => {
    const ya = en.get(clave(ruta)) ?? { ruta, bytes: 0, entrega: true, archivos: [] }
    ya.bytes += g.bytes
    ya.entrega &&= g.entrega
    for (const a of g.archivos) ya.archivos.push(a)
    en.set(clave(ruta), ya)
  }
  const grupos = new Map<string, Grupo>()
  const nombradaDe = (ruta: string) => haciaArriba(ruta).find((r) => nombradas.has(clave(r)))
  for (const a of archivos) {
    if (esNivel(a.relativa)) continue
    const arriba = haciaArriba(a.relativa)
    const ignorada = arriba.find((r) => ignora.has(clave(r)))
    if (!ignorada) continue
    const nombrada = nombradaDe(a.relativa) ?? ignorada
    // La más precisa de las dos: la que nombró, si está dentro de una que git ignora entera.
    const ruta = nombrada.length > ignorada.length ? nombrada : ignorada
    sumar(grupos, ruta, { bytes: a.bytes, entrega: a.entrega === true, archivos: [a.relativa] })
  }
  const salen: Grupo[] = []
  // Las chicas y los archivos sueltos se juntan por lo que nombró: treinta versiones de 300 MB también llenan.
  const chicas = new Map<string, Grupo>()
  for (const g of grupos.values())
    if (g.bytes >= minimo) salen.push(g)
    else sumar(chicas, nombradaDe(g.ruta) ?? g.ruta, g)
  for (const g of chicas.values()) {
    const ruta = enComunDe(g.archivos)
    if (g.bytes >= minimo && ruta) salen.push({ ...g, ruta })
  }
  return salen
    .sort((a, b) => b.bytes - a.bytes)
    .map((g) => ({ ruta: g.ruta, bytes: g.bytes, ...(g.entrega ? { entrega: true as const } : {}) }))
}

const CUALES = 6
function nombrar(pesadas: readonly Pesada[]): string {
  const cada = pesadas.slice(0, CUALES).map((p) => `\`${p.ruta}\` (${tamanoLegible(p.bytes)})`)
  const mas = pesadas.length - cada.length
  return `${cada.join(', ')}${mas > 0 ? ` y ${mas} más` : ''}`
}

const CUANDO =
  'todo lo que tiene se vuelve a armar en el proyecto (una versión empaquetada, algo que rehace un script)'
const CUANDO_NO =
  'Si tiene algo que nadie puede rehacer (modelos, texturas, la única copia de una versión publicada), déjala como está: ' +
  'de lo que va en `arma` no hay vuelta atrás.'

/** Al chat del proyecto, al dejar o cambiar un encargo; vacío si no hay ninguna. */
export function pesadasParaElChat(id: string, pesadas: readonly Pesada[]): string {
  if (!pesadas.length) return ''
  return (
    `Pesa mucho lo que se va a copiar: cada vez que ${id} reciba la carpeta, Iridium guarda antes en su papelera ` +
    `${nombrar(pesadas)}, que git ignora. Pasa a \`arma\` solo la carpeta de la que sepas que ${CUANDO}: \`encargo\` con ` +
    `\`accion: "cambiar"\`, \`id: "${id}"\` y \`arma\`; ahí ya no se copia. ${CUANDO_NO}`
  )
}

/** A la IA del frente, al darle la carpeta o si la frena la papelera. */
export function pesadasParaElFrente(pesadas: readonly Pesada[]): string {
  if (!pesadas.length) return ''
  const entrega = pesadas.filter((p) => p.entrega)
  return (
    `Pesa mucho lo que se copia: cada vez que recibes la carpeta, Iridium guarda antes en su papelera ` +
    `${nombrar(pesadas)}, que git ignora. Si de alguna sabes que ${CUANDO}, nómbrala en \`arma\` la próxima vez que pidas ` +
    `la carpeta, y desde ahí no se copia. ${CUANDO_NO}` +
    (entrega.length
      ? ` Lo que armas en tu copia y entregas (${entrega.map((p) => `\`${p.ruta}\``).join(', ')}) sigue en \`entrega\`: lo ` +
        'que va en `arma` no se lleva.'
      : '')
  )
}
