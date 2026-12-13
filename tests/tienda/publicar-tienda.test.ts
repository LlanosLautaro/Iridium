// T-182 — Publicar y Sacar de la Tienda (D-295 › Publicar en la tienda y Sacar de la tienda, D-312): leer de dónde publica
// sus versiones cada app, el bloque de Ajustes › Este proyecto, la vista previa con lo guardado, el repaso por partes,
// Publicar (solo si nada frena y con el instalador repasado), la primera app que crea el catálogo, el push que choca y
// Sacar. Con la Tienda de muestra en una carpeta: el catálogo es un repo de git local y nada sale de la PC.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { frenaElRepaso, pedidoParaSacar } from '../../src/compartido/tienda'
import { maquetasDelProyecto } from '../../src/main/app/diseno'
import {
  agregarCaptura,
  enLaTienda,
  guardarDatos,
  leerAppDelProyecto,
  olvidarRecientes,
  ordenarCapturas,
  type ParaPublicar,
  prepararPublicacion,
  proyectoDeLaApp,
  publicar,
  repasarParte,
  sacar,
} from '../../src/main/app/publicar-tienda'
import { esDuenoDelCatalogo, instaladaDelBuilder, versionesDelBuilder } from '../../src/main/core/tienda'
import { lectorApks } from '../../src/main/infra/apk-proyectos'
import { ChoqueEnElCatalogo, ClonCatalogo } from '../../src/main/infra/catalogo-tienda'
import { apiEnCarpeta } from '../../src/main/infra/instaladores-tienda'
import { LectorTienda } from '../../src/main/infra/tienda'
import { pedirDeMuestra, REPO_MUESTRA, repasarDeMuestra } from '../../src/main/infra/tienda-muestra'
import {
  armarGamma,
  armarTiendaMuestra,
  catalogoConGit,
  disenoDeGamma,
  png,
  versionDeGamma,
} from '../muestras/tienda'

const carpetas: string[] = []
afterEach(async () => {
  olvidarRecientes()
  for (const c of carpetas.splice(0)) await rm(c, { recursive: true, force: true, maxRetries: 5 })
})

const gitEn = (carpeta: string, ...args: string[]) =>
  execFileSync('git', ['-c', 'core.autocrlf=false', ...args], { cwd: carpeta, encoding: 'utf8' })

describe('de dónde publica sus versiones una app', () => {
  it('lee el publish de electron-builder.yml en bloque, en una línea, como lista y con comillas', () => {
    expect(
      versionesDelBuilder(
        'appId: x\npublish:\n  provider: github\n  owner: ana\n  repo: alfa-versiones\nnsis:\n  oneClick: true\n',
        'yml',
      ),
    ).toBe('ana/alfa-versiones')
    expect(versionesDelBuilder('publish: { provider: github, owner: ana, repo: "alfa" }\n', 'yml')).toBe(
      'ana/alfa',
    )
    expect(
      versionesDelBuilder(
        "publish:\n  - provider: generic\n    url: https://x\n  - provider: github\n    owner: 'ana'\n    repo: beta\n",
        'yml',
      ),
    ).toBe('ana/beta')
    expect(versionesDelBuilder('publish:\n  provider: s3\n  bucket: x\n', 'yml')).toBeNull()
    expect(versionesDelBuilder('appId: x\n', 'yml')).toBeNull()
    expect(
      versionesDelBuilder('publish:\n  provider: github\n  owner: ana\n  repo: ../otro\n', 'yml'),
    ).toBeNull()
  })
  it('lee el build del package.json', () => {
    const pkg = (publish: unknown) => JSON.stringify({ name: 'alfa', build: { publish } })
    expect(
      versionesDelBuilder(pkg({ provider: 'github', owner: 'ana', repo: 'alfa-versiones' }), 'json'),
    ).toBe('ana/alfa-versiones')
    expect(versionesDelBuilder(pkg([{ provider: 'github', owner: 'ana', repo: 'x' }]), 'json')).toBe('ana/x')
    expect(versionesDelBuilder(pkg('github'), 'json')).toBeNull()
  })
  it('dónde queda instalada: Programs\\<name>\\<productName>.exe', () => {
    expect(instaladaDelBuilder('gamma', 'Gamma')).toEqual({ carpeta: 'gamma', exe: 'Gamma.exe' })
    expect(instaladaDelBuilder('gamma', null)).toEqual({ carpeta: 'gamma', exe: 'gamma.exe' })
    expect(instaladaDelBuilder('../x', 'X')).toBeNull()
  })
  it('el dueño del catálogo, sin distinguir mayúsculas', () => {
    expect(esDuenoDelCatalogo('Muestra/iridium-tienda', ['otra', 'muestra'])).toBe('muestra')
    expect(esDuenoDelCatalogo('muestra/iridium-tienda', ['otra'])).toBeNull()
  })
})

let base: string
let raiz: string
let muestra: string
let creado: number
let cuentas: string[]

function servicios(o: { crear?: () => Promise<void> } = {}): ParaPublicar {
  const lector = new LectorTienda(join(base, 'datos', 'tienda'), REPO_MUESTRA, pedirDeMuestra(muestra))
  const remoto = {
    url: join(muestra, 'catalogo'),
    crear:
      o.crear ??
      (async () => {
        creado++
      }),
  }
  return {
    lector,
    catalogo: REPO_MUESTRA,
    clon: new ClonCatalogo(join(base, 'datos', 'tienda', 'clon'), remoto),
    remoto,
    cuentas: async () => cuentas,
    carpeta: join(base, 'datos', 'tienda'),
    temporal: join(base, 'tmp'),
    privado: () => ({
      privado: { carpetaProyectos: raiz, usuario: 'persona', correo: 'persona@ejemplo.com' },
      nombres: ['Delta Secreto', 'Alfa'],
    }),
    repasarInstalador: repasarDeMuestra,
    apks: lectorApks(),
    instaladores: apiEnCarpeta(join(muestra, 'versiones'), `${REPO_MUESTRA}-apps`),
    repasarApk: async () => ({ hallazgos: [], archivos: 1, propios: 1 }),
    repasarCapturas: async (imagenes, _reglas, nombre) => ({
      ocr: true,
      hallazgos:
        imagenes.length > 1
          ? [{ tipo: 'proyecto', archivo: nombre(imagenes[1] ?? ''), veces: 1, frena: true }]
          : [],
    }),
    // Achicar «de mentira»: la misma imagen si es un PNG.
    imagenes: { achicar: (b) => (b.subarray(1, 4).toString() === 'PNG' ? b : null) },
    ahora: () => new Date(2026, 11, 8, 10, 30),
  }
}

const sinAvisar = () => undefined
const DATOS = { nombre: 'Gamma', descripcion: 'Convierte documentos a PDF sin internet', cambios: '' }

beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-publicar-'))
  carpetas.push(base)
  raiz = join(base, 'PROYECTOS')
  muestra = join(base, 'muestra')
  creado = 0
  cuentas = ['muestra']
  await mkdir(raiz, { recursive: true })
  await armarTiendaMuestra(muestra)
  await catalogoConGit(muestra)
})

describe('el bloque En la tienda', { timeout: 40_000 }, () => {
  it('sin publicar, publicada, sin versiones; sin ser el dueño o sin app de escritorio, no está', async () => {
    const gamma = await armarGamma(raiz, muestra)
    const p = servicios()
    expect(await enLaTienda(p, gamma)).toEqual({ tipo: 'sin-publicar', nombre: 'Gamma' })
    cuentas = ['otra']
    expect(await enLaTienda(p, gamma)).toEqual({ tipo: 'no' })
    cuentas = ['muestra']
    await writeFile(join(gamma, 'docs', 'scripts.md'), '# Scripts\n')
    expect(await enLaTienda(p, gamma)).toEqual({ tipo: 'no' })
    await armarGamma(raiz, muestra)
    await writeFile(join(gamma, 'electron-builder.yml'), 'productName: Gamma\n')
    expect(await enLaTienda(p, gamma)).toEqual({ tipo: 'sin-versiones', nombre: 'Gamma' })
  })
  it('lee la app en app/ y su package.json', async () => {
    const gamma = await armarGamma(raiz, muestra)
    await mkdir(join(gamma, 'app'))
    await rm(join(gamma, 'package.json'))
    await rm(join(gamma, 'electron-builder.yml'))
    await writeFile(
      join(gamma, 'app', 'package.json'),
      JSON.stringify({
        name: 'gamma',
        productName: 'Gamma',
        build: { publish: { provider: 'github', owner: 'muestra', repo: 'gamma-versiones' } },
      }),
    )
    expect(await leerAppDelProyecto(gamma)).toMatchObject({
      nombre: 'Gamma',
      versiones: 'muestra/gamma-versiones',
      instalada: { carpeta: 'gamma', exe: 'Gamma.exe' },
    })
  })
})

describe('desde la Tienda y desde Diseño', { timeout: 40_000 }, () => {
  it('el proyecto de una app: el que publica en ese repo de versiones, sin distinguir mayúsculas', async () => {
    const raiz = await mkdtemp(join(tmpdir(), 'iridium-tienda-proyecto-'))
    carpetas.push(raiz)
    const gamma = await armarGamma(raiz, join(raiz, 'muestra'))
    const otro = join(raiz, 'Delta')
    await mkdir(otro)
    expect(
      await proyectoDeLaApp([otro, gamma], { versiones: 'Muestra/Gamma-Versiones', paquete: null }),
    ).toBe(gamma)
    expect(
      await proyectoDeLaApp([otro, gamma], { versiones: 'muestra/otra-versiones', paquete: null }),
    ).toBeNull()
    expect(
      await proyectoDeLaApp([join(raiz, 'no-existe')], {
        versiones: 'muestra/gamma-versiones',
        paquete: null,
      }),
    ).toBeNull()
  })
  it('las maquetas para una captura: las del índice que existen, con su sección', async () => {
    const raiz = await mkdtemp(join(tmpdir(), 'iridium-tienda-maquetas-'))
    carpetas.push(raiz)
    const gamma = await armarGamma(raiz, join(raiz, 'muestra'))
    expect(await maquetasDelProyecto(gamma)).toEqual([])
    await disenoDeGamma(gamma)
    expect(await maquetasDelProyecto(gamma)).toEqual([
      { seccion: 'Inicio', nombre: 'La lista', archivo: 'pantallas/lista.html' },
    ])
  })
})

describe('la vista previa y lo que queda guardado', { timeout: 40_000 }, () => {
  it('abre con lo del proyecto y su última versión; lo editado y las capturas quedan para la próxima vez', async () => {
    const gamma = await armarGamma(raiz, muestra)
    const p = servicios()
    const v = await prepararPublicacion(p, gamma)
    expect(v).toMatchObject({
      tipo: 'ok',
      id: 'gamma',
      datos: DATOS,
      capturas: [],
      version: { numero: '2.0.0' },
      publica: 'muestra',
      catalogoNuevo: null,
      yaPublicada: false,
    })
    await guardarDatos(p, gamma, { ...DATOS, cambios: 'Primera versión en la tienda.' })
    const una = await agregarCaptura(p, gamma, png(40, 30, 100, 50))
    const dos = await agregarCaptura(p, gamma, png(40, 30, 150, 50))
    expect(dos).toHaveLength(2)
    expect(dos[0]?.url).toMatch(/^data:image\/png;base64,/)
    await expect(agregarCaptura(p, gamma, Buffer.from('no es una imagen'))).rejects.toThrow('no se pudo leer')
    const otra = await prepararPublicacion(p, gamma)
    expect(otra).toMatchObject({ datos: { cambios: 'Primera versión en la tienda.' } })
    expect(otra.tipo === 'ok' && otra.capturas.map((c) => c.clave)).toEqual(dos.map((c) => c.clave))
    // Ordenar al revés y sacar una.
    const ordenadas = await ordenarCapturas(p, gamma, [dos[1]?.clave ?? '', una[0]?.clave ?? ''])
    expect(ordenadas.map((c) => c.clave)).toEqual([dos[1]?.clave, una[0]?.clave])
    expect(await ordenarCapturas(p, gamma, [una[0]?.clave ?? ''])).toHaveLength(1)
  })
  it('sin versiones publicadas: lo dice para pedirle a la IA que lo prepare', async () => {
    const gamma = await armarGamma(raiz, muestra)
    await rm(join(muestra, 'versiones', 'muestra', 'gamma-versiones'), { recursive: true })
    const v = await prepararPublicacion(servicios(), gamma)
    expect(v).toMatchObject({ tipo: 'sin-versiones', nombre: 'Gamma' })
  })
})

describe('el repaso', { timeout: 40_000 }, () => {
  it('la ficha frena por lo privado; el instalador limpio; las capturas solo avisan', async () => {
    const gamma = await armarGamma(raiz, muestra)
    const p = servicios()
    const [ficha] = await repasarParte(
      p,
      gamma,
      'ficha',
      { ...DATOS, cambios: `Ahora lee ${raiz}\\docs y Delta Secreto` },
      sinAvisar,
    )
    expect(ficha).toMatchObject({ clave: 'ficha', estado: 'frena' })
    expect(ficha?.detalle.join(' ')).not.toContain(raiz)
    expect(ficha?.detalle.join(' ')).not.toContain('Delta')
    expect(ficha?.resumen).toMatch(
      /^la carpeta de proyectos · una vez · qué cambió|^el nombre de otro proyecto/,
    )
    const [limpia] = await repasarParte(p, gamma, 'ficha', DATOS, sinAvisar)
    expect(limpia).toMatchObject({ estado: 'limpio', resumen: 'sin nada' })
    const avisos: string[] = []
    const instalador = await repasarParte(p, gamma, 'instalador', DATOS, (e) => avisos.push(e.texto))
    expect(instalador).toEqual([
      {
        clave: 'instalador',
        titulo: 'El instalador 2.0.0',
        estado: 'limpio',
        resumen: 'sin nada',
        detalle: [],
      },
    ])
    expect(avisos).toContain('Mirando adentro del instalador…')
    await agregarCaptura(p, gamma, png(40, 30, 100, 50))
    await agregarCaptura(p, gamma, png(40, 30, 150, 50))
    const [capturas] = await repasarParte(p, gamma, 'capturas', DATOS, sinAvisar)
    expect(capturas).toMatchObject({
      clave: 'capturas',
      estado: 'avisa',
      resumen: 'el nombre de otro proyecto · una vez · captura 2',
    })
  })
  it('el instalador que frena por lo propio, y lo de terceros que solo avisa, aparte', async () => {
    const gamma = await armarGamma(raiz, muestra, 'frena')
    const p = servicios()
    const lineas = await repasarParte(p, gamma, 'instalador', DATOS, sinAvisar)
    expect(lineas[0]).toMatchObject({
      estado: 'frena',
      resumen: 'la carpeta de tu usuario · 3 veces · resources/app.asar/out/main/index.js',
    })
    expect(frenaElRepaso(lineas)).toBe(true)
    const pedido = pedidoParaSacar('Gamma', '2.0.0', lineas)
    expect(pedido).toContain('la carpeta de tu usuario · 3 veces')
    expect(pedido).not.toContain(raiz)
    await versionDeGamma(muestra, '2.0.1', 'terceros')
    const otra = await repasarParte(p, gamma, 'instalador', DATOS, sinAvisar)
    expect(otra.map((l) => [l.clave, l.estado])).toEqual([
      ['instalador', 'limpio'],
      ['terceros', 'avisa'],
    ])
    expect(otra[1]?.titulo).toBe('Lo de terceros (1)')
  })
})

describe('Publicar y Sacar', { timeout: 40_000 }, () => {
  it('publica con el instalador repasado: la ficha, las capturas, el índice y el LEEME en un commit con la cuenta', async () => {
    const gamma = await armarGamma(raiz, muestra)
    const p = servicios()
    await guardarDatos(p, gamma, { ...DATOS, cambios: 'Primera versión.' })
    await agregarCaptura(p, gamma, png(40, 30, 100, 50))
    // Sin repasar el instalador, no.
    expect(await publicar(p, gamma, DATOS)).toMatchObject({
      tipo: 'error',
      motivo: expect.stringContaining('repasar el instalador 2.0.0'),
    })
    await repasarParte(p, gamma, 'instalador', DATOS, sinAvisar)
    // La ficha que frena, no.
    expect(
      await publicar(p, gamma, { ...DATOS, descripcion: 'Escribe a persona@ejemplo.com' }),
    ).toMatchObject({ tipo: 'error' })
    expect(await publicar(p, gamma, { ...DATOS, cambios: 'Primera versión.' })).toEqual({ tipo: 'ok' })
    const catalogo = join(muestra, 'catalogo')
    const ficha = JSON.parse(await readFile(join(catalogo, 'apps', 'gamma', 'ficha.json'), 'utf8')) as Record<
      string,
      unknown
    >
    expect(ficha).toMatchObject({
      id: 'gamma',
      nombre: 'Gamma',
      versiones: 'muestra/gamma-versiones',
      instalada: { carpeta: 'gamma', exe: 'Gamma.exe' },
      publica: 'muestra',
      cambios: 'Primera versión.',
      publicadaEl: '2026-12-08',
      capturas: ['captura-1.png'],
    })
    expect(existsSync(join(catalogo, 'apps', 'gamma', 'captura-1.png'))).toBe(true)
    const indice = JSON.parse(await readFile(join(catalogo, 'catalogo.json'), 'utf8')) as {
      apps: { id: string }[]
    }
    expect(indice.apps.map((a) => a.id)).toEqual(['alfa', 'beta', 'gamma'])
    expect(await readFile(join(catalogo, 'LEEME.md'), 'utf8')).toContain('**Gamma**')
    expect(gitEn(catalogo, 'log', '-1', '--format=%s|%an|%ae')).toBe(
      'Publicar Gamma en la tienda|muestra|muestra@users.noreply.github.com\n',
    )
    expect(await enLaTienda(p, gamma)).toMatchObject({
      tipo: 'publicada',
      id: 'gamma',
      publicadaEl: '2026-12-08',
    })
    // Poner al día empieza con lo publicado.
    olvidarRecientes()
    const v = await prepararPublicacion(p, gamma)
    expect(v).toMatchObject({ tipo: 'ok', id: 'gamma', yaPublicada: true })
    expect(await sacar(p, 'gamma')).toEqual({ tipo: 'ok' })
    expect(existsSync(join(catalogo, 'apps', 'gamma'))).toBe(false)
    expect(gitEn(catalogo, 'log', '-1', '--format=%s')).toBe('Sacar Gamma de la tienda\n')
    expect(await enLaTienda(p, gamma)).toEqual({ tipo: 'sin-publicar', nombre: 'Gamma' })
    cuentas = ['otra']
    expect(await sacar(p, 'alfa')).toMatchObject({ tipo: 'error' })
  })
  it('si salió una versión nueva después del repaso, pide repasarla', async () => {
    const gamma = await armarGamma(raiz, muestra)
    const p = servicios()
    await repasarParte(p, gamma, 'instalador', DATOS, sinAvisar)
    await versionDeGamma(muestra, '2.0.1', 'frena')
    expect(await publicar(p, gamma, DATOS)).toMatchObject({ motivo: expect.stringContaining('2.0.1') })
    await repasarParte(p, gamma, 'instalador', DATOS, sinAvisar)
    expect(await publicar(p, gamma, DATOS)).toMatchObject({
      tipo: 'error',
      motivo: expect.stringContaining('frena'),
    })
  })
  it('la primera app crea el catálogo', async () => {
    const vacio = join(muestra, 'catalogo')
    await rm(vacio, { recursive: true, force: true, maxRetries: 5 })
    await mkdir(vacio)
    gitEn(vacio, 'init', '-q', '-b', 'main')
    gitEn(vacio, 'config', 'receive.denyCurrentBranch', 'updateInstead')
    const gamma = await armarGamma(raiz, muestra)
    const p = servicios()
    expect(await p.lector.catalogo()).toMatchObject({ apps: [], origen: 'internet' })
    expect(await prepararPublicacion(p, gamma)).toMatchObject({ catalogoNuevo: 'iridium-tienda' })
    await repasarParte(p, gamma, 'instalador', DATOS, sinAvisar)
    expect(await publicar(p, gamma, DATOS)).toEqual({ tipo: 'ok' })
    expect(creado).toBe(1)
    const indice = JSON.parse(await readFile(join(vacio, 'catalogo.json'), 'utf8')) as {
      apps: { id: string }[]
    }
    expect(indice.apps.map((a) => a.id)).toEqual(['gamma'])
  })
})

describe('el clon del catálogo', { timeout: 40_000 }, () => {
  it('si el push choca con otro cambio, trae lo último y prueba de nuevo; si choca dos veces, deja todo como el remoto', async () => {
    const catalogo = join(muestra, 'catalogo')
    const clon = new ClonCatalogo(join(base, 'clon'), { url: catalogo, crear: async () => undefined })
    const otroCambio = async (n: number) => {
      await writeFile(join(catalogo, `otro-${n}.txt`), 'otro cambio')
      gitEn(catalogo, 'add', '-A')
      gitEn(
        catalogo,
        '-c',
        'user.name=otra',
        '-c',
        'user.email=otra@ejemplo.com',
        'commit',
        '-q',
        '-m',
        `Otro ${n}`,
      )
    }
    let veces = 0
    await clon.cambiar({
      mensaje: 'Uno',
      cuenta: 'muestra',
      ahora: () => new Date(2026, 11, 8),
      cambio: async (c) => {
        if (veces++ === 0) await otroCambio(1)
        await writeFile(join(c, 'nuevo.txt'), 'hola')
      },
    })
    expect(veces).toBe(2)
    expect(gitEn(catalogo, 'log', '--format=%s', '-2')).toBe('Uno\nOtro 1\n')
    let n = 2
    await expect(
      clon.cambiar({
        mensaje: 'Dos',
        cuenta: 'muestra',
        ahora: () => new Date(2026, 11, 8),
        cambio: async (c) => {
          await otroCambio(n++)
          await writeFile(join(c, 'nuevo.txt'), 'chau')
        },
      }),
    ).rejects.toBeInstanceOf(ChoqueEnElCatalogo)
    expect(gitEn(join(base, 'clon'), 'status', '--porcelain')).toBe('')
    expect(gitEn(join(base, 'clon'), 'rev-parse', 'HEAD')).toBe(gitEn(catalogo, 'rev-parse', 'HEAD'))
  })
})
