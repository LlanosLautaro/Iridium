// Una Tienda de muestra para las pruebas con la app abierta (`IRIDIUM_TIENDA_MUESTRA=<carpeta>`, D-295 › Pruebas): en
// vez de pedirle a GitHub, lee de una carpeta de la PC con la misma forma. `catalogo/` es el repo del catálogo
// (`catalogo.json`, `apps/<id>/…`) y `versiones/<dueño>/<repo>/` lo que se baja de `releases/latest/download/`. Lo que
// no está responde 404; con un archivo `sin-internet` en la carpeta, todo falla como sin conexión.
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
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
