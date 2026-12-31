// La biblioteca de Iridium (frente Biblioteca, D-216, D-228, D-429): una carpeta con una entrada por tema en la carpeta
// de su área, y su índice, que no se escribe: se arma con el **Resumen:** de cada una. Este lector dice qué datos tiene
// cada entrada y qué está mal; lo usan la sección, el conector, el control (en el repo de Iridium) y sus pruebas (D-086).

import { problemaDeMuestra } from '../../compartido/biblioteca.ts'
import { TIPOS_PROYECTO } from '../../compartido/tipos-proyecto.ts'

/** Las entradas que viajan con la app: la semilla de la carpeta Biblioteca de cada PC. */
export const RUTA_BIBLIOTECA_EN_REPO = 'recursos/biblioteca'

/** El texto de un enlace que es la licencia y no el título de algo. */
const SOLO_LICENCIA =
  /^(?:(?:con |bajo |sin )?licen(?:cia|se)\s*)?(?:(?:the\s+)?(?:MIT|ISC|Apache|[AL]?GPL|BSD|MPL|EPL|CC0|CC[ -]BY|OFL|zlib|Unlicense|Creative Commons|dominio público|public domain|propia)(?:[ .-]*(?:\d[\d.]*|Clause|BY|SA|NC|ND|International|or later))*)?(?:\s+licen(?:se|cia))?$/i
/**
 * Si la fuente dice la licencia de lo de afuera, con esa palabra o por su nombre: «(MIT)». Del MIT también es una
 * universidad: «Curso del MIT», o un enlace a ella, no dice ninguna.
 */
function diceLicencia(fuente: string): boolean {
  if (/creativecommons\.org/i.test(fuente)) return true
  // Lo que dice una dirección (`…/licencias-de-musica`) o el título de lo de afuera («La licencia de tu juego») no es la
  // licencia de lo que se tomó de ahí; un enlace que es la licencia (`[CC BY 4.0](…)`, `[licencia MIT](…)`), sí.
  const sinEnlaces = fuente
    .replace(/\[([^\]]*)\]\(https?:[^)]*\)/g, (_, t: string) => (SOLO_LICENCIA.test(t.trim()) ? t : ' '))
    .replace(/«[^»]*»|“[^”]*”/g, (t) => (SOLO_LICENCIA.test(t.slice(1, -1).trim()) ? t : ' '))
    .replace(/https?:\/\/[^\s),]+/g, ' ')
  if (
    /(?<!\p{L})(?:sin|con|bajo) licencia(?!\p{L})|(?<!\p{L})licen(?:cia|[cs]ed?)(?!\p{L}|\s+(?:y|para|en|guide|for|de\s+(?:tu|un|una|los|las))(?!\p{L}))|dominio público|public domain|copyright|©|todos los derechos|creative commons|unlicense/iu.test(
      sinEnlaces,
    )
  )
    return true
  if (
    /(?<![\p{L}\p{N}])(?:ISC|Apache[ -]?2|[AL]?GPL|BSD(?!\s+\p{L}{3})|MPL|EPL|CC0|CC[ -]BY|OFL|WTFPL|BSL|zlib)(?!\p{L})/u.test(
      sinEnlaces,
    )
  )
    return true
  // Con un enlace a la universidad, solo si va entre paréntesis.
  if (/\(MIT\)/.test(sinEnlaces)) return true
  return (
    !/\bmit\.edu\b/i.test(fuente) &&
    /(?:^|[(,;:·/]|\b[yoe]|\bbajo)\s*MIT(?=\s*(?:$|[),.;·/]|[yoe]\s))/u.test(sinEnlaces)
  )
}

export const AREAS = ['recetas', 'diseno', 'desarrollo', 'juegos', 'fuentes'] as const
/** `tema`: la página general de un tema, de la que salen las demás (T-376). */
export const CLASES = ['tema', 'receta', 'guía', 'catálogo', 'fuentes'] as const
const TIPOS: readonly string[] = TIPOS_PROYECTO
const CORRE = ['escritorio', 'página', 'consola', 'celular']
const CAMPOS = ['Resumen', 'Clase', 'Para', 'Se aplica', 'Fuente', 'Revisada'] as const
/** Más líneas que esto y la entrada se parte en dos. */
export const MAXIMO_LINEAS = 300

export interface EntradaBiblioteca {
  titulo: string | null
  /** Su línea en el índice: qué resuelve, cuándo se lee y para qué proyectos vale. */
  resumen: string | null
  clase: string | null
  para: string | null
  seAplica: string | null
  fuente: string | null
  revisada: string | null
}

export interface ProblemaBiblioteca {
  /** Relativa a la carpeta de la biblioteca, con `/`: `recetas/pruebas-sin-ventanas.md`. */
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

/** Los datos de arriba de una entrada: el título en la primera línea y los campos debajo, en orden. */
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
    resumen: campo('Resumen'),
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

/**
 * El orden de las entradas dentro de su área, de lo primero que conviene leer a lo último. Una que no está acá va al
 * final de la suya, por su nombre.
 */
export const ORDEN_DE_ENTRADAS: readonly string[] = [
  'recetas/pruebas-sin-ventanas.md',
  'recetas/actualizacion-en-esta-pc.md',
  'recetas/apk-al-celular.md',
  'recetas/actualizacion-sola.md',
  'diseno/direccion.md',
  'diseno/estilos.md',
  'diseno/movimiento.md',
  'diseno/repaso-de-maquetas.md',
  'juegos/disciplinas.md',
  'juegos/estudio-de-juegos.md',
  'juegos/diseno-de-juegos.md',
  'juegos/jugador.md',
  'juegos/provocar-emociones.md',
  'juegos/controles-y-sensacion.md',
  'juegos/niveles.md',
  'juegos/mapas-por-genero.md',
  'juegos/mundos.md',
  'juegos/programacion.md',
  'juegos/graficos.md',
  'juegos/multijugador.md',
  'juegos/produccion.md',
  'juegos/publicar.md',
  'juegos/borrador-jugable.md',
  'juegos/motor.md',
  'juegos/mapas.md',
  'juegos/mundo.md',
  'juegos/generar-mundos.md',
  'juegos/narrativa.md',
  'juegos/personajes.md',
  'juegos/historia-y-personajes.md',
  'juegos/mundos-arruinados.md',
  'juegos/direccion-de-arte.md',
  'juegos/hacer-el-arte.md',
  'juegos/entornos.md',
  'juegos/terreno.md',
  'juegos/luz-y-camara.md',
  'juegos/arte.md',
  'juegos/animacion.md',
  'juegos/animar-manos-y-armas.md',
  'juegos/animar-la-cara.md',
  'juegos/efectos-visuales.md',
  'juegos/fuego-humo-y-explosiones.md',
  'juegos/esqueletos-y-animaciones.md',
  'juegos/manos-y-armas.md',
  'juegos/movilidad-primera-persona.md',
  'juegos/sonido.md',
  'juegos/musica.md',
  'juegos/musica-que-cambia.md',
  'juegos/interfaz.md',
  'juegos/estilos-de-interfaz.md',
  'juegos/combate.md',
  'juegos/tiempos-de-recarga.md',
  'juegos/sensacion-de-disparar.md',
  'juegos/velocidad-de-disparo.md',
  'juegos/sensacion-de-pegar-y-recibir.md',
  'juegos/ia-de-personajes.md',
  'juegos/percibir-y-mostrar.md',
  'juegos/ia-de-combate.md',
  'juegos/vida-diaria-de-los-personajes.md',
  'juegos/naturaleza-y-sistemas.md',
  'juegos/viento-y-tormenta.md',
  'juegos/lluvia-y-nieve.md',
  'juegos/sonido-y-tension.md',
  'juegos/sonidos-realistas.md',
  'juegos/impacto-de-balas-y-golpes.md',
  'juegos/fluidez-y-guardado.md',
  'juegos/pruebas-de-un-juego.md',
  'fuentes/donde-buscar.md',
]

/** Las entradas en el orden del índice: las áreas como sus filtros y, en cada una, `ORDEN_DE_ENTRADAS`. */
export function enOrden<T extends { ruta: string }>(entradas: readonly T[]): T[] {
  const lugar = (ruta: string) => {
    const area = (AREAS as readonly string[]).indexOf(ruta.split('/')[0] ?? '')
    const i = ORDEN_DE_ENTRADAS.indexOf(ruta)
    return (area < 0 ? AREAS.length : area) * 10000 + (i < 0 ? 9999 : i)
  }
  return [...entradas].sort((a, b) => lugar(a.ruta) - lugar(b.ruta) || a.ruta.localeCompare(b.ruta))
}

/** El texto de una entrada sin su línea del índice: esa es un dato aparte, no parte de lo que cuenta. */
export const sinResumen = (texto: string): string => texto.replace(/^\*\*Resumen:\*\*.*\r?\n/m, '')

/**
 * Revisa la biblioteca: cada entrada con sus datos y en un área.
 * @param entradas los `.md` de la biblioteca, con la ruta relativa a su carpeta.
 * @param archivos los demás archivos (los `.css` de un catálogo), con la ruta relativa a su carpeta; con su texto, se
 *   revisa además que su muestra se pueda ver.
 */
export function revisarBiblioteca(
  entradas: readonly { ruta: string; texto: string }[],
  archivos: readonly (string | { ruta: string; texto: string })[] = [],
): ProblemaBiblioteca[] {
  const problemas: ProblemaBiblioteca[] = []
  const mal = (archivo: string, linea: number | null, texto: string) =>
    problemas.push({ archivo, linea, texto })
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
    if (e.fuente && !/^propia\b/i.test(e.fuente)) {
      if (!/https?:\/\//.test(e.fuente))
        mal(
          ruta,
          null,
          '**Fuente:** le falta el enlace a lo de afuera (`https://…`); si es tuya, empieza con `propia`',
        )
      if (!diceLicencia(e.fuente))
        mal(
          ruta,
          null,
          '**Fuente:** le falta la licencia de lo de afuera: `licencia MIT`, `CC BY 4.0`, `sin licencia`',
        )
    }
    const lineas = lineasDe(texto)
    if (e.clase === 'receta' && !lineas.includes('## Cómo se prueba'))
      mal(ruta, null, 'una receta lleva `## Cómo se prueba`')
    if (e.clase && e.clase !== 'fuentes') {
      const i = lineas.indexOf('## Dónde buscar más')
      const enlaces = i < 0 ? 0 : lineas.slice(i + 1).filter((l) => /^- .*https?:\/\//.test(l)).length
      if (enlaces < 1 || enlaces > 3)
        mal(ruta, null, 'termina con `## Dónde buscar más` y de uno a tres enlaces')
    }
    const cuantas = lineasDe(sinResumen(texto)).length
    if (cuantas > MAXIMO_LINEAS)
      mal(ruta, null, `tiene ${cuantas} líneas; con más de ${MAXIMO_LINEAS}, se parte en dos`)
  }
  const existen = new Set(entradas.map((e) => e.ruta))
  for (const { ruta, texto } of entradas)
    for (const r of entradasNombradas(texto).enlaces)
      if (!existen.has(r))
        mal(ruta, null, `enlaza a \`${r}\`, que no existe: la ruta va desde la carpeta de la biblioteca`)
  const rutas = archivos.map((a) => (typeof a === 'string' ? a : a.ruta))
  for (const p of revisarArchivos(entradas, rutas)) problemas.push(p)
  for (const a of archivos) {
    const entrada = typeof a === 'string' ? null : entradaDeArchivo(a.ruta)
    const falla = typeof a === 'string' ? null : problemaDeMuestra(a.ruta, a.texto)
    if (entrada && falla) mal(entrada, null, falla)
  }
  return problemas
}

function campoDe(c: (typeof CAMPOS)[number]): keyof EntradaBiblioteca {
  return c === 'Se aplica' ? 'seAplica' : (c.toLowerCase() as keyof EntradaBiblioteca)
}

/**
 * La entrada de la que es un archivo que no es `.md` (`diseno/estilos/papel.css` es de `diseno/estilos.md`), o null si
 * no está en la carpeta con el nombre de una entrada, al lado de ella.
 */
export function entradaDeArchivo(ruta: string): string | null {
  const partes = ruta.split('/')
  if (partes.length !== 3 || !partes.every(Boolean)) return null
  return `${partes[0]}/${partes[1]}.md`
}

/** La ruta de una entrada tal como se escribe para enlazarla: `juegos/mapas.md`, desde la carpeta de la biblioteca. */
export const RUTA_DE_ENTRADA = new RegExp(`^(?:${AREAS.join('|')})/[\\w-]+\\.md$`)

/**
 * Las entradas que nombra un texto (T-376), sin repetir: con un enlace, `[Mapas](juegos/mapas.md)`, o con su ruta entre
 * comillas invertidas. `enlaces` dice cuáles van con un enlace: esas tienen que existir.
 */
export function entradasNombradas(texto: string): { rutas: string[]; enlaces: string[] } {
  // Lo que está en un bloque de código es un ejemplo, no un enlace.
  const limpio = texto.replace(/^```[\s\S]*?^```/gm, '')
  const sinCodigo = limpio.replace(/`[^`\n]*`/g, '')
  const enlaces = [...sinCodigo.matchAll(/\]\(([^)\s]+)\)/g)]
    .map((m) => m[1] ?? '')
    .filter((r) => !/^[a-z]+:/i.test(r) && /\.md$/i.test(r))
  const citadas = [...limpio.matchAll(/`([^`\n]+)`/g)]
    .map((m) => m[1] ?? '')
    .filter((r) => RUTA_DE_ENTRADA.test(r))
  return { rutas: [...new Set([...enlaces, ...citadas])], enlaces: [...new Set(enlaces)] }
}

/** Las rutas de archivos de su carpeta que nombra una entrada, entre comillas invertidas (`diseno/estilos/papel.css`). */
export function archivosNombrados(ruta: string, texto: string): string[] {
  const carpeta = ruta.replace(/\.md$/i, '/')
  const r = new Set<string>()
  for (const m of texto.matchAll(/`([\w-]+\/[\w-]+\/[\w.-]+)`/g)) if (m[1]?.startsWith(carpeta)) r.add(m[1])
  return [...r]
}

/**
 * Los archivos de una entrada (los `.css` de un catálogo): cada uno en la carpeta con el nombre de su entrada, al lado
 * de ella, y nombrado en su texto con su ruta, para que la IA sepa que está y lo pida (D-370).
 */
function revisarArchivos(
  entradas: readonly { ruta: string; texto: string }[],
  archivos: readonly string[],
): ProblemaBiblioteca[] {
  const problemas: ProblemaBiblioteca[] = []
  const textos = new Map(entradas.map((e) => [e.ruta, e.texto]))
  const hay = new Set(archivos)
  for (const a of archivos) {
    const entrada = entradaDeArchivo(a)
    const texto = entrada ? textos.get(entrada) : undefined
    if (!entrada || texto === undefined)
      problemas.push({
        archivo: a,
        linea: null,
        texto:
          'un archivo que no es una entrada va en la carpeta con el nombre de su entrada, al lado de ella ' +
          '(`diseno/estilos.md` y `diseno/estilos/…`)',
      })
    else if (!archivosNombrados(entrada, texto).includes(a))
      problemas.push({
        archivo: entrada,
        linea: null,
        texto: `no nombra \`${a}\`, que está en su carpeta: cada archivo se nombra en su entrada, con su ruta`,
      })
  }
  for (const e of entradas)
    for (const n of archivosNombrados(e.ruta, e.texto))
      if (!hay.has(n))
        problemas.push({ archivo: e.ruta, linea: null, texto: `nombra \`${n}\`, que no existe` })
  return problemas
}
