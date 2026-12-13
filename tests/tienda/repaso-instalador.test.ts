import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { buildSync } from 'esbuild'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  ErrorDeInstalador,
  leerLista,
  repasarInstalador,
  rutaDelSieteZip,
  rutaSegura,
} from '../../src/main/infra/repaso-instalador'
import { rutaDe7za } from '../../tools/siete-zip.mjs'
import { armarAsar, armarInstalador, escribir } from './instalador-de-prueba'

const enWindows = process.platform === 'win32'
const PRIVADO = { carpetaProyectos: 'D:\\Datos\\Mis proyectos', usuario: 'ana', correo: 'ana@ejemplo.com' }
const PROYECTOS = ['Alfa Studio', 'Gamma', 'Beta']

let base = ''
let z = ''
let instalador = ''

beforeAll(async () => {
  if (!enWindows) return
  z = await rutaDe7za()
  base = mkdtempSync(join(tmpdir(), 'iridium-prueba-instalador-'))
  // Lo que va adentro de app.asar: lo propio (out/) y una dependencia (node_modules/).
  const fuente = join(base, 'fuente')
  escribir(
    join(fuente, 'out', 'main', 'index.js'),
    'const raiz = "D:\\\\Datos\\\\Mis proyectos\\\\Alfa Studio"; // Gamma también\n',
  )
  escribir(join(fuente, 'out', 'renderer', 'index.html'), '<p>Hecho con Iridium</p>')
  escribir(
    join(fuente, 'node_modules', 'libx', 'index.js'),
    'module.exports = "Gamma rays"; // C:\\Users\\bob\\x',
  )
  escribir(join(fuente, 'node_modules', 'libx', 'prueba.pem'), 'no es una clave')
  escribir(join(fuente, 'package.json'), '{"name":"alfa","author":"ana@ejemplo.com"}')
  const app = join(base, 'app')
  armarAsar(fuente, join(app, 'resources', 'app.asar'))
  // Lo suelto: un recurso propio, un archivo con nombre de clave y un binario de terceros con una ruta en UTF-16.
  escribir(join(app, 'resources', 'extra', 'ayuda.txt'), 'Ver C:\\Users\\ana\\Documentos')
  escribir(join(app, 'resources', '.env'), 'NADA=1')
  escribir(
    join(app, 'Alfa.exe'),
    Buffer.concat([Buffer.from([0, 1, 2]), Buffer.from('C:\\Users\\ana\\build\\Beta', 'utf16le')]),
  )
  instalador = join(base, 'Alfa-Setup-1.0.0.exe')
  armarInstalador(z, app, instalador)
}, 60_000)

afterAll(() => {
  if (base) rmSync(base, { recursive: true, force: true })
})

describe('lo que dice 7-Zip', () => {
  it('lee el tipo y cada archivo con su tamaño, y separa las carpetas', () => {
    const salida = [
      'Path = C:\\x\\Alfa.exe',
      'Type = 7z',
      'Offset = 4096',
      '',
      '----------',
      'Path = resources',
      'Size = 0',
      'Attributes = D',
      '',
      'Path = resources\\app.asar',
      'Size = 1234',
      'Attributes = A',
      '',
    ].join('\r\n')
    expect(leerLista(salida)).toEqual({
      tipo: '7z',
      entradas: [
        { ruta: 'resources', carpeta: true, tamano: 0 },
        { ruta: 'resources/app.asar', carpeta: false, tamano: 1234 },
      ],
    })
  })

  it('no acepta una ruta que sale de la carpeta temporal', () => {
    expect(rutaSegura('resources/app.asar')).toBe(true)
    expect(rutaSegura('../fuera.txt')).toBe(false)
    expect(rutaSegura('resources\\..\\..\\fuera.txt')).toBe(false)
    expect(rutaSegura('C:\\Windows\\x.dll')).toBe(false)
    expect(rutaSegura('/etc/x')).toBe(false)
  })

  it('busca el 7-Zip en los recursos de la app armada y en out/tienda sin armar', () => {
    expect(rutaDelSieteZip({ armada: true, recursos: 'R', app: 'A' })).toBe(join('R', 'tienda', '7za.exe'))
    expect(rutaDelSieteZip({ armada: false, recursos: 'R', app: 'A' })).toBe(
      join('A', 'out', 'tienda', '7za.exe'),
    )
  })
})

describe.runIf(enWindows)('el repaso de un instalador', () => {
  it('frena por lo propio, avisa por lo de terceros y no busca los nombres que están en las dependencias', async () => {
    const temporal = join(base, 'temporal-1')
    mkdirSync(temporal)
    const r = await repasarInstalador({
      instalador,
      sieteZip: z,
      privado: PRIVADO,
      proyectos: PROYECTOS,
      temporal,
    })
    const vistos = r.hallazgos.map((h) => `${h.frena ? 'frena' : 'avisa'} ${h.tipo} ${h.archivo} ${h.veces}`)
    expect(vistos).toEqual(
      expect.arrayContaining([
        'frena carpeta-proyectos resources/app.asar/out/main/index.js 1',
        'frena proyecto resources/app.asar/out/main/index.js 1',
        'frena correo resources/app.asar/package.json 1',
        'frena carpeta-usuario resources/extra/ayuda.txt 1',
        'frena archivo-sensible resources/.env 1',
        'avisa archivo-sensible resources/app.asar/node_modules/libx/prueba.pem 1',
        'avisa carpeta-usuario Alfa.exe 1',
        'avisa otra-carpeta-usuario resources/app.asar/node_modules/libx/index.js 1',
      ]),
    )
    // «Gamma» está en una dependencia: es una palabra común y no frena en lo propio. «Beta», en el `.exe` de terceros.
    expect(r.hallazgos.filter((h) => h.tipo === 'proyecto')).toHaveLength(1)
    expect(vistos).toHaveLength(8)
    // Lo que frena va primero.
    expect(r.hallazgos.findIndex((h) => !h.frena)).toBe(r.hallazgos.filter((h) => h.frena).length)
    expect(r.propios).toBe(5)
    expect(r.archivos).toBe(8)
    // La temporal se borró.
    expect(readdirSync(temporal)).toEqual([])
  }, 60_000)

  it('nunca devuelve lo encontrado', async () => {
    const r = await repasarInstalador({ instalador, sieteZip: z, privado: PRIVADO, proyectos: PROYECTOS })
    const texto = JSON.stringify(r)
    for (const privado of ['ana@ejemplo.com', 'Mis proyectos', 'Alfa Studio', 'Users\\\\ana', 'Users/ana'])
      expect(texto).not.toContain(privado)
  }, 60_000)

  it('un instalador limpio no tiene hallazgos que frenen', async () => {
    const fuente = join(base, 'limpia-fuente')
    escribir(join(fuente, 'out', 'main', 'index.js'), 'console.log("hola")')
    const app = join(base, 'limpia')
    armarAsar(fuente, join(app, 'resources', 'app.asar'))
    const limpio = join(base, 'Limpia-Setup.exe')
    armarInstalador(z, app, limpio)
    const r = await repasarInstalador({
      instalador: limpio,
      sieteZip: z,
      privado: PRIVADO,
      proyectos: PROYECTOS,
    })
    expect(r.hallazgos).toEqual([])
    expect(r.archivos).toBe(1)
  }, 60_000)

  it('dentro de Electron, el `default_app.asar` que trae todo instalador de Electron se lee como un archivo', () => {
    // Un instalador de verdad trae `resources/default_app.asar` suelto; dentro de Electron, `node:fs` lo abría como una
    // carpeta y el repaso terminaba en ENOENT (lo encontró el evaluador con el instalador real de Iridium, Q-466).
    const fuente = join(base, 'electron-fuente')
    escribir(join(fuente, 'out', 'main', 'index.js'), 'console.log("hola")')
    const app = join(base, 'electron-app')
    armarAsar(fuente, join(app, 'resources', 'app.asar'))
    const otra = join(base, 'electron-default')
    escribir(join(otra, 'main.js'), 'console.log("app por defecto")')
    armarAsar(otra, join(app, 'resources', 'default_app.asar'))
    const conDefault = join(base, 'ConDefault-Setup.exe')
    armarInstalador(z, app, conDefault)
    const raiz = resolve(__dirname, '..', '..')
    // El script, armado en un solo .mjs con esbuild (como lo arma la app), para que lo corra el Electron del repo.
    const script = join(base, 'repaso-en-electron.mjs')
    buildSync({
      entryPoints: [join(__dirname, 'repaso-en-electron.ts')],
      outfile: script,
      bundle: true,
      platform: 'node',
      format: 'esm',
      external: ['original-fs', 'electron'],
      banner: {
        js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);",
      },
      logLevel: 'silent',
    })
    const electron = join(raiz, 'node_modules', 'electron', 'dist', 'electron.exe')
    const r = spawnSync(electron, [script, conDefault, z], {
      env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
      encoding: 'utf8',
      timeout: 60_000,
    })
    const linea = r.stdout.trim().split(/\r?\n/).pop() ?? ''
    const salida = JSON.parse(linea) as { ok: boolean; electron?: string; error?: string; archivos?: number }
    expect(salida.error).toBeUndefined()
    expect(salida.ok).toBe(true)
    expect(salida.electron).toBeTruthy()
    // app.asar/out/main/index.js y default_app.asar, que es de terceros (lo trae Electron).
    expect(salida.archivos).toBe(2)
  }, 90_000)

  it('dice qué pasó con lo que no es un instalador, con uno sin app y sin el 7-Zip', async () => {
    const cualquiera = join(base, 'cualquiera.exe')
    writeFileSync(cualquiera, Buffer.alloc(2048, 1))
    const motivo = (p: Promise<unknown>) =>
      p.then(
        () => 'sin error',
        (e: unknown) => (e instanceof ErrorDeInstalador ? e.motivo : String(e)),
      )
    const datos = { privado: PRIVADO, proyectos: PROYECTOS }
    expect(await motivo(repasarInstalador({ instalador: cualquiera, sieteZip: z, ...datos }))).toBe(
      'no-se-abre',
    )

    const sinApp = join(base, 'sin-app')
    escribir(join(sinApp, 'resources', 'leeme.txt'), 'nada')
    const instaladorSinApp = join(base, 'SinApp-Setup.exe')
    armarInstalador(z, sinApp, instaladorSinApp)
    expect(await motivo(repasarInstalador({ instalador: instaladorSinApp, sieteZip: z, ...datos }))).toBe(
      'sin-app',
    )

    const falta = join(base, 'no-esta', '7za.exe')
    expect(existsSync(falta)).toBe(false)
    expect(await motivo(repasarInstalador({ instalador, sieteZip: falta, ...datos }))).toBe('sin-7zip')
  }, 60_000)
})
