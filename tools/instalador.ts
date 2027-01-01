// El instalador de Iridium (D-171, modulos/compartir/diseno-tecnico.md › Iridium instalado): se arma desde una app ya
// armada (la carpeta `win-unpacked`), sin volver a compilar. Lleva la última Biblioteca publicada desde esta PC
// (PL-I30, D-430) en lugar de la que trae la app. Lo usan `tools/publicar.ts` y `tools/probar-instalador.ts`.
import { spawnSync } from 'node:child_process'
import { cp, readdir, readFile, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { extractFile } from '@electron/asar'
import { appUpdateYml, completarLatest } from '../src/compartido/versiones.ts'
import type { Publicada } from '../src/main/core/biblioteca-publicar.ts'
import {
  CARPETA_PUBLICADA,
  entradasDelFramework,
  paraLaVersion,
  ponerEnLaApp,
} from '../src/main/infra/biblioteca-guardada.ts'
import { datosDeLaPC, nombresDeProyectos } from '../src/main/infra/privado-de-la-pc.ts'

/** La última Biblioteca publicada desde esta PC: está en los datos de Iridium. */
const PUBLICADA = join(
  process.env.IRIDIUM_DATOS ??
    join(process.env.APPDATA ?? join(homedir(), 'AppData', 'Roaming'), 'Centro de Desarrollo'),
  CARPETA_PUBLICADA,
)

/**
 * La Biblioteca que lleva esta app (D-430): la última publicada que pasa el repaso. Null: sale con la que trae. Una
 * falla acá no impide publicar la app.
 */
export async function bibliotecaPara(app: string, publicada = PUBLICADA): Promise<Publicada | null> {
  const registrar = (t: string) => console.log(`     ${t}`)
  try {
    const repo = process.cwd()
    const trae = join(app, 'resources', 'biblioteca')
    const comunes = await Promise.all(
      (await readdir(trae, { withFileTypes: true, recursive: true }).catch(() => []))
        .filter((h) => h.isFile())
        .map((h) => readFile(join(h.parentPath, h.name), 'utf8')),
    )
    return await paraLaVersion({
      carpeta: publicada,
      privado: { ...datosDeLaPC(repo), proyectos: nombresDeProyectos(repo) },
      comunes: comunes.join('\n'),
      fijas: await entradasDelFramework(join(app, 'resources', 'plugins', 'iridium', 'skills')),
      registrar,
    })
  } catch (e) {
    registrar(`Biblioteca publicada: no se pudo leer — ${e instanceof Error ? e.message : e}`)
    return null
  }
}

/** El número de una app armada: el `version` del `package.json` de su `app.asar`. */
export function versionDeApp(app: string): string {
  const datos = JSON.parse(extractFile(join(app, 'resources', 'app.asar'), 'package.json').toString('utf8'))
  return String(datos.version)
}

export interface Instalador {
  version: string
  /** Las rutas del instalador, su `.blockmap` y `latest.yml`. */
  exe: string
  blockmap: string
  latest: string
  /** La Biblioteca publicada que lleva adentro; null si lleva la que trae la app. */
  biblioteca?: Publicada | null
}

/**
 * Copia la app armada a `trabajo/app`, le escribe de dónde se actualiza y arma su instalador en `trabajo/salida`.
 * `nombre` cambia el nombre interno (la carpeta donde se instala y la de las bajadas): las pruebas usan otro para no
 * chocar con un Iridium instalado. `version` arma con otro número que el de la app (solo pruebas).
 */
export async function armarInstalador(o: {
  app: string
  trabajo: string
  repo: string
  commit: string
  mensaje: string
  nombre?: string
  version?: string
  config?: string[]
  /** Dónde está la Biblioteca publicada, si no es la de los datos de Iridium (las pruebas). */
  publicada?: string
}): Promise<Instalador> {
  const copia = join(o.trabajo, 'app')
  const salida = join(o.trabajo, 'salida')
  await cp(o.app, copia, { recursive: true })
  await writeFile(join(copia, 'resources', 'app-update.yml'), appUpdateYml(o.repo, o.nombre))
  const biblioteca = await bibliotecaPara(copia, o.publicada)
  if (biblioteca) await ponerEnLaApp(join(copia, 'resources', 'biblioteca'), biblioteca)
  const version = o.version ?? versionDeApp(copia)
  const cli = join(import.meta.dirname, '..', 'node_modules', 'electron-builder', 'cli.js')
  const r = spawnSync(
    process.execPath,
    [
      cli,
      '--win',
      'nsis',
      '--x64',
      '--prepackaged',
      copia,
      '--config',
      'electron-builder.yml',
      '--publish',
      'never',
      `-c.directories.output=${salida}`,
      `-c.extraMetadata.version=${version}`,
      ...(o.nombre ? [`-c.extraMetadata.name=${o.nombre}`] : []),
      ...(o.config ?? []),
    ],
    {
      cwd: join(import.meta.dirname, '..'),
      stdio: ['ignore', 'pipe', 'inherit'],
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      // Tarda un par de minutos: uno colgado no deja a nadie esperando para siempre (T-432).
      timeout: 20 * 60_000,
    },
  )
  // Lo que dice electron-builder va por la salida común: sin esto, un armado que falla no dejaba el motivo (T-412).
  if (r.status !== 0)
    throw new Error(
      `electron-builder no pudo armar el instalador (${r.error?.message ?? r.status}):\n${(r.stdout ?? '').split('\n').slice(-25).join('\n')}`,
    )
  const exe = join(salida, `Iridium-Setup-${version}.exe`)
  const latest = join(salida, 'latest.yml')
  await writeFile(latest, completarLatest(await readFile(latest, 'utf8'), o.commit, o.mensaje))
  return { version, exe, blockmap: `${exe}.blockmap`, latest, biblioteca }
}
