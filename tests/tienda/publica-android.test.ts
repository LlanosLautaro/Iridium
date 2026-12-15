// T-237, T-257 — Lo público de la Tienda para una app de Android (D-338): la ficha versión 2 (escritorio, Android o los
// dos; la versión 1 se sigue leyendo), el `android.json`, el plan de subida, el repo de instaladores (subir, retomar lo
// que quedó a medias, borrar lo viejo y Volver a privada) y, con la Tienda de muestra, Hacer pública una app de Android
// desde su proyecto hasta verla en el catálogo de otra PC y volverla a privada.
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  enLaTienda,
  olvidarRecientes,
  type ParaPublicar,
  prepararPublicacion,
  proyectoDeLaApp,
  publicar,
  repasarParte,
  sacar,
} from '../../src/main/app/publicar-tienda'
import { appsAndroid, leerFichaVista, leerTiendaVista, paquetesPublicos } from '../../src/main/app/tienda'
import { origenEnElApk } from '../../src/main/core/repaso'
import {
  armarFichaAndroid,
  direccionEnInstaladores,
  escribirAndroidJson,
  instaladaDeLaFicha,
  interpretarFicha,
  interpretarIndice,
  leerAndroidJson,
  paginaEnInstaladores,
  paqueteDe,
  planDeSubida,
} from '../../src/main/core/tienda'
import { lectorApks } from '../../src/main/infra/apk-proyectos'
import { ClonCatalogo } from '../../src/main/infra/catalogo-tienda'
import {
  apiEnCarpeta,
  borrarDeInstaladores,
  prepararRepo,
  subirApk,
} from '../../src/main/infra/instaladores-tienda'
import { LectorTienda } from '../../src/main/infra/tienda'
import { pedirDeMuestra, REPO_MUESTRA, repasarDeMuestra } from '../../src/main/infra/tienda-muestra'
import { armarTiendaMuestra, catalogoConGit } from '../muestras/tienda'

const carpetas: string[] = []
afterEach(async () => {
  olvidarRecientes()
  for (const c of carpetas.splice(0)) await rm(c, { recursive: true, force: true, maxRetries: 5 })
})

const V2 = {
  version: 2,
  id: 'epsilon',
  nombre: 'Epsilon',
  descripcion: 'Una app del celular de muestra.',
  capturas: [],
  instaladores: 'cuenta/iridium-tienda-apps',
  android: { paquete: 'ar.epsilon.app' },
  ultima: { android: '1.0.3' },
  publica: 'cuenta',
  cambios: '',
  publicadaEl: '2026-12-13',
}

describe('la ficha versión 2', () => {
  it('se lee con Android, con escritorio o con los dos; sin ninguna, no', () => {
    const f = interpretarFicha(JSON.stringify(V2))
    expect(f && paqueteDe(f)).toBe('ar.epsilon.app')
    expect(f && instaladaDeLaFicha(f)).toBeNull()
    const conEscritorio = interpretarFicha(
      JSON.stringify({ ...V2, escritorio: { instalada: { carpeta: 'epsilon', exe: 'Epsilon.exe' } } }),
    )
    expect(conEscritorio && instaladaDeLaFicha(conEscritorio)).toEqual({
      carpeta: 'epsilon',
      exe: 'Epsilon.exe',
    })
    const { android: _, ...sinNinguna } = V2
    expect(interpretarFicha(JSON.stringify(sinNinguna))).toBeNull()
    expect(interpretarFicha(JSON.stringify({ ...V2, android: { paquete: '../x' } }))).toBeNull()
    expect(interpretarFicha(JSON.stringify({ ...V2, instaladores: 'https://otro/x' }))).toBeNull()
  })

  it('el índice la muestra como una app (no como «más nueva»)', () => {
    const { capturas: _, ...enIndice } = V2
    const r = interpretarIndice(
      JSON.stringify({ version: 2, actualizado: '', apps: [{ ...enIndice, capturas: 0 }] }),
    )
    expect(r.apps).toEqual([
      expect.objectContaining({ tipo: 'app', app: expect.objectContaining({ id: 'epsilon' }) }),
    ])
  })

  it('la arma Hacer pública con lo editado, el id de Android y la versión', () => {
    const f = armarFichaAndroid({
      id: 'epsilon',
      datos: { nombre: ' Epsilon ', descripcion: 'Del celular', cambios: '' },
      icono: null,
      capturas: 2,
      instaladores: 'cuenta/iridium-tienda-apps',
      paquete: 'ar.epsilon.app',
      version: '1.0.3',
      publica: 'cuenta',
      hoy: new Date(2026, 11, 13),
    })
    expect(f).toMatchObject({
      version: 2,
      nombre: 'Epsilon',
      android: { paquete: 'ar.epsilon.app' },
      ultima: { android: '1.0.3' },
      capturas: ['captura-1.png', 'captura-2.png'],
      publicadaEl: '2026-12-13',
    })
  })

  it('las direcciones del repo de instaladores, sin carpetas', () => {
    expect(direccionEnInstaladores('cuenta/iridium-tienda-apps', 'epsilon', 'android.json')).toBe(
      'https://github.com/cuenta/iridium-tienda-apps/releases/download/epsilon/android.json',
    )
    expect(() => direccionEnInstaladores('cuenta/x', 'epsilon', '../a.apk')).toThrow()
    expect(() => direccionEnInstaladores('cuenta/x', '../e', 'a.apk')).toThrow()
    expect(paginaEnInstaladores('cuenta/iridium-tienda-apps', 'epsilon')).toBe(
      'https://github.com/cuenta/iridium-tienda-apps/releases/tag/epsilon',
    )
  })
})

describe('el android.json', () => {
  const A = {
    paquete: 'ar.epsilon.app',
    version: '1.0.3',
    codigo: 3,
    archivo: 'Epsilon-1.0.3.apk',
    sha256: 'a'.repeat(64),
    bytes: 10,
  }
  it('se escribe y se vuelve a leer', () => {
    expect(leerAndroidJson(escribirAndroidJson(A))).toEqual(A)
  })
  it('no acepta un archivo con carpetas, una huella rota ni algo que no es JSON', () => {
    expect(leerAndroidJson(JSON.stringify({ ...A, archivo: '../x.apk' }))).toBeNull()
    expect(leerAndroidJson(JSON.stringify({ ...A, archivo: 'x.exe' }))).toBeNull()
    expect(leerAndroidJson(JSON.stringify({ ...A, sha256: 'xyz' }))).toBeNull()
    expect(leerAndroidJson('no')).toBeNull()
  })
})

describe('lo propio y lo de terceros de un APK', () => {
  it('res, el manifiesto y lo que no es código de assets son propios; el código, aparte; lib y META-INF, de terceros', () => {
    expect(origenEnElApk('assets/public/index.html')).toBe('propio')
    expect(origenEnElApk('res/layout/a.xml')).toBe('propio')
    expect(origenEnElApk('AndroidManifest.xml')).toBe('propio')
    expect(origenEnElApk('assets/public/assets/index-abc.js')).toBe('codigo')
    expect(origenEnElApk('classes.dex')).toBe('codigo')
    expect(origenEnElApk('classes2.dex')).toBe('codigo')
    expect(origenEnElApk('lib/arm64-v8a/libx.so')).toBe('terceros')
    expect(origenEnElApk('META-INF/MANIFEST.MF')).toBe('terceros')
    expect(origenEnElApk('kotlin/collections/x.kotlin_builtins')).toBe('terceros')
  })
})

describe('el plan de subida', () => {
  it('sube el APK que falta, cambia los datos y borra los APK viejos', () => {
    const plan = planDeSubida(
      [
        { nombre: 'E-1.0.2.apk', bytes: 5 },
        { nombre: 'android.json', bytes: 1 },
      ],
      { nombre: 'E-1.0.3.apk', bytes: 6 },
      'android.json',
    )
    expect(plan).toEqual({
      subir: true,
      reemplazarAntes: false,
      borrarDespues: ['E-1.0.2.apk'],
      datosViejo: true,
      datosNuevoColgado: false,
    })
  })
  it('el mismo APK ya subido no se sube otra vez; con otro tamaño, se reemplaza', () => {
    expect(
      planDeSubida([{ nombre: 'E.apk', bytes: 6 }], { nombre: 'E.apk', bytes: 6 }, 'android.json').subir,
    ).toBe(false)
    expect(
      planDeSubida([{ nombre: 'E.apk', bytes: 5 }], { nombre: 'E.apk', bytes: 6 }, 'android.json'),
    ).toMatchObject({
      subir: true,
      reemplazarAntes: true,
    })
  })
})

describe('el repo de instaladores', () => {
  let base: string
  beforeEach(async () => {
    base = await mkdtemp(join(tmpdir(), 'iridium-instaladores-'))
    carpetas.push(base)
  })
  const apk = async (nombre: string, contenido: string) => {
    const ruta = join(base, nombre)
    await writeFile(ruta, contenido)
    return { ruta, archivo: nombre, bytes: contenido.length, datos: JSON.stringify({ archivo: nombre }) }
  }
  const archivos = async () => (await readdir(join(base, 'r', 'cuenta', 'apps', 'epsilon'))).sort()

  it('se crea la primera vez con su LEEME; después no', async () => {
    const api = apiEnCarpeta(join(base, 'r'), 'cuenta/apps')
    expect(await prepararRepo(api)).toBe(true)
    expect(await prepararRepo(api)).toBe(false)
    expect(await readFile(join(base, 'r', 'cuenta', 'apps', 'LEEME.md'), 'utf8')).toMatch(
      /código de cada app no está/,
    )
  })

  it('subir deja un solo APK y su android.json; la versión que no existe se crea', async () => {
    const api = apiEnCarpeta(join(base, 'r'), 'cuenta/apps')
    await subirApk(api, 'epsilon', 'Epsilon', await apk('E-1.0.2.apk', 'viejo'))
    expect(api.llamadas).toContain('crearVersion epsilon')
    await subirApk(api, 'epsilon', 'Epsilon', await apk('E-1.0.3.apk', 'nuevito'))
    expect(await archivos()).toEqual(['E-1.0.3.apk', 'android.json'])
    expect(await readFile(join(base, 'r', 'cuenta', 'apps', 'epsilon', 'android.json'), 'utf8')).toContain(
      'E-1.0.3.apk',
    )
    // El mismo otra vez: no se sube el APK, solo los datos.
    api.llamadas.length = 0
    await subirApk(api, 'epsilon', 'Epsilon', await apk('E-1.0.3.apk', 'nuevito'))
    expect(api.llamadas.filter((l) => l.startsWith('subir'))).toEqual(['subir android.json.nuevo'])
  })

  it('el orden deja siempre un android.json que nombra un APK que está; lo que falla en el medio se retoma', async () => {
    const carpeta = join(base, 'r')
    await subirApk(
      apiEnCarpeta(carpeta, 'cuenta/apps'),
      'epsilon',
      'Epsilon',
      await apk('E-1.0.2.apk', 'viejo'),
    )
    // Falla al cambiarle el nombre: queda el android.json.nuevo colgado y el APK nuevo al lado del viejo.
    const falla = apiEnCarpeta(carpeta, 'cuenta/apps', { llamada: 'renombrar' })
    await expect(subirApk(falla, 'epsilon', 'Epsilon', await apk('E-1.0.3.apk', 'nuevito'))).rejects.toThrow()
    expect(await archivos()).toEqual(['E-1.0.2.apk', 'E-1.0.3.apk', 'android.json.nuevo'])
    // La próxima vez se retoma: el colgado se borra y todo queda bien.
    const api = apiEnCarpeta(carpeta, 'cuenta/apps')
    await subirApk(api, 'epsilon', 'Epsilon', await apk('E-1.0.3.apk', 'nuevito'))
    expect(api.llamadas).toContain('borrarArchivo android.json.nuevo')
    expect(await archivos()).toEqual(['E-1.0.3.apk', 'android.json'])
  })

  it('Volver a privada borra la versión de la app; si no estaba, no hace nada', async () => {
    const api = apiEnCarpeta(join(base, 'r'), 'cuenta/apps')
    await subirApk(api, 'epsilon', 'Epsilon', await apk('E-1.0.3.apk', 'nuevito'))
    await borrarDeInstaladores(api, 'epsilon')
    expect(existsSync(join(base, 'r', 'cuenta', 'apps', 'epsilon'))).toBe(false)
    api.llamadas.length = 0
    await borrarDeInstaladores(api, 'epsilon')
    expect(api.llamadas).toEqual(['version epsilon'])
  })
})

describe('Hacer pública una app de Android, con la Tienda de muestra', { timeout: 60_000 }, () => {
  let base: string
  let muestra: string
  let proyecto: string
  let repasoApk: 'limpio' | 'frena'

  const APK = 'contenido del apk de epsilon'
  const armarProyecto = async (version: string, codigo: number) => {
    const carpeta = join(proyecto, '.iridium', 'apk')
    await rm(carpeta, { recursive: true, force: true })
    await mkdir(carpeta, { recursive: true })
    const archivo = `Epsilon-${version}.apk`
    await writeFile(join(carpeta, archivo), `${APK} ${version}`)
    await writeFile(
      join(carpeta, 'apk.json'),
      JSON.stringify({ paquete: 'ar.epsilon.app', version, codigo, archivo }),
    )
  }

  const servicios = (): ParaPublicar => {
    const lector = new LectorTienda(join(base, 'datos', 'tienda'), REPO_MUESTRA, pedirDeMuestra(muestra))
    const remoto = { url: join(muestra, 'catalogo'), crear: async () => undefined }
    return {
      lector,
      catalogo: REPO_MUESTRA,
      clon: new ClonCatalogo(join(base, 'datos', 'tienda', 'clon'), remoto),
      remoto,
      cuentas: async () => ['muestra'],
      carpeta: join(base, 'datos', 'tienda'),
      temporal: join(base, 'tmp'),
      localAppData: join(base, 'local'),
      privado: () => ({
        privado: {
          carpetaProyectos: join(base, 'PROYECTOS'),
          usuario: 'persona',
          correo: 'persona@ejemplo.com',
        },
        nombres: ['Alfa'],
      }),
      repasarInstalador: repasarDeMuestra,
      apks: lectorApks(),
      instaladores: apiEnCarpeta(join(muestra, 'versiones'), `${REPO_MUESTRA}-apps`),
      repasarApk: async () => ({
        hallazgos:
          repasoApk === 'frena'
            ? [{ tipo: 'carpeta-usuario', archivo: 'assets/public/index.js', veces: 1, frena: true }]
            : [{ tipo: 'proyecto', archivo: 'lib/arm64-v8a/libx.so', veces: 1, frena: false }],
        archivos: 3,
        propios: 1,
      }),
      repasarCapturas: async () => ({ ocr: true, hallazgos: [] }),
      imagenes: { achicar: () => null },
      ahora: () => new Date(2026, 11, 13, 10, 0),
    }
  }

  beforeEach(async () => {
    base = await mkdtemp(join(tmpdir(), 'iridium-publica-android-'))
    carpetas.push(base)
    muestra = join(base, 'muestra')
    proyecto = join(base, 'PROYECTOS', 'Epsilon')
    repasoApk = 'limpio'
    await mkdir(join(proyecto, 'docs'), { recursive: true })
    await writeFile(
      join(proyecto, '.proyecto.json'),
      JSON.stringify({ version: 1, estado: 'en-desarrollo', descripcion: 'Una app del celular de muestra.' }),
    )
    await armarProyecto('1.0.3', 3)
    await armarTiendaMuestra(muestra)
    await catalogoConGit(muestra)
  })

  it('privada, Hacer pública con el repaso del APK, pública en el catálogo y Volver a privada', async () => {
    const p = servicios()
    expect(await enLaTienda(p, proyecto)).toEqual({
      tipo: 'privada',
      nombre: 'Epsilon',
      version: '1.0.3',
    })

    const vista = await prepararPublicacion(p, proyecto)
    expect(vista).toMatchObject({
      tipo: 'ok',
      id: 'epsilon',
      datos: { nombre: 'Epsilon', descripcion: 'Una app del celular de muestra.' },
      version: { numero: '1.0.3' },
      yaPublicada: false,
      instaladoresNuevo: 'iridium-tienda-apps',
      android: true,
    })
    const datos = { nombre: 'Epsilon', descripcion: 'Una app del celular de muestra.', cambios: '' }

    // Sin repasar el APK no se publica.
    expect(await publicar(p, proyecto, datos)).toEqual({
      tipo: 'error',
      motivo: 'Hay que repasar el APK 1.0.3 antes de publicarlo',
    })
    const lineas = await repasarParte(p, proyecto, 'instalador', datos, () => undefined)
    expect(lineas.map((l) => [l.titulo, l.estado])).toEqual([
      ['El APK 1.0.3', 'limpio'],
      ['Lo de terceros (1)', 'avisa'],
    ])
    expect(await publicar(p, proyecto, datos)).toEqual({ tipo: 'ok' })

    // Arriba: el APK y su android.json, con la huella del archivo.
    const subidos = join(muestra, 'versiones', 'muestra', 'iridium-tienda-apps')
    expect((await readdir(join(subidos, 'epsilon'))).sort()).toEqual(['Epsilon-1.0.3.apk', 'android.json'])
    const datosArriba = leerAndroidJson(await readFile(join(subidos, 'epsilon', 'android.json'), 'utf8'))
    expect(datosArriba).toMatchObject({
      paquete: 'ar.epsilon.app',
      version: '1.0.3',
      codigo: 3,
      sha256: createHash('sha256').update(`${APK} 1.0.3`).digest('hex'),
    })

    // En esta PC el bloque dice pública; un armado nuevo se nota.
    expect(await enLaTienda(p, proyecto)).toMatchObject({
      tipo: 'publica',
      id: 'epsilon',
      version: '1.0.3',
      armaste: null,
    })
    await armarProyecto('1.0.4', 4)
    expect(await enLaTienda(p, proyecto)).toMatchObject({
      tipo: 'publica',
      version: '1.0.3',
      armaste: '1.0.4',
    })
    // Un APK nuevo pide su propio repaso: la línea dice la versión que se sube (lo encontró el evaluador).
    expect(await publicar(p, proyecto, datos)).toMatchObject({
      tipo: 'error',
      motivo: 'Hay que repasar el APK 1.0.4 antes de publicarlo',
    })
    expect((await repasarParte(p, proyecto, 'instalador', datos, () => undefined))[0]?.titulo).toBe(
      'El APK 1.0.4',
    )
    expect(await proyectoDeLaApp([proyecto], { versiones: null, paquete: 'ar.epsilon.app' }, p.apks)).toBe(
      proyecto,
    )

    // En la Iridium de otra PC: en el catálogo, para el celular, con su versión y su tamaño, sin Instalar.
    const otra = new LectorTienda(join(base, 'otra-pc'), REPO_MUESTRA, pedirDeMuestra(muestra))
    const lista = await leerTiendaVista(otra, join(base, 'local'))
    expect(lista.tipo === 'ok' && lista.apps.find((a) => a.id === 'epsilon')).toMatchObject({
      android: true,
      estado: null,
    })
    expect(await leerFichaVista(otra, 'epsilon', join(base, 'local'))).toMatchObject({
      tipo: 'ok',
      android: true,
      versiones: null,
      pagina: 'https://github.com/muestra/iridium-tienda-apps/releases/tag/epsilon',
      version: { numero: '1.0.3', tamano: `${APK} 1.0.3`.length },
      instalada: false,
    })
    // La sección Android de esta PC ya no la muestra: está en el catálogo.
    expect(await paquetesPublicos(otra)).toEqual(new Set(['ar.epsilon.app']))

    // Volver a privada: sale del catálogo y del repo de instaladores.
    expect(await sacar(p, 'epsilon')).toEqual({ tipo: 'ok' })
    expect(existsSync(join(subidos, 'epsilon'))).toBe(false)
    expect(await enLaTienda(p, proyecto)).toMatchObject({ tipo: 'privada', version: '1.0.4' })
  })

  it('si el repaso del APK frena, no sale nada', async () => {
    repasoApk = 'frena'
    const p = servicios()
    const datos = { nombre: 'Epsilon', descripcion: '', cambios: '' }
    const lineas = await repasarParte(p, proyecto, 'instalador', datos, () => undefined)
    expect(lineas[0]).toMatchObject({ titulo: 'El APK 1.0.3', estado: 'frena' })
    expect(await publicar(p, proyecto, datos)).toEqual({
      tipo: 'error',
      motivo: 'El APK lleva algo privado: el repaso frena',
    })
    expect(existsSync(join(muestra, 'versiones', 'muestra', 'iridium-tienda-apps', 'epsilon'))).toBe(false)
  })

  it('las apps de Android de la PC que son públicas no se repiten en la sección Android', async () => {
    const tarjeta = { ruta: proyecto, nombre: 'Epsilon', inicial: 'E', icono: null, archivado: false }
    // biome-ignore lint/suspicious/noExplicitAny: solo los campos que lee appsAndroid.
    const t = [tarjeta as any]
    expect(await appsAndroid(t, lectorApks())).toHaveLength(1)
    expect(await appsAndroid(t, lectorApks(), new Set(['ar.epsilon.app']))).toHaveLength(0)
  })
})
