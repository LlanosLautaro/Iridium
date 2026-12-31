// Los programas que lanza Iridium con un turno, el motor o las pruebas pesadas (T-339, D-414; `encargos.md` › PA-I15):
// escondidos, sueltos (siguen si Iridium se cierra) y reconocibles al volver. Las reglas, en `core/programas.ts`.
// Cada uno tiene su carpeta en `programas/` de los datos: la orden, lo que escribió, quién es y cómo terminó.
import { execFile } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { mkdir, open, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { basename, dirname, extname, join, relative } from 'node:path'
import { GUARDAR_MS, type Programa } from '../core/encargos'
import { abiertosDe, CON_COMANDO, type Proceso } from '../core/programas'

const CARPETA = 'programas'
const SALIDA = 'salida.log'
const FIN = 'fin.txt'
const PROCESO = 'proceso.txt'
const MIEMBROS = 'miembros.txt'
const FICHA = 'programa.json'
/** Una carpeta que nadie anotó puede ser de uno que se está lanzando. */
const RECIENTE_MS = 24 * 60 * 60_000

function powershell(script: string, env?: NodeJS.ProcessEnv, cwd?: string): Promise<string> {
  return new Promise((listo, fallo) =>
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-Command', script],
      { windowsHide: true, encoding: 'utf8', timeout: 60_000, maxBuffer: 32 * 1024 * 1024, env, cwd },
      (e, texto) => (e ? fallo(e) : listo(texto)),
    ),
  )
}

/**
 * Lo que corre en la PC. Tarda más de medio segundo. Si Windows no contesta entero, tira: con una lista a medias, un
 * programa abierto parecería terminado y su turno se daría a otro.
 */
export async function procesos(): Promise<Proceso[]> {
  const texto = await powershell(
    [
      "$ErrorActionPreference='Stop'",
      '[Console]::OutputEncoding=New-Object System.Text.UTF8Encoding $false',
      '$l=foreach($p in Get-CimInstance Win32_Process){',
      '$n=if($p.CreationDate){[DateTimeOffset]::new($p.CreationDate).ToUnixTimeMilliseconds()}else{0}',
      `$c=if($p.Name -match '${CON_COMANDO}'){[string]$p.CommandLine}else{''}`,
      ',@([long]$p.ProcessId,[long]$p.ParentProcessId,$n,$p.Name,$c,[long]$p.WriteTransferCount)}',
      'ConvertTo-Json -Compress -InputObject @($l)',
    ].join('\n'),
  )
  const lista = (JSON.parse(texto) as [number, number, number, string, string, number][]).map(
    ([pid, padre, nacio, nombre, comando, escribio]) => ({
      pid,
      padre,
      nacio,
      nombre,
      escribio,
      ...(comando ? { comando } : {}),
    }),
  )
  if (!lista.some((p) => p.pid === process.pid)) throw new Error('Windows no dijo todo lo que corre.')
  return lista
}

export type Orden = Pick<Programa, 'orden' | 'carpeta' | 'proyecto' | 'encargo' | 'turno'>

/**
 * Quien acompaña a la orden: se mete en un grupo de procesos de Windows (un «job»), la corre y, mientras dura, anota
 * quiénes están en el grupo. Lo que lance la orden entra solo, aunque el que lo abrió ya no esté: por quién lanzó a
 * quién, un `.bat` que abre Unreal y termina enseguida lo dejaba sin dueño. Al terminar deja la marca de fin y se va;
 * lo que quedó abierto sigue. Si el grupo no se puede armar, queda lo que se ve por quién lanzó a quién.
 */
const VIGIA = [
  '$j=[IntPtr]::Zero',
  'try{',
  "Add-Type -Namespace Iridium -Name Grupo -MemberDefinition '",
  '[DllImport("kernel32.dll")] public static extern IntPtr CreateJobObject(IntPtr a, IntPtr n);',
  '[DllImport("kernel32.dll")] public static extern bool AssignProcessToJobObject(IntPtr j, IntPtr p);',
  '[DllImport("kernel32.dll")] public static extern IntPtr GetCurrentProcess();',
  '[DllImport("kernel32.dll")] public static extern bool QueryInformationJobObject(IntPtr j, int c, IntPtr i, int l, IntPtr r);',
  "'",
  '$g=[Iridium.Grupo]::CreateJobObject([IntPtr]::Zero,[IntPtr]::Zero)',
  'if([Iridium.Grupo]::AssignProcessToJobObject($g,[Iridium.Grupo]::GetCurrentProcess())){$j=$g}',
  '}catch{}',
  'function Anotar{',
  'if($j -eq [IntPtr]::Zero){return}',
  '$l=65536;$m=[Runtime.InteropServices.Marshal]::AllocHGlobal($l)',
  'try{',
  // 3: la lista de quiénes están. Dos números de 4 bytes (cuántos hay y cuántos entraron) y después uno por proceso.
  'if(-not [Iridium.Grupo]::QueryInformationJobObject($j,3,$m,$l,[IntPtr]::Zero)){return}',
  '$t=New-Object Text.StringBuilder',
  'for($i=0;$i -lt [Runtime.InteropServices.Marshal]::ReadInt32($m,4);$i++){',
  '$n=[int][Runtime.InteropServices.Marshal]::ReadIntPtr($m,8+$i*[IntPtr]::Size)',
  'if($n -eq $PID){continue}',
  'try{$s=[DateTimeOffset]::new([Diagnostics.Process]::GetProcessById($n).StartTime).ToUnixTimeMilliseconds();[void]$t.Append("$n $s`n")}catch{}}',
  '[IO.File]::WriteAllText($env:IRIDIUM_PROGRAMA_MIEMBROS,$t.ToString())',
  '}catch{}finally{[Runtime.InteropServices.Marshal]::FreeHGlobal($m)}}',
  '$i=New-Object Diagnostics.ProcessStartInfo $env:ComSpec',
  `$i.Arguments='/d /s /c ""%IRIDIUM_PROGRAMA_LANZADOR%""'`,
  '$i.UseShellExecute=$false',
  '$p=[Diagnostics.Process]::Start($i)',
  'while(-not $p.WaitForExit(1000)){Anotar}',
  'Anotar',
  '[IO.File]::WriteAllText($env:IRIDIUM_PROGRAMA_FIN,"$($p.ExitCode)")',
  '',
].join('\r\n')

/**
 * Lanza una orden de consola en su carpeta, sin que se vea. No con `detached`, que la deja sin consola y lo que ella
 * abra pide una a la vista (T-328): `Start-Process` le da una escondida, y la comparte con lo que lance.
 */
export async function lanzarPrograma(datos: string, o: Orden): Promise<Programa> {
  if (!o.orden.trim() || /[\r\n]/.test(o.orden)) throw new Error('La orden va en una sola línea')
  if (!(await stat(o.carpeta).catch(() => null))?.isDirectory())
    throw new Error(`No está la carpeta ${o.carpeta}`)
  const carpeta = join(datos, CARPETA, `${Date.now()}-${randomBytes(3).toString('hex')}`)
  await mkdir(carpeta, { recursive: true })
  const salida = join(carpeta, SALIDA)
  const { orden, proyecto, encargo, turno } = o
  await writeFile(
    join(carpeta, FICHA),
    JSON.stringify({ orden, carpeta: o.carpeta, proyecto, encargo, turno }),
    'utf8',
  )
  await writeFile(join(carpeta, 'vigia.ps1'), VIGIA, 'ascii')
  await writeFile(
    join(carpeta, 'orden.cmd'),
    ['@echo off', `call ${orden}`, 'exit %errorlevel%', ''].join('\r\n'),
    'utf8',
  )
  await writeFile(salida, `> ${orden}\r\n`, 'utf8')
  // Sin letras fuera del inglés, y las rutas por variables: `chcp` cambia a mitad de archivo cómo lee cmd el resto
  // (como en `armados.ts`).
  await writeFile(
    join(carpeta, 'lanzador.cmd'),
    [
      '@echo off',
      'chcp 65001 >nul',
      'cd /d "%IRIDIUM_PROGRAMA_CARPETA%"',
      'call "%IRIDIUM_PROGRAMA_ORDEN%" >> "%IRIDIUM_PROGRAMA_SALIDA%" 2>&1',
      '',
    ].join('\r\n'),
    'utf8',
  )
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    FORCE_COLOR: '0',
    NO_COLOR: '1',
    IRIDIUM_PROGRAMA_CARPETA: o.carpeta,
    IRIDIUM_PROGRAMA_VIGIA: join(carpeta, 'vigia.ps1'),
    IRIDIUM_PROGRAMA_LANZADOR: join(carpeta, 'lanzador.cmd'),
    IRIDIUM_PROGRAMA_ORDEN: join(carpeta, 'orden.cmd'),
    IRIDIUM_PROGRAMA_SALIDA: salida,
    IRIDIUM_PROGRAMA_FIN: join(carpeta, FIN),
    IRIDIUM_PROGRAMA_PROCESO: join(carpeta, PROCESO),
    IRIDIUM_PROGRAMA_MIEMBROS: join(carpeta, MIEMBROS),
  }
  // El de Electron impide abrir una app de Electron; el otro, correr un programa de la carpeta por su nombre solo.
  for (const k of Object.keys(env))
    if (['electron_run_as_node', 'nodefaultcurrentdirectoryinexepath'].includes(k.toLowerCase()))
      delete env[k]
  await powershell(
    [
      "$ErrorActionPreference='Stop'",
      `$a='-NoProfile -NonInteractive -ExecutionPolicy Bypass -File "'+$env:IRIDIUM_PROGRAMA_VIGIA+'"'`,
      '$p=Start-Process -FilePath powershell.exe -ArgumentList $a -WindowStyle Hidden -PassThru',
      '$n=[DateTimeOffset]::new($p.StartTime).ToUnixTimeMilliseconds()',
      '[IO.File]::WriteAllText($env:IRIDIUM_PROGRAMA_PROCESO, "$($p.Id) $n")',
    ].join('\n'),
    env,
    o.carpeta,
  )
  const p = await deCarpeta(carpeta)
  if (!p) throw new Error('Windows no dijo qué proceso lanzó')
  return p
}

async function deCarpeta(carpeta: string): Promise<Programa | null> {
  try {
    const [pid, nacio] = (await readFile(join(carpeta, PROCESO), 'utf8')).trim().split(' ').map(Number)
    if (!pid || !nacio) return null
    const o = JSON.parse(await readFile(join(carpeta, FICHA), 'utf8')) as Orden
    return { pid, nacio, hijos: [], ...o, salida: join(carpeta, SALIDA) }
  } catch {
    return null
  }
}

/** Los que estaban en su grupo la última vez que se anotaron. */
async function miembrosDe(p: Programa): Promise<Programa['hijos']> {
  const texto = await readFile(join(dirname(p.salida), MIEMBROS), 'utf8').catch(() => '')
  return [...texto.matchAll(/^(\d+) (\d+)$/gm)].map(([, pid, nacio]) => ({
    pid: Number(pid),
    nacio: Number(nacio),
  }))
}

/** Cómo terminó la orden y cuándo, o null si no dejó su marca (sigue, o la cortaron). */
async function finDe(p: Programa): Promise<{ codigo: number; cuando: number } | null> {
  const archivo = join(dirname(p.salida), FIN)
  const texto = (await readFile(archivo, 'utf8').catch(() => '')).trim()
  if (!/^-?\d+$/.test(texto)) return null
  return { codigo: Number(texto), cuando: (await stat(archivo)).mtimeMs }
}

export interface EstadoPrograma {
  /** Sigue él o algo que lanzó. */
  abierto: boolean
  /** La orden terminó, aunque haya dejado algo abierto. */
  ordenTermino: boolean
  /** Sin código cuando la cortaron. */
  codigo?: number
  /** Los que lanzó y siguen: se anotan en el programa, para reconocerlos cuando él ya no esté. */
  hijos: Programa['hijos']
  /** Sus nombres, sin repetir. */
  quedan: string[]
}

/** Cómo está un programa. `lista`: la de `procesos()`, para mirar varios con una sola. */
export async function mirarPrograma(p: Programa, lista?: readonly Proceso[]): Promise<EstadoPrograma> {
  const todos = lista ?? (await procesos())
  const fin = await finDe(p)
  const conocidos = [...p.hijos, ...(await miembrosDe(p))]
  const { raiz, hijos } = abiertosDe({ ...p, hijos: conocidos }, todos, fin?.cuando)
  return {
    abierto: raiz || hijos.length > 0,
    ordenTermino: !raiz,
    ...(fin ? { codigo: fin.codigo } : {}),
    hijos: hijos.map(({ pid, nacio }) => ({ pid, nacio })),
    quedan: [...new Set(hijos.map((h) => h.nombre))],
  }
}

/** Espera hasta `ms` a que la orden termine y dice cómo está. Mirar todo lo que corre es caro: va espaciado. */
export async function esperarPrograma(p: Programa, ms: number, cadaMs = 5_000): Promise<EstadoPrograma> {
  const hasta = Date.now() + ms
  let e = await mirarPrograma(p)
  let mirado = Date.now()
  while (!e.ordenTermino && Date.now() < hasta) {
    await new Promise((r) => setTimeout(r, 200))
    if (Date.now() - mirado < cadaMs && !(await finDe(p))) continue
    // Con lo que se vio hasta acá: uno que abrió y ya no está pudo dejar algo abierto.
    e = await mirarPrograma({ ...p, hijos: e.hijos })
    mirado = Date.now()
  }
  return e
}

/**
 * Cierra un programa y lo que lanzó, y dice cómo quedó. De a uno y recién mirados, nunca por su nombre ni «con todo lo
 * que cuelga»: el número puede ser ya de otro.
 */
export async function cerrarPrograma(p: Programa): Promise<EstadoPrograma> {
  let e = await mirarPrograma(p)
  for (let vez = 0; e.abierto && vez < 5; vez++) {
    const pids = [...(e.ordenTermino ? [] : [p.pid]), ...e.hijos.map((h) => h.pid)]
    await new Promise<void>((listo) =>
      execFile('taskkill', ['/F', ...pids.flatMap((n) => ['/PID', String(n)])], { windowsHide: true }, () =>
        listo(),
      ),
    )
    e = await mirarPrograma({ ...p, hijos: e.hijos })
  }
  return e
}

/** Cuándo cambió su archivo de salida y cuánto ocupa. */
export async function salidaTocada(p: Programa): Promise<{ cuando: number; tamano: number }> {
  const s = await stat(p.salida)
  return { cuando: s.mtimeMs, tamano: s.size }
}

/** Lo que no dice si una corrida avanza, y es mucho para mirar. */
const SIN_MIRAR = new Set(['.git', 'node_modules'])

/**
 * El archivo de una carpeta que cambió último después de `desde`, para saber si una corrida que no escribe en su salida
 * avanza (T-408). `entero`: false si no se llegó a mirar todo en `maximoMs` o algo no se pudo leer.
 */
export async function ultimoArchivo(
  carpeta: string,
  desde: number,
  maximoMs = 20_000,
  sirve: (nombre: string) => boolean = () => true,
): Promise<{ archivo: { ruta: string; cuando: number } | null; entero: boolean }> {
  const fin = Date.now() + maximoMs
  let archivo: { ruta: string; cuando: number } | null = null
  let entero = true
  const faltan = [carpeta]
  for (let c = faltan.pop(); c !== undefined; c = faltan.pop()) {
    const de = c
    const hay = await readdir(de, { withFileTypes: true }).catch(() => null)
    // Una carpeta que se borró mientras se miraba no esconde nada; la de la corrida, sí.
    if (!hay) {
      if (de === carpeta) entero = false
      continue
    }
    for (const x of hay) if (x.isDirectory() && !SIN_MIRAR.has(x.name)) faltan.push(join(de, x.name))
    const archivos = hay.filter((x) => x.isFile() && sirve(x.name)).map((x) => join(de, x.name))
    for (let i = 0; i < archivos.length; i += 64) {
      if (Date.now() > fin) return { archivo, entero: false }
      const tandas = archivos.slice(i, i + 64)
      for (const [j, s] of (await Promise.all(tandas.map((a) => stat(a).catch(() => null)))).entries())
        if (s && s.mtimeMs > desde && s.mtimeMs > (archivo?.cuando ?? 0))
          archivo = { ruta: tandas[j] as string, cuando: s.mtimeMs }
    }
  }
  return { archivo, entero }
}

const DE_TEXTO = new Set(['.txt', '.log', '.out', '.md'])

/**
 * Lo último que escribió una corrida que se colgó: el final de su salida y, si mandaba lo suyo a otro archivo de su
 * carpeta, también el de ese.
 */
export async function finalDe(p: Programa, maximo = 1_500): Promise<string> {
  const suya = (await salidaDe(p, maximo)).trim()
  const { archivo } = await ultimoArchivo(p.carpeta, p.nacio, 10_000, (n) =>
    DE_TEXTO.has(extname(n).toLowerCase()),
  )
  if (!archivo) return suya
  const otra = (await finalDelArchivo(archivo.ruta, maximo)).trim()
  return `${suya}\n\nEl final de \`${relative(p.carpeta, archivo.ruta).replace(/\\/g, '/')}\`, lo último que cambió en su carpeta:\n${otra}`
}

/** El final de lo que escribió. */
export function salidaDe(p: Programa, maximo = 8_000): Promise<string> {
  return finalDelArchivo(p.salida, maximo)
}

async function finalDelArchivo(ruta: string, maximo: number): Promise<string> {
  const f = await open(ruta, 'r').catch(() => null)
  if (!f) return ''
  try {
    const { size } = await f.stat()
    const b = Buffer.alloc(Math.min(size, maximo))
    const { bytesRead } = await f.read(b, 0, b.length, size - b.length)
    return b.subarray(0, bytesRead).toString('utf8').replace(/^�+/, '')
  } finally {
    await f.close()
  }
}

const mismaCarpeta = (p: Programa) => basename(dirname(p.salida))

async function carpetas(datos: string): Promise<string[]> {
  return readdir(join(datos, CARPETA)).catch(() => [])
}

/**
 * Los que se lanzaron y no llegaron a `encargos.json`, por un corte en el medio: sin esto parecerían del usuario. Los
 * de antes de `GUARDAR_MS` no: ya se sacaron de la lista. Va antes de `limpiarProgramas`.
 */
export async function sinAnotar(datos: string, anotados: readonly Programa[]): Promise<Programa[]> {
  const estan = new Set(anotados.map(mismaCarpeta))
  const nuevos: Programa[] = []
  for (const c of await carpetas(datos)) {
    const carpeta = join(datos, CARPETA, c)
    if (estan.has(c) || Date.now() - Number.parseInt(c, 10) >= GUARDAR_MS) continue
    const p = await deCarpeta(carpeta)
    if (p) nuevos.push(p)
  }
  return nuevos
}

/** Borra las carpetas de los que ya no están anotados (`podar` los saca a los 30 días). */
export async function limpiarProgramas(datos: string, anotados: readonly Programa[]): Promise<void> {
  const estan = new Set(anotados.map(mismaCarpeta))
  for (const c of await carpetas(datos)) {
    const carpeta = join(datos, CARPETA, c)
    const s = await stat(carpeta).catch(() => null)
    if (!s || estan.has(c) || Date.now() - s.mtimeMs < RECIENTE_MS) continue
    await rm(carpeta, { recursive: true, force: true }).catch(() => {})
  }
}
