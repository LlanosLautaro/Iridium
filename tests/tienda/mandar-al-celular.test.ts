// T-237 — Mandar al celular una app de Android de la Tienda (D-338 › En la Iridium de otra PC › Android): la PC baja el
// APK de su versión en el repo de instaladores, comprueba su SHA-256 contra `android.json` (con un reintento si cambió
// en el medio) y lo deja en las mandadas; las versiones nuevas se bajan solas cuando el índice las ofrece; Dejar de
// mandar la borra. Y el servidor del celular de verdad: la mandada aparece en Apps junto a las de tus proyectos y da
// su APK. Con un GitHub falso: ningún pedido sale de la PC.
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { archivoDeApp } from '../../movil/src/apps'
import type { AppsCelular } from '../../src/compartido/celular'
import {
  dejarDeMandar,
  mandarAlCelular,
  type ParaMandar,
  ponerAlDiaMandadas,
} from '../../src/main/app/tienda'
import { idDeMandada } from '../../src/main/core/celular'
import { armarIndice } from '../../src/main/core/tienda'
import { archivoCelular } from '../../src/main/infra/celular'
import { MandadasTienda } from '../../src/main/infra/mandadas-tienda'
import { redFalsa } from '../../src/main/infra/red-local'
import { LectorTienda, type Pedir } from '../../src/main/infra/tienda'
import { Celular } from '../../src/main/puente/celular'

const carpetas: string[] = []
let celular: Celular | null = null
afterEach(async () => {
  await celular?.cerrar()
  celular = null
  for (const c of carpetas.splice(0)) await rm(c, { recursive: true, force: true, maxRetries: 5 })
})
async function temporal(): Promise<string> {
  const c = await mkdtemp(join(tmpdir(), 'iridium-mandar-'))
  carpetas.push(c)
  return c
}

const RAW = 'https://raw.githubusercontent.com/cuenta/iridium-tienda/main'
const DESCARGA = 'https://github.com/cuenta/iridium-tienda-apps/releases/download/alfa'
const ASSETS = 'https://release-assets.githubusercontent.com/alfa/'
const sha256 = (b: Buffer) => createHash('sha256').update(b).digest('hex')
const apk = (n: number) => {
  const b = Buffer.alloc(150_000 + n, n)
  b.write('PK', 0)
  return b
}

const ficha = (android = '1.0.0') => ({
  version: 2,
  id: 'alfa',
  nombre: 'Alfa',
  descripcion: 'Una app de muestra para el celular.',
  icono: 'icono.png',
  capturas: [],
  instaladores: 'cuenta/iridium-tienda-apps',
  android: { paquete: 'ar.alfa.app' },
  ultima: { android },
  publica: 'cuenta',
  cambios: '',
  publicadaEl: '2026-12-15',
})
const androidJson = (version: string, b: Buffer, huella = sha256(b)) =>
  JSON.stringify({
    paquete: 'ar.alfa.app',
    version,
    codigo: Number(version.replaceAll('.', '')),
    archivo: `alfa-${version}.apk`,
    sha256: huella,
    bytes: b.length,
  })

/** GitHub falso: la ficha, el índice, `android.json` (uno distinto por pedido, si se dan varios) y el APK por redirección. */
function github(o: { fichaDe: () => object; androids: string[]; apks: Record<string, () => Buffer> }) {
  const pedidos: string[] = []
  let n = 0
  const pedir: Pedir = async (url) => {
    pedidos.push(url)
    if (url === `${RAW}/apps/alfa/ficha.json`) return new Response(JSON.stringify(o.fichaDe()))
    if (url === `${RAW}/catalogo.json`)
      return new Response(
        JSON.stringify(
          armarIndice([{ carpeta: 'alfa', texto: JSON.stringify(o.fichaDe()) }], new Date(2026, 11, 15))
            .indice,
        ),
      )
    if (url === `${DESCARGA}/android.json`)
      return new Response(o.androids[Math.min(n++, o.androids.length - 1)])
    const archivo = url.startsWith(`${DESCARGA}/`) ? url.slice(DESCARGA.length + 1) : null
    if (archivo && o.apks[archivo])
      return new Response(null, { status: 302, headers: { location: `${ASSETS}${archivo}` } })
    if (url.startsWith(ASSETS)) {
      const b = o.apks[url.slice(ASSETS.length)]
      if (b) return new Response(new Uint8Array(b()))
    }
    return new Response('no está', { status: 404 })
  }
  return { pedir, pedidos }
}

async function preparar(pedir: Pedir) {
  const base = await temporal()
  const carpeta = join(base, 'datos', 'tienda', 'apk')
  const p: ParaMandar = {
    lector: new LectorTienda(join(base, 'datos', 'tienda'), 'cuenta/iridium-tienda', pedir),
    mandadas: new MandadasTienda(carpeta),
    icono: async () => 'data:image/png;base64,AAAA',
    ahora: () => new Date('2026-12-15T12:00:00Z'),
  }
  return { p, base, carpeta }
}

describe('Mandar al celular', () => {
  it('baja el APK siguiendo la redirección de GitHub, comprueba la huella y queda mandada', async () => {
    const b = apk(1)
    const g = github({
      fichaDe: () => ficha(),
      androids: [androidJson('1.0.0', b)],
      apks: { 'alfa-1.0.0.apk': () => b },
    })
    const { p, carpeta } = await preparar(g.pedir)
    expect(await mandarAlCelular(p, 'alfa')).toEqual({ tipo: 'ok', version: '1.0.0' })
    const lista = await p.mandadas.lista()
    expect(lista).toHaveLength(1)
    expect(lista[0]?.mandada).toMatchObject({
      id: 'alfa',
      nombre: 'Alfa',
      paquete: 'ar.alfa.app',
      version: '1.0.0',
      bytes: b.length,
      sha256: sha256(b),
      icono: 'data:image/png;base64,AAAA',
    })
    // En la carpeta quedan solo el APK y su ficha: nada a medias.
    expect((await readdir(join(carpeta, 'alfa'))).sort()).toEqual(['alfa-1.0.0.apk', 'mandada.json'])
  })

  it('con la huella distinta dos veces no la manda, borra lo bajado y dice que no es el que se publicó', async () => {
    const b = apk(2)
    const g = github({
      fichaDe: () => ficha(),
      androids: [androidJson('1.0.0', b, 'f'.repeat(64))],
      apks: { 'alfa-1.0.0.apk': () => b },
    })
    const { p, carpeta } = await preparar(g.pedir)
    expect(await mandarAlCelular(p, 'alfa')).toEqual({
      tipo: 'error',
      motivo: 'El APK no es el que publicó cuenta: no se mandó',
    })
    expect(await p.mandadas.lista()).toEqual([])
    expect(await readdir(join(carpeta, 'alfa'))).toEqual([])
    // Lo intentó dos veces (un reintento por si se publicó otro en el medio).
    expect(g.pedidos.filter((u) => u.endsWith('/android.json'))).toHaveLength(2)
  })

  it('si se publicó otro APK justo en el medio, reintenta con el nuevo y lo manda', async () => {
    const viejo = apk(3)
    const nuevo = apk(4)
    const g = github({
      fichaDe: () => ficha('1.0.1'),
      // El primer android.json nombra el nuevo con la huella del viejo; el segundo ya está al día.
      androids: [androidJson('1.0.1', nuevo, sha256(viejo)), androidJson('1.0.1', nuevo)],
      apks: { 'alfa-1.0.1.apk': () => nuevo },
    })
    const { p } = await preparar(g.pedir)
    expect(await mandarAlCelular(p, 'alfa')).toEqual({ tipo: 'ok', version: '1.0.1' })
  })

  it('si ya está mandada con esa versión, no la baja otra vez', async () => {
    const b = apk(5)
    const g = github({
      fichaDe: () => ficha(),
      androids: [androidJson('1.0.0', b)],
      apks: { 'alfa-1.0.0.apk': () => b },
    })
    const { p } = await preparar(g.pedir)
    await mandarAlCelular(p, 'alfa')
    const antes = g.pedidos.length
    expect(await mandarAlCelular(p, 'alfa')).toEqual({ tipo: 'ok', version: '1.0.0' })
    expect(g.pedidos.slice(antes).some((u) => u.endsWith('.apk'))).toBe(false)
  })

  it('una app que no es para el celular no se manda', async () => {
    const g = github({
      fichaDe: () => ({
        ...ficha(),
        android: undefined,
        escritorio: { instalada: { carpeta: 'Alfa', exe: 'Alfa.exe' } },
      }),
      androids: [],
      apks: {},
    })
    const { p } = await preparar(g.pedir)
    expect(await mandarAlCelular(p, 'alfa')).toEqual({
      tipo: 'error',
      motivo: 'No se mandó: esta app no es para el celular',
    })
  })

  it('una versión nueva en el índice se baja sola y reemplaza a la vieja; sin novedad, no baja nada', async () => {
    const v1 = apk(6)
    const v2 = apk(7)
    let publicada = '1.0.0'
    const g = github({
      fichaDe: () => ficha(publicada),
      androids: [androidJson('1.0.0', v1)],
      apks: { 'alfa-1.0.0.apk': () => v1, 'alfa-1.0.1.apk': () => v2 },
    })
    const { p, carpeta } = await preparar(g.pedir)
    await mandarAlCelular(p, 'alfa')
    expect(await ponerAlDiaMandadas(p)).toEqual([])

    publicada = '1.0.1'
    const g2 = github({
      fichaDe: () => ficha(publicada),
      androids: [androidJson('1.0.1', v2)],
      apks: { 'alfa-1.0.1.apk': () => v2 },
    })
    const p2 = { ...p, lector: new LectorTienda(join(carpeta, '..'), 'cuenta/iridium-tienda', g2.pedir) }
    expect(await ponerAlDiaMandadas(p2)).toEqual([
      { id: 'alfa', resultado: { tipo: 'ok', version: '1.0.1' } },
    ])
    expect((await readdir(join(carpeta, 'alfa'))).sort()).toEqual(['alfa-1.0.1.apk', 'mandada.json'])
    expect((await p.mandadas.una('alfa'))?.mandada.sha256).toBe(sha256(v2))
  })

  it('Dejar de mandar borra el APK de la PC', async () => {
    const b = apk(8)
    const g = github({
      fichaDe: () => ficha(),
      androids: [androidJson('1.0.0', b)],
      apks: { 'alfa-1.0.0.apk': () => b },
    })
    const { p, carpeta } = await preparar(g.pedir)
    await mandarAlCelular(p, 'alfa')
    await dejarDeMandar(p, 'alfa')
    expect(await p.mandadas.lista()).toEqual([])
    expect(existsSync(join(carpeta, 'alfa'))).toBe(false)
  })

  it('una carpeta a medias o con la ficha rota no cuenta como mandada', async () => {
    const { p } = await preparar(github({ fichaDe: () => ficha(), androids: [], apks: {} }).pedir)
    await p.mandadas.lugarParaBajar('alfa')
    expect(await p.mandadas.lista()).toEqual([])
    expect(await p.mandadas.una('../afuera')).toBeNull()
  })
})

describe('la mandada en Apps del celular', () => {
  it('aparece con las de tus proyectos, con un id que el celular acepta, y da su APK entero', async () => {
    const b = apk(9)
    const g = github({
      fichaDe: () => ficha(),
      androids: [androidJson('1.0.0', b)],
      apks: { 'alfa-1.0.0.apk': () => b },
    })
    const { p, base } = await preparar(g.pedir)
    await mandarAlCelular(p, 'alfa')
    celular = new Celular({
      archivo: archivoCelular(join(base, 'celular.json')),
      mandadas: async () => (await p.mandadas.lista()).map((x) => ({ ...x.mandada, ruta: x.ruta })),
      red: redFalsa('falso'),
      puerto: 0,
      version: '9.9.9',
      proyectos: async () => ({
        tipo: 'lista',
        raiz: base,
        proyectos: [],
        iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
      }),
      preguntas: async () => ({ tipo: 'ok', preguntas: [], respuestas: [] }) as never,
      responder: async () => ({ tipo: 'error', mensaje: '' }) as never,
      ideas: async () => ({ tipo: 'ok', ideas: [] }),
      anotar: async () => ({ tipo: 'error', mensaje: '' }),
      alCambio: () => {},
      registrar: () => {},
    })
    const e = await celular.emparejar()
    if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)
    const puerto = (celular as unknown as { servidor: { puerto: number } }).servidor.puerto
    const r = await fetch(`http://127.0.0.1:${puerto}/api/emparejar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ codigo: e.codigo, nombre: 'Pixel de prueba' }),
    })
    const { clave } = (await r.json()) as { clave: string }
    const pedir = (camino: string) =>
      fetch(`http://127.0.0.1:${puerto}${camino}`, { headers: { Authorization: `Bearer ${clave}` } })

    const { apps } = (await (await pedir('/api/apps')).json()) as AppsCelular
    expect(apps).toHaveLength(1)
    expect(apps[0]).toMatchObject({
      id: idDeMandada('alfa'),
      nombre: 'Alfa',
      inicial: 'A',
      paquete: 'ar.alfa.app',
      version: '1.0.0',
      bytes: b.length,
      sha256: sha256(b),
    })
    const app = apps[0]
    if (!app) throw new Error('sin app')
    // El celular guarda el APK con un nombre que su parte de Android acepta (sin cambiar la app del celular).
    expect(archivoDeApp(app)).toMatch(/^[a-z0-9-]{1,40}\.apk$/)
    const bajado = await pedir(`/api/apps/${app.id}/apk`)
    expect(bajado.status).toBe(200)
    expect(sha256(Buffer.from(await bajado.arrayBuffer()))).toBe(sha256(b))
  })
})
