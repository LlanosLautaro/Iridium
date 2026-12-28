// `informes.json` en los datos de Iridium (T-389): por proyecto, hasta dónde llegó el último informe y los últimos que
// recibió el usuario. Y lo que se lee del disco para armar uno: los commits y los pasos del avance solo.
import { copyFile, mkdir, readFile, stat } from 'node:fs/promises'
import { dirname } from 'node:path'
import { z } from 'zod'
import { claveDeRuta } from '../../compartido/novedades-proyecto'
import type { Commits, DeProyecto } from '../core/informe'
import { escribirAtomico } from './escritura'
import { correr, tieneRepo } from './git'

const Codigos = z.array(z.string()).nullable()
const Archivo = z.object({
  version: z.literal(1),
  proyectos: z.record(
    z.string(),
    z.object({
      marca: z
        .object({
          hasta: z.number(),
          commit: z.string().nullable(),
          hechos: Codigos,
          decisiones: Codigos,
          preguntas: Codigos,
          pasos: z.array(z.number()),
        })
        .nullable(),
      informes: z.array(
        z.object({
          n: z.number(),
          desde: z.number(),
          hasta: z.number(),
          primero: z.literal(true).optional(),
          lista: z.string(),
          respuesta: z.string(),
        }),
      ),
    }),
  ),
})
type Datos = z.infer<typeof Archivo>

const noEsta = (e: unknown) => (e as NodeJS.ErrnoException).code === 'ENOENT'

export class ArchivoInformes {
  private fila: Promise<unknown> = Promise.resolve()

  constructor(readonly archivo: string) {}

  /** Uno que no se pudo leer tira: darlo por vacío perdería la marca. Uno dañado se aparta en `.roto`. */
  private async cargar(): Promise<Datos> {
    let texto: string
    try {
      texto = await readFile(this.archivo, 'utf8')
    } catch (e) {
      if (noEsta(e)) return { version: 1, proyectos: {} }
      throw e
    }
    try {
      return Archivo.parse(JSON.parse(texto))
    } catch {
      await copyFile(this.archivo, `${this.archivo}.roto`)
      return { version: 1, proyectos: {} }
    }
  }

  async de(proyecto: string): Promise<DeProyecto> {
    const r = this.fila.then(() => this.cargar())
    this.fila = r.catch(() => {})
    return ((await r).proyectos[claveDeRuta(proyecto)] as DeProyecto) ?? { marca: null, informes: [] }
  }

  cambiar(proyecto: string, cambio: (d: DeProyecto) => DeProyecto): Promise<void> {
    const r = this.fila.then(async () => {
      const datos = await this.cargar()
      const clave = claveDeRuta(proyecto)
      const antes = (datos.proyectos[clave] as DeProyecto) ?? { marca: null, informes: [] }
      datos.proyectos[clave] = cambio(antes) as Datos['proyectos'][string]
      await mkdir(dirname(this.archivo), { recursive: true })
      await escribirAtomico(this.archivo, `${JSON.stringify(datos, null, 2)}\n`)
    })
    this.fila = r.catch(() => {})
    return r
  }
}

/** Si ese archivo de datos se dañó y empezó de nuevo después de `desde`. */
export const seRompioDesde = (archivo: string, desde: number): Promise<boolean> =>
  stat(`${archivo}.roto`).then(
    (s) => s.mtimeMs > desde,
    () => false,
  )

/** Tira si el archivo está y no se puede leer o no se entiende: quien lo usa de costumbre lo daría por vacío. */
export async function comprobarJson(archivo: string): Promise<void> {
  try {
    JSON.parse(await readFile(archivo, 'utf8'))
  } catch (e) {
    if (!noEsta(e)) throw e
  }
}

/** Los commits que entraron desde `base`, el del último informe; sin él, los que se guardaron desde esa hora. */
export async function commitsDesde(
  proyecto: string,
  base: string | null,
  desde: number,
): Promise<Commits | null> {
  if (!(await tieneRepo(proyecto))) return null
  const head = (await correr(proyecto, ['rev-parse', '--verify', '-q', 'HEAD'], [0, 1])).trim() || null
  if (!head) return { head, lista: [] }
  // Uno que git ya limpió, o que quedó fuera de la rama al reescribirla, no sirve para contar desde él.
  const sirve = base
    ? await correr(proyecto, ['merge-base', '--is-ancestor', base, head]).then(
        () => true,
        () => false,
      )
    : false
  const salida = await correr(proyecto, [
    'log',
    '--format=%h%x1f%s',
    ...(sirve ? [`${base}..${head}`] : [`--since=${Math.floor(desde / 1000)}`, head]),
  ])
  const lista = salida
    .split('\n')
    .filter(Boolean)
    .map((l) => {
      const [corto = '', mensaje = ''] = l.split('\x1f')
      return { corto, mensaje }
    })
  return {
    head,
    lista,
    ...(base && !sirve
      ? {
          porFecha:
            'el historial cambió desde el último informe, así que se buscaron por su fecha y puede faltar alguno que se guardó antes y entró después.',
        }
      : {}),
  }
}
