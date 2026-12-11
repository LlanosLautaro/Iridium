// T-236 (frente Android): las apps de Android de los proyectos, al celular. Lo que un proyecto deja en `.iridium/apk/`
// (`apk.json` y el APK), cómo lo lee la PC (un `apk.json` roto o un APK que falta no se ofrecen; la huella la saca la
// PC), qué dice el control y el servidor de verdad en un puerto libre: la lista y el APK, solo con la clave del celular
// emparejado, sin los proyectos archivados ni la app del celular misma. Y qué botón lleva cada app en el celular.
// T-252: las mismas apps, archivadas en la sección Android de la Tienda de la PC.
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { archivoDeApp, queHacer, tamanoALaVista } from '../movil/src/apps'
import type { AppDeProyecto, AppsCelular } from '../src/compartido/celular'
import type { TarjetaProyecto } from '../src/compartido/puente'
import { lineaDeAndroid } from '../src/compartido/tienda'
import { leerArchivosControl } from '../src/main/app/control'
import { appsAndroid } from '../src/main/app/tienda'
import { leerFichaApk, problemasDeApk } from '../src/main/core/apk-proyecto'
import { idDeProyecto } from '../src/main/core/celular'
import { correrControl } from '../src/main/core/control'
import { lectorApks } from '../src/main/infra/apk-proyectos'
import { archivoCelular } from '../src/main/infra/celular'
import { redFalsa } from '../src/main/infra/red-local'
import { Celular } from '../src/main/puente/celular'

let base: string
let celular: Celular | null = null
let puerto: number
let clave: string

const APK = Buffer.alloc(200 * 1024, 3)
APK.write('PK', 0)
const huella = (b: Buffer) => createHash('sha256').update(b).digest('hex')

const tarjeta = (nombre: string, o: Partial<TarjetaProyecto> = {}): TarjetaProyecto => ({
  nombre,
  ruta: join(base, nombre),
  inicial: nombre.slice(0, 2),
  estado: 'en-desarrollo',
  descripcion: '',
  archivado: false,
  reemplazadoPor: null,
  icono: null,
  problema: null,
  hito: { numero: 7, nombre: 'Construcción', proximoPaso: 'Seguir' },
  preguntas: { sinResponder: 0, frenan: 0, respondidas: 0 },
  revision: 0,
  skills: 0,
  framework: null,
  ultimoCambio: null,
  ...o,
})

/** Lo que deja el script de armar de un proyecto (`recetas/apk-al-celular.md`). */
async function dejarApk(
  proyecto: string,
  o: { paquete?: string; version?: string; codigo?: number; contenido?: Buffer; ficha?: string } = {},
) {
  const carpeta = join(base, proyecto, '.iridium', 'apk')
  await mkdir(carpeta, { recursive: true })
  const version = o.version ?? '1.2.0'
  const archivo = `${proyecto}-${version}.apk`
  await writeFile(join(carpeta, archivo), o.contenido ?? APK)
  await writeFile(
    join(carpeta, 'apk.json'),
    o.ficha ??
      JSON.stringify({
        paquete: o.paquete ?? `ar.${proyecto.toLowerCase()}.app`,
        version,
        codigo: o.codigo ?? 10200,
        archivo,
      }),
  )
}

beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-apps-'))
})

afterEach(async () => {
  await celular?.cerrar()
  celular = null
  await rm(base, { recursive: true, force: true })
})

describe('apk.json', () => {
  it('se lee con el paquete, la versión, el código y el archivo', () => {
    const l = leerFichaApk(
      '{"paquete":"ar.alfa.app","version":"1.2.0","codigo":10200,"archivo":"Alfa-1.2.0.apk"}',
    )
    expect(l).toEqual({
      tipo: 'ok',
      ficha: { paquete: 'ar.alfa.app', version: '1.2.0', codigo: 10200, archivo: 'Alfa-1.2.0.apk' },
    })
  })

  it('dice qué campo está mal, en palabras', () => {
    const l = leerFichaApk('{"paquete":"alfa","version":"1.2.0","codigo":0,"archivo":"../Alfa.apk"}')
    expect(l.tipo).toBe('mal')
    const problemas = l.tipo === 'mal' ? l.problemas.join('\n') : ''
    expect(problemas).toContain('`paquete`')
    expect(problemas).toContain('`codigo`')
    expect(problemas).toContain('`archivo`')
    expect(problemas).not.toContain('`version`')
    expect(leerFichaApk('no es json')).toEqual({ tipo: 'mal', problemas: ['`apk.json` no es JSON'] })
  })

  it('el control pide apk.json y que el APK que nombra esté al lado', () => {
    expect(problemasDeApk(null, ['Alfa.apk'])[0]).toContain('falta `apk.json`')
    const ficha = '{"paquete":"ar.alfa.app","version":"1","codigo":1,"archivo":"Alfa.apk"}'
    expect(problemasDeApk(ficha, ['apk.json'])[0]).toContain('el APK `Alfa.apk`')
    expect(problemasDeApk(ficha, ['apk.json', 'Alfa.apk'])).toEqual([])
  })

  it('el control de un proyecto lo marca solo si tiene la carpeta', async () => {
    await mkdir(join(base, 'Alfa'), { recursive: true })
    const sin = await leerArchivosControl(join(base, 'Alfa'))
    expect(sin.apk).toBeNull()
    await dejarApk('Alfa', { ficha: '{"paquete":"ar.alfa.app"}' })
    const avisos = correrControl(await leerArchivosControl(join(base, 'Alfa'))).filter(
      (a) => a.regla === 'apk',
    )
    expect(avisos.length).toBeGreaterThan(0)
    expect(avisos[0]?.archivo).toBe('.iridium/apk/apk.json')
    await dejarApk('Alfa')
    expect(
      correrControl(await leerArchivosControl(join(base, 'Alfa'))).filter((a) => a.regla === 'apk'),
    ).toEqual([])
  })
})

describe('lo que la PC lee de cada proyecto', () => {
  it('sin carpeta, sin APK', async () => {
    expect(await lectorApks()(join(base, 'Alfa'))).toBeNull()
  })

  it('con apk.json y el APK: la ficha, el tamaño y la huella del archivo', async () => {
    await dejarApk('Alfa')
    const l = await lectorApks()(join(base, 'Alfa'))
    expect(l?.ficha.paquete).toBe('ar.alfa.app')
    expect(l?.bytes).toBe(APK.length)
    expect(l?.sha256).toBe(huella(APK))
    expect(l?.ruta).toBe(join(base, 'Alfa', '.iridium', 'apk', 'Alfa-1.2.0.apk'))
  })

  it('un apk.json roto o un APK que falta no se ofrecen', async () => {
    await dejarApk('Alfa', { ficha: '{"paquete":' })
    expect(await lectorApks()(join(base, 'Alfa'))).toBeNull()
    await dejarApk('Beta', {
      ficha: JSON.stringify({ paquete: 'ar.beta.app', version: '1', codigo: 1, archivo: 'Otro.apk' }),
    })
    expect(await lectorApks()(join(base, 'Beta'))).toBeNull()
  })

  it('si el APK cambia, la huella es la del nuevo', async () => {
    const leer = lectorApks()
    await dejarApk('Alfa')
    expect((await leer(join(base, 'Alfa')))?.sha256).toBe(huella(APK))
    const otro = Buffer.alloc(250 * 1024, 9)
    await dejarApk('Alfa', { contenido: otro })
    expect((await leer(join(base, 'Alfa')))?.sha256).toBe(huella(otro))
  })
})

describe('el servidor del celular', () => {
  async function abrir() {
    celular = new Celular({
      archivo: archivoCelular(join(base, 'celular.json')),
      apks: lectorApks(),
      red: redFalsa('falso'),
      puerto: 0,
      version: '9.9.9',
      proyectos: async () => ({
        tipo: 'lista',
        raiz: base,
        proyectos: [
          tarjeta('Gamma'),
          tarjeta('Alfa'),
          tarjeta('Beta'),
          tarjeta('Delta', { archivado: true }),
          tarjeta('Iridium'),
        ],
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
  }
  const pedir = (camino: string, conClave = true) =>
    fetch(`http://127.0.0.1:${puerto}${camino}`, {
      headers: conClave ? { Authorization: `Bearer ${clave}` } : {},
    })

  it('lista las apps por nombre, sin las archivadas ni la del celular, y da el APK entero', async () => {
    await dejarApk('Gamma', { version: '0.1.0', codigo: 1 })
    await dejarApk('Alfa')
    await dejarApk('Delta')
    await dejarApk('Iridium', { paquete: 'ar.iridium.movil' })
    await mkdir(join(base, 'Beta'), { recursive: true })
    await abrir()
    const r = await pedir('/api/apps')
    expect(r.status).toBe(200)
    const { apps } = (await r.json()) as AppsCelular
    expect(apps.map((a) => a.nombre)).toEqual(['Alfa', 'Gamma'])
    expect(apps[0]).toEqual({
      id: idDeProyecto(join(base, 'Alfa')),
      nombre: 'Alfa',
      inicial: 'Al',
      icono: null,
      paquete: 'ar.alfa.app',
      version: '1.2.0',
      codigo: 10200,
      bytes: APK.length,
      sha256: huella(APK),
    })

    const apk = await pedir(`/api/apps/${apps[0]?.id}/apk`)
    expect(apk.status).toBe(200)
    const llego = Buffer.from(await apk.arrayBuffer())
    expect(llego.length).toBe(APK.length)
    expect(huella(llego)).toBe(huella(APK))
  })

  it('sin la clave, nada; un proyecto sin APK o archivado, 404', async () => {
    await dejarApk('Alfa')
    await dejarApk('Delta')
    await mkdir(join(base, 'Beta'), { recursive: true })
    await abrir()
    expect((await pedir('/api/apps', false)).status).toBe(401)
    expect((await pedir(`/api/apps/${idDeProyecto(join(base, 'Alfa'))}/apk`, false)).status).toBe(401)
    expect((await pedir(`/api/apps/${idDeProyecto(join(base, 'Beta'))}/apk`)).status).toBe(404)
    expect((await pedir(`/api/apps/${idDeProyecto(join(base, 'Delta'))}/apk`)).status).toBe(404)
    expect((await pedir('/api/apps/..%2F..%2Fsecreto/apk')).status).toBe(404)
  })
})

describe('qué botón lleva cada app en el celular', () => {
  const app: AppDeProyecto = {
    id: 'a'.repeat(16),
    nombre: 'Alfa',
    inicial: 'Al',
    icono: null,
    paquete: 'ar.alfa.app',
    version: '1.2.0',
    codigo: 10200,
    bytes: 12 * 1024 * 1024,
    sha256: 'b'.repeat(64),
  }

  it('Instalar si no está, Actualizar si la de la PC es más nueva, Abrir si está al día', () => {
    expect(queHacer(app, undefined)).toBe('instalar')
    expect(queHacer(app, { codigo: null, version: null })).toBe('instalar')
    expect(queHacer(app, { codigo: 10100, version: '1.1.0' })).toBe('actualizar')
    expect(queHacer(app, { codigo: 10200, version: '1.2.0' })).toBe('abrir')
    // Una instalada más nueva que la de la PC (armada en otro lado) no se baja de versión.
    expect(queHacer(app, { codigo: 10300, version: '1.3.0' })).toBe('abrir')
  })

  it('el archivo bajado es uno por proyecto, con un nombre que el celular acepta', () => {
    expect(archivoDeApp(app)).toBe(`app-${'a'.repeat(16)}.apk`)
    expect(archivoDeApp(app)).toMatch(/^[a-z0-9-]{1,40}\.apk$/)
    expect(tamanoALaVista(app.bytes)).toBe('12 MB')
    expect(tamanoALaVista(850 * 1024)).toBe('850 KB')
  })
})

describe('la sección Android de la Tienda de la PC (T-252)', () => {
  it('lista por nombre las apps de Android de tus proyectos, sin archivados, rotos ni la app del celular', async () => {
    await dejarApk('Gamma', { version: '0.1.2' })
    await dejarApk('Alfa')
    await dejarApk('Delta')
    await dejarApk('Iridium', { paquete: 'ar.iridium.movil' })
    await dejarApk('Beta', { ficha: '{ roto' })
    const tarjetas = [
      tarjeta('Gamma', { icono: 'iridium-icono://gamma' }),
      tarjeta('Alfa'),
      tarjeta('Beta'),
      tarjeta('Delta', { archivado: true }),
      tarjeta('Iridium'),
      tarjeta('Epsilon'),
    ]
    const apps = await appsAndroid(tarjetas, lectorApks())
    expect(apps.map((a) => a.nombre)).toEqual(['Alfa', 'Gamma'])
    expect(apps[1]).toEqual({
      id: idDeProyecto(join(base, 'Gamma')),
      ruta: join(base, 'Gamma'),
      nombre: 'Gamma',
      inicial: 'Ga',
      icono: 'iridium-icono://gamma',
      version: '0.1.2',
      bytes: APK.length,
    })
    expect(lineaDeAndroid(apps[1]!)).toBe('Versión 0.1.2 · 200 KB · se instala desde el celular, en Apps')
  })

  it('sin APK en ningún proyecto, la sección no tiene nada que mostrar', async () => {
    expect(await appsAndroid([tarjeta('Alfa'), tarjeta('Beta')], lectorApks())).toEqual([])
  })
})
