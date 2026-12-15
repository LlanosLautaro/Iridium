// Una Tienda de muestra para las pruebas con la app abierta (`IRIDIUM_TIENDA_MUESTRA=<carpeta>`, D-295 › Pruebas): en
// vez de pedirle a GitHub, lee de una carpeta de la PC con la misma forma. `catalogo/` es el repo del catálogo
// (`catalogo.json`, `apps/<id>/…`) y `versiones/<dueño>/<repo>/` lo que se baja de `releases/latest/download/`. Lo que
// no está responde 404; con un archivo `sin-internet` en la carpeta, todo falla como sin conexión. El instalador de
// muestra no es un programa: es un JSON que dice qué `.exe` deja (`{"crea":"Alfa/Alfa.exe"}`) o que Windows lo frena
// (`{"bloquea":true}`); correrlo lo simula, y abrir la app anota cuál en `abierta.txt`.
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import type { Hallazgo } from '../core/repaso'
import type { RepasoDeInstalador } from './repaso-instalador'
import type { Pedir } from './tienda'

/** El catálogo de muestra: el `dueño/repo` que usa la Tienda con `IRIDIUM_TIENDA_MUESTRA`. */
export const REPO_MUESTRA = 'muestra/iridium-tienda'

export function pedirDeMuestra(carpeta: string): Pedir {
  return async (url) => {
    if (existsSync(join(carpeta, 'sin-internet'))) throw new TypeError('fetch failed')
    const u = new URL(url)
    const partes = decodeURIComponent(u.pathname).split('/').filter(Boolean)
    let archivo: string | null = null
    if (u.hostname === 'raw.githubusercontent.com' && `${partes[0]}/${partes[1]}` === REPO_MUESTRA)
      archivo = join(carpeta, 'catalogo', ...partes.slice(3))
    else if (u.hostname === 'github.com' && partes[2] === 'releases')
      // `releases/latest/download/<archivo>` (las versiones de una app) o `releases/download/<id>/<archivo>` (el repo
      // de instaladores, con una carpeta por app).
      archivo = join(
        carpeta,
        'versiones',
        partes[0] ?? '',
        partes[1] ?? '',
        ...partes.slice(partes[3] === 'download' ? 4 : 5),
      )
    if (!archivo || partes.some((p) => p === '..')) return new Response('', { status: 404 })
    try {
      return new Response(new Uint8Array(await readFile(archivo)), { status: 200 })
    } catch {
      return new Response('', { status: 404 })
    }
  }
}

/** Corre el instalador de muestra: deja el `.exe` que dice en `<localAppData>\Programs\`, o nada si «lo frena Windows». */
export function correrDeMuestra(localAppData: string): (ruta: string) => Promise<void> {
  return async (ruta) => {
    const dice = JSON.parse(await readFile(ruta, 'utf8')) as {
      crea?: string
      bloquea?: boolean
      version?: string
    }
    await new Promise((r) => setTimeout(r, 400))
    if (dice.bloquea || !dice.crea || dice.crea.split('/').includes('..')) throw new Error('Windows lo frenó')
    const exe = join(localAppData, 'Programs', ...dice.crea.split('/'))
    await mkdir(dirname(exe), { recursive: true })
    // La versión que dice el instalador queda en el .exe de muestra (la lee `versionesDeMuestra`, D-338).
    await writeFile(exe, typeof dice.version === 'string' ? dice.version : '')
  }
}

/** La versión de cada app de muestra instalada: lo que dejó escrito su instalador en el .exe (vacío, ninguna). */
export async function versionesDeMuestra(exes: readonly string[]): Promise<Map<string, string>> {
  const r = new Map<string, string>()
  for (const exe of exes) {
    const v = await readFile(exe, 'utf8').catch(() => '')
    if (/^\d+\.\d+\.\d+/.test(v.trim())) r.set(exe, v.trim())
  }
  return r
}

/** Abrir la app instalada, en la Tienda de muestra: anota cuál en `abierta.txt`. */
export function abrirDeMuestra(carpeta: string): (exe: string) => Promise<void> {
  return (exe) => writeFile(join(carpeta, 'abierta.txt'), exe)
}

/**
 * El repaso del instalador de muestra (no es un 7z): lo que dice su `repaso` (`limpio`, `frena`: la carpeta de tu
 * usuario en lo propio; `terceros`: una ruta de otra PC en una dependencia, que solo avisa).
 */
export async function repasarDeMuestra(instalador: string): Promise<RepasoDeInstalador> {
  const dice = JSON.parse(await readFile(instalador, 'utf8')) as { repaso?: string }
  await new Promise((r) => setTimeout(r, 300))
  const hallazgos: Hallazgo[] =
    dice.repaso === 'frena'
      ? [{ tipo: 'carpeta-usuario', archivo: 'resources/app.asar/out/main/index.js', veces: 3, frena: true }]
      : dice.repaso === 'terceros'
        ? [
            {
              tipo: 'otra-carpeta-usuario',
              archivo: 'resources/app.asar/node_modules/muestra/index.node',
              veces: 1,
              frena: false,
            },
          ]
        : []
  return { hallazgos, archivos: 12, propios: 4 }
}
