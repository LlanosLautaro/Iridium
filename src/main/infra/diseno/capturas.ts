// Las miniaturas de Diseño como capturas (T-170, `modulos/diseno/diseno-tecnico.md` › Las miniaturas como capturas):
// la primera vez que se ve una maqueta (o cuando cambia su huella: ella, sus hojas o la dirección puesta) se dibuja en
// una ventana escondida y se guarda su imagen en la carpeta de datos; las veces siguientes la miniatura es esa imagen,
// sin cargar la maqueta. Medido con las 72 maquetas de Iridium (`tools/medir-miniaturas.ts`): la primera vista pasa de
// 0,9 s a 0,06 s, el procesador con todas a la vista de 16 % a 0 y la memoria que suman de unos 550 MB a unos 70 MB.
import { createHash } from 'node:crypto'
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ESQUEMA_MAQUETA } from './protocolo'

/** El ancho de la imagen guardada: el doble de la miniatura grande, para que se vea nítida con zoom. */
export const ANCHO_CAPTURA = 800

/** Lo que dibuja una maqueta y devuelve su imagen (JPEG), o null si no pudo. En la app, una ventana escondida. */
export interface Fotografo {
  sacar(url: string): Promise<Buffer | null>
  /** Suelta la ventana (se vuelve a crear con la próxima). */
  cerrar(): void
}

/** Si la dirección es de una maqueta servible (`maqueta://<id>/….html`), lo que la identifica; si no, null. */
export function claveDe(
  url: string,
  huella: string,
): { carpeta: string; nombre: string; prefijo: string } | null {
  let u: URL
  try {
    u = new URL(url)
  } catch {
    return null
  }
  if (u.protocol !== `${ESQUEMA_MAQUETA}:` || u.search || u.hash) return null
  if (
    !/^[a-f0-9]{12}$/.test(u.hostname) ||
    !/\.html?$/i.test(u.pathname) ||
    u.pathname.split('/').includes('..')
  )
    return null
  if (!/^[a-z0-9.-]{1,80}$/i.test(huella)) return null
  const prefijo = createHash('sha1').update(u.pathname).digest('hex').slice(0, 16)
  return { carpeta: u.hostname, nombre: `${prefijo}-${huella}.jpg`, prefijo }
}

const aDatos = (jpg: Buffer) => `data:image/jpeg;base64,${jpg.toString('base64')}`

/**
 * Las capturas de las maquetas, guardadas en `<carpeta>/<id del proyecto>/`. Se sacan de a una, la última pedida
 * primero (la que se está mirando); un pedido repetido espera la misma.
 */
export class CapturasMaquetas {
  private readonly cola: {
    url: string
    destino: string
    prefijo: string
    listo: (d: string | null) => void
  }[] = []
  private readonly enCamino = new Map<string, Promise<string | null>>()
  private trabajando = false
  private suelta: ReturnType<typeof setTimeout> | null = null

  constructor(
    private readonly carpeta: string,
    private readonly fotografo: Fotografo,
    /** Cuánto queda abierta la ventana escondida sin nada para dibujar. */
    private readonly msHastaSoltar = 20_000,
  ) {}

  /**
   * La imagen de la maqueta en `url` con esa huella, como `data:`. Si ya está guardada, enseguida; si no, cuando se
   * termine de sacar (null si no se pudo: la miniatura sigue viva). Con `soloGuardada`, no la saca: null si no está.
   */
  async pedir(url: string, huella: string, soloGuardada = false): Promise<string | null> {
    const c = claveDe(url, huella)
    if (!c) return null
    const destino = join(this.carpeta, c.carpeta, c.nombre)
    const guardada = await readFile(destino).catch(() => null)
    if (guardada) return aDatos(guardada)
    if (soloGuardada) return null
    const ya = this.enCamino.get(destino)
    if (ya) {
      // Que pase adelante: es la que se está mirando.
      const i = this.cola.findIndex((x) => x.destino === destino)
      if (i >= 0) this.cola.push(...this.cola.splice(i, 1))
      return ya
    }
    const p = new Promise<string | null>((listo) =>
      this.cola.push({ url, destino, prefijo: c.prefijo, listo }),
    )
    this.enCamino.set(destino, p)
    void this.seguir()
    return p
  }

  private async seguir(): Promise<void> {
    if (this.trabajando) return
    this.trabajando = true
    if (this.suelta) clearTimeout(this.suelta)
    try {
      for (let t = this.cola.pop(); t; t = this.cola.pop()) {
        let datos: string | null = null
        try {
          const jpg = await this.fotografo.sacar(t.url)
          if (jpg) {
            await this.guardar(t.destino, t.prefijo, jpg)
            datos = aDatos(jpg)
          }
        } catch {
          datos = null
        }
        this.enCamino.delete(t.destino)
        t.listo(datos)
      }
    } finally {
      this.trabajando = false
      this.suelta = setTimeout(() => this.fotografo.cerrar(), this.msHastaSoltar)
      this.suelta.unref?.()
    }
  }

  /** La guarda y borra las de antes de la misma maqueta (otra huella). */
  private async guardar(destino: string, prefijo: string, jpg: Buffer): Promise<void> {
    const dir = join(destino, '..')
    await mkdir(dir, { recursive: true })
    const temporal = `${destino}.${process.pid}.tmp`
    await writeFile(temporal, jpg)
    await rename(temporal, destino)
    const nombre = destino.slice(dir.length + 1)
    for (const viejo of await readdir(dir).catch(() => [] as string[]))
      if (viejo.startsWith(`${prefijo}-`) && viejo !== nombre) await rm(join(dir, viejo), { force: true })
  }
}
