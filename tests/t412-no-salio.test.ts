// T-412 — Una versión de Iridium que no pudo salir a GitHub se avisa: `tools/publicar.ts` deja cómo terminó e Iridium lo
// dice una vez por versión, sin nombrar nada privado, hasta que una sale.
import { spawn } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import asar from '@electron/asar'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  avisoDeNoSalio,
  ESPERA_PUBLICAR_MS,
  MOTIVOS_NO_SALIO,
  textoDeNoSalio,
} from '../src/compartido/actualizar'
import { escribirAtomico } from '../src/main/infra/escritura'
import { publicarSola, VigiaPublicar } from '../src/main/infra/publicar-sola'

const carpetas: string[] = []
afterEach(async () => {
  for (const c of carpetas.splice(0)) await rm(c, { recursive: true, force: true, maxRetries: 5 })
})
async function temporal(): Promise<string> {
  const c = await mkdtemp(join(tmpdir(), 'iridium-t412-'))
  carpetas.push(c)
  return c
}

const fallo = (version: string, motivo = 'privado' as const) => ({
  version,
  fecha: 1000,
  noSalio: { version, motivo },
})

describe('cuándo se avisa', () => {
  const intento = { version: '1.2.3', fecha: 500, avisa: true }

  it('si no salió, una vez por versión; si salió, no', () => {
    const d = { intento, resultado: fallo('1.2.3'), ahora: 2000 }
    expect(avisoDeNoSalio(d)).toEqual({ version: '1.2.3', motivo: 'privado' })
    expect(avisoDeNoSalio({ ...d, intento: { ...intento, visto: '1.2.3' } })).toBeNull()
    expect(avisoDeNoSalio({ ...d, resultado: { version: '1.2.3', fecha: 1000, noSalio: null } })).toBeNull()
    // Otra versión que tampoco sale se avisa, aunque la anterior ya se haya visto.
    expect(avisoDeNoSalio({ ...d, intento: { ...intento, visto: '1.2.2' } })?.version).toBe('1.2.3')
  })

  it('una que se cortó sin decir nada también, pasado un rato; mientras publica, no', () => {
    const d = { intento, resultado: null, ahora: intento.fecha + ESPERA_PUBLICAR_MS - 1 }
    expect(avisoDeNoSalio(d)).toBeNull()
    expect(avisoDeNoSalio({ ...d, ahora: d.ahora + 1 })).toEqual({ version: '1.2.3', motivo: 'otro' })
    // La mandó un Iridium de antes, que no dejaba el resultado: no se sabe, y no se dice.
    const deAntes = { version: '1.2.3', fecha: 500 }
    expect(avisoDeNoSalio({ ...d, intento: deAntes, ahora: d.ahora + 1 })).toBeNull()
  })

  it('dice qué pasó y qué hacer con cada motivo', () => {
    for (const motivo of MOTIVOS_NO_SALIO) {
      const t = textoDeNoSalio({ version: '1.2.3', motivo })
      expect(t.titulo).toBe('La versión 1.2.3 no llegó a tus otras PC')
      expect(t.que.length > 20 && t.hacer.length > 20, motivo).toBe(true)
    }
  })
})

describe('la vigía', () => {
  it('avisa, se cierra para siempre y se quita sola cuando una sale', async () => {
    const c = await temporal()
    const archivo = join(c, 'publicar.json')
    const resultado = join(c, 'publicar-resultado.json')
    const mandar = (version: string) =>
      publicarSola({
        codigo: c,
        archivo,
        version,
        commit: 'abc1234',
        sinGuardar: false,
        lanzar: async () => {},
      })
    // De una vez, como si ya hubiera terminado, y probando de nuevo si la vigía lo está leyendo justo ahí.
    const escribir = (d: unknown) => escribirAtomico(resultado, JSON.stringify(d))
    await mandar('1.2.3')
    await escribir(fallo('1.2.3'))
    // Con menos, en una PC cargada lo lee sin pausa y Windows no deja reemplazarlo.
    const nueva = () => new VigiaPublicar({ archivo, resultado, cadaMs: 250 })
    const v = nueva()
    const avisos: (string | null)[] = []
    v.vigilar((x) => avisos.push(x?.version ?? null))
    await vi.waitFor(() => expect(avisos).toEqual(['1.2.3']))
    await v.visto('1.2.3')
    expect(avisos).toEqual(['1.2.3', null])
    // Al volver a abrir, y al volver a mandar la misma, tampoco vuelve.
    expect(await nueva().ultima()).toBeNull()
    await mandar('1.2.3')
    expect(await nueva().ultima()).toBeNull()
    await mandar('1.2.4')
    await escribir(fallo('1.2.4'))
    await vi.waitFor(() => expect(avisos).toEqual(['1.2.3', null, '1.2.4']))
    await escribir({ version: '1.2.5', fecha: 2000, noSalio: null })
    await vi.waitFor(() => expect(avisos).toEqual(['1.2.3', null, '1.2.4', null]))
    v.cerrar()
  })

  it('un resultado roto no avisa ni rompe', async () => {
    const c = await temporal()
    const resultado = join(c, 'r.json')
    await writeFile(resultado, '{roto')
    expect(await new VigiaPublicar({ archivo: join(c, 'p.json'), resultado }).ultima()).toBeNull()
  })
})

describe('tools/publicar.ts, contra un GitHub de mentira', () => {
  const tools = join(import.meta.dirname, '..', 'tools', 'publicar.ts')

  function correr(
    cwd: string,
    programa: string,
    args: string[],
    env = {},
  ): Promise<{ codigo: number | null; salida: string }> {
    return new Promise((listo) => {
      const p = spawn(programa, args, { cwd, env: { ...process.env, ...env }, windowsHide: true })
      let salida = ''
      p.stdout.on('data', (d) => (salida += d))
      p.stderr.on('data', (d) => (salida += d))
      p.on('close', (codigo) => listo({ codigo, salida }))
    })
  }

  /** El código de Iridium con su app armada (la versión 1.2.3), al lado de un proyecto «Zafirix». */
  async function preparar(guia: string): Promise<string> {
    const raiz = await temporal()
    const repo = join(raiz, 'Iridium')
    await mkdir(join(raiz, 'Zafirix'))
    const app = join(repo, 'release', 'win-unpacked')
    await mkdir(join(app, 'resources', 'biblioteca'), { recursive: true })
    await writeFile(join(app, 'Iridium.exe'), '')
    await writeFile(join(app, 'resources', 'biblioteca', 'guia.md'), guia)
    const fuente = join(raiz, 'fuente')
    await mkdir(fuente)
    await writeFile(join(fuente, 'package.json'), JSON.stringify({ version: '1.2.3' }))
    await asar.createPackage(fuente, join(app, 'resources', 'app.asar'))
    await writeFile(join(repo, '.gitignore'), 'release/\n')
    const git = (...a: string[]) => correr(repo, 'git', a)
    await git('init', '-q', '-b', 'main')
    await git('config', 'user.email', 'ana@ejemplo.com')
    await git('config', 'user.name', 'Ana')
    await git('add', '.')
    await git('commit', '-qm', 'Versión nueva')
    return repo
  }

  async function publicar(repo: string, github: string, version = '1.2.3') {
    const args = ['--experimental-strip-types', tools, '--repo', 'ana/iridium', '--version', version]
    const r = await correr(repo, process.execPath, args, { IRIDIUM_GITHUB: github })
    const texto = await readFile(join(repo, 'release', 'publicar-resultado.json'), 'utf8')
    return { ...r, texto, resultado: JSON.parse(texto) }
  }

  it('deja por qué no salió, sin lo encontrado, y lo borra cuando sale', async () => {
    const pedidos: string[] = []
    let estado = 401
    const servidor = createServer((q, s) => {
      pedidos.push(`${q.method} ${q.url} ${q.headers.authorization}`)
      // Con 200, la versión ya está publicada.
      s.writeHead(q.url?.includes('/tags/') ? (estado === 401 ? 404 : 200) : estado)
      s.end('[]')
    })
    await new Promise<void>((l) => servidor.listen(0, '127.0.0.1', l))
    const github = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`
    try {
      const repo = await preparar('como en Zafirix')
      const frenada = await publicar(repo, github)
      expect(frenada.codigo).not.toBe(0)
      expect(frenada.resultado.noSalio).toEqual({ version: '1.2.3', motivo: 'privado' })
      expect(frenada.texto + frenada.salida).not.toMatch(/zafirix/i)
      expect(pedidos).toEqual([])

      // Una que todavía no se intentó (la armada no es la que está en uso) no borra el aviso de la que no salió.
      await writeFile(join(repo, 'release', 'win-unpacked', 'resources', 'biblioteca', 'guia.md'), 'nada')
      const espera = await publicar(repo, github, '1.2.2')
      expect(espera.codigo).toBe(0)
      expect(espera.resultado).toMatchObject({ version: '1.2.2', noSalio: { version: '1.2.3' } })

      estado = 200
      const salio = await publicar(repo, github)
      expect(salio.codigo, salio.salida).toBe(0)
      expect(salio.resultado).toMatchObject({ version: '1.2.3', noSalio: null })
      // La sesión de verdad nunca va al GitHub de mentira.
      expect(pedidos.every((p) => p.endsWith('Bearer de-mentira'))).toBe(true)
    } finally {
      servidor.close()
    }
    const repo = await preparar('nada')
    const sinRed = await publicar(repo, 'http://127.0.0.1:9')
    expect(sinRed.resultado.noSalio).toEqual({ version: '1.2.3', motivo: 'internet' })
  }, 60_000)
})
