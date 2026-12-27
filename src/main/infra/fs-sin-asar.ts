/**
 * Borrar y copiar carpetas enteras sin la lectura de `.asar` de Electron.
 *
 * Dentro de Electron, `node:fs` trata cada archivo `.asar` como una carpeta. Una carpeta con uno adentro (el
 * `default_app.asar` que trae Electron en `node_modules`, en cualquier proyecto hecho con Electron) no se termina de
 * borrar nunca: la promesa queda colgada (se vio con la copia de un frente, T-230). `original-fs` es el `fs` de Node
 * sin ese cambio; fuera de Electron (las pruebas), es el de siempre.
 */
import type { BigIntStats, Stats } from 'node:fs'
import {
  copyFile as copyFileNode,
  cp as cpNode,
  link as linkNode,
  lstat as lstatNode,
  open as openNode,
  readdir as readdirNode,
  rename as renameNode,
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
  rename: typeof renameNode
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
      rename: renameNode,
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

/** Lo mismo que `mirar`, con los números enteros: el del archivo en Windows no entra justo en un `number`. */
export function mirarExacto(ruta: string): Promise<BigIntStats> {
  return promesas.lstat(ruta, { bigint: true })
}

/** Otro nombre para el mismo archivo. Tira si el disco no puede. */
export function enlazar(origen: string, destino: string): Promise<void> {
  return promesas.link(origen, destino)
}

/** Copia un archivo de verdad: después, cambiar uno no cambia el otro. */
export function copiarArchivo(origen: string, destino: string): Promise<void> {
  return promesas.copyFile(origen, destino)
}

/** Cambia el nombre de un archivo o una carpeta (pisa el archivo que haya). Reintenta si Windows lo tiene tomado un instante. */
export async function renombrar(de: string, a: string, intentos = 5): Promise<void> {
  for (let i = 1; ; i++) {
    try {
      return await promesas.rename(de, a)
    } catch (e) {
      const codigo = (e as NodeJS.ErrnoException).code
      if (i >= intentos || (codigo !== 'EPERM' && codigo !== 'EBUSY' && codigo !== 'EACCES')) throw e
      await new Promise((r) => setTimeout(r, 60 * i))
    }
  }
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
