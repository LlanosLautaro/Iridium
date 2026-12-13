// T-237 — El repaso de privacidad de un APK (D-338 › Lo que se sube): un zip armado en la prueba con 7-Zip, como los
// que arma Gradle. Lo propio (`assets/`, `res/`) frena; en el código (`classes.dex`), la PC frena y un nombre de
// proyecto solo avisa; lo de terceros (`lib/`) avisa. Sin manifiesto, no se repasa.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { ErrorDeInstalador, repasarApk } from '../../src/main/infra/repaso-instalador'
import { rutaDe7za } from '../../tools/siete-zip.mjs'
import { escribir } from './instalador-de-prueba'

const enWindows = process.platform === 'win32'
const PRIVADO = { carpetaProyectos: 'D:\\Datos\\Mis proyectos', usuario: 'ana', correo: 'ana@ejemplo.com' }
const PROYECTOS = ['Alfa Studio', 'Gamma Norte', 'Beta']

let base = ''
let z = ''

const armarApk = (nombre: string, archivos: Record<string, string>) => {
  const fuente = join(base, `fuente-${nombre}`)
  for (const [ruta, texto] of Object.entries(archivos)) escribir(join(fuente, ...ruta.split('/')), texto)
  const apk = join(base, `${nombre}.apk`)
  execFileSync(z, ['a', '-tzip', apk, '*', '-bd'], { cwd: fuente, windowsHide: true })
  return apk
}

beforeAll(async () => {
  if (!enWindows) return
  z = await rutaDe7za()
  base = mkdtempSync(join(tmpdir(), 'iridium-prueba-apk-'))
}, 60_000)

afterAll(() => {
  if (base) rmSync(base, { recursive: true, force: true })
})

describe.skipIf(!enWindows)('el repaso de un APK', { timeout: 60_000 }, () => {
  it('lo propio frena; en el código, lo de la PC frena y un proyecto avisa; lo de terceros avisa', async () => {
    const apk = armarApk('limpio', {
      'AndroidManifest.xml': '<manifest package="ar.alfa.app"/>',
      // El código de una app hecha con web: la ruta frena; un nombre de proyecto (como «Scripts», una clave de
      // ícono) solo avisa (D-345).
      'assets/public/index.js': 'const raiz = "D:\\Datos\\Mis proyectos\\x"; const iconos = { Beta: 1 }',
      'assets/public/index.html': '<title>Alfa Studio</title>',
      'res/values/strings.xml': '<string>Hola</string>',
      'classes.dex': 'codigo de Gamma Norte y C:\\Users\\ana\\build',
      'lib/arm64-v8a/libx.so': 'C:\\Users\\bob\\x',
    })
    const r = await repasarApk({ apk, sieteZip: z, privado: PRIVADO, proyectos: PROYECTOS })
    const de = (archivo: string) => r.hallazgos.filter((h) => h.archivo === archivo)
    expect(de('assets/public/index.js').find((h) => h.tipo === 'proyecto')?.frena).toBe(false)
    expect(de('assets/public/index.js').some((h) => h.tipo !== 'proyecto' && h.frena)).toBe(true)
    // Lo que no es código, sí: un nombre de proyecto en una página frena.
    expect(de('assets/public/index.html').find((h) => h.tipo === 'proyecto')?.frena).toBe(true)
    expect(de('classes.dex').find((h) => h.tipo === 'proyecto')?.frena).toBe(false)
    expect(de('classes.dex').some((h) => h.tipo !== 'proyecto' && h.frena)).toBe(true)
    expect(de('lib/arm64-v8a/libx.so').every((h) => !h.frena)).toBe(true)
    expect(r.propios).toBe(3)
  })

  it('un APK sin manifiesto o que no es un zip no se repasa', async () => {
    const sinManifiesto = armarApk('sin', { 'assets/a.txt': 'x' })
    await expect(
      repasarApk({ apk: sinManifiesto, sieteZip: z, privado: PRIVADO, proyectos: PROYECTOS }),
    ).rejects.toBeInstanceOf(ErrorDeInstalador)
    const roto = join(base, 'roto.apk')
    escribir(roto, 'no soy un zip')
    await expect(
      repasarApk({ apk: roto, sieteZip: z, privado: PRIVADO, proyectos: PROYECTOS }),
    ).rejects.toThrow()
  })
})
