// Lo comprobado por el evaluador aparte (T-262, D-341). Antes de dejar una prueba, otra IA que no hizo el trabajo recorre
// la app con los criterios de aceptación y saca capturas; lo escribe en un informe, `docs/evidencia/<iteración>.md`, y la
// prueba lo cita en su línea `Comprobado:`. La Bandeja lo muestra al lado de las casillas del usuario, que quedan en lo
// que necesita su ojo o su mundo real. El formato (SKILL.md › Las preguntas › Lo que ya comprobó otra IA):
//
//   # Comprobado — PR-I4 · Lo comprobado en la Bandeja
//   **Quién:** otra IA (un subagente de Claude que no hizo el trabajo)
//   **Fecha:** 2026-12-13
//   **Cómo:** `pnpm e2e tests/e2e/t262-comprobado.spec.ts`, con el motor falso
//
//   - [x] La tarjeta muestra lo comprobado — `evidencia/PR-I4/tarjeta.png`
//   - [ ] La captura se agranda — falla: no pasa nada al tocarla
//   - [-] Se entiende sin explicación — necesita tu ojo: va en la prueba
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

export interface InformeComprobado {
  titulo: string
  /** Lo que dice `**Quién:**`; vacío si falta. */
  quien: string
  /** Lo comprobó otra IA (no dice «la misma IA»). */
  otraIa: boolean
  fecha: string
  como: string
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
    criterios,
  }
}

/** Lo que el control le pide a un informe: quién, al menos un criterio, el porqué de lo que no anda y las capturas que existen. */
export function avisosDeInforme(
  texto: string,
  existe: (rutaEnDocs: string) => boolean,
): { linea: number | null; texto: string }[] {
  const inf = leerInforme(texto)
  const avisos: { linea: number | null; texto: string }[] = []
  if (!inf.quien)
    avisos.push({
      linea: null,
      texto:
        'falta «**Quién:**»: otra IA (cuál) o «la misma IA» si no se pudo abrir otra, para que el usuario sepa cuánto confiar',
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
