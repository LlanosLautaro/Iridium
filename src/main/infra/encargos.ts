// `encargos.json` en los datos de Iridium (T-339, D-414): los encargos, los turnos y los programas, juntos porque cambian
// juntos. Se escribe entero o nada, y los cambios van de a uno: dos a la vez no se pisan.
import { copyFile, mkdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { type DatosEncargos, escribirEncargos, leerEncargos, SIN_ENCARGOS } from '../core/encargos'
import { escribirAtomico } from './escritura'

export const ARCHIVO_ENCARGOS = 'encargos.json'

export class ArchivoEncargos {
  private datos: DatosEncargos | null = null
  private fila: Promise<unknown> = Promise.resolve()

  constructor(private readonly carpeta: string) {}

  /** Lo de ahora. No se modifica: se cambia con `cambiar`. */
  leer(): Promise<DatosEncargos> {
    return this.enFila(() => this.cargar())
  }

  /** Aplica un cambio sobre lo último y lo guarda. Si no se pudo escribir, tira y queda lo de antes. */
  cambiar(cambio: (d: DatosEncargos) => DatosEncargos): Promise<DatosEncargos> {
    return this.enFila(async () => {
      const antes = await this.cargar()
      const nuevo = cambio(antes)
      if (nuevo === antes) return antes
      await mkdir(this.carpeta, { recursive: true })
      await escribirAtomico(join(this.carpeta, ARCHIVO_ENCARGOS), escribirEncargos(nuevo))
      this.datos = nuevo
      return nuevo
    })
  }

  private async cargar(): Promise<DatosEncargos> {
    this.datos ??= await this.deDisco()
    return this.datos
  }

  /**
   * Sin archivo, vacío; uno que no se entiende se aparta en `encargos.json.roto`. Uno que no se pudo leer (tomado por
   * otro programa) tira: darlo por vacío y guardar encima perdería de quién es cada carpeta.
   */
  private async deDisco(): Promise<DatosEncargos> {
    const archivo = join(this.carpeta, ARCHIVO_ENCARGOS)
    let texto: string
    try {
      texto = await readFile(archivo, 'utf8')
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return structuredClone(SIN_ENCARGOS)
      throw e
    }
    try {
      return leerEncargos(texto)
    } catch {
      await copyFile(archivo, `${archivo}.roto`)
      return structuredClone(SIN_ENCARGOS)
    }
  }

  private enFila<T>(tarea: () => Promise<T>): Promise<T> {
    const r = this.fila.then(tarea)
    this.fila = r.catch(() => {})
    return r
  }
}
