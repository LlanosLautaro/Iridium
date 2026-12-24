// Las respuestas guardadas «a medias» (W-6, D-039): `borradores.json` en la carpeta de datos del Centro, fuera del
// proyecto, para que la IA no las lea ni las procese. Si falta o está roto, se arranca vacío.
import { mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
import { z } from 'zod'
import { escribirAtomico, leerDatos } from './escritura'

/** El borrador de `compartido/respuestas.ts`. */
const EsquemaBorrador = z.object({
  opcion: z.string().nullable(),
  otro: z.string(),
  nota: z.string(),
  marcas: z.array(z.boolean()),
  notas: z.array(z.string()),
  imagenes: z.array(z.string()).optional(),
})

const Guardado = z.object({
  /** La pregunta tal como estaba: si la IA la cambia, el borrador ya no es de ella. */
  pregunta: z.string(),
  borrador: EsquemaBorrador,
  /**
   * La huella del archivo de la respuesta que se veía al escribirlo (T-335): si al abrir Iridium hay otro, se avisa. Los
   * guardados antes no la tienen.
   */
  huella: z.string().optional(),
  /** Si es la corrección de una respuesta ya enviada (T-336), no una respuesta a medias. */
  corrige: z.boolean().optional(),
  /** Cuándo se guardó (milisegundos). */
  guardado: z.number(),
})
export type BorradorGuardado = z.infer<typeof Guardado>

const Archivo = z.object({
  version: z.literal(1),
  borradores: z.record(
    z.string(),
    Guardado.catch(() => null as unknown as BorradorGuardado),
  ),
})

const clave = (ruta: string, codigo: string) => `${ruta}|${codigo}`

export class ArchivoBorradores {
  /** La lectura del archivo, una sola: quien pide mientras se lee espera la misma (antes veía la lista vacía). */
  private actual: Promise<Map<string, BorradorGuardado>> | null = null
  private escribiendo: Promise<void> = Promise.resolve()

  constructor(private readonly archivo: string) {}

  private todos(): Promise<Map<string, BorradorGuardado>> {
    this.actual ??= (async () => {
      const todos = new Map<string, BorradorGuardado>()
      // Sin archivo o roto, se arranca vacío (el roto queda aparte).
      const datos = await leerDatos(this.archivo, (t) => Archivo.parse(JSON.parse(t)))
      for (const [k, b] of Object.entries(datos?.borradores ?? {})) if (b) todos.set(k, b)
      return todos
    })()
    return this.actual
  }

  async de(ruta: string, codigo: string): Promise<BorradorGuardado | null> {
    return (await this.todos()).get(clave(ruta, codigo)) ?? null
  }

  async guardar(ruta: string, codigo: string, guardado: BorradorGuardado): Promise<void> {
    const todos = await this.todos()
    todos.set(clave(ruta, codigo), guardado)
    await this.escribir(todos)
  }

  async quitar(ruta: string, codigo: string): Promise<void> {
    const todos = await this.todos()
    if (!todos.delete(clave(ruta, codigo))) return
    await this.escribir(todos)
  }

  /** Una escritura detrás de la otra: dos guardados seguidos no se pisan. */
  private async escribir(todos: Map<string, BorradorGuardado>): Promise<void> {
    const texto = `${JSON.stringify({ version: 1, borradores: Object.fromEntries(todos) }, null, 2)}\n`
    this.escribiendo = this.escribiendo
      .catch(() => {})
      .then(async () => {
        await mkdir(dirname(this.archivo), { recursive: true })
        await escribirAtomico(this.archivo, texto)
      })
    await this.escribiendo
  }
}
