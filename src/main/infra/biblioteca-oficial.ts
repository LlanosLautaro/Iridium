// ¿Es esta la PC que publica la Biblioteca? (T-433, D-470). Las señales son las de Publicar (D-450): acá se arma Iridium
// y git tiene la sesión de la cuenta dueña del repositorio. Publicar puede faltar un rato si git no contesta; esto no: una
// lectura fallida al abrir traería de vuelta «Hay una versión nueva». Por eso lo último que se supo queda anotado en los
// datos de Iridium, y sin poder leer las cuentas vale eso.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { esDuenoDelCatalogo } from '../core/tienda'

/** Al lado de la última publicada (`biblioteca-guardada.ts`): está solo en la PC que publica. */
export const ARCHIVO_OFICIAL = 'oficial.json'

export interface ParaOficial {
  /** Dónde queda anotado. */
  archivo: string
  /** En esta PC se arma Iridium. */
  seArmaAca: boolean
  /** `dueño/repo` de Iridium; null si esta Iridium no se actualiza de GitHub (en desarrollo): vale lo anotado. */
  repo: string | null
  /** Las cuentas con sesión en git; ninguna también es que no se pudieron leer. */
  cuentas: () => Promise<string[]>
  registrar: (t: string) => void
  /** Entre un intento y otro, cuando no hay nada anotado. */
  espera?: number
}

const INTENTOS = 3

async function mirar(o: ParaOficial): Promise<boolean> {
  if (!o.seArmaAca) return false
  const anotado = await readFile(o.archivo, 'utf8').then(
    (t) => {
      try {
        return (JSON.parse(t) as { repo?: unknown }).repo
      } catch {
        return null
      }
    },
    () => null,
  )
  if (!o.repo) return typeof anotado === 'string'
  const era = anotado === o.repo
  let cuentas: string[] = []
  // Sin nada anotado, la primera respuesta decide: se insiste un poco antes de darla por perdida.
  for (let vez = 1; vez <= (era ? 1 : INTENTOS) && !cuentas.length; vez++) {
    if (vez > 1) await new Promise((r) => setTimeout(r, o.espera ?? 1000))
    cuentas = await o.cuentas().catch(() => [])
  }
  if (!cuentas.length) return era
  const es = esDuenoDelCatalogo(o.repo, cuentas) !== null
  if (es === era) return es
  try {
    if (es) {
      await mkdir(dirname(o.archivo), { recursive: true })
      await writeFile(o.archivo, `${JSON.stringify({ repo: o.repo })}\n`, { flush: true })
    } else await rm(o.archivo, { force: true })
  } catch (e) {
    o.registrar(`Biblioteca: no se pudo anotar si esta PC la publica — ${e instanceof Error ? e.message : e}`)
  }
  return es
}

/** Lo averigua una vez por corrida, la primera que se pregunta. */
export function bibliotecaOficial(o: ParaOficial): () => Promise<boolean> {
  let sabido: Promise<boolean> | null = null
  return () => {
    sabido ??= mirar(o)
    return sabido
  }
}
