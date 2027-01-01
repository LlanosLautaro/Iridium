// T-182, T-237 — Hacer pública una app de escritorio y Volver a privada (D-295, D-312, D-338): el bloque de Ajustes ›
// Este proyecto (privada o pública, desde lo que arma esta PC con la receta), la vista previa con lo guardado, el
// repaso por partes sobre el instalador de esta PC, Hacer pública (solo si nada frena y con el instalador repasado: sube
// el instalador con su `latest.yml` al repo de instaladores y escribe la ficha 2), Poner al día con una versión nueva,
// la primera app que crea el catálogo, el push que choca y Volver a privada; y en otra PC, Instalar y Actualizar desde
// el repo de instaladores. Con la Tienda de muestra en una carpeta: el catálogo es un repo de git local y nada sale de
// la PC.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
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
  subirVersionNueva,
} from '../../src/main/app/publicar-tienda'
import { instalar, leerFichaVista, leerTiendaVista } from '../../src/main/app/tienda'
import {
  escribirLatestYml,
  esDuenoDelCatalogo,
  esMayor,
  instaladaDelBuilder,
  leerLatestYml,
  leerListaDeVersiones,
  versionesDelBuilder,
} from '../../src/main/core/tienda'
import { lectorApks } from '../../src/main/infra/apk-proyectos'
import { ChoqueEnElCatalogo, ClonCatalogo } from '../../src/main/infra/catalogo-tienda'
import { apiEnCarpeta } from '../../src/main/infra/instaladores-tienda'
import { LectorTienda } from '../../src/main/infra/tienda'
import {
  correrDeMuestra,
  pedirDeMuestra,
  REPO_MUESTRA,
  repasarDeMuestra,
  versionesDeMuestra,
} from '../../src/main/infra/tienda-muestra'
import {
  armarGamma,
  armarTiendaMuestra,
  catalogoConGit,
  deltaPublica,
  disenoDeGamma,
  png,
  versionDeGamma,
} from '../muestras/tienda'
import { repoModelo } from '../preparar/repo-modelo'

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
let local: string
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
    localAppData: local,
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

const tiendaDeMuestra = repoModelo(async (en) => {
  await armarTiendaMuestra(en)
  await catalogoConGit(en)
}, 'catalogo')

beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-publicar-'))
  carpetas.push(base)
  raiz = join(base, 'PROYECTOS')
  muestra = join(base, 'muestra')
  local = join(base, 'local')
  creado = 0
  cuentas = ['muestra']
  await mkdir(raiz, { recursive: true })
  await tiendaDeMuestra(muestra)
})

describe('el bloque En la tienda', { timeout: 40_000 }, () => {
  it('privada con la versión que armó esta PC; sin armarse acá, sin versiones; sin ser el dueño o sin app, no está', async () => {
    const gamma = await armarGamma(raiz, local)
    const p = servicios()
    expect(await enLaTienda(p, gamma)).toEqual({ tipo: 'privada', nombre: 'Gamma', version: '2.0.0' })
    cuentas = ['otra']
    expect(await enLaTienda(p, gamma)).toEqual({ tipo: 'no' })
    cuentas = ['muestra']
    await writeFile(join(gamma, 'docs', 'scripts.md'), '# Scripts\n')
    expect(await enLaTienda(p, gamma)).toEqual({ tipo: 'no' })
    await armarGamma(raiz, local)
    // Ya no hace falta que publique sus versiones en GitHub; sí que se arme en esta PC (su lista.json).
    await rm(join(local, 'gamma-versiones', 'lista.json'))
    expect(await enLaTienda(p, gamma)).toEqual({ tipo: 'sin-versiones', nombre: 'Gamma' })
  })
  it('lee la lista de la carpeta de versiones y escribe un latest.yml que se vuelve a leer', () => {
    expect(leerListaDeVersiones('{"version":"1.4.27","instalador":"Alfa-Setup-1.4.27.exe"}')).toEqual({
      version: '1.4.27',
      instalador: 'Alfa-Setup-1.4.27.exe',
    })
    expect(leerListaDeVersiones('{"version":"1.4.27","instalador":"../otra/Alfa.exe"}')).toBeNull()
    expect(leerListaDeVersiones('{"version":"uno","instalador":"Alfa.exe"}')).toBeNull()
    expect(leerListaDeVersiones('no es json')).toBeNull()
    const sha = Buffer.alloc(64, 3).toString('base64')
    const yml = escribirLatestYml({
      version: '1.4.27',
      archivo: 'Alfa-Setup-1.4.27.exe',
      sha512: sha,
      tamano: 1234,
      fecha: '2026-12-15T10:00:00.000Z',
    })
    expect(leerLatestYml(yml)).toEqual({
      version: '1.4.27',
      archivo: 'Alfa-Setup-1.4.27.exe',
      sha512: sha,
      tamano: 1234,
      fecha: '2026-12-15T10:00:00.000Z',
    })
    expect(yml).toContain('files:\n  - url: Alfa-Setup-1.4.27.exe')
  })
  it('qué versión es mayor', () => {
    expect(esMayor('1.4.28', '1.4.27')).toBe(true)
    expect(esMayor('1.10.0', '1.9.9')).toBe(true)
    expect(esMayor('2.0.0', '2.0.0')).toBe(false)
    expect(esMayor('1.0.0', '1.0.1')).toBe(false)
    expect(esMayor('1.0.0', '1.0.0-beta')).toBe(true)
    expect(esMayor('1.0.0.0', '1.0.0')).toBe(false)
    expect(esMayor('rara', '1.0.0')).toBe(false)
  })
  it('lee la app en app/ y su package.json', async () => {
    const gamma = await armarGamma(raiz, local)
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
  it('el proyecto de una app: el que la arma (por su carpeta) o el que publica en ese repo de versiones, sin distinguir mayúsculas', async () => {
    const raiz = await mkdtemp(join(tmpdir(), 'iridium-tienda-proyecto-'))
    carpetas.push(raiz)
    const gamma = await armarGamma(raiz, join(raiz, 'local'))
    const otro = join(raiz, 'Delta')
    await mkdir(otro)
    expect(await proyectoDeLaApp([otro, gamma], { versiones: null, paquete: null, carpeta: 'Gamma' })).toBe(
      gamma,
    )
    expect(
      await proyectoDeLaApp([otro, gamma], { versiones: null, paquete: null, carpeta: 'otra' }),
    ).toBeNull()
    await writeFile(
      join(gamma, 'electron-builder.yml'),
      'productName: Gamma\npublish:\n  provider: github\n  owner: muestra\n  repo: gamma-versiones\n',
    )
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
    const gamma = await armarGamma(raiz, join(raiz, 'local'))
    expect(await maquetasDelProyecto(gamma)).toEqual([])
    await disenoDeGamma(gamma)
    expect(await maquetasDelProyecto(gamma)).toEqual([
      { seccion: 'Inicio', nombre: 'La lista', archivo: 'pantallas/lista.html' },
    ])
  })
})

describe('la vista previa y lo que queda guardado', { timeout: 40_000 }, () => {
  it('abre con lo del proyecto y su última versión; lo editado y las capturas quedan para la próxima vez', async () => {
    const gamma = await armarGamma(raiz, local)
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
      instaladoresNuevo: 'iridium-tienda-apps',
    })
    expect(v.tipo === 'ok' && v.android).toBeFalsy()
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
  it('sin armarse en esta PC: lo dice para pedirle a la IA que lo prepare', async () => {
    const gamma = await armarGamma(raiz, local)
    await rm(join(local, 'gamma-versiones'), { recursive: true })
    const v = await prepararPublicacion(servicios(), gamma)
    expect(v).toMatchObject({ tipo: 'sin-versiones', nombre: 'Gamma', motivo: 'No se arma en esta PC' })
  })
})

describe('el repaso', { timeout: 40_000 }, () => {
  it('la ficha frena por lo privado; el instalador limpio; las capturas solo avisan', async () => {
    const gamma = await armarGamma(raiz, local)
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
    const gamma = await armarGamma(raiz, local, 'frena')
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
    await versionDeGamma(local, '2.0.1', 'terceros')
    const otra = await repasarParte(p, gamma, 'instalador', DATOS, sinAvisar)
    expect(otra.map((l) => [l.clave, l.estado])).toEqual([
      ['instalador', 'limpio'],
      ['terceros', 'avisa'],
    ])
    expect(otra[1]?.titulo).toBe('Lo de terceros (1)')
  })
})

describe('Publicar y Sacar', { timeout: 40_000 }, () => {
  it('hace pública con el instalador repasado: lo sube con su latest.yml, y la ficha 2, las capturas, el índice y el LEEME en un commit con la cuenta', async () => {
    const gamma = await armarGamma(raiz, local)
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
      version: 2,
      id: 'gamma',
      nombre: 'Gamma',
      instaladores: 'muestra/iridium-tienda-apps',
      escritorio: { instalada: { carpeta: 'gamma', exe: 'Gamma.exe' } },
      ultima: { escritorio: '2.0.0' },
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
      'Hacer pública Gamma en la tienda|muestra|muestra@users.noreply.github.com\n',
    )
    // El repo de instaladores: el instalador que armó esta PC y su latest.yml con su huella.
    const release = join(muestra, 'versiones', 'muestra', 'iridium-tienda-apps', 'gamma')
    const subido = await readFile(join(release, 'Gamma-Setup-2.0.0.exe'))
    expect(subido.equals(await readFile(join(local, 'gamma-versiones', 'Gamma-Setup-2.0.0.exe')))).toBe(true)
    expect(leerLatestYml(await readFile(join(release, 'latest.yml'), 'utf8'))).toMatchObject({
      version: '2.0.0',
      archivo: 'Gamma-Setup-2.0.0.exe',
      sha512: createHash('sha512').update(subido).digest('base64'),
      tamano: subido.length,
    })
    expect(await enLaTienda(p, gamma)).toEqual({
      tipo: 'publica',
      nombre: 'Gamma',
      id: 'gamma',
      publicadaEl: '2026-12-08',
      version: '2.0.0',
      armaste: null,
    })
    // Esta PC arma la 2.0.1: el bloque lo dice, y Poner al día la sube y borra la vieja.
    await versionDeGamma(local, '2.0.1', 'limpio')
    olvidarRecientes()
    expect(await enLaTienda(p, gamma)).toMatchObject({ tipo: 'publica', version: '2.0.0', armaste: '2.0.1' })
    await repasarParte(p, gamma, 'instalador', DATOS, sinAvisar)
    expect(await publicar(p, gamma, { ...DATOS, cambios: 'Primera versión.' })).toEqual({ tipo: 'ok' })
    expect((await readdir(release)).sort()).toEqual(['Gamma-Setup-2.0.1.exe', 'latest.yml'])
    expect(gitEn(catalogo, 'log', '-1', '--format=%s')).toBe('Poner al día Gamma en la tienda\n')
    expect(await enLaTienda(p, gamma)).toMatchObject({ tipo: 'publica', version: '2.0.1', armaste: null })
    // Poner al día empieza con lo publicado.
    olvidarRecientes()
    const v = await prepararPublicacion(p, gamma)
    expect(v).toMatchObject({ tipo: 'ok', id: 'gamma', yaPublicada: true })
    expect(await sacar(p, 'gamma')).toEqual({ tipo: 'ok' })
    expect(existsSync(join(catalogo, 'apps', 'gamma'))).toBe(false)
    expect(gitEn(catalogo, 'log', '-1', '--format=%s')).toBe('Sacar Gamma de la tienda\n')
    // Volver a privada borra también su versión del repo de instaladores.
    expect(existsSync(release)).toBe(false)
    expect(await enLaTienda(p, gamma)).toEqual({ tipo: 'privada', nombre: 'Gamma', version: '2.0.1' })
    cuentas = ['otra']
    expect(await sacar(p, 'alfa')).toMatchObject({ tipo: 'error' })
  })
  it('si salió una versión nueva después del repaso, pide repasarla', async () => {
    const gamma = await armarGamma(raiz, local)
    const p = servicios()
    await repasarParte(p, gamma, 'instalador', DATOS, sinAvisar)
    await versionDeGamma(local, '2.0.1', 'frena')
    expect(await publicar(p, gamma, DATOS)).toMatchObject({
      motivo: expect.stringContaining('repasar el instalador 2.0.1'),
    })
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
    const gamma = await armarGamma(raiz, local)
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

describe('escritorio y Android en una ficha (D-338)', { timeout: 40_000 }, () => {
  it('repasa y sube los dos, y la ficha trae las dos apps', async () => {
    const gamma = await armarGamma(raiz, local)
    const apk = join(gamma, '.iridium', 'apk')
    await mkdir(apk, { recursive: true })
    await writeFile(join(apk, 'Gamma-0.5.0.apk'), 'un apk de muestra')
    await writeFile(
      join(apk, 'apk.json'),
      JSON.stringify({ paquete: 'ar.gamma.app', version: '0.5.0', codigo: 5, archivo: 'Gamma-0.5.0.apk' }),
    )
    const p = servicios()
    expect(await enLaTienda(p, gamma)).toEqual({ tipo: 'privada', nombre: 'Gamma', version: '2.0.0' })
    expect(await prepararPublicacion(p, gamma)).toMatchObject({
      tipo: 'ok',
      version: { numero: '2.0.0' },
      conAndroid: '0.5.0',
    })
    const lineas = await repasarParte(p, gamma, 'instalador', DATOS, sinAvisar)
    expect(lineas.map((l) => [l.titulo, l.estado])).toEqual([
      ['El instalador 2.0.0', 'limpio'],
      ['El APK 0.5.0', 'limpio'],
    ])
    expect(await publicar(p, gamma, DATOS)).toEqual({ tipo: 'ok' })
    const release = join(muestra, 'versiones', 'muestra', 'iridium-tienda-apps', 'gamma')
    expect((await readdir(release)).sort()).toEqual([
      'Gamma-0.5.0.apk',
      'Gamma-Setup-2.0.0.exe',
      'android.json',
      'latest.yml',
    ])
    const ficha = JSON.parse(
      await readFile(join(muestra, 'catalogo', 'apps', 'gamma', 'ficha.json'), 'utf8'),
    ) as Record<string, unknown>
    expect(ficha).toMatchObject({
      escritorio: { instalada: { carpeta: 'gamma', exe: 'Gamma.exe' } },
      android: { paquete: 'ar.gamma.app' },
      ultima: { escritorio: '2.0.0', android: '0.5.0' },
    })
  })
})

describe('las versiones nuevas suben solas (D-339)', { timeout: 60_000 }, () => {
  const fichaDeGamma = async () =>
    JSON.parse(await readFile(join(muestra, 'catalogo', 'apps', 'gamma', 'ficha.json'), 'utf8')) as Record<
      string,
      unknown
    >
  it('sube la que armó esta PC con el repaso y cambia solo la versión de la ficha; si frena, no sube y lo dice', async () => {
    const gamma = await armarGamma(raiz, local)
    const p = servicios()
    // Privada: no sube nada sola (hacerla pública es tu botón).
    expect(await subirVersionNueva(p, gamma)).toEqual({ tipo: 'nada' })
    await guardarDatos(p, gamma, { ...DATOS, cambios: 'Primera versión.' })
    await agregarCaptura(p, gamma, png(40, 30, 100, 50))
    await repasarParte(p, gamma, 'instalador', DATOS, sinAvisar)
    expect(await publicar(p, gamma, { ...DATOS, cambios: 'Primera versión.' })).toEqual({ tipo: 'ok' })
    // Al día: nada.
    expect(await subirVersionNueva(p, gamma)).toEqual({ tipo: 'nada' })
    // Esta PC arma la 2.0.1: sube sola.
    await versionDeGamma(local, '2.0.1', 'limpio')
    expect(await subirVersionNueva(p, gamma)).toEqual({ tipo: 'subida', nombre: 'Gamma', version: '2.0.1' })
    const release = join(muestra, 'versiones', 'muestra', 'iridium-tienda-apps', 'gamma')
    expect((await readdir(release)).sort()).toEqual(['Gamma-Setup-2.0.1.exe', 'latest.yml'])
    expect(leerLatestYml(await readFile(join(release, 'latest.yml'), 'utf8'))).toMatchObject({
      version: '2.0.1',
    })
    const catalogo = join(muestra, 'catalogo')
    expect(gitEn(catalogo, 'log', '-1', '--format=%s|%an')).toBe(
      'Versión 2.0.1 de Gamma en la tienda|muestra\n',
    )
    // La ficha cambia solo la versión (y «qué cambió», que hablaba de la de antes); las capturas siguen.
    expect(await fichaDeGamma()).toMatchObject({
      nombre: 'Gamma',
      ultima: { escritorio: '2.0.1' },
      cambios: '',
      capturas: ['captura-1.png'],
      publicadaEl: '2026-12-08',
    })
    expect(existsSync(join(catalogo, 'apps', 'gamma', 'captura-1.png'))).toBe(true)
    expect(await enLaTienda(p, gamma)).toMatchObject({ tipo: 'publica', version: '2.0.1', armaste: null })
    // La 2.0.2 lleva algo privado: no sube, y el bloque de Ajustes lo dice.
    await versionDeGamma(local, '2.0.2', 'frena')
    expect(await subirVersionNueva(p, gamma)).toMatchObject({
      tipo: 'frena',
      version: '2.0.2',
      motivo: expect.stringContaining('El instalador 2.0.2'),
    })
    expect((await readdir(release)).sort()).toEqual(['Gamma-Setup-2.0.1.exe', 'latest.yml'])
    expect(gitEn(catalogo, 'log', '-1', '--format=%s')).toBe('Versión 2.0.1 de Gamma en la tienda\n')
    expect(await enLaTienda(p, gamma)).toMatchObject({
      version: '2.0.1',
      armaste: '2.0.2',
      noSubio: expect.stringContaining('la carpeta de tu usuario'),
    })
    // Sin ser el dueño del catálogo, tampoco.
    await versionDeGamma(local, '2.0.3', 'limpio')
    cuentas = ['otra']
    expect(await subirVersionNueva(p, gamma)).toEqual({ tipo: 'nada' })
    cuentas = ['muestra']
    expect(await subirVersionNueva(p, gamma)).toMatchObject({ tipo: 'subida', version: '2.0.3' })
  })
  it('el APK nuevo sube solo y la de escritorio queda como estaba', async () => {
    const gamma = await armarGamma(raiz, local)
    const apk = join(gamma, '.iridium', 'apk')
    const armarApk = async (version: string) => {
      await rm(apk, { recursive: true, force: true })
      await mkdir(apk, { recursive: true })
      await writeFile(join(apk, `Gamma-${version}.apk`), `un apk de muestra ${version}`)
      await writeFile(
        join(apk, 'apk.json'),
        JSON.stringify({ paquete: 'ar.gamma.app', version, codigo: 5, archivo: `Gamma-${version}.apk` }),
      )
    }
    await armarApk('0.5.0')
    const p = servicios()
    await repasarParte(p, gamma, 'instalador', DATOS, sinAvisar)
    expect(await publicar(p, gamma, DATOS)).toEqual({ tipo: 'ok' })
    await armarApk('0.6.0')
    expect(await subirVersionNueva(p, gamma)).toEqual({ tipo: 'subida', nombre: 'Gamma', version: '0.6.0' })
    const release = join(muestra, 'versiones', 'muestra', 'iridium-tienda-apps', 'gamma')
    expect((await readdir(release)).sort()).toEqual([
      'Gamma-0.6.0.apk',
      'Gamma-Setup-2.0.0.exe',
      'android.json',
      'latest.yml',
    ])
    expect(await fichaDeGamma()).toMatchObject({ ultima: { escritorio: '2.0.0', android: '0.6.0' } })
    expect(gitEn(join(muestra, 'catalogo'), 'log', '-1', '--format=%s')).toBe(
      'Versión 0.6.0 para el celular de Gamma en la tienda\n',
    )
  })
})

describe('en otra PC: Instalar y Actualizar desde el repo de instaladores (D-338)', {
  timeout: 40_000,
}, () => {
  it('instala la de escritorio de una app pública, ve que hay una nueva y la actualiza', async () => {
    await deltaPublica(muestra, '1.0.0')
    const lector = new LectorTienda(join(base, 'otra-pc', 'tienda'), REPO_MUESTRA, pedirDeMuestra(muestra))
    const otra = join(base, 'otra-pc', 'local')
    const pasos: string[] = []
    let abierta = false
    const para = {
      lector,
      localAppData: otra,
      temporal: join(base, 'otra-pc', 'tmp'),
      marcar: async () => undefined,
      correr: correrDeMuestra(otra),
      versionesDe: versionesDeMuestra,
      abierta: async () => abierta,
      avisar: (e: { estado: string }) => pasos.push(e.estado),
      senal: new AbortController().signal,
    }
    const delta = async () => leerFichaVista(lector, 'delta', otra, undefined, versionesDeMuestra)
    expect(await delta()).toMatchObject({
      tipo: 'ok',
      escritorio: true,
      instalada: false,
      version: { numero: '1.0.0' },
      pagina: 'https://github.com/muestra/iridium-tienda-apps/releases/tag/delta',
    })
    expect(await instalar(para, 'delta')).toEqual({ id: 'delta', estado: 'instalada' })
    expect(pasos).toContain('comprobando')
    expect(await readFile(join(otra, 'Programs', 'delta', 'Delta.exe'), 'utf8')).toBe('1.0.0')
    const fila = async () => {
      const l = await leerTiendaVista(lector, otra, versionesDeMuestra)
      return l.tipo === 'ok' ? l.apps.find((a) => a.id === 'delta')?.estado : null
    }
    expect(await fila()).toBe('instalada')
    const ficha = await delta()
    expect(ficha.tipo === 'ok' && ficha.actualizar).toBeFalsy()
    // Sale la 1.1.0: la lista dice Versión nueva y la ficha, Actualizar desde la 1.0.0.
    await deltaPublica(muestra, '1.1.0')
    expect(await fila()).toBe('version-nueva')
    expect(await delta()).toMatchObject({ instalada: true, actualizar: { instalada: '1.0.0' } })
    // Abierta, no: Windows tiene su .exe trabado.
    abierta = true
    expect(await instalar(para, 'delta')).toEqual({
      id: 'delta',
      estado: 'error',
      motivo: 'Cierra Delta para actualizarla',
    })
    abierta = false
    expect(await instalar(para, 'delta')).toEqual({ id: 'delta', estado: 'instalada' })
    expect(await readFile(join(otra, 'Programs', 'delta', 'Delta.exe'), 'utf8')).toBe('1.1.0')
    expect(await fila()).toBe('instalada')
  })
})

describe('el clon del catálogo', { timeout: 40_000 }, () => {
  const elClon = () => {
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
    return { catalogo, clon, otroCambio }
  }

  it('si el push choca con otro cambio, trae lo último y prueba de nuevo', async () => {
    const { catalogo, clon, otroCambio } = elClon()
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
  })

  it('si el push choca dos veces, deja todo como el remoto', async () => {
    const { catalogo, clon, otroCambio } = elClon()
    let n = 1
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
    // Probó dos veces, ni una más.
    expect(n).toBe(3)
    expect(gitEn(join(base, 'clon'), 'status', '--porcelain')).toBe('')
    expect(gitEn(join(base, 'clon'), 'rev-parse', 'HEAD')).toBe(gitEn(catalogo, 'rev-parse', 'HEAD'))
  })
})
