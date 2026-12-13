// La biblioteca de Iridium (frente Biblioteca, D-216, D-228): una skill propia en el complemento de Iridium, con su
// índice (`SKILL.md`) y una entrada por tema en la carpeta de su área. Este lector dice qué datos tiene cada entrada y
// qué está mal; lo usan el control (en el repo de Iridium) y sus pruebas (D-086).

export const RUTA_BIBLIOTECA_EN_REPO = 'recursos/plugins/iridium/skills/biblioteca'

export const AREAS = ['recetas', 'diseno', 'desarrollo', 'juegos', 'fuentes'] as const
export const CLASES = ['receta', 'guía', 'catálogo', 'fuentes'] as const
const TIPOS = ['app', 'herramienta', 'juego']
const CORRE = ['escritorio', 'página', 'consola', 'celular']
const CAMPOS = ['Clase', 'Para', 'Se aplica', 'Fuente', 'Revisada'] as const
/** Más líneas que esto y la entrada se parte en dos. */
export const MAXIMO_LINEAS = 300

export interface EntradaBiblioteca {
  titulo: string | null
  clase: string | null
  para: string | null
  seAplica: string | null
  fuente: string | null
  revisada: string | null
}

export interface ProblemaBiblioteca {
  /** Relativa a la carpeta de la biblioteca, con `/`: `recetas/pruebas-sin-ventanas.md` o `SKILL.md`. */
  archivo: string
  /** Desde 1; null si es del archivo entero. */
  linea: number | null
  texto: string
}

/** Sin la marca BOM que deja el Bloc de notas al principio: si no, el título no se reconoce. */
export const sinBom = (t: string) => (t.charCodeAt(0) === 0xfeff ? t.slice(1) : t)

/** AAAA-MM-DD y una fecha que existe (no «2026-13-45»). */
export function fechaValida(t: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t)
  if (!m) return false
  const f = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return f.getMonth() === Number(m[2]) - 1 && f.getDate() === Number(m[3])
}

const lineasDe = (t: string) => sinBom(t).split(/\r?\n/)

/** Los datos de arriba de una entrada: el título en la primera línea y los cinco campos debajo, en orden. */
export function leerEntrada(texto: string): EntradaBiblioteca {
  const lineas = lineasDe(texto)
  const titulo = /^# (\S.*)$/.exec(lineas[0] ?? '')?.[1]?.trim() ?? null
  const campo = (nombre: string) => {
    for (const l of lineas.slice(1, 12)) {
      const m = new RegExp(`^\\*\\*${nombre}:\\*\\*\\s+(\\S.*)$`).exec(l)
      if (m?.[1]) return m[1].trim()
    }
    return null
  }
  return {
    titulo,
    clase: campo('Clase'),
    para: campo('Para'),
    seAplica: campo('Se aplica'),
    fuente: campo('Fuente'),
    revisada: campo('Revisada'),
  }
}

/** Lo que está mal en `Para:`, o null: `todos` o tipos conocidos; después de ` · `, cómo corre. */
export function problemaDePara(para: string): string | null {
  const [tipos = '', ...resto] = para.split(' · ')
  const lista = tipos.split(',').map((t) => t.trim())
  if (!(lista.length === 1 && lista[0] === 'todos') && !lista.every((t) => TIPOS.includes(t)))
    return `**Para:** empieza con \`todos\` o con los tipos (${TIPOS.join(', ')}), no «${tipos}»`
  for (const c of resto
    .join(', ')
    .replace(/\([^)]*\)/g, '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean))
    if (!CORRE.includes(c)) return `**Para:** después de « · » va cómo corre (${CORRE.join(', ')}), no «${c}»`
  return null
}

/** Los archivos que nombra el índice (entre comillas invertidas, al empezar una línea de lista). */
export function entradasDelIndice(indice: string): { archivo: string; linea: number }[] {
  return lineasDe(indice).flatMap((l, i) => {
    const m = /^- `([\w-]+\/[\w-]+\.md)`/.exec(l)
    return m?.[1] ? [{ archivo: m[1], linea: i + 1 }] : []
  })
}

/**
 * Revisa la biblioteca: cada entrada con sus datos y en un área, y el índice que nombra todas y ninguna de más.
 * @param entradas los `.md` de la biblioteca salvo el índice, con la ruta relativa a su carpeta.
 */
export function revisarBiblioteca(
  indice: string | null,
  entradas: readonly { ruta: string; texto: string }[],
): ProblemaBiblioteca[] {
  const problemas: ProblemaBiblioteca[] = []
  const mal = (archivo: string, linea: number | null, texto: string) =>
    problemas.push({ archivo, linea, texto })
  if (indice === null) {
    mal('SKILL.md', null, 'falta el índice de la biblioteca')
    return problemas
  }
  for (const { ruta, texto } of entradas) {
    const area = ruta.split('/')[0] ?? ''
    if (!ruta.includes('/') || !(AREAS as readonly string[]).includes(area)) {
      mal(ruta, null, `la entrada va en la carpeta de su área (${AREAS.join(', ')})`)
      continue
    }
    const e = leerEntrada(texto)
    if (!e.titulo) mal(ruta, 1, 'la entrada empieza con su título: `# …`')
    const faltan = CAMPOS.filter((c) => e[campoDe(c)] === null)
    if (faltan.length)
      mal(ruta, null, `faltan sus datos de arriba: ${faltan.map((c) => `**${c}:**`).join(', ')}`)
    if (e.clase && !(CLASES as readonly string[]).includes(e.clase))
      mal(ruta, null, `**Clase:** es ${CLASES.map((c) => `\`${c}\``).join(', ')}, no «${e.clase}»`)
    const para = e.para && problemaDePara(e.para)
    if (para) mal(ruta, null, para)
    if (e.revisada && !fechaValida(e.revisada))
      mal(ruta, null, `**Revisada:** es una fecha AAAA-MM-DD que existe, no «${e.revisada}»`)
    if (
      e.fuente &&
      !/^propia\b/i.test(e.fuente) &&
      !(/https?:\/\//.test(e.fuente) && /licencia/i.test(e.fuente))
    )
      mal(ruta, null, '**Fuente:** es `propia` (con su D-n) o lo de afuera con su enlace y su licencia')
    const lineas = lineasDe(texto)
    if (e.clase === 'receta' && !lineas.includes('## Cómo se prueba'))
      mal(ruta, null, 'una receta lleva `## Cómo se prueba`')
    if (e.clase && e.clase !== 'fuentes') {
      const i = lineas.indexOf('## Dónde buscar más')
      const enlaces = i < 0 ? 0 : lineas.slice(i + 1).filter((l) => /^- .*https?:\/\//.test(l)).length
      if (enlaces < 1 || enlaces > 3)
        mal(ruta, null, 'termina con `## Dónde buscar más` y de uno a tres enlaces')
    }
    if (lineas.length > MAXIMO_LINEAS)
      mal(ruta, null, `tiene ${lineas.length} líneas; con más de ${MAXIMO_LINEAS}, se parte en dos`)
  }
  const existen = new Set(entradas.map((e) => e.ruta))
  const nombradas = entradasDelIndice(indice)
  for (const n of nombradas)
    if (!existen.has(n.archivo)) mal('SKILL.md', n.linea, `nombra \`${n.archivo}\`, que no existe`)
  const enIndice = new Set(nombradas.map((n) => n.archivo))
  for (const r of existen)
    if (!enIndice.has(r)) mal('SKILL.md', null, `no nombra \`${r}\`: cada entrada lleva su línea`)
  return problemas
}

function campoDe(c: (typeof CAMPOS)[number]): keyof EntradaBiblioteca {
  return c === 'Se aplica' ? 'seAplica' : (c.toLowerCase() as keyof EntradaBiblioteca)
}
