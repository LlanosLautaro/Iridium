// Lo que toca cada frente (En paralelo, parte 2, T-158, D-233): la línea `**Toca:**` de la cabecera del `estado.md` de
// un frente, con las carpetas y archivos que suele cambiar, y qué frentes chocan porque comparten algo de eso. Lo
// calcula Iridium y no lo escribe la IA en otro lado (D-175). Sin disco.
import { partirLineas } from './visor/lineas'

export interface TocaLeido {
  /** Desde 1, en el `estado.md`. */
  linea: number
  /** Relativas a la carpeta del proyecto, con `/` y sin la barra final; vacía con «nada fuera de su carpeta». */
  rutas: string[]
  /** Lo mal escrito, en una línea para la IA. */
  problemas: string[]
}

/** Lo que dice la línea cuando el frente solo cambia sus propios documentos. */
export const TOCA_NADA = 'nada fuera de su carpeta'

/** Los documentos que tocan todos los frentes: no cuentan como choque (su reparto es de la parte 3). */
function esGeneral(ruta: string): boolean {
  return (
    ruta === 'docs' ||
    ruta === 'docs/modulos' ||
    /^docs\/(?:estado|trabajo|decisiones|README|scripts|perfil-proyecto)\.md$/i.test(ruta) ||
    /^docs\/\d\d-[^/]+\.md$/.test(ruta)
  )
}

function normal(ruta: string): string {
  return ruta.trim().replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+$/, '')
}

/** Por qué una ruta no sirve, o null si sirve. `carpeta`: la del frente, cuyos documentos no hace falta nombrar. */
function problemaDe(ruta: string, carpeta: string | null): string | null {
  if (ruta === '' || ruta === '.')
    return 'una ruta vacía o el proyecto entero no dicen qué toca: nombrá las carpetas o archivos'
  if (/^(?:\/|[a-z]:)/i.test(ruta) || ruta.split('/').includes('..'))
    return `\`${ruta}\` tiene que ser relativa a la carpeta del proyecto, sin \`..\``
  if (/[*?[\]{}]/.test(ruta))
    return `\`${ruta}\` lleva comodines: nombrá la carpeta (\`src/estilos/\`) en su lugar`
  if (esGeneral(ruta))
    return `\`${ruta}\` lo tocan todos los frentes y no va en «Toca»: solo lo propio de este frente`
  if (carpeta && (ruta === `docs/modulos/${carpeta}` || ruta.startsWith(`docs/modulos/${carpeta}/`)))
    return `\`${ruta}\` es la carpeta del frente y no hace falta nombrarla`
  return null
}

/**
 * La línea `**Toca:**` de la cabecera (antes del primer `##`): rutas entre comillas invertidas separadas por ` · `, o
 * «nada fuera de su carpeta». null si no está. `carpeta`: la del frente (`paralelo`), para avisar si la nombra.
 */
export function leerToca(texto: string, carpeta: string | null = null): TocaLeido | null {
  const lineas = partirLineas(texto.replace(/^﻿/, ''))
  for (let i = 0; i < lineas.length; i++) {
    const l = lineas[i] ?? ''
    if (/^ {0,3}##\s/.test(l)) return null
    const m = /^\s*\*\*Toca:?\*\*:?\s*(.*)$/.exec(l)
    if (!m) continue
    const valor = (m[1] ?? '').trim()
    const problemas: string[] = []
    if (valor.replace(/[.\s]+$/, '').toLowerCase() === TOCA_NADA)
      return { linea: i + 1, rutas: [], problemas }
    const rutas = [...valor.matchAll(/`([^`]*)`/g)].map((x) => normal(x[1] ?? ''))
    const resto = valor.replace(/`[^`]*`/g, '').replace(/[\s·]/g, '')
    if (rutas.length === 0 || resto !== '')
      problemas.push(
        `«Toca» lleva cada carpeta o archivo entre comillas invertidas, separados por « · » (\`src/core/\` · \`tests/\`), o «${TOCA_NADA}»`,
      )
    for (const r of rutas) {
      const p = problemaDe(r, carpeta)
      if (p) problemas.push(p)
    }
    return {
      linea: i + 1,
      rutas: [...new Set(rutas.filter((r) => problemaDe(r, carpeta) === null))],
      problemas,
    }
  }
  return null
}

/** Si `a` es `b` o la carpeta que lo contiene. */
function cubre(a: string, b: string): boolean {
  return a === b || b.startsWith(`${a}/`)
}

/** Lo que comparten dos frentes: de cada par que se cruza, la ruta más precisa (el archivo, no su carpeta). */
export function compartido(a: readonly string[], b: readonly string[]): string[] {
  const r = new Set<string>()
  for (const x of a)
    for (const y of b) {
      if (cubre(x, y)) r.add(y)
      else if (cubre(y, x)) r.add(x)
    }
  return [...r].sort()
}

/** Los choques de cada frente con los demás de la lista: con quién y en qué. Los que no tienen «Toca» no chocan. */
export function choquesDeFrentes(
  frentes: readonly { clave: string; toca: readonly string[] | null }[],
): Map<string, { clave: string; en: string[] }[]> {
  const r = new Map<string, { clave: string; en: string[] }[]>()
  for (const f of frentes) {
    const lista: { clave: string; en: string[] }[] = []
    for (const o of frentes) {
      if (o.clave === f.clave || !f.toca || !o.toca) continue
      const en = compartido(f.toca, o.toca)
      if (en.length) lista.push({ clave: o.clave, en })
    }
    r.set(f.clave, lista)
  }
  return r
}
