/**
 * Borrar y copiar carpetas enteras sin la lectura de `.asar` de Electron.
 *
 * Dentro de Electron, `node:fs` trata cada archivo `.asar` como una carpeta. Una carpeta con uno adentro (el
 * `default_app.asar` que trae Electron en `node_modules`, en cualquier proyecto hecho con Electron) no se termina de
 * borrar nunca: la promesa queda colgada (se vio con la copia de un frente, T-230). `original-fs` es el `fs` de Node
 * sin ese cambio; fuera de Electron (las pruebas), es el de siempre.
 */
import type { Stats } from 'node:fs'
import {
  copyFile as copyFileNode,
  cp as cpNode,
  link as linkNode,
  lstat as lstatNode,
  open as openNode,
  readdir as readdirNode,
  rm as rmNode,
} from 'node:fs/promises'
import { createRequire } from 'node:module'

type Promesas = {
  rm: typeof rmNode
  cp: typeof cpNode
  open: typeof openNode
  readdir: typeof readdirNode
  link: typeof linkNode
  copyFile: typeof copyFileNode
  lstat: typeof lstatNode
}

const promesas: Promesas = process.versions.electron
  ? (createRequire(import.meta.url)('original-fs') as { promises: Promesas }).promises
  : {
      rm: rmNode,
      cp: cpNode,
      open: openNode,
      readdir: readdirNode,
      link: linkNode,
      copyFile: copyFileNode,
      lstat: lstatNode,
    }

/** Borra una carpeta con todo lo que tiene (o un archivo), aunque adentro haya un `.asar`. */
export function borrarTodo(
  ruta: string,
  opciones: { maxRetries?: number; retryDelay?: number } = {},
): Promise<void> {
  return promesas.rm(ruta, { recursive: true, force: true, ...opciones })
}

/** Copia una carpeta entera, con los `.asar` como archivos. */
export function copiarTodo(
  origen: string,
  destino: string,
  opciones: Parameters<typeof cpNode>[2] = {},
): Promise<void> {
  return promesas.cp(origen, destino, { recursive: true, ...opciones })
}

/** Abre un archivo para leerlo, aunque sea un `.asar` (el `default_app.asar` de un instalador de Electron, Q-466). */
export function abrirArchivo(ruta: string): ReturnType<typeof openNode> {
  return promesas.open(ruta, 'r')
}

/** Lo que hay en una carpeta, con los `.asar` como archivos y no como carpetas. */
export function leerCarpeta(ruta: string) {
  return promesas.readdir(ruta, { withFileTypes: true })
}

/** Cómo es un archivo, una carpeta o un enlace (sin seguirlo), con los `.asar` como archivos. */
export function mirar(ruta: string): Promise<Stats> {
  return promesas.lstat(ruta)
}

/** Deja el mismo archivo en otro lugar sin moverlo: un enlace si es el mismo disco (al instante), o una copia. */
export async function enlazarOCopiar(origen: string, destino: string): Promise<void> {
  await promesas.rm(destino, { force: true })
  try {
    await promesas.link(origen, destino)
  } catch {
    await promesas.copyFile(origen, destino)
  }
}
