// La salud de Iridium en el registro (T-184): la marca de la sesión abierta (si Iridium se cae, al volver a abrir
// se sabe cuándo estaba vivo por última vez y qué hacía), el uso alto con lo que tenía corriendo, y los volcados de
// error que deja Electron. Las reglas, en `core/salud.ts`.
import { execFile } from 'node:child_process'
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { getHeapSpaceStatistics, getHeapStatistics } from 'node:v8'
import { type MarcaSesion, type MemoriaPrincipal, textoCierreAnterior } from '../core/salud'

export const ARCHIVO_MARCA = 'sesion-abierta.json'

export class MarcaDeSesion {
  private marca: MarcaSesion
  /** Las escrituras van de a una, y después del cierre no se escribe más (la marca no vuelve a aparecer). */
  private cola: Promise<void> = Promise.resolve()
  private cerrada = false

  constructor(
    private readonly carpeta: string,
    version: string,
    private readonly ahora: () => number = Date.now,
  ) {
    const t = this.ahora()
    this.marca = { version, desde: t, latido: t, ultimo: 'recién abierto' }
  }

  private get archivo() {
    return join(this.carpeta, ARCHIVO_MARCA)
  }

  /** Lee la marca que dejó el arranque anterior (si no se borró, no cerró bien) y deja la de este. */
  async abrir(): Promise<{ anterior: MarcaSesion | null; texto: string | null }> {
    let anterior: MarcaSesion | null = null
    try {
      anterior = JSON.parse(await readFile(this.archivo, 'utf8')) as MarcaSesion
    } catch {
      anterior = null
    }
    await this.guardar()
    return { anterior, texto: anterior ? textoCierreAnterior(anterior) : null }
  }

  /** Cada minuto: sigue vivo, y lo último que se vio. */
  latir(ultimo: string): Promise<void> {
    if (this.cerrada) return this.cola
    this.marca = { ...this.marca, latido: this.ahora(), ultimo }
    return this.guardar()
  }

  /** Cierre normal: la marca se borra. */
  cerrar(): Promise<void> {
    this.cerrada = true
    this.cola = this.cola.then(() => rm(this.archivo, { force: true }).catch(() => {}))
    return this.cola
  }

  private guardar(): Promise<void> {
    const datos = JSON.stringify(this.marca)
    this.cola = this.cola.then(async () => {
      if (this.cerrada) return
      await mkdir(this.carpeta, { recursive: true }).catch(() => {})
      await writeFile(this.archivo, datos, 'utf8').catch(() => {})
    })
    return this.cola
  }
}

/** Los volcados de error de Electron (`crashDumps`) escritos después de `desde`: nombre y hora. */
export async function volcadosDesde(carpeta: string, desde: number): Promise<string[]> {
  const nuevos: string[] = []
  const recorrer = async (dir: string, nivel: number): Promise<void> => {
    let nombres: string[]
    try {
      nombres = await readdir(dir)
    } catch {
      return
    }
    for (const n of nombres) {
      const ruta = join(dir, n)
      const s = await stat(ruta).catch(() => null)
      if (!s) continue
      if (s.isDirectory() && nivel < 2) await recorrer(ruta, nivel + 1)
      else if (s.isFile() && n.endsWith('.dmp') && s.mtimeMs >= desde) nuevos.push(ruta)
    }
  }
  await recorrer(carpeta, 0)
  return nuevos
}

/**
 * Lo que corre colgado de Iridium (sus hijos y los hijos de esos: Claude Code, Codex, git, las consolas), contado por
 * nombre: «claude.exe ×3, git.exe ×12». Solo en Windows; se pide solo con el uso alto, porque cuesta un PowerShell.
 */
export function procesosHijos(pid: number): Promise<string> {
  if (process.platform !== 'win32') return Promise.resolve('')
  const script =
    '$t=@{};Get-CimInstance Win32_Process|%{$t[[int]$_.ProcessId]=$_};' +
    `$h=@{${pid}=1};$c=1;while($c){$c=0;foreach($p in $t.Values){if(-not $h.ContainsKey([int]$p.ProcessId) -and $h.ContainsKey([int]$p.ParentProcessId)){$h[[int]$p.ProcessId]=1;$c=1}}};` +
    `$h.Remove(${pid});($h.Keys|%{$t[$_].Name}|Group-Object|Sort-Object Count -Descending|%{"$($_.Name) x$($_.Count)"}) -join ', '`
  return new Promise((r) => {
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-Command', script],
      { windowsHide: true, timeout: 20_000 },
      (e, salida) => r(e ? `(no se pudieron contar: ${e.message.split('\n')[0]})` : salida.trim()),
    )
  })
}

/** Cuánto ocupa ahora el proceso principal (T-455). Preguntarlo no cuesta nada: son contadores que V8 ya lleva. */
export function medirMemoria(): MemoriaPrincipal {
  const mb = (bytes: number) => Math.round(bytes / 1024 / 1024)
  const js = getHeapStatistics()
  const grandes = getHeapSpaceStatistics()
    .filter((e) => /large_object_space$/.test(e.space_name))
    .reduce((n, e) => n + e.space_used_size, 0)
  return {
    js: mb(js.used_heap_size),
    grandes: mb(grandes),
    externa: mb(js.external_memory),
    total: mb(process.memoryUsage.rss()),
  }
}
