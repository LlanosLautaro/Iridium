// El tema propio (frente Apariencia y ajustes, T-75, D-134, D-298): un `tema.css` en la carpeta Tema de Iridium que
// pisa solo tokens de `tokens.css`. Acá, lo que no toca el disco: qué tokens se aceptan, el control de contraste (los
// colores que no se leen se ven como en el negro) y la guía para la IA, armada de los tokens de la versión instalada.
import type { EstadoTema, ProblemaContraste } from '../../compartido/puente'
import { grupoDe, leerTokens, resolver, type Token } from './diseno/tokens'

export const ARCHIVO_TEMA = 'tema.css'
export const ARCHIVO_GUIA = 'GUIA.md'

/** Los grupos que un tema puede cambiar: colores, líneas, letras y sombras (D-134 › 1). Las medidas y los espacios no. */
const GRUPOS_DEL_TEMA = new Set(['colores', 'letra', 'estilos', 'tamanos', 'sombras'])

/** Un valor que no puede salirse de su declaración ni traer nada de afuera. */
const VALOR_SEGURO = /^[^;{}<>\\@]*$/
const LARGO_VALOR = 300

/** El grupo de un token de Iridium, mirando su valor resuelto: `--acento: var(--acento-cian)` es un color. */
function grupoResuelto(t: Token, valores: ReadonlyMap<string, string>): string {
  const g = grupoDe(t.nombre, t.valor)
  if (g !== 'otras') return g
  const r = resolver(t.valor, valores)
  return r ? grupoDe(t.nombre, r) : g
}

/** Los tokens de Iridium que un tema puede pisar, en su orden, con su grupo. */
export function tokensDelTema(base: readonly Token[]): (Token & { grupoTema: string })[] {
  const valores = new Map(base.map((t) => [t.nombre, t.valor]))
  return base
    .map((t) => ({ ...t, grupoTema: grupoResuelto(t, valores) }))
    .filter((t) => GRUPOS_DEL_TEMA.has(t.grupoTema))
}

export interface TemaLeido {
  /** Los que se aceptan, en el orden del archivo (el último gana si se repite). */
  tokens: { nombre: string; valor: string }[]
  /** Los que no se usan y por qué. */
  ignorados: { nombre: string; motivo: string }[]
  /** Las líneas que no se entienden. */
  errores: number
}

/** Lee `tema.css` contra los tokens de Iridium: solo los que existen y el tema puede cambiar, con un valor seguro. */
export function leerTema(css: string, base: readonly Token[]): TemaLeido {
  const leido = leerTokens(css)
  const permitidos = new Map(tokensDelTema(base).map((t) => [t.nombre, t]))
  const existentes = new Set(base.map((t) => t.nombre))
  const tokens = new Map<string, string>()
  const ignorados: TemaLeido['ignorados'] = []
  for (const t of leido.tokens) {
    if (!existentes.has(t.nombre)) ignorados.push({ nombre: t.nombre, motivo: 'Iridium no lo tiene' })
    else if (!permitidos.has(t.nombre))
      ignorados.push({ nombre: t.nombre, motivo: 'las medidas y los espacios no se cambian' })
    else if (
      t.valor.length > LARGO_VALOR ||
      !VALOR_SEGURO.test(t.valor) ||
      /url\(|expression\(/i.test(t.valor)
    )
      ignorados.push({ nombre: t.nombre, motivo: 'el valor no es válido' })
    else {
      tokens.delete(t.nombre)
      tokens.set(t.nombre, t.valor)
    }
  }
  return {
    tokens: [...tokens].map(([nombre, valor]) => ({ nombre, valor })),
    ignorados,
    errores: leido.errores.length,
  }
}

// --- El contraste (WCAG 2.1, AA para texto: 4,5 a 1) ---

interface Rgba {
  r: number
  g: number
  b: number
  a: number
}

/** Un color en hexadecimal o `rgb()`/`rgba()`; null si es otra cosa (no se controla). */
export function colorDe(valor: string): Rgba | null {
  const v = valor.trim().toLowerCase()
  if (v === 'transparent') return { r: 0, g: 0, b: 0, a: 0 }
  const h = /^#([0-9a-f]{3,8})$/.exec(v)?.[1]
  if (h && [3, 4, 6, 8].includes(h.length)) {
    const largo = h.length <= 4 ? 1 : 2
    const partes = (h.match(new RegExp(`.{${largo}}`, 'g')) ?? []).map((p) =>
      parseInt(largo === 1 ? p + p : p, 16),
    )
    const [r = 0, g = 0, b = 0, a = 255] = partes
    return { r, g, b, a: a / 255 }
  }
  const m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(v)
  if (m) {
    const alfa = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4])
    return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a: Math.min(1, Math.max(0, alfa)) }
  }
  return null
}

function sobre(arriba: Rgba, abajo: Rgba): Rgba {
  const a = arriba.a
  return {
    r: arriba.r * a + abajo.r * (1 - a),
    g: arriba.g * a + abajo.g * (1 - a),
    b: arriba.b * a + abajo.b * (1 - a),
    a: 1,
  }
}

function luminancia(c: Rgba): number {
  const canal = (x: number) => {
    const s = x / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * canal(c.r) + 0.7152 * canal(c.g) + 0.0722 * canal(c.b)
}

export function contraste(a: Rgba, b: Rgba): number {
  const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m) as [number, number]
  return (x + 0.05) / (y + 0.05)
}

export const MINIMO_CONTRASTE = 4.5

/** Lo que se controla: el texto que hay que leer sobre los fondos donde va (`tokens.css`, D-114). */
export const PARES: { texto: string; fondo: string; que: string }[] = [
  { texto: '--texto', fondo: '--fondo', que: 'El texto sobre el fondo' },
  { texto: '--texto', fondo: '--elevado', que: 'El texto de los menús y las ventanas' },
  { texto: '--texto', fondo: '--sel-fondo', que: 'El texto de lo elegido' },
  { texto: '--texto', fondo: '--tarjeta', que: 'El texto de un bloque de código' },
  { texto: '--texto-2', fondo: '--fondo', que: 'El texto secundario sobre el fondo' },
  { texto: '--texto-2', fondo: '--elevado', que: 'El texto secundario de los menús y las ventanas' },
  { texto: '--texto-3', fondo: '--fondo', que: 'El texto de apoyo sobre el fondo' },
  { texto: '--texto-3', fondo: '--elevado', que: 'El texto de apoyo de los menús y las ventanas' },
  { texto: '--principal', fondo: '--fondo', que: 'El botón principal' },
  { texto: '--enlace', fondo: '--fondo', que: 'Los enlaces' },
  { texto: '--espera', fondo: '--espera-fondo', que: 'Los avisos que te esperan' },
  { texto: '--error', fondo: '--error-fondo', que: 'Los avisos de error' },
]

/** La razón de un par con estos valores, o null si alguno no es un color que se pueda medir. */
function razonDe(par: { texto: string; fondo: string }, valores: ReadonlyMap<string, string>): number | null {
  const valor = (n: string) => {
    const v = valores.get(n)
    const r = v === undefined ? null : resolver(v, valores)
    return r === null ? null : colorDe(r)
  }
  const negro = { r: 0, g: 0, b: 0, a: 1 }
  const fondoApp = valor('--fondo') ?? negro
  const piso = sobre(fondoApp, negro)
  const texto = valor(par.texto)
  const fondo = valor(par.fondo)
  if (!texto || !fondo) return null
  const fondoReal = sobre(fondo, piso)
  return contraste(sobre(texto, fondoReal), fondoReal)
}

/**
 * Los pares que el tema deja ilegibles, y qué tokens del tema se dejan de lado para que se lean: primero el del texto;
 * si con el texto de siempre tampoco se lee, también el fondo. Solo se miran los pares que el tema toca.
 */
export function revisarContraste(
  base: readonly { nombre: string; valor: string }[],
  tema: readonly { nombre: string; valor: string }[],
): { problemas: ProblemaContraste[]; dejados: string[] } {
  const deBase = new Map(base.map((t) => [t.nombre, t.valor]))
  const delTema = new Map(tema.map((t) => [t.nombre, t.valor]))
  const con = (sin: ReadonlySet<string>) => {
    const m = new Map(deBase)
    for (const [n, v] of delTema) if (!sin.has(n)) m.set(n, v)
    return m
  }
  const tocados = PARES.filter((p) => delTema.has(p.texto) || delTema.has(p.fondo))
  const todo = con(new Set())
  const problemas: ProblemaContraste[] = []
  for (const p of tocados) {
    const razon = razonDe(p, todo)
    if (razon !== null && razon < MINIMO_CONTRASTE)
      problemas.push({ ...p, razon: Math.round(razon * 10) / 10 })
  }
  const dejados = new Set<string>()
  for (let vuelta = 0; vuelta < PARES.length * 2; vuelta++) {
    const valores = con(dejados)
    const malo = tocados.find((p) => {
      const r = razonDe(p, valores)
      return r !== null && r < MINIMO_CONTRASTE
    })
    if (!malo) break
    if (delTema.has(malo.texto) && !dejados.has(malo.texto)) dejados.add(malo.texto)
    else if (delTema.has(malo.fondo) && !dejados.has(malo.fondo)) dejados.add(malo.fondo)
    else break
  }
  return { problemas, dejados: [...dejados] }
}

// --- Lo que se aplica y lo que se ve en Ajustes ---

/** El `:root { … }` que se aplica: los tokens del tema menos los dejados de lado. */
export function cssDelTema(
  tokens: readonly { nombre: string; valor: string }[],
  dejados: Iterable<string>,
): string {
  const fuera = new Set(dejados)
  const lineas = tokens.filter((t) => !fuera.has(t.nombre)).map((t) => `  ${t.nombre}: ${t.valor};`)
  return lineas.length ? `:root {\n${lineas.join('\n')}\n}\n` : ''
}

/** Todo lo que Ajustes necesita saber del tema, a partir de `tema.css` y los tokens de Iridium. */
export function estadoDelTema(carpeta: string | null, css: string | null, tokensCss: string): EstadoTema {
  const vacio: EstadoTema = {
    carpeta,
    css: '',
    colores: 0,
    letra: false,
    tokens: 0,
    problemas: [],
    ignorados: [],
    errores: 0,
    cambiaAcento: false,
  }
  if (carpeta === null || css === null) return vacio
  const base = leerTokens(tokensCss).tokens
  const leido = leerTema(css, base)
  const grupos = new Map(tokensDelTema(base).map((t) => [t.nombre, t.grupoTema]))
  const { problemas, dejados } = revisarContraste(base, leido.tokens)
  const grupo = (n: string) => grupos.get(n) ?? ''
  return {
    carpeta,
    css: cssDelTema(leido.tokens, dejados),
    colores: leido.tokens.filter((t) => grupo(t.nombre) === 'colores').length,
    letra: leido.tokens.some((t) => ['letra', 'estilos', 'tamanos'].includes(grupo(t.nombre))),
    tokens: leido.tokens.length,
    problemas,
    ignorados: leido.ignorados,
    errores: leido.errores,
    cambiaAcento: leido.tokens.some((t) => t.nombre === '--acento') && !dejados.includes('--acento'),
  }
}

// --- La carpeta Tema: lo que lleva al crearse ---

export const TEMA_INICIAL = `/* Tu tema de Iridium. Pisa acá los tokens que quieras cambiar: la lista y para qué sirve cada uno, en GUIA.md.
   Lo que no esté acá se ve como siempre, también los tokens que sume una versión nueva. Se ve al guardar. */
:root {
}
`

/** Las reglas de la carpeta Tema para la IA (Claude y Codex leen `AGENTS.md`, D-263). Las escribe Iridium. */
export const AGENTS_TEMA = `# Tu tema de Iridium

Esta carpeta guarda el tema propio del usuario: los colores y la letra de Iridium sobre el negro. No es una app ni sigue el framework de Iridium. Este archivo y \`GUIA.md\` los escribe Iridium en cada versión: no los edites.

## Qué se puede tocar
- Solo \`tema.css\`: un bloque \`:root { … }\` con los tokens que el usuario quiere cambiar, uno por línea (\`--fondo: #101418;\`).
- Solo los tokens de \`GUIA.md\`: colores, líneas, letras y sombras. Las medidas y los espacios no se cambian; un token que no está en la guía, Iridium lo ignora.
- Nada de reglas sobre las piezas (\`.boton { … }\`), \`@import\`, \`url(…)\` ni otras carpetas: Iridium solo lee los tokens.
- Un valor puede usar otro token: \`--hover: var(--elevado);\`.

## Cómo trabajar
- Escucha cómo lo quiere el usuario (un clima, unos colores, una letra) y propón una paleta corta antes de escribir mucho.
- Cambia lo mínimo: lo que no está en \`tema.css\` queda como en el negro de Iridium.
- El texto se tiene que leer: \`--texto\`, \`--texto-2\` y \`--texto-3\` sobre \`--fondo\` y \`--elevado\`, y el botón principal, los enlaces y los avisos sobre su fondo, con 4,5 a 1 como mínimo. Iridium lo controla: lo que no se lee se ve como en el negro y Ajustes › Apariencia lo avisa.
- Al guardar \`tema.css\`, Iridium lo aplica en el momento, sin reiniciar: pídele al usuario que mire.
- Si el tema cambia \`--acento\`, el acento que se elige en Ajustes queda apagado mientras el tema está prendido.
`

/** La guía para la IA (D-134 › 3): los tokens que se pueden pisar, con su valor de siempre y para qué sirven. */
export function guiaDelTema(tokensCss: string, version: string): string {
  const tokens = tokensDelTema(leerTokens(tokensCss).tokens)
  const titulos: Record<string, string> = {
    colores: 'Colores y líneas',
    letra: 'Letras',
    estilos: 'Estilos de texto',
    tamanos: 'Tamaños de letra',
    sombras: 'Sombras',
  }
  const celda = (s: string) => s.replace(/\|/g, '\\|')
  const partes = Object.entries(titulos).flatMap(([grupo, titulo]) => {
    const del = tokens.filter((t) => t.grupoTema === grupo)
    if (!del.length) return []
    return [
      `## ${titulo}`,
      '',
      '| Token | De siempre | Para qué |',
      '|---|---|---|',
      ...del.map((t) => `| \`${t.nombre}\` | \`${celda(t.valor)}\` | ${celda(t.uso ?? '')} |`),
      '',
    ]
  })
  return [
    '# Guía del tema',
    '',
    `> La escribe Iridium ${version} con los tokens de su \`tokens.css\`: es la lista de lo que \`tema.css\` puede cambiar en esta versión. No la edites; se rehace sola.`,
    '> El código, como referencia: https://github.com/LlanosLautaro/Iridium/blob/main/docs/diseno/tokens.css',
    '',
    'Cada token se usa por lo que dice su «Para qué», no por cómo se ve. Los que no estén en `tema.css` quedan como en el negro.',
    '',
    ...partes,
  ].join('\n')
}
