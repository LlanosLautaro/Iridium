// El último APK de cada proyecto, para el celular (frente Android, T-236; `core/apk-proyecto.ts`). Lee
// `.iridium/apk/apk.json` y el APK que nombra; el tamaño y la huella los saca la PC del archivo (el proyecto no los
// escribe), y la huella se guarda mientras el archivo no cambie de tamaño ni de fecha: un APK de 40 MB se lee una vez.
// Un `apk.json` roto o un APK que falta valen como «este proyecto no tiene APK», nunca como uno a medias.
import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { readFile, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { ARCHIVO_APK, CARPETA_APK, type FichaApk, leerFichaApk } from '../core/apk-proyecto'

export interface ApkDeProyecto {
  ficha: FichaApk
  /** La ruta del APK, para mandarlo. */
  ruta: string
  bytes: number
  sha256: string
}

export type LectorApks = (proyecto: string) => Promise<ApkDeProyecto | null>

function huellaDe(ruta: string): Promise<string> {
  return new Promise((listo, fallo) => {
    const h = createHash('sha256')
    createReadStream(ruta)
      .on('data', (d) => h.update(d))
      .on('end', () => listo(h.digest('hex')))
      .on('error', fallo)
  })
}

/** Un lector con su memoria de huellas (una por APK, mientras no cambie). */
export function lectorApks(): LectorApks {
  const huellas = new Map<string, { marca: string; sha256: string }>()
  return async (proyecto) => {
    const carpeta = join(proyecto, ...CARPETA_APK.split('/'))
    let texto: string
    try {
      texto = await readFile(join(carpeta, ARCHIVO_APK), 'utf8')
    } catch {
      return null
    }
    const l = leerFichaApk(texto)
    if (l.tipo !== 'ok') return null
    const ruta = join(carpeta, l.ficha.archivo)
    try {
      const s = await stat(ruta)
      if (!s.isFile() || s.size === 0) return null
      const marca = `${s.size}:${s.mtimeMs}`
      let visto = huellas.get(ruta)
      if (visto?.marca !== marca) {
        visto = { marca, sha256: await huellaDe(ruta) }
        // Si cambió mientras se leía (el script de armar lo estaba copiando), no se ofrece todavía.
        const despues = await stat(ruta)
        if (`${despues.size}:${despues.mtimeMs}` !== marca) return null
        huellas.set(ruta, visto)
      }
      return { ficha: l.ficha, ruta, bytes: s.size, sha256: visto.sha256 }
    } catch {
      return null
    }
  }
}
