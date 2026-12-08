// Una Tienda de muestra para las pruebas con la app abierta (`IRIDIUM_TIENDA_MUESTRA=<carpeta>`, D-295 › Pruebas): en
// vez de pedirle a GitHub, lee de una carpeta de la PC con la misma forma. `catalogo/` es el repo del catálogo
// (`catalogo.json`, `apps/<id>/…`) y `versiones/<dueño>/<repo>/` lo que se baja de `releases/latest/download/`. Lo que
// no está responde 404; con un archivo `sin-internet` en la carpeta, todo falla como sin conexión. El instalador de
// muestra no es un programa: es un JSON que dice qué `.exe` deja (`{"crea":"Alfa/Alfa.exe"}`) o que Windows lo frena
// (`{"bloquea":true}`); correrlo lo simula, y abrir la app anota cuál en `abierta.txt`.
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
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
      archivo = join(carpeta, 'versiones', partes[0] ?? '', partes[1] ?? '', ...partes.slice(5))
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
    const dice = JSON.parse(await readFile(ruta, 'utf8')) as { crea?: string; bloquea?: boolean }
    await new Promise((r) => setTimeout(r, 400))
    if (dice.bloquea || !dice.crea || dice.crea.split('/').includes('..')) throw new Error('Windows lo frenó')
    const exe = join(localAppData, 'Programs', ...dice.crea.split('/'))
    await mkdir(dirname(exe), { recursive: true })
    await writeFile(exe, '')
  }
}

/** Abrir la app instalada, en la Tienda de muestra: anota cuál en `abierta.txt`. */
export function abrirDeMuestra(carpeta: string): (exe: string) => Promise<void> {
  return (exe) => writeFile(join(carpeta, 'abierta.txt'), exe)
}
