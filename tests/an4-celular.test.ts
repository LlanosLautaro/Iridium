// AN-I4 (frente Android): la app del celular se pone al día desde la PC. Lo que deja `movil/armar-apk.mjs` en los
// datos de Iridium (`celular-app/`), cómo lo lee la PC (un APK a medio copiar o un `version.json` roto no se ofrecen) y
// el servidor de verdad en un puerto libre: la versión y el APK, solo con la clave del celular emparejado, enteros y
// con la huella que dijo la PC. Y cuándo la app la ofrece: solo si la de la PC es más nueva que la instalada.
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { codigoDeVersion, hayNueva } from '../movil/src/version-app'
import type { AppEnLaPc } from '../src/compartido/celular'
import { archivoAppCelular } from '../src/main/infra/app-celular'
import { archivoCelular } from '../src/main/infra/celular'
import { redFalsa } from '../src/main/infra/red-local'
import { Celular } from '../src/main/puente/celular'

let datos: string
let carpetaApp: string
let celular: Celular
let puerto: number
let clave: string

/** Un «APK» de 300 KB: alcanza para que viaje en varios pedazos. */
const APK = Buffer.alloc(300 * 1024, 7)
APK.write('PK', 0)
const huella = (b: Buffer) => createHash('sha256').update(b).digest('hex')

/** Lo que deja `armar-apk.mjs`: el APK con su versión en el nombre y `version.json`. */
async function publicar(version: string, contenido = APK, o: { bytes?: number; archivo?: string } = {}) {
  await mkdir(carpetaApp, { recursive: true })
  const archivo = o.archivo ?? `Iridium-${version}.apk`
  await writeFile(join(carpetaApp, archivo), contenido)
  await writeFile(
    join(carpetaApp, 'version.json'),
    JSON.stringify({
      version,
      codigo: codigoDeVersion(version),
      bytes: o.bytes ?? contenido.length,
      sha256: huella(contenido),
      archivo,
    }),
  )
}

const pedir = (camino: string, conClave = true) =>
  fetch(`http://127.0.0.1:${puerto}${camino}`, {
    headers: conClave ? { Authorization: `Bearer ${clave}` } : {},
  })

beforeEach(async () => {
  datos = await mkdtemp(join(tmpdir(), 'iridium-an4-'))
  carpetaApp = join(datos, 'celular-app')
  celular = new Celular({
    archivo: archivoCelular(join(datos, 'celular.json')),
    app: archivoAppCelular(carpetaApp),
    red: redFalsa('falso'),
    puerto: 0,
    version: '9.9.9',
    proyectos: async () => ({
      tipo: 'lista',
      raiz: datos,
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
  puerto = (celular as unknown as { servidor: { puerto: number } }).servidor.puerto
  const r = await fetch(`http://127.0.0.1:${puerto}/api/emparejar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ codigo: e.codigo, nombre: 'Pixel de prueba' }),
  })
  clave = ((await r.json()) as { clave: string }).clave
})

afterEach(async () => {
  await celular.cerrar()
  await rm(datos, { recursive: true, force: true })
})

describe('cuándo la app ofrece la versión nueva', () => {
  it('el número de Android sale de la versión, como en armar-apk.mjs', () => {
    expect(codigoDeVersion('0.2.0')).toBe(200)
    expect(codigoDeVersion('0.3.0')).toBe(300)
    expect(codigoDeVersion('1.0.12')).toBe(10012)
  })

  it('solo si la de la PC es más nueva que la instalada', () => {
    const app = { version: '0.3.0', codigo: 300, bytes: 1, sha256: 'a'.repeat(64) }
    expect(hayNueva(200, app)).toBe(true)
    expect(hayNueva(300, app)).toBe(false)
    expect(hayNueva(301, app)).toBe(false)
    expect(hayNueva(200, null)).toBe(false)
  })
})

describe('lo que la PC tiene para darle al celular', () => {
  it('sin nada armado, no hay versión', async () => {
    expect(await archivoAppCelular(carpetaApp).leer()).toBeNull()
  })

  it('con el APK y version.json, la versión y dónde está el archivo', async () => {
    await publicar('0.3.0')
    const l = await archivoAppCelular(carpetaApp).leer()
    expect(l?.app).toEqual({ version: '0.3.0', codigo: 300, bytes: APK.length, sha256: huella(APK) })
    expect(l?.ruta).toBe(join(carpetaApp, 'Iridium-0.3.0.apk'))
  })

  it('un APK a medio copiar (otro tamaño) no se ofrece', async () => {
    await publicar('0.3.0', APK, { bytes: APK.length + 10 })
    expect(await archivoAppCelular(carpetaApp).leer()).toBeNull()
  })

  it('un version.json roto o que nombra otro archivo no se ofrece', async () => {
    await publicar('0.3.0', APK, { archivo: '../celular.json' })
    expect(await archivoAppCelular(carpetaApp).leer()).toBeNull()
    await writeFile(join(carpetaApp, 'version.json'), '{ roto')
    expect(await archivoAppCelular(carpetaApp).leer()).toBeNull()
  })
})

describe('el servidor da la versión nueva solo al celular emparejado', () => {
  it('sin la clave, ni la versión ni el APK', async () => {
    await publicar('0.3.0')
    expect((await pedir('/api/app', false)).status).toBe(401)
    expect((await pedir('/api/app/apk', false)).status).toBe(401)
  })

  it('sin APK armado: la versión es null y el APK no existe', async () => {
    const r = await pedir('/api/app')
    expect(r.status).toBe(200)
    expect((await r.json()) as AppEnLaPc).toEqual({ app: null })
    expect((await pedir('/api/app/apk')).status).toBe(404)
  })

  it('con APK: la versión y el archivo entero, con la huella que dijo', async () => {
    await publicar('0.3.0')
    const info = (await (await pedir('/api/app')).json()) as AppEnLaPc
    expect(info.app?.version).toBe('0.3.0')
    const r = await pedir('/api/app/apk')
    expect(r.status).toBe(200)
    expect(r.headers.get('content-type')).toBe('application/vnd.android.package-archive')
    expect(r.headers.get('content-length')).toBe(String(APK.length))
    const llegado = Buffer.from(await r.arrayBuffer())
    expect(llegado.length).toBe(info.app?.bytes)
    expect(huella(llegado)).toBe(info.app?.sha256)
  })

  it('una versión nueva armada con Iridium abierto se ofrece en el pedido siguiente', async () => {
    await publicar('0.3.0')
    expect(((await (await pedir('/api/app')).json()) as AppEnLaPc).app?.version).toBe('0.3.0')
    const otro = Buffer.alloc(200 * 1024, 9)
    await publicar('0.4.0', otro)
    const info = (await (await pedir('/api/app')).json()) as AppEnLaPc
    expect(info.app).toMatchObject({ version: '0.4.0', codigo: 400, sha256: huella(otro) })
    expect(huella(Buffer.from(await (await pedir('/api/app/apk')).arrayBuffer()))).toBe(huella(otro))
  })
})
