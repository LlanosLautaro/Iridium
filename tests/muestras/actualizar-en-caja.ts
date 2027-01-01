// T-473: `tools/actualizar.ps1` de verdad, entero, sin tocar el Iridium del usuario. Corre desde una copia en una carpeta
// de prueba con su propio repositorio, y con LOCALAPPDATA y APPDATA cambiadas: «instalado», para él, es lo que haya en
// `<caja>/local/Programs/iridium`. Lo usan `t473-acceso-directo.test.ts` y `tools/probar-acceso-directo.ts`.
import { execFileSync, spawn } from 'node:child_process'
import { copyFile, mkdir, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { armarVersion } from './version-armada.ts'

export const POWERSHELL = join(
  process.env.SystemRoot ?? 'C:\\Windows',
  'System32/WindowsPowerShell/v1.0/powershell.exe',
)

export interface Caja {
  raiz: string
  local: string
  /** Donde el script busca el Iridium instalado. */
  instalada: string
}

/** El repositorio de prueba, con los dos guiones y sin `origin`: no hay a dónde subir `main`. */
export async function armarCaja(carpeta: string): Promise<Caja> {
  const raiz = join(carpeta, 'codigo')
  const local = join(carpeta, 'local')
  await mkdir(join(raiz, 'tools'), { recursive: true })
  await mkdir(join(carpeta, 'datos'), { recursive: true })
  await mkdir(local, { recursive: true })
  for (const f of ['actualizar.ps1', 'cambiar-version.ps1'])
    await copyFile(join(import.meta.dirname, '..', '..', 'tools', f), join(raiz, 'tools', f))
  const git = (...a: string[]) => execFileSync('git', a, { cwd: raiz, stdio: 'ignore', windowsHide: true })
  git('init', '-q', '-b', 'dev')
  git('config', 'user.email', 'alfa@ejemplo.com')
  git('config', 'user.name', 'Alfa')
  git('commit', '-q', '--allow-empty', '-m', 'Alfa')
  return { raiz, local, instalada: join(local, 'Programs', 'iridium') }
}

/** Corre `actualizar.ps1` con `instalador` como el de la versión recién armada. Devuelve cómo terminó y lo que dijo. */
export async function actualizar(
  caja: Caja,
  carpeta: string,
  instalador: string,
): Promise<{ codigo: number | null; dijo: string }> {
  const release = join(caja.raiz, 'release')
  await armarVersion(join(release, 'nueva', 'win-unpacked'))
  await rm(join(release, 'instalador'), { recursive: true, force: true })
  await mkdir(join(release, 'instalador'), { recursive: true })
  await copyFile(instalador, join(release, 'instalador', 'Iridium-Setup-1.0.0.exe'))
  const p = spawn(
    POWERSHELL,
    [
      '-NoProfile',
      '-ExecutionPolicy',
      'Bypass',
      '-File',
      join(caja.raiz, 'tools', 'actualizar.ps1'),
      '-SinArmar',
    ],
    {
      cwd: caja.raiz,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 90_000,
      env: { ...process.env, LOCALAPPDATA: caja.local, APPDATA: join(carpeta, 'datos') },
    },
  )
  let dijo = ''
  for (const s of [p.stdout, p.stderr]) s.on('data', (d) => (dijo += String(d)))
  const codigo = await new Promise<number | null>((listo, mal) => {
    p.once('error', mal)
    p.once('close', listo)
  })
  return { codigo, dijo }
}
