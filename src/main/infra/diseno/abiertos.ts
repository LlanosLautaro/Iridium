// Cuándo se abrió por última vez cada versión y dirección de Diseño (D-353): `diseno-abiertos.json` en los datos de
// Iridium, por proyecto. Lo que Iridium ve por primera vez empieza a contar ese día; lo que ya no está se olvida. Si
// se pierde, todo vuelve a contar desde cero: nada se va antes de tiempo.
import { mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
import { z } from 'zod'
import { seJuntaSola } from '../../core/diseno/papelera'
import { escribirAtomico, leerDatos } from '../escritura'

const Archivo = z.object({
  version: z.literal(1),
  proyectos: z.record(z.string(), z.record(z.string(), z.number().catch(0))),
})

export class ArchivoAbiertos {
  private actual: Map<string, Map<string, number>> | null = null
  private escribiendo: Promise<void> = Promise.resolve()

  constructor(
    private readonly archivo: string,
    private readonly ahora: () => number = Date.now,
  ) {}

  private async todos(): Promise<Map<string, Map<string, number>>> {
    if (this.actual) return this.actual
    this.actual = new Map()
    const datos = await leerDatos(this.archivo, (t) => Archivo.parse(JSON.parse(t)))
    for (const [ruta, abiertos] of Object.entries(datos?.proyectos ?? {}))
      this.actual.set(ruta, new Map(Object.entries(abiertos).filter(([, ms]) => ms > 0)))
    return this.actual
  }

  private async guardar(): Promise<void> {
    const todos = await this.todos()
    const contenido = `${JSON.stringify(
      {
        version: 1,
        proyectos: Object.fromEntries([...todos].map(([r, a]) => [r, Object.fromEntries(a)])),
      },
      null,
      2,
    )}\n`
    this.escribiendo = this.escribiendo
      .catch(() => {})
      .then(async () => {
        await mkdir(dirname(this.archivo), { recursive: true })
        await escribirAtomico(this.archivo, contenido)
      })
    await this.escribiendo
  }

  /**
   * Pone al día un proyecto con lo que hay hoy en `docs/diseno/`: lo nuevo empieza a contar ahora y lo que ya no está
   * se olvida. Devuelve cuándo se abrió (o se vio por primera vez) cada versión y dirección.
   */
  async alDia(proyecto: string, existentes: readonly string[]): Promise<ReadonlyMap<string, number>> {
    const todos = await this.todos()
    const antes = todos.get(proyecto) ?? new Map<string, number>()
    const hoy = new Map<string, number>()
    const ahora = this.ahora()
    for (const a of existentes) if (seJuntaSola(a)) hoy.set(a, antes.get(a) ?? ahora)
    const cambio = hoy.size !== antes.size || [...hoy].some(([a, ms]) => antes.get(a) !== ms)
    todos.set(proyecto, hoy)
    if (cambio) await this.guardar()
    return hoy
  }

  /** Abrir una versión o una dirección (agrandarla, mirarla lado a lado, probarla) vuelve a contar desde hoy. */
  async abrir(proyecto: string, archivo: string): Promise<void> {
    if (!seJuntaSola(archivo)) return
    const todos = await this.todos()
    const abiertos = todos.get(proyecto) ?? new Map<string, number>()
    abiertos.set(archivo, this.ahora())
    todos.set(proyecto, abiertos)
    await this.guardar()
  }
}
