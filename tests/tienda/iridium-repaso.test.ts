// T-182, D-304 — El repaso en el script de publicar de cada app: el comando `iridium-repaso` armado en un solo archivo
// corre con Node, sin Iridium, sobre el instalador de una app de muestra (Alfa, en una carpeta de proyectos de prueba
// con otro proyecto, Gamma Studio). Frena por lo propio, avisa por lo de terceros, nunca muestra lo encontrado y no deja
// publicar si no pudo repasar. También como lo instala Iridium: `herramientas/` con su `repaso/` al lado.
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { leerArgumentos } from '../../src/main/herramientas/iridium-repaso'
import { ARCHIVOS_DEL_REPASO, instalarComando, instalarRepaso } from '../../src/main/infra/numeros'
import { armarRepaso } from '../../tools/armar-repaso.mjs'
import { rutaDe7za } from '../../tools/siete-zip.mjs'
import { armarAsar, armarInstalador, escribir } from './instalador-de-prueba'

const enWindows = process.platform === 'win32'
const CORREO = 'ana@ejemplo.com'

let base = ''
let proyectos = ''
let alfa = ''
let armado = ''
let limpio = ''
let sucio = ''

/** Arma el instalador de Alfa con lo de `propio` en su `out/main/index.js` y una dependencia que nombra a Gamma. */
function instaladorDeAlfa(nombre: string, propio: string, z: string): string {
  const fuente = join(base, `fuente-${nombre}`)
  escribir(join(fuente, 'out', 'main', 'index.js'), propio)
  escribir(join(fuente, 'node_modules', 'libx', 'index.js'), `// construido en C:\\Users\\bob\\libx\n`)
  escribir(join(fuente, 'package.json'), '{"name":"alfa"}')
  const app = join(base, `app-${nombre}`)
  armarAsar(fuente, join(app, 'resources', 'app.asar'))
  escribir(join(app, 'Alfa.exe'), Buffer.from('MZ'))
  const salida = join(alfa, 'dist', `Alfa-Setup-${nombre}.exe`)
  mkdirSync(dirname(salida), { recursive: true })
  armarInstalador(z, app, salida)
  return salida
}

/** Corre el comando armado con Node desde una carpeta, como el script de publicar de la app. */
function correr(args: string[], cwd = join(alfa, 'app')) {
  const r = spawnSync(process.execPath, [armado, ...args], { cwd, encoding: 'utf8', windowsHide: true })
  return { codigo: r.status, texto: `${r.stdout}${r.stderr}` }
}

beforeAll(async () => {
  if (!enWindows) return
  const z = await rutaDe7za()
  base = mkdtempSync(join(tmpdir(), 'iridium-prueba-repaso-'))
  proyectos = join(base, 'Mis proyectos')
  alfa = join(proyectos, 'Alfa')
  mkdirSync(join(alfa, 'app'), { recursive: true })
  execFileSync('git', ['init', '-q'], { cwd: alfa })
  execFileSync('git', ['config', 'user.email', CORREO], { cwd: alfa })
  escribir(join(proyectos, 'Gamma Studio', '.proyecto.json'), '{"nombre":"Gamma Studio"}')
  // El comando armado como lo deja Iridium: el .mjs con el 7-Zip al lado.
  armado = join(base, 'repaso', 'iridium-repaso.mjs')
  await armarRepaso(armado)
  copyFileSync(z, join(base, 'repaso', '7za.exe'))
  limpio = instaladorDeAlfa('1.0.0', 'console.log("hola")\n', z)
  sucio = instaladorDeAlfa(
    '1.0.1',
    `const raiz = ${JSON.stringify(`${proyectos}\\Gamma Studio`)}; // ${CORREO}\n`,
    z,
  )
}, 120_000)

afterAll(() => {
  if (base) rmSync(base, { recursive: true, force: true })
})

describe('los argumentos', () => {
  it('el instalador, las notas y la raíz del repo; lo que no va, con el porqué', () => {
    const o = { carpeta: 'C:\\x', sieteZip: 'C:\\h\\7za.exe' }
    const p = leerArgumentos(['dist\\A.exe', '--notas', 'Arreglos'], o)
    expect(p).toMatchObject({
      instalador: resolve('C:\\x', 'dist\\A.exe'),
      notas: 'Arreglos',
      sieteZip: o.sieteZip,
    })
    expect(leerArgumentos([], o)).toEqual({ error: expect.stringContaining('falta el instalador') })
    expect(leerArgumentos(['a.exe', 'b.exe'], o)).toEqual({ error: expect.stringContaining('sobra b.exe') })
    expect(leerArgumentos(['a.exe', '--notas'], o)).toEqual({ error: expect.stringContaining('--notas') })
    expect(leerArgumentos(['a.exe', '--subir'], o)).toEqual({ error: expect.stringContaining('--subir') })
  })
})

describe.runIf(enWindows)('el comando, con Node y sin Iridium', () => {
  it('un instalador limpio pasa: sale 0 y dice cuántos archivos repasó', { timeout: 60_000 }, () => {
    const r = correr([limpio, '--notas', 'Arreglos chicos'])
    expect(r.codigo).toBe(0)
    expect(r.texto).toContain('El repaso no encontró nada que frene')
    // La ruta de otra PC en una dependencia solo avisa.
    expect(r.texto).toContain(
      'Aviso: la carpeta de otro usuario, una vez, en resources/app.asar/node_modules/libx/index.js',
    )
  })

  it('lo propio frena: sale 1, dice qué y dónde, y nunca lo encontrado', { timeout: 60_000 }, () => {
    const r = correr([sucio])
    expect(r.codigo).toBe(1)
    expect(r.texto).toContain(
      'Frena: la carpeta de proyectos, una vez, en resources/app.asar/out/main/index.js',
    )
    expect(r.texto).toContain(
      'Frena: el nombre de otro proyecto, una vez, en resources/app.asar/out/main/index.js',
    )
    expect(r.texto).toMatch(/Frena: tu correo.*out\/main\/index\.js/)
    expect(r.texto).toContain('No se publica')
    expect(r.texto).not.toContain('Gamma Studio')
    expect(r.texto).not.toContain(CORREO)
    expect(r.texto).not.toContain(proyectos)
  })

  it('las notas de la versión también frenan', { timeout: 60_000 }, () => {
    const r = correr([limpio, '--notas', `Escribime a ${CORREO}`])
    expect(r.codigo).toBe(1)
    expect(r.texto).toMatch(/Frena: tu correo, una vez, en las notas de la versión/)
  })

  it('si no puede repasar, sale 2 y no deja publicar', { timeout: 30_000 }, () => {
    expect(correr([join(alfa, 'dist', 'no-esta.exe')]).codigo).toBe(2)
    expect(correr([]).codigo).toBe(2)
    const sin7 = correr([limpio, '--7za', join(base, 'no-hay', '7za.exe')])
    expect(sin7.codigo).toBe(2)
    expect(sin7.texto).toContain('falta el 7-Zip de Iridium')
    const otro = join(base, 'otro.exe')
    writeFileSync(otro, 'no es un instalador')
    expect(correr([otro]).codigo).toBe(2)
  })
})

describe.runIf(enWindows)('como lo deja Iridium en herramientas/', () => {
  it('copia el repaso y su 7-Zip, y el .cmd devuelve lo que dice el repaso', {
    timeout: 90_000,
  }, async () => {
    const herramientas = join(base, 'herramientas')
    await instalarComando(resolve(import.meta.dirname, '..', '..', 'recursos', 'herramientas'), herramientas)
    // La prueba no arma la licencia del 7-Zip: va una de muestra.
    writeFileSync(join(base, 'repaso', '7za-licencia.txt'), 'licencia')
    await instalarRepaso(join(base, 'repaso'), herramientas)
    for (const a of ARCHIVOS_DEL_REPASO)
      expect(
        readFileSync(join(herramientas, 'repaso', a)).equals(readFileSync(join(base, 'repaso', a))),
      ).toBe(true)
    const script = readFileSync(join(herramientas, 'iridium-repaso.ps1'), 'utf8')
    expect([...script].every((c) => c.charCodeAt(0) < 128)).toBe(true)
    const cmd = (instalador: string) =>
      spawnSync('cmd.exe', ['/d', '/c', join(herramientas, 'iridium-repaso.cmd'), instalador], {
        cwd: alfa,
        encoding: 'utf8',
        windowsHide: true,
      }).status
    expect(cmd(limpio)).toBe(0)
    expect(cmd(sucio)).toBe(1)
  })
})
