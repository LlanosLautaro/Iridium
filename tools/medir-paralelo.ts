// En paralelo, PA-I1 (D-229 › Probar sin esperar): cuánto pesa en la PC tener 1, 2 y 4 sesiones de Claude Code abiertas
// a la vez, quietas (sin mandar mensajes: no gasta uso). Mide la memoria de los procesos que abre cada tanda (y sus
// hijos, como los MCP) y el procesador que usan en 10 segundos quietas.
// Uso: node --experimental-strip-types tools/medir-paralelo.ts
// Deja el resultado en tools/salida/medir-paralelo.json.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { query } from '@anthropic-ai/claude-agent-sdk'

interface Proceso {
  pid: number
  padre: number
  nombre: string
  memoria: number
  cpu: number
}

/** Todos los procesos de Windows con su padre, su memoria (bytes) y su procesador acumulado (segundos). */
function procesos(): Proceso[] {
  const salida = execFileSync(
    'powershell.exe',
    [
      '-NoProfile',
      '-Command',
      'Get-CimInstance Win32_Process | ForEach-Object { "$($_.ProcessId)|$($_.ParentProcessId)|$($_.Name)|$($_.WorkingSetSize)|$(($_.KernelModeTime + $_.UserModeTime) / 1e7)" }',
    ],
    { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, windowsHide: true },
  )
  return salida
    .split(/\r?\n/)
    .filter(Boolean)
    .map((l) => {
      const [pid, padre, nombre, memoria, cpu] = l.split('|')
      return {
        pid: Number(pid),
        padre: Number(padre),
        nombre: nombre ?? '',
        memoria: Number(memoria),
        cpu: Number(String(cpu).replace(',', '.')),
      }
    })
}

/** Los descendientes de este proceso (las sesiones y lo que abren). */
function descendientes(todos: Proceso[]): Proceso[] {
  const hijos = new Set([process.pid])
  let crecio = true
  while (crecio) {
    crecio = false
    for (const p of todos)
      if (hijos.has(p.padre) && !hijos.has(p.pid)) {
        hijos.add(p.pid)
        crecio = true
      }
  }
  // Sin el PowerShell que mide.
  return todos.filter(
    (p) => p.pid !== process.pid && hijos.has(p.pid) && !/^(powershell|conhost)\.exe$/i.test(p.nombre),
  )
}

/** Un prompt que nunca manda nada: la sesión queda abierta y quieta, como una de Iridium esperando al usuario. */
async function* nada(): AsyncGenerator<never> {
  await new Promise(() => {})
}

const mb = (b: number) => Math.round(b / 1024 / 1024)
const resultado: Record<string, unknown> = { fecha: new Date().toISOString() }

for (const n of [1, 2, 4]) {
  const carpetas = await Promise.all(
    Array.from({ length: n }, () => mkdtemp(join(tmpdir(), 'iridium-paralelo-'))),
  )
  const sesiones = carpetas.map((cwd) =>
    query({ prompt: nada(), options: { cwd, settingSources: ['user', 'project'] } }),
  )
  await Promise.all(sesiones.map((s) => s.initializationResult()))
  // Que terminen de arrancar los MCP.
  await new Promise((r) => setTimeout(r, 8000))
  const antes = descendientes(procesos())
  await new Promise((r) => setTimeout(r, 10_000))
  const despues = descendientes(procesos())
  const cpuAntes = new Map(antes.map((p) => [p.pid, p.cpu]))
  const cpu = despues.reduce((s, p) => s + Math.max(0, p.cpu - (cpuAntes.get(p.pid) ?? p.cpu)), 0)
  const fila = {
    procesos: despues.length,
    memoriaMb: mb(despues.reduce((s, p) => s + p.memoria, 0)),
    porSesionMb: Math.round(mb(despues.reduce((s, p) => s + p.memoria, 0)) / n),
    // Segundos de procesador en 10 s quietas: 1 = un núcleo entero al 10 %.
    procesadorEn10s: Math.round(cpu * 100) / 100,
    nombres: [...new Set(despues.map((p) => p.nombre))],
  }
  resultado[`sesiones${n}`] = fila
  console.log(n, JSON.stringify(fila))
  for (const s of sesiones) s.close()
  await new Promise((r) => setTimeout(r, 3000))
  await Promise.all(carpetas.map((c) => rm(c, { recursive: true, force: true }).catch(() => {})))
}

await mkdir('tools/salida', { recursive: true })
await writeFile('tools/salida/medir-paralelo.json', `${JSON.stringify(resultado, null, 2)}\n`)
