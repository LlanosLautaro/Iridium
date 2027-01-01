// Lo que se comprueba cuando una IA suma o corrige una entrada de la Biblioteca con `biblioteca_guardar` (E-83, D-435;
// `docs/modulos/plantillas/definicion-biblioteca-aparte.md` › Cómo la editan otras IA), sin disco: lo que pide, los
// cambios «esto por esto», lo que quedaría mal escrito, lo privado y las que tratan lo mismo. La huella la mira el único
// que escribe (`infra/biblioteca.ts`).
import { sinProbar } from '../../compartido/biblioteca.ts'
import { palabrasDe, VACIAS } from '../../compartido/buscar-palabras.ts'
import {
  archivosNombrados,
  entradasNombradas,
  leerEntrada,
  type ProblemaBiblioteca,
  revisarBiblioteca,
  sinBom,
} from './biblioteca.ts'
import { rutaDeBiblioteca } from './biblioteca-cambios.ts'
import { problemasDeCatalogo } from './biblioteca-catalogo.ts'
import { deMuestra, esPalabraComun, palabrasConocidas, REGLAS_DE_CLAVE, REGLAS_EN_DUDA } from './claves.ts'
import { type Privado, proyectosDistintivos, reglasDeRepaso } from './repaso.ts'

/** Lo que pide una IA, ya entendido. */
export interface PedidoDeGuardar {
  ruta: string
  que: { texto: string } | { cambios: CambioDeTexto[] }
  huella: string | null
  porque: string
}
export interface CambioDeTexto {
  antes: string
  despues: string
}

/** Más que esto no es una entrada ni un estilo. */
export const MAXIMO_LETRAS = 200_000
const MAXIMO_PORQUE = 300

const enUnaLinea = (t: string) => t.replace(/\s+/g, ' ').trim()
/** Un pedazo de un texto para nombrarlo en un aviso. */
const pedazo = (t: string) => {
  const linea = enUnaLinea(t)
  return linea.length > 80 ? `${linea.slice(0, 80)}…` : linea
}
/** Como se guarda: sin la marca BOM y con finales de línea de un solo tipo, para que «esto por esto» encuentre lo suyo. */
export const comoSeGuarda = (t: string) => sinBom(t).replaceAll('\r\n', '\n')

/** Entiende lo que mandó la IA; la ruta va primero. */
export function leerPedido(args: Record<string, unknown>): PedidoDeGuardar | { error: string } {
  const ruta = typeof args.entrada === 'string' ? args.entrada.trim().replaceAll('\\', '/') : ''
  if (/\.py$/i.test(ruta))
    return {
      error:
        `«${ruta}» es un programa: una IA no los escribe en la biblioteca, porque otra los correría. Si le falta ` +
        'uno a una entrada, déjaselo a Iridium con pedir_a_iridium',
    }
  if (!rutaDeBiblioteca(ruta))
    return {
      error:
        `«${ruta}» no es una ruta de la biblioteca: es \`área/nombre.md\` (recetas, diseno, desarrollo, juegos o ` +
        'fuentes; el nombre, sin espacios ni tildes) o el estilo de una entrada, `diseno/estilos/papel.css`',
    }
  const { texto, cambios } = args
  const huella = typeof args.huella === 'string' && args.huella.trim() ? args.huella.trim() : null
  const porque = typeof args.porque === 'string' ? enUnaLinea(args.porque) : ''
  if (!porque) return { error: 'falta `porque`: una frase con qué cambia y por qué' }
  if (porque.length > MAXIMO_PORQUE)
    return { error: `\`porque\` es una frase, de hasta ${MAXIMO_PORQUE} letras` }
  if ((texto === undefined) === (cambios === undefined))
    return { error: 'va `texto` (el archivo entero) o `cambios` (esto por esto), uno de los dos' }
  if (cambios === undefined) {
    if (typeof texto !== 'string' || !texto.trim()) return { error: '`texto` está vacío' }
    if (texto.length > MAXIMO_LETRAS) return { error: 'es demasiado largo: se parte en dos entradas' }
    return { ruta, que: { texto }, huella, porque }
  }
  if (!huella)
    return { error: 'para corregir va la `huella` que devolvió biblioteca_leer con el texto que leíste' }
  if (!Array.isArray(cambios) || !cambios.length) return { error: '`cambios` está vacío' }
  const pares: CambioDeTexto[] = []
  for (const [i, c] of cambios.entries()) {
    const { antes, despues } = (c ?? {}) as Record<string, unknown>
    if (typeof antes !== 'string' || !antes || typeof despues !== 'string')
      return {
        error: `el cambio ${i + 1} lleva \`antes\` (lo que dice ahora) y \`despues\` (lo que va a decir)`,
      }
    pares.push({ antes, despues })
  }
  return { ruta, que: { cambios: pares }, huella, porque }
}

/** Aplica los cambios en orden. Cada `antes` tiene que estar una sola vez: si no, no se sabe cuál es. */
export function aplicarCambios(
  texto: string,
  cambios: readonly CambioDeTexto[],
): { texto: string } | { error: string } {
  let r = comoSeGuarda(texto)
  for (const [i, c] of cambios.entries()) {
    const antes = comoSeGuarda(c.antes)
    const donde = r.indexOf(antes)
    if (donde < 0)
      return {
        error: `el cambio ${i + 1} no se encuentra: la entrada no dice «${pedazo(antes)}». Cópialo tal cual de biblioteca_leer`,
      }
    if (r.indexOf(antes, donde + 1) >= 0)
      return {
        error: `el cambio ${i + 1} está más de una vez («${pedazo(antes)}»): suma lo de al lado para que sea uno solo`,
      }
    r = r.slice(0, donde) + comoSeGuarda(c.despues) + r.slice(donde + antes.length)
  }
  return { texto: r }
}

// ---------- El control ----------

const esEntrada = (ruta: string) => ruta.endsWith('.md')
const FALTAN = 'faltan sus datos de arriba: '

/**
 * Un problema partido en lo que se compara entre antes y después: al sumar uno de dos datos que faltaban, el que queda
 * no es nuevo; ni lo es una entrada larga que sigue siéndolo.
 */
function partes(p: ProblemaBiblioteca): string[] {
  if (p.texto.startsWith(FALTAN))
    return p.texto
      .slice(FALTAN.length)
      .split(', ')
      .map((c) => `${p.archivo} falta ${c}`)
  return [`${p.archivo} ${p.texto.replace(/^tiene \d+ líneas/, 'tiene muchas líneas')}`]
}

/** Lo que impide leer una entrada o seguir un enlace. Es lo que frena al publicar (PL-I30). */
export function malEscritas(hay: ReadonlyMap<string, string>): ProblemaBiblioteca[] {
  const todos = [...hay].map(([ruta, texto]) => ({ ruta, texto }))
  const entradas = todos.filter((x) => esEntrada(x.ruta))
  return [
    ...revisarBiblioteca(
      entradas,
      todos.filter((x) => !esEntrada(x.ruta)),
    ),
    ...entradas.flatMap(({ ruta, texto }) =>
      citasRotas(texto, hay).map((t) => ({ archivo: ruta, linea: null, texto: t })),
    ),
  ]
}

/**
 * Y lo que se le pide a lo que entra: decir si alguien ya la probó y, a un estilo o un movimiento, que se lea y tenga su
 * ficha (`core/biblioteca-catalogo.ts`). Lo de antes de esas reglas no deja por eso de publicarse (D-452).
 */
function problemasDeBiblioteca(hay: ReadonlyMap<string, string>): ProblemaBiblioteca[] {
  return [
    ...malEscritas(hay),
    ...[...hay]
      .filter(([ruta]) => esEntrada(ruta))
      .flatMap(([ruta, texto]) =>
        problemasDeFuente(leerEntrada(texto).fuente).map((t) => ({ archivo: ruta, linea: null, texto: t })),
      ),
    ...[...hay].flatMap(([ruta, texto]) =>
      problemasDeCatalogo(ruta, texto).map((t) => ({ archivo: ruta, linea: null, texto: t })),
    ),
  ]
}

/** La ruta sola entre comillas invertidas también es un enlace: si no está, no lleva a nada. */
const citasRotas = (texto: string, hay: ReadonlyMap<string, string>): string[] => {
  const { rutas, enlaces } = entradasNombradas(texto)
  return rutas.filter((r) => !enlaces.includes(r) && !hay.has(r)).map((r) => `nombra \`${r}\`, que no existe`)
}

/** Lo investigado (de afuera, o una investigación propia) lleva sus enlaces y dice si alguien ya lo probó (T-362). */
function problemasDeFuente(fuente: string | null): string[] {
  if (!fuente) return []
  const conEnlace = /https?:\/\//.test(fuente)
  const investigada = /investig/i.test(fuente)
  if (/^propia\b/i.test(fuente) && !conEnlace && !investigada) return []
  return [
    ...(investigada && !conEnlace ? ['**Fuente:** de lo investigado lleva el enlace de dónde salió'] : []),
    ...(/ · (?:sin probar|probada en un proyecto)\.?$/i.test(fuente)
      ? []
      : [
          '**Fuente:** de lo investigado termina en ` · sin probar` o ` · probada en un proyecto`, para que quien la lea ' +
            'sepa cuánto confiar',
        ]),
  ]
}

/**
 * Lo que quedaría mal escrito y antes no lo estaba, en cualquier entrada: un enlace roto se ve en la que lo tiene. Los
 * estilos que una entrada nombra y todavía no están no la frenan (van después de ella, uno por uno): son `faltan`.
 */
export function problemasNuevos(
  antes: ReadonlyMap<string, string>,
  despues: ReadonlyMap<string, string>,
  ruta: string,
): { problemas: ProblemaBiblioteca[]; faltan: string[] } {
  const habia = new Set(problemasDeBiblioteca(antes).flatMap(partes))
  const faltan = esEntrada(ruta)
    ? archivosNombrados(ruta, despues.get(ruta) ?? '').filter((a) => a.endsWith('.css') && !despues.has(a))
    : []
  const esperado = new Set(faltan.map((a) => `nombra \`${a}\`, que no existe`))
  return {
    problemas: problemasDeBiblioteca(despues).filter(
      (p) => !(p.archivo === ruta && esperado.has(p.texto)) && partes(p).some((x) => !habia.has(x)),
    ),
    faltan,
  }
}

// ---------- Lo privado ----------

export interface ReglaPrivada {
  que: string
  re: RegExp
  /** Lo que `re` encuentra y no es privado se descarta acá. */
  vale?: (m: RegExpMatchArray) => boolean
}

const BARRA = '(?:\\\\\\\\|\\\\|/)'
/** Un usuario de ejemplo: `<usuario>`, `%USERNAME%` o `…` no empiezan con una letra, así que ya no cuentan. */
const DE_EJEMPLO = '(?:Public|Default|usuario|tu-usuario|user|username|name)(?![\\p{L}\\p{N}._-])'

/** Un nombre con espacios, también como suele quedar en una carpeta o en el código: «Mi Alfa», `mi-alfa`, `MiAlfa`. */
const formasDe = (nombre: string): string[] => {
  const palabras = nombre.split(/[\s_-]+/).filter(Boolean)
  return palabras.length < 2 ? [nombre] : [nombre, ...[' ', '-', '_', ''].map((s) => palabras.join(s))]
}

/**
 * Lo que no puede decir una entrada, porque llega a todos los proyectos y se puede publicar (D-082, D-430): lo del repaso
 * de lo que se publica y, además, cualquier ruta de una PC, cualquier correo y más formas de clave.
 * @param comunes lo ya publicado: un nombre de proyecto que aparece ahí es una palabra común («Scripts»), y una palabra
 *   suelta de ahí no es una clave («clave: velocidad»). Al publicar, sola en su renglón, igual frena.
 * @param o `enDuda`, al publicar: también lo que podría ser una clave. Una carpeta de otra persona va aparte, porque
 *   suele ser de un ejemplo y ahí solo avisa.
 */
export function reglasPrivadas(p: Privado, comunes: string, o: { enDuda?: boolean } = {}): ReglaPrivada[] {
  const proyectos = proyectosDistintivos(p.proyectos, comunes).flatMap(formasDe)
  const conocidas = palabrasConocidas(comunes)
  const nombres: Record<string, string> = {
    'carpeta-proyectos': 'una ruta de la PC',
    'carpeta-usuario': 'una ruta de la PC',
    'otra-carpeta-usuario': 'una ruta de la PC',
    correo: 'un correo',
    proyecto: 'el nombre de un proyecto',
    clave: 'una clave',
  }
  const reglas: ReglaPrivada[] = [
    ...reglasDeRepaso({ ...p, proyectos }).map((r) => ({
      que: nombres[r.tipo] ?? 'un dato privado',
      re: r.re,
      ...(r.tipo === 'clave' ? { vale: (m: RegExpMatchArray) => !deMuestra(m[0]) } : {}),
    })),
    {
      que: 'una ruta de la PC',
      re: new RegExp(
        `(?<![\\p{L}\\p{N}])[A-Za-z]:${BARRA}(?![sdwbnt][+*?{\\\\]|(?:Windows|Program Files|ProgramData)(?![\\p{L}\\p{N}])|Users${BARRA}(?:${DE_EJEMPLO}|[^\\p{L}\\p{N}]))[\\p{L}\\p{N}_.][^\\s\`"'<>|]{2,}`,
        'giu',
      ),
    },
    {
      que: 'una ruta de la PC',
      re: new RegExp(
        `(?<![\\p{L}\\p{N}.])/(?:(?:mnt/)?[a-z]/Users|home|Users)/(?!${DE_EJEMPLO})[\\p{L}\\p{N}][\\p{L}\\p{N}._-]*`,
        'giu',
      ),
    },
    {
      // Sin los de ejemplo, el `git@` de una dirección de git ni `icono@2x.png`.
      que: 'un correo',
      re: /(?<![\w.+-])(?!git@)[\w.+-]+@(?!(?:[\w-]+\.)*(?:example|ejemplo)\.[a-z]+)(?:[\w-]+\.)+(?!(?:png|jpe?g|webp|svg|gif|avif)\b)[a-z]{2,}\b/gi,
      // Ni el final de una dirección con usuario y clave: `https://usuario:contraseña@servidor.com`. Se mira después de
      // encontrarlo: antes, un texto largo sin espacios tardaba segundos.
      vale: (m) =>
        !/:\/\/[^\s/@]{0,200}:[^\s/@]{0,200}$/.test(
          (m.input ?? '').slice(Math.max(0, (m.index ?? 0) - 410), m.index),
        ),
    },
    {
      // De red: `\\\\servidor\\carpeta`. `~/` y `%APPDATA%` sí van: son de cualquiera y no dicen de quién es la PC.
      que: 'una ruta de la PC',
      re: /(?<![\\\w])\\\\[\w-]+\$?\\[\w$.-]+/g,
    },
    ...[...REGLAS_DE_CLAVE, ...(o.enDuda ? REGLAS_EN_DUDA : [])].map(({ re, vale }) => ({
      que: 'una clave',
      re,
      vale: (m: RegExpMatchArray) =>
        (!vale || vale(m, conocidas)) && (!!o.enDuda || !esPalabraComun(m, conocidas)),
    })),
  ]
  if (!o.enDuda) return reglas
  const deOtra = (m: RegExpMatchArray) => {
    const quien = /(?:^|[\\/])(?:Users|home)[\\/]+([^\\/]+)/i.exec(m[0])?.[1]
    return quien !== undefined && quien.toLowerCase() !== p.usuario?.toLowerCase()
  }
  return reglas.flatMap((r) =>
    r.que === 'una ruta de la PC'
      ? [
          { ...r, vale: (m: RegExpMatchArray) => !deOtra(m) },
          { ...r, que: 'una carpeta de otra persona', vale: deOtra },
        ]
      : [r],
  )
}

/** Dónde está algo privado: de qué letra a qué letra del texto. Una clave puede estar justo después de `hasta`. */
export interface LugarPrivado {
  que: string
  desde: number
  hasta: number
}

export function lugaresPrivados(texto: string, reglas: readonly ReglaPrivada[]): LugarPrivado[] {
  // Un nombre partido en dos renglones también cuenta; mide lo mismo, así que el lugar no cambia.
  const seguido = texto.replaceAll('\n', ' ')
  return reglas.flatMap(({ que, re, vale }) =>
    [...new Set([texto, seguido])].flatMap((t) =>
      [...t.matchAll(re)]
        .filter((m) => !vale || vale(m))
        .map((m) => ({ que, desde: m.index, hasta: m.index + m[0].length })),
    ),
  )
}

export const lineaDe = (texto: string, lugar: number) => texto.slice(0, lugar).split('\n').length

/** Qué clase de dato privado hay y en qué líneas (desde 1), sin repetir lo encontrado. */
export function loPrivado(
  texto: string,
  reglas: readonly ReglaPrivada[],
): { que: string; lineas: number[] }[] {
  const r = new Map<string, Set<number>>()
  for (const { que, desde } of lugaresPrivados(texto, reglas))
    r.set(que, (r.get(que) ?? new Set()).add(lineaDe(texto, desde)))
  return [...r].map(([que, lineas]) => ({ que, lineas: [...lineas].sort((a, b) => a - b) }))
}

// ---------- Todo junto ----------

/** El control y el repaso sobre cómo quedaría la biblioteca: el texto que se guarda, o por qué no va. */
export function comprobar(
  pedido: PedidoDeGuardar,
  hay: ReadonlyMap<string, string>,
  reglas: readonly ReglaPrivada[],
): { texto: string; faltan: string[] } | { error: string } {
  const { ruta, que } = pedido
  const armado =
    'cambios' in que
      ? aplicarCambios(hay.get(ruta) ?? '', que.cambios)
      : { texto: `${comoSeGuarda(que.texto).trimEnd()}\n` }
  if ('error' in armado) return armado
  const despues = new Map(hay).set(ruta, armado.texto)
  const { problemas, faltan } = problemasNuevos(hay, despues, ruta)
  if (problemas.length)
    return {
      error: [
        'quedaría mal escrita (cómo es una entrada, en la skill `biblioteca`):',
        ...problemas.map((p) => `- \`${p.archivo}\`${p.linea ? `, línea ${p.linea}` : ''}: ${p.texto}`),
      ].join('\n'),
    }
  const privado = [
    ...loPrivado(armado.texto, reglas).map(
      (x) => `- ${x.que}, en ${x.lineas.length === 1 ? 'la línea' : 'las líneas'} ${x.lineas.join(', ')}`,
    ),
    ...loPrivado(ruta, reglas).map((x) => `- ${x.que}, en la ruta`),
    // El porqué queda en la PC y puede nombrar el proyecto, pero una clave no se anota en ningún lado.
    ...loPrivado(
      pedido.porque,
      reglas.filter((r) => r.que === 'una clave'),
    ).map((x) => `- ${x.que}, en \`porque\``),
  ]
  if (privado.length)
    return {
      error: [
        'lleva algo privado, y una entrada llega a todos los proyectos y se puede publicar:',
        ...privado,
        'Dilo sin nombrarlo: «un juego en primera persona», `%LOCALAPPDATA%\\…`, `<carpeta del proyecto>`.',
      ].join('\n'),
    }
  return { texto: armado.texto, faltan }
}

// ---------- Las que tratan lo mismo ----------

/**
 * Desde cuánto se parecen dos entradas para nombrarla (1: dicen lo mismo). Medido en E-130 con 33 pares que tratan lo mismo
 * y 48 que solo comparten palabras de juegos, juzgados a mano (están en `tests/e83-biblioteca-guardar.test.ts`): por
 * encima quedan todos los primeros y uno de los segundos, y con veinte páginas más da lo mismo.
 */
const PARECIDA = 0.11
/** Cuánto cuenta el parecido de los títulos solos: junta una página con la general de su materia («mundo», «personajes»). */
const PESO_DEL_TITULO = 0.2
/** Desde cuánto suma una palabra para decir de qué trata. */
const DICE_ALGO = 0.01
const MAXIMO_PARECIDAS = 4

/**
 * La página general de la que una entrada dice ser parte, en las formas que usa la wiki: «Es una parte de `juegos/mundos.md`»
 * y «La materia (de la que cuelga esta página) es [La animación](juegos/animacion.md)».
 */
const suGeneral = (t: string) =>
  /(?:\bEs una parte de|\bLa materia(?: de la que cuelga(?: esta página)?)? es) (?:`|\[[^\]]*\]\()([\w/-]+\.md)[`)]/.exec(
    t,
  )?.[1] ?? null
/** Lo que valen al menos una página y su general: van entre las primeras, detrás de una copia. */
const ES_SU_GENERAL = 0.5

/** Las palabras que dicen algo, sin plural y cortadas para que «animar» y «animación» queden cerca; «videojuego» es «juego». */
const conSentido = (t: string) =>
  palabrasDe(t)
    .filter((p) => p.length > 2 && !VACIAS.has(p))
    .map((p) =>
      p
        .replace(/^videojuego/, 'juego')
        .replace(/e?s$/, '')
        .replace(/e$/, '')
        .slice(0, 6),
    )

/** Cada texto como sus palabras con su peso, de largo 1: una que está en muchos («juego») pesa menos que una de pocos («niebla»). */
function pesar(textos: readonly string[]): Map<string, number>[] {
  const veces = textos.map((t) => {
    const m = new Map<string, number>()
    for (const p of conSentido(t)) m.set(p, (m.get(p) ?? 0) + 1)
    return m
  })
  const enCuantos = new Map<string, number>()
  for (const m of veces) for (const p of m.keys()) enCuantos.set(p, (enCuantos.get(p) ?? 0) + 1)
  return veces.map((m) => {
    const pesos = [...m].map(
      ([p, n]) => [p, (1 + Math.log(n)) * Math.log((textos.length + 1) / (enCuantos.get(p) ?? 1))] as const,
    )
    const largo = Math.hypot(...pesos.map(([, w]) => w)) || 1
    return new Map(pesos.map(([p, w]) => [p, w / largo]))
  })
}

/** Un texto pesado: cada palabra y cuánto vale en él. */
type Pesado = ReadonlyMap<string, number>
const NADA: Pesado = new Map()

/**
 * Cuánto comparten dos entradas, de 0 a 1. Una palabra suelta no alcanza, por rara que sea: tiene que haber una que esté
 * en los dos títulos, o dos que estén en el título de alguna. Las que están en casi todas («juego») no cuentan para eso.
 */
function cuantoSeParecen(
  a: { entera: Pesado; titulo: Pesado },
  b: { entera: Pesado; titulo: Pesado },
): number {
  let n = 0
  let deTitulos = 0
  for (const [p, w] of a.entera) {
    const enTitulos = PESO_DEL_TITULO * (a.titulo.get(p) ?? 0) * (b.titulo.get(p) ?? 0)
    const suma = (1 - PESO_DEL_TITULO) * w * (b.entera.get(p) ?? 0) + enTitulos
    n += suma
    if (suma >= DICE_ALGO) deTitulos += Number(a.titulo.has(p)) + Number(b.titulo.has(p))
  }
  return deTitulos >= 2 ? n : 0
}

/** Las entradas que tratan lo mismo que una nueva, por su título y su resumen enteros; primero la que más. */
export function entradasParecidas(
  ruta: string,
  texto: string,
  hay: ReadonlyMap<string, string>,
): { ruta: string; titulo: string }[] {
  const todas = [[ruta, texto] as const, ...[...hay].filter(([r]) => esEntrada(r) && r !== ruta)].map(
    ([r, t]) => {
      const e = leerEntrada(t)
      const nombre = r.replace(/^.*\/|\.md$/g, '')
      return {
        ruta: r,
        titulo: e.titulo ?? nombre,
        deTitulo: `${e.titulo ?? ''} ${nombre}`,
        resumen: e.resumen ?? '',
        general: suGeneral(t),
      }
    },
  )
  // El título cuenta dos veces: es de lo que trata.
  const enteras = pesar(todas.map((e) => `${e.deTitulo} ${e.deTitulo} ${e.resumen}`))
  const titulos = pesar(todas.map((e) => e.deTitulo))
  const pesada = (i: number) => ({ entera: enteras[i] ?? NADA, titulo: titulos[i] ?? NADA })
  const general = suGeneral(texto)
  return todas
    .map((o, i) => {
      const n = cuantoSeParecen(pesada(0), pesada(i))
      return { o, n: o.ruta === general || o.general === ruta ? Math.max(n, ES_SU_GENERAL) : n }
    })
    .slice(1)
    .filter((x) => x.n >= PARECIDA)
    .sort((a, b) => b.n - a.n)
    .slice(0, MAXIMO_PARECIDAS)
    .map(({ o }) => ({ ruta: o.ruta, titulo: o.titulo }))
}

/** Hasta cuántos títulos se le muestran a la IA para que compare por su cuenta. */
const MAXIMO_TITULOS = 80

/** Los títulos de las demás entradas, primero los de su área. */
export function lasOtras(ruta: string, hay: ReadonlyMap<string, string>): { ruta: string; titulo: string }[] {
  const area = `${ruta.split('/')[0]}/`
  return [...hay]
    .filter(([r]) => esEntrada(r) && r !== ruta)
    .map(([r, t]) => ({ ruta: r, titulo: leerEntrada(t).titulo ?? r }))
    .sort((a, b) => Number(b.ruta.startsWith(area)) - Number(a.ruta.startsWith(area)))
    .slice(0, MAXIMO_TITULOS)
}

// ---------- Lo que se le contesta ----------

export function textoDeGuardada(d: {
  ruta: string
  nueva: boolean
  huella: string
  parecidas: readonly { ruta: string; titulo: string }[]
  /** Todas, para que la IA compare por su cuenta: «respaldar» y «copias de seguridad» solo las junta quien las lee. */
  otras: readonly { ruta: string; titulo: string }[]
  faltan: readonly string[]
}): string {
  const otras = d.otras.filter((o) => !d.parecidas.some((p) => p.ruta === o.ruta))
  return [
    `${d.nueva ? 'Entró' : 'Se corrigió'} \`${d.ruta}\`: desde ahora la leen todos los proyectos. Queda anotado tu ` +
      `proyecto y tu porqué${d.nueva ? '' : ', y la versión anterior está guardada'}. Huella: ${d.huella}`,
    ...(d.faltan.length
      ? [
          `Nombra ${d.faltan.map((f) => `\`${f}\``).join(', ')}, que todavía no ${d.faltan.length === 1 ? 'está' : 'están'}: ` +
            'guárdalo ahora con biblioteca_guardar, o sácalo de la entrada.',
        ]
      : []),
    ...(d.parecidas.length
      ? [
          'Ya había entradas que parecen tratar lo mismo:',
          ...d.parecidas.map((p) => `- \`${p.ruta}\` — ${p.titulo}`),
          'Míralas. Lo que se repite va en una sola: corrige esa con `cambios`, y deja en la nueva lo que es solo suyo, con ' +
            'un enlace a la otra. Si toda la nueva sobra, dilo en tu respuesta: borrarla lo hace el usuario.',
        ]
      : []),
    ...(otras.length
      ? [
          `${d.parecidas.length ? 'Estas son las demás' : 'Ninguna se le parece por sus palabras; estas son las que hay'}. Si una trata lo mismo ` +
            'dicho de otra manera, junta en esa lo que se repite:',
          ...otras.map((p) => `- \`${p.ruta}\` — ${p.titulo}`),
        ]
      : []),
  ].join('\n')
}

/** Alguien la cambió, ya estaba o ya no está: no se escribió nada. */
export function textoDeCambio(d: { ruta: string; pedida: string | null; ahora: string | null }): string {
  if (!d.ahora)
    return `No se guardó: \`${d.ruta}\` ya no está en la biblioteca. Si va de nuevo, mándala sin \`huella\`.`
  if (!d.pedida)
    return (
      `No se guardó: \`${d.ruta}\` ya está en la biblioteca. Para corregirla, léela con biblioteca_leer y manda su ` +
      '`huella`; si es otra cosa, va con otro nombre.'
    )
  return (
    `No se guardó: \`${d.ruta}\` cambió desde que la leíste. Vuelve a leerla con biblioteca_leer y haz tu cambio sobre lo ` +
    'que dice ahora: otra IA o el usuario la tocó.'
  )
}

/** La línea que acompaña a lo leído, para poder corregirlo. */
export function textoDeHuella(ruta: string, huella: string, fuente: string | null): string {
  const aviso = sinProbar(fuente)
    ? 'Sin probar: es algo investigado que todavía nadie usó en un proyecto. '
    : ''
  const sola = ruta.endsWith('.py')
    ? 'es un programa, y una IA no los cambia.'
    : 'si algo está mal o falta, corrígelo con biblioteca_guardar y esta huella.'
  return `${aviso}Huella de \`${ruta}\`: ${huella} — ${sola}`
}
