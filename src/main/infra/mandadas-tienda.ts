// Las apps de Android de la Tienda que mandaste al celular (T-237, D-338 › En la Iridium de otra PC › Android): cada
// una en `tienda/apk/<id>/`, con su APK ya comprobado y `mandada.json` (lo de su `android.json`, el nombre y el ícono).
// Solo cuenta una carpeta con su `mandada.json` bien escrito y el APK que nombra con su tamaño: lo demás (una bajada a
// medias, un archivo roto) vale como «no mandada», nunca como una a medias. `mandada.json` se escribe último.
import { mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { z } from 'zod'
import { AndroidPublicado } from '../core/tienda'

/** El `id` de una app de la Tienda (el del catálogo). */
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const Mandada = AndroidPublicado.extend({
  id: z.string().max(40).regex(ID),
  nombre: z.string().min(1).max(200),
  /** El ícono de la ficha como `data:` (hasta 512 KB); null sin ícono. */
  icono: z.string().max(800_000).nullable(),
  /** Cuándo se bajó la versión que está (ISO). */
  bajadaEl: z.string().max(40),
})
export type MandadaTienda = z.infer<typeof Mandada>

const ARCHIVO = 'mandada.json'

export class MandadasTienda {
  constructor(
    /** `tienda/apk/` en los datos de Iridium. */
    private readonly carpeta: string,
  ) {}

  private carpetaDe(id: string): string {
    if (!ID.test(id) || id.length > 40) throw new Error('esa app no es de la Tienda')
    return join(this.carpeta, id)
  }

  /** Dónde se baja un APK nuevo antes de comprobarlo (dentro de su carpeta, para moverlo sin copiar). */
  async lugarParaBajar(id: string): Promise<string> {
    const c = this.carpetaDe(id)
    await mkdir(c, { recursive: true })
    return join(c, 'bajando.apk.parcial')
  }

  /** Una mandada y la ruta de su APK; null si no está o está rota. */
  async una(id: string): Promise<{ mandada: MandadaTienda; ruta: string } | null> {
    let c: string
    try {
      c = this.carpetaDe(id)
    } catch {
      return null
    }
    try {
      const r = Mandada.safeParse(JSON.parse(await readFile(join(c, ARCHIVO), 'utf8')))
      if (!r.success || r.data.id !== id) return null
      const ruta = join(c, r.data.archivo)
      const s = await stat(ruta)
      if (!s.isFile() || s.size !== r.data.bytes) return null
      return { mandada: r.data, ruta }
    } catch {
      return null
    }
  }

  /** Todas las mandadas, por nombre. */
  async lista(): Promise<{ mandada: MandadaTienda; ruta: string }[]> {
    let ids: string[]
    try {
      ids = (await readdir(this.carpeta, { withFileTypes: true }))
        .filter((d) => d.isDirectory() && ID.test(d.name))
        .map((d) => d.name)
    } catch {
      return []
    }
    const leidas = await Promise.all(ids.map((id) => this.una(id)))
    return leidas
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => a.mandada.nombre.localeCompare(b.mandada.nombre, 'es'))
  }

  /**
   * Deja `bajado` (ya comprobado) como el APK de la mandada y escribe su `mandada.json`; borra los APK viejos. Si algo
   * falla en el medio, la versión de antes sigue entera hasta que el `mandada.json` nuevo la reemplaza.
   */
  async guardar(m: MandadaTienda, bajado: string): Promise<void> {
    const datos = Mandada.parse(m)
    const c = this.carpetaDe(datos.id)
    await rename(bajado, join(c, datos.archivo))
    const temporal = join(c, `${ARCHIVO}.nuevo`)
    await writeFile(temporal, `${JSON.stringify(datos, null, 2)}\n`, 'utf8')
    await rename(temporal, join(c, ARCHIVO))
    for (const a of await readdir(c))
      if (a !== ARCHIVO && a !== datos.archivo)
        await rm(join(c, a), { force: true, recursive: true }).catch(() => undefined)
  }

  /** Deja de mandarla: borra su carpeta con el APK. */
  async borrar(id: string): Promise<void> {
    await rm(this.carpetaDe(id), { recursive: true, force: true, maxRetries: 3 })
  }
}
