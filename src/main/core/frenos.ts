// Un juntado frenado por algo que no se resuelve solo (E-185): cambios sin guardar en git, otra rama, git que falla. Sin
// disco: desde cuándo cuenta, cómo se agrupan los que frena lo mismo y cómo se dicen. Se anota en su copia
// (`copias.json`), así al reabrir Iridium se sabe desde cuándo sigue.

/** Desde cuánto un juntado que no se puede hacer es un freno y se avisa. Menos es una espera normal. */
export const FRENO_MS = 10 * 60_000

/**
 * `proyecto`: su carpeta tiene sin guardar algo que trae la copia. `copia`: lo mismo, en la copia. `rama`: el proyecto
 * está en otra rama. `git`: lo demás, con lo que dijo git (o el disco).
 */
export type TipoFreno = 'proyecto' | 'copia' | 'rama' | 'git'

export interface FrenoCopia {
  desde: number
  tipo: TipoFreno
  motivo: string
  /** Los que faltan guardar, si es eso. */
  archivos: string[]
}

export interface Freno extends FrenoCopia {
  proyecto: string
  frente: string
  carpeta: string
  encargo?: string
}

const TIPOS: readonly string[] = ['proyecto', 'copia', 'rama', 'git'] satisfies TipoFreno[]

/** Lo guardado en `copias.json`; null si no se entiende. */
export function leerFreno(v: unknown): FrenoCopia | null {
  const f = v as Record<string, unknown> | undefined
  if (!f || typeof f !== 'object' || typeof f.desde !== 'number' || !Number.isFinite(f.desde)) return null
  if (!TIPOS.includes(f.tipo as string) || typeof f.motivo !== 'string') return null
  return {
    desde: f.desde,
    tipo: f.tipo as TipoFreno,
    motivo: f.motivo,
    archivos: Array.isArray(f.archivos) ? f.archivos.filter((a) => typeof a === 'string') : [],
  }
}

/** Si ya pasó el tiempo de una espera normal. */
export const yaEsFreno = (f: Pick<FrenoCopia, 'desde'>, ahora: number): boolean => ahora - f.desde >= FRENO_MS

/** Los que frena lo mismo se avisan juntos: lo del proyecto es uno; lo de una copia, de esa copia. */
export const grupoDeFreno = (f: Freno): string => (f.tipo === 'copia' ? `copia:${f.frente}` : f.tipo)

export function porGrupo(frenos: readonly Freno[]): Map<string, Freno[]> {
  const salen = new Map<string, Freno[]>()
  for (const f of frenos) {
    const k = grupoDeFreno(f)
    salen.set(k, [...(salen.get(k) ?? []), f])
  }
  return salen
}

const nombrar = (xs: readonly string[]) =>
  xs.length > 5 ? `${xs.slice(0, 5).join(', ')} y ${xs.length - 5} más` : xs.join(', ')

/** Por qué no se junta, para seguir a «porque». `fs`: los del mismo grupo. */
export function porQueFrena(fs: readonly Freno[]): string {
  const f = fs[0]
  if (!f) return ''
  const archivos = [...new Set(fs.flatMap((x) => x.archivos))]
  const cuales = archivos.length ? ` (${nombrar(archivos)})` : ''
  if (f.tipo === 'proyecto') return `hay cambios sin guardar en git en la carpeta del proyecto${cuales}`
  if (f.tipo === 'copia') return `la copia del frente ${f.frente} tiene cambios sin guardar en git${cuales}`
  if (f.tipo === 'rama') return f.motivo.replace(/^E/, 'e')
  return `algo falló al juntarlo: ${f.motivo.replace(/\.+$/, '')}`
}

/** Qué puede hacer el usuario. Iridium no guarda ni deshace nada por su cuenta. */
export function comoSoltarFreno(tipo: TipoFreno): string {
  if (tipo === 'proyecto') return 'Pídele a la IA del proyecto que los guarde en git.'
  if (tipo === 'copia') return 'Pídele a la IA de ese frente que los guarde en git.'
  if (tipo === 'rama') return 'Pídele a la IA del proyecto que vuelva a esa rama.'
  return 'Iridium sigue probando. Pídele a la IA del proyecto que lo mire.'
}

/** «Frenado porque…», en el renglón de un encargo o de un frente. */
export const textoDeFreno = (f: Freno): string => `Frenado porque ${porQueFrena([f])}`

/** A quiénes frena: «2 encargos», «1 encargo y el frente mapa». */
export function aQuienesFrena(encargos: number, frentes: readonly string[]): string {
  const partes = [
    ...(encargos ? [encargos === 1 ? '1 encargo' : `${encargos} encargos`] : []),
    ...(frentes.length === 1 ? [`el frente ${frentes[0]}`] : []),
    ...(frentes.length > 1 ? [`${frentes.length} frentes`] : []),
  ]
  const t = partes.join(' y ')
  return t.charAt(0).toUpperCase() + t.slice(1)
}
