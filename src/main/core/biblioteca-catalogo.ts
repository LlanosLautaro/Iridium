// Lo que se le pide a un archivo de los catálogos de la Biblioteca (D-369, T-372) cuando entra: un estilo
// (`diseno/estilos/`) trae cada token con su uso y se lee; un movimiento (`diseno/movimiento/`), su ficha, sus colores y
// duraciones de los tokens y su versión quieta. Se mira al guardar (`core/biblioteca-guardar.ts`), en vez de en las pruebas
// del repositorio, donde las entradas ya no están. Que la muestra se pueda ver lo dice `problemaDeMuestra`.

/** Los tokens que usan la tarjeta, la pantalla y las escenas con las que se muestra un estilo (`escenas.ts`), y los movimientos. */
export const TOKENS_DE_ESTILO: readonly string[] = [
  '--fondo',
  '--superficie',
  '--borde',
  '--borde-control',
  '--texto',
  '--texto-2',
  '--texto-3',
  '--principal',
  '--sobre-principal',
  '--acento',
  '--acento-tenue',
  '--brillo-acento',
  '--bien',
  '--espera',
  '--error',
  '--estilo-titulo',
  '--estilo-cuerpo',
  '--estilo-meta',
  '--estilo-codigo',
  '--radio-control',
  '--radio-bloque',
  '--ancho-borde',
  '--sombra',
  '--desenfoque',
  '--fondo-imagen',
  '--mayusculas-titulo',
  '--espaciado-titulo',
  '--corte',
  '--dur-hover',
  '--dur-entrada',
  '--dur-escalon',
  '--dur-pulso',
  '--dur-vuelta',
  '--sale',
]

/** Lo menos que tiene que dar un texto sobre lo que tiene detrás (WCAG AA). */
const AA = 4.5
type Rgb = readonly [number, number, number]

/** `#rrggbb`, `#rgb` o `rgb(a)` sobre `base`; null si es otra cosa (`color-mix`, una variable): no se calcula. */
function rgb(color: string, base: Rgb = [0, 0, 0]): Rgb | null {
  const corto = /^#([\da-f])([\da-f])([\da-f])$/i.exec(color)
  const h = corto
    ? `#${corto
        .slice(1)
        .map((x) => x + x)
        .join('')}`
    : color
  if (/^#[\da-f]{6}$/i.test(h)) {
    const n = Number.parseInt(h.slice(1), 16)
    return [n >> 16, (n >> 8) & 255, n & 255]
  }
  const m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+)(%?))?\s*\)$/i.exec(color)
  if (!m) return null
  const a = m[4] === undefined ? 1 : Number(m[4]) / (m[5] ? 100 : 1)
  const de = (i: 1 | 2 | 3) => Number(m[i]) * a + (base[i - 1] ?? 0) * (1 - a)
  return [de(1), de(2), de(3)]
}
function luz(c: Rgb): number {
  const [r = 0, g = 0, b = 0] = c.map((v) => {
    const x = v / 255
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function contraste(a: Rgb, b: Rgb): number {
  const [x, y] = [luz(a), luz(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

function deEstilo(texto: string): string[] {
  const r: string[] = []
  if (!/^\/\* \S.*\*\/\n:root \{/.test(texto))
    r.push('empieza con su nombre y su frase en un comentario de un renglón, y abajo `:root {`')
  const tokens = new Map([...texto.matchAll(/^\s*(--[\w-]+):\s*([^;]+);/gm)].map((m) => [m[1], m[2]?.trim()]))
  const faltan = TOKENS_DE_ESTILO.filter((t) => !tokens.has(t))
  if (faltan.length) r.push(`le faltan tokens que usa su muestra: ${faltan.join(', ')}`)
  const sinUso = [...texto.matchAll(/^\s*(--[\w-]+):(.*)$/gm)].filter(
    (m) => !/;\s*\/\* \S.*\*\/\s*$/.test(m[2] ?? ''),
  )
  if (sinUso.length)
    r.push(
      `cada token dice su uso en un comentario al final de su renglón: falta en ${sinUso.map((m) => m[1]).join(', ')}`,
    )

  const color = (t: string) => tokens.get(t) ?? ''
  const mal = new Set<string>()
  const mirar = (letra: string, fondo: string, detras: Rgb | null) => {
    const c = rgb(color(letra))
    if (c && detras && contraste(c, detras) < AA) mal.add(`\`${letra}\` sobre \`${fondo}\``)
  }
  // Además del fondo, sus manchas: el texto cae también sobre la más clara.
  const manchas = [...color('--fondo-imagen').matchAll(/#[\da-f]{6}\b/gi)].map((m) => m[0])
  for (const f of [color('--fondo'), ...manchas]) {
    const base = rgb(f)
    if (!base) continue
    for (const letra of ['--texto', '--texto-2', '--texto-3', '--error']) {
      mirar(letra, '--fondo', base)
      mirar(letra, '--superficie', rgb(color('--superficie'), base))
    }
  }
  mirar('--sobre-principal', '--principal', rgb(color('--principal')))
  if (mal.size) r.push(`no se lee bien (el contraste tiene que dar ${AA} o más): ${[...mal].join(', ')}`)
  return r
}

function deMovimiento(texto: string): string[] {
  const r: string[] = []
  const ficha = /^\/\*([\s\S]*?)\*\//.exec(texto)?.[1] ?? ''
  if (!/^ MV-\d+ · \S/.test(ficha)) r.push('empieza con su ficha: `/* MV-n · Nombre`')
  const faltan = ['Grupo:', 'Para qué:', 'Estados:'].filter((c) => !ficha.includes(c))
  if (faltan.length) r.push(`a su ficha le falta ${faltan.map((c) => `\`${c}\``).join(', ')}`)
  else if (!/Estados:.*quieta/.test(ficha)) r.push('en `Estados:` va también `quieta`')
  if (!texto.includes('@media (prefers-reduced-motion: reduce)'))
    r.push('le falta su versión quieta: `@media (prefers-reduced-motion: reduce)`')
  const reglas = texto.replace(/\/\*[\s\S]*?\*\//g, '')
  if (/#[\da-f]{3,8}\b|rgba?\(/i.test(reglas))
    r.push('trae un color escrito: los colores salen de los tokens')
  if (/\b\d+m?s\b/.test(reglas)) r.push('trae una duración escrita: salen de los tokens (`--dur-…`)')
  return r
}

/** Lo que le falta a un archivo de los catálogos de estilos y de movimiento; nada si es de otra entrada. */
export function problemasDeCatalogo(ruta: string, texto: string): string[] {
  const t = texto.replace(/^\uFEFF/, '').replaceAll('\r\n', '\n')
  if (/^diseno\/estilos\/[^/]+\.css$/.test(ruta)) return deEstilo(t)
  if (/^diseno\/movimiento\/[^/]+\.css$/.test(ruta)) return deMovimiento(t)
  return []
}
