// T-205 — El repaso de privacidad: lo que se publica de Iridium (lo armado y sus notas) no nombra los otros proyectos
// del usuario, ni su carpeta de proyectos, ni su carpeta de usuario, ni su correo, ni lleva claves (D-082, D-300).
import { spawnSync } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import asar from '@electron/asar'
import { afterEach, describe, expect, it } from 'vitest'
import {
  describirHallazgo,
  proyectosDistintivos,
  reglasDeRepaso,
  repasar,
  taparProyectos,
} from '../src/main/core/repaso'
import { nombresDeProyectos, repasarApp } from '../tools/repaso'

const carpetas: string[] = []
afterEach(async () => {
  for (const c of carpetas.splice(0)) await rm(c, { recursive: true, force: true, maxRetries: 5 })
})
async function temporal(): Promise<string> {
  const c = await mkdtemp(join(tmpdir(), 'iridium-t205-'))
  carpetas.push(c)
  return c
}

const PRIVADO = {
  carpetaProyectos: 'D:\\Datos\\Mis proyectos',
  usuario: 'ana',
  correo: 'ana@ejemplo.com',
  proyectos: ['Alfa Studio', 'Beta'],
}

describe('repasar', () => {
  it('encuentra cada tipo y dice cuántas veces, sin el texto', () => {
    const hallazgos = repasar(
      [
        {
          archivo: 'out/main/index.js',
          texto:
            'cwd: "D:\\\\Datos\\\\Mis proyectos\\\\x" · D:/Datos/Mis proyectos/y · C:\\Users\\ana\\AppData · ana@ejemplo.com · pasó a Alfa Studio y a beta',
        },
        { archivo: 'notas', texto: `ghp_${'a'.repeat(36)}` },
      ],
      reglasDeRepaso(PRIVADO),
    )
    const por = (tipo: string) => hallazgos.find((h) => h.tipo === tipo)
    expect(por('carpeta-proyectos')?.veces).toBe(2)
    expect(por('carpeta-usuario')?.veces).toBe(1)
    expect(por('correo')?.veces).toBe(1)
    expect(por('proyecto')?.veces).toBe(2)
    expect(por('clave')?.archivo).toBe('notas')
    expect(hallazgos.every((h) => h.frena)).toBe(true)
    expect(JSON.stringify(hallazgos)).not.toMatch(/Alfa|ana@|Datos/)
    expect(describirHallazgo({ tipo: 'proyecto', archivo: 'out/main/index.js', veces: 2, frena: true })).toBe(
      'el nombre de otro proyecto, 2 veces, en out/main/index.js',
    )
  })

  it('un nombre dentro de otra palabra no cuenta; la carpeta de otro usuario solo avisa', () => {
    const hallazgos = repasar(
      [{ archivo: 'a.js', texto: 'Betamax, alfabeto · C:\\Users\\otro\\x · C:\\Users\\Public\\y' }],
      reglasDeRepaso(PRIVADO),
    )
    expect(hallazgos).toEqual([{ tipo: 'otra-carpeta-usuario', archivo: 'a.js', veces: 1, frena: false }])
  })

  it('lo que se repasa con frena: false solo avisa', () => {
    const [h] = repasar([{ archivo: 'captura', texto: 'Beta', frena: false }], reglasDeRepaso(PRIVADO))
    expect(h?.frena).toBe(false)
  })
})

describe('los nombres de los otros proyectos', () => {
  it('se saltan los cortos y los que están en lo de terceros (palabras comunes)', () => {
    expect(
      proyectosDistintivos(['Scripts', 'Tests', 'Gamma', 'MI', 'Delta Viewer'], 'run the Scripts; tests'),
    ).toEqual(['Gamma', 'Delta Viewer'])
  })

  it('se tapan en un mensaje de commit', () => {
    expect(taparProyectos('Conversación: «pasó a Alfa Studio» y Beta (T-1)', PRIVADO.proyectos)).toBe(
      'Conversación: «pasó a otro proyecto» y otro proyecto (T-1)',
    )
    expect(taparProyectos('nada', [])).toBe('nada')
  })

  it('salen de las carpetas hermanas y de sus fichas, sin la propia', async () => {
    const raiz = await temporal()
    const propio = join(raiz, 'Iridium')
    await mkdir(propio)
    await writeFile(join(propio, '.proyecto.json'), JSON.stringify({ nombre: 'Iridium' }))
    await mkdir(join(raiz, 'Gamma'))
    await writeFile(join(raiz, 'Gamma', '.proyecto.json'), JSON.stringify({ nombre: 'Gamma Pro' }))
    await mkdir(join(raiz, '.oculta'))
    await writeFile(join(raiz, 'suelto.txt'), '')
    expect(nombresDeProyectos(propio).sort()).toEqual(['Gamma', 'Gamma Pro'])
  })
})

describe('repasarApp (lo que mira pnpm publicar)', () => {
  /** Una app armada de muestra: `resources/app.asar` con lo propio y una dependencia, y la extensión. */
  async function appArmada(propio: string, dependencia: string): Promise<{ repo: string; app: string }> {
    const raiz = await temporal()
    const repo = join(raiz, 'Iridium')
    await mkdir(repo)
    await mkdir(join(raiz, 'Gamma'))
    await mkdir(join(raiz, 'Scripts'))
    const fuente = join(raiz, 'fuente')
    await mkdir(join(fuente, 'out', 'main'), { recursive: true })
    await mkdir(join(fuente, 'node_modules', 'dep'), { recursive: true })
    await writeFile(join(fuente, 'out', 'main', 'index.js'), propio)
    await writeFile(join(fuente, 'node_modules', 'dep', 'index.js'), dependencia)
    const app = join(raiz, 'win-unpacked')
    await mkdir(join(app, 'resources', 'extension'), { recursive: true })
    await writeFile(join(app, 'resources', 'extension', 'manifest.json'), '{}')
    await asar.createPackage(fuente, join(app, 'resources', 'app.asar'))
    return { repo, app }
  }

  it('frena por el nombre de otro proyecto en lo propio, no por una palabra que está en las dependencias', async () => {
    const { repo, app } = await appArmada('mensaje: "pasó a Gamma" · Scripts', 'Scripts y Gamma2')
    const { hallazgos } = repasarApp({ repo, app, notas: 'Versión nueva' })
    expect(hallazgos).toEqual([
      { tipo: 'proyecto', archivo: 'app.asar/out/main/index.js', veces: 1, frena: true },
    ])
  })

  it('las notas salen con los nombres tapados y entonces no frenan', async () => {
    const { repo, app } = await appArmada('nada privado', '')
    const r = repasarApp({ repo, app, notas: 'Ideas: como en Gamma (T-9)' })
    expect(r.notas).toBe('Ideas: como en otro proyecto (T-9)')
    expect(r.hallazgos.filter((h) => h.frena)).toEqual([])
  })
})

describe('lo que carga Node solo', () => {
  // `pnpm publicar` y el armado corren con `node --experimental-strip-types`, que no adivina la extensión de una
  // importación: una sin `.ts` en lo que cargan dejó a publicar sin andar (2026-12-07).
  it('tools/repaso.ts y lo que importa se cargan sin el armado', () => {
    const r = spawnSync(
      process.execPath,
      ['--experimental-strip-types', '--input-type=module', '-e', "await import('./tools/repaso.ts')"],
      { cwd: join(import.meta.dirname, '..'), encoding: 'utf8' },
    )
    expect(r.stderr).not.toContain('ERR_MODULE_NOT_FOUND')
    expect(r.status).toBe(0)
  })
})
