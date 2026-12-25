// PA-I15 (En paralelo, parte 7; T-339, D-414): los programas de los encargos. Las reglas con listas inventadas y, en
// Windows, programas de verdad: que no se vea ninguna consola, que sigan sin quien los lanzó y que nunca se cierre
// uno ajeno. Los criterios, en `docs/modulos/paralelo/encargos.md` › Las iteraciones.
import { type ChildProcess, spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readdir, readFile, rm, utimes, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Programa } from '../src/main/core/encargos'
import { abiertosDe, carpetaDelMotor, motorDe, motoresAjenos, type Proceso } from '../src/main/core/programas'
import {
  cerrarPrograma,
  esperarPrograma,
  lanzarPrograma,
  limpiarProgramas,
  mirarPrograma,
  procesos,
  salidaDe,
  sinAnotar,
} from '../src/main/infra/programas'

vi.setConfig({ testTimeout: 90_000, hookTimeout: 60_000 })

const proceso = (pid: number, padre: number, nacio: number, nombre = 'x.exe', comando?: string): Proceso => ({
  pid,
  padre,
  nacio,
  nombre,
  ...(comando ? { comando } : {}),
})
const RAIZ = { pid: 10, nacio: 1000, hijos: [] }
const pids = (r: { hijos: Proceso[] }) => r.hijos.map((h) => h.pid).sort((a, b) => a - b)

describe('lo que sigue abierto de un programa', () => {
  it('él, los que lanzó y los que lanzaron esos; nadie más', () => {
    const r = abiertosDe(RAIZ, [
      proceso(10, 1, 1000),
      proceso(11, 10, 1100),
      proceso(12, 11, 1200),
      proceso(50, 1, 1100),
    ])
    expect([r.raiz, pids(r)]).toEqual([true, [11, 12]])
  })

  it('terminó y dejó Unreal abierto: sigue siendo suyo, y lo que Unreal abra después también', () => {
    const lista = [proceso(12, 11, 1200, 'UnrealEditor.exe'), proceso(13, 12, 90_000)]
    expect(pids(abiertosDe({ ...RAIZ, hijos: [{ pid: 12, nacio: 1200 }] }, lista))).toEqual([12, 13])
    expect(pids(abiertosDe(RAIZ, [proceso(11, 10, 1100)]))).toEqual([11])
  })

  it('un número que Windows volvió a usar no es suyo, ni lo que lanzó el dueño nuevo', () => {
    const r = abiertosDe({ ...RAIZ, hijos: [{ pid: 12, nacio: 1200 }] }, [
      proceso(10, 1, 9000),
      proceso(11, 10, 9100),
      proceso(12, 1, 9000),
      proceso(13, 12, 9100),
      // Este nació antes que el dueño nuevo: lo lanzó el programa.
      proceso(14, 10, 1500),
    ])
    expect([r.raiz, pids(r)]).toEqual([false, [14]])
  })

  it('con la marca de fin, lo que nació mucho después con ese padre no es suyo', () => {
    const lista = [proceso(11, 10, 2000), proceso(12, 10, 60_000)]
    expect(pids(abiertosDe(RAIZ, lista, 2500))).toEqual([11])
  })

  it('lo que queda de fondo para la próxima no lo mantiene abierto; sin hora de nacimiento, no se toca', () => {
    const r = abiertosDe(RAIZ, [
      proceso(11, 10, 1100, 'zenserver.exe'),
      proceso(12, 10, 1100, 'dotnet.exe', 'dotnet MSBuild.dll /nodemode:1 /nodeReuse:true'),
      proceso(13, 10, 0),
      proceso(14, 10, 1100, 'dotnet.exe', 'dotnet UnrealBuildTool.dll'),
    ])
    expect(pids(r)).toEqual([14])
  })
})

describe('un motor ajeno', () => {
  it('reconoce Unreal y Godot por su programa, y no lo que se les parece', () => {
    for (const n of ['UnrealEditor.exe', 'UnrealEditor-Cmd.exe', 'UnrealEditor-Win64-DebugGame.exe'])
      expect(motorDe(n)).toBe('Unreal')
    for (const n of ['Godot_v4.8-stable_win64.exe', 'godot.exe']) expect(motorDe(n)).toBe('Godot')
    for (const n of ['UnrealTraceServer.exe', 'EpicGamesLauncher.exe', 'Alfa.exe'])
      expect(motorDe(n)).toBeNull()
  })

  it('dice qué carpeta abrió, si se lanzó con la ruta entera', () => {
    expect(carpetaDelMotor('"C:\\UE 5\\UnrealEditor.exe" "D:\\Mis juegos\\Alfa\\motor\\Alfa.uproject"')).toBe(
      'D:\\Mis juegos\\Alfa\\motor',
    )
    expect(carpetaDelMotor('C:\\UE\\UnrealEditor.exe D:/Alfa/Alfa.uproject -log')).toBe('D:\\Alfa')
    expect(carpetaDelMotor('godot.exe --path "D:\\Mis juegos\\Beta" --editor')).toBe('D:\\Mis juegos\\Beta')
    expect(carpetaDelMotor('godot.exe --path .')).toBeNull()
    expect(carpetaDelMotor('"C:\\UE\\UnrealEditor.exe"')).toBeNull()
  })

  it('dice de qué proyecto es y dónde; el que lanzó Iridium no cuenta', () => {
    const lista = [
      proceso(1, 0, 5, 'UnrealEditor.exe', 'UnrealEditor.exe "D:\\Juegos\\Alfa\\motor\\Alfa.uproject"'),
      proceso(2, 0, 5, 'UnrealEditor.exe', 'UnrealEditor.exe "D:\\Juegos\\Alfa 2\\Alfa.uproject"'),
      proceso(3, 0, 5, 'godot.exe', 'godot.exe --path D:\\juegos\\beta'),
      proceso(4, 0, 5, 'UnrealEditor.exe'),
    ]
    expect(motoresAjenos(lista, new Set([4]), ['D:\\Juegos\\Alfa', 'D:\\Juegos\\Beta'])).toEqual([
      { nombre: 'Unreal', proyecto: 'D:\\Juegos\\Alfa', carpeta: 'motor' },
      { nombre: 'Unreal' },
      { nombre: 'Godot', proyecto: 'D:\\Juegos\\Beta', carpeta: '' },
    ])
  })
})

describe.runIf(process.platform === 'win32')('en Windows', () => {
  let datos: string
  let alfa: string
  let lanzados: Programa[]
  let sueltos: ChildProcess[]

  beforeEach(async () => {
    const raiz = await mkdtemp(join(tmpdir(), 'iridium-pa15-'))
    datos = join(raiz, 'datos con espacio')
    alfa = join(raiz, 'Alfa ñandú')
    await mkdir(alfa, { recursive: true })
    lanzados = []
    sueltos = []
  })
  afterEach(async () => {
    for (const p of lanzados) await cerrarPrograma(p)
    for (const s of sueltos) s.kill()
    await rm(dirname(alfa), { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
  })

  const lanzar = async (orden: string) => {
    const p = await lanzarPrograma(datos, {
      orden,
      carpeta: alfa,
      proyecto: alfa,
      encargo: 'E-1',
      turno: 'motor',
    })
    lanzados.push(p)
    return p
  }
  const guion = (nombre: string, texto: string) => writeFile(join(alfa, nombre), texto, 'utf8')
  const node = `"${process.execPath}"`
  const hastaQue = async (listo: () => boolean) => {
    const fin = Date.now() + 30_000
    while (!listo()) {
      if (Date.now() > fin) throw new Error('No pasó a tiempo')
      await new Promise((r) => setTimeout(r, 100))
    }
  }

  it('dice cómo terminó y qué escribió, también con un `exit`, acentos y varias órdenes', async () => {
    await guion('armar.cmd', '@echo off\r\necho hecho en %cd%\r\nexit 3\r\n')
    const p = await lanzar('echo primero && armar.cmd')
    const e = await esperarPrograma(p, 45_000)
    expect(e).toMatchObject({ abierto: false, ordenTermino: true, codigo: 3, hijos: [] })
    const salida = await salidaDe(p)
    expect(salida).toContain('primero')
    expect(salida).toContain('Alfa ñandú')
    expect(await salidaDe(p, 3)).toBe('\uFFFD\r\n'.slice(1))
  })

  it('ninguna consola a la vista: ni la suya ni la de lo que abre', async () => {
    // Cada uno le pregunta a Windows si su propia consola se ve.
    await guion(
      'ver.ps1',
      [
        'Add-Type -Namespace W -Name C -MemberDefinition \'[DllImport("kernel32.dll")] public static extern System.IntPtr GetConsoleWindow(); [DllImport("user32.dll")] public static extern bool IsWindowVisible(System.IntPtr h);\'',
        '$h=[W.C]::GetConsoleWindow()',
        '"consola=$($h -ne 0) visible=$([W.C]::IsWindowVisible($h))" | Set-Content -Encoding ascii $args[0]',
      ].join('\r\n'),
    )
    const ver = (n: string) => `powershell -NoProfile -ExecutionPolicy Bypass -File ver.ps1 ${n}`
    await guion('nieto.cmd', `@${ver('nieto.txt')}\r\n`)
    await guion(
      'hijo.cjs',
      "require('node:child_process').spawnSync('cmd.exe', ['/d', '/c', 'nieto.cmd'], { stdio: 'inherit' })",
    )
    const e = await esperarPrograma(await lanzar(`${ver('hijo.txt')} && ${node} hijo.cjs`), 60_000)
    expect(e.codigo).toBe(0)
    for (const f of ['hijo.txt', 'nieto.txt'])
      expect((await readFile(join(alfa, f), 'ascii')).trim()).toBe('consola=True visible=False')
  })

  it('dejó algo abierto al terminar: se sabe qué, y cerrarlo no toca uno igual que es de otro', async () => {
    await guion(
      'sigue.cjs',
      "require('node:fs').writeFileSync(process.argv[2], '1'); setInterval(() => {}, 1000)",
    )
    const ajeno = spawn(process.execPath, ['sigue.cjs', 'ajeno.txt'], { cwd: alfa, windowsHide: true })
    sueltos.push(ajeno)
    const p = await lanzar(`start "" /b ${node} sigue.cjs suyo.txt`)
    await hastaQue(() => existsSync(join(alfa, 'suyo.txt')) && existsSync(join(alfa, 'ajeno.txt')))
    let e = await esperarPrograma(p, 45_000)
    expect(e).toMatchObject({ abierto: true, ordenTermino: true, codigo: 0, quedan: ['node.exe'] })
    // Con lo anotado, como lo haría Iridium al volver a abrir.
    e = await mirarPrograma({ ...p, hijos: e.hijos })
    expect(e.abierto).toBe(true)
    expect((await cerrarPrograma({ ...p, hijos: e.hijos })).abierto).toBe(false)
    expect((await procesos()).some((x) => x.pid === ajeno.pid)).toBe(true)
  })

  it('sigue vivo si Iridium se corta y se reconoce al volver, aunque no se haya llegado a anotar', async () => {
    await guion('largo.cjs', 'setInterval(() => {}, 1000)')
    // Otro proceso hace de Iridium: lo lanza y lo cortan de golpe.
    const iridium = spawn(
      process.execPath,
      [
        '--experimental-strip-types',
        '--no-warnings',
        '--import',
        `data:text/javascript,${encodeURIComponent(
          "import { registerHooks } from 'node:module'; registerHooks({ resolve: (s, c, n) => { try { return n(s, c) } catch (e) { return n(s + '.ts', c) } } })",
        )}`,
        '--input-type=module',
        '-e',
        `const { lanzarPrograma } = await import(${JSON.stringify(new URL('../src/main/infra/programas.ts', import.meta.url).href)})
         await lanzarPrograma(${JSON.stringify(datos)}, ${JSON.stringify({ orden: `${node} largo.cjs`, carpeta: alfa, proyecto: alfa, encargo: 'E-1', turno: 'motor' })})
         console.log('lanzado'); setInterval(() => {}, 1000)`,
      ],
      { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] },
    )
    sueltos.push(iridium)
    let dicho = ''
    let error = ''
    iridium.stdout.on('data', (d) => {
      dicho += d
    })
    iridium.stderr.on('data', (d) => {
      error += d
    })
    await hastaQue(() => dicho.includes('lanzado') || iridium.exitCode !== null)
    expect(error).toBe('')
    iridium.kill('SIGKILL')
    await hastaQue(() => iridium.signalCode !== null)

    const [p, ...mas] = await sinAnotar(datos, [])
    if (!p) throw new Error('no lo encontró')
    lanzados.push(p)
    expect(mas).toEqual([])
    expect(p).toMatchObject({ orden: `${node} largo.cjs`, encargo: 'E-1', turno: 'motor', proyecto: alfa })
    expect(await sinAnotar(datos, [p])).toEqual([])
    expect(await mirarPrograma(p)).toMatchObject({ abierto: true, ordenTermino: false })
    // El mismo número con otra hora de nacimiento no es él, y cerrarlo no cierra nada.
    expect(
      (await cerrarPrograma({ ...p, nacio: p.nacio - 60_000, salida: join(alfa, 'otro.log') })).ordenTermino,
    ).toBe(true)
    expect((await mirarPrograma(p)).ordenTermino).toBe(false)
    // Cortado: terminó y no hay código.
    const e = await cerrarPrograma(p)
    expect(e.abierto).toBe(false)
    expect(e.codigo).toBeUndefined()
  })

  it('una orden de dos líneas o sin su carpeta no se lanza; al limpiar quedan los anotados y los recientes', async () => {
    await expect(lanzar('echo a\necho b')).rejects.toThrow('una sola línea')
    await expect(
      lanzarPrograma(datos, {
        orden: 'x',
        carpeta: join(alfa, 'no'),
        proyecto: alfa,
        encargo: 'E-1',
        turno: 'motor',
      }),
    ).rejects.toThrow('No está la carpeta')
    const [a, b, c] = [await lanzar('echo a'), await lanzar('echo b'), await lanzar('echo c')]
    for (const p of [a, b, c]) await esperarPrograma(p, 30_000)
    const viejo = new Date(Date.now() - 3 * 24 * 60 * 60_000)
    for (const p of [a, b]) await utimes(dirname(p.salida), viejo, viejo)
    await limpiarProgramas(datos, [a])
    expect((await readdir(join(datos, 'programas'))).map((x) => join(datos, 'programas', x)).sort()).toEqual(
      [a, c].map((p) => dirname(p.salida)).sort(),
    )
  })
})
