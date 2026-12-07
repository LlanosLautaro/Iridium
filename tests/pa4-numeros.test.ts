// PA-I4 (En paralelo, parte 3; T-157, D-254 › 4 y 6): los números los da Iridium. La cuenta (lo dado y lo escrito),
// el candado que comparten Iridium y el comando `iridium-numero` (el script de verdad, corrido por PowerShell), las
// ideas que anota Iridium, lo que se le dice a la IA y el control de una `Q-n` y una `D-n` repetidas.
import { execFile, execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readdir, readFile, rm, utimes, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { anotarIdea, lugarDeProyecto, lugarDeSueltas, moverIdea } from '../src/main/app/ideas'
import type { ArchivosControl } from '../src/main/core/control'
import { reglaDecisiones } from '../src/main/core/control/decisiones'
import { reglaPreguntas } from '../src/main/core/control/preguntas'
import { agregarIdea } from '../src/main/core/ideas'
import {
  escribirDados,
  leerDados,
  mayorEscrito,
  numeroDeRespuesta,
  siguienteNumero,
} from '../src/main/core/paralelo'
import {
  darNumero,
  idDeCuenta,
  instalarComando,
  instruccionNumeros,
  normalizarRuta,
  ponerEnPath,
} from '../src/main/infra/numeros'

const ORIGEN = resolve(import.meta.dirname, '..', 'recursos', 'herramientas')

describe('la cuenta, sin disco', () => {
  it('lee lo escrito de cada tipo sin confundir otros códigos', () => {
    const textos = ['- **Q-7 — algo**\nVer D-12, ID-40, PA-I4, OR-I9 y T-3.', '## D-009 — vieja\nQ-2 y Q-11']
    expect(mayorEscrito(textos, 'Q')).toBe(11)
    expect(mayorEscrito(textos, 'D')).toBe(12)
    expect(mayorEscrito(textos, 'T')).toBe(3)
    expect(mayorEscrito([], 'T')).toBe(0)
    expect(numeroDeRespuesta('Q-381.md')).toBe(381)
    expect(numeroDeRespuesta('Q-12')).toBe(12)
    expect(numeroDeRespuesta('notas.md')).toBe(0)
  })

  it('lo dado, con lo que no se entiende como 0', () => {
    expect(leerDados('\uFEFF{"Q":3,"D":9,"T":1}')).toEqual({ Q: 3, D: 9, T: 1 })
    expect(leerDados('{"Q":"x","D":-2}')).toEqual({ Q: 0, D: 0, T: 0 })
    expect(leerDados('roto')).toEqual({ Q: 0, D: 0, T: 0 })
    expect(leerDados(null)).toEqual({ Q: 0, D: 0, T: 0 })
    expect(escribirDados({ Q: 381, D: 254, T: 179 })).toBe('{"Q":381,"D":254,"T":179}')
  })

  it('el siguiente es el mayor entre lo dado y lo escrito, más uno', () => {
    expect(siguienteNumero({ Q: 10, D: 0, T: 0 }, 4, 'Q')).toBe(11)
    expect(siguienteNumero({ Q: 10, D: 0, T: 0 }, 20, 'Q')).toBe(21)
    expect(siguienteNumero({ Q: 0, D: 0, T: 0 }, 0, 'D')).toBe(1)
  })

  it('identifica el proyecto igual escrito de cualquier forma', () => {
    expect(normalizarRuta('D:/Alfa/.git/')).toBe('d:\\alfa\\.git')
    expect(idDeCuenta('D:/Alfa/.git')).toBe(idDeCuenta('d:\\ALFA\\.git\\'))
    expect(idDeCuenta('D:/Alfa/.git')).toHaveLength(16)
  })
})

let base: string
let alfa: string
let datos: string
let numeros: string

const git = (carpeta: string, ...args: string[]) =>
  execFileSync('git', ['-C', carpeta, ...args], { encoding: 'utf8', windowsHide: true })

async function escribir(carpeta: string, ruta: string, texto: string) {
  const destino = join(carpeta, ...ruta.split('/'))
  await mkdir(join(destino, '..'), { recursive: true })
  await writeFile(destino, texto)
}

beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-numeros-'))
  alfa = join(base, 'Alfa')
  datos = join(base, 'datos')
  numeros = join(datos, 'numeros')
  await mkdir(alfa)
  await escribir(alfa, 'docs/README.md', '# Docs\n\n**Framework:** 2026-12-03\n')
  await escribir(alfa, 'docs/estado.md', '## Preguntas abiertas\n- **Q-7 — Una**\n  Tipo: consulta\n')
  await escribir(alfa, 'docs/modulos/beta/estado.md', '# Beta\nVer Q-9.\n')
  await escribir(alfa, 'docs/respuestas/Q-12.md', '# Q-12 — vieja\n')
  await escribir(alfa, 'docs/decisiones.md', '# Decisiones\n\n## D-3 — Algo\n')
  await escribir(alfa, 'docs/trabajo.md', '# Trabajo\n\n## T-5 — Algo\nEstado: nueva\n')
  git(alfa, 'init', '-q')
  git(alfa, 'add', '-A')
  git(alfa, '-c', 'user.name=Prueba', '-c', 'user.email=prueba@ejemplo.com', 'commit', '-qm', 'inicio')
})
afterEach(async () => {
  await rm(base, { recursive: true, force: true })
})

describe('darNumero (Iridium)', () => {
  it('sigue a lo escrito en el proyecto, sus frentes y sus respuestas, y anota lo dado', async () => {
    expect(await darNumero(numeros, alfa, 'Q')).toBe('Q-13')
    expect(await darNumero(numeros, alfa, 'Q')).toBe('Q-14')
    expect(await darNumero(numeros, alfa, 'D')).toBe('D-4')
    expect(await darNumero(numeros, alfa, 'T')).toBe('T-6')
    const [archivo] = (await readdir(numeros)).filter((n) => n.endsWith('.json'))
    expect(JSON.parse(await readFile(join(numeros, archivo ?? ''), 'utf8'))).toEqual({ Q: 14, D: 4, T: 6 })
    // Lo escrito a mano después, más alto que lo dado, manda.
    await escribir(alfa, 'docs/decisiones.md', '## D-3 — Algo\n\n## D-30 — A mano\n')
    expect(await darNumero(numeros, alfa, 'D')).toBe('D-31')
  })

  it('el proyecto y su copia comparten la cuenta, y lo escrito en la copia cuenta', async () => {
    const copia = join(base, 'copias', 'Alfa', 'beta')
    git(alfa, 'worktree', 'add', '-q', '-b', 'paralelo/beta', copia)
    await escribir(copia, 'docs/modulos/beta/estado.md', '## Preguntas abiertas\n- **Q-40 — En la copia**\n')
    expect(await darNumero(numeros, alfa, 'Q')).toBe('Q-41')
    expect(await darNumero(numeros, copia, 'Q')).toBe('Q-42')
    expect((await readdir(numeros)).filter((n) => n.endsWith('.json'))).toHaveLength(1)
  })

  it('sin git, cuenta por la carpeta', async () => {
    const suelta = join(base, 'Gamma')
    await escribir(suelta, 'docs/trabajo.md', '## T-2 — x\n')
    expect(await darNumero(numeros, suelta, 'T')).toBe('T-3')
    expect(await darNumero(numeros, suelta, 'T')).toBe('T-4')
  })

  it('diez pedidos a la vez dan diez números distintos y seguidos', async () => {
    const dados = await Promise.all(Array.from({ length: 10 }, () => darNumero(numeros, alfa, 'T')))
    expect(dados.map((d) => Number(d.slice(2))).sort((a, b) => a - b)).toEqual([
      6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
    ])
  })

  it('un candado abandonado (más de 10 s) no frena', async () => {
    const id = idDeCuenta(git(alfa, 'rev-parse', '--path-format=absolute', '--git-common-dir').trim())
    const candado = join(numeros, `${id}.lock`)
    await mkdir(numeros, { recursive: true })
    await writeFile(candado, '')
    const viejo = new Date(Date.now() - 60_000)
    await utimes(candado, viejo, viejo)
    expect(await darNumero(numeros, alfa, 'Q')).toBe('Q-13')
  })
})

/** El comando instalado en `datos/herramientas`, corrido como lo corre Codex (PowerShell) desde la carpeta. */
function correrComando(carpeta: string, tipo: string): Promise<{ salida: string; codigo: number }> {
  return new Promise((listo) => {
    execFile(
      'cmd.exe',
      ['/d', '/c', join(datos, 'herramientas', 'iridium-numero.cmd'), tipo],
      { cwd: carpeta, encoding: 'utf8', windowsHide: true },
      (e, salida) => listo({ salida: salida.trim(), codigo: e ? Number(e.code ?? 1) : 0 }),
    )
  })
}

describe('el comando iridium-numero', () => {
  beforeEach(async () => {
    await instalarComando(ORIGEN, join(datos, 'herramientas'))
  })

  it('se instala con los finales de línea de cada terminal', async () => {
    const h = join(datos, 'herramientas')
    expect((await readdir(h)).sort()).toEqual([
      'iridium-control',
      'iridium-control.cmd',
      'iridium-control.ps1',
      'iridium-numero',
      'iridium-numero.cmd',
      'iridium-numero.ps1',
      'iridium-repaso',
      'iridium-repaso.cmd',
      'iridium-repaso.ps1',
    ])
    expect(await readFile(join(h, 'iridium-numero'), 'utf8')).not.toContain('\r')
    expect(await readFile(join(h, 'iridium-numero.cmd'), 'utf8')).toContain('\r\n')
    // El .ps1 sin BOM tiene que ser ASCII: Windows PowerShell lo lee con la página de códigos de la PC.
    const script = await readFile(join(h, 'iridium-numero.ps1'), 'utf8')
    expect([...script].every((c) => c.charCodeAt(0) < 128)).toBe(true)
  })

  it('da el siguiente y comparte la cuenta con Iridium', { timeout: 60_000 }, async () => {
    expect(await correrComando(alfa, 'Q')).toEqual({ salida: 'Q-13', codigo: 0 })
    expect(await darNumero(numeros, alfa, 'Q')).toBe('Q-14')
    expect(await correrComando(alfa, 'q')).toEqual({ salida: 'Q-15', codigo: 0 })
    expect(await correrComando(alfa, 'X')).toMatchObject({ salida: '', codigo: 2 })
  })

  it('el comando e Iridium a la vez nunca dan el mismo', { timeout: 90_000 }, async () => {
    const pedidos = [
      ...Array.from({ length: 4 }, () => correrComando(alfa, 'D').then((r) => r.salida)),
      ...Array.from({ length: 6 }, () => darNumero(numeros, alfa, 'D')),
    ]
    const dados = await Promise.all(pedidos)
    expect(dados.map((d) => Number(d.slice(2))).sort((a, b) => a - b)).toEqual([
      4, 5, 6, 7, 8, 9, 10, 11, 12, 13,
    ])
  })
})

describe('lo que se le dice a la IA y el PATH', () => {
  it('la instrucción nombra el comando y dónde está', () => {
    const t = instruccionNumeros('C:\\datos\\herramientas')
    expect(t).toContain('`iridium-numero Q`')
    expect(t).toContain('C:\\datos\\herramientas')
  })

  it('suma la carpeta al PATH una sola vez', () => {
    const env: NodeJS.ProcessEnv = { PATH: 'C:\\Windows' }
    ponerEnPath('C:\\datos\\herramientas', env)
    ponerEnPath('c:/datos/herramientas/', env)
    expect(env.PATH).toBe('C:\\datos\\herramientas;C:\\Windows')
  })
})

describe('las ideas que anota Iridium', () => {
  it('usan el número que da Iridium', async () => {
    const lugar = { ...lugarDeProyecto(alfa), numerar: () => darNumero(numeros, alfa, 'T') }
    await darNumero(numeros, alfa, 'T') // T-6, pedido por otra IA y todavía sin escribir
    const r = await anotarIdea(lugar, 'Un modo foco')
    expect(r).toEqual({ tipo: 'ok', codigo: 'T-7' })
    expect(await readFile(join(alfa, 'docs', 'trabajo.md'), 'utf8')).toContain('## T-7 — Un modo foco')
  })

  it('si el número falla, o es menor que lo escrito, vale el más alto + 1', async () => {
    const falla = { ...lugarDeProyecto(alfa), numerar: () => Promise.reject(new Error('sin candado')) }
    expect(await anotarIdea(falla, 'Una')).toEqual({ tipo: 'ok', codigo: 'T-6' })
    expect(
      agregarIdea('## T-9 — x\n', { titulo: 'y', de: 'usuario', fecha: '2026-12-03' }, '# T', 'T-4').codigo,
    ).toBe('T-10')
  })

  it('mover una idea suelta a un proyecto también la numera Iridium', async () => {
    const ideas = join(base, 'Ideas')
    await escribir(
      ideas,
      'sueltas.md',
      '# Ideas sueltas\n\n## T-1 — Suelta\nEstado: nueva · Idea: usuario · Fecha: 2026-12-01\n',
    )
    await darNumero(numeros, alfa, 'T')
    await darNumero(numeros, alfa, 'T') // T-6 y T-7, de otras IA
    const r = await moverIdea(lugarDeSueltas(ideas), 'T-1', {
      ...lugarDeProyecto(alfa),
      numerar: () => darNumero(numeros, alfa, 'T'),
    })
    expect(r).toEqual({ tipo: 'ok', codigo: 'T-8' })
  })
})

describe('el control de lo repetido', () => {
  const base = (cambios: Partial<ArchivosControl>): ArchivosControl => ({
    estados: [],
    trabajo: '',
    respuestas: new Map(),
    documentos: [],
    frentes: [{ carpeta: 'beta', nombre: 'Beta' }],
    ...cambios,
  })

  it('una Q-n en dos estado.md (la del frente, de una copia)', () => {
    const general =
      '## Preguntas abiertas\n- **Q-7 — Una**\n  Tipo: consulta\n- **Q-8 — Otra**\n  Tipo: consulta\n'
    const frente = '## Preguntas abiertas\n- **Q-8 — La de la copia**\n  Tipo: consulta · Frente: Beta\n'
    const avisos = reglaPreguntas(
      base({
        estados: [
          { ruta: 'docs/estado.md', texto: general },
          { ruta: 'docs/modulos/beta/estado.md', texto: frente },
        ],
      }),
    )
    expect(avisos).toHaveLength(1)
    expect(avisos[0]).toMatchObject({ archivo: 'docs/modulos/beta/estado.md', linea: 2 })
    expect(avisos[0]?.texto).toContain('Q-8 está repetida (también en `docs/estado.md:4`)')
    // Sin repetir, nada.
    expect(reglaPreguntas(base({ estados: [{ ruta: 'docs/estado.md', texto: general }] }))).toEqual([])
  })

  it('una D-n con dos títulos, sin contar el índice ni las citas ni un bloque de código', () => {
    const decisiones = [
      '| D-001 | 2026-12-01 | general |',
      '',
      '## D-001 — Una',
      'Reemplaza a D-1.',
      '```',
      '## D-2 — En un ejemplo',
      '```',
      '## D-2 — Otra',
      '## D-1 — La de la copia',
    ].join('\n')
    const avisos = reglaDecisiones(base({ documentos: [{ ruta: 'docs/decisiones.md', texto: decisiones }] }))
    expect(avisos).toEqual([
      expect.objectContaining({
        regla: 'decisiones',
        linea: 9,
        texto: expect.stringContaining('D-1 está repetida (también en la línea 3)'),
      }),
    ])
  })
})
