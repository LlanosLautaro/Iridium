// Las novedades de cada proyecto en el disco (frente Novedades, NV-I2, D-253): `novedades-proyectos.json` en los datos de
// Iridium, de esta PC (lo visto es de cada PC y no viaja). Por proyecto, el último commit visto y los commits del avance
// solo. Lee el `git log` del proyecto y, para saber qué se hizo acá, su reflog y el de las ramas `paralelo/…`. Nada se
// escribe en el repositorio del proyecto.
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { z } from 'zod'
import {
  armarNovedadesProyecto,
  type CommitProyecto,
  hechosDesde,
  hechosEnReflog,
  type NovedadesProyecto,
  type Visto,
} from '../../compartido/novedades'
import { correr, tieneRepo } from './git'
import { escribirAtomico, leerDatos } from './escritura'

/** Cuántos commits se leen del proyecto. */
export const COMMITS_LEIDOS = 200
/** Cuántos commits del avance solo se recuerdan por proyecto (los más nuevos). */
export const SOLA_ANOTADOS = 500

const REGISTRO = '\x1e'
const CAMPO = '\x1f'

const Entrada = z.object({
  visto: z.object({ commit: z.string(), fecha: z.number() }).nullable(),
  sola: z.array(z.string()),
})
const Archivo = z.object({ version: z.literal(1), proyectos: z.record(z.string(), Entrada) })
type Datos = z.infer<typeof Archivo>

/** La clave de un proyecto: su ruta entera, en minúsculas y con `\` (Windows las escribe de varias formas). */
export function claveDe(ruta: string): string {
  return resolve(ruta)
    .replace(/[\\/]+/g, '\\')
    .replace(/\\$/, '')
    .toLowerCase()
}

/** `git log` con los archivos de cada commit: hash, fecha, mensaje entero y, debajo, los archivos. */
export function commitsDe(salida: string): CommitProyecto[] {
  const commits: CommitProyecto[] = []
  for (const bloque of salida.split(REGISTRO)) {
    const [commit, ct, mensaje, resto] = bloque.split(CAMPO)
    if (!commit || !ct) continue
    commits.push({
      commit: commit.trim(),
      fecha: Number(ct) * 1000,
      mensaje: (mensaje ?? '').trim(),
      archivos: (resto ?? '')
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
    })
  }
  return commits
}

/** Los últimos commits de la rama actual; vacío sin commits. */
export async function leerCommits(proyecto: string): Promise<CommitProyecto[]> {
  const salida = await correr(
    proyecto,
    ['log', `-n${COMMITS_LEIDOS}`, `--format=${REGISTRO}%H${CAMPO}%ct${CAMPO}%B${CAMPO}`, '--name-only'],
    [0, 128],
  ).catch(() => '')
  return commitsDe(salida)
}

/** Los commits hechos en esta PC: el reflog de HEAD y el de las ramas `paralelo/…` que sigan (D-254 › 11). */
export async function leerHechosAca(proyecto: string): Promise<string[]> {
  const reflog = (ref: string) =>
    correr(proyecto, ['reflog', 'show', '--format=%H%x09%gs', ref], [0, 128]).catch(() => '')
  const ramas = (
    await correr(proyecto, ['for-each-ref', '--format=%(refname)', 'refs/heads/paralelo/']).catch(() => '')
  )
    .split('\n')
    .map((r) => r.trim())
    .filter(Boolean)
  const salidas = await Promise.all([reflog('HEAD'), ...ramas.map(reflog)])
  return salidas.flatMap(hechosEnReflog)
}

/** Los commits hechos en esa carpeta (el proyecto o una copia) desde `desde` (ms): los de un turno del avance solo. */
export async function leerHechosDesde(carpeta: string, desde: number): Promise<string[]> {
  const salida = await correr(carpeta, ['reflog', '--date=unix', '--format=%H%x09%gd%x09%gs']).catch(() => '')
  return hechosDesde(salida, desde)
}

export interface DepsNovedadesProyectos {
  /** `novedades-proyectos.json`. */
  archivo: string
  /** Los commits de las copias en paralelo ya juntados con este proyecto (`copias.json` › `hechos`). */
  hechosDeCopias?: (proyecto: string) => Promise<string[]>
}

export function archivoNovedadesProyectos(d: DepsNovedadesProyectos) {
  // Una escritura a la vez: el avance solo y la ventana pueden anotar juntos.
  let cola: Promise<unknown> = Promise.resolve()
  const leer = async (): Promise<Datos> =>
    (await leerDatos(d.archivo, (t) => Archivo.parse(JSON.parse(t)))) ?? { version: 1, proyectos: {} }
  const cambiar = (f: (datos: Datos) => void): Promise<void> => {
    const hecho = cola.then(async () => {
      const datos = await leer()
      f(datos)
      // Lo de un proyecto que ya no está se limpia.
      for (const clave of Object.keys(datos.proyectos)) if (!existsSync(clave)) delete datos.proyectos[clave]
      await mkdir(dirname(d.archivo), { recursive: true })
      await escribirAtomico(d.archivo, `${JSON.stringify(datos, null, 2)}\n`)
    })
    cola = hecho.catch(() => {})
    return hecho
  }
  const entrada = (datos: Datos, proyecto: string) => {
    const clave = claveDe(proyecto)
    const e = datos.proyectos[clave] ?? { visto: null, sola: [] }
    datos.proyectos[clave] = e
    return e
  }

  return {
    /**
     * Las novedades del proyecto, con lo no visto; null sin repositorio o sin commits. La primera vez se anota lo de
     * ahora como visto, sin resaltar nada.
     */
    async leer(proyecto: string): Promise<NovedadesProyecto | null> {
      if (!(await tieneRepo(proyecto))) return null
      const commits = await leerCommits(proyecto)
      const ultimo = commits[0]
      if (!ultimo) return null
      const guardado = (await leer()).proyectos[claveDe(proyecto)]
      let visto: Visto | null = guardado?.visto ?? null
      if (!visto) {
        visto = { commit: ultimo.commit, fecha: ultimo.fecha }
        const v = visto
        await cambiar((datos) => {
          const e = entrada(datos, proyecto)
          if (!e.visto) e.visto = v
        }).catch(() => {})
      }
      const [hechos, deCopias] = await Promise.all([
        leerHechosAca(proyecto),
        d.hechosDeCopias?.(proyecto).catch(() => []) ?? Promise.resolve([]),
      ])
      return armarNovedadesProyecto({
        commits,
        visto,
        aca: new Set([...hechos, ...deCopias]),
        sola: new Set(guardado?.sola ?? []),
      })
    },
    /** Al abrir la sección: lo de ahora queda visto (mientras se mira sigue resaltado; la próxima vez, no). */
    async vistas(proyecto: string): Promise<void> {
      const ultimo = (await leerCommits(proyecto))[0]
      if (!ultimo) return
      await cambiar((datos) => {
        entrada(datos, proyecto).visto = { commit: ultimo.commit, fecha: ultimo.fecha }
      })
    },
    /**
     * Al terminar un turno del avance solo: sus commits (los de `carpeta`, el proyecto o su copia, desde `desde`) van a
     * la lista `sola` del proyecto. Devuelve cuántos anotó.
     */
    async anotarSola(proyecto: string, carpeta: string, desde: number): Promise<number> {
      if (!(await tieneRepo(carpeta))) return 0
      const nuevos = await leerHechosDesde(carpeta, desde)
      if (nuevos.length === 0) return 0
      await cambiar((datos) => {
        const e = entrada(datos, proyecto)
        const sola = e.sola.filter((h) => !nuevos.includes(h))
        e.sola = [...sola, ...nuevos].slice(-SOLA_ANOTADOS)
      })
      return nuevos.length
    },
  }
}

export type NovedadesProyectos = ReturnType<typeof archivoNovedadesProyectos>
