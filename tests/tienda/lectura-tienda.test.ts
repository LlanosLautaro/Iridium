// T-182 — Leer el catálogo de la Tienda (D-295): el índice con su ETag y lo recordado para verlo sin internet, la
// ficha y la última versión de una app, las imágenes bajadas a los datos de Iridium y las redirecciones que no se
// siguen. Con un GitHub falso: ningún pedido sale de la PC.
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { verFicha, verTienda } from '../../src/main/app/tienda'
import { armarIndice } from '../../src/main/core/tienda'
import { LectorTienda, type Pedir } from '../../src/main/infra/tienda'

const carpetas: string[] = []
afterEach(async () => {
  for (const c of carpetas.splice(0)) await rm(c, { recursive: true, force: true, maxRetries: 5 })
})
async function temporal(): Promise<string> {
  const c = await mkdtemp(join(tmpdir(), 'iridium-tienda-'))
  carpetas.push(c)
  return c
}

const FICHA = {
  version: 1,
  id: 'alfa',
  nombre: 'Alfa',
  descripcion: 'Una app de muestra.',
  icono: 'icono.png',
  capturas: ['captura-1.png'],
  versiones: 'cuenta/alfa-versiones',
  instalada: { carpeta: 'Alfa', exe: 'Alfa.exe' },
  publica: 'cuenta',
  cambios: '',
  publicadaEl: '2026-12-07',
}
const BETA = { ...FICHA, id: 'beta', nombre: 'Beta', instalada: { carpeta: 'Beta', exe: 'Beta.exe' } }
const INDICE = JSON.stringify(
  armarIndice(
    [
      { carpeta: 'alfa', texto: JSON.stringify(FICHA) },
      { carpeta: 'beta', texto: JSON.stringify(BETA) },
    ],
    new Date(2026, 11, 7),
  ).indice,
)
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(20)])
const SHA = createHash('sha512').update('instalador').digest('base64')
const RAW = 'https://raw.githubusercontent.com/cuenta/iridium-tienda/main'

/** Un GitHub falso: cada dirección con su respuesta; anota lo pedido. */
function github(rutas: Record<string, (o: RequestInit) => Response>) {
  const pedidos: { url: string; encabezados: Record<string, string> }[] = []
  let sinInternet = false
  const pedir: Pedir = async (url, o) => {
    pedidos.push({ url, encabezados: (o.headers ?? {}) as Record<string, string> })
    if (sinInternet) throw new TypeError('fetch failed')
    const r = rutas[url]
    return r ? r(o) : new Response('no está', { status: 404 })
  }
  return {
    pedir,
    pedidos,
    cortar: () => {
      sinInternet = true
    },
  }
}

describe('ver la Tienda', () => {
  it('baja el índice, lo recuerda con su ETag y pregunta con él la vez siguiente', async () => {
    const datos = await temporal()
    const g = github({
      [`${RAW}/catalogo.json`]: (o) =>
        (o.headers as Record<string, string>)['If-None-Match'] === '"v1"'
          ? new Response(null, { status: 304 })
          : new Response(INDICE, { headers: { etag: '"v1"' } }),
    })
    const lector = new LectorTienda(join(datos, 'tienda'), 'cuenta/iridium-tienda', g.pedir)
    const primero = await lector.catalogo()
    expect(primero.origen).toBe('internet')
    expect(primero.apps.map((a) => a.tipo === 'app' && a.app.id)).toEqual(['alfa', 'beta'])
    const segundo = await lector.catalogo()
    expect(segundo.origen).toBe('internet')
    expect(segundo.apps).toHaveLength(2)
    expect(g.pedidos[1]?.encabezados['If-None-Match']).toBe('"v1"')
    // Sin sesión ni cookies: ningún encabezado de autorización.
    expect(
      g.pedidos.every((p) => !Object.keys(p.encabezados).some((k) => /authorization|cookie/i.test(k))),
    ).toBe(true)
  })

  it('sin internet muestra lo recordado y dice por qué; sin nada recordado, no se puede ver', async () => {
    const datos = await temporal()
    const g = github({ [`${RAW}/catalogo.json`]: () => new Response(INDICE, { headers: { etag: '"v1"' } }) })
    const lector = new LectorTienda(
      join(datos, 'tienda'),
      'cuenta/iridium-tienda',
      g.pedir,
      () => new Date('2026-12-05T10:00:00Z'),
    )
    await lector.catalogo()
    g.cortar()
    const visto = await lector.catalogo()
    expect(visto).toMatchObject({
      origen: 'recordado',
      motivo: 'sin internet',
      vistoEl: '2026-12-05T10:00:00.000Z',
    })
    expect(visto.apps).toHaveLength(2)

    const otro = new LectorTienda(join(datos, 'otra'), 'cuenta/iridium-tienda', g.pedir)
    await expect(otro.catalogo()).rejects.toThrow('No se pudo ver la Tienda: sin internet')
  })

  it('un índice roto que llega no pisa el recordado', async () => {
    const datos = await temporal()
    let roto = false
    const g = github({ [`${RAW}/catalogo.json`]: () => new Response(roto ? '{"apps":3}' : INDICE) })
    const lector = new LectorTienda(join(datos, 'tienda'), 'cuenta/iridium-tienda', g.pedir)
    await lector.catalogo()
    roto = true
    const visto = await lector.catalogo()
    expect(visto.origen).toBe('recordado')
    expect(visto.apps).toHaveLength(2)
  })

  it('dice qué apps están instaladas en esta PC', async () => {
    const datos = await temporal()
    const local = join(datos, 'local')
    await mkdir(join(local, 'Programs', 'Beta'), { recursive: true })
    await writeFile(join(local, 'Programs', 'Beta', 'Beta.exe'), '')
    const g = github({ [`${RAW}/catalogo.json`]: () => new Response(INDICE) })
    const tienda = await verTienda(
      new LectorTienda(join(datos, 'tienda'), 'cuenta/iridium-tienda', g.pedir),
      local,
    )
    expect(tienda.apps.map((a) => a.instalada)).toEqual([false, true])
  })

  it('borra las imágenes de las apps que ya no están en el índice', async () => {
    const datos = await temporal()
    const carpeta = join(datos, 'tienda')
    await mkdir(join(carpeta, 'imagenes', 'vieja'), { recursive: true })
    await mkdir(join(carpeta, 'imagenes', 'alfa'), { recursive: true })
    const g = github({ [`${RAW}/catalogo.json`]: () => new Response(INDICE) })
    await new LectorTienda(carpeta, 'cuenta/iridium-tienda', g.pedir).catalogo()
    expect(await readdir(join(carpeta, 'imagenes'))).toEqual(['alfa'])
  })
})

describe('la ficha abierta', () => {
  const latest = `version: 1.2.0\npath: Alfa-Setup-1.2.0.exe\nsha512: ${SHA}\nsize: 1000\n`

  it('trae la ficha y su última versión siguiendo la redirección de GitHub', async () => {
    const datos = await temporal()
    const g = github({
      [`${RAW}/apps/alfa/ficha.json`]: () => new Response(JSON.stringify(FICHA)),
      'https://github.com/cuenta/alfa-versiones/releases/latest/download/latest.yml': () =>
        new Response(null, {
          status: 302,
          headers: { location: 'https://release-assets.githubusercontent.com/x/latest.yml' },
        }),
      'https://release-assets.githubusercontent.com/x/latest.yml': () => new Response(latest),
    })
    const lector = new LectorTienda(join(datos, 'tienda'), 'cuenta/iridium-tienda', g.pedir)
    const r = await verFicha(lector, 'alfa')
    expect(r.ficha.capturas).toEqual(['captura-1.png'])
    expect(r.version).toMatchObject({ version: '1.2.0', archivo: 'Alfa-Setup-1.2.0.exe', tamano: 1000 })
  })

  it('no sigue una redirección fuera de GitHub: la ficha se ve sin versión', async () => {
    const datos = await temporal()
    const g = github({
      [`${RAW}/apps/alfa/ficha.json`]: () => new Response(JSON.stringify(FICHA)),
      'https://github.com/cuenta/alfa-versiones/releases/latest/download/latest.yml': () =>
        new Response(null, { status: 302, headers: { location: 'http://192.168.0.10/latest.yml' } }),
    })
    const r = await verFicha(
      new LectorTienda(join(datos, 'tienda'), 'cuenta/iridium-tienda', g.pedir),
      'alfa',
    )
    expect(r.version).toBeNull()
    expect(r.motivo).toMatch(/no baja de esa dirección/)
    expect(g.pedidos.some((p) => p.url.includes('192.168'))).toBe(false)
  })

  it('una ficha que dice ser de otra app no se muestra', async () => {
    const datos = await temporal()
    const g = github({ [`${RAW}/apps/alfa/ficha.json`]: () => new Response(JSON.stringify(BETA)) })
    await expect(
      new LectorTienda(join(datos, 'tienda'), 'cuenta/iridium-tienda', g.pedir).ficha('alfa'),
    ).rejects.toThrow(/rota/)
  })
})

describe('las imágenes', () => {
  it('se bajan una vez a los datos de Iridium y solo si son lo que dicen ser', async () => {
    const datos = await temporal()
    const g = github({
      [`${RAW}/apps/alfa/icono.png`]: () => new Response(PNG),
      [`${RAW}/apps/alfa/captura-1.png`]: () => new Response('<html>no soy una imagen</html>'),
    })
    const lector = new LectorTienda(join(datos, 'tienda'), 'cuenta/iridium-tienda', g.pedir)
    const ruta = await lector.imagen('alfa', 'icono.png')
    expect(await readFile(ruta)).toEqual(PNG)
    await lector.imagen('alfa', 'icono.png')
    expect(g.pedidos.filter((p) => p.url.endsWith('icono.png'))).toHaveLength(1)
    await expect(lector.imagen('alfa', 'captura-1.png')).rejects.toThrow(/no es lo que dice ser/)
    await expect(lector.imagen('alfa', '../../catalogo.json')).rejects.toThrow()
  })

  it('se piden de nuevo cuando el catálogo cambió después de bajarlas; si no se puede, vale la de antes', async () => {
    const carpeta = await temporal()
    let indice = INDICE
    let imagen = PNG
    const g = github({
      [`${RAW}/catalogo.json`]: () => new Response(indice),
      [`${RAW}/apps/alfa/icono.png`]: () => new Response(new Uint8Array(imagen)),
    })
    let ahora = new Date(Date.now() - 60 * 60_000)
    const lector = new LectorTienda(carpeta, 'cuenta/iridium-tienda', g.pedir, () => ahora)
    const pedidas = () => g.pedidos.filter((p) => p.url.endsWith('icono.png')).length
    await lector.catalogo()
    const ruta = await lector.imagen('alfa', 'icono.png')
    // El mismo catálogo, leído de nuevo: la imagen no se vuelve a bajar.
    ahora = new Date()
    await lector.catalogo()
    await lector.imagen('alfa', 'icono.png')
    expect(pedidas()).toBe(1)
    // El dueño cambió el ícono (el mismo nombre) y rehízo el índice.
    imagen = Buffer.concat([PNG, Buffer.from('nueva')])
    indice = JSON.stringify({ ...JSON.parse(INDICE), actualizado: '2026-12-20T10:00' })
    await lector.catalogo()
    await lector.imagen('alfa', 'icono.png')
    expect(await readFile(ruta)).toEqual(imagen)
    // Sin internet, queda la que había.
    g.cortar()
    expect(await lector.imagen('alfa', 'icono.png')).toBe(ruta)
    expect(await readFile(ruta)).toEqual(imagen)
  })

  it('una captura de más de 2 MB no se guarda', async () => {
    const datos = await temporal()
    const grande = Buffer.concat([PNG, Buffer.alloc(2 * 1024 * 1024)])
    const g = github({ [`${RAW}/apps/alfa/captura-1.png`]: () => new Response(grande) })
    const lector = new LectorTienda(join(datos, 'tienda'), 'cuenta/iridium-tienda', g.pedir)
    await expect(lector.imagen('alfa', 'captura-1.png')).rejects.toThrow(/pesa demasiado/)
  })
})
