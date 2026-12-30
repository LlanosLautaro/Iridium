// Un GitHub de mentira en esta PC (PL-I30): las versiones de un repo con sus archivos, por HTTP, con los mismos pedidos
// que el de verdad (`infra/github-de-prueba.ts`). Anota cada pedido; `cortar` corta la conexión en los que se le digan.
import { createServer, type IncomingMessage, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'

interface Archivo {
  id: number
  name: string
  datos: Buffer
}
interface Version {
  id: number
  archivos: Archivo[]
}

export class GithubDeMentira {
  versiones: Version[] = [{ id: 1, archivos: [] }]
  pedidos: string[] = []
  /** Si dice que sí, ese pedido se corta sin respuesta. */
  cortar: (pedido: string) => boolean = () => false
  /** Corre antes de atender cada pedido: para cambiar algo justo en el medio. */
  antes: (pedido: string) => void | Promise<void> = () => {}
  private siguiente = 100
  private readonly servidor: Server
  base = ''

  constructor() {
    this.servidor = createServer((pide, responde) => {
      void (async () => {
        const url = new URL(pide.url ?? '/', 'http://x')
        const pedido = `${pide.method} ${url.pathname}${url.search}`
        this.pedidos.push(pedido)
        const cuerpo = await leer(pide)
        await this.antes(pedido)
        if (this.cortar(pedido)) return pide.socket.destroy()
        const r = this.atender(pide.method ?? '', url, cuerpo)
        responde.writeHead(r.estado, r.a ? { location: r.a } : {})
        responde.end(r.cuerpo)
      })()
    })
  }
  async abrir(): Promise<this> {
    await new Promise<void>((r) => this.servidor.listen(0, '127.0.0.1', r))
    this.base = `http://127.0.0.1:${(this.servidor.address() as AddressInfo).port}`
    return this
  }
  cerrar(): Promise<void> {
    this.servidor.closeAllConnections()
    return new Promise((r) => this.servidor.close(() => r()))
  }

  get ultima(): Version {
    const v = this.versiones.at(-1)
    if (!v) throw new Error('sin versiones')
    return v
  }
  /** Un archivo de la última versión. */
  de(nombre: string): Buffer | null {
    return this.ultima.archivos.find((a) => a.name === nombre)?.datos ?? null
  }
  poner(nombre: string, datos: Buffer | string): void {
    this.ultima.archivos = this.ultima.archivos.filter((a) => a.name !== nombre)
    this.ultima.archivos.push({ id: this.siguiente++, name: nombre, datos: Buffer.from(datos) })
  }
  /** Los pedidos que cambian algo. */
  get cambios(): string[] {
    return this.pedidos.filter((p) => !p.startsWith('GET '))
  }

  private atender(
    metodo: string,
    url: URL,
    cuerpo: Buffer,
  ): { estado: number; cuerpo?: Buffer | string; a?: string } {
    const ruta = url.pathname
    const no = { estado: 404, cuerpo: '{}' }
    const visto = (a: Archivo) => ({ id: a.id, name: a.name, size: a.datos.length })
    const baja = /^\/github\.com\/muestra\/iridium\/releases\/latest\/download\/([^/]+)$/.exec(ruta)
    if (baja) {
      const a = this.versiones.at(-1)?.archivos.find((x) => x.name === baja[1])
      return a ? { estado: 302, a: `https://release-assets.githubusercontent.com/${a.id}` } : no
    }
    const guardado = /^\/release-assets\.githubusercontent\.com\/(\d+)$/.exec(ruta)
    if (guardado) {
      const a = this.versiones.flatMap((v) => v.archivos).find((x) => x.id === Number(guardado[1]))
      return a ? { estado: 200, cuerpo: a.datos } : no
    }
    const repo = '/repos/muestra/iridium/releases'
    if (ruta === `/api.github.com${repo}/latest` && metodo === 'GET') {
      const v = this.versiones.at(-1)
      return v ? { estado: 200, cuerpo: JSON.stringify({ id: v.id, assets: v.archivos.map(visto) }) } : no
    }
    const una = new RegExp(`^/api\\.github\\.com${repo}/(\\d+)$`).exec(ruta)
    if (una && metodo === 'GET') {
      const v = this.versiones.find((x) => x.id === Number(una[1]))
      return v ? { estado: 200, cuerpo: JSON.stringify({ id: v.id, assets: v.archivos.map(visto) }) } : no
    }
    const sube = new RegExp(`^/uploads\\.github\\.com${repo}/(\\d+)/assets$`).exec(ruta)
    if (sube && metodo === 'POST') {
      const v = this.versiones.find((x) => x.id === Number(sube[1]))
      const name = url.searchParams.get('name') ?? ''
      if (!v) return no
      if (v.archivos.some((a) => a.name === name)) return { estado: 422, cuerpo: '{}' }
      const a = { id: this.siguiente++, name, datos: cuerpo }
      v.archivos.push(a)
      return { estado: 201, cuerpo: JSON.stringify(visto(a)) }
    }
    const uno = new RegExp(`^/api\\.github\\.com${repo}/assets/(\\d+)$`).exec(ruta)
    if (uno) {
      const id = Number(uno[1])
      const v = this.versiones.find((x) => x.archivos.some((a) => a.id === id))
      const a = v?.archivos.find((x) => x.id === id)
      if (!v || !a) return no
      if (metodo === 'DELETE') {
        v.archivos = v.archivos.filter((x) => x.id !== id)
        return { estado: 204 }
      }
      const { name } = JSON.parse(cuerpo.toString('utf8')) as { name: string }
      if (v.archivos.some((x) => x.name === name)) return { estado: 422, cuerpo: '{}' }
      a.name = name
      return { estado: 200, cuerpo: JSON.stringify(visto(a)) }
    }
    return no
  }
}
async function leer(pide: IncomingMessage): Promise<Buffer> {
  const partes: Buffer[] = []
  for await (const p of pide) partes.push(p as Buffer)
  return Buffer.concat(partes)
}
