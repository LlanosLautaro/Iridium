// T-282 (Tienda, D-372): bajar la app de Iridium a un celular que todavía no la tiene, con un QR que abre en el navegador
// del celular una dirección de la PC. El servidor de verdad en un puerto libre: sin celular emparejado, con el QR a la
// vista, la dirección del QR entrega el APK entero, con su nombre y sin pedir clave, también sin cifrar aunque la PC
// tenga certificado; un código que no es, uno vencido o uno después de «Listo» no entregan nada; sin red o sin APK, no
// se ofrece; y el QR no deja el servidor abierto de más.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { archivoAppCelular } from '../src/main/infra/app-celular'
import { archivoCelular } from '../src/main/infra/celular'
import { certificadoDeLaPc } from '../src/main/infra/certificado-celular'
import { redFalsa } from '../src/main/infra/red-local'
import { Celular, type DependenciasCelular, OFERTA_APP_MS, urlBajarApp } from '../src/main/puente/celular'

const APK = Buffer.alloc(200 * 1024, 5)
APK.write('PK', 0)

let datos: string
let registro: string[]
const abiertos: Celular[] = []

async function armarApk(version = '0.16.0') {
  const carpeta = join(datos, 'celular-app')
  await mkdir(carpeta, { recursive: true })
  const archivo = `Iridium-${version}.apk`
  await writeFile(join(carpeta, archivo), APK)
  await writeFile(
    join(carpeta, 'version.json'),
    JSON.stringify({ version, codigo: 1600, bytes: APK.length, sha256: 'a'.repeat(64), archivo }),
  )
  return archivoAppCelular(carpeta)
}

function nuevoCelular(o: Partial<DependenciasCelular> = {}): Celular {
  const c = new Celular({
    archivo: archivoCelular(join(datos, 'celular.json')),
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
    registrar: (t) => registro.push(t),
    ...o,
  })
  abiertos.push(c)
  return c
}

const servidorDe = (c: Celular) => (c as unknown as { servidor: { puerto: number } | null }).servidor

beforeEach(async () => {
  datos = await mkdtemp(join(tmpdir(), 'iridium-t282-'))
  registro = []
})

afterEach(async () => {
  vi.useRealTimers()
  for (const c of abiertos.splice(0)) await c.cerrar()
  await rm(datos, { recursive: true, force: true })
})

describe('el QR para bajar la app', () => {
  it('lleva una dirección del navegador con el código y la versión', () => {
    expect(urlBajarApp('192.168.0.5', 53317, 'ab'.repeat(8), '0.16.0')).toBe(
      'http://192.168.0.5:53317/app/abababababababab/Iridium-0.16.0.apk',
    )
  })

  it('sin celular emparejado, la dirección del QR entrega el APK entero, con su nombre y sin clave', async () => {
    const app = await armarApk()
    const c = nuevoCelular({ apkParaBajar: () => app.leer() })
    const o = await c.ofrecerApp()
    if (o.tipo !== 'ofreciendo') throw new Error(o.motivo)
    expect(o.version).toBe('0.16.0')
    expect(o.bytes).toBe(APK.length)
    expect(o.qr.length).toBeGreaterThan(20)
    expect(o.url).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/app\/[0-9a-f]{16}\/Iridium-0\.16\.0\.apk$/)
    const r = await fetch(o.url)
    expect(r.status).toBe(200)
    expect(r.headers.get('content-type')).toBe('application/vnd.android.package-archive')
    expect(r.headers.get('content-disposition')).toBe('attachment; filename="Iridium-0.16.0.apk"')
    expect(Buffer.from(await r.arrayBuffer()).equals(APK)).toBe(true)
    await vi.waitFor(() =>
      expect(registro.some((t) => t.includes('bajó Iridium 0.16.0 con el QR'))).toBe(true),
    )
  })

  it('con el certificado de la PC, la bajada va igual sin cifrar (el navegador no confía en él)', async () => {
    const app = await armarApk()
    const c = nuevoCelular({
      apkParaBajar: () => app.leer(),
      certificado: () => certificadoDeLaPc(join(datos, 'certificado.json')),
    })
    const o = await c.ofrecerApp()
    if (o.tipo !== 'ofreciendo') throw new Error(o.motivo)
    const r = await fetch(o.url)
    expect(r.status).toBe(200)
    expect((await r.arrayBuffer()).byteLength).toBe(APK.length)
    // La bajada no abre la puerta a la API: lo demás sigue pidiendo la clave del celular.
    const api = await fetch(o.url.replace(/\/app\/.*$/, '/api/yo'))
    expect(api.status).toBe(401)
  }, 20_000)

  it('un código que no es el del QR no entrega nada y lo dice en texto', async () => {
    const app = await armarApk()
    const c = nuevoCelular({ apkParaBajar: () => app.leer() })
    const o = await c.ofrecerApp()
    if (o.tipo !== 'ofreciendo') throw new Error(o.motivo)
    const otro = o.url.replace(/\/app\/[0-9a-f]{16}\//, `/app/${'0'.repeat(16)}/`)
    const r = await fetch(otro)
    expect(r.status).toBe(410)
    expect(r.headers.get('content-type')).toContain('text/plain')
    expect(await r.text()).toContain('muestra el código de nuevo')
    // Una dirección rara tampoco.
    expect((await fetch(o.url.replace(/\.apk$/, '.exe'))).status).toBe(410)
  })

  it('después de «Listo», el QR ya no sirve y el servidor se cierra (no hay celular)', async () => {
    const app = await armarApk()
    const c = nuevoCelular({ apkParaBajar: () => app.leer() })
    const o = await c.ofrecerApp()
    if (o.tipo !== 'ofreciendo') throw new Error(o.motivo)
    expect(servidorDe(c)).not.toBeNull()
    await c.dejarDeOfrecer()
    expect(servidorDe(c)).toBeNull()
    await expect(fetch(o.url)).rejects.toThrow()
  })

  it('mostrar otro reemplaza al anterior: el código viejo ya no sirve', async () => {
    const app = await armarApk()
    const c = nuevoCelular({ apkParaBajar: () => app.leer() })
    const a = await c.ofrecerApp()
    const b = await c.ofrecerApp()
    if (a.tipo !== 'ofreciendo' || b.tipo !== 'ofreciendo') throw new Error('no ofreció')
    expect(a.url).not.toBe(b.url)
    expect((await fetch(a.url)).status).toBe(410)
    expect((await fetch(b.url)).status).toBe(200)
  })

  it('a los diez minutos vence: no entrega nada y el servidor se cierra', async () => {
    let ahora = 1_000_000
    const app = await armarApk()
    const c = nuevoCelular({ apkParaBajar: () => app.leer(), reloj: () => ahora })
    const o = await c.ofrecerApp()
    if (o.tipo !== 'ofreciendo') throw new Error(o.motivo)
    expect(o.vence).toBe(1_000_000 + OFERTA_APP_MS)
    ahora += OFERTA_APP_MS
    expect((await fetch(o.url)).status).toBe(410)
  })

  it('emparejar mientras el QR está a la vista no lo corta, y Cancelar emparejar tampoco', async () => {
    const app = await armarApk()
    const c = nuevoCelular({ apkParaBajar: () => app.leer() })
    const o = await c.ofrecerApp()
    if (o.tipo !== 'ofreciendo') throw new Error(o.motivo)
    expect((await c.emparejar()).tipo).toBe('emparejando')
    await c.cancelar()
    expect((await fetch(o.url)).status).toBe(200)
  })

  it('sin red, sin APK o si traerlo falla, no se ofrece y dice por qué', async () => {
    const sinRed = nuevoCelular({ red: redFalsa('no'), apkParaBajar: async () => null })
    const a = await sinRed.ofrecerApp()
    expect(a.tipo === 'no' && a.motivo).toContain('no está en una red')
    const sinApk = nuevoCelular({ apkParaBajar: async () => null })
    const b = await sinApk.ofrecerApp()
    expect(b.tipo === 'no' && b.motivo).toContain('no tiene la app del celular')
    expect(servidorDe(sinApk)).toBeNull()
    const falla = nuevoCelular({
      apkParaBajar: async () => {
        throw new Error('Sin internet: para mandarla hace falta conexión')
      },
    })
    const d = await falla.ofrecerApp()
    expect(d.tipo === 'no' && d.motivo).toBe(
      'No se pudo traer la app: Sin internet: para mandarla hace falta conexión',
    )
  })
})
