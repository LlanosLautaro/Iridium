// La actualización automática de las apps de escritorio (frente Abrir, AB-I2, D-156 › 3, 4 y 6;
// `modulos/abrir/diseno-tecnico.md` › Datos): `armados.json` en los datos de Iridium, si la app está abierta (su `.exe`
// trabado), el último commit de un proyecto y el armado escondido, con su log y su marca de fin en `armados/`.
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  copyFile,
  lstat,
  mkdir,
  open,
  readdir,
  readFile,
  readlink,
  realpath,
  rename,
  rm,
  stat,
  symlink,
  unlink,
  utimes,
  writeFile,
} from 'node:fs/promises'
import { basename, dirname, isAbsolute, join, normalize, relative, sep } from 'node:path'
import { z } from 'zod'
import { escribirAtomico, leerDatos } from './escritura'
import { execFileAparte } from './programas-aparte'

const Ultimo = z.object({
  cuando: z.number(),
  commit: z.string().nullable(),
  /** `lista`: salió bien con la app abierta; la versión nueva entra al cerrarla (`armar · abierta`, T-193). */
  resultado: z.enum(['ok', 'falla', 'ocupada', 'lista']),
  motivo: z.string().optional(),
  /** Se cortó sin que fuera culpa del script (la PC se apagó a mitad): se vuelve a intentar una vez. */
  reintentar: z.boolean().optional(),
  /** Se armó en la copia aparte (T-238): si falló, ese commit se vuelve a intentar en la carpeta del proyecto. */
  enCopia: z.boolean().optional(),
})
export type UltimoArmado = z.infer<typeof Ultimo>

const EnCurso = z.object({
  pid: z.number().int(),
  desde: z.number(),
  commit: z.string().nullable(),
  enCopia: z.boolean().optional(),
})
export type ArmadoEnCurso = z.infer<typeof EnCurso>

const Proyecto = z.object({
  /** El commit del último armado que salió bien. */
  commit: z.string().nullable().catch(null),
  ultimo: Ultimo.nullable().catch(null),
  enCurso: EnCurso.nullable().catch(null),
})
export type ArmadoProyecto = z.infer<typeof Proyecto>

const Archivo = z.object({
  version: z.literal(1),
  proyectos: z.record(z.string(), Proyecto.optional().catch(undefined)).catch({}),
})

export const SIN_ARMADO: ArmadoProyecto = { commit: null, ultimo: null, enCurso: null }

/** `armados.json`: se puede rehacer; si falta o está roto, vacío (y vuelve la regla del `.exe` más nuevo). */
export class ArchivoArmados {
  private actual: Record<string, ArmadoProyecto> | null = null

  constructor(private readonly archivo: string) {}

  async todos(): Promise<Record<string, ArmadoProyecto>> {
    if (!this.actual) {
      const leido = await leerDatos(this.archivo, (t) => Archivo.parse(JSON.parse(t)))
      this.actual = Object.fromEntries(
        Object.entries(leido?.proyectos ?? {}).filter(
          (e): e is [string, ArmadoProyecto] => e[1] !== undefined,
        ),
      )
    }
    return this.actual
  }

  async de(ruta: string): Promise<ArmadoProyecto> {
    return (await this.todos())[ruta] ?? SIN_ARMADO
  }

  async cambiar(ruta: string, cambio: Partial<ArmadoProyecto>): Promise<ArmadoProyecto> {
    const todos = await this.todos()
    const nuevo = { ...(todos[ruta] ?? SIN_ARMADO), ...cambio }
    this.actual = { ...todos, [ruta]: nuevo }
    await mkdir(dirname(this.archivo), { recursive: true })
    await escribirAtomico(
      this.archivo,
      `${JSON.stringify({ version: 1, proyectos: this.actual }, null, 2)}\n`,
    )
    return nuevo
  }
}

/** La carpeta del log y la marca de fin de un proyecto: `armados/<carpeta>-<hash corto de la ruta>`. */
export function carpetaDeArmado(datos: string, ruta: string): string {
  const hash = createHash('sha1').update(ruta.toLowerCase()).digest('hex').slice(0, 8)
  const nombre = basename(ruta).replace(/[^\p{L}\p{N}._-]+/gu, '-') || 'proyecto'
  return join(datos, 'armados', `${nombre}-${hash}`)
}

export const LOG_ARMADO = 'armado.log'
/** El log del último que falló (T-302): el armado siguiente, en la carpeta del proyecto, pisaba el de la copia. */
export const LOG_FALLADO = 'armado-fallado.log'
/** La marca de fin: `ok` o `falla`; se borra al empezar y se escribe al terminar. */
export const FIN_ARMADO = 'fin'
const FIN = FIN_ARMADO
const LANZADOR = 'armar.cmd'
const COMANDO = 'comando.cmd'

/**
 * Si la app está abierta (D-156 › 3): un programa que corre tiene su `.exe` trabado. Se abre para escribir sin
 * cambiar nada; si Windows dice que está en uso (EBUSY), está abierta. Sin el archivo, cerrada. Un `.exe` sin permiso
 * de escritura (de solo lectura o instalado en Archivos de programa) da EPERM: eso no es estar abierta, y tomarlo así
 * dejaba la app sin actualizar nunca y sin avisar; se intenta el armado y, si no puede, falla con su log (paso 8).
 */
export async function abiertaAhora(exe: string): Promise<boolean> {
  try {
    const f = await open(exe, 'r+')
    await f.close()
    return false
  } catch (e) {
    const codigo = (e as NodeJS.ErrnoException).code
    return codigo === 'EBUSY'
  }
}

/** La fecha del `.exe` (ms), o null si no existe. */
export async function fechaDe(archivo: string): Promise<number | null> {
  return stat(archivo).then(
    (s) => s.mtimeMs,
    () => null,
  )
}

function correr(programa: string, args: string[], cwd?: string): Promise<string | null> {
  return new Promise((listo) => {
    execFileAparte(
      programa,
      args,
      { cwd, encoding: 'utf8', windowsHide: true, env: { ...process.env, GIT_OPTIONAL_LOCKS: '0' } },
      (e, texto) => listo(e ? null : texto.trim()),
    )
  })
}

/** El último commit (hash entero), su fecha (ms) y si no hay archivos con seguimiento a medio cambiar; null sin git. */
export async function gitDeArmado(
  ruta: string,
): Promise<{ commit: string; fecha: number; limpio: boolean } | null> {
  const ultimo = await correr('git', ['--no-pager', 'log', '-1', '--format=%H%n%ct'], ruta)
  if (!ultimo) return null
  const [commit = '', segundos = ''] = ultimo.split('\n')
  const estado = await correr('git', ['--no-pager', 'status', '--porcelain', '--untracked-files=no'], ruta)
  return { commit, fecha: Number(segundos) * 1000, limpio: estado === '' }
}

/** Si entre esos dos commits solo cambió algo de `docs/`: la app sería la misma (T-435). Sin poder saberlo, no. */
export async function soloCambianDocs(ruta: string, desde: string, hasta: string): Promise<boolean> {
  const t = await correr('git', ['--no-pager', 'diff', '--name-only', '--no-renames', desde, hasta], ruta)
  return t !== null && t.split(/\r?\n/).every((r) => /^"?docs\//.test(r))
}

/** La copia aparte donde se arma el último commit (T-238), dentro de la carpeta del armado. */
export const COPIA_ARMADO = 'copia'

function git(args: string[], cwd?: string): Promise<string> {
  return new Promise((listo, fallo) =>
    execFileAparte(
      'git',
      args,
      {
        cwd,
        encoding: 'utf8',
        windowsHide: true,
        maxBuffer: 64 * 2 ** 20,
        env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
      },
      (e, salida, error) => (e ? fallo(new Error(String(error || e.message).trim())) : listo(salida)),
    ),
  )
}

/** Si existe (sin seguir un enlace). */
async function hay(ruta: string): Promise<boolean> {
  return lstat(ruta).then(
    () => true,
    () => false,
  )
}

/**
 * Deja en `copia` el `commit` del repositorio de `ruta`, sin tocarlo (T-238): un clon que comparte sus objetos
 * (`--shared`, sin copiar la historia) y se pone en ese commit, sin lo que haya a medio cambiar en el proyecto. Lo
 * ignorado de una vez anterior (lo armado) queda, para que el armado siguiente sea más corto. Las dependencias no
 * están en git: cada `node_modules` del proyecto (el de la raíz, el de la carpeta donde se arma y el de cada parte con su
 * `package.json`, T-302) se enlaza en la copia, sin copiarlo. Lo demás que git ignora y hace falta para armar
 * (`necesita`) se copia. Devuelve la carpeta de la copia donde corre el armado.
 */
export async function prepararCopia(
  ruta: string,
  copia: string,
  commit: string,
  cwd: string,
  necesita: readonly string[] = [],
): Promise<string> {
  if (!(await hay(join(copia, '.git')))) {
    // A medio hacer: se empieza de nuevo. `rm` no entra en un enlace a `node_modules`: lo borra a él solo.
    await rm(copia, { recursive: true, force: true })
    await mkdir(dirname(copia), { recursive: true })
    await git(['clone', '--shared', '--no-checkout', '--quiet', ruta, copia])
  }
  await git(['-c', 'advice.detachedHead=false', 'checkout', '--force', '--quiet', '--detach', commit], copia)
  await git(['clean', '-fdq'], copia)
  const dentro = relative(ruta, cwd)
  const enCopia = join(copia, dentro)
  const partes = lista(await git(['ls-files', '-z', '--', 'package.json', '*/package.json'], copia))
    .map((p) => normalize(dirname(p)))
    .filter((d) => !d.split(sep).includes('node_modules'))
  const real = await realpath(ruta)
  for (const d of new Set(['', dentro, ...partes.map((p) => (p === '.' ? '' : p))])) {
    const origen = join(ruta, d, 'node_modules')
    if (await hay(origen)) await enlazarDependencias(origen, join(copia, d, 'node_modules'), real, copia)
  }
  for (const r of necesita) await traerIgnorado(ruta, copia, r)
  return enCopia
}

const lista = (salida: string) => salida.split('\0').filter(Boolean)

/** A dónde apunta un enlace, para compararlo; null si no es un enlace. */
async function apunta(ruta: string): Promise<string | null> {
  return readlink(ruta).then(
    (d) =>
      normalize(d)
        .replace(/[\\/]+$/, '')
        .toLowerCase(),
    () => null,
  )
}

async function enlazar(origen: string, destino: string): Promise<void> {
  if (await hay(destino)) {
    const va = await apunta(destino)
    // Lo que no es un enlace lo dejó un armado: queda. `unlink` saca el enlace, nunca lo de adentro.
    if (va === null || va === normalize(origen).toLowerCase()) return
    await unlink(destino)
  }
  await mkdir(dirname(destino), { recursive: true })
  await symlink(origen, destino, 'junction')
}

/** Lo que dejan las herramientas en `node_modules` mientras arman: cada carpeta tiene el suyo. */
const DE_PASO = new Set(['.cache', '.vite', '.vite-temp'])

/**
 * Enlaza un `node_modules` en la copia. Con partes del mismo proyecto adentro (los `workspaces` de npm o pnpm: un
 * enlace a `protocolo/`), enlazarlo entero armaría esas partes con lo que está a medio cambiar en el proyecto (T-302):
 * ahí se enlaza cada dependencia por separado, y las del proyecto apuntan a las de la copia.
 */
async function enlazarDependencias(
  origen: string,
  destino: string,
  proyecto: string,
  copia: string,
): Promise<void> {
  const propias = new Map<string, string>()
  const carpetas: string[] = []
  for (const e of await readdir(origen, { withFileTypes: true })) {
    const nombres =
      e.name.startsWith('@') && !e.isSymbolicLink()
        ? (await readdir(join(origen, e.name))).map((n) => join(e.name, n))
        : [e.name]
    for (const n of nombres) {
      if ((await apunta(join(origen, n))) === null) continue
      const dentro = relative(proyecto, await realpath(join(origen, n)).catch(() => proyecto))
      if (
        dentro &&
        !dentro.startsWith('..') &&
        !isAbsolute(dentro) &&
        !dentro.split(sep).includes('node_modules')
      )
        propias.set(n, dentro)
    }
    if (nombres.some((n) => n !== e.name && propias.has(n))) carpetas.push(...nombres)
    else if ((e.isDirectory() || e.isSymbolicLink()) && !DE_PASO.has(e.name)) carpetas.push(e.name)
  }
  const esEnlace = (await apunta(destino)) !== null
  if (propias.size === 0 && (esEnlace || !(await hay(destino)))) return enlazar(origen, destino)
  if (esEnlace) await unlink(destino)
  await mkdir(destino, { recursive: true })
  for (const n of carpetas) {
    const propia = propias.get(n)
    const enCopia = propia === undefined ? null : join(copia, propia)
    // Un alcance (`@alfa`) que antes se enlazaba entero, ahora va por partes.
    if (n.includes(sep) && (await apunta(join(destino, dirname(n)))) !== null)
      await unlink(join(destino, dirname(n)))
    await enlazar(enCopia && (await hay(enCopia)) ? enCopia : join(origen, n), join(destino, n))
  }
  // Las que el proyecto ya no tiene.
  for (const n of await readdir(destino))
    if ((await apunta(join(destino, n))) !== null && !carpetas.includes(n)) await unlink(join(destino, n))
}

/**
 * Lleva a la copia lo que git no sigue dentro de `necesita` (T-302): se copia, no se enlaza, para que el armado no
 * cambie nada del proyecto; solo lo que cambió desde la vez anterior, y saca lo que ya no está. Lo que git sigue queda
 * como en el commit.
 */
async function traerIgnorado(ruta: string, copia: string, necesita: string): Promise<void> {
  const deGit = (cwd: string) =>
    git(['--literal-pathspecs', 'ls-files', '--others', '-z', '--', necesita], cwd).then(lista)
  const archivos = await deGit(ruta)
  if (archivos.length === 0 && !(await hay(join(copia, necesita))))
    throw new Error(`falta «${necesita}», que el script de armar necesita`)
  for (const a of archivos) {
    const origen = join(ruta, a)
    const destino = join(copia, a)
    const de = await stat(origen)
    if (!de.isFile()) continue
    const ya = await stat(destino).catch(() => null)
    if (ya?.size === de.size && Math.abs(ya.mtimeMs - de.mtimeMs) < 2000) continue
    await mkdir(dirname(destino), { recursive: true })
    await copyFile(origen, destino)
    await utimes(destino, de.atime, de.mtime)
  }
  const estan = new Set(archivos)
  for (const a of await deGit(copia)) if (!estan.has(a)) await rm(join(copia, a), { force: true })
}

/**
 * Lanza el armado escondido y suelto (D-156 › 6): sigue si Iridium se cierra. Un `armar.cmd` en la carpeta del armado
 * corre el comando (con `call`, que vale para `npm` y para un `.exe`), escribe todo en `armado.log` y deja la marca de
 * fin (`ok` o `falla`). El comando va solo en `comando.cmd`: así el log junta la salida de todo lo encadenado con `&&`
 * (armar el instalador y correrlo, D-158), no solo la del último. Lo abre `Start-Process` con la ventana escondida:
 * lo que lance comparte esa consola escondida.
 * Devuelve el proceso, para cortarlo.
 */
export async function lanzarArmado(carpeta: string, comando: string, cwd: string): Promise<number> {
  await mkdir(carpeta, { recursive: true })
  const log = join(carpeta, LOG_ARMADO)
  if ((await finDeArmado(carpeta)) === 'falla') await rename(log, join(carpeta, LOG_FALLADO)).catch(() => {})
  await rm(join(carpeta, FIN), { force: true })
  const fin = join(carpeta, FIN)
  const lanzador = join(carpeta, LANZADOR)
  const soloComando = join(carpeta, COMANDO)
  await writeFile(soloComando, ['@echo off', `call ${comando}`, ''].join('\r\n'), 'utf8')
  await writeFile(log, `> ${comando}\r\n`, 'utf8')
  // El lanzador no lleva ninguna letra fuera del inglés: `chcp 65001` cambia a mitad de archivo cómo lee cmd el resto
  // y, con una eñe o un acento en una ruta (la del proyecto o la de su armado), leía las líneas corridas y el armado no
  // terminaba nunca (paso 8). Las rutas le llegan por variables.
  await writeFile(
    lanzador,
    [
      '@echo off',
      'chcp 65001 >nul',
      'cd /d "%IRIDIUM_ARMADO_CARPETA%"',
      'call "%IRIDIUM_ARMADO_COMANDO%" >> "%IRIDIUM_ARMADO_LOG%" 2>&1',
      'if errorlevel 1 (echo falla> "%IRIDIUM_ARMADO_FIN%") else (echo ok> "%IRIDIUM_ARMADO_FIN%")',
      '',
    ].join('\r\n'),
    'utf8',
  )
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    FORCE_COLOR: '0',
    NO_COLOR: '1',
    IRIDIUM_ARMADO_CARPETA: cwd,
    IRIDIUM_ARMADO_COMANDO: soloComando,
    IRIDIUM_ARMADO_LOG: log,
    IRIDIUM_ARMADO_FIN: fin,
  }
  delete env.ELECTRON_RUN_AS_NODE
  // Heredada (de una terminal o de Claude Code), impide correr un programa de la carpeta del proyecto por su nombre
  // solo («armar.cmd»), como lo escribe `scripts.md`.
  for (const k of Object.keys(env))
    if (k.toLowerCase() === 'nodefaultcurrentdirectoryinexepath') delete env[k]
  const pid = await new Promise<string>((listo, fallo) =>
    execFile(
      'powershell.exe',
      [
        '-NoProfile',
        '-NonInteractive',
        '-Command',
        `(Start-Process -FilePath '${lanzador.replace(/'/g, "''")}' -WindowStyle Hidden -PassThru).Id`,
      ],
      { cwd, env, windowsHide: true, encoding: 'utf8' },
      (e, texto) => (e ? fallo(e) : listo(texto.trim())),
    ),
  )
  const n = Number(pid)
  if (!Number.isInteger(n) || n <= 0) throw new Error('Windows no dijo qué proceso arma.')
  return n
}

/** Cómo terminó el armado de esa carpeta: `ok`, `falla`, o null si todavía no dejó la marca. */
export async function finDeArmado(carpeta: string): Promise<'ok' | 'falla' | null> {
  const t = await readFile(join(carpeta, FIN), 'utf8').catch(() => null)
  if (t === null) return null
  return t.trim() === 'ok' ? 'ok' : 'falla'
}

const SEGUIR = 'seguir.ps1'

/**
 * Lo que corre la consola que sigue un armado (R-190): muestra `armado.log` desde el principio y, con `-Esperar`, lo
 * que se va sumando hasta que aparece la marca de fin; termina con el resultado (sale con 1 si falló). Lee el log sin
 * trabarlo: el armado sigue escribiendo.
 */
const SCRIPT_SEGUIR = [
  'param([string]$Log, [string]$Fin, [switch]$Esperar)',
  '$utf8 = New-Object System.Text.UTF8Encoding $false',
  '[Console]::OutputEncoding = $utf8',
  '$dec = $utf8.GetDecoder()',
  '$pos = 0',
  'while ($true) {',
  '  $termino = Test-Path -LiteralPath $Fin',
  '  if (Test-Path -LiteralPath $Log) {',
  "    $f = [IO.File]::Open($Log, 'Open', 'Read', 'ReadWrite, Delete')",
  '    try {',
  '      if ($f.Length -gt $pos) {',
  '        $f.Position = $pos',
  '        $b = New-Object byte[] ($f.Length - $pos)',
  '        $n = $f.Read($b, 0, $b.Length)',
  '        $pos += $n',
  '        $c = New-Object char[] ($dec.GetCharCount($b, 0, $n))',
  '        [void]$dec.GetChars($b, 0, $n, $c, 0)',
  '        [Console]::Out.Write($c)',
  '      }',
  '    } finally { $f.Close() }',
  '  }',
  '  if ($termino -or -not $Esperar) { break }',
  '  Start-Sleep -Milliseconds 400',
  '}',
  "$r = if (Test-Path -LiteralPath $Fin) { (Get-Content -LiteralPath $Fin -Raw).Trim() } else { '' }",
  "Write-Host ''",
  "if ($r -eq 'ok') { Write-Host 'Listo: terminó de armarse.' -ForegroundColor Green; exit 0 }",
  "if ($r -eq '') { Write-Host 'El armado se cortó antes de terminar.' -ForegroundColor Yellow; exit 1 }",
  "Write-Host 'No se pudo armar: lo de arriba dice por qué.' -ForegroundColor Red",
  'exit 1',
  '',
].join('\r\n')

/**
 * La línea para la consola de adentro que sigue el armado de un proyecto (R-190), o null si nunca se armó (no hay
 * log). `esperar`: se está armando ahora, sigue hasta el final; si no, muestra el último y termina.
 */
export async function comandoSeguirArmado(carpeta: string, esperar: boolean): Promise<string | null> {
  const log = join(carpeta, LOG_ARMADO)
  if ((await fechaDe(log)) === null) return null
  const script = join(carpeta, SEGUIR)
  // Con BOM: Windows PowerShell lee así los acentos de los mensajes.
  await writeFile(script, `﻿${SCRIPT_SEGUIR}`, 'utf8')
  return [
    'powershell.exe -NoProfile -ExecutionPolicy Bypass',
    `-File "${script}" -Log "${log}" -Fin "${join(carpeta, FIN)}"`,
    esperar ? '-Esperar' : '',
  ]
    .filter(Boolean)
    .join(' ')
}

export function procesoVivo(pid: number): boolean {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

/**
 * Cuándo arrancó un proceso (ms), para saber si ese número sigue siendo el del armado: después de reiniciar la PC,
 * Windows reparte los números de nuevo. null si no corre o no se pudo saber.
 */
export function inicioDeProceso(pid: number): Promise<number | null> {
  return new Promise((listo) =>
    execFile(
      'powershell.exe',
      [
        '-NoProfile',
        '-NonInteractive',
        '-Command',
        `[DateTimeOffset]::new((Get-Process -Id ${Math.trunc(pid)} -ErrorAction Stop).StartTime).ToUnixTimeMilliseconds()`,
      ],
      { windowsHide: true, encoding: 'utf8' },
      (e, texto) => {
        const n = Number(texto.trim())
        listo(e || !Number.isFinite(n) || n <= 0 ? null : n)
      },
    ),
  )
}

/** Corta el armado con todo lo que lanzó. */
export function cortarArmado(pid: number): Promise<void> {
  return new Promise((listo) =>
    execFile('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true }, () => listo()),
  )
}
