// T-302 (frente Abrir): que ninguna app instalada quede vieja sin avisar. La copia aparte lleva las dependencias de cada
// parte del proyecto y lo que git ignora y hace falta (`**Necesita:**`); el log de lo que falló no se pierde; y la
// tarjeta dice qué espera el armado.
import { execFileSync } from 'node:child_process'
import { existsSync, realpathSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { ActualizacionProyecto } from '../src/compartido/puente'
import { VigiaArmados } from '../src/main/app/abrir'
import { reglaScripts } from '../src/main/core/control/scripts'
import { leerScripts } from '../src/main/core/visor/scripts'
import {
  ArchivoArmados,
  FIN_ARMADO,
  finDeArmado,
  LOG_FALLADO,
  lanzarArmado,
  prepararCopia,
} from '../src/main/infra/armados'

const scripts = (extra = '', marca = 'armar · abierta') => `# Scripts

## Abrir Alfa
La instalada.
**Ejecutar:** \`%IRIDIUM_PRUEBA_T302%\\Alfa\\Alfa.exe\`
**Marca:** ejecutar · escritorio

## Actualizar Alfa
Arma la versión nueva.
**Ejecutar:** \`npm run actualizar\`
**Marca:** ${marca}
${extra}`

let base: string
beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-t302-'))
})
afterEach(() => rm(base, { recursive: true, force: true, maxRetries: 5 }))

function git(cwd: string, ...args: string[]): string {
  return execFileSync(
    'git',
    ['-c', 'user.name=Prueba', '-c', 'user.email=prueba@ejemplo.com', '-c', 'core.autocrlf=false', ...args],
    { cwd, encoding: 'utf8', windowsHide: true },
  ).trim()
}

async function poner(ruta: string, archivos: Record<string, string>) {
  for (const [a, t] of Object.entries(archivos)) {
    await mkdir(dirname(join(ruta, a)), { recursive: true })
    await writeFile(join(ruta, a), t)
  }
}

describe('**Necesita:** en docs/scripts.md', () => {
  const avisos = (texto: string) =>
    reglaScripts({ documentos: [{ ruta: 'docs/scripts.md', texto }] } as never).map((a) => a.texto)

  it('se lee, no queda en la descripción y el control la da por buena', () => {
    const texto = scripts('**Necesita:** `app/recursos/ffmpeg` · `celular\\apk\\`\n')
    const s = leerScripts(texto)[1]
    expect(s?.necesita).toEqual(['app/recursos/ffmpeg', 'celular/apk'])
    expect(s?.descripcion).toBe('Arma la versión nueva.')
    expect(avisos(texto)).toEqual([])
  })

  it('el control marca una vacía, una de afuera del proyecto y la que no va con `armar · abierta`', () => {
    expect(avisos(scripts('**Necesita:**\n'))).toEqual([expect.stringContaining('no dice qué')])
    expect(avisos(scripts('**Necesita:** `../otro` · `C:/x`\n'))).toHaveLength(2)
    expect(avisos(scripts('**Necesita:** `a`\n', 'armar'))).toEqual([
      expect.stringContaining('va en el script'),
    ])
  })
})

describe('la copia aparte, con git de verdad', () => {
  /** Un proyecto con partes (`workspaces`): la raíz enlaza `protocolo`, y `app` tiene sus propias dependencias. */
  async function conPartes() {
    const ruta = join(base, 'Alfa')
    await poner(ruta, {
      '.gitignore': 'node_modules/\ndescargado/\napk/*\n!apk/.gitkeep\n',
      'package.json': '{}',
      'app/package.json': '{}',
      'protocolo/package.json': '{}',
      'protocolo/index.js': 'uno',
      'apk/.gitkeep': '',
    })
    git(ruta, 'init', '-q')
    git(ruta, 'add', '.')
    git(ruta, 'commit', '-qm', 'uno')
    await poner(ruta, {
      'node_modules/beta/index.js': 'beta',
      'node_modules/@afuera/gamma/index.js': 'gamma',
      'node_modules/.bin/beta.cmd': 'beta',
      'app/node_modules/delta/index.js': 'delta',
      'descargado/ffmpeg.exe': 'ffmpeg',
      'apk/Alfa-1.apk': 'uno',
    })
    await mkdir(join(ruta, 'node_modules/@alfa'))
    await symlink(join(ruta, 'protocolo'), join(ruta, 'node_modules/@alfa/protocolo'), 'junction')
    return ruta
  }

  it('enlaza las dependencias de cada parte, y las partes del proyecto son las del commit', async () => {
    const ruta = await conPartes()
    const copia = join(base, 'copia')
    const commit = git(ruta, 'rev-parse', 'HEAD')
    await writeFile(join(ruta, 'protocolo/index.js'), 'a medias')
    // Una copia de antes, con el node_modules enlazado entero.
    await prepararCopia(ruta, copia, commit, ruta)
    await rm(join(copia, 'node_modules'), { recursive: true })
    await symlink(join(ruta, 'node_modules'), join(copia, 'node_modules'), 'junction')

    for (let vez = 0; vez < 2; vez++) {
      await prepararCopia(ruta, copia, commit, ruta)
      const leer = (a: string) => readFile(join(copia, a), 'utf8')
      expect(await leer('app/node_modules/delta/index.js')).toBe('delta')
      expect(await leer('node_modules/beta/index.js')).toBe('beta')
      expect(await leer('node_modules/@afuera/gamma/index.js')).toBe('gamma')
      expect(await leer('node_modules/.bin/beta.cmd')).toBe('beta')
      expect(await leer('node_modules/@alfa/protocolo/index.js')).toBe('uno')
      expect(realpathSync(join(copia, 'node_modules/@alfa/protocolo'))).toBe(
        realpathSync(join(copia, 'protocolo')),
      )
    }
    // Una dependencia que se fue del proyecto se va de la copia, y el proyecto sigue entero.
    await rm(join(ruta, 'node_modules/beta'), { recursive: true })
    await prepararCopia(ruta, copia, commit, ruta)
    expect(existsSync(join(copia, 'node_modules/beta'))).toBe(false)
    expect(await readFile(join(ruta, 'protocolo/index.js'), 'utf8')).toBe('a medias')
    expect(existsSync(join(ruta, 'node_modules/@alfa/protocolo/index.js'))).toBe(true)
    expect(existsSync(join(ruta, 'node_modules/@afuera/gamma/index.js'))).toBe(true)
  }, 60_000)

  it('lleva lo que git ignora y hace falta, copiado; lo que ya no está se saca y lo que falta se dice', async () => {
    const ruta = await conPartes()
    const copia = join(base, 'copia')
    const commit = git(ruta, 'rev-parse', 'HEAD')
    await prepararCopia(ruta, copia, commit, ruta, ['descargado', 'apk'])
    expect(await readFile(join(copia, 'descargado/ffmpeg.exe'), 'utf8')).toBe('ffmpeg')
    expect(existsSync(join(copia, 'apk/.gitkeep'))).toBe(true)
    // Es una copia: lo que cambie el armado no llega al proyecto.
    await writeFile(join(copia, 'descargado/ffmpeg.exe'), 'cambiado por el armado')
    expect(await readFile(join(ruta, 'descargado/ffmpeg.exe'), 'utf8')).toBe('ffmpeg')

    await rm(join(ruta, 'apk/Alfa-1.apk'))
    await writeFile(join(ruta, 'apk/Alfa-2.apk'), 'dos')
    await prepararCopia(ruta, copia, commit, ruta, ['descargado', 'apk'])
    expect(await readFile(join(copia, 'descargado/ffmpeg.exe'), 'utf8')).toBe('ffmpeg')
    expect(existsSync(join(copia, 'apk/Alfa-1.apk'))).toBe(false)
    expect(existsSync(join(copia, 'apk/Alfa-2.apk'))).toBe(true)
    expect(existsSync(join(copia, 'apk/.gitkeep'))).toBe(true)

    await expect(prepararCopia(ruta, copia, commit, ruta, ['no-esta'])).rejects.toThrow('falta «no-esta»')
  }, 60_000)
})

describe('el log de un armado que falló', () => {
  it('queda aparte cuando el siguiente empieza', async () => {
    const carpeta = join(base, 'armado')
    const correr = async (comando: string) => {
      await lanzarArmado(carpeta, comando, base)
      await expect.poll(() => finDeArmado(carpeta), { timeout: 20_000 }).not.toBeNull()
    }
    await correr('cmd /c "echo falta una pieza& exit 1"')
    expect((await readFile(join(carpeta, FIN_ARMADO), 'utf8')).trim()).toBe('falla')
    await correr('cmd /c exit 0')
    expect(await readFile(join(carpeta, LOG_FALLADO), 'utf8')).toContain('falta una pieza')
    // Uno que salió bien no lo pisa.
    await correr('cmd /c exit 0')
    expect(await readFile(join(carpeta, LOG_FALLADO), 'utf8')).toContain('falta una pieza')
  }, 60_000)
})

describe('la tarjeta dice qué espera', () => {
  it('después de fallar en la copia: los cambios a medias, la IA, y nada al quedar al día', async () => {
    process.env.IRIDIUM_PRUEBA_T302 ??= 'C:/Instaladas'
    const m = { ia: true, limpio: false, fin: null as 'ok' | 'falla' | null, apagados: [] as string[] }
    const pedidos: (readonly string[])[] = []
    let estados: Record<string, ActualizacionProyecto> = {}
    const vigia = new VigiaArmados({
      proyectos: async () => ['C:/P/Alfa'],
      scripts: async () => leerScripts(scripts('**Necesita:** `descargado`\n')),
      git: async () => ({ commit: 'c1', fecha: 2000, limpio: m.limpio }),
      iaTrabajando: async () => m.ia,
      apagados: async () => m.apagados,
      archivo: new ArchivoArmados(join(base, 'armados.json')),
      carpeta: () => join(base, 'alfa'),
      lanzar: async () => {
        m.fin = null
        return 100
      },
      copia: async (_r, _c, _d, necesita) => {
        pedidos.push(necesita)
        return 'C:/Copia'
      },
      fin: async () => m.fin,
      vivo: () => true,
      cortar: async () => {},
      abierta: async () => false,
      fechaExe: async () => 500,
      ahora: () => 10_000,
      excluida: null,
      alCambio: (e) => {
        estados = e
      },
      registrar: () => {},
    })
    const mirar = async () => {
      await vigia.mirar()
      await vigia.mirar()
      return estados['C:/P/Alfa']
    }
    expect(await mirar()).toMatchObject({ espera: null, armando: 10_000 })
    expect(pedidos).toEqual([['descargado']])
    m.fin = 'falla'
    expect(await mirar()).toMatchObject({ espera: 'a-medias', fallo: false })
    m.limpio = true
    expect(await mirar()).toMatchObject({ espera: 'ia' })
    // Apagada, no espera nada: el usuario lo eligió.
    m.apagados = ['C:/P/Alfa']
    expect(await mirar()).toMatchObject({ espera: null })
    m.apagados = []
    m.ia = false
    expect(await mirar()).toMatchObject({ espera: null, armando: 10_000 })
    m.fin = 'ok'
    expect(await mirar()).toMatchObject({ espera: null, armando: null, ultimo: { resultado: 'ok' } })
    vigia.cerrar()
  })
})
