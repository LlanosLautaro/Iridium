// La vista previa de un sitio citado en una pregunta (T-222, D-332): Iridium baja una vez la página que la IA citó (lo
// mismo que abrirla), lee su título, su descripción y su imagen, y la guarda en los datos de Iridium, no en el
// proyecto: no ensucia git y se ve sin internet. Si el sitio no da nada o no responde, la tarjeta muestra la dirección;
// se vuelve a probar al otro día.
import { createHash } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { VistaDeSitio } from '../../compartido/puente'
import { sitioDe } from '../core/citado'
import { leerVistaPrevia, sePuedePedir } from '../core/vista-previa'
import { imagenParaGuardar, type ParaLaVista } from './vista-previa'

/** Cuánto se espera para volver a probar un sitio que no dio vista previa. */
export const REINTENTO_MS = 24 * 60 * 60 * 1000

interface Guardada {
  fecha: number
  vista: VistaDeSitio
}

export class VistasDeSitios {
  /** Una bajada por dirección a la vez: las tarjetas que la piden juntas esperan la misma. */
  private readonly enCurso = new Map<string, Promise<VistaDeSitio>>()

  constructor(
    private readonly carpeta: string,
    private readonly con: () => ParaLaVista,
    private readonly ahora: () => number = Date.now,
  ) {}

  private archivo(url: string): string {
    return join(this.carpeta, `${createHash('sha256').update(url).digest('hex').slice(0, 24)}.json`)
  }

  async de(url: string): Promise<VistaDeSitio> {
    if (!url.startsWith('https://') || url.length > 2048 || !sePuedePedir(url)) return { tipo: 'nada' }
    const guardada = await this.leer(url)
    if (guardada && (guardada.vista.tipo === 'ok' || this.ahora() - guardada.fecha < REINTENTO_MS))
      return guardada.vista
    let bajando = this.enCurso.get(url)
    if (!bajando) {
      bajando = this.bajar(url).finally(() => this.enCurso.delete(url))
      this.enCurso.set(url, bajando)
    }
    return bajando
  }

  private async leer(url: string): Promise<Guardada | null> {
    try {
      const g = JSON.parse(await readFile(this.archivo(url), 'utf8')) as Guardada
      return typeof g.fecha === 'number' && g.vista && typeof g.vista.tipo === 'string' ? g : null
    } catch {
      return null
    }
  }

  private async bajar(url: string): Promise<VistaDeSitio> {
    const con = this.con()
    let vista: VistaDeSitio = { tipo: 'nada' }
    try {
      const pagina = await con.pagina(url)
      const datos = leerVistaPrevia(pagina.html, pagina.url)
      let imagen: string | null = null
      if (datos.imagen) {
        try {
          const bajada = await con.imagen(datos.imagen)
          const g = imagenParaGuardar(bajada.bytes, bajada.mime, con.imagenes)
          if (g) imagen = `data:${g.mime};base64,${g.bytes.toString('base64')}`
        } catch {
          // Sin la imagen, va con el título y la descripción.
        }
      }
      if (datos.titulo || datos.descripcion || imagen)
        vista = {
          tipo: 'ok',
          titulo: datos.titulo ?? sitioDe(url),
          descripcion: datos.descripcion,
          sitio: sitioDe(url),
          imagen,
        }
    } catch {
      // Sin internet o el sitio no responde: queda la dirección.
    }
    await this.guardar(url, { fecha: this.ahora(), vista }).catch(() => {})
    return vista
  }

  private async guardar(url: string, g: Guardada): Promise<void> {
    await mkdir(this.carpeta, { recursive: true })
    const archivo = this.archivo(url)
    const tmp = `${archivo}.${process.pid}.tmp`
    await writeFile(tmp, JSON.stringify(g), 'utf8')
    await rename(tmp, archivo)
  }
}
