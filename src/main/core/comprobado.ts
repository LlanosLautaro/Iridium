// Lo comprobado por el evaluador aparte (T-262, D-341). Antes de dejar una prueba, otra IA que no hizo el trabajo recorre
// la app con los criterios de aceptación y saca capturas; lo escribe en un informe, `docs/evidencia/<iteración>.md`, y la
// prueba lo cita en su línea `Comprobado:`. La Bandeja lo muestra al lado de las casillas del usuario, que quedan en lo
// que necesita su ojo o su mundo real. El formato (SKILL.md › Las preguntas › Lo que ya comprobó otra IA):
//
//   # Comprobado — PR-I4 · Lo comprobado en la Bandeja
//   **Quién:** otra IA (un subagente de Claude que no hizo el trabajo)
//   **Fecha:** 2026-12-13
//   **Cómo:** `pnpm e2e tests/e2e/t262-comprobado.spec.ts`, con el motor falso
//   **Gasto:** 52 mil tokens en 9 min · 18 mil tokens en 3 min
//
//   - [x] La tarjeta muestra lo comprobado — `evidencia/PR-I4/tarjeta.png`
//   - [ ] La captura se agranda — falla: no pasa nada al tocarla
//   - [-] Se entiende sin explicación — necesita tu ojo: va en la prueba
//
// `**Gasto:**` (frente Agentes, D-342) dice lo que costó cada pasada del evaluador, separadas por « · » (la segunda vuelta,
// después de arreglar lo que falló): los tokens y los minutos que dice el resultado del subagente. Sirve para medir si el
// evaluador rinde. Si no se pudo saber, `sin medir` y por qué.
//
// Reglas puras: el disco entra de afuera.

/** Cuántas capturas se muestran como mucho en la tarjeta. */
export const TOPE_CAPTURAS = 6

/** `[x]` comprobado y anda; `[ ]` comprobado y falla; `[-]` no se pudo comprobar (necesita al usuario). */
export type EstadoCriterio = 'anda' | 'falla' | 'no'

export interface CriterioComprobado {
  estado: EstadoCriterio
  texto: string
  /** Lo que va después de la raya, sin las capturas; vacío si no dice nada. */
  nota: string
  /** Las capturas, relativas a `docs/` (`evidencia/PR-I4/tarjeta.png`). */
  capturas: string[]
  /** Desde 1, en el informe. */
  linea: number
}

/** Lo que costó una pasada del evaluador. */
export interface PasadaGasto {
  tokens: number
  minutos: number
}

/** Lo que dice `**Gasto:**`: las pasadas, o `sinMedir` con su porqué. */
export interface GastoInforme {
  /** El texto tal cual. */
  texto: string
  pasadas: PasadaGasto[]
  /** Dice «sin medir»: no se pudo saber (Codex sin subagente, un informe de antes de la regla). */
  sinMedir: boolean
  /** Las pasadas sumadas; 0 si no hay. */
  tokens: number
  minutos: number
}

export interface InformeComprobado {
  titulo: string
  /** Lo que dice `**Quién:**`; vacío si falta. */
  quien: string
  /** Lo comprobó otra IA (no dice «la misma IA»). */
  otraIa: boolean
  fecha: string
  como: string
  /** Lo que dice `**Gasto:**`; null si falta o no se entiende. */
  gasto: GastoInforme | null
  criterios: CriterioComprobado[]
}

const IMAGEN = /\.(?:png|jpe?g|webp|gif)$/i

/** Una ruta de `docs/`, sin `docs/` adelante ni `./`. */
export function rutaEnDocs(r: string): string {
  return r
    .trim()
    .replace(/^\.?\//, '')
    .replace(/^docs\//i, '')
}

/** La ruta del informe que cita la línea `Comprobado:` (`evidencia/PR-I4.md`, con o sin comillas); null si no la dice. */
export function informeCitado(linea: string): string | null {
  const m = /`([^`]+\.md)`/.exec(linea) ?? /(\S+\.md)\b/.exec(linea)
  return m?.[1] ? rutaEnDocs(m[1]) : null
}

/** El campo `**Nombre:** valor` del informe; vacío si no está. */
function campo(texto: string, nombre: string): string {
  return new RegExp(`^\\*\\*${nombre}:\\*\\*\\s*(.*)$`, 'im').exec(texto)?.[1]?.trim() ?? ''
}

/** Un número escrito a mano: «52», «52,5», «52.000» (punto de miles) o «1.5». */
function numero(t: string): number {
  const limpio = /^\d{1,3}(?:\.\d{3})+$/.test(t) ? t.replace(/\./g, '') : t.replace(',', '.')
  return Number(limpio)
}

/**
 * Lee `**Gasto:**`: cada pasada «52 mil tokens en 9 min» (o «52000 tokens en 9 min», «1,2 millones de tokens en 20 min»),
 * separadas por « · » o «;», con lo que quiera entre paréntesis («(segunda vuelta)»); o «sin medir (por qué)». Null si
 * está vacío o alguna pasada no se entiende.
 */
export function leerGasto(texto: string): GastoInforme | null {
  const t = texto.trim()
  if (!t) return null
  if (/^sin\s+medir\b/i.test(t)) return { texto: t, pasadas: [], sinMedir: true, tokens: 0, minutos: 0 }
  const pasadas: PasadaGasto[] = []
  for (const parte of t.split(/\s+·\s+|\s*;\s*/)) {
    const sin = parte.replace(/\([^)]*\)/g, ' ').trim()
    const m =
      /^([\d.,]+)\s*(mil|millones?\s+de|millón\s+de)?\s*tokens?\s+en\s+([\d.,]+)\s*(?:min|minutos?)\b/i.exec(
        sin,
      )
    if (!m?.[1] || !m[3]) return null
    const escala = !m[2] ? 1 : /^mil$/i.test(m[2]) ? 1000 : 1_000_000
    const tokens = Math.round(numero(m[1]) * escala)
    const minutos = numero(m[3])
    if (!Number.isFinite(tokens) || !Number.isFinite(minutos)) return null
    pasadas.push({ tokens, minutos })
  }
  return {
    texto: t,
    pasadas,
    sinMedir: false,
    tokens: pasadas.reduce((s, p) => s + p.tokens, 0),
    minutos: pasadas.reduce((s, p) => s + p.minutos, 0),
  }
}

/** Lee el informe del evaluador. Tolera lo que no entiende: lo deja afuera. */
export function leerInforme(texto: string): InformeComprobado {
  const lineas = texto.split(/\r?\n/)
  const titulo = (lineas.find((l) => /^#\s/.test(l)) ?? '').replace(/^#\s+/, '').trim()
  const quien = campo(texto, 'Quién')
  const criterios: CriterioComprobado[] = []
  lineas.forEach((l, i) => {
    const m = /^[-*+]\s+\[([ xX-])\]\s+(.+)$/.exec(l.trim())
    if (!m?.[2]) return
    const estado: EstadoCriterio = m[1] === '-' ? 'no' : m[1] === ' ' ? 'falla' : 'anda'
    const capturas: string[] = []
    // Cada captura se cambia por una marca, que se saca con lo que la unía al resto («, », « y »).
    const sin = m[2]
      .replace(/`([^`]+)`/g, (todo, r: string) => {
        if (!IMAGEN.test(r.trim())) return todo
        capturas.push(rutaEnDocs(r))
        return '\uE000'
      })
      .replace(/(?:\s*(?:,|;|\sy)\s*)?\uE000/g, '')
    const [antes = '', ...despues] = sin.split(/\s+—\s*/)
    const nota = despues
      .join(' — ')
      .replace(/\s{2,}/g, ' ')
      .trim()
    criterios.push({ estado, texto: antes.trim(), nota, capturas, linea: i + 1 })
  })
  return {
    titulo,
    quien,
    otraIa: quien !== '' && !/misma\s+IA/i.test(quien),
    fecha: campo(texto, 'Fecha'),
    como: campo(texto, 'Cómo'),
    gasto: leerGasto(campo(texto, 'Gasto')),
    criterios,
  }
}

/** La novedad del framework que pide `**Gasto:**` en cada informe: desde que el proyecto está al día con ella, falta. */
export const NOVEDAD_GASTO = {
  fecha: '2026-12-13',
  titulo: 'El informe del evaluador anota cuánto gastó',
}

/**
 * Lo que el control le pide a un informe: quién, al menos un criterio, el porqué de lo que no anda, las capturas que
 * existen y un `**Gasto:**` que se entienda (que falte solo se marca con `pideGasto`: el proyecto al día con su novedad).
 */
export function avisosDeInforme(
  texto: string,
  existe: (rutaEnDocs: string) => boolean,
  pideGasto = true,
): { linea: number | null; texto: string }[] {
  const inf = leerInforme(texto)
  const avisos: { linea: number | null; texto: string }[] = []
  if (!inf.quien)
    avisos.push({
      linea: null,
      texto:
        'falta «**Quién:**»: otra IA (cuál) o «la misma IA» si no se pudo abrir otra, para que el usuario sepa cuánto confiar',
    })
  const gasto = campo(texto, 'Gasto')
  if (!gasto) {
    if (pideGasto)
      avisos.push({
        linea: null,
        texto:
          'falta «**Gasto:**»: lo que costó cada pasada del evaluador, `52 mil tokens en 9 min` (las vueltas separadas por « · »), o `sin medir` y por qué',
      })
  } else if (!inf.gasto)
    avisos.push({
      linea: null,
      texto: `«**Gasto:** ${gasto}» no se entiende: cada pasada \`52 mil tokens en 9 min\`, separadas por « · », o \`sin medir\` y por qué`,
    })
  if (!inf.criterios.length)
    avisos.push({
      linea: null,
      texto: 'no tiene criterios: uno por renglón, `- [x] Lo que se comprobó — `evidencia/…/captura.png``',
    })
  for (const c of inf.criterios) {
    if (c.estado !== 'anda' && !c.nota)
      avisos.push({
        linea: c.linea,
        texto:
          c.estado === 'falla'
            ? 'un criterio que falla dice qué pasó después de la raya: `- [ ] … — falla: …`'
            : 'un criterio sin comprobar dice por qué después de la raya: `- [-] … — necesita tu ojo` (o tu celular, tu cuenta…)',
      })
    for (const r of c.capturas)
      if (!existe(r))
        avisos.push({
          linea: c.linea,
          texto: `la captura \`${r}\` no está en \`docs/evidencia/\`: corrige la ruta o sácala`,
        })
  }
  return avisos
}
