// `encargos.json` en los datos de Iridium (T-339, D-414): los encargos, los turnos y los programas, juntos porque cambian
// juntos. Se escribe entero o nada, y los cambios van de a uno: dos a la vez no se pisan.
import { copyFile, mkdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { type DatosEncargos, escribirEncargos, leerEncargos, SIN_ENCARGOS } from '../core/encargos'
import { escribirAtomico } from './escritura'

export const ARCHIVO_ENCARGOS = 'encargos.json'
/** Con lo que ya espera cada uno, unos 10 segundos. */
const INTENTOS = 7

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
      await this.guardar(escribirEncargos(nuevo))
      this.datos = nuevo
      return nuevo
    })
  }

  /**
   * Con más paciencia que lo demás si otro programa tiene el archivo (un antivirus): perder un cambio puede ser olvidar que
   * a un frente ya se le escribió, y abrirlo dos veces.
   */
  private async guardar(texto: string): Promise<void> {
    for (let i = 1; ; i++) {
      try {
        return await escribirAtomico(join(this.carpeta, ARCHIVO_ENCARGOS), texto)
      } catch (e) {
        const codigo = (e as NodeJS.ErrnoException).code
        if (i >= INTENTOS || (codigo !== 'EPERM' && codigo !== 'EBUSY' && codigo !== 'EACCES')) throw e
        await new Promise((r) => setTimeout(r, 300 * i))
      }
    }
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
