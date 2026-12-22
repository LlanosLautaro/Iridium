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
 * código (la iteración que lo sigue, «Enlaces EN-I3:», se saca; «T-202:» no es un frente: se saca, como «T-195 (R-155):»). Lo que sigue, con mayúscula.
 */
export function frenteDe(mensaje: string): { frente: string | null; resto: string } {
  const texto = mensaje.trim()
  const codigo = CODIGO_DELANTE.exec(texto)
  if (codigo) return { frente: null, resto: conMayuscula(texto.slice(codigo[0].length)) }
  const m = /^(\p{L}[\p{L}-]*(?: [\p{L}-]+)??)(?: [A-Z]{1,3}-I\d+)?:\s+/u.exec(texto.split('\n')[0] ?? '')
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
    // Lo que no se vio nunca va plegado con lo de antes, aunque sea de otra línea: el título lo cuenta (T-316).
    const antes =
      !abierta || (!vista.sinVer && abierta === primera && lineaDe(c.version) !== lineaDe(abierta.version))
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
