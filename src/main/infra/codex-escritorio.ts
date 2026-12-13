// T-264 (frente OpenAI, S-15): lo que la consola de la PC de Codex necesita de la app de escritorio de Codex. Su consola
// de JavaScript (`node_repl.exe`, con la librería de la PC) viene en esa app, y la configuración que ella deja en
// `~/.codex` nombra la carpeta de la versión que estaba instalada al escribirla: cuando la app se pone al día y no se
// abre, la carpeta vieja ya no está y la consola no arranca. Acá se busca la carpeta de hoy y la definición de la
// consola del complemento de la PC, para que Iridium la ponga al día en cada conversación.
import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { readdir, readFile, stat } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'

const PAQUETES =
  'HKCU\\Software\\Classes\\Local Settings\\Software\\Microsoft\\Windows\\CurrentVersion\\AppModel\\Repository\\Packages'

/** La consola de la PC dentro de la carpeta `resources` de la app de escritorio de Codex. */
export const CONSOLA_EN_RECURSOS = ['cua_node', 'bin', 'node_repl.exe'] as const

function reg(args: string[]): Promise<string> {
  return new Promise((listo) => {
    execFile('reg', ['query', ...args], { windowsHide: true, timeout: 10_000 }, (e, salida) =>
      listo(e ? '' : String(salida)),
    )
  })
}

/** La versión de un nombre de paquete `OpenAI.Codex_26.1209.4107.0_x64__…`, para compararla; null si no es la app. */
export function versionDePaquete(nombre: string): number[] | null {
  const m = /\\?OpenAI\.Codex_(\d+(?:\.\d+)*)_/.exec(nombre)
  return m?.[1] ? m[1].split('.').map(Number) : null
}

const mayor = (a: number[], b: number[]) => {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0)
    if (d) return d > 0
  }
  return false
}

/**
 * La carpeta `resources` de la app de escritorio de Codex instalada hoy (la de la versión más nueva, si quedó más de
 * una), con su consola de la PC; null si no está instalada. Windows la anota en el registro del usuario.
 */
export async function recursosCodexEscritorio(): Promise<string | null> {
  const lineas = (await reg([PAQUETES])).split(/\r?\n/).map((l) => l.trim())
  let elegido: { clave: string; version: number[] } | null = null
  for (const clave of lineas) {
    const version = versionDePaquete(clave)
    if (version && (!elegido || mayor(version, elegido.version))) elegido = { clave, version }
  }
  if (!elegido) return null
  const raiz = /PackageRootFolder\s+REG_SZ\s+(.+)/.exec(await reg([elegido.clave, '/v', 'PackageRootFolder']))
  if (!raiz) return null
  const recursos = join((raiz[1] ?? '').trim(), 'app', 'resources')
  return existsSync(join(recursos, ...CONSOLA_EN_RECURSOS)) ? recursos : null
}

/**
 * La definición de la consola del complemento de la PC (`cua_repl`, del complemento `unified-computer-use`) que Codex
 * guarda en su caché de complementos: la versión más nueva. null si Codex no la tiene.
 */
export async function consolaDelComplementoPc(codexHome = carpetaCodex()): Promise<unknown> {
  const base = join(codexHome, 'plugins', 'cache', 'openai-bundled', 'unified-computer-use')
  const versiones = await readdir(base).catch(() => [] as string[])
  let elegida: { archivo: string; cuando: number } | null = null
  for (const v of versiones) {
    const archivo = join(base, v, '.mcp.json')
    const s = await stat(archivo).catch(() => null)
    if (s && (!elegida || s.mtimeMs > elegida.cuando)) elegida = { archivo, cuando: s.mtimeMs }
  }
  if (!elegida) return null
  try {
    const json = JSON.parse(await readFile(elegida.archivo, 'utf8'))
    return json?.mcpServers?.cua_repl ?? null
  } catch {
    return null
  }
}

/** La carpeta de Codex del usuario (`CODEX_HOME`, o `~/.codex`). */
export function carpetaCodex(): string {
  return process.env.CODEX_HOME || join(homedir(), '.codex')
}
