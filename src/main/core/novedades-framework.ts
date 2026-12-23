// Las novedades del framework (frente Orden, T-64, D-118): los cambios que les piden algo a los proyectos, con fecha, en
// `novedades.md` del framework. Un proyecto tiene las que son más nuevas que su `**Framework:**` y le tocan (`Solo si:`
// un archivo que tiene, o uno de varios separados por ` · `, D-209). Todo puro: leer el disco es de quien llama.
import type { NovedadFramework } from '../../compartido/skills'
import { TIPOS_PROYECTO, type TipoProyecto } from '../../compartido/tipos-proyecto'

/** Dónde está `novedades.md` dentro del framework (la carpeta de la skill `iridium`). */
export const ARCHIVO_NOVEDADES = 'novedades.md'

/** Dónde lo tiene el repo que trae el framework (el de Iridium): ahí lo revisa el control. */
export const RUTA_NOVEDADES_EN_REPO = 'recursos/plugins/iridium/skills/iridium/novedades.md'

export interface NovedadesLeidas {
  novedades: NovedadFramework[]
  /** Lo que no se entiende, con la línea (desde 1): lo devuelve el control. */
  problemas: { linea: number; texto: string }[]
}

const TITULO = /^##\s+(.*)$/
const CON_FECHA = /^(\d{4}-\d{2}-\d{2})\s+—\s+(\S.*)$/
const SOLO_SI = /^Solo si:\s*(.*)$/i
/** `Tipos: app · juego`: a qué tipos de proyecto les toca (D-395); sin la línea, a todos. */
const TIPOS = /^Tipos:\s*(.*)$/i

/** Una ruta de `Solo si:` que se puede buscar en un proyecto: relativa, sin `..`, con `/`. */
export function rutaSoloSiValida(r: string): boolean {
  return r.length > 0 && !/^[a-z]:|^[\\/]/i.test(r) && !r.split(/[\\/]/).includes('..')
}

/**
 * Lee `novedades.md`: un `## AAAA-MM-DD — Qué cambió` por novedad, `Solo si: <ruta>` opcional (o varias, separadas por
 * ` · `: le toca al proyecto que tiene alguna), `Tipos: <tipo>` opcional (los de la ficha) y lo que pide.
 */
export function leerNovedades(texto: string): NovedadesLeidas {
  const lineas = texto.replace(/^﻿/, '').split(/\r?\n/)
  const novedades: NovedadFramework[] = []
  const problemas: NovedadesLeidas['problemas'] = []
  let actual: { n: NovedadFramework; linea: number; cuerpo: string[] } | null = null
  const cerrar = () => {
    if (!actual) return
    actual.n.texto = actual.cuerpo
      .join('\n')
      .trim()
      .replace(/\n{3,}/g, '\n\n')
    if (!actual.n.texto)
      problemas.push({ linea: actual.linea, texto: `«${actual.n.titulo}» no dice qué le pide al proyecto` })
    novedades.push(actual.n)
    actual = null
  }
  lineas.forEach((l, i) => {
    const t = TITULO.exec(l)
    if (t) {
      cerrar()
      const m = CON_FECHA.exec((t[1] ?? '').trim())
      if (!m?.[1] || !m[2]) {
        problemas.push({ linea: i + 1, texto: 'cada novedad empieza con `## AAAA-MM-DD — Qué cambió`' })
        return
      }
      const ultima = novedades.at(-1)
      if (novedades.some((n) => n.fecha === m[1] && mismoTitulo(n.titulo, m[2] ?? '')))
        problemas.push({
          linea: i + 1,
          texto: `ya hay una novedad del ${m[1]} con ese título: el de la última hecha se anota en \`**Framework:**\``,
        })
      if (ultima && m[1] < ultima.fecha)
        problemas.push({
          linea: i + 1,
          texto: `va del más viejo al más nuevo: ${m[1]} está después de ${ultima.fecha}`,
        })
      actual = { n: { fecha: m[1], titulo: m[2].trim(), texto: '', soloSi: null }, linea: i + 1, cuerpo: [] }
      return
    }
    if (!actual) return
    const s = SOLO_SI.exec(l.trim())
    if (s && actual.cuerpo.every((c) => c.trim() === '')) {
      const rutas = (s[1] ?? '').split(' · ').map((r) => r.trim().replace(/^`|`$/g, '').replaceAll('\\', '/'))
      if (rutas.every(rutaSoloSiValida)) actual.n.soloSi = rutas
      else
        problemas.push({
          linea: i + 1,
          texto:
            '`Solo si:` lleva archivos o carpetas del proyecto, relativos y separados por ` · `: `docs/diseno/piezas.css`',
        })
      return
    }
    const t2 = TIPOS.exec(l.trim())
    if (t2 && actual.cuerpo.every((c) => c.trim() === '')) {
      const tipos = (t2[1] ?? '').split(' · ').map((x) => x.trim().replace(/^`|`$/g, ''))
      if (tipos.every((x) => (TIPOS_PROYECTO as readonly string[]).includes(x)))
        actual.n.tipos = tipos as TipoProyecto[]
      else
        problemas.push({
          linea: i + 1,
          texto: `\`Tipos:\` lleva tipos de proyecto separados por \` · \` (${TIPOS_PROYECTO.join(', ')})`,
        })
      return
    }
    actual.cuerpo.push(l)
  })
  cerrar()
  return { novedades, problemas }
}

/** Dos títulos de novedad son el mismo sin contar mayúsculas, espacios de más ni el punto final. */
export function mismoTitulo(a: string, b: string): boolean {
  const n = (t: string) =>
    t
      .trim()
      .replace(/[.\s]+$/, '')
      .replace(/\s+/g, ' ')
      .toLocaleLowerCase('es')
  return n(a) === n(b)
}

/**
 * Las novedades de un proyecto: las de después de su fecha `**Framework:**` (sin fecha, todas) que le tocan. `existe`
 * dice si el proyecto tiene una ruta (relativa, con `/`). Con `ultima` (el título de la última hecha, que Ponerse al día
 * anota junto a la fecha, T-145), las de esa misma fecha que vienen después también son nuevas; sin él, o si no se
 * encuentra, las de esa fecha cuentan como vistas. `tipo`: el de su ficha, para las que dicen `Tipos:` (D-395).
 */
export function novedadesDelProyecto(
  novedades: readonly NovedadFramework[],
  fecha: string | null,
  existe: (ruta: string) => boolean,
  ultima: string | null = null,
  tipo: TipoProyecto = 'app',
): NovedadFramework[] {
  const corte =
    fecha === null || ultima === null
      ? -1
      : novedades.findIndex((n) => n.fecha === fecha && mismoTitulo(n.titulo, ultima))
  return novedades.filter(
    (n, i) =>
      (fecha === null || n.fecha > fecha || (corte >= 0 && n.fecha === fecha && i > corte)) &&
      (n.soloSi === null || n.soloSi.some(existe)) &&
      (!n.tipos || n.tipos.includes(tipo)),
  )
}
