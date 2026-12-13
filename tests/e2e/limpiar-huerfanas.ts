// Antes de cada tanda de pruebas con la app abierta (D-322): cierra los Iridium de prueba de este repo que quedaron sin
// quien los abrió (una tanda cortada a la mitad) y borra las carpetas temporales de pruebas de más de un día. La app ya
// se cierra sola cuando su prueba desaparece; esto es la red para una que quedó trabada y no llegó a hacerlo. Las de
// otra tanda que esté corriendo ahora no se tocan: su proceso de arriba sigue vivo y sus carpetas son de hoy.
import { execFile } from 'node:child_process'
import { readdir, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'

const correr = promisify(execFile)
const UN_DIA = 24 * 60 * 60 * 1000

/** Lo que hay que saber de cada proceso para decidir. */
export interface Proceso {
  pid: number
  padre: number
  nombre: string
  comando: string
  /** Cuándo arrancó, en ms. */
  desde: number
}

/**
 * Las apps de prueba huérfanas: un `electron.exe` de esta carpeta lanzado por Playwright cuyo proceso de arriba ya no
 * existe, o existe pero arrancó después que ella (Windows reusó el número).
 */
export function huerfanas(procesos: Proceso[], repo: string): number[] {
  const porPid = new Map(procesos.map((p) => [p.pid, p]))
  const carpeta = repo.toLowerCase()
  return procesos
    .filter((p) => {
      if (p.nombre.toLowerCase() !== 'electron.exe') return false
      const comando = p.comando.toLowerCase()
      if (!comando.includes(carpeta) || !comando.includes('playwright-core')) return false
      const arriba = porPid.get(p.padre)
      return !arriba || arriba.desde > p.desde
    })
    .map((p) => p.pid)
}

async function procesos(): Promise<Proceso[]> {
  const pedido =
    "Get-CimInstance Win32_Process -Filter \"Name='electron.exe' OR Name='node.exe' OR Name='cmd.exe' OR Name='powershell.exe' OR Name='pwsh.exe' OR Name='bash.exe' OR Name='sh.exe'\" | " +
    'ForEach-Object { [pscustomobject]@{ pid = $_.ProcessId; padre = $_.ParentProcessId; nombre = $_.Name; comando = [string]$_.CommandLine; desde = ([DateTimeOffset]$_.CreationDate).ToUnixTimeMilliseconds() } } | ConvertTo-Json -Compress'
  const { stdout } = await correr('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', pedido], {
    windowsHide: true,
    maxBuffer: 16 * 1024 * 1024,
    timeout: 30_000,
  })
  return leerProcesos(stdout)
}

/**
 * La lista que da PowerShell. Windows PowerShell 5.1 deja sin escapar algunos caracteres de control que puede traer la
 * línea de comando de un proceso, y `JSON.parse` frenaba con «Bad control character»: se cambian por un espacio (fuera
 * de los textos solo hay espacios y saltos, que valen lo mismo).
 */
export function leerProcesos(stdout: string): Proceso[] {
  const limpio = Array.from(stdout, (c) => (c.charCodeAt(0) < 32 ? ' ' : c))
    .join('')
    .trim()
  const leido: unknown = limpio ? JSON.parse(limpio) : []
  return (Array.isArray(leido) ? leido : [leido]) as Proceso[]
}

/** Todos los procesos, para saber si el de arriba existe aunque no sea de los que se listan con su comando. */
async function vivos(): Promise<Set<number>> {
  const { stdout } = await correr('tasklist', ['/FO', 'CSV', '/NH'], {
    windowsHide: true,
    maxBuffer: 16 * 1024 * 1024,
    timeout: 30_000,
  })
  const pids = new Set<number>()
  for (const linea of stdout.split(/\r?\n/)) {
    const pid = Number(linea.split('","')[1])
    if (Number.isInteger(pid)) pids.add(pid)
  }
  return pids
}

export default async function limpiarHuerfanas(): Promise<void> {
  if (process.platform !== 'win32') return
  try {
    const [lista, existen] = await Promise.all([procesos(), vivos()])
    // Un proceso de arriba que existe pero no está en la lista (otro programa) cuenta como vivo.
    const conocidos = new Set(lista.map((p) => p.pid))
    const completos = lista.concat(
      [...existen]
        .filter((pid) => !conocidos.has(pid))
        .map((pid) => ({ pid, padre: 0, nombre: '', comando: '', desde: 0 })),
    )
    for (const pid of huerfanas(completos, process.cwd())) {
      console.log(`Pruebas: había un Iridium de prueba huérfano (proceso ${pid}); se cierra.`)
      await correr('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true }).catch(() => {})
    }
  } catch (e) {
    console.log(
      `Pruebas: no se pudo buscar apps de prueba huérfanas (${e instanceof Error ? e.message : e}).`,
    )
  }
  // Las carpetas temporales que dejó una tanda cortada.
  const ahora = Date.now()
  const temporal = tmpdir()
  for (const nombre of await readdir(temporal).catch(() => [])) {
    if (!nombre.startsWith('iridium-e2e-')) continue
    const ruta = join(temporal, nombre)
    const info = await stat(ruta).catch(() => null)
    if (!info?.isDirectory() || ahora - info.mtimeMs < UN_DIA) continue
    await rm(ruta, { recursive: true, force: true }).catch(() => {})
  }
}
