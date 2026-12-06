// Las novedades de Iridium (frente Novedades, NV-I1, D-192, D-251, D-253): el changelog de Ajustes › Acerca de. Lo
// que trae cada versión son sus commits: la versión lleva los últimos que cambian la app (`__ARMADO__.cambios`), así la
// copia instalada de la otra PC, sin el repositorio, también lo sabe. Se agrupan por las versiones que se abrieron en
// esta PC; lo más viejo, por línea (1.7, 1.6…). Lo no visto: lo más nuevo que el último commit visto acá.
import { primeraFrase } from './versiones'

/** Un commit de la versión armada. `fecha` en ms; `version`, el número que se armaría en ese commit (D-182). */
export interface CambioArmado {
  commit: string
  fecha: number
  mensaje: string
  version: string
}

/** El último commit que se vio en esta PC (`novedades.json`). */
export interface Visto {
  commit: string
  fecha: number
}

/** Una versión que se abrió en esta PC (`novedades.json` v2). */
export interface VersionAbierta {
  version: string
  commit: string
  fecha: number
}

/** Un cambio como lo muestra Acerca de. */
export interface CambioVista {
  commit: string
  /** Lo que va antes de «:» en la primera línea, si son una o dos palabras («OpenAI», «En paralelo»). */
  frente: string | null
  /** La primera frase, sin el frente; el mensaje entero va al pasar el mouse. */
  frase: string
  mensaje: string
  sinVer: boolean
}

/** Una fila plegable: una versión abierta en esta PC o, en «Versiones anteriores», una línea entera (`1.7`). */
export interface GrupoDeCambios {
  version: string
  /** Cuándo se abrió (una versión) o la del cambio más nuevo (una línea). */
  fecha: number
  cambios: CambioVista[]
}

export interface Changelog {
  /** Las abiertas en esta PC con cambios propios, la más nueva primero. */
  versiones: GrupoDeCambios[]
  /** Lo anterior a la primera abierta, por línea, la más nueva primero. */
  anteriores: GrupoDeCambios[]
  sinVer: number
}

/** Dos códigos cortos del mismo commit pueden tener distinto largo. */
const mismo = (a: string, b: string) => a.length > 0 && b.length > 0 && (a.startsWith(b) || b.startsWith(a))

/** `1.9.12` → [1, 9, 12], para compararlos como números. */
function partes(version: string): number[] {
  return version.split('.').map((n) => Number.parseInt(n, 10) || 0)
}

export function compararVersiones(a: string, b: string): number {
  const x = partes(a)
  const y = partes(b)
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0)
    if (d !== 0) return d
  }
  return 0
}

/** La línea de una versión: `1.9.12` → `1.9`. */
export const lineaDe = (version: string) => version.split('.').slice(0, 2).join('.')

/** Un código del proyecto (`T-202`, `NV-I1`, `D-85`) al principio, con sus códigos entre paréntesis y sus «:». */
const CODIGO_DELANTE = /^[A-Z]{1,3}-[A-Z]?\d+(?: \([^)]*\))?:\s+/

/** La primera letra en mayúscula: lo que sigue a «Frente:» empieza en minúscula. */
const conMayuscula = (t: string) => t.charAt(0).toLocaleUpperCase('es') + t.slice(1)

/**
 * El frente de un mensaje: lo de antes de «:» en la primera línea, si son una o dos palabras sin paréntesis ni un
 * código («T-202:» no es un frente: se saca, como «T-195 (R-155):»). Lo que sigue, con mayúscula.
 */
export function frenteDe(mensaje: string): { frente: string | null; resto: string } {
  const texto = mensaje.trim()
  const codigo = CODIGO_DELANTE.exec(texto)
  if (codigo) return { frente: null, resto: conMayuscula(texto.slice(codigo[0].length)) }
  const m = /^(\p{L}[\p{L}-]*(?: [\p{L}-]+)?):\s+/u.exec(texto.split('\n')[0] ?? '')
  if (!m?.[1]) return { frente: null, resto: texto }
  return { frente: m[1], resto: conMayuscula(texto.slice(m[0].length)) }
}

/**
 * Los commits más nuevos que `visto`. Sin `visto` (la primera vez en esta PC), ninguno: no hay con qué comparar. Si
 * `visto` no está en la lista (pasaron más commits de los que trae), los más nuevos que su fecha; una versión más vieja
 * (`pnpm volver`) no trae nada nuevo.
 */
export function sinVerDesde(cambios: readonly CambioArmado[], visto: Visto | null): Set<string> {
  if (!visto) return new Set()
  const i = cambios.findIndex((c) => mismo(c.commit, visto.commit))
  const nuevos = i >= 0 ? cambios.slice(0, i) : cambios.filter((c) => c.fecha > visto.fecha)
  return new Set(nuevos.map((c) => c.commit))
}

/**
 * El changelog: cada cambio va en la primera versión abierta en esta PC que lo trae (la de su número o una posterior);
 * la más vieja de las abiertas se queda con los de su línea, y lo de antes va por línea a «Versiones anteriores». Una
 * versión sin cambios propios (la armaron de nuevo, o solo trajo documentos) no aparece.
 */
export function armarChangelog(o: {
  cambios: readonly CambioArmado[]
  abiertas: readonly VersionAbierta[]
  visto: Visto | null
}): Changelog {
  const sinVer = sinVerDesde(o.cambios, o.visto)
  const abiertas = [...o.abiertas].sort((a, b) => compararVersiones(a.version, b.version))
  const primera = abiertas[0]
  const versiones = new Map<string, GrupoDeCambios>()
  const anteriores = new Map<string, GrupoDeCambios>()
  for (const c of o.cambios) {
    const { frente, resto } = frenteDe(c.mensaje)
    const vista: CambioVista = {
      frente,
      frase: primeraFrase(resto),
      commit: c.commit,
      mensaje: c.mensaje,
      sinVer: sinVer.has(c.commit),
    }
    // Más nuevo que todas las abiertas (la de ahora se armó con un número viejo, como en modo desarrollo): lo trae la
    // más nueva.
    const abierta = abiertas.find((a) => compararVersiones(a.version, c.version) >= 0) ?? abiertas.at(-1)
    const antes = !abierta || (abierta === primera && lineaDe(c.version) !== lineaDe(abierta.version))
    if (antes) {
      // Sin número, va con los anteriores.
      const linea = lineaDe(c.version) || '—'
      const g = anteriores.get(linea) ?? { version: linea, fecha: c.fecha, cambios: [] }
      g.cambios.push(vista)
      anteriores.set(linea, g)
    } else if (abierta) {
      const g = versiones.get(abierta.version) ?? {
        version: abierta.version,
        fecha: abierta.fecha,
        cambios: [],
      }
      g.cambios.push(vista)
      versiones.set(abierta.version, g)
    }
  }
  const porVersion = (a: GrupoDeCambios, b: GrupoDeCambios) => compararVersiones(b.version, a.version)
  return {
    versiones: [...versiones.values()].sort(porVersion),
    anteriores: [...anteriores.values()].sort(porVersion),
    sinVer: sinVer.size,
  }
}

// ── Las novedades de un proyecto (NV-I2, D-251, D-253) ──────────────────────────────────────────────────────────────
// Lo que cambió en el proyecto, de su `git log`. De quién es cada commit sale de esta PC: lo hecho acá tiene su entrada
// `commit…` en el reflog (o se juntó desde una copia en paralelo); lo del avance solo lo anota Iridium al terminar su
// turno; lo demás vino de la otra PC. Sin ver queda lo más nuevo que lo visto que no pasó delante tuyo: lo del avance
// solo y lo de la otra PC (la C de Q-375).

/** Un commit del proyecto, como lo lee el proceso principal. `fecha` en ms. */
export interface CommitProyecto {
  commit: string
  fecha: number
  mensaje: string
  archivos: string[]
}

/** `aca`: tu chat o vos a mano en esta PC; `sola`: el avance solo; `otra-pc`: llegó de GitHub. */
export type QuienHizo = 'aca' | 'sola' | 'otra-pc'

export interface CambioProyecto {
  commit: string
  fecha: number
  frente: string | null
  frase: string
  mensaje: string
  quien: QuienHizo
  sinVer: boolean
  /** El mensaje entero en HTML, con los códigos y las citas del proyecto como enlaces (los de la conversación). */
  html?: string
}

export interface NovedadesProyecto {
  /** Del más nuevo al más viejo. */
  cambios: CambioProyecto[]
  sinVer: number
}

/** Un commit que solo trae respuestas (`docs/respuestas/`): las escribiste vos y no son una novedad. */
export function soloRespuestas(archivos: readonly string[]): boolean {
  return archivos.length > 0 && archivos.every((a) => a.startsWith('docs/respuestas/'))
}

/**
 * Los commits hechos en esta PC según un reflog (`%H<tab>%gs`): los de `commit…` (también amend y merge), `cherry-pick`
 * y `rebase`. Lo que llegó de GitHub entra por `merge`, `pull`, `reset` o un avance rápido, sin esa entrada.
 */
export function hechosEnReflog(salida: string): string[] {
  const hechos: string[] = []
  for (const linea of salida.split('\n')) {
    const [hash, que] = linea.split('\t')
    if (!hash || !que) continue
    if (/^(commit|cherry-pick|rebase)\b/.test(que)) hechos.push(hash.trim())
  }
  return hechos
}

/**
 * Los commits del avance solo en un reflog con fechas (`%H<tab>%gd<tab>%gs` con `--date=unix`): los hechos acá desde
 * que empezó su conversación (`desde`, en ms).
 */
export function hechosDesde(salida: string, desde: number): string[] {
  const hechos: string[] = []
  for (const linea of salida.split('\n')) {
    const [hash, cuando, que] = linea.split('\t')
    if (!hash || !cuando || !que) continue
    const s = Number(/@\{(\d+)\}/.exec(cuando)?.[1])
    // El reflog guarda segundos: cuenta desde el segundo en que empezó.
    if (!Number.isFinite(s) || s < Math.floor(desde / 1000)) continue
    if (/^(commit|cherry-pick|rebase)\b/.test(que)) hechos.push(hash.trim())
  }
  return hechos
}

/**
 * Las novedades de un proyecto: sin las respuestas, con quién hizo cada commit y lo no visto. Sin `visto` (la primera
 * vez), nada sin ver; si `visto` no está en la lista (un `reset`, otra rama), lo más nuevo que su fecha.
 */
export function armarNovedadesProyecto(o: {
  commits: readonly CommitProyecto[]
  visto: Visto | null
  /** Los commits hechos en esta PC (el reflog y lo juntado de las copias en paralelo). */
  aca: ReadonlySet<string>
  /** Los del avance solo. */
  sola: ReadonlySet<string>
}): NovedadesProyecto {
  const i = o.visto ? o.commits.findIndex((c) => mismo(c.commit, o.visto?.commit ?? '')) : -1
  const nuevo = (c: CommitProyecto, n: number) =>
    o.visto !== null && (i >= 0 ? n < i : c.fecha > o.visto.fecha)
  const cambios: CambioProyecto[] = []
  o.commits.forEach((c, n) => {
    if (soloRespuestas(c.archivos)) return
    const quien: QuienHizo = o.sola.has(c.commit) ? 'sola' : o.aca.has(c.commit) ? 'aca' : 'otra-pc'
    const { frente, resto } = frenteDe(c.mensaje)
    cambios.push({
      commit: c.commit,
      fecha: c.fecha,
      frente,
      frase: primeraFrase(resto),
      mensaje: c.mensaje.trim(),
      quien,
      sinVer: quien !== 'aca' && nuevo(c, n),
    })
  })
  return { cambios, sinVer: cambios.filter((c) => c.sinVer).length }
}

/** Un día por bloque, del más nuevo al más viejo (`AAAA-MM-DD` del día local). */
export function porDia(cambios: readonly CambioProyecto[]): { dia: string; cambios: CambioProyecto[] }[] {
  const dias: { dia: string; cambios: CambioProyecto[] }[] = []
  for (const c of cambios) {
    const f = new Date(c.fecha)
    const dia = `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`
    const ultimo = dias.at(-1)
    if (ultimo?.dia === dia) ultimo.cambios.push(c)
    else dias.push({ dia, cambios: [c] })
  }
  return dias
}
