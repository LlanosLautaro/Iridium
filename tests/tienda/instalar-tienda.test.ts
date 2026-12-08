// T-182 — Instalar desde la ficha (D-295 › Instalar, D-312): bajar el instalador de la última versión siguiendo las
// redirecciones de GitHub, comprobar la huella (con un reintento si cambió en el medio), ponerle la marca de internet,
// correrlo y mirar si quedó la app; Cancelar, sin internet, lo que pesa de más y lo que frena Windows. Con un GitHub
// falso y un «correr» falso: ningún pedido sale de la PC y no se corre ningún programa.
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { estaInstalando, type InstalandoTienda, textoDeInstalando } from '../../src/compartido/tienda'
import { instalar, type ParaInstalar } from '../../src/main/app/tienda'
import { marcaDeInternet, porcentajeBajado } from '../../src/main/core/tienda'
import { LectorTienda, marcarDeInternet, type Pedir } from '../../src/main/infra/tienda'

const carpetas: string[] = []
afterEach(async () => {
  for (const c of carpetas.splice(0)) await rm(c, { recursive: true, force: true, maxRetries: 5 })
})
async function temporal(): Promise<string> {
  const c = await mkdtemp(join(tmpdir(), 'iridium-instalar-'))
  carpetas.push(c)
  return c
}

const FICHA = {
  version: 1,
  id: 'alfa',
  nombre: 'Alfa',
  descripcion: 'Una app de muestra.',
  capturas: [],
  versiones: 'cuenta/alfa-versiones',
  instalada: { carpeta: 'Alfa', exe: 'Alfa.exe' },
  publica: 'cuenta',
  cambios: '',
  publicadaEl: '2026-12-07',
}
const RAW = 'https://raw.githubusercontent.com/cuenta/iridium-tienda/main'
const DESCARGA = 'https://github.com/cuenta/alfa-versiones/releases/latest/download'
const ASSETS = 'https://release-assets.githubusercontent.com/alfa/Alfa-1.0.0.exe'
const INSTALADOR = Buffer.alloc(300_000, 7)
const sha = (b: Buffer) => createHash('sha512').update(b).digest('base64')
const latest = (b: Buffer, version = '1.0.0', size = b.length) =>
  `version: ${version}\nfiles:\n  - url: Alfa-${version}.exe\npath: Alfa-${version}.exe\nsha512: ${sha(b)}\nsize: ${size}\n`

/** Un cuerpo que manda los bytes de a trozos de 64 KB. */
function cuerpo(b: Buffer): Response {
  let i = 0
  return new Response(
    new ReadableStream<Uint8Array>({
      pull(c) {
        if (i >= b.length) return c.close()
        c.enqueue(new Uint8Array(b.subarray(i, i + 65_536)))
        i += 65_536
      },
    }),
    { status: 200 },
  )
}

/** GitHub falso: el catálogo, el `latest.yml` (uno distinto por pedido, si se dan varios) y el instalador por redirección. */
function github(o: {
  latests: string[]
  instalador: () => Response
  otras?: Record<string, () => Response>
}) {
  const pedidos: string[] = []
  let n = 0
  const pedir: Pedir = async (url) => {
    pedidos.push(url)
    if (url === `${RAW}/apps/alfa/ficha.json`) return new Response(JSON.stringify(FICHA))
    if (url === `${DESCARGA}/latest.yml`) return new Response(o.latests[Math.min(n++, o.latests.length - 1)])
    if (o.otras?.[url]) return o.otras[url]()
    if (url.startsWith(`${DESCARGA}/Alfa-`))
      return new Response(null, { status: 302, headers: { location: ASSETS } })
    if (url === ASSETS) return o.instalador()
    return new Response('no está', { status: 404 })
  }
  return { pedir, pedidos }
}

async function preparar(pedir: Pedir, cambios: Partial<ParaInstalar> = {}) {
  const base = await temporal()
  const local = join(base, 'local')
  const exe = join(local, 'Programs', 'Alfa', 'Alfa.exe')
  const pasos: InstalandoTienda[] = []
  const corridos: { ruta: string; bytes: Buffer }[] = []
  const marcas: { ruta: string; url: string }[] = []
  const p: ParaInstalar = {
    lector: new LectorTienda(join(base, 'datos'), 'cuenta/iridium-tienda', pedir),
    localAppData: local,
    temporal: join(base, 'temp'),
    marcar: async (ruta, url) => {
      marcas.push({ ruta, url })
    },
    correr: async (ruta) => {
      corridos.push({ ruta, bytes: await readFile(ruta) })
      await mkdir(dirname(exe), { recursive: true })
      await writeFile(exe, '')
    },
    avisar: (e) => pasos.push(e),
    senal: new AbortController().signal,
    ...cambios,
  }
  return { p, base, exe, pasos, corridos, marcas }
}

describe('Instalar', () => {
  it('baja siguiendo la redirección de GitHub, comprueba la huella, pone la marca, lo corre y queda instalada', async () => {
    const g = github({ latests: [latest(INSTALADOR)], instalador: () => cuerpo(INSTALADOR) })
    const { p, exe, pasos, corridos, marcas } = await preparar(g.pedir)
    const fin = await instalar(p, 'alfa')
    expect(fin).toEqual({ id: 'alfa', estado: 'instalada' })
    expect(existsSync(exe)).toBe(true)
    // Lo que se corrió es exactamente lo publicado, con el nombre del instalador.
    expect(corridos).toHaveLength(1)
    expect(corridos[0]?.ruta.endsWith('Alfa-1.0.0.exe')).toBe(true)
    expect(sha(corridos[0]?.bytes ?? Buffer.alloc(0))).toBe(sha(INSTALADOR))
    // La marca, con la dirección de GitHub de donde salió.
    expect(marcas).toEqual([{ ruta: corridos[0]?.ruta, url: `${DESCARGA}/Alfa-1.0.0.exe` }])
    // Los pasos: Bajando sube hasta 99 sin saltear, después Comprobando, Instalando e Instalada.
    const estados = pasos.map((e) => e.estado)
    expect(estados.slice(-3)).toEqual(['comprobando', 'instalando', 'instalada'])
    const porcentajes = pasos.flatMap((e) =>
      e.estado === 'bajando' && e.porcentaje !== null ? [e.porcentaje] : [],
    )
    expect(porcentajes[0]).toBe(0)
    expect(Math.max(...porcentajes)).toBe(99)
    expect([...porcentajes].sort((a, b) => a - b)).toEqual(porcentajes)
    // El instalador bajado se borra al terminar.
    expect(await readdir(p.temporal)).toEqual([])
    expect(g.pedidos).toContain(ASSETS)
  })

  it('con la huella distinta dos veces no lo corre, lo borra y dice que no es el que se publicó', async () => {
    const otro = Buffer.alloc(INSTALADOR.length, 9)
    const g = github({ latests: [latest(INSTALADOR)], instalador: () => cuerpo(otro) })
    const { p, exe, corridos, marcas } = await preparar(g.pedir)
    const fin = await instalar(p, 'alfa')
    expect(fin).toEqual({
      id: 'alfa',
      estado: 'error',
      motivo: 'El instalador no es el que publicó cuenta: no se instaló',
    })
    expect(corridos).toHaveLength(0)
    expect(marcas).toHaveLength(0)
    expect(existsSync(exe)).toBe(false)
    // Reintentó una vez desde leer la versión.
    expect(g.pedidos.filter((u) => u === ASSETS)).toHaveLength(2)
    expect(g.pedidos.filter((u) => u.endsWith('latest.yml'))).toHaveLength(2)
    expect(await readdir(p.temporal)).toEqual([])
  })

  it('si se publicó una versión nueva justo en el medio, reintenta con ella y se instala', async () => {
    const nuevo = Buffer.alloc(INSTALADOR.length, 5)
    const g = github({
      latests: [latest(INSTALADOR), latest(nuevo, '1.0.1')],
      // GitHub ya sirve el nuevo: su huella no coincide con la 1.0.0 que se leyó primero; con la 1.0.1, sí.
      instalador: () => cuerpo(nuevo),
    })
    const { p, corridos } = await preparar(g.pedir)
    expect((await instalar(p, 'alfa')).estado).toBe('instalada')
    expect(corridos).toHaveLength(1)
    expect(corridos[0]?.ruta.endsWith('Alfa-1.0.1.exe')).toBe(true)
  })

  it('si el instalador termina sin dejar la app, dice que Windows o un antivirus la frenó', async () => {
    const g = github({ latests: [latest(INSTALADOR)], instalador: () => cuerpo(INSTALADOR) })
    const { p } = await preparar(g.pedir, {
      correr: async () => {
        throw new Error('Windows no dejó correr el instalador')
      },
    })
    const fin = await instalar(p, 'alfa')
    expect(fin.estado).toBe('error')
    expect(fin.estado === 'error' && fin.motivo).toMatch(
      /^No se instaló: Windows o un antivirus la frenó\. Si tienes Smart App Control prendido/,
    )
    expect(await readdir(p.temporal)).toEqual([])
  })

  it('sin internet lo dice como la ficha', async () => {
    const pedir: Pedir = async () => {
      throw new TypeError('fetch failed')
    }
    const { p, pasos } = await preparar(pedir)
    const fin = await instalar(p, 'alfa')
    expect(fin).toEqual({
      id: 'alfa',
      estado: 'error',
      motivo: 'Sin internet: para instalarla hace falta conexión',
    })
    expect(pasos.at(-1)).toEqual(fin)
  })

  it('corta si baja más de lo que dice su versión, y no lo corre', async () => {
    const g = github({
      latests: [latest(INSTALADOR, '1.0.0', 100_000)],
      instalador: () => cuerpo(INSTALADOR),
    })
    const { p, corridos } = await preparar(g.pedir)
    const fin = await instalar(p, 'alfa')
    expect(fin).toEqual({
      id: 'alfa',
      estado: 'error',
      motivo: 'No se instaló: el instalador pesa más de lo que dice su versión',
    })
    expect(corridos).toHaveLength(0)
    expect(await readdir(p.temporal)).toEqual([])
  })

  it('no sigue una redirección fuera de GitHub', async () => {
    const g = github({
      latests: [latest(INSTALADOR)],
      instalador: () =>
        new Response(null, { status: 302, headers: { location: 'https://otro.example/x.exe' } }),
    })
    const { p, corridos } = await preparar(g.pedir)
    const fin = await instalar(p, 'alfa')
    expect(fin).toEqual({
      id: 'alfa',
      estado: 'error',
      motivo: 'No se instaló: la Tienda no baja de esa dirección',
    })
    expect(corridos).toHaveLength(0)
    expect(g.pedidos).not.toContain('https://otro.example/x.exe')
  })

  it('Cancelar mientras baja corta la bajada, borra lo bajado y no lo corre', async () => {
    const control = new AbortController()
    const g = github({
      latests: [latest(INSTALADOR)],
      // Manda un trozo y se queda esperando, como una conexión lenta; se corta con la señal del pedido.
      instalador: () => {
        let primero = true
        return new Response(
          new ReadableStream<Uint8Array>({
            pull(c) {
              if (primero) {
                primero = false
                c.enqueue(new Uint8Array(65_536))
                return
              }
              return new Promise(() => undefined)
            },
          }),
        )
      },
    })
    const { p, pasos, corridos } = await preparar(g.pedir, { senal: control.signal })
    const avisar = p.avisar
    p.avisar = (e) => {
      avisar(e)
      if (e.estado === 'bajando' && (e.porcentaje ?? 0) > 0) control.abort()
    }
    const fin = await instalar(p, 'alfa')
    expect(fin).toEqual({ id: 'alfa', estado: 'cancelada' })
    expect(pasos.some((e) => e.estado === 'comprobando')).toBe(false)
    expect(corridos).toHaveLength(0)
    expect(await readdir(p.temporal)).toEqual([])
  })
})

describe('la marca de internet', () => {
  it('es la que pone el navegador: zona Internet y la dirección de origen', () => {
    expect(marcaDeInternet(`${DESCARGA}/Alfa-1.0.0.exe`)).toBe(
      `[ZoneTransfer]\r\nZoneId=3\r\nHostUrl=${DESCARGA}/Alfa-1.0.0.exe\r\n`,
    )
    expect(() => marcaDeInternet('https://otro.example/x.exe')).toThrow()
  })

  it.runIf(process.platform === 'win32')(
    'se escribe en el flujo Zone.Identifier del instalador',
    async () => {
      const base = await temporal()
      const ruta = join(base, 'Alfa-1.0.0.exe')
      await writeFile(ruta, 'x')
      await marcarDeInternet(ruta, `${DESCARGA}/Alfa-1.0.0.exe`)
      expect(await readFile(`${ruta}:Zone.Identifier`, 'utf8')).toContain('ZoneId=3')
      // El archivo mismo no cambia.
      expect(await readFile(ruta, 'utf8')).toBe('x')
    },
  )
})

describe('lo que muestra la ficha mientras instala', () => {
  it('el porcentaje nunca llega a 100 antes de terminar; sin tamaño, no hay porcentaje', () => {
    expect(porcentajeBajado(0, 1000)).toBe(0)
    expect(porcentajeBajado(420, 1000)).toBe(42)
    expect(porcentajeBajado(1000, 1000)).toBe(99)
    expect(porcentajeBajado(500, undefined)).toBeNull()
  })

  it('los textos de la señal', () => {
    expect(textoDeInstalando({ id: 'a', estado: 'bajando', porcentaje: 42 })).toBe('Bajando 42 %')
    expect(textoDeInstalando({ id: 'a', estado: 'bajando', porcentaje: null })).toBe('Bajando…')
    expect(textoDeInstalando({ id: 'a', estado: 'comprobando' })).toBe('Comprobando…')
    expect(textoDeInstalando({ id: 'a', estado: 'instalando' })).toBe('Instalando…')
    expect(textoDeInstalando({ id: 'a', estado: 'instalada' })).toBeNull()
    expect(estaInstalando({ id: 'a', estado: 'instalando' })).toBe(true)
    expect(estaInstalando({ id: 'a', estado: 'cancelada' })).toBe(false)
    expect(estaInstalando(undefined)).toBe(false)
  })
})
