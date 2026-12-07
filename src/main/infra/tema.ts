// La carpeta Tema en el disco (T-75, D-134): crearla con su guía al día y leer `tema.css`. Vive en la carpeta de
// Iridium (`.iridium\Tema`), fuera de la carpeta de la app: una versión nueva no la toca.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { CARPETA_TEMA, type EstadoTema } from '../../compartido/puente'
import {
  AGENTS_TEMA,
  ARCHIVO_GUIA,
  ARCHIVO_TEMA,
  estadoDelTema,
  guiaDelTema,
  TEMA_INICIAL,
} from '../core/tema'

/**
 * Crea la carpeta Tema si falta, con un `tema.css` vacío, y deja la guía y las reglas de esta versión (las escribe
 * Iridium siempre: así coinciden con los tokens instalados). Lo que escribió el usuario en `tema.css` no se toca.
 */
export async function prepararTema(
  carpetaIridium: string,
  tokensCss: string,
  version: string,
): Promise<string> {
  const carpeta = join(carpetaIridium, CARPETA_TEMA)
  await mkdir(carpeta, { recursive: true })
  await writeFile(join(carpeta, ARCHIVO_TEMA), TEMA_INICIAL, { flag: 'wx' }).catch(
    (e: NodeJS.ErrnoException) => {
      if (e.code !== 'EEXIST') throw e
    },
  )
  await ponerGuia(carpeta, tokensCss, version)
  return carpeta
}

/** La guía y las reglas al día; si ya dicen lo mismo, no se escriben (no despiertan a quien vigila la carpeta). */
export async function ponerGuia(carpeta: string, tokensCss: string, version: string): Promise<void> {
  const archivos: [string, string][] = [
    [ARCHIVO_GUIA, guiaDelTema(tokensCss, version)],
    ['AGENTS.md', AGENTS_TEMA],
  ]
  for (const [nombre, texto] of archivos) {
    const ruta = join(carpeta, nombre)
    const antes = await readFile(ruta, 'utf8').catch(() => null)
    if (antes !== texto) await writeFile(ruta, texto, 'utf8')
  }
}

/** Lo que dice el tema de esa carpeta (null: todavía no se hizo). */
export async function leerEstadoTema(carpeta: string | null, tokensCss: string): Promise<EstadoTema> {
  const css = carpeta === null ? null : await readFile(join(carpeta, ARCHIVO_TEMA), 'utf8').catch(() => null)
  return estadoDelTema(carpeta, css, tokensCss)
}
