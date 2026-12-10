// El APK de un proyecto para el celular (frente Android, T-236): si tiene `.iridium/apk/`, su `apk.json` se lee como lo
// lee Iridium (`core/apk-proyecto.ts`) y el APK que nombra está al lado.
import { ARCHIVO_APK, CARPETA_APK, problemasDeApk } from '../apk-proyecto'
import type { Regla } from './tipos'

export const reglaApk: Regla = (a) =>
  a.apk
    ? problemasDeApk(a.apk.texto, a.apk.archivos).map((texto) => ({
        regla: 'apk',
        archivo: `${CARPETA_APK}/${ARCHIVO_APK}`,
        linea: null,
        texto: `el APK para el celular: ${texto}`,
      }))
    : []
